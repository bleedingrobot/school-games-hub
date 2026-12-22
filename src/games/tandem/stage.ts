/**
 * Draws Tandem Drift with three.js (docs/TANDEM-PLAN.md): the road and everything on it from the shared course, the land and
 * scenery round it, the car with its two drivers, and dust, sparks and skid marks. Everything is made in code. It reads the
 * driver (drive.ts) and never changes the play.
 */
import * as THREE from 'three';
import type { Did } from '../../../shared/tandem/car';
import { forward } from '../../../shared/tandem/car';
import { gateAt, moverAt, spot, STEP, type Course, type Mover } from '../../../shared/tandem/course';
import { CarModel } from './cars';
import type { Driver } from './drive';
import { arrows, ball, bar, box, cone, join, LOOK, lump, NIGHT, painted, PROPS, ring, roadPicture, solid, tube, type World } from './looks';

export type Heard = Did | 'wheel' | 'swap' | 'stop' | 'horn' | 'turbo' | 'splash' | 'finish' | 'bell' | 'baa';

const PUFFS = 150;
const SKIDS = 220;
const CELL = 6;
/** Land is drawn this far from the road. */
const LAND = 96;

const noise = (x: number, z: number) => Math.sin(x * 0.031 + 1.7) * Math.cos(z * 0.027) + 0.5 * Math.sin(x * 0.071 - z * 0.053) + 0.25 * Math.sin(x * 0.17 + z * 0.13);

