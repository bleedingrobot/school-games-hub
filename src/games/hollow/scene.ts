/**
 * Harvest Hollow's 3D farm (docs/HOLLOW-PLAN.md section 5). The models are Harvest Hollow's (KrasimirKralev/harvest-hollow,
 * built from CC0 packs by Quaternius, Kenney and vertexcat: src/games/hollow/models/CREDITS.md). This file only draws: the
 * React screen (HollowGame.tsx) owns the farm and calls `show(farm, now)`; a tap comes back through `onPick`.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { MapControls } from 'three/examples/jsm/controls/MapControls.js';
import { BUILDINGS, CROPS, MAX_PLOTS, PLACES } from '../../../shared/hollow/config';
import { cropOf, isRipe, perks, placeDone, recipeOf, type Farm } from '../../../shared/hollow/engine';
import { buildGround, paintedCrop, paintedPlace, paintedSprite, paintedTree, water } from './ground';

const MODEL_URLS = import.meta.glob('./models/*.glb', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const url = (name: string) => MODEL_URLS[`./models/${name}.glb`];

export type Pick =
  | { kind: 'plot'; i: number }
  | { kind: 'building'; id: string }
  | { kind: 'place'; id: string }
  | { kind: 'market' }
  | { kind: 'orders' }
  | { kind: 'barn' }
  | { kind: 'well' }
  | { kind: 'buyplot' };

/** The field: 6 plots a row, up to 4 rows. */
const COLS = 6;
const GAP = 2.25;
const FIELD_Z = 0.5;
export function plotSpot(i: number): THREE.Vector3 {
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  return new THREE.Vector3((col - (COLS - 1) / 2) * GAP, 0, FIELD_Z + (row - 1.5) * GAP);
}

/** Where things stand (x, z, turn). */
const SPOTS: Record<string, [number, number, number]> = {
  farmhouse: [-12, -10.5, 0.35],
  barn: [12, -10.5, -0.35],
  well: [-9.5, -1.5, 0.4],
  market: [9.5, 6, Math.PI + 0.3],
  orders: [-9.5, 6, Math.PI - 0.3],
  coop: [-15.5, 0, 0.9],
  cowshed: [16.5, 0, -0.9],
  bakery: [4, -11, 0],
  kitchen: [17, 9.5, -0.7],
  hives: [-15, 14.5, 0],
  sheepfold: [-7, 16, 0],
  loom: [1, 17, 0],
  pigsty: [9, 16, 0],
  sweetshop: [17.5, 17, 0],
  // Fix the Valley: along the back and out to the sides.
  bridge: [29, 7, 0],
  pond: [-28, 9, 0],
  windmill: [-26, -13, 0],
  orchard: [-29, -2, 0],
  greenhouse: [27, -13, 0],
  school: [-13, -21, 0],
  hall: [14, -21, 0],
  clock: [1, -21, 0],
};

/** Animals and workshops with no 3D model stand as paintings (or a stand-in hut): how tall, and the stand-in's roof. */
const PAINTED: Record<string, [number, string]> = {
  hives: [3.6, '#e8b84a'], sheepfold: [4.6, '#d9c08f'], loom: [6, '#3a8ee0'], pigsty: [4.2, '#f2a0b0'], sweetshop: [6.2, '#f06a9b'],
};
const PLACE_LOOK: Record<string, [number, string]> = {
  bridge: [4.6, '#a5713f'], pond: [4.6, '#58b4de'], windmill: [10, '#c8322a'], orchard: [6, '#5fb35a'], greenhouse: [7, '#bfe6ee'],
  school: [8, '#c8322a'], hall: [8, '#3f9a6b'], clock: [11, '#3a5ec8'],
};

const STAGES = [0, 0.1, 0.4, 1];

/** Lifts a model whose lowest point is below the ground so it stands on the grass, not sunk into it. */
function sitOnGround(obj: THREE.Object3D) {
  obj.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(obj);
  if (Number.isFinite(box.min.y) && box.min.y < 0) obj.position.y -= box.min.y - 0.01;
}

interface Label {
  el: HTMLDivElement;
  at: THREE.Vector3;
}

