/**
 * Draws Malina with three.js (docs/MALINA-PLAN.md): one land with its paths, the bush, towers, nibblers, both heroes and
 * every pop and splash. It reads the runner (run.ts) and never changes the play.
 *
 * Made for school iPads and Chromebooks: at most 70 drawings and 70,000 triangles a picture, no shadow maps (soft spots
 * instead), the ground one painted picture, and a slow device gets fewer dots by itself. `counts()` says what it used.
 */
import * as THREE from 'three';
import { BURST, FOES, TOOLS, TOWERS, type FoeKind, type TowerKind } from '../../../shared/malina/config';
import { DO, H, type TowerSent } from '../../../shared/malina/duo';
import { reachOf } from '../../../shared/malina/garden';
import { far, HALF_X, HALF_Z, random, type Ground } from '../../../shared/malina/levels';
import { bushShape, DECOR, foeShape, headHeight, HERO, heroShape, join, LOOKS, toolShape, towerBase, towerHead } from './models';
import type { News, Runner } from './run';

const MOST = 48;
const PUFFS = 160;
const SHOTS = 48;
const W = 52;
const D = 40;

interface Shot { on: boolean; k: TowerKind | 'bubble'; from: [number, number, number]; foe: number; to: [number, number]; t: number; secs: number; r: number }
interface Head { base: THREE.Mesh; head: THREE.Mesh; k: TowerKind; l: number; w: number; kick: number; pop: number; smoke: number }