interface Moving { m: Mover; root: THREE.Object3D; ball?: THREE.Object3D; was: number }
interface Barrier { arms: THREE.Object3D[]; lights: THREE.Mesh[]; train: THREE.Object3D | null; i: number; open: boolean }

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(58, 1, 0.3, 700);
  private sun = new THREE.DirectionalLight('#fff', 2.4);
  private hemi = new THREE.HemisphereLight('#fff', '#888', 1.5);
  private world: THREE.Group | null = null;
  private mats: THREE.Material[] = [];
  private car: CarModel | null = null;
  private look = -1;
  private shadow: THREE.Mesh;
  private flames: THREE.Mesh[] = [];
  private moving: Moving[] = [];
  private barriers: Barrier[] = [];
  private gold: THREE.Object3D[] = [];
  private spin: { o: THREE.Object3D; axis: 'x' | 'y' | 'z'; by: number }[] = [];
  private slide: { map: THREE.Texture; by: number }[] = [];
  private arches: { s: number; o: THREE.Object3D; done: boolean }[] = [];
  private bouncers: { s: number; o: THREE.Object3D; at: number }[] = [];
  private puffs: THREE.InstancedMesh;
  private puff = Array.from({ length: PUFFS }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 1, max: 1, size: 0, g: 0 }));
  private nextPuff = 0;
  private skids: THREE.InstancedMesh;
  private nextSkid = 0;
  private skidAt = { x: 0, z: 0 };
  private cam = { x: 0, y: 0, z: 0, h: 0, ready: false, zoom: 0 };
  private before = { key: '', sp: -1, wheels: 0, sw: 0, part: 0, horn: -1e6, q: false, end: false, out: false, tb: 0 };
  private t = 0;
  private slow = 0;
  private quality = 0;
  private confetti = 0;
  private shake = 0;
  private size = { w: 0, h: 0 };
  private at = { x: 0, y: 0, z: 0, h: 0 };

  constructor(private o: { canvas: HTMLCanvasElement; run: Driver; heard: (h: Heard, hard?: number) => void; calm: boolean }) {
    this.renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    Object.assign(this.sun.shadow.camera, { left: -34, right: 34, top: 40, bottom: -26, near: 1, far: 130 });
    this.sun.shadow.bias = -0.001;
    this.sun.shadow.normalBias = 0.06;
    this.scene.add(this.sun, this.sun.target, this.hemi);
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2).scale(1.15, 1, 1.9), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false }));
    this.scene.add(this.shadow);
    for (const x of [0.4, -0.4]) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.7, 10).rotateX(-Math.PI / 2).translate(0, 0, -0.85), new THREE.MeshBasicMaterial({ color: '#ffb52e', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
      f.position.set(x, 0.62, -1.85);
      f.visible = false;
      this.flames.push(f);
    }
    this.puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#fff', emissive: '#777', transparent: true, opacity: 0.8 }), PUFFS);
    this.skids = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1b1b26', transparent: true, opacity: 0.32, depthWrite: false }), SKIDS);
    for (const m of [this.puffs, this.skids]) {
      m.frustumCulled = false;
      const none = new THREE.Matrix4().makeScale(0, 0, 0);
      for (let i = 0; i < m.count; i++) m.setMatrixAt(i, none);
      this.scene.add(m);
    }
    this.puffs.setColorAt(0, new THREE.Color('#fff'));
    this.resize();
  }

  // ------------------------------------------------------------ building a course

  private clear() {
    if (!this.world) return;
    this.scene.remove(this.world);
    this.world.traverse((x) => {
      if (x instanceof THREE.Mesh) (x.geometry as THREE.BufferGeometry).dispose();
      if (x instanceof THREE.InstancedMesh) x.dispose();
    });
    for (const m of this.mats) m.dispose();
    this.mats = [];
    this.moving = [];
    this.barriers = [];
    this.gold = [];
    this.spin = [];
    this.slide = [];
    this.arches = [];
    this.bouncers = [];
  }
  private mat<M extends THREE.Material>(m: M): M {
    this.mats.push(m);
    return m;
  }

  private build(c: Course) {
    this.clear();
    const look = LOOK[c.world];
    const world = new THREE.Group();
    this.world = world;
    this.scene.add(world);
    const far = c.world === NIGHT ? 210 : 260;
    this.scene.fog = new THREE.Fog(look.fog, 70, far);
    this.sun.color.set(look.sun);
    this.sun.intensity = look.sunny;
    this.hemi.color.set(look.hemi[0]);
    this.hemi.groundColor.set(look.hemi[1]);
    this.hemi.intensity = look.light;
    this.cam.ready = false;
    const plain = this.mat(new THREE.MeshLambertMaterial({ vertexColors: true }));
    const flat = this.mat(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    const add = (g: THREE.BufferGeometry, m: THREE.Material = plain, shade = true) => {
      const mesh = new THREE.Mesh(g, m);
      mesh.castShadow = shade;
      mesh.receiveShadow = true;
      world.add(mesh);
      return mesh;
    };
    this.sky(look, world);
    const land = this.land(c, look, add, flat);
    this.road(c, look, world);
    this.edges(c, look, world, plain);
    this.scenery(c, world, plain, land);

    const place = (o: THREE.Object3D, s: number, d: number, up = 0) => {
      const p = spot(c, s, d);
      o.position.set(p.x, p.y + up, p.z);
      o.rotation.y = p.h;
      return o;
    };
    // ---- ramps, pads
    const wood = this.mat(new THREE.MeshLambertMaterial({ map: arrows('ramp', '#f0b04a', '#ffffff'), side: THREE.DoubleSide }));
    for (const r of c.ramps) {
      const len = r.s1 - r.s0;
      const w = c.road[Math.round(r.s1 / STEP)].w - 0.3;
      const g = new THREE.BufferGeometry();
      const v = [[w, 0, 0], [-w, 0, 0], [w, r.up, len], [-w, r.up, len], [w, -0.4, len], [-w, -0.4, len]];
      const tri = (a: number, b: number, d: number) => [v[a], v[b], v[d]].flat();
      g.setAttribute('position', new THREE.Float32BufferAttribute([...tri(0, 2, 1), ...tri(1, 2, 3), ...tri(2, 4, 3), ...tri(3, 4, 5), ...tri(0, 4, 2), ...tri(1, 3, 5)], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 2, 3, 0, 3, 0, 0, 2, 3, 2, 0, 0, 0, 0.3, 3, 0, 3, 0, 0, 0.3, 3, 0.3, 0, 0, 1, 0, 1, 0.3, 0, 0, 1, 0.3, 1, 0], 2));
      g.computeVertexNormals();
      place(add(g, wood), r.s0, 0, 0.05);
    }
    for (const p of c.pads) {
      const len = p.s1 - p.s0;
      if (p.kind === 'boost') {
        const map = arrows('boost', '#ff8a1f', '#fff7a8').clone();
        map.needsUpdate = true;
        this.slide.push({ map, by: -1.6 });
        const m = add(new THREE.PlaneGeometry(p.half * 2, len).rotateX(-Math.PI / 2).rotateY(Math.PI), this.mat(new THREE.MeshBasicMaterial({ map })), false);
        place(m, (p.s0 + p.s1) / 2, p.d, 0.09);
      } else if (p.kind === 'mud') {
        const blobs = Array.from({ length: 9 }, (_, i) => solid(new THREE.CylinderGeometry(1.25 + (i % 3) * 0.3, 1.4 + (i % 3) * 0.3, 0.05, 14).scale(1, 1, 1.15).translate(((i % 2) - 0.5) * (p.half - 0.7) * 1.2, i * 0.002, -len / 2 + 1 + (i * (len - 2)) / 8), i % 3 ? '#6b4526' : '#7d5230'));
        place(add(join(blobs), plain, false), (p.s0 + p.s1) / 2, p.d, 0.08);
      } else if (p.kind === 'bounce') {
        const pad = join([tube(1.9, 2, 0.3, 4, 0.15, 0, '#ff4fa8', 22), tube(1.9, 2, 0.3, 0, 0.15, 0, '#33d6e8', 22), tube(1.9, 2, 0.3, -4, 0.15, 0, '#ffe14d', 22), ...[4, 0, -4].map((x) => tube(1.1, 1.1, 0.34, x, 0.16, 0, '#ffffff', 22))]);
        const o = place(add(pad, plain, false), (p.s0 + p.s1) / 2, 0, 0);
        this.bouncers.push({ s: (p.s0 + p.s1) / 2, o, at: -9 });
      } else {
        // Wind socks and blowing leaves say which way.
        for (let s = p.s0; s < p.s1; s += 14) {
          const sock = join([tube(0.1, 0.12, 5, 0, 2.5, 0, '#ffffff', 6), ...[0, 1, 2, 3].map((i) => solid(new THREE.CylinderGeometry(0.5 - i * 0.08, 0.56 - i * 0.08, 0.7, 10).rotateZ(Math.PI / 2).translate(-Math.sign(p.push) * (0.5 + i * 0.7), 4.7, 0), i % 2 ? '#ffffff' : '#ff5f3c'))]);
          place(add(sock), s, -Math.sign(p.push) * (c.road[Math.round(s / STEP)].w + 0.9));
        }
      }
    }
    // ---- things in the way
    const posts: Record<string, () => THREE.BufferGeometry> = {
      bale: () => join([bar(1.15, 1.9, 0, 1.15, 0, '#f2c14e', 'x', 18), bar(0.75, 1.94, 0, 1.15, 0, '#d9a233', 'x', 14), bar(0.35, 1.98, 0, 1.15, 0, '#f7d57a', 'x', 10)]),
      barrel: () => join([tube(0.85, 0.85, 2, 0, 1, 0, '#e8742f', 16), tube(0.92, 0.92, 0.25, 0, 0.5, 0, '#ffffff', 16), tube(0.92, 0.92, 0.25, 0, 1.5, 0, '#ffffff', 16)]),
      snowman: () => join([lump(1.15, 0, 0.9, 0, '#ffffff', 2), lump(0.8, 0, 2.3, 0, '#ffffff', 2), lump(0.55, 0, 3.3, 0, '#ffffff', 2), cone(0.12, 0.7, 0, 0, 0, '#ff8a1f').rotateX(-Math.PI / 2).translate(0, 3.3, -0.8), tube(0.42, 0.42, 0.6, 0, 3.95, 0, '#2b3350', 14), tube(0.66, 0.66, 0.08, 0, 3.7, 0, '#2b3350', 14), solid(new THREE.TorusGeometry(0.52, 0.14, 8, 16).rotateX(Math.PI / 2).translate(0, 2.85, 0), '#e8342f')]),
      rock: () => join([lump(1.35, 0, 0.8, 0, '#b8482a'), lump(0.8, 0.7, 0.4, 0.6, '#d8713f')]),
      drum: () => join([tube(1, 1, 1.7, 0, 0.85, 0, '#ff4fa8', 18), tube(1.08, 1.08, 0.2, 0, 0.1, 0, '#ffe14d', 18), tube(1.08, 1.08, 0.2, 0, 1.6, 0, '#ffe14d', 18), tube(0.98, 0.98, 0.1, 0, 1.74, 0, '#ffffff', 18)]),
      island: () => join([tube(1.9, 2.1, 0.7, 0, 0.35, 0, look.edge[1], 18), tube(1.6, 1.6, 0.2, 0, 0.72, 0, look.grass[0], 18), lump(0.9, 0, 1.4, 0, '#4cba45', 1), lump(0.3, 0.5, 2, 0.4, '#ff6fa8'), lump(0.3, -0.5, 1.9, -0.3, '#ffe14d')]),
    };
    for (const kind of Object.keys(posts)) {
      const list = c.posts.filter((p) => p.look === kind);
      if (!list.length) continue;
      const im = new THREE.InstancedMesh(posts[kind](), plain, list.length);
      const m = new THREE.Matrix4();
      list.forEach((p, i) => {
        const at = spot(c, p.s, p.d);
        im.setMatrixAt(i, m.makeRotationY(at.h).setPosition(at.x, at.y, at.z));
      });
      im.castShadow = true;
      im.computeBoundingSphere();
      world.add(im);
    }
    // ---- things that move
    for (const mv of c.movers) {
      const root = new THREE.Group();
      let round: THREE.Object3D | undefined;
      const part = (g: THREE.BufferGeometry, to: THREE.Object3D = root) => {
        const x = new THREE.Mesh(g, plain);
        x.castShadow = true;
        to.add(x);
        return x;
      };
      if (mv.look === 'sheep') {
        part(join([...[[0, 1.1, 0, 0.8], [0.45, 1.2, 0.3, 0.5], [-0.45, 1.2, 0.3, 0.5], [0.4, 1.2, -0.4, 0.5], [-0.4, 1.2, -0.4, 0.5], [0, 1.6, 0, 0.55]].map(([x, y, z, r]) => lump(r, x, y, z, '#ffffff', 1)), ball(0.36, 0, 1.45, 0.98, '#3a3346', 0.85, 1, 1.1), ball(0.1, 0.34, 1.6, 0.95, '#3a3346', 2, 0.7, 1), ball(0.1, -0.34, 1.6, 0.95, '#3a3346', 2, 0.7, 1), ball(0.07, 0.16, 1.55, 1.32, '#ffffff'), ball(0.07, -0.16, 1.55, 1.32, '#ffffff'), ...[[0.35, 0.45], [-0.35, 0.45], [0.35, -0.45], [-0.35, -0.45]].map(([x, z]) => tube(0.1, 0.1, 0.7, x, 0.35, z, '#3a3346', 6))]));
      } else {
        const r = mv.r;
        const skin = mv.look === 'swing' ? ['#ff9a2e', '#ffe14d'] : c.world === 2 ? ['#ffffff', '#cfe2ff'] : c.world === NIGHT ? ['#ff4fa8', '#33d6e8'] : ['#c9552f', '#e58a4a'];
        round = new THREE.Group();
        round.position.y = mv.look === 'swing' ? 1.5 : r;
        root.add(round);
        part(join([lump(r, 0, 0, 0, skin[0], 2), ...[0, 1, 2, 3, 4, 5].map((i) => lump(r * 0.42, Math.sin(i * 2.1) * r * 0.68, Math.cos(i * 1.7) * r * 0.68, Math.sin(i * 1.3 + 1) * r * 0.62, skin[1], 1))]), round);
        if (mv.look === 'swing') {
          // A lantern on a rope from a tall frame.
          const w = c.road[Math.round(mv.s / STEP)].w + 1.6;
          const frame = join([tube(0.25, 0.3, 10, w, 5, 0, '#7a4fe0', 8), tube(0.25, 0.3, 10, -w, 5, 0, '#7a4fe0', 8), bar(0.25, w * 2, 0, 10, 0, '#33d6e8', 'x', 8), ...Array.from({ length: 9 }, (_, i) => ball(0.22, -w + (i * w) / 4, 9.6, 0, i % 2 ? '#ffe14d' : '#ff4fa8'))]);
          place(add(frame), mv.s, 0);
          part(tube(0.07, 0.07, 1, 0, 0.5, 0, '#ffffff', 5), round).name = 'rope';
        }
      }
      world.add(root);
      this.moving.push({ m: mv, root, ball: round, was: 0 });
    }
    // ---- gates and trains
    c.gates.forEach((g, i) => {
      const w = c.road[Math.round(g.s / STEP)].w + 0.8;
      const holder = place(new THREE.Group(), g.s, 0) as THREE.Group;
      world.add(holder);
      const put = (geo: THREE.BufferGeometry, to: THREE.Object3D, m: THREE.Material = plain) => {
        const x = new THREE.Mesh(geo, m);
        x.castShadow = true;
        to.add(x);
        return x;
      };
      put(join([tube(0.28, 0.34, 3.4, w, 1.7, 0, '#ffffff', 10), tube(0.28, 0.34, 3.4, -w, 1.7, 0, '#ffffff', 10), box(1.5, 0.7, 0.2, w, 3.6, 0, '#2b3350'), box(1.5, 0.7, 0.2, -w, 3.6, 0, '#2b3350')]), holder);
      const arms = [1, -1].map((k) => {
        const arm = new THREE.Group();
        arm.position.set(k * w, 1.25, 0);
        put(join(Array.from({ length: 6 }, (_, j) => box(w / 6, 0.34, 0.2, -k * (j + 0.5) * (w / 6), 0, 0, j % 2 ? '#ffffff' : '#e8342f'))), arm);
        arm.userData.k = k;
        holder.add(arm);
        return arm;
      });
      const lights = [w + 0.4, w - 0.4, -w + 0.4, -w - 0.4].map((x) => {
        const l = put(new THREE.SphereGeometry(0.24, 10, 8), holder, this.mat(new THREE.MeshBasicMaterial({ color: '#ff2a1f' })));
        l.position.set(x, 3.6, -0.15);
        l.castShadow = false;
        return l;
      });
      let train: THREE.Object3D | null = null;
      if (g.train) {
        train = new THREE.Group();
        const loco = join([box(2.2, 1.6, 4.6, 0, 1.5, 0, '#e8342f'), box(2.4, 2.4, 1.8, 0, 2.2, -1.6, '#2f5fd0'), tube(0.3, 0.45, 1.4, 0, 2.9, 1.5, '#2b3350'), bar(1, 0.5, 0, 1.6, 2.4, '#ffd23f', 'z', 16), ball(0.3, 0, 2.2, 2.7, '#fff6c0'), ...[1.5, 0, -1.6].flatMap((z) => [1.1, -1.1].map((x) => bar(0.55, 0.2, x, 0.6, z, '#2b3350', 'x', 14)))]);
        const wagons = [0, 1, 2].map((j) => join([box(2.2, 1.4, 4, 0, 1.5, -5.2 - j * 4.8, ['#ffd23f', '#3fae3f', '#ff8a1f'][j]), lump(1, 0, 2.4, -5.2 - j * 4.8, ['#f2c14e', '#8a5a34', '#e8342f'][j], 1), ...[1.2, -1.2].flatMap((z) => [1.1, -1.1].map((x) => bar(0.45, 0.2, x, 0.55, z - 5.2 - j * 4.8, '#2b3350', 'x', 12)))]));
        put(join([loco, ...wagons]), train);
        train.rotation.y = Math.PI / 2;
        train.position.z = 4.2;
        holder.add(train);
        put(join([...[3.4, 5].map((z) => box(90, 0.14, 0.16, 0, 0.12, z, '#a7b3c4')), ...Array.from({ length: 40 }, (_, j) => box(0.5, 0.08, 2.6, -39 + j * 2, 0.05, 4.2, '#7a5233'))]), holder);
      }
      this.barriers.push({ arms, lights, train, i, open: true });
    });
    // ---- arches: swaps, pit stops, the finish
    const banner = (words: string, back: string, ink: string) => painted(`banner${words}`, 512, 96, (p) => {
      p.fillStyle = back;
      p.fillRect(0, 0, 512, 96);
      p.fillStyle = ink;
      p.font = '900 74px system-ui, sans-serif';
      p.textAlign = 'center';
      p.textBaseline = 'middle';
      p.fillText(words, 256, 52);
    });
    const arch = (s: number, words: string, back: string, ink: string, posts: [string, string]) => {
      const w = c.road[Math.round(s / STEP)].w + 1;
      const holder = place(new THREE.Group(), s, 0) as THREE.Group;
      const legs = new THREE.Mesh(join([w, -w].flatMap((x) => Array.from({ length: 6 }, (_, j) => tube(0.45, 0.45, 1, x, 0.5 + j, 0, posts[j % 2], 12)))), plain);
      legs.castShadow = true;
      const face = new THREE.Mesh(new THREE.BoxGeometry(w * 2 + 0.9, 1.9, 0.5), this.mat(new THREE.MeshBasicMaterial({ map: banner(words, back, ink) })));
      face.position.y = 6.3;
      face.rotation.y = 0;
      holder.add(legs, face);
      world.add(holder);
      return holder;
    };
    for (const s of c.swaps) {
      const o = arch(s, '⇄ SWAP! ⇄', '#8a3fe0', '#ffffff', ['#8a3fe0', '#ffd23f']);
      const veil = new THREE.Mesh(new THREE.PlaneGeometry(c.road[Math.round(s / STEP)].w * 2 + 1, 5.2), this.mat(new THREE.MeshBasicMaterial({ color: '#c58aff', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })));
      veil.position.y = 2.7;
      o.add(veil);
      this.arches.push({ s, o: veil, done: false });
    }
    for (const p of c.pits) arch(c.stops[p] + 2, 'PIT STOP', '#ffffff', '#1657b8', ['#1657b8', '#ffffff']);
    arch(4, 'START', '#2f9c3f', '#ffffff', ['#2f9c3f', '#ffffff']);
    arch(c.length, 'FINISH', '#1f2a44', '#ffffff', ['#1f2a44', '#ffffff']);
    const check = painted('check', 64, 64, (g) => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = '#1f2a44';
      g.fillRect(0, 0, 32, 32);
      g.fillRect(32, 32, 32, 32);
    }).clone();
    check.needsUpdate = true;
    check.repeat.set(6, 1.5);
    place(add(new THREE.PlaneGeometry(12, 3).rotateX(-Math.PI / 2), this.mat(new THREE.MeshLambertMaterial({ map: check })), false), c.length, 0, 0.06);
    // ---- golden wheels
    const glow = painted('glow', 128, 128, (g) => {
      const soft = g.createRadialGradient(64, 64, 20, 64, 64, 64);
      soft.addColorStop(0, 'rgba(255,240,150,.75)');
      soft.addColorStop(1, 'rgba(255,240,150,0)');
      g.clearRect(0, 0, 128, 128);
      g.fillStyle = soft;
      g.fillRect(0, 0, 128, 128);
    });
    const gold = this.mat(new THREE.MeshPhongMaterial({ color: '#ffc21f', emissive: '#a35a00', shininess: 90 }));
    for (const w of c.wheels) {
      const o = place(new THREE.Group(), w.s, w.d, 1.35);
      const g = join([ring(0.95, 0.26, 0, 0, 0, '#fff'), ring(0.28, 0.14, 0, 0, 0, '#fff', 12), ...[0, 1, 2, 3, 4].map((i) => solid(new THREE.BoxGeometry(0.16, 0.8, 0.14).translate(0, 0.5, 0).rotateZ((i * Math.PI * 2) / 5), '#fff'))]);
      const mesh = new THREE.Mesh(g, gold);
      mesh.castShadow = true;
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 3.3), this.mat(new THREE.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, side: THREE.DoubleSide })));
      o.add(mesh, halo);
      world.add(o);
      this.gold.push(o);
    }
    this.landmark(c, world, plain);
  }

  private sky(look: World, world: THREE.Group) {
    const g = new THREE.SphereGeometry(560, 24, 14);
    const pos = g.attributes.position;
    const [a, b, d] = look.sky.map((x) => new THREE.Color(x));
    const mix = new THREE.Color();
    const list = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const k = pos.getY(i) / 560;
      if (k > 0.3) mix.copy(b).lerp(a, Math.min(1, (k - 0.3) / 0.6));
      else mix.copy(new THREE.Color(look.fog)).lerp(k > 0.06 ? d : new THREE.Color(look.fog), 1).lerp(b, Math.max(0, (k - 0.06) / 0.24));
      mix.toArray(list, i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(list, 3));
    const sky = new THREE.Mesh(g, this.mat(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));
    sky.renderOrder = -2;
    sky.name = 'sky';
    world.add(sky);
    const puffs: THREE.BufferGeometry[] = [];
    const night = look === LOOK[NIGHT];
    for (let i = 0; i < (night ? 90 : 16); i++) {
      const turn = i * 2.4;
      const up = night ? 90 + ((i * 53) % 300) : 95 + ((i * 47) % 90);
      const r = 430;
      if (night) puffs.push(lump(1 + (i % 3) * 0.7, Math.sin(turn) * r, up, Math.cos(turn) * r, i % 5 ? '#ffffff' : '#ffe98a'));
      else for (const [x, y, q] of [[0, 0, 17], [18, -3, 13], [-17, -2, 14], [5, 8, 11]]) puffs.push(ball(q, Math.sin(turn) * r + Math.cos(turn) * x, up + y, Math.cos(turn) * r - Math.sin(turn) * x, '#ffffff', 1, 0.6, 1, 10));
    }
    puffs.push(night ? ball(26, -160, 210, 380, '#fff3c4', 1, 1, 1, 24) : ball(24, -190, 230, 340, '#fff3b0', 1, 1, 1, 24));
    const cloud = new THREE.Mesh(join(puffs), this.mat(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, opacity: 0.92, depthWrite: false })));
    cloud.renderOrder = -1;
    sky.add(cloud);
  }

  /** The land: a grid as far as LAND from the road. Gives back its height anywhere on it (null off it), and how far the road is. */
  private land(c: Course, look: World, add: (g: THREE.BufferGeometry, m?: THREE.Material, shade?: boolean) => THREE.Mesh, flat: THREE.Material) {
    const r = c.road;
    const xs = r.map((p) => p.x);
    const zs = r.map((p) => p.z);
    const x0 = Math.min(...xs) - LAND;
    const z0 = Math.min(...zs) - LAND;
    const nx = Math.ceil((Math.max(...xs) + LAND - x0) / CELL) + 1;
    const nz = Math.ceil((Math.max(...zs) + LAND - z0) / CELL) + 1;
    const near = new Float32Array(nx * nz).fill(1e9);
    const which = new Int32Array(nx * nz).fill(-1);
    const reach = Math.ceil(LAND / CELL);
    for (let i = 0; i < r.length; i += 2) {
      const cx = Math.round((r[i].x - x0) / CELL);
      const cz = Math.round((r[i].z - z0) / CELL);
      for (let a = Math.max(0, cx - reach); a <= Math.min(nx - 1, cx + reach); a++) {
        for (let b = Math.max(0, cz - reach); b <= Math.min(nz - 1, cz + reach); b++) {
          const d = (x0 + a * CELL - r[i].x) ** 2 + (z0 + b * CELL - r[i].z) ** 2;
          const k = b * nx + a;
          if (d < near[k]) [near[k], which[k]] = [d, i];
        }
      }
    }
    // Where there is no land beside the road: over gaps, and beside planks.
    const low = r.map((p, i) => (p.m < 0 || c.gaps.some((g) => i * STEP > g.s0 - 1 && i * STEP < g.s1 + 1) ? 1 : 0));
    const pos = new Float32Array(nx * nz * 3);
    const col = new Float32Array(nx * nz * 3);
    const [g0, g1, g2] = look.grass.map((x) => new THREE.Color(x));
    const mix = new THREE.Color();
    for (let b = 0; b < nz; b++) {
      for (let a = 0; a < nx; a++) {
        const k = b * nx + a;
        const x = x0 + a * CELL;
        const z = z0 + b * CELL;
        const i = Math.max(0, which[k]);
        const p = r[i];
        const d = Math.sqrt(near[k]);
        const out = Math.max(0, d - p.w - Math.max(0, p.m) - 3);
        let y = p.y - 0.16;
        const rise = Math.min(1, out / 26);
        y += rise * rise * (noise(x, z) * 0.6 + 0.55) * look.hills;
        let wet = 0;
        for (let j = -4; j <= 4; j++) wet = Math.max(wet, (low[Math.min(r.length - 1, Math.max(0, i + j))] ?? 0) * (Math.abs(j) < 2 || d > p.w + 2 ? 1 : 0));
        if (wet) y -= (9 + rise * look.hills) * Math.max(0, Math.min(1, 1.6 - out / 46));
        pos.set([x, y, z], k * 3);
        mix.copy(g0).lerp(g1, Math.min(1, out / 30 + (noise(x * 3, z * 3) + 1) * 0.16));
        if (wet && out < 30) mix.lerp(g2, 0.8);
        else if (rise > 0.6 && noise(x * 2 + 40, z * 2) > 0.75) mix.lerp(g2, 0.35);
        mix.toArray(col, k * 3);
      }
    }
    const index: number[] = [];
    const most = LAND * LAND;
    for (let b = 0; b < nz - 1; b++) {
      for (let a = 0; a < nx - 1; a++) {
        const k = b * nx + a;
        if (near[k] < most && near[k + 1] < most && near[k + nx] < most && near[k + nx + 1] < most) index.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    add(g, flat, false);
    // Water (or whatever is down there), and a wide plain so the land never ends in the air.
    const base = Math.min(...r.map((p) => p.y));
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), this.mat(new THREE.MeshPhongMaterial({ color: look.water, shininess: 70, specular: '#557799' })));
    sea.position.set((x0 + (nx * CELL) / 2), base - 4.2, z0 + (nz * CELL) / 2);
    sea.name = 'sea';
    this.world?.add(sea);
    return (x: number, z: number): { y: number; d: number; wet: boolean } | null => {
      const a = Math.round((x - x0) / CELL);
      const b = Math.round((z - z0) / CELL);
      if (a < 1 || b < 1 || a >= nx - 1 || b >= nz - 1) return null;
      const fa = Math.floor((x - x0) / CELL);
      const fb = Math.floor((z - z0) / CELL);
      const u = (x - x0) / CELL - fa;
      const v = (z - z0) / CELL - fb;
      const h = (p: number, q: number) => pos[(q * nx + p) * 3 + 1];
      const y = u + v < 1 ? h(fa, fb) + (h(fa + 1, fb) - h(fa, fb)) * u + (h(fa, fb + 1) - h(fa, fb)) * v : h(fa + 1, fb + 1) + (h(fa, fb + 1) - h(fa + 1, fb + 1)) * (1 - u) + (h(fa + 1, fb) - h(fa + 1, fb + 1)) * (1 - v);
      const k = b * nx + a;
      if (near[k] >= (LAND - 14) ** 2) return null;
      const p = r[Math.max(0, which[k])];
      return { y, d: Math.sqrt(near[k]) - p.w - Math.max(0, p.m), wet: y < base - 3.4 };
    };
  }

  private road(c: Course, look: World, world: THREE.Group) {
    const r = c.road;
    const mats = ([0, 1, 2, 3] as const).map((k) => this.mat(new THREE.MeshLambertMaterial({ map: roadPicture(c.world, k), side: THREE.DoubleSide, ...(k === 2 ? { emissive: '#2a5f80', emissiveIntensity: 0.25 } : {}) })));
    const under = this.mat(new THREE.MeshLambertMaterial({ color: c.world === NIGHT ? '#4a35a0' : '#9a6a40', side: THREE.DoubleSide }));
    const gone = (s: number) => c.gaps.some((g) => s > g.s0 + 0.1 && s < g.s1 - 0.1);
    let from = 0;
    const lay = (a: number, b: number) => {
      if (b <= a) return;
      const pos: number[] = [];
      const uv: number[] = [];
      const nor: number[] = [];
      const idx: number[] = [];
      const side: number[] = [];
      for (let i = a; i <= b; i++) {
        const p = r[i];
        const cx = Math.cos(p.h);
        const sx = Math.sin(p.h);
        pos.push(p.x - cx * p.w, p.y + 0.02, p.z + sx * p.w, p.x + cx * p.w, p.y + 0.02, p.z - sx * p.w);
        uv.push(1, (i * STEP) / 16, 0, (i * STEP) / 16);
        nor.push(0, 1, 0, 0, 1, 0);
        const k = (i - a) * 2;
        if (i < b) {
          idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
          const q = r[i + 1];
          for (const e of [1, -1]) {
            const [ax, az, bx, bz] = [p.x - e * cx * p.w, p.z + e * sx * p.w, q.x - e * Math.cos(q.h) * q.w, q.z + e * Math.sin(q.h) * q.w];
            side.push(ax, p.y, az, bx, q.y, bz, ax, p.y - 0.9, az, bx, q.y, bz, bx, q.y - 0.9, bz, ax, p.y - 0.9, az);
          }
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      const m = new THREE.Mesh(g, mats[r[Math.min(b, a + 1)].f]);
      m.receiveShadow = true;
      world.add(m);
      const h = new THREE.BufferGeometry();
      h.setAttribute('position', new THREE.Float32BufferAttribute(side, 3));
      h.computeVertexNormals();
      world.add(new THREE.Mesh(h, under));
    };
    for (let i = 1; i < r.length; i++) {
      const end = i === r.length - 1;
      if (gone(i * STEP) || gone(i * STEP - 1)) {
        if (from >= 0) lay(from, i - 1);
        from = -1;
        continue;
      }
      if (from < 0) from = i;
      else if (end || r[i].f !== r[Math.min(r.length - 1, i + 1)].f || i - from >= 45) {
        lay(from, i);
        from = i;
      }
    }
    // Legs under the planks.
    const legs: THREE.BufferGeometry[] = [];
    r.forEach((p, i) => {
      if (p.m >= 0 || i % 5) return;
      for (const e of [1, -1]) legs.push(tube(0.28, 0.34, 9, p.x - e * Math.cos(p.h) * (p.w - 0.5), p.y - 5, p.z + e * Math.sin(p.h) * (p.w - 0.5), look.edge[1], 7));
    });
    if (legs.length) world.add(new THREE.Mesh(join(legs), this.mat(new THREE.MeshLambertMaterial({ vertexColors: true }))));
  }

  /** Fences, rails, bollards and tunnels along the road. */
  private edges(c: Course, look: World, world: THREE.Group, plain: THREE.Material) {
    const r = c.road;
    const at: { fence: THREE.Matrix4[]; rail: THREE.Matrix4[]; stud: THREE.Matrix4[] } = { fence: [], rail: [], stud: [] };
    const m = (x: number, y: number, z: number, h: number) => new THREE.Matrix4().makeRotationY(h).setPosition(x, y, z);
    for (let i = 1; i < r.length - 2; i += 2) {
      const p = r[i];
      if (c.gaps.some((g) => i * STEP > g.s0 - 2 && i * STEP < g.s1 + 2)) continue;
      for (const e of [1, -1]) {
        const d = p.w + (p.m < 0 ? -0.1 : p.m) + (p.m > 1 ? 1.2 : 0.3);
        const x = p.x - e * Math.cos(p.h) * d;
        const z = p.z + e * Math.sin(p.h) * d;
        if (p.m < 0) at.stud.push(m(x, p.y, z, p.h));
        else if (Math.abs(r[i + 2].m - r[i - 1].m) > 1.2) continue;
        else if (p.m > 1) at.fence.push(m(x, p.y - 0.1, z, p.h));
        else at.rail.push(m(x, p.y, z, p.h));
      }
    }
    const posts = c.world === 2 ? ['#e8342f', '#ffffff'] : c.world === NIGHT ? ['#7a4fe0', '#33d6e8'] : c.world === 3 ? ['#a5542f', '#e8a15a'] : ['#ffffff', '#ffffff'];
    const make = {
      fence: join([box(0.24, 1.3, 0.24, 0, 0.65, -1.9, posts[0]), box(0.12, 0.2, 4.1, 0, 1.05, 0, posts[1]), box(0.12, 0.2, 4.1, 0, 0.55, 0, posts[1])]),
      rail: join([box(0.35, 0.5, 4.2, 0, 0.75, 0, look.edge[0]), box(0.37, 0.16, 4.2, 0, 0.75, 0, look.edge[1]), box(0.25, 0.8, 0.3, 0, 0.35, 0, '#8a94ab')]),
      stud: join([tube(0.2, 0.24, 0.7, 0, 0.35, 0, look.edge[1], 8), ball(0.24, 0, 0.8, 0, '#ffe98a')]),
    };
    for (const k of ['fence', 'rail', 'stud'] as const) {
      // In stretches, so what is behind the camera isn't drawn.
      for (let i = 0; i < at[k].length; i += 120) {
        const list = at[k].slice(i, i + 120);
        const im = new THREE.InstancedMesh(make[k].clone(), plain, list.length);
        list.forEach((x, j) => im.setMatrixAt(j, x));
        im.computeBoundingSphere();
        world.add(im);
      }
      make[k].dispose();
    }
    for (const t of c.tunnels) {
      const a = Math.round(t.s0 / STEP);
      const b = Math.round(t.s1 / STEP);
      const rib = c.world === 2 ? ['#a8dcff', '#d8f2ff'] : c.world === NIGHT ? ['#5a2fc2', '#ff4fa8'] : c.world === 3 ? ['#b8482a', '#d8713f'] : ['#8a94ab', '#b9c3d6'];
      const parts: THREE.BufferGeometry[] = [];
      const lights: THREE.BufferGeometry[] = [];
      for (let i = a; i < b; i++) {
        const p = r[i];
        parts.push(solid(new THREE.TorusGeometry(p.w + 1.6, 0.75, 5, 14, Math.PI).scale(1, 0.92, 1.9).rotateY(p.h).translate(p.x, p.y - 0.2, p.z), rib[i % 2]));
        if (i % 3 === 0) lights.push(ball(0.35, p.x, p.y + p.w + 0.5, p.z, '#fff3a8'));
      }
      const roof = new THREE.Mesh(join(parts), this.mat(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.06 })));
      world.add(roof, new THREE.Mesh(join(lights), this.mat(new THREE.MeshBasicMaterial({ vertexColors: true }))));
    }
  }

  private scenery(c: Course, world: THREE.Group, plain: THREE.Material, land: (x: number, z: number) => { y: number; d: number; wet: boolean } | null) {
    let seed = 12345 + c.road.length * 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const glow = this.mat(new THREE.MeshBasicMaterial({ vertexColors: true }));
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const rails = c.gates.filter((g) => g.train).map((g) => ({ ...spot(c, g.s + 4, 0) }));
    PROPS[c.world].forEach((p, kind) => {
      const list: THREE.Matrix4[] = [];
      const n = Math.round((p.many * c.length) / 100);
      for (let i = 0; i < n; i++) {
        for (let t = 0; t < 4; t++) {
          const s = rnd() * (c.length + 40);
          const e = rnd() < 0.5 ? 1 : -1;
          const road = c.road[Math.min(c.road.length - 1, Math.round(s / STEP))];
          const d = road.w + Math.max(0, road.m) + p.near + rnd() ** 1.5 * (p.far - p.near);
          const at = spot(c, s, e * d);
          const g = land(at.x, at.z);
          const boat = c.world === 1 && kind === 5;
          if (!g || g.d < p.near - 0.5 || g.wet !== boat) continue;
          // Off the railway.
          if (rails.some((x) => Math.abs((at.x - x.x) * Math.sin(x.h) + (at.z - x.z) * Math.cos(x.h)) < 6 && Math.hypot(at.x - x.x, at.z - x.z) < 60)) continue;
          const k = p.size[0] + rnd() * (p.size[1] - p.size[0]);
          const y = boat ? -4.3 : p.flat ? Math.min(g.y, land(at.x + 4, at.z)?.y ?? g.y, land(at.x - 4, at.z)?.y ?? g.y, land(at.x, at.z + 4)?.y ?? g.y, land(at.x, at.z - 4)?.y ?? g.y) : g.y - 0.1;
          q.setFromAxisAngle(up, p.flat ? road.h + (e > 0 ? Math.PI / 2 : -Math.PI / 2) + (rnd() - 0.5) * 0.5 : rnd() * 7);
          list.push(m.compose(new THREE.Vector3(at.x, y, at.z), q, new THREE.Vector3(k, k, k)).clone());
          break;
        }
      }
      if (!list.length) return;
      list.sort((a, b) => a.elements[14] - b.elements[14]);
      const geo = p.make();
      const size = 60;
      for (let i = 0; i < list.length; i += size) {
        const some = list.slice(i, i + size);
        const im = new THREE.InstancedMesh(i ? geo.clone() : geo, c.world === NIGHT && kind === 2 ? glow : plain, some.length);
        some.forEach((x, j) => im.setMatrixAt(j, x));
        im.castShadow = true;
        im.computeBoundingSphere();
        world.add(im);
      }
    });
  }

  /** One big thing to look at in each world. */
  private landmark(c: Course, world: THREE.Group, plain: THREE.Material) {
    const place = (s: number, d: number, up: number) => {
      const o = new THREE.Group();
      const p = spot(c, s, d);
      o.position.set(p.x, p.y + up, p.z);
      o.rotation.y = p.h;
      world.add(o);
      return o;
    };
    const mesh = (g: THREE.BufferGeometry, to: THREE.Object3D) => {
      const x = new THREE.Mesh(g, plain);
      x.castShadow = true;
      to.add(x);
      return x;
    };
    for (let s = 90; s < c.length + 40; s += 230) {
      const e = (s / 10) % 2 < 1 ? 1 : -1;
      const at = spot(c, s, e * 44);
      if (c.road.some((p) => Math.hypot(p.x - at.x, p.z - at.z) < 34)) continue;
      const o = place(s, e * 44, -1);
      if (c.world === 0) {
        mesh(join([tube(2.2, 3.6, 13, 0, 6.5, 0, '#fff7e8', 10), cone(2.8, 3, 0, 14.4, 0, '#e8342f', 10), box(1.6, 2.6, 0.3, 0, 1.6, -3.4, '#8a5a34')]), o);
        const sails = mesh(join([0, 1, 2, 3].map((i) => solid(new THREE.BoxGeometry(1.5, 8, 0.2).translate(0, 5, 0).rotateZ((i * Math.PI) / 2), i % 2 ? '#ffffff' : '#ffd23f'))), o);
        sails.position.set(0, 12, -3);
        this.spin.push({ o: sails, axis: 'z', by: 0.8 });
      } else if (c.world === 1) {
        mesh(join([tube(1.9, 2.8, 5, 0, 2.5, 0, '#ffffff', 14), tube(1.6, 1.95, 4, 0, 7, 0, '#e8342f', 14), tube(1.35, 1.6, 4, 0, 11, 0, '#ffffff', 14), tube(1.3, 1.3, 1.8, 0, 13.9, 0, '#ffe98a', 14), cone(1.9, 2, 0, 15.8, 0, '#e8342f', 14)]), o);
      } else if (c.world === 2) {
        mesh(join([cone(20, 34, 0, 14, 0, '#7f93c8', 7), cone(8.4, 14.2, 0, 24.2, 0, '#ffffff', 7), cone(14, 22, 15, 8, 6, '#8fa3d4', 6), cone(5.4, 8.4, 15, 15, 6, '#ffffff', 6)]), o);
      } else if (c.world === 3) {
        mesh(join([box(5, 20, 7, 9, 8, 0, '#c9552f'), box(5, 20, 7, -9, 8, 0, '#c9552f'), box(24, 5, 7.4, 0, 20, 0, '#e58a4a'), box(6, 3, 8, 9, 0, 0, '#a83f22'), box(6, 3, 8, -9, 0, 0, '#a83f22')]), o);
      } else {
        mesh(join([bar(0.5, 5, 0, 13, 0, '#ffe14d', 'z', 10), box(0.8, 14.5, 0.8, 4, 6.4, 2, '#33d6e8').rotateZ(0), box(0.8, 14.5, 0.8, -4, 6.4, 2, '#33d6e8')]), o);
        const big = mesh(join([ring(10.5, 0.35, 0, 0, 0, '#ff4fa8', 36), ring(8.8, 0.2, 0, 0, 0, '#ffe14d', 36), ...Array.from({ length: 10 }, (_, i) => solid(new THREE.BoxGeometry(0.25, 10.4, 0.25).translate(0, 5.2, 0).rotateZ((i * Math.PI) / 5), '#c9b8ff')), ...Array.from({ length: 10 }, (_, i) => ball(1.15, Math.sin((i * Math.PI) / 5) * 11, Math.cos((i * Math.PI) / 5) * 11, 0, ['#ff5f5f', '#ffd23f', '#33d6e8', '#7aff8a', '#ffffff'][i % 5]))]), o);
        big.position.y = 13;
        this.spin.push({ o: big, axis: 'z', by: 0.25 });
      }
    }
  }

  // ------------------------------------------------------------ each picture

  /** Something the car did (from drive.ts). */
  did(what: Did, hard: number) {
    const { x, y, z } = this.at;
    this.o.heard(what, hard);
    if (what === 'bump') {
      this.shake = Math.max(this.shake, hard * 0.7);
      this.burst(12, x, y + 1, z, ['#ffe14d', '#ffffff'], 7, 0.24, 12);
    } else if (what === 'land') this.burst(12, x, y + 0.2, z, ['#ffffff', '#d8d0c0'], 5, 0.42, 3);
    else if (what === 'drift' || what === 'boost') this.burst(hard > 1 ? 22 : 12, x, y + 0.5, z, hard > 1 ? ['#ff5fd0', '#ffe14d'] : ['#5fd8ff', '#ffffff'], 7, 0.26, 4);
    else if (what === 'bounce') for (const b of this.bouncers) if (Math.hypot(b.o.position.x - x, b.o.position.z - z) < 9) b.at = this.t;
  }

  private burst(n: number, x: number, y: number, z: number, colours: string[], speed: number, size: number, g: number) {
    for (let i = 0; i < (this.quality > 1 ? n / 2 : n); i++) {
      const p = this.puff[this.nextPuff];
      const a = Math.random() * 7;
      const s = speed * (0.4 + Math.random() * 0.6);
      Object.assign(p, { x, y, z, vx: Math.cos(a) * s, vy: s * (0.4 + Math.random() * 0.8), vz: Math.sin(a) * s, life: 0, max: 0.5 + Math.random() * 0.5, size: size * (0.6 + Math.random() * 0.8), g });
      this.puffs.setColorAt(this.nextPuff, new THREE.Color(colours[i % colours.length]));
      this.nextPuff = (this.nextPuff + 1) % PUFFS;
    }
    if (this.puffs.instanceColor) this.puffs.instanceColor.needsUpdate = true;
  }

  private changes() {
    const { run } = this.o;
    const v = run.v;
    const b = this.before;
    if (!v) return;
    if (b.key !== run.key) {
      this.build(run.c as Course);
      Object.assign(b, { key: run.key, sp: v.sp, wheels: v.k, sw: v.sw, part: v.p, horn: v.h[0], q: !!v.q, end: false, out: false, tb: v.tb });
      this.confetti = 0;
    }
    if (v.lk !== this.look) {
      if (this.car) {
        this.scene.remove(this.car.root);
        this.car.close();
      }
      this.look = v.lk;
      this.car = new CarModel(v.lk);
      this.car.root.add(...this.flames);
      this.scene.add(this.car.root);
    }
    const { x, y, z } = this.at;
    this.gold.forEach((g, i) => {
      const got = (v.k >> i) & 1;
      if (got && !((b.wheels >> i) & 1)) {
        this.burst(26, g.position.x, g.position.y, g.position.z, ['#ffe14d', '#ffffff', '#ff9a1f'], 9, 0.3, 9);
        this.o.heard('wheel');
      }
      g.visible = !got;
    });
    if (v.sw !== b.sw) {
      this.burst(26, x, y + 2, z, ['#c58aff', '#ffd23f', '#ffffff'], 8, 0.3, 5);
      this.o.heard('swap');
    }
    if (v.p > b.part && !v.end) this.o.heard('stop');
    if (v.h[0] !== b.horn) {
      this.o.heard('horn');
      if (run.c?.movers.some((m) => m.look === 'sheep' && Math.abs(m.s - v.h[1]) < 50)) this.o.heard('baa');
    }
    if (v.tb < b.tb) this.o.heard('turbo');
    if (v.out && !b.out) {
      this.o.heard('splash');
      this.burst(34, x, Math.max(y, -3.6), z, ['#ffffff', LOOK[run.c?.world ?? 0].water], 10, 0.5, 14);
      this.shake = 0.5;
    }
    if (v.end && !b.end && v.lv !== undefined) {
      this.o.heard('finish');
      this.confetti = 2.6;
    }
    Object.assign(b, { sp: v.sp, wheels: v.k, sw: v.sw, part: v.p, horn: v.h[0], q: !!v.q, end: !!v.end, out: !!v.out, tb: v.tb });
  }

  draw(dt: number, now: number) {
    this.t += dt;
    const { run } = this.o;
    this.resize();
    this.keepUp(dt);
    this.changes();
    const v = run.v;
    const c = run.c;
    if (!v || !c || !this.car || !this.world) return;
    const p = run.shown(now);
    this.at = p;
    const a = run.car;
    const speed = run.still ? 0 : forward(a);
    const quick = Math.hypot(a.vx, a.vz);
    const t = run.t;

    this.car.root.visible = !(v.out && p.y < -6);
    this.car.root.position.set(p.x, p.y, p.z);
    this.car.root.rotation.y = p.h;
    const road = c.road[Math.min(c.road.length - 2, a.i)];
    const slope = a.air ? Math.max(-0.35, Math.min(0.35, -a.vy * 0.022)) : -Math.atan((c.road[Math.min(c.road.length - 1, a.i + 1)].y - road.y) / STEP) * Math.cos(p.h - road.h) - (c.ramps.some((r) => a.i * STEP >= r.s0 - 1 && a.i * STEP < r.s1) ? 0.21 : 0);
    this.car.root.rotation.order = 'YXZ';
    this.car.root.rotation.x += (slope - this.car.root.rotation.x) * Math.min(1, dt * 14);
    const boosting = a.boost > 0 && !run.still && !v.out;
    this.car.pose({ dt, t: this.t, steer: a.st, speed, wheel: v.w, drift: run.now.drift > 0, cheer: !!v.end && !v.q, air: a.air });
    for (const f of this.flames) {
      f.visible = boosting;
      f.scale.setScalar(0.8 + Math.random() * 0.5);
    }
    this.shadow.position.set(p.x, road.y + 0.07, p.z);
    this.shadow.rotation.y = p.h;
    const over = c.gaps.some((g) => a.i * STEP + 1 > g.s0 && a.i * STEP + 1 < g.s1);
    this.shadow.visible = !over && !v.out && (a.air || !this.sun.castShadow);

    // Dust, sparks and marks.
    if (!run.still && !v.out && !a.air) {
      const back = (x: number) => ({ x: p.x - Math.sin(p.h) * 1.2 - Math.cos(p.h) * x, z: p.z - Math.cos(p.h) * 1.2 + Math.sin(p.h) * x });
      const slip = Math.abs(-a.vx * Math.cos(a.h) + a.vz * Math.sin(a.h));
      const drifting = run.now.drift > 0 && quick > 6;
      if ((drifting || slip > 4) && Math.hypot(p.x - this.skidAt.x, p.z - this.skidAt.z) > 0.7 && road.f !== 2) {
        this.skidAt = { x: p.x, z: p.z };
        const go = Math.atan2(a.vx, a.vz);
        for (const x of [0.9, -0.9]) {
          const at = back(x);
          this.skids.setMatrixAt(this.nextSkid, new THREE.Matrix4().makeRotationY(go).setPosition(at.x, p.y + 0.06, at.z));
          this.nextSkid = (this.nextSkid + 1) % SKIDS;
        }
        this.skids.instanceMatrix.needsUpdate = true;
      }
      if (Math.random() < dt * (drifting ? 60 : quick > 8 ? 12 : 0)) {
        const at = back(Math.random() < 0.5 ? 0.9 : -0.9);
        const hot = a.slide > 1500 ? '#ff5fd0' : a.slide > 650 ? '#5fd8ff' : '';
        this.burst(1, at.x, p.y + 0.3, at.z, [hot || (road.f === 1 ? '#e0b07a' : road.f === 2 ? '#e8f8ff' : '#f2f2f2')], hot ? 5 : 1.6, hot ? 0.2 : 0.22, hot ? 8 : -1);
      }
      if (Math.random() < dt * 6) for (const w of c.pads) if (w.kind === 'wind' && a.i * STEP > w.s0 - 20 && a.i * STEP < w.s1) {
        const at = spot(c, a.i * STEP + 14 + Math.random() * 16, -Math.sign(w.push) * 9);
        const q = this.puff[this.nextPuff];
        Object.assign(q, { x: at.x, y: at.y + 1 + Math.random() * 3, z: at.z, vx: -Math.cos(at.h) * w.push * 7, vy: 0.5, vz: Math.sin(at.h) * w.push * 7, life: 0, max: 1.6, size: 0.28, g: 0 });
        this.puffs.setColorAt(this.nextPuff, new THREE.Color('#ffffff'));
        this.nextPuff = (this.nextPuff + 1) % PUFFS;
      }
    }
    if (this.confetti > 0) {
      this.confetti -= dt;
      if (Math.random() < dt * 22) this.burst(5, p.x + (Math.random() - 0.5) * 9, p.y + 6, p.z + (Math.random() - 0.5) * 9, ['#ff4f6f', '#ffe14d', '#5fd8ff', '#7aff8a', '#c58aff'], 4, 0.24, 6);
    }
    this.fly(dt);
    this.things(c, t, dt, p);
    this.look3(dt, p, a.air, quick, boosting, c);
    this.renderer.render(this.scene, this.camera);
  }

  private things(c: Course, t: number, dt: number, me: { x: number; z: number }) {
    const v = this.o.run.v;
    if (!v) return;
    for (const m of this.moving) {
      const at = moverAt(m.m, t, v.h);
      const p = spot(c, m.m.s, at.d);
      m.root.visible = Math.hypot(p.x - me.x, p.z - me.z) < 190;
      if (!m.root.visible) continue;
      m.root.position.set(p.x, p.y, p.z);
      m.root.rotation.y = p.h;
      const by = at.d - m.was;
      m.was = at.d;
      if (m.m.look === 'sheep') {
        const fast = Math.abs(by) / Math.max(0.001, dt);
        m.root.position.y += fast > 0.3 ? Math.abs(Math.sin(this.t * (fast > 9 ? 22 : 9) + m.m.at)) * (fast > 9 ? 0.6 : 0.16) : 0;
        if (fast > 0.3) m.root.userData.way = by > 0 ? -Math.PI / 2 : Math.PI / 2;
        m.root.rotation.y = p.h + (m.root.userData.way ?? 0);
      } else if (m.m.look === 'ball' && m.ball) m.ball.rotation.z += by / m.m.r;
      else if (m.ball) {
        // Hangs from the middle of its frame.
        const rope = m.ball.children.find((x) => x.name === 'rope');
        const lean = Math.atan2(at.d, 8.4);
        if (rope) {
          rope.scale.y = Math.hypot(at.d, 8.4);
          rope.rotation.z = -lean;
        }
      }
    }
    for (const g of this.barriers) {
      const at = c.gates[g.i];
      const now = gateAt(at, t);
      const soon = now.open && now.left < 900;
      const lift = now.open ? (soon ? now.left / 900 : 1) : now.left < 250 ? 1 - now.left / 250 : 0;
      for (const arm of g.arms) arm.rotation.z = -(arm.userData.k as number) * lift * 1.35;
      g.lights.forEach((l, i) => ((l.material as THREE.MeshBasicMaterial).color.set(now.open && !soon ? '#2fd84f' : (this.t * 4 + i) % 2 < 1 ? '#ff2a1f' : '#5a1512')));
      if (g.train) {
        const k = now.open ? (now.left < 700 ? 0.5 - 0.5 : 1.2) : 1 - now.left / at.shut;
        g.train.visible = !now.open;
        g.train.position.x = -52 + k * 122;
      }
      if (g.open && soon && Math.hypot(g.arms[0].parent!.position.x - me.x, g.arms[0].parent!.position.z - me.z) < 70) this.o.heard('bell');
      g.open = now.open && !soon;
    }
    for (const g of this.gold) g.rotation.y += dt * 2.6;
    for (const s of this.spin) s.o.rotation[s.axis] += s.by * dt;
    for (const s of this.slide) s.map.offset.y += s.by * dt;
    for (const b of this.bouncers) b.o.scale.y = 1 + Math.max(0, 1 - (this.t - b.at) * 3) * 2.4;
    for (const w of this.arches) ((w.o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.26 + Math.sin(this.t * 5) * 0.12;
  }

  private look3(dt: number, p: { x: number; y: number; z: number; h: number }, air: boolean, quick: number, boosting: boolean, c: Course) {
    const cam = this.cam;
    const a = this.o.run.car;
    // Behind the car, turned a little towards where it is really going.
    const go = quick > 5 ? Math.atan2(a.vx, a.vz) : p.h;
    const slip = Math.atan2(Math.sin(go - p.h), Math.cos(go - p.h));
    const want = p.h + (Math.abs(slip) < 1.2 ? slip * 0.35 : 0);
    const inside = c.tunnels.some((t) => a.i * STEP > t.s0 - 2 && a.i * STEP < t.s1 + 8);
    if (!cam.ready) {
      Object.assign(cam, { x: p.x, y: p.y, z: p.z, h: want, ready: true });
      this.camera.position.set(p.x - Math.sin(want) * 9, p.y + 5, p.z - Math.cos(want) * 9);
    }
    cam.h += Math.atan2(Math.sin(want - cam.h), Math.cos(want - cam.h)) * (1 - Math.exp(-dt * 4.2));
    const k = 1 - Math.exp(-dt * 16);
    cam.x += (p.x - cam.x) * k;
    cam.z += (p.z - cam.z) * k;
    const floor = c.road[Math.min(c.road.length - 1, a.i)].y;
    cam.y += (Math.max(floor - 1, p.y) - cam.y) * (1 - Math.exp(-dt * (air ? 4 : 8)));
    cam.zoom += ((boosting ? 1 : 0) - cam.zoom) * Math.min(1, dt * 5);
    this.shake = Math.max(0, this.shake - dt * 1.8);
    const s = this.o.calm ? 0 : this.shake;
    const tall = this.size.h > this.size.w;
    const far = (tall ? 12 : 8.6) + Math.min(1, quick / 25) * 1.4;
    this.camera.position.set(cam.x - Math.sin(cam.h) * far + (Math.random() - 0.5) * s, cam.y + (inside ? 3.1 : tall ? 6 : 4.3) + (Math.random() - 0.5) * s, cam.z - Math.cos(cam.h) * far);
    this.camera.lookAt(cam.x + Math.sin(cam.h) * 7, cam.y + 1.5, cam.z + Math.cos(cam.h) * 7);
    const fov = (tall ? 70 : 58) + (this.o.calm ? 0 : cam.zoom * 12);
    if (Math.abs(this.camera.fov - fov) > 0.05) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
    this.sun.position.set(cam.x - 26, cam.y + 52, cam.z - 14);
    this.sun.target.position.set(cam.x + Math.sin(cam.h) * 12, cam.y, cam.z + Math.cos(cam.h) * 12);
    const sky = this.world?.getObjectByName('sky');
    sky?.position.set(this.camera.position.x, 0, this.camera.position.z);
  }

  private fly(dt: number) {
    const m = new THREE.Matrix4();
    this.puff.forEach((p, i) => {
      if (p.life < p.max) {
        p.life += dt;
        p.vy -= p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
      }
      const s = p.life < p.max ? p.size * (1 - p.life / p.max) : 0;
      this.puffs.setMatrixAt(i, m.makeScale(s, s, s).setPosition(p.x, p.y, p.z));
    });
    this.puffs.instanceMatrix.needsUpdate = true;
  }

  /** A slow device gets fewer dots, then no shadows. */
  private keepUp(dt: number) {
    if (document.visibilityState !== 'visible' || dt > 0.25) return;
    this.slow = dt > 1 / 38 ? this.slow + dt : Math.max(0, this.slow - dt * 2);
    if (this.slow < 2.5 || this.quality >= 3) return;
    this.slow = 0;
    this.quality++;
    if (this.quality === 2) this.sun.castShadow = false;
    this.size.w = 0;
  }

  private resize() {
    const el = this.o.canvas;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h || (w === this.size.w && h === this.size.h)) return;
    this.size = { w, h };
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, [2, 1.4, 1, 0.75][this.quality]));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  close() {
    this.clear();
    this.car?.close();
    this.renderer.dispose();
  }
}