export class FarmScene {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private controls: MapControls;
  private models = new Map<string, THREE.Group>();
  private plots: THREE.Group[] = [];
  private plotKeys: string[] = [];
  private buildings = new Map<string, { group: THREE.Group; owned: boolean | null }>();
  private animals: { obj: THREE.Object3D; home: THREE.Vector3; phase: number; speed: number; fly?: boolean }[] = [];
  private places = new Map<string, { group: THREE.Group; done: boolean }>();
  private animalsFor = new Set<string>();
  private rain: THREE.LineSegments;
  private rainOn = 0;
  private sun: THREE.DirectionalLight;
  private hemi: THREE.HemisphereLight;
  private sparkles: THREE.Sprite[] = [];
  private forSale: THREE.Group;
  private labels = new Map<string, Label>();
  private labelLayer: HTMLDivElement;
  private raf = 0;
  private running = true;
  private last = performance.now();
  private start = performance.now();
  private ready: Promise<void>;
  private ground: THREE.Mesh;
  private fieldRows: (rows: number) => void = () => {};
  /** Every model is in (a farm drawn before then would have plots with no soil). */
  private loaded = false;
  private drawn = false;
  private down: { x: number; y: number; t: number } | null = null;
  private farm: Farm | null = null;
  private now = 0;
  onPick: (p: Pick) => void = () => {};