const lam = () => new THREE.MeshLambertMaterial({ vertexColors: true });
const flat = (color: string, o: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color, ...o });
const ease = (k: number) => 1 - (1 - k) ** 3;

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(40, 1, 1, 120);
  private sun = new THREE.DirectionalLight('#fff', 2);
  private hemi = new THREE.HemisphereLight('#fff', '#888', 1.6);
  private paint = lam();
  private world = new THREE.Group();
  private foeMeshes = new Map<FoeKind, THREE.InstancedMesh>();
  private spots: THREE.InstancedMesh;
  private bars: THREE.InstancedMesh;
  private fills: THREE.InstancedMesh;
  private puffs: THREE.InstancedMesh;
  private puff = Array.from({ length: PUFFS }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 1, max: 1, size: 0, g: 0 }));
  private nextPuff = 0;
  private shotMeshes: THREE.InstancedMesh;
  private shots: Shot[] = Array.from({ length: SHOTS }, () => ({ on: false, k: 'pea', from: [0, 0, 0], foe: 0, to: [0, 0], t: 0, secs: 1, r: 0.2 }));
  private bolts: THREE.LineSegments;
  private boltLife = 0;
  private heads = new Map<number, Head>();
  private shapes = new Map<string, THREE.BufferGeometry>();
  private bush: THREE.Mesh | null = null;
  private bushes: THREE.BufferGeometry[] = [];
  private eaten = -1;
  private heroes: { root: THREE.Group; body: THREE.Mesh; arm: THREE.Mesh; tool: number; swing: number; step: number; stars: THREE.Mesh; tilt: number }[] = [];
  private rings: { mesh: THREE.Mesh; t: number; secs: number; r: number }[] = [];
  private zones: THREE.Mesh[] = [];
  private pick: THREE.Mesh;
  private reach: THREE.Mesh;
  private arrow: THREE.Mesh;
  private tag: { sprite: THREE.Sprite; name: string } | null = null;
  private cam = { x: 0, z: 0, ready: false };
  private key = '';
  private t = 0;
  private shake = 0;
  private hitBush = 0;
  private confetti = 0;
  private slow = 0;
  private quality = 0;
  private size = { w: 0, h: 0 };
  names: [string, string] = ['', ''];
  /** The tower card being looked at: shows how far it would reach. */
  peek: { pad: number; k: TowerKind; l: number } | null = null;

  constructor(private o: { canvas: HTMLCanvasElement; run: Runner; where: HTMLElement | null; calm: boolean }) {
    this.renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, powerPreference: 'high-performance' });
    this.sun.position.set(-9, 18, 9);
    this.scene.add(this.sun, this.hemi, this.world);
    const many = (g: THREE.BufferGeometry, m: THREE.Material, n: number, order = 0) => {
      const x = new THREE.InstancedMesh(g, m, n);
      x.frustumCulled = false;
      x.count = 0;
      x.renderOrder = order;
      x.setColorAt(0, new THREE.Color('#fff'));
      this.scene.add(x);
      return x;
    };
    this.spots = many(new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2), flat('#10203a', { transparent: true, opacity: 0.26, depthWrite: false }), MOST + 20, 1);
    const plate = new THREE.PlaneGeometry(1, 0.13);
    this.bars = many(plate, flat('#22253a', { depthTest: false, transparent: true, fog: false }), MOST, 6);
    this.fills = many(plate.clone().translate(0.5, 0, 0), flat('#ffffff', { depthTest: false, transparent: true, fog: false }), MOST, 7);
    this.puffs = many(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: '#fff' }), PUFFS);
    this.shotMeshes = many(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#fff' }), SHOTS);
    const line = new THREE.BufferGeometry();
    line.setAttribute('position', new THREE.BufferAttribute(new Float32Array(48 * 3), 3));
    this.bolts = new THREE.LineSegments(line, new THREE.LineBasicMaterial({ color: '#eaf6ff', transparent: true, fog: false }));
    this.bolts.frustumCulled = false;
    this.scene.add(this.bolts);
    this.pick = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.3, 32).rotateX(-Math.PI / 2), flat('#fff27a', { transparent: true, opacity: 0.95, depthWrite: false }));
    this.reach = new THREE.Mesh(new THREE.RingGeometry(0.975, 1, 64).rotateX(-Math.PI / 2), flat('#ffffff', { transparent: true, opacity: 0.8, depthWrite: false }));
    this.arrow = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 4).rotateX(Math.PI), flat('#fff27a', { fog: false }));
    this.scene.add(this.pick, this.reach, this.arrow);
    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), flat('#fff', { transparent: true, depthWrite: false }));
      mesh.visible = false;
      this.rings.push({ mesh, t: 1, secs: 1, r: 1 });
      const zone = new THREE.Mesh(new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2), flat('#ff3b2f', { transparent: true, opacity: 0.4, depthWrite: false }));
      zone.visible = false;
      this.zones.push(zone);
      this.scene.add(mesh, zone);
    }
    for (const seat of [0, 1] as const) {
      const root = new THREE.Group();
      const body = new THREE.Mesh(heroShape(seat), this.paint);
      const arm = new THREE.Mesh(new THREE.BufferGeometry(), this.paint);
      arm.position.set(0.36, 0.74, 0.05);
      const stars = new THREE.Mesh(join([0, 1, 2, 3].map((i) => {
        const g = new THREE.OctahedronGeometry(0.1).toNonIndexed().translate(Math.sin(i * 1.57) * 0.5, 0, Math.cos(i * 1.57) * 0.5);
        g.deleteAttribute('uv');
        return g;
      })), flat('#ffe14d', { fog: false }));
      stars.position.y = 1.9;
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.66, 28).rotateX(-Math.PI / 2).translate(0, 0.05, 0), flat(HERO[seat].main, { transparent: true, opacity: 0.9, depthWrite: false }));
      root.add(body, arm, stars, ring);
      root.scale.setScalar(1.12);
      this.scene.add(root);
      this.heroes.push({ root, body, arm, tool: -1, swing: -9, step: 0, stars, tilt: 0 });
    }
    this.bushes = [0, 1, 2, 3].map(bushShape);
    this.resize();
  }

  // ------------------------------------------------------------ laying out a land

  private shape(key: string, make: () => THREE.BufferGeometry) {
    let g = this.shapes.get(key);
    if (!g) this.shapes.set(key, g = make());
    return g;
  }

  private lay(g: Ground) {
    this.clear();
    const look = LOOKS[g.land];
    this.scene.background = new THREE.Color(look.sky);
    this.scene.fog = new THREE.Fog(look.sky, g.land === 4 ? 24 : 32, g.land === 4 ? 50 : 62);
    this.sun.color.set(look.sun);
    this.sun.intensity = look.sunny;
    this.hemi.color.set(look.up);
    this.hemi.groundColor.set(look.down);
    this.hemi.intensity = look.glow;

    const r: [number] = [g.lv * 97 + 5];
    const rnd = () => random(r);
    const decor = DECOR[g.land];
    const parts: THREE.BufferGeometry[] = [];
    const spots: [number, number, number][] = [];
    const put = (list: THREE.BufferGeometry[], x: number, z: number, s: number, turn: number) => {
      for (const p of list) parts.push(p.rotateY(turn).scale(s, s, s).translate(x, 0, z));
    };
    // Big things in two rows round the outside, never across the bottom, where they would hide the play.
    for (let i = 0; i < 46; i++) {
      const side = rnd();
      const x = side < 0.6 ? (rnd() - 0.5) * 48 : (rnd() < 0.5 ? -1 : 1) * (20.4 + rnd() * 4.5);
      const z = side < 0.6 ? -(13.4 + rnd() * 5) : (rnd() - 0.55) * 26;
      if (!this.o.run.clear(x, z) || spots.some((p) => far(p[0], p[1], x, z) < 1.9)) continue;
      const s = 0.85 + rnd() * 0.5;
      put(decor.big[Math.floor(rnd() * decor.big.length)](i), x, z, s, rnd() * 6);
      spots.push([x, z, 1.25 * s]);
    }
    for (let i = 0; i < 90; i++) {
      const [x, z] = [(rnd() - 0.5) * 42, (rnd() - 0.45) * 29];
      if (!this.o.run.clear(x, z) || far(x, z, g.bush[0], g.bush[1]) < 3 || g.pads.some((p) => far(p[0], p[1], x, z) < 1.8)) continue;
      put(decor.small[Math.floor(rnd() * decor.small.length)](i), x, z, 0.9 + rnd() * 0.5, rnd() * 6);
      spots.push([x, z, 0.25]);
    }
    // A ring of stones at every place for a tower.
    const stones = ['#e8e2d4', '#d9d3f2', '#e8e2d4', '#a08a94', '#dfe6f2'][g.land];
    for (const [x, z] of g.pads) for (let i = 0; i < 9; i++) {
      const s = new THREE.IcosahedronGeometry(0.17, 0).scale(1.2, 0.7, 1);
      s.deleteAttribute('uv');
      const n = s.getAttribute('position').count;
      const c = new THREE.Color(stones);
      s.setAttribute('color', new THREE.BufferAttribute(new Float32Array(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat()), 3));
      parts.push(s.translate(x + Math.cos(i * 0.698) * 1.02, 0.06, z + Math.sin(i * 0.698) * 1.02));
    }
    this.world.add(new THREE.Mesh(join(parts), this.paint));

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: this.ground(g, rnd, spots) }));
    const beyond = new THREE.Mesh(new THREE.PlaneGeometry(220, 160).rotateX(-Math.PI / 2).translate(0, -0.06, 0), new THREE.MeshLambertMaterial({ color: look.grass }));
    this.world.add(floor, beyond);

    this.bush = new THREE.Mesh(this.bushes[0], this.paint);
    this.bush.position.set(g.bush[0], 0, g.bush[1]);
    this.eaten = 0;
    this.world.add(this.bush);
    this.cam.ready = false;
  }

  /** The whole ground as one picture: grass, paths with soft edges, and shade under the scenery. */
  private ground(g: Ground, rnd: () => number, spots: [number, number, number][]): THREE.Texture {
    const look = LOOKS[g.land];
    const k = this.quality > 1 ? 20 : 34;
    const c = document.createElement('canvas');
    c.width = W * k;
    c.height = D * k;
    const x = c.getContext('2d') as CanvasRenderingContext2D;
    x.scale(k, k);
    x.translate(W / 2, D / 2);
    x.fillStyle = look.grass;
    x.fillRect(-W / 2, -D / 2, W, D);
    // Big soft patches, then blades.
    for (let i = 0; i < 60; i++) {
      x.globalAlpha = 0.16;
      x.fillStyle = i % 2 ? look.blade : look.down;
      x.beginPath();
      x.ellipse((rnd() - 0.5) * W, (rnd() - 0.5) * D, 1.5 + rnd() * 3, 1 + rnd() * 2, rnd() * 3, 0, 7);
      x.fill();
    }
    x.lineWidth = 0.06;
    x.lineCap = 'round';
    x.strokeStyle = look.blade;
    x.globalAlpha = 0.75;
    x.beginPath();
    for (let i = 0; i < 1500; i++) {
      const [px, pz] = [(rnd() - 0.5) * W, (rnd() - 0.5) * D];
      x.moveTo(px, pz);
      x.lineTo(px + (rnd() - 0.5) * 0.15, pz - 0.22);
    }
    x.stroke();
    x.globalAlpha = 1;
    x.lineJoin = 'round';
    const lines = (wide: number, color: string, dash: number[] = []) => {
      x.strokeStyle = color;
      x.lineWidth = wide;
      x.setLineDash(dash);
      for (const l of g.lanes) {
        x.beginPath();
        l.points.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0] * 1.35, p[1])));
        x.stroke();
      }
      x.setLineDash([]);
    };
    lines(2.75, look.edge);
    lines(2.35, look.path);
    x.globalAlpha = 0.35;
    lines(1.5, look.dot, [0.01, 1.1]);
    x.globalAlpha = 1;
    // Pebbles on the path.
    for (const l of g.lanes) for (let i = 0; i < l.len * 2; i++) {
      const at = rnd() * l.len;
      let n = 1;
      while (n < l.at.length - 1 && l.at[n] < at) n++;
      const [a, b] = [l.points[n - 1], l.points[n]];
      const f = (at - l.at[n - 1]) / (l.at[n] - l.at[n - 1]);
      x.fillStyle = i % 2 ? look.edge : look.dot;
      x.globalAlpha = 0.45;
      x.beginPath();
      x.arc(a[0] + (b[0] - a[0]) * f + (rnd() - 0.5) * 1.8, a[1] + (b[1] - a[1]) * f + (rnd() - 0.5) * 1.8, 0.05 + rnd() * 0.08, 0, 7);
      x.fill();
    }
    x.globalAlpha = 1;
    const spot = (px: number, pz: number, r: number, color: string) => {
      const f = x.createRadialGradient(px, pz, r * 0.2, px, pz, r);
      f.addColorStop(0, color);
      f.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = f;
      x.fillRect(px - r, pz - r, r * 2, r * 2);
    };
    for (const [px, pz, r] of spots) spot(px + r * 0.25, pz + r * 0.1, r * 1.35, 'rgba(10,20,40,.42)');
    for (const [px, pz] of g.pads) {
      x.fillStyle = look.path;
      x.beginPath();
      x.arc(px, pz, 1.02, 0, 7);
      x.fill();
      x.strokeStyle = look.edge;
      x.lineWidth = 0.09;
      x.beginPath();
      x.moveTo(px - 0.3, pz);
      x.lineTo(px + 0.3, pz);
      x.moveTo(px, pz - 0.3);
      x.lineTo(px, pz + 0.3);
      x.stroke();
    }
    x.fillStyle = look.path;
    x.beginPath();
    x.arc(g.bush[0], g.bush[1], 2.7, 0, 7);
    x.fill();
    spot(g.bush[0] + 0.2, g.bush[1] + 0.2, 2.6, 'rgba(10,20,40,.45)');
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  private clear() {
    for (const x of [...this.world.children]) {
      this.world.remove(x);
      const m = x as THREE.Mesh;
      if (m === this.bush) continue;
      m.geometry.dispose();
      const mat = m.material as THREE.MeshLambertMaterial;
      if (mat === this.paint) continue;
      mat.map?.dispose();
      mat.dispose();
    }
    for (const h of this.heads.values()) this.scene.remove(h.base, h.head);
    this.heads.clear();
    for (const s of this.shots) s.on = false;
    for (const p of this.puff) p.life = p.max;
    for (const r of this.rings) r.mesh.visible = false;
    this.confetti = 0;
  }

  // ------------------------------------------------------------ what happens

  private burst(x: number, y: number, z: number, n: number, color: string, speed = 4, size = 0.16, g = 9) {
    const c = new THREE.Color(color);
    const some = Math.ceil(n * [1, 0.7, 0.45, 0.35][this.quality]);
    for (let i = 0; i < some; i++) {
      const a = Math.random() * 6.28;
      const v = speed * (0.4 + Math.random() * 0.6);
      const at = this.nextPuff = (this.nextPuff + 1) % PUFFS;
      this.puff[at] = { x, y, z, vx: Math.cos(a) * v, vy: v * (0.4 + Math.random() * 0.8), vz: Math.sin(a) * v, life: 0, max: 0.45 + Math.random() * 0.35, size: size * (0.7 + Math.random() * 0.7), g };
      this.puffs.setColorAt(at, c);
    }
    if (this.puffs.instanceColor) this.puffs.instanceColor.needsUpdate = true;
  }
  private wave(x: number, z: number, r: number, color: string, secs = 0.5) {
    const w = this.rings.reduce((a, b) => (a.t / a.secs > b.t / b.secs ? a : b));
    Object.assign(w, { t: 0, secs, r });
    w.mesh.position.set(x, 0.12, z);
    (w.mesh.material as THREE.MeshBasicMaterial).color.set(color);
  }
  private fire(k: Shot['k'], from: [number, number, number], foe: number, to: [number, number], secs: number, r: number) {
    const s = this.shots.find((q) => !q.on) ?? this.shots[0];
    Object.assign(s, { on: true, k, from, foe, to, t: 0, secs, r });
  }

  did(n: News) {
    const run = this.o.run;
    const g = run.g;
    if (!g) return;
    switch (n.what) {
      case 'shot': return this.shot(n.tower);
      case 'gone': {
        const [x, z] = run.placeOf(n.foe);
        const rule = FOES[n.foe.k];
        const y = rule.flies ? 1.5 : 0.5;
        if (!n.sent) return this.burst(x, 0.5, z, 5, '#ffffff', 2, 0.14);
        this.burst(x, y, z, rule.boss ? 40 : 9, rule.boss ? '#ffd23f' : '#ffffff', rule.boss ? 8 : 3.4, rule.boss ? 0.3 : 0.2, 3);
        this.burst(x, y, z, rule.boss ? 20 : 3, '#e2305f', 4.5, 0.12);
        if (rule.boss) {
          this.wave(x, z, 6, '#ffd23f', 0.8);
          this.shake = 0.4;
        }
        return undefined;
      }
      case 'built': case 'better': {
        const [x, z] = g.pads[n.pad];
        const h = this.heads.get(n.pad);
        if (h) h.pop = 0;
        this.burst(x, 0.5, z, 12, n.what === 'built' ? '#e8d9b8' : '#ffd23f', 4, 0.17);
        return this.wave(x, z, 2.2, n.what === 'built' ? '#ffffff' : '#ffd23f');
      }
      case 'sold': case 'broken': case 'mended': {
        const [x, z] = g.pads[n.pad];
        return this.burst(x, 0.8, z, 12, n.what === 'mended' ? '#8ee06a' : '#8a7a6a', 3.5, 0.2);
      }
      case 'swat': {
        const h = run.hero(n.seat);
        this.heroes[n.seat].swing = this.t;
        const tool = TOOLS[run.v?.h[n.seat][9] ?? 0];
        if (!h) return undefined;
        if (tool.shot) {
          const near = run.foes().map((f) => ({ f, d: far(f.x, f.z, h.x, h.z) })).sort((a, b) => a.d - b.d)[0];
          if (near && near.d < tool.reach + 0.8) this.fire('bubble', [h.x, 1, h.z], near.f.i, [near.f.x, near.f.z], near.d / 16, tool.splash ? 0.28 : 0.2);
        } else if (tool.many > 5) this.wave(h.x, h.z, tool.reach, tool.slow ? '#bff3ff' : '#ffe9a8', 0.3);
        return undefined;
      }
      case 'burst': {
        const h = run.hero(n.seat);
        if (!h) return undefined;
        this.wave(h.x, h.z, BURST.reach, HERO[n.seat].main, 0.55);
        this.wave(h.x, h.z, BURST.reach * 0.7, '#ffffff', 0.45);
        this.shake = 0.25;
        return this.burst(h.x, 0.8, h.z, 26, '#ff5f88', 8, 0.2);
      }
      case 'team':
        this.wave(g.bush[0], g.bush[1], 24, '#ff5f88', 1.1);
        this.wave(g.bush[0], g.bush[1], 17, '#ffd23f', 1);
        this.shake = 0.5;
        return this.burst(g.bush[0], 2, g.bush[1], 60, '#ff5f88', 13, 0.26);
      case 'bite':
        this.hitBush = 0.3;
        return this.burst(g.bush[0], 1.4, g.bush[1] + 0.8, 3, '#62ad46', 3, 0.15);
      case 'bumped': case 'dizzy': {
        const h = run.hero(n.seat);
        this.shake = n.seat === run.seat ? 0.35 : this.shake;
        return h ? this.burst(h.x, 1, h.z, 8, '#ffe14d', 4, 0.14) : undefined;
      }
      case 'saved': return this.wave(g.bush[0], g.bush[1], 9, '#8ee06a', 0.9);
      case 'won':
        this.confetti = 5;
        return undefined;
      default: return undefined;
    }
  }
  private shot(t: TowerSent) {
    const run = this.o.run;
    const h = this.heads.get(t.pad);
    const g = run.g as Ground;
    const [x, z] = g.pads[t.pad];
    if (h) h.kick = 1;
    const f = run.foe(t.at);
    if (!f) return;
    const [fx, fz] = run.placeOf(f);
    if (h) h.w = Math.atan2(fx - x, fz - z);
    const y = headHeight(t.l) + 0.4;
    if (t.k === 'pea') this.fire('pea', [x, y, z], t.at, [fx, fz], far(x, z, fx, fz) / 26, 0.15 + t.l * 0.02);
    else if (t.k === 'melon') this.fire('melon', [x, y + 0.4, z], t.at, [fx, fz], 0.5, 0.3 + t.l * 0.04);
    else if (t.k === 'fern') this.wave(x, z, reachOf('fern', t.l), '#c9f6ff', 0.6);
    else if (t.k === 'pepper') for (let i = 0; i < 9; i++) {
      const a = Math.atan2(fx - x, fz - z) + (Math.random() - 0.5) * 0.7;
      const at = this.nextPuff = (this.nextPuff + 1) % PUFFS;
      this.puff[at] = { x: x + Math.sin(a) * 0.6, y, z: z + Math.cos(a) * 0.6, vx: Math.sin(a) * 9, vy: -1.2, vz: Math.cos(a) * 9, life: 0, max: 0.42, size: 0.3, g: -2 };
      this.puffs.setColorAt(at, new THREE.Color(['#ff8a1f', '#ffc83d', '#ff5a2e'][i % 3]));
      if (this.puffs.instanceColor) this.puffs.instanceColor.needsUpdate = true;
    }
    else this.lightning([x, y + 0.7, z], t, fx, fz);
  }
  /** Lightning to the first, then on to its neighbours. */
  private lightning(from: [number, number, number], t: TowerSent, fx: number, fz: number) {
    const all = this.o.run.foes().map((f) => ({ x: f.x, z: f.z, y: FOES[f.k].flies ? 1.6 : 0.6, d: far(f.x, f.z, fx, fz) })).sort((a, b) => a.d - b.d).slice(0, (TOWERS.storm.many ?? 1) + (t.l - 1) * 2);
    const p = this.bolts.geometry.getAttribute('position') as THREE.BufferAttribute;
    let n = 0;
    let [x, y, z] = from;
    for (const q of all) {
      if (q.d > 7) break;
      for (let i = 1; i <= 3 && n < 46; i++) {
        const k = i / 3;
        const j = i < 3 ? 0.45 : 0;
        const [nx, ny, nz] = [x + (q.x - x) * k + (Math.random() - 0.5) * j, y + (q.y - y) * k + (Math.random() - 0.5) * j, z + (q.z - z) * k + (Math.random() - 0.5) * j];
        const [lx, ly, lz] = i === 1 ? [x, y, z] : [p.getX(n - 1), p.getY(n - 1), p.getZ(n - 1)];
        p.setXYZ(n++, lx, ly, lz);
        p.setXYZ(n++, nx, ny, nz);
      }
      [x, y, z] = [q.x, q.y, q.z];
      this.burst(x, y, z, 2, '#bfe4ff', 3, 0.12);
    }
    p.needsUpdate = true;
    this.bolts.geometry.setDrawRange(0, n);
    this.boltLife = 0.16;
  }

  // ------------------------------------------------------------ a picture

  /** Where on the ground a tap landed. */
  tapped(clientX: number, clientY: number): [number, number] | null {
    const box = this.o.canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((clientX - box.left) / box.width) * 2 - 1, 1 - ((clientY - box.top) / box.height) * 2), this.camera);
    const at = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
    return at ? [Math.max(-HALF_X, Math.min(HALF_X, at.x)), Math.max(-HALF_Z, Math.min(HALF_Z, at.z))] : null;
  }

  draw(dt: number, pad: number) {
    const run = this.o.run;
    const g = run.g;
    this.resize();
    if (!g || !run.v) return;
    if (run.key !== this.key) {
      this.key = run.key;
      this.lay(g);
    }
    this.t += dt;
    this.drawTowers(g, dt);
    this.drawFoes();
    this.drawHeroes(dt);
    this.drawBush(dt);
    this.fly(dt);
    const zones = run.shown()?.z ?? [];
    this.zones.forEach((m, i) => {
      const z = zones[i];
      m.visible = !!z;
      if (!z) return;
      m.position.set(z[0] / 10, 0.07, z[1] / 10);
      m.scale.setScalar(z[2] / 10);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.3 + 0.2 * Math.sin(this.t * 14);
    });
    // The place for a tower that is near, and how far a tower there reaches.
    this.pick.visible = this.arrow.visible = pad >= 0;
    this.reach.visible = false;
    if (pad >= 0) {
      const [x, z] = g.pads[pad];
      const tw = run.tower(pad);
      this.pick.position.set(x, 0.09, z);
      this.pick.scale.setScalar(1 + Math.sin(this.t * 6) * 0.05);
      this.arrow.position.set(x, (tw ? headHeight(tw.l) + 1.7 : 1.4) + Math.sin(this.t * 5) * 0.12, z);
      const show = this.peek?.pad === pad ? this.peek : tw;
      if (show) {
        this.reach.visible = true;
        this.reach.position.set(x, 0.1, z);
        this.reach.scale.setScalar(reachOf(show.k, show.l));
      }
    }
    this.look(dt, g);
    if (this.confetti > 0) {
      this.confetti -= dt;
      if (Math.random() < dt * 14) this.burst(this.cam.x + (Math.random() - 0.5) * 14, 4 + Math.random() * 3, this.cam.z + (Math.random() - 0.5) * 7, 7, ['#ff4f7f', '#ffd23f', '#4fb0ff', '#8ee06a', '#ff8a1f'][Math.floor(Math.random() * 5)], 4, 0.17, 6);
    }
    this.renderer.render(this.scene, this.camera);
    this.keepUp(dt);
  }

  private drawTowers(g: Ground, dt: number) {
    const there = new Set<number>();
    for (const t of this.o.run.towers()) {
      there.add(t.pad);
      const [x, z] = g.pads[t.pad];
      let h = this.heads.get(t.pad);
      if (!h || h.k !== t.k || h.l !== t.l) {
        if (h) this.scene.remove(h.base, h.head);
        const base = new THREE.Mesh(this.shape(`b${t.k}${t.l}`, () => towerBase(t.k, t.l)), this.paint);
        const head = new THREE.Mesh(this.shape(`h${t.k}${t.l}`, () => towerHead(t.k, t.l)), this.paint);
        base.position.set(x, 0, z);
        head.position.set(x, headHeight(t.l), z);
        this.scene.add(base, head);
        h = { base, head, k: t.k, l: t.l, w: h?.w ?? Math.atan2(g.bush[0] - x, g.bush[1] - z), kick: 0, pop: 0, smoke: 0 };
        this.heads.set(t.pad, h);
      }
      h.pop = Math.min(1, h.pop + dt * 2.6);
      h.kick = Math.max(0, h.kick - dt * 5);
      const pop = h.pop < 1 ? 0.4 + ease(h.pop) * 0.6 + Math.sin(h.pop * 3.14) * 0.25 : 1;
      h.base.scale.set(1, pop, 1);
      let turn = h.w - h.head.rotation.y;
      while (turn > Math.PI) turn -= Math.PI * 2;
      while (turn < -Math.PI) turn += Math.PI * 2;
      if (!t.broken && !t.cold) h.head.rotation.y += turn * Math.min(1, dt * 14);
      const s = pop * (1 + h.kick * 0.14);
      h.head.scale.set(s, pop * (1 - h.kick * 0.12), s);
      h.head.rotation.z = t.broken ? 0.45 : 0;
      h.head.position.y = headHeight(t.l) * pop - (t.broken ? 0.25 : 0);
      if (t.broken || t.cold) {
        h.smoke -= dt;
        if (h.smoke < 0) {
          h.smoke = 0.25;
          this.burst(x, headHeight(t.l) + 0.6, z, 1, t.broken ? '#6b6470' : '#d8f6ff', 0.8, 0.28, -2);
        }
      }
    }
    for (const [pad, h] of this.heads) if (!there.has(pad)) {
      this.scene.remove(h.base, h.head);
      this.heads.delete(pad);
    }
  }

  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  private c = new THREE.Color();
  private drawFoes() {
    const list = this.o.run.foes();
    const n = new Map<FoeKind, number>();
    let bar = 0;
    let spot = 0;
    const tilt = this.camera.quaternion;
    for (const f of list) {
      if (bar >= MOST) break;
      const rule = FOES[f.k];
      let mesh = this.foeMeshes.get(f.k);
      if (!mesh) {
        mesh = new THREE.InstancedMesh(foeShape(f.k), this.paint, rule.boss ? 2 : MOST);
        mesh.frustumCulled = false;
        mesh.setColorAt(0, this.c.set('#fff'));
        this.scene.add(mesh);
        this.foeMeshes.set(f.k, mesh);
      }
      const i = n.get(f.k) ?? 0;
      if (i >= mesh.instanceMatrix.count) continue;
      n.set(f.k, i + 1);
      const go = f.act === DO.stop ? 0 : 1;
      const beat = this.t * (rule.speed * 4 + 3) * go + f.i;
      const hop = rule.flies ? 1.35 + Math.sin(this.t * 4 + f.i) * 0.16 : Math.abs(Math.sin(beat)) * (f.k === 'jelly' || f.k === 'blob' || f.k === 'toad' ? 0.3 : 0.09) * go;
      const squash = f.k === 'jelly' || f.k === 'blob' ? Math.sin(beat * 2) * 0.12 : f.k === 'nib' ? Math.sin(beat * 2) * 0.07 : 0;
      this.e.set(rule.flies ? Math.sin(this.t * 14 + f.i) * 0.05 : f.act === DO.gnaw ? Math.sin(this.t * 22) * 0.12 : 0, f.w, rule.flies ? Math.sin(this.t * 18 + f.i) * 0.22 : Math.sin(beat) * 0.09 * go);
      this.p.set(f.x, hop, f.z);
      this.s.set(1 - squash / 2, 1 + squash, 1 - squash / 2).multiplyScalar(1.12);
      this.m.compose(this.p, this.q.setFromEuler(this.e), this.s);
      mesh.setMatrixAt(i, this.m);
      mesh.setColorAt(i, this.c.set(f.act === DO.slow ? '#8fd0ff' : f.act === DO.stop ? '#fff0a0' : '#ffffff'));
      const r = rule.r * (rule.flies ? 0.7 : 1);
      this.spots.setMatrixAt(spot++, this.m.makeScale(r, 1, r).setPosition(f.x, 0.05, f.z));
      if (f.hp < 1 || rule.boss) {
        const wide = rule.boss ? 2.6 : 0.95;
        const y = (rule.flies ? 2.3 : 0.75) + rule.r * 1.25;
        this.s.set(wide + 0.1, rule.boss ? 2.4 : 1.4, 1);
        this.bars.setMatrixAt(bar, this.m.compose(this.p.set(f.x, y, f.z), tilt, this.s));
        this.s.set(wide * f.hp, rule.boss ? 1.6 : 0.8, 1);
        this.fills.setMatrixAt(bar, this.m.compose(this.p.set(f.x - wide / 2, y, f.z), tilt, this.s));
        this.fills.setColorAt(bar++, this.c.set(rule.boss ? '#ff8a1f' : f.hp > 0.5 ? '#8ee06a' : '#ffd23f'));
      }
    }
    for (const seat of [0, 1] as const) {
      const h = this.o.run.hero(seat);
      if (h) this.spots.setMatrixAt(spot++, this.m.makeScale(0.55, 1, 0.55).setPosition(h.x, 0.045, h.z));
    }
    for (const [k, mesh] of this.foeMeshes) {
      mesh.count = n.get(k) ?? 0;
      mesh.visible = mesh.count > 0;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    this.spots.count = spot;
    this.bars.count = this.fills.count = bar;
    this.spots.instanceMatrix.needsUpdate = this.bars.instanceMatrix.needsUpdate = this.fills.instanceMatrix.needsUpdate = true;
    if (this.fills.instanceColor) this.fills.instanceColor.needsUpdate = true;
  }

  private drawHeroes(dt: number) {
    const run = this.o.run;
    for (const seat of [0, 1] as const) {
      const h = run.hero(seat);
      const o = this.heroes[seat];
      o.root.visible = !!h;
      if (!h || !run.v) continue;
      const tool = run.v.h[seat][9];
      if (tool !== o.tool) {
        o.tool = tool;
        o.arm.geometry = this.shape(`t${tool}${seat}`, () => toolShape(tool, seat));
      }
      const dizzy = (h.f & H.dizzy) > 0;
      o.step += h.moving ? dt * 13 : 0;
      const bob = h.moving ? Math.abs(Math.sin(o.step)) * 0.13 : Math.sin(this.t * 2.6 + seat) * 0.02;
      o.root.position.set(h.x, bob, h.z);
      let turn = h.w - o.root.rotation.y;
      while (turn > Math.PI) turn -= Math.PI * 2;
      while (turn < -Math.PI) turn += Math.PI * 2;
      o.root.rotation.y += turn * Math.min(1, dt * 16);
      o.tilt += ((dizzy ? 1.35 : 0) - o.tilt) * Math.min(1, dt * 9);
      o.body.rotation.set(-o.tilt, 0, h.moving ? Math.sin(o.step) * 0.09 : 0);
      o.arm.visible = !dizzy;
      const k = (this.t - o.swing) / Math.min(0.34, TOOLS[tool].every);
      const s = k >= 0 && k < 1 ? Math.sin(k * Math.PI) : 0;
      o.arm.rotation.set(0.35 + s * 1.5 + (h.moving ? Math.sin(o.step) * 0.25 : 0), k < 1 ? 0.7 - k * 1.6 : 0, 0);
      o.stars.visible = dizzy;
      o.stars.rotation.y = this.t * 4;
      o.stars.position.y = dizzy ? 0.95 : 1.9;
      // Just bumped, or away with a question: seen through a flicker or held in a bubble of light.
      o.body.visible = !(h.f & H.safe) || dizzy || Math.sin(this.t * 30) > -0.4;
      if (h.f & H.busy && Math.random() < dt * 6) this.burst(h.x, 1.9, h.z, 1, '#fff27a', 1, 0.12, -2);
      if (h.moving && Math.random() < dt * 5) this.burst(h.x, 0.1, h.z, 1, '#ffffff', 0.8, 0.12, 0);
    }
    this.label();
  }
  private label() {
    const run = this.o.run;
    const name = this.names[run.mateSeat];
    if (name && name !== this.tag?.name) {
      if (this.tag) {
        this.scene.remove(this.tag.sprite);
        this.tag.sprite.material.map?.dispose();
        this.tag.sprite.material.dispose();
      }
      const c = document.createElement('canvas');
      const g = c.getContext('2d') as CanvasRenderingContext2D;
      const font = '700 40px system-ui, sans-serif';
      g.font = font;
      c.width = Math.min(520, Math.ceil(g.measureText(name).width) + 44);
      c.height = 60;
      g.font = font;
      g.fillStyle = HERO[run.mateSeat].dark;
      g.beginPath();
      g.roundRect(0, 0, c.width, 60, 30);
      g.fill();
      g.fillStyle = '#fff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(name, c.width / 2, 32, c.width - 30);
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, transparent: true, fog: false }));
      sprite.scale.set((c.width / 60) * 0.55, 0.55, 1);
      sprite.renderOrder = 8;
      this.scene.add(sprite);
      this.tag = { sprite, name };
    }
    const h = run.hero(run.mateSeat);
    if (!h) return;
    this.tag?.sprite.position.set(h.x, 2.5, h.z);
    // Off the screen: a little pointer at the edge.
    const el = this.o.where;
    if (!el) return;
    const at = new THREE.Vector3(h.x, 1, h.z).project(this.camera);
    const off = Math.abs(at.x) > 1.02 || Math.abs(at.y) > 1.02;
    el.hidden = !off;
    if (!off) return;
    el.style.left = `${(Math.max(-0.9, Math.min(0.9, at.x)) + 1) * 50}%`;
    el.style.top = `${(1 - Math.max(-0.7, Math.min(0.7, at.y))) * 50}%`;
  }

  private drawBush(dt: number) {
    const v = this.o.run.shown();
    if (!this.bush || !v) return;
    const eaten = v.b > 75 ? 0 : v.b > 45 ? 1 : v.b > 18 ? 2 : 3;
    if (eaten !== this.eaten) {
      this.eaten = eaten;
      this.bush.geometry = this.bushes[eaten];
    }
    this.hitBush = Math.max(0, this.hitBush - dt);
    const beat = 1 + Math.sin(this.t * (v.b < 40 ? 7 : 2.4)) * 0.018;
    this.bush.scale.set(beat, 1 / beat, beat);
    this.bush.rotation.z = Math.sin(this.t * 60) * 0.12 * this.hitBush;
  }

  private fly(dt: number) {
    const m = this.m;
    this.puff.forEach((p, i) => {
      if (p.life < p.max) {
        p.life += dt;
        p.vy -= p.g * dt;
        p.x += p.vx * dt;
        p.y = Math.max(0.05, p.y + p.vy * dt);
        p.z += p.vz * dt;
      }
      const s = p.life < p.max ? p.size * (1 - p.life / p.max) : 0;
      this.puffs.setMatrixAt(i, m.makeScale(s, s, s).setPosition(p.x, p.y, p.z));
    });
    this.puffs.count = PUFFS;
    this.puffs.instanceMatrix.needsUpdate = true;
    const foes = new Map(this.o.run.foes().map((f) => [f.i, f]));
    let n = 0;
    for (const s of this.shots) {
      if (!s.on) continue;
      s.t += dt / Math.max(0.05, s.secs);
      const f = foes.get(s.foe);
      if (f) s.to = [f.x, f.z];
      const high = f && FOES[f.k].flies ? 1.6 : 0.5;
      const k = Math.min(1, s.t);
      const x = s.from[0] + (s.to[0] - s.from[0]) * k;
      const z = s.from[2] + (s.to[1] - s.from[2]) * k;
      const y = s.from[1] + (high - s.from[1]) * k + (s.k === 'melon' ? Math.sin(k * Math.PI) * 2.6 : 0);
      if (s.t >= 1) {
        s.on = false;
        if (s.k === 'melon') {
          this.burst(x, 0.4, z, 12, '#ff5f6b', 5, 0.2);
          this.wave(x, z, 2, '#ff9aa4', 0.35);
        } else this.burst(x, y, z, 2, s.k === 'pea' ? '#b8f07a' : '#d8f6ff', 2.5, 0.1);
        continue;
      }
      this.shotMeshes.setColorAt(n, this.c.set(s.k === 'pea' ? '#9be352' : s.k === 'melon' ? '#3f9a45' : '#aeefff'));
      this.shotMeshes.setMatrixAt(n++, m.makeScale(s.r, s.r, s.r).setPosition(x, y, z));
    }
    this.shotMeshes.count = n;
    this.shotMeshes.instanceMatrix.needsUpdate = true;
    if (this.shotMeshes.instanceColor) this.shotMeshes.instanceColor.needsUpdate = true;
    for (const w of this.rings) {
      w.t += dt;
      const k = w.t / w.secs;
      w.mesh.visible = k < 1;
      if (k >= 1) continue;
      w.mesh.scale.setScalar(Math.max(0.01, w.r * ease(k)));
      (w.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.85;
    }
    this.boltLife = Math.max(0, this.boltLife - dt);
    this.bolts.visible = this.boltLife > 0;
  }

  private look(dt: number, g: Ground) {
    const run = this.o.run;
    const h = run.hero(run.seat);
    if (!h) return;
    const wide = this.size.w / Math.max(1, this.size.h);
    // Stays inside the garden, so the edges aren't half the picture.
    const sideways = wide > 1.5 ? 6.5 : 10;
    const x = Math.max(-sideways, Math.min(sideways, h.x * 0.9 + g.bush[0] * 0.1));
    const z = Math.max(-6, Math.min(6.5, h.z));
    const c = this.cam;
    if (!c.ready) Object.assign(c, { x, z, ready: true });
    const k = 1 - Math.exp(-4.5 * dt);
    c.x += (x - c.x) * k;
    c.z += (z - c.z) * k;
    this.shake = Math.max(0, this.shake - dt);
    const s = this.o.calm ? 0 : this.shake * Math.sin(this.t * 60) * 0.5;
    const back = wide < 1 ? 1.35 : 1;
    this.camera.position.set(c.x + s, 19.5 * back, c.z + 14 * back + s);
    this.camera.lookAt(c.x + s, 0, c.z - 0.4);
  }

  /** A slow device gets fewer dots. */
  private keepUp(dt: number) {
    if (document.visibilityState !== 'visible' || dt > 0.25) return;
    this.slow = dt > 1 / 36 ? this.slow + dt : Math.max(0, this.slow - dt * 2);
    if (this.slow < 2.5 || this.quality >= 3) return;
    this.slow = 0;
    this.quality++;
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
  /** What the last picture took: the speed target is 70 drawings and 70,000 triangles. */
  counts() {
    const r = this.renderer.info.render;
    return { drawings: r.calls, triangles: r.triangles, quality: this.quality };
  }

  close() {
    this.clear();
    for (const g of [...this.shapes.values(), ...this.bushes]) g.dispose();
    for (const m of this.foeMeshes.values()) m.dispose();
    this.renderer.dispose();
  }
}