  constructor(private host: HTMLElement) {
    const small = Math.min(window.innerWidth, window.innerHeight) < 700;
    this.renderer = new THREE.WebGLRenderer({ antialias: !small, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    host.appendChild(this.renderer.domElement);
    this.renderer.domElement.className = 'hh-canvas';
    this.labelLayer = document.createElement('div');
    this.labelLayer.className = 'hh-labels';
    host.appendChild(this.labelLayer);

    this.scene.background = new THREE.Color('#9fd3f0');
    this.scene.fog = new THREE.Fog('#bfe3f5', 85, 170);
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.5, 300);
    this.camera.position.set(0, 26, 27);

    this.hemi = new THREE.HemisphereLight('#fff6e0', '#5d8a3a', 1.6);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#fff1d0', 2.4);
    this.sun.position.set(-18, 30, 14);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    const s = this.sun.shadow.camera;
    s.left = -30; s.right = 30; s.top = 30; s.bottom = -30; s.far = 90;
    this.sun.shadow.bias = -0.0005;
    this.scene.add(this.sun);

    // Painted grass, path, soil field, yards and the countryside all round (ground.ts; plain colours until painted).
    const rows = Math.ceil(MAX_PLOTS / COLS);
    const yards: [number, number, number][] = [
      [...SPOTS.farmhouse.slice(0, 2), 3.6], [...SPOTS.barn.slice(0, 2), 4], [...SPOTS.bakery.slice(0, 2), 2.8],
      [...SPOTS.coop.slice(0, 2), 2.6], [...SPOTS.cowshed.slice(0, 2), 3], [...SPOTS.kitchen.slice(0, 2), 2.8],
      [...SPOTS.market.slice(0, 2), 2.6], [...SPOTS.well.slice(0, 2), 1.8],
    ] as [number, number, number][];
    const ground = buildGround(this.renderer.capabilities.getMaxAnisotropy(), [0, FIELD_Z - 1.5 * GAP, COLS * GAP + 1.6, GAP, rows], yards);
    this.fieldRows = ground.fieldRows;
    this.ground = ground.grass;
    this.scene.add(this.ground, ...ground.extras);

    // Rain: falling streaks over the farm, shown while it rains.
    const drops = 1400;
    const pos = new Float32Array(drops * 6);
    for (let i = 0; i < drops; i++) {
      const x = (Math.random() - 0.5) * 60;
      const y = Math.random() * 30;
      const z = (Math.random() - 0.5) * 50;
      pos.set([x, y, z, x + 0.15, y - 0.9, z], i * 6);
    }
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#dff1ff', transparent: true, opacity: 0 }));
    this.rain.frustumCulled = false;
    this.scene.add(this.rain);

    // The "buy a plot" sign at the next free spot.
    this.forSale = new THREE.Group();
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.1, 0.15), new THREE.MeshLambertMaterial({ color: '#7a5230' }));
    post.position.y = 0.55;
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 0.08), new THREE.MeshLambertMaterial({ color: '#c99a5b' }));
    board.position.y = 1.1;
    const soil = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, 1.8), new THREE.MeshLambertMaterial({ color: '#6f8f4a', transparent: true, opacity: 0.7 }));
    this.forSale.add(post, board, soil);
    this.forSale.userData.pick = { kind: 'buyplot' } satisfies Pick;
    this.scene.add(this.forSale);

    this.controls = new MapControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0, 0);
    this.controls.enableDamping = true;
    this.controls.screenSpacePanning = false;
    this.controls.minDistance = 14;
    this.controls.maxDistance = 72;
    this.controls.minPolarAngle = 0.45;
    this.controls.maxPolarAngle = 1.1;
    this.controls.minAzimuthAngle = -0.7;
    this.controls.maxAzimuthAngle = 0.7;
    this.controls.addEventListener('change', () => {
      const t = this.controls.target;
      t.x = Math.max(-28, Math.min(28, t.x));
      t.z = Math.max(-20, Math.min(16, t.z));
      t.y = 0;
    });

    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.onDown);
    el.addEventListener('pointerup', this.onUp);
    window.addEventListener('resize', this.resize);
    document.addEventListener('visibilitychange', this.onVisible);
    this.resize();
    this.ready = this.load();
    this.loop();
  }

  /** Loads every model once. */
  private async load(): Promise<void> {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const names = Object.keys(MODEL_URLS).map((k) => k.replace('./models/', '').replace('.glb', ''));
    await Promise.all(
      names.map(
        (n) =>
          new Promise<void>((resolve) => {
            loader.load(
              url(n),
              (g) => {
                g.scene.traverse((o) => {
                  const m = o as THREE.Mesh;
                  if (m.isMesh) {
                    m.castShadow = true;
                    m.receiveShadow = true;
                  }
                });
                this.models.set(n, g.scene);
                resolve();
              },
              undefined,
              () => resolve(),
            );
          }),
      ),
    );
    this.loaded = true;
    this.dress();
    if (this.farm) this.show(this.farm, this.now);
  }

  /** A copy of one named part of a model (or the whole model). */
  private part(model: string, name?: string): THREE.Object3D | null {
    const g = this.models.get(model);
    if (!g) return null;
    const src = name ? g.getObjectByName(name) : g;
    if (!src) return null;
    const c = src.clone(true);
    c.position.set(0, 0, 0);
    c.rotation.set(0, 0, 0);
    return c;
  }

  private place(obj: THREE.Object3D | null, x: number, z: number, turn = 0, scale = 1): THREE.Object3D | null {
    if (!obj) return null;
    obj.position.set(x, 0, z);
    obj.rotation.y = turn;
    obj.scale.multiplyScalar(scale);
    this.scene.add(obj);
    sitOnGround(obj);
    return obj;
  }

  /** The fixed scenery: farmhouse, barn, well, market, orders board, trees, fences. */
  private dress() {
    const fixed: [string, string, keyof typeof SPOTS, Pick | null][] = [
      ['farmhouse', 'building-farmhouse', 'farmhouse', null],
      ['barn', 'building-barn', 'barn', { kind: 'barn' }],
      ['well', 'building-well', 'well', { kind: 'well' }],
      ['market_stand', 'building-market_stand', 'market', { kind: 'market' }],
      ['order_board', 'building-order_board', 'orders', { kind: 'orders' }],
    ];
    for (const [model, name, spot, pick] of fixed) {
      const [x, z, turn] = SPOTS[spot];
      const o = this.place(this.part(model, name), x, z, turn, model === 'well' ? 1.1 : 1);
      if (o && pick) o.userData.pick = pick;
    }
    this.place(this.part('mailbox', 'building-mailbox'), -7, -7.5, 0.3);
    this.place(this.part('scarecrow', 'decor-scarecrow'), 7.8, 1, -0.4);
    this.place(this.part('hay_bales', 'decor-hay_bales'), 9.5, -7.5, 0.6);
    this.place(this.part('wheelbarrow', 'decor-wheelbarrow'), -8.5, 2.8, 1.2);
    this.place(this.part('flower_bed', 'decor-flower_bed'), -9.5, -7.5, 0);
    this.place(this.part('flower_bed', 'decor-flower_bed'), -14.5, -6.5, 0);
    this.place(this.part('milk_churn', 'decor-milk_churn'), 14, -6.5, 0);
    // A fence along the front of the field.
    for (let x = -7; x <= 7; x += 2.1) this.place(this.part('picket_fence', 'decor-picket_fence'), x, FIELD_Z + 2 * GAP + 1.4, 0);
    // Trees around the edge (the forest props are bigger clumps).
    const trees: [string, string, number, number][] = [
      ['apple_tree', 'tree-apple_tree-ready', -19, -14], ['cherry_tree', 'tree-cherry_tree-ready', -6, -14.5], ['apple_tree', 'tree-apple_tree-mature', 6.5, -15],
      ['cherry_tree', 'tree-cherry_tree-mature', 19.5, -13], ['pine', 'tree-pine-mature', -22, -4], ['pine', 'tree-pine-ready', 23, -6],
      ['apple_tree', 'tree-apple_tree-ready', -21, 6], ['cherry_tree', 'tree-cherry_tree-ready', 22, 5], ['pine', 'tree-pine-young', -20, 14],
    ];
    // Painted trees where the paintings exist (James, 18 Dec 2026 NZ: "trees could be painted"); the 3D ones until then.
    const painted: Record<string, [string, number]> = { apple_tree: ['apple', 5], cherry_tree: ['cherry', 5], pine: ['pine', 6.5] };
    this.scene.add(water(4.5, 17, SPOTS.bridge[0], SPOTS.bridge[1]));
    // Trees and bushes keep clear of the buildings and the valley's places.
    // (nothing tall just in front of one either: the camera looks from the front).
    const clear = (x: number, z: number, r: number) =>
      Object.values(SPOTS).every(([sx, sz]) => Math.hypot(sx - x, sz - z) > r && !(Math.abs(sx - x) < r && z > sz && z - sz < 11));
    for (const [m, n, x, z] of trees) {
      if (!clear(x, z, 3)) continue;
      const [pn, h] = painted[m];
      const p = paintedTree(pn, h);
      if (p) this.place(p, x, z);
      else this.place(this.part(m, n), x, z, x * 0.3);
    }
    const clumps = ['prop-forest_round_1', 'prop-forest_round_2', 'prop-forest_round_3', 'prop-forest_pine_1', 'prop-forest_pine_2'];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const r = 33 + (i % 3) * 4;
      const size = 1.2 + (i % 2) * 0.3;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r * 0.8 - 2;
      if (!clear(x, z, 6)) continue;
      const p = paintedTree(i % 5 >= 3 ? 'pine' : 'oak', (i % 5 >= 3 ? 8 : 7) * size);
      if (p) this.place(p, x, z);
      else this.place(this.part('props', clumps[i % clumps.length]), x, z, a, size);
    }
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + 0.2;
      const x = Math.cos(a) * 25;
      const z = Math.sin(a) * 18;
      if (!clear(x, z, 5)) continue;
      const bush = i % 2 ? paintedTree('bush', 1.8) : null;
      if (bush) this.place(bush, x, z);
      else this.place(this.part('props', i % 2 ? 'prop-bush_1' : 'prop-rock_1'), x, z, a);
    }
  }

  /** The farm as it is now: plots, crops, buildings, animals and rain. */
  show(farm: Farm, now: number) {
    this.farm = farm;
    this.now = now;
    if (!this.loaded) return;
    // Plots: one group each, its crop model at the stage it has grown to.
    for (let i = 0; i < farm.plots.length; i++) {
      if (!this.plots[i]) {
        const g = new THREE.Group();
        g.position.copy(plotSpot(i));
        const soil = this.part('plot', 'plot');
        if (soil) g.add(soil);
        g.userData.pick = { kind: 'plot', i } satisfies Pick;
        this.scene.add(g);
        this.plots[i] = g;
        this.plotKeys[i] = '';
      }
      const p = farm.plots[i];
      const c = cropOf(p.crop);
      const progress = c ? p.grown / c.grow : 0;
      const stage = c ? STAGES.reduce((s, at, k) => (progress >= at ? k : s), 0) : -1;
      const key = c ? `${c.id}:${stage}` : '';
      if (key !== this.plotKeys[i]) {
        const g = this.plots[i];
        const old = g.getObjectByName('crop');
        if (old) g.remove(old);
        if (c) {
          const painted = paintedCrop(c.id, stage);
          const crop = painted ?? this.part(`crop-${c.id}`, `crop-${c.id}-${stage}`);
          if (crop) {
            crop.name = 'crop';
            if (!painted) crop.scale.multiplyScalar(this.cropScale(c.id));
            g.add(crop);
            if (!this.plotKeys[i] && this.drawn) g.userData.pop = performance.now();
          }
        }
        this.plotKeys[i] = key;
      }
      this.plots[i].userData.ripe = isRipe(p);
    }
    // The sign for the next plot to buy.
    this.forSale.visible = farm.plots.length < MAX_PLOTS;
    this.fieldRows(Math.ceil(farm.plots.length / COLS));
    if (this.forSale.visible) this.forSale.position.copy(plotSpot(farm.plots.length));

    // Buildings: owned ones solid, ones to buy as a see-through ghost.
    for (const b of BUILDINGS) {
      const owned = !!farm.buildings[b.id];
      const have = this.buildings.get(b.id);
      if (have && have.owned === owned) continue;
      if (have) this.scene.remove(have.group);
      const model = b.id === 'cowshed' ? 'cowshed' : b.id;
      const name = b.id === 'coop' ? 'home-coop' : b.id === 'cowshed' ? 'home-cow_barn' : `building-${b.id}`;
      const look = PAINTED[b.id];
      const obj = look ? paintedPlace(`buildings/${b.id}`, look[0], look[1], !owned) : this.part(model, name);
      if (!obj) continue;
      const group = new THREE.Group();
      group.add(obj);
      const [x, z, turn] = SPOTS[b.id];
      group.position.set(x, 0, z);
      group.rotation.y = turn;
      if (!owned && !look) {
        obj.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh) {
            m.castShadow = false;
            const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((mat) => {
              const c = (mat as THREE.Material).clone();
              c.transparent = true;
              c.opacity = 0.3;
              c.depthWrite = false;
              return c;
            });
            m.material = Array.isArray(m.material) ? mats : mats[0];
          }
        });
      }
      if (!look) sitOnGround(obj);
      group.userData.pick = { kind: 'building', id: b.id } satisfies Pick;
      this.scene.add(group);
      this.buildings.set(b.id, { group, owned });
    }
    // Animals: three hens by the coop, two cows by the shed.
    for (const [home, model, name, count] of [['coop', 'chicken', 'animal-chicken', 3], ['cowshed', 'cow', 'animal-cow-rigid', 2]] as const) {
      if (!farm.buildings[home] || this.animalsFor.has(home)) continue;
      this.animalsFor.add(home);
      const [hx, hz] = SPOTS[home];
      for (let k = 0; k < count; k++) {
        const a = this.part(model, name);
        if (!a) continue;
        const spot = new THREE.Vector3(hx + (hx < 0 ? 4.5 : -4.5) + (k - 1) * 1.2, 0, hz + 2.5 + k * 1.3);
        a.position.copy(spot);
        this.scene.add(a);
        this.animals.push({ obj: a, home: spot, phase: k * 2.1, speed: model === 'cow' ? 0.25 : 0.7 });
      }
    }
    for (const [home, name, h, count] of [['sheepfold', 'sheep', 1.7, 3], ['pigsty', 'pig', 1.4, 2], ['hives', 'bee', 0.7, 4]] as const) {
      if (!farm.buildings[home] || this.animalsFor.has(home)) continue;
      this.animalsFor.add(home);
      const [hx, hz] = SPOTS[home];
      for (let k = 0; k < count; k++) {
        const a = paintedSprite(`animals/${name}`, h);
        if (!a) continue;
        const spot = new THREE.Vector3(hx + (k - 1) * 1.8, 0, hz + 2.2 + (k % 2) * 0.9);
        a.position.copy(spot);
        this.scene.add(a);
        this.animals.push({ obj: a, home: spot, phase: k * 2.1, speed: name === 'bee' ? 1.4 : 0.3, fly: name === 'bee' });
      }
    }
    // Fix the Valley: each place run down, or rebuilt.
    for (const p of PLACES) {
      const done = placeDone(farm, p.id);
      const have = this.places.get(p.id);
      if (have && have.done === done) continue;
      if (have) this.scene.remove(have.group);
      const [h, colour] = PLACE_LOOK[p.id];
      const group = paintedPlace(`valley/${p.id}-${done ? 'after' : 'before'}`, done ? h : h * 0.85, done ? colour : '#8d8576');
      group.position.set(SPOTS[p.id][0], 0, SPOTS[p.id][1]);
      group.userData.pick = { kind: 'place', id: p.id } satisfies Pick;
      if (have) group.userData.pop = performance.now();
      this.scene.add(group);
      this.places.set(p.id, { group, done });
    }
    this.rainOn = farm.rainUntil > now ? 1 : 0;
    this.updateLabels(farm);
    this.drawn = true;
  }

  private cropScales = new Map<string, number>();
  /** Every crop fits its plot: the ripe model's width decides the scale for all its stages. */
  private cropScale(id: string): number {
    const known = this.cropScales.get(id);
    if (known) return known;
    const ripe = this.part(`crop-${id}`, `crop-${id}-3`);
    let s = 1;
    if (ripe) {
      const size = new THREE.Box3().setFromObject(ripe).getSize(new THREE.Vector3());
      s = Math.min(1.15, 2.0 / Math.max(size.x, size.z, 0.01));
    }
    this.cropScales.set(id, s);
    return s;
  }

  /** Words over things: ready jobs, buildings to buy, and the big places. */
  private updateLabels(farm: Farm) {
    const want = new Map<string, { text: string; at: THREE.Vector3; cls: string }>();
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    want.set('market', { text: '🧺 Market', at: v(SPOTS.market[0], 3.6, SPOTS.market[1]), cls: 'place' });
    want.set('orders', { text: '📋 Orders', at: v(SPOTS.orders[0], 3.2, SPOTS.orders[1]), cls: 'place' });
    want.set('barn', { text: '🏠 Barn', at: v(SPOTS.barn[0], 7.5, SPOTS.barn[1]), cls: 'place' });
    want.set('well', { text: '💧 Rain well', at: v(SPOTS.well[0], 4, SPOTS.well[1]), cls: 'place' });
    // Every plot says what it's doing: empty, growing (time left at today's speed) or ready.
    const raining = farm.rainUntil > this.now;
    const { slowSpeed } = perks(farm);
    farm.plots.forEach((pl, i) => {
      const at = plotSpot(i);
      const c = cropOf(pl.crop);
      if (!c) want.set(`plot${i}`, { text: '＋ plant', at: v(at.x, 0.6, at.z), cls: 'empty' });
      else if (isRipe(pl)) want.set(`plot${i}`, { text: '✨ ready', at: v(at.x, 1.6, at.z), cls: 'ripe' });
      else {
        const left = Math.ceil((c.grow - pl.grown) / (raining ? 1 : slowSpeed));
        const time = left >= 3600 ? `${Math.floor(left / 3600)} h ${Math.ceil((left % 3600) / 60)} min` : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
        want.set(`plot${i}`, { text: `${raining ? '🌧️' : '🌱'} ${time}`, at: v(at.x, 1.2, at.z), cls: raining ? 'wet' : 'grow' });
      }
    });
    if (farm.plots.length < MAX_PLOTS) {
      const p = plotSpot(farm.plots.length);
      want.set('buyplot', { text: '➕ Plot', at: v(p.x, 2, p.z), cls: 'small' });
    }
    for (const b of BUILDINGS) {
      const [x, z] = SPOTS[b.id];
      const jobs = farm.buildings[b.id];
      if (!jobs) {
        want.set(b.id, { text: farm.level >= b.level ? `${b.emoji} ${b.name}: ${b.cost} coins` : `🔒 ${b.name}: level ${b.level}`, at: v(x, 4.5, z), cls: farm.level >= b.level ? 'buy' : 'locked' });
        continue;
      }
      const ready = jobs.filter((j) => j.grown >= (recipeOf(b.id, j.recipe)?.time ?? Infinity)).length;
      if (ready) want.set(b.id, { text: `${b.emoji} ${ready} ready!`, at: v(x, 4.8, z), cls: 'ready' });
      else if (jobs.length) want.set(b.id, { text: `${b.emoji} working…`, at: v(x, 4.8, z), cls: 'small' });
      else want.set(b.id, { text: `${b.emoji} ${b.name}`, at: v(x, 4.8, z), cls: 'small' });
    }
    for (const p of PLACES) {
      const [x, z] = SPOTS[p.id];
      const top = PLACE_LOOK[p.id][0];
      if (placeDone(farm, p.id)) want.set(p.id, { text: `${p.emoji} ${p.name}`, at: v(x, top + 0.4, z), cls: 'small' });
      else if (farm.level < p.level) want.set(p.id, { text: `🔒 ${p.name}: level ${p.level}`, at: v(x, top, z), cls: 'locked' });
      else want.set(p.id, { text: `🔨 Fix the ${p.name.toLowerCase()}`, at: v(x, top, z), cls: 'buy' });
    }
    for (const [k, l] of this.labels) {
      if (!want.has(k)) {
        l.el.remove();
        this.labels.delete(k);
      }
    }
    for (const [k, w] of want) {
      let l = this.labels.get(k);
      if (!l) {
        const el = document.createElement('div');
        this.labelLayer.appendChild(el);
        l = { el, at: w.at };
        this.labels.set(k, l);
      }
      l.at = w.at;
      if (l.el.textContent !== w.text) l.el.textContent = w.text;
      const cls = `hh-label hh-label--${w.cls}`;
      if (l.el.className !== cls) l.el.className = cls;
    }
  }

  /** Where a farm spot is on the screen (for the guide's pointer), or null while it's off screen. */
  screenOf(p: Pick): { x: number; y: number } | null {
    let at: THREE.Vector3 | null = null;
    if (p.kind === 'plot') at = plotSpot(p.i).add(new THREE.Vector3(0, 0.6, 0));
    else if (p.kind === 'market') at = new THREE.Vector3(SPOTS.market[0], 2, SPOTS.market[1]);
    else if (p.kind === 'orders') at = new THREE.Vector3(SPOTS.orders[0], 2, SPOTS.orders[1]);
    else if (p.kind === 'barn') at = new THREE.Vector3(SPOTS.barn[0], 3, SPOTS.barn[1]);
    else if (p.kind === 'well') at = new THREE.Vector3(SPOTS.well[0], 1.5, SPOTS.well[1]);
    else if (p.kind === 'building' || p.kind === 'place') at = new THREE.Vector3(SPOTS[p.id][0], 2, SPOTS[p.id][1]);
    if (!at) return null;
    const s = at.project(this.camera);
    if (s.z > 1 || Math.abs(s.x) > 1.05 || Math.abs(s.y) > 1.05) return null;
    const r = this.renderer.domElement.getBoundingClientRect();
    return { x: ((s.x + 1) / 2) * r.width, y: ((1 - s.y) / 2) * r.height };
  }

  /** The camera looks at the field again. */
  home() {
    this.controls.target.set(0, 0, 0);
    this.fitCamera();
  }

  /** Looks at one place (the valley list's "Show me"). */
  lookAt(id: string) {
    const s = SPOTS[id];
    if (!s) return;
    const from = this.camera.position.clone().sub(this.controls.target);
    this.controls.target.set(Math.max(-28, Math.min(28, s[0])), 0, Math.max(-20, Math.min(16, s[1])));
    this.camera.position.copy(this.controls.target).add(from);
  }

  private fitCamera() {
    const r = this.host.getBoundingClientRect();
    const aspect = Math.max(0.3, r.width / Math.max(1, r.height));
    // Narrow screens step back so the whole field fits across.
    const d = Math.min(70, Math.max(28, 22 / (0.77 * aspect)));
    const dir = new THREE.Vector3(0, 0.72, 0.7).normalize();
    this.camera.position.copy(this.controls.target).addScaledVector(dir, d);
    this.camera.lookAt(this.controls.target);
  }

  private resize = () => {
    const r = this.host.getBoundingClientRect();
    this.renderer.setSize(r.width, r.height, false);
    this.camera.aspect = r.width / Math.max(1, r.height);
    this.camera.updateProjectionMatrix();
    if (!this.fitted) {
      this.fitted = true;
      this.fitCamera();
    }
  };
  private fitted = false;

  private onVisible = () => {
    this.running = !document.hidden;
    if (this.running) this.loop();
  };

  private onDown = (e: PointerEvent) => {
    this.down = { x: e.clientX, y: e.clientY, t: performance.now() };
  };

  private onUp = (e: PointerEvent) => {
    const d = this.down;
    this.down = null;
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || performance.now() - d.t > 700) return;
    const pick = this.pickAt(e.clientX, e.clientY);
    if (pick) this.onPick(pick);
  };

  /** What is under a point on the screen: a building or place first, else the plot under it. */
  pickAt(cx: number, cy: number): Pick | null {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const hits = ray.intersectObjects(this.scene.children, true);
    for (const h of hits) {
      let o: THREE.Object3D | null = h.object;
      while (o) {
        if (o.userData.pick) return o.userData.pick as Pick;
        o = o.parent;
      }
      if (h.object === this.ground) break;
    }
    // A tap between plots still counts for the nearest one.
    const g = new THREE.Vector3();
    if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), g) && this.farm) {
      for (let i = 0; i < this.farm.plots.length; i++) {
        const p = plotSpot(i);
        if (Math.abs(p.x - g.x) < GAP / 2 && Math.abs(p.z - g.z) < GAP / 2) return { kind: 'plot', i };
      }
    }
    return null;
  }

  private loop = () => {
    if (!this.running) return;
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.loop);
    const nowMs = performance.now();
    const dt = Math.min(0.05, (nowMs - this.last) / 1000);
    this.last = nowMs;
    const t = (nowMs - this.start) / 1000;
    this.controls.update();

    // Rain fades in and out; the light dims a little while it rains.
    const mat = this.rain.material as THREE.LineBasicMaterial;
    mat.opacity += (this.rainOn * 0.55 - mat.opacity) * Math.min(1, dt * 2);
    this.rain.visible = mat.opacity > 0.01;
    if (this.rain.visible) {
      this.rain.position.y = -((t * 22) % 30);
      this.rain.position.x = this.controls.target.x;
      this.rain.position.z = this.controls.target.z;
    }
    const wet = mat.opacity / 0.55;
    this.sun.intensity = 2.4 - wet * 1.1;
    (this.scene.background as THREE.Color).set('#9fd3f0').lerp(new THREE.Color('#8aa3b5'), wet * 0.8);

    // Ripe crops bob a little so they're easy to spot.
    for (const g of this.plots) {
      const crop = g?.getObjectByName('crop');
      if (!crop) continue;
      const ripe = g.userData.ripe === true;
      crop.position.y = ripe ? Math.abs(Math.sin(t * 3 + g.position.x)) * 0.12 : 0;
      // Just planted: the plot hops so the tap shows.
      const since = typeof g.userData.pop === 'number' ? (nowMs - g.userData.pop) / 1000 : 9;
      const hop = since < 0.6 ? Math.sin((since / 0.6) * Math.PI) * 0.25 : 0;
      g.scale.setScalar(1 + hop);
    }
    // Hens peck and potter; cows wander slowly.
    for (const a of this.animals) {
      const k = t * a.speed + a.phase;
      a.obj.position.set(a.home.x + Math.sin(k) * 1.2, a.fly ? 1.4 + Math.sin(k * 3) * 0.3 : 0, a.home.z + Math.sin(k * 0.7) * 0.8);
      a.obj.rotation.y = Math.atan2(Math.cos(k) * 1.2, Math.cos(k * 0.7) * 0.56);
    }
    // A place just rebuilt bounces up.
    for (const { group } of this.places.values()) {
      const since = typeof group.userData.pop === 'number' ? (nowMs - group.userData.pop) / 1000 : 9;
      group.scale.setScalar(since < 1.2 ? 1 + Math.sin((since / 1.2) * Math.PI * 3) * 0.18 * (1 - since / 1.2) : 1);
    }
    this.forSale.rotation.y = Math.sin(t) * 0.05;

    this.renderer.render(this.scene, this.camera);
    // Labels follow their spots on the screen.
    const w = this.renderer.domElement.clientWidth;
    const h = this.renderer.domElement.clientHeight;
    for (const l of this.labels.values()) {
      const s = l.at.clone().project(this.camera);
      const off = s.z > 1 || Math.abs(s.x) > 1.1 || Math.abs(s.y) > 1.1;
      l.el.style.display = off ? 'none' : '';
      if (!off) l.el.style.transform = `translate(-50%, -100%) translate(${((s.x + 1) / 2) * w}px, ${((1 - s.y) / 2) * h}px)`;
    }
  };

  /** Resolves once every model has loaded (for the loading screen). */
  whenReady(): Promise<void> {
    return this.ready;
  }

  dispose() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.resize);
    document.removeEventListener('visibilitychange', this.onVisible);
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.labelLayer.remove();
    for (const s of this.sparkles) s.material.dispose();
  }
}

/** Crop ids with a model (the screen checks this in a test). */
export const CROP_MODELS = CROPS.map((c) => `crop-${c.id}`);
