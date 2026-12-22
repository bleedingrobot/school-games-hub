/**
 * Draws Magnet Mates with three.js (docs/MATES-PLAN.md): the level's blocks, switches, rings and lava from the shared level,
 * both robots, the worlds' skies and scenery, and puffs and magnet beams. Everything is made in code. It reads the
 * runner (run.ts) and never changes the play. Right is +x, up is +y and forward is -z here (the rules' +z).
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Seat } from '../../../shared/duo/types';
import { F } from '../../../shared/mates/duo';
import { actAt, BEAT_ON, CRUMBLE_MS, pose, type Happened, type Pose } from '../../../shared/mates/physics';
import type { Box, Level } from '../../../shared/mates/types';
import { badge, Robot, SEAT } from './robot';
import { block, paintOf, pattern, solid, WORLD_LOOKS, type Pattern } from './looks';
import type { Place, Runner } from './run';

export type Heard = Happened | 'plate' | 'open' | 'bolt' | 'battery' | 'hub' | 'pad' | 'padbad' | 'finish' | 'crumble' | 'mate';

/** Blocks further on than this aren't drawn. */
const AHEAD = 95;
const BACK = 22;
const PUFFS = 140;

interface Piece { b: Box; i: number; mesh: THREE.Mesh; full: THREE.Material; ghost: THREE.Material; arm?: THREE.Mesh; tall: boolean; fadeable: boolean; there: boolean }
interface Lit { z: number; show: THREE.Object3D; draw?: (t: number, dt: number) => void }

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(56, 1, 0.1, 420);
  private sun = new THREE.DirectionalLight('#fff', 2.3);
  private hemi = new THREE.HemisphereLight('#fff', '#888', 1.5);
  private world: THREE.Group | null = null;
  private pieces: Piece[] = [];
  private lit: Lit[] = [];
  private chunks: { z0: number; z1: number; mesh: THREE.Object3D }[] = [];
  private robots: [Robot, Robot] = [new Robot(0), new Robot(1)];
  private bubbles: THREE.Mesh[] = [];
  private shadows: THREE.Mesh[] = [];
  private beams: THREE.Mesh[] = [];
  private tag: THREE.Sprite | null = null;
  private tagName = '';
  private puffs: THREE.InstancedMesh;
  private puff = Array.from({ length: PUFFS }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, size: 0, g: 0 }));
  private nextPuff = 0;
  private cam = { x: 0, y: 0, z: 0, ready: false };
  private was: Place[] = [];
  private shown: Place[] = [];
  private mats: THREE.Material[] = [];
  private sky: THREE.Mesh | null = null;
  private sea: THREE.Mesh | null = null;
  private lava: THREE.Mesh[] = [];
  private signs: { d: number; at: number; draw: (n: number) => void }[] = [];
  private bolts: THREE.Object3D[] = [];
  private batteries: THREE.Object3D[] = [];
  private before = { sig: [] as number[], acts: [] as number[], bolts: 0, items: [] as number[], hub: [0, 0], dance: [] as number[], end: false, key: '' };
  private t = 0;
  private slow = 0;
  private quality = 0;
  private confetti = 0;
  private shake = 0;
  private size = { w: 0, h: 0 };
  hats: [number, number] = [0, 0];
  names: [string, string] = ['', ''];

  constructor(private o: { canvas: HTMLCanvasElement; run: Runner; heard: (h: Heard) => void; where: HTMLElement | null; calm: boolean }) {
    this.renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    Object.assign(this.sun.shadow.camera, { left: -17, right: 17, top: 24, bottom: -14, near: 1, far: 70 });
    this.sun.shadow.bias = -0.0008;
    this.sun.shadow.normalBias = 0.04;
    this.scene.add(this.sun, this.sun.target, this.hemi);
    for (const s of [0, 1] as const) {
      const r = this.robots[s];
      this.scene.add(r.root);
      const bubble = new THREE.Mesh(new THREE.SphereGeometry(1.25, 24, 16), new THREE.MeshPhongMaterial({ color: '#bfeeff', transparent: true, opacity: 0.35, shininess: 120, depthWrite: false }));
      bubble.visible = false;
      const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.34, depthWrite: false }));
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 8, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: SEAT[s].light, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
      beam.visible = false;
      this.bubbles.push(bubble);
      this.shadows.push(shadow);
      this.beams.push(beam);
      this.scene.add(bubble, shadow, beam);
    }
    this.puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: '#fff' }), PUFFS);
    this.puffs.frustumCulled = false;
    this.puffs.setColorAt(0, new THREE.Color('#fff'));
    this.scene.add(this.puffs);
    this.resize();
  }

  // ------------------------------------------------------------ building a level

  private clear() {
    if (!this.world) return;
    this.scene.remove(this.world);
    this.world.traverse((x) => {
      if (x instanceof THREE.Mesh || x instanceof THREE.Points) (x.geometry as THREE.BufferGeometry).dispose();
    });
    for (const m of this.mats) m.dispose();
    this.mats = [];
    this.pieces = [];
    this.lit = [];
    this.chunks = [];
    this.lava = [];
    this.signs = [];
    this.bolts = [];
    this.batteries = [];
  }

  private mat<M extends THREE.Material>(m: M): M {
    this.mats.push(m);
    return m;
  }

  /** Lays out a level. */
  build(l: Level) {
    this.clear();
    const w = WORLD_LOOKS[l.world];
    const world = new THREE.Group();
    this.world = world;
    this.scene.add(world);
    this.scene.fog = new THREE.Fog(w.fog, 55, 150);
    this.sun.color.set(w.sun);
    this.sun.intensity = l.world === 4 ? 2 : 2.4;
    this.hemi.color.set(w.hemi[0]);
    this.hemi.groundColor.set(w.hemi[1]);
    this.hemi.intensity = l.world >= 3 ? 1.5 : 1.7;
    this.cam.ready = false;
    this.was = [];

    const full = new Map<string, THREE.Material>();
    const material = (p: Pattern, ghost: boolean) => {
      const key = `${p}${ghost}`;
      let m = full.get(key);
      if (!m) {
        m = this.mat(new THREE.MeshLambertMaterial({ map: pattern(p), vertexColors: true, ...(ghost ? { transparent: true, opacity: 0.2, depthWrite: false } : {}) }));
        full.set(key, m);
      }
      return m;
    };
    // Things that never move are joined up, a stretch of the way at a time.
    const joined = new Map<string, THREE.BufferGeometry[]>();
    const join = (p: Pattern, z: number, g: THREE.BufferGeometry) => {
      const key = `${p}|${Math.floor(z / 40)}`;
      const list = joined.get(key);
      if (list) list.push(g);
      else joined.set(key, [g]);
    };
    l.boxes.forEach((b, i) => {
      const paint = paintOf(b.look, w, l.world, b.seat === undefined ? null : SEAT[b.seat].main);
      const loose = b.moves || b.seen !== undefined || b.look === 'wall' || b.look === 'belt' || b.look === 'saw' || b.sy > 3.5;
      if (!loose) {
        const lie = b.look === 'hub';
        join(paint.p, b.z, block(b.sx, b.sy, b.sz, paint.top, paint.side, [b.x, b.y, -b.z]));
        if (lie || b.sx > 7) {
          // The island underneath.
          const deep = Math.min(7, b.sz * 0.55);
          const g = new THREE.CylinderGeometry(0.98, 0.42, deep, 7, 1).rotateY(0.4);
          g.scale(b.sx * 0.47, 1, b.sz * 0.47);
          g.translate(b.x, b.y - b.sy / 2 - deep / 2 + 0.05, -b.z);
          join('speck', b.z, solid(g, w.rock));
        }
        return;
      }
      const mesh = new THREE.Mesh(block(b.sx, b.sy, b.sz, paint.top, paint.side), material(paint.p, false));
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.position.set(b.x, b.y, -b.z);
      if (b.look === 'belt') {
        const own = this.mat((material('arrow', false) as THREE.MeshLambertMaterial).clone());
        own.map = pattern('arrow').clone();
        mesh.material = own;
        this.lit.push({
          z: b.z, show: mesh, draw: (_t, dt) => {
            const v = (b.belt?.v ?? 0) * (b.belt?.flip === undefined ? 1 : 1 - 2 * actAt(l, this.o.run.now, b.belt.flip));
            (own.map as THREE.Texture).offset.y -= (v * dt) / 2.2;
            (own.map as THREE.Texture).repeat.y = v < 0 ? -1 : 1;
            own.color.set(v < 0 ? '#ffb4a8' : '#b9ffc0');
          },
        });
      }
      world.add(mesh);
      const piece: Piece = { b, i, mesh, full: mesh.material as THREE.Material, ghost: material(paint.p, true), tall: b.sy > 1.5, fadeable: b.look !== 'belt', there: true };
      if (b.swing) {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 8).translate(0, -0.5, 0), this.mat(new THREE.MeshLambertMaterial({ color: '#59606e' })));
        world.add(arm);
        piece.arm = arm;
        for (const s of [-1, 1]) join('plate', b.z, block(0.4, 12, 0.4, '#6a7180', '#6a7180', [s * 3.4, b.y - 5.6, -b.z]));
        join('plate', b.z, block(7.2, 0.45, 0.5, '#6a7180', '#6a7180', [0, b.y + 0.3, -b.z]));
      }
      if (b.look === 'raft') {
        const g = solid(new THREE.CylinderGeometry(0.3, 0.12, 0.7, 10).translate(0, -0.5, 0), '#ffb347');
        const fire = new THREE.Mesh(g, this.mat(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ff8a1f', emissiveIntensity: 0.6 })));
        mesh.add(fire);
      }
      this.pieces.push(piece);
    });
    const put = (z: number, show: THREE.Object3D, draw?: Lit['draw']) => {
      world.add(show);
      this.lit.push({ z, show, ...(draw ? { draw } : {}) });
      return show;
    };
    const lam = (color: string, o: THREE.MeshLambertMaterialParameters = {}) => this.mat(new THREE.MeshLambertMaterial({ color, ...o }));
    const flat = (color: string, o: THREE.MeshBasicMaterialParameters = {}) => this.mat(new THREE.MeshBasicMaterial({ color, ...o }));
    const run = this.o.run;
    const seatMat = [0, 1].map((s) => lam(SEAT[s].main, { emissive: SEAT[s].main, emissiveIntensity: 0.25 }));
    const seatLit = [0, 1].map((s) => lam(SEAT[s].light, { emissive: SEAT[s].main, emissiveIntensity: 0.9 }));
    const dark = lam('#4a5162');
    const white = flat('#ffffff');

    // Plates and buttons.
    l.signals.forEach((g, i) => {
      if (g.kind !== 'plate' && g.kind !== 'button') return;
      const o = new THREE.Group();
      o.position.set(g.x, g.y, -g.z);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.2, 0.1, 28).translate(0, 0.05, 0), dark);
      rim.receiveShadow = true;
      const top = new THREE.Mesh(g.kind === 'plate' ? new THREE.CylinderGeometry(0.92, 0.96, 0.2, 28).translate(0, 0.1, 0) : new THREE.SphereGeometry(0.85, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.45, 1), seatMat[g.seat]);
      top.castShadow = true;
      const glyph = g.kind === 'plate' ? g.glyph : undefined;
      const mark = new THREE.Mesh((glyph === undefined ? badge(g.seat, 0.42) : shapeOf(glyph, 0.46)).rotateX(-Math.PI / 2), white);
      mark.position.y = g.kind === 'plate' ? 0.215 : 0.4;
      top.add(mark);
      o.add(rim, top);
      put(g.z, o, (t, dt) => {
        const on = run.sig[i] === 1;
        top.position.y += ((on ? -0.07 : 0) - top.position.y) * Math.min(1, dt * 14);
        top.material = on ? seatLit[g.seat] : seatMat[g.seat];
        const s = on ? 1 : 1 + Math.sin(t * 4) * 0.025;
        top.scale.set(s, 1, s);
      });
    });
    // Rings to swing from.
    l.rings.forEach((r, i) => {
      const o = new THREE.Group();
      o.position.set(r.x, r.y, -r.z);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.15, 12, 28), seatLit[r.seat]);
      const cap = new THREE.Mesh(solid(new THREE.SphereGeometry(0.3, 16, 10).translate(0, 0.95, 0), '#e5342b'), lam('#fff', { vertexColors: true }));
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 0.18), lam('#f4f6fb'));
      wing.position.y = 1.3;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.05, 8, 28), flat(SEAT[r.seat].light, { transparent: true, opacity: 0.7 }));
      const mark = new THREE.Mesh(badge(r.seat, 0.26), flat(SEAT[r.seat].main, { side: THREE.DoubleSide }));
      o.add(ring, cap, wing, halo, mark);
      put(r.z, o, (t, dt) => {
        o.position.y = r.y + Math.sin(t * 2 + i) * 0.07;
        wing.rotation.y += dt * 18;
        const b = run.body;
        const near = r.seat === run.seat && Math.hypot(r.x - b.x, r.y - b.y - 1, r.z - b.z) < 12 && r.z - b.z > -1.5;
        halo.visible = near;
        halo.scale.setScalar(1 + Math.sin(t * 6) * 0.12);
        // Behind my robot it would only fill the view.
        if (r.z < b.z - 1) o.visible = false;
      });
    });
    // Cannons.
    l.cannons.forEach((c) => {
      const o = new THREE.Group();
      o.position.set(c.x, c.y, -c.z);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.5, 0.14, 28).translate(0, 0.07, 0), dark);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.16, 10, 30).rotateX(Math.PI / 2).translate(0, 0.2, 0), seatLit[c.seat]);
      o.add(pad, ring);
      const arrows = [0, 1, 2].map((k) => {
        const a = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.5, 4).rotateX(-0.9), flat(SEAT[c.seat].light, { transparent: true, opacity: 0.8 }));
        o.add(a);
        return [a, k] as const;
      });
      const mark = new THREE.Mesh(badge(c.seat, 0.5).rotateX(-Math.PI / 2).translate(0, 0.16, 0), flat(SEAT[c.seat].main));
      o.add(mark);
      put(c.z, o, (t) => {
        for (const [a, k] of arrows) {
          const p = (t * 0.7 + k / 3) % 1;
          a.position.set(0, 0.8 + p * 2.6, -0.4 - p * 1.9);
          (a.material as THREE.MeshBasicMaterial).opacity = Math.sin(p * Math.PI) * 0.85;
        }
      });
    });
    // Fans.
    l.fans.forEach((f) => {
      const o = new THREE.Group();
      o.position.set(f.x, f.y, -f.z);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(f.r, 0.16, 10, 32).rotateX(Math.PI / 2).translate(0, 0.1, 0), dark);
      const blades = new THREE.Group();
      for (let k = 0; k < 4; k++) blades.add(new THREE.Mesh(new THREE.BoxGeometry(f.r * 0.95, 0.04, 0.5).translate(f.r * 0.5, 0.08, 0).rotateY((k * Math.PI) / 2), seatLit[k % 2]));
      const gust = this.mat(new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false }));
      const lines = Array.from({ length: 12 }, (_, k) => {
        const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.06), gust);
        const a = (k * 2.4) % (Math.PI * 2);
        const r = f.r * (0.35 + ((k * 37) % 60) / 100);
        s.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
        o.add(s);
        return s;
      });
      o.add(rim, blades);
      let on = 0;
      put(f.z, o, (t, dt) => {
        on = f.act === undefined ? 1 : actAt(l, run.now, f.act);
        blades.rotation.y += dt * (0.6 + on * 22);
        gust.opacity = on * 0.55;
        const h = f.top - f.y + 1;
        lines.forEach((s, k) => {
          s.visible = on > 0.1;
          s.position.y = ((t * (7 + (k % 4)) + (k * h) / 12) % h) + 0.4;
        });
      });
    });
    // See-saws tip towards whoever stands on them.
    l.saws.forEach((w2) => {
      const p = this.pieces.find((x) => x.i === w2.box) as Piece;
      const b = p.b;
      const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, b.sx + 0.5, 3).rotateZ(Math.PI / 2), dark);
      prop.position.set(b.x, b.y - 0.35, -b.z);
      put(b.z, prop, (_t, dt) => {
        let tip = 0;
        for (const q of this.shown) if (q && q.f & F.ground && Math.abs(q.x - b.x) < 1.4 && Math.abs(q.z - b.z) < b.sz / 2 + 0.4 && Math.abs(q.y - b.y) < 1.2) tip += (q.z - b.z) / b.sz;
        const want = -Math.max(-0.13, Math.min(0.13, tip * 0.3));
        p.mesh.rotation.x += (want - p.mesh.rotation.x) * Math.min(1, dt * 12);
      });
    });
    // Batteries and their sockets.
    l.items.forEach((it, i) => {
      const o = new THREE.Group();
      o.add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.8, 20), seatLit[it.seat]), new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 20).translate(0, 0.4, 0), dark), new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.16, 14).translate(0, 0.53, 0), lam('#ffe14d')));
      const mark = new THREE.Mesh(badge(it.seat, 0.18), white);
      mark.position.z = 0.35;
      o.add(mark);
      world.add(o);
      this.batteries.push(o);
      const socket = new THREE.Group();
      socket.position.set(it.socket[0], it.socket[1], -it.socket[2]);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 3, 20, 1, true).translate(0, 1.5, 0), flat(SEAT[it.seat].light, { transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
      socket.add(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 0.35, 24).translate(0, 0.17, 0), dark), new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.1, 8, 24).rotateX(Math.PI / 2).translate(0, 0.36, 0), seatLit[it.seat]), beam);
      put(it.socket[2], socket, () => {
        beam.visible = run.v?.i?.[i] === run.seat && it.seat === run.seat;
      });
    });
    // Signs for the pad dances.
    l.dances.forEach((d, i) => {
      const n = d.order.length;
      const c = document.createElement('canvas');
      c.width = 96 * n;
      c.height = 128;
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const wide = Math.min(9, n * 1.45);
      const o = new THREE.Group();
      o.position.set(d.sign[0], d.sign[1], -d.sign[2]);
      o.add(new THREE.Mesh(new THREE.BoxGeometry(wide + 0.5, 1.95, 0.25).translate(0, 0, -0.16), dark), new THREE.Mesh(new THREE.PlaneGeometry(wide, 1.6), this.mat(new THREE.MeshBasicMaterial({ map: tex }))));
      put(d.sign[2], o);
      const draw = (at: number) => {
        const g = c.getContext('2d') as CanvasRenderingContext2D;
        g.fillStyle = '#16202e';
        g.fillRect(0, 0, c.width, 128);
        d.order.forEach((p, k) => {
          g.save();
          g.translate(48 + k * 96, 64);
          if (k === at) {
            g.fillStyle = '#ffffff';
            g.beginPath();
            g.roundRect(-45, -58, 90, 116, 16);
            g.fill();
          }
          g.globalAlpha = k < at ? 0.3 : 1;
          g.fillStyle = SEAT[p < 2 ? 0 : 1].main;
          glyphPath(g, p, k === at ? 32 : 26);
          g.fill();
          g.restore();
        });
        tex.needsUpdate = true;
      };
      draw(0);
      this.signs.push({ d: i, at: 0, draw });
    });
    // Lava that climbs.
    l.floods.forEach((f, i) => {
      const tex = pattern('lava').clone();
      tex.repeat.set(f.w / 8, (f.z1 - f.z0) / 8);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(f.w, f.z1 - f.z0).rotateX(-Math.PI / 2), flat('#ffffff', { map: tex }));
      m.position.set(f.x, f.y0, -(f.z0 + f.z1) / 2);
      put((f.z0 + f.z1) / 2, m, (t, dt) => {
        const y = run.now.floods[i] ?? f.y0;
        m.position.y += (y - m.position.y) * Math.min(1, dt * 4);
        tex.offset.set(t * 0.03, Math.sin(t * 0.6) * 0.06);
      });
      this.lava.push(m);
    });
    // Golden bolts.
    const nut = mergeGeometries([new THREE.TorusGeometry(0.36, 0.16, 6, 6).toNonIndexed(), new THREE.CylinderGeometry(0.17, 0.17, 0.9, 12).toNonIndexed()]);
    const gold = this.mat(new THREE.MeshStandardMaterial({ color: '#ffc21f', emissive: '#c77a00', emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.4 }));
    l.coins.forEach((c, i) => {
      const o = new THREE.Group();
      const m = new THREE.Mesh(nut, gold);
      m.castShadow = true;
      const halo = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.9, 28), flat('#fff3a8', { transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
      o.add(m, halo);
      o.position.set(c[0], c[1], -c[2]);
      put(c[2], o, (t) => {
        m.rotation.y = t * 2.2 + i;
        halo.scale.setScalar(1 + ((t * 0.7) % 1) * 0.5);
        (halo.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - ((t * 0.7) % 1));
      });
      this.bolts.push(o);
    });
    // Flags on the hubs: one for each robot, up once it has been here. And the finish.
    l.hubs.forEach((h, j) => {
      const last = j === l.hubs.length - 1;
      if (last) {
        const z = -(h.z + 1.5);
        for (const s of [-1, 1]) join('stripe', h.z, block(0.6, 5, 0.6, '#ffffff', '#ffffff', [s * 3.6, h.y + 2.5, z]));
        const bar = block(8.4, 1.2, 0.7, '#ffcf33', '#ffcf33', [0, h.y + 5.4, z]);
        join('plate', h.z, bar);
        const star = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(1.1), { depth: 0.3, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }).translate(0, 0, -0.15), gold);
        star.position.set(0, h.y + 7.1, z);
        put(h.z, star, (t) => void (star.rotation.y = Math.sin(t) * 0.7));
        return;
      }
      if (j === 0) return;
      for (const s of [0, 1] as const) {
        const x = h.x + (s ? 4.4 : -4.4);
        const z = -(h.back - 2);
        join('plate', h.z, block(0.14, 2.6, 0.14, '#f4f6fb', '#f4f6fb', [x, h.y + 1.3, z]));
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7, 6, 1).translate(0.55, 0, 0), lam(SEAT[s].main, { side: THREE.DoubleSide, emissive: SEAT[s].main, emissiveIntensity: 0.25 }));
        flag.position.set(x, h.y + 0.6, z);
        if (s) flag.rotation.y = Math.PI;
        const spots = flag.geometry.getAttribute('position') as THREE.BufferAttribute;
        put(h.z, flag, (t, dt) => {
          const up = (run.v?.s[s][6] ?? 0) >= j;
          flag.position.y += ((up ? h.y + 2.2 : h.y + 0.6) - flag.position.y) * Math.min(1, dt * 5);
          for (let k = 0; k < spots.count; k++) spots.setZ(k, Math.sin(t * 6 - spots.getX(k) * 4) * 0.1 * spots.getX(k));
          spots.needsUpdate = true;
        });
      }
    });

    for (const [key, list] of joined) {
      const [p, chunk] = key.split('|');
      const mesh = new THREE.Mesh(mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g))), material(p as Pattern, false));
      for (const g of list) g.dispose();
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      world.add(mesh);
      this.chunks.push({ z0: Number(chunk) * 40 - 10, z1: Number(chunk) * 40 + 50, mesh });
    }
    this.scenery(l, world);
    this.before = { sig: [], acts: [], bolts: 0, items: [], hub: [0, 0], dance: [], end: false, key: this.o.run.key };
    this.confetti = 0;
  }

  /** The sky, what is far below, and things floating by. */
  private scenery(l: Level, world: THREE.Group) {
    const w = WORLD_LOOKS[l.world];
    const sky = new THREE.Mesh(new THREE.SphereGeometry(380, 24, 14), this.mat(new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { a: { value: new THREE.Color(w.sky[0]) }, b: { value: new THREE.Color(w.sky[1]) }, c: { value: new THREE.Color(w.sky[2]) } },
      vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform vec3 a; uniform vec3 b; uniform vec3 c; varying float h; void main(){ vec3 k = h > .12 ? mix(b, a, smoothstep(.12,.6,h)) : mix(c, b, smoothstep(-.12,.12,h)); gl_FragColor = vec4(k,1.); #include <colorspace_fragment>\n}'.replace(' #include', '\n#include'),
    })));
    sky.frustumCulled = false;
    this.sky = sky;
    world.add(sky);
    const seaMap = w.seaLook === 'lava' ? pattern('lava').clone() : pattern(w.seaLook === 'water' ? 'ice' : 'speck').clone();
    seaMap.repeat.set(40, 40);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), this.mat(new THREE.MeshBasicMaterial({ map: seaMap, color: w.seaLook === 'lava' ? '#ffffff' : w.sea })));
    this.sea = sea;
    world.add(sea);

    let seed = 11 + l.world * 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const end = l.hubs[l.hubs.length - 1].z + 60;
    const heightAt = (z: number) => {
      const j = Math.max(1, l.hubs.findIndex((h) => h.z > z));
      const a = l.hubs[j - 1];
      const b = l.hubs[j] ?? a;
      return a.y + (b.y - a.y) * Math.max(0, Math.min(1, (z - a.z) / Math.max(1, b.z - a.z)));
    };
    const kinds = SCENERY[l.world].map((make) => mergeGeometries(make().map((g) => (g.index ? g.toNonIndexed() : g)).map(strip)));
    const mat = this.mat(new THREE.MeshLambertMaterial({ vertexColors: true, ...(l.world === 3 ? { emissive: '#200800' } : {}) }));
    kinds.forEach((g, k) => {
      const n = Math.min(90, Math.ceil(end / 13));
      const mesh = new THREE.InstancedMesh(g, mat, n);
      mesh.frustumCulled = false;
      const m = new THREE.Matrix4();
      for (let i = 0; i < n; i++) {
        const z = ((i + rnd()) * end) / n - 15;
        const far = 13 + rnd() * 34;
        const s = 0.7 + rnd() * 0.9 + far * 0.02;
        const y = heightAt(z) + (k === 0 ? -5 - rnd() * 7 : k === 1 ? -7 + rnd() * 12 : 4 + rnd() * 16);
        m.compose(new THREE.Vector3((rnd() < 0.5 ? -1 : 1) * far, y, -z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6), new THREE.Vector3(s, s, s));
        mesh.setMatrixAt(i, m);
      }
      world.add(mesh);
    });
    if (l.world === 4) {
      const spots = new Float32Array(900);
      for (let i = 0; i < 300; i++) {
        const v = new THREE.Vector3(rnd() - 0.5, rnd() * 0.8 + 0.02, rnd() - 0.5).normalize().multiplyScalar(340);
        spots.set([v.x, v.y, v.z], i * 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(spots, 3));
      const stars = new THREE.Points(g, this.mat(new THREE.PointsMaterial({ color: '#fff', size: 2.2, sizeAttenuation: false, fog: false })));
      stars.frustumCulled = false;
      sky.add(stars);
    }
  }

  // ------------------------------------------------------------ each frame

  /** Something my own robot did, for its puffs. */
  did(h: Happened) {
    const b = this.o.run.body;
    if (h === 'land') this.burst(b.x, b.y + 0.1, b.z, 7, '#ffffff', 2.4, 0.16);
    else if (h === 'jump2') this.burst(b.x, b.y, b.z, 6, '#dff6ff', 2, 0.14);
    else if (h === 'bounce') this.burst(b.x, b.y, b.z, 10, '#ff9fc0', 4, 0.16);
    else if (h === 'launch') this.burst(b.x, b.y, b.z, 18, '#ffd23f', 6, 0.2);
    else if (h === 'hit') {
      this.burst(b.x, b.y + 0.8, b.z, 12, '#ffe14d', 6, 0.18);
      this.shake = this.o.calm ? 0 : 0.35;
    } else if (h === 'bonded' || h === 'ring') this.burst(b.x, b.y + 1, b.z, 9, SEAT[this.o.run.seat].light, 3.5, 0.12);
  }

  burst(x: number, y: number, z: number, n: number, color: string, speed: number, size: number, g = 9) {
    const c = new THREE.Color(color);
    for (let i = 0; i < (this.quality > 1 ? n / 2 : n); i++) {
      const k = this.nextPuff;
      this.nextPuff = (k + 1) % PUFFS;
      const a = Math.random() * Math.PI * 2;
      const up = Math.random();
      Object.assign(this.puff[k], { x, y, z: -z, vx: Math.cos(a) * speed * (0.4 + Math.random() * 0.6), vy: up * speed, vz: Math.sin(a) * speed * (0.4 + Math.random() * 0.6), life: 0, max: 0.45 + Math.random() * 0.4, size: size * (0.7 + Math.random() * 0.7), g });
      this.puffs.setColorAt(k, c);
    }
    if (this.puffs.instanceColor) this.puffs.instanceColor.needsUpdate = true;
  }

  draw(dt: number) {
    const run = this.o.run;
    const v = run.v;
    const g = run.g;
    if (!v || !g) return;
    this.resize();
    if (this.before.key !== run.key || !this.world) this.build(g.l);
    const l = g.l;
    this.t += dt;
    const t = this.t;
    const seat = run.seat;
    const mate = run.mateSeat;
    const b = run.body;

    // ---- the robots
    const mine: Place = { x: b.x, y: b.y, z: b.z, w: b.yaw, f: (b.ground ? F.ground : 0) | (b.held ? F.magnet : 0) | (b.mag === 2 ? F.hang : 0) | (b.mag === 1 || b.mag === 3 ? F.fly : 0) };
    if (run.out || b.gone) mine.f = F.out;
    const theirs = run.mate() ?? mine;
    this.shown = seat === 0 ? [mine, theirs] : [theirs, mine];
    for (const s of [0, 1] as const) {
      const p = this.shown[s];
      const r = this.robots[s];
      const out = (p.f & F.out) > 0;
      const old = this.was[s] ?? p;
      if (out) {
        // Floating back: up from where it fell and over to where it will land.
        const back = s === seat ? v.at : [l.hubs[Math.min(v.s[s][6], l.hubs.length - 1)].x + (s ? 1.5 : -1.5), l.hubs[v.s[s][6]].y, l.hubs[v.s[s][6]].back];
        const k = Math.min(1, dt * 6);
        Object.assign(p, { x: old.x + (back[0] - old.x) * k, y: old.y + (back[1] + 1.6 - old.y) * k, z: old.z + (back[2] - old.z) * k, w: old.w });
      }
      const speed = Math.min(14, Math.hypot(p.x - old.x, p.z - old.z) / Math.max(dt, 0.001));
      r.root.position.set(p.x, p.y, -p.z);
      r.root.rotation.y = -p.w;
      r.wear(this.hats[s]);
      r.pose({ speed: run.still ? 0 : speed, vy: (p.y - old.y) / Math.max(dt, 0.001), f: p.f, dt, t, cheer: !!v.end });
      this.bubbles[s].visible = out;
      this.bubbles[s].position.set(p.x, p.y + 0.9, -p.z);
      if (out && this.was[s] && !(old.f & F.out)) this.burst(old.x, old.y + 1, old.z, 12, '#bfeeff', 5, 0.14, 2);
      // Dust behind a running robot.
      if (p.f & F.ground && speed > 5 && Math.random() < dt * 9) this.burst(p.x, p.y + 0.05, p.z, 1, '#ffffff', 0.8, 0.12, -1);
      this.blob(this.shadows[s], p, g);
      this.beam(s, p);
      this.was[s] = { ...p };
    }
    this.label(this.shown[mate], this.names[mate]);

    // ---- the level
    const m = run.now;
    const o: Pose = { x: 0, y: 0, z: 0, yaw: 0, there: true };
    const z = this.shown[seat].z;
    for (const c of this.chunks) c.mesh.visible = c.z1 > z - BACK && c.z0 < z + AHEAD;
    for (const p of this.pieces) {
      const box = p.b;
      const near = box.z > z - BACK - 6 && box.z < z + AHEAD;
      p.mesh.visible = near;
      if (p.arm) p.arm.visible = near;
      if (!near) continue;
      pose(l, m, box, m.t, o);
      let there = o.there;
      p.mesh.position.set(o.x, o.y, -o.z);
      if (box.spin) p.mesh.rotation.y = -o.yaw;
      if (p.arm) {
        p.arm.position.set(box.x, box.y, -box.z);
        const dx = o.x - box.x;
        const dy = o.y - box.y;
        p.arm.scale.y = Math.hypot(dx, dy);
        p.arm.rotation.z = Math.atan2(dx, -dy);
        p.mesh.rotation.z = p.arm.rotation.z;
      }
      if (box.crumble !== undefined) {
        const since = m.crumbles[box.crumble] >= 0 ? m.t - m.crumbles[box.crumble] : -1;
        if (since >= 0 && since < CRUMBLE_MS) p.mesh.position.x += Math.sin(t * 60) * 0.05;
        else if (since >= CRUMBLE_MS && since < CRUMBLE_MS + 500) {
          p.mesh.position.y -= ((since - CRUMBLE_MS) / 200) ** 2;
          there = true;
        }
      }
      if (box.beat) {
        const u = (((m.t / box.beat.ms + box.beat.phase) % 1) + 1) % 1;
        // It shivers just before it goes.
        if (u > BEAT_ON - 0.14 && u < BEAT_ON) p.mesh.position.x += Math.sin(t * 50) * 0.04;
        const pop = u < 0.06 ? 0.85 + (u / 0.06) * 0.15 : 1;
        p.mesh.scale.set(pop, pop, pop);
      }
      let ghost = !there;
      if (box.seen !== undefined) ghost = actAt(l, m, box.seen) < 0.5;
      // The hidden path stays hidden until the mate lights it; a wall between the camera and my robot is seen through.
      if (box.seen !== undefined && ghost) p.mesh.visible = false;
      if (p.tall && o.z < z - 0.2 && o.z > z - 12 && o.y + box.sy / 2 > this.shown[seat].y + 1) ghost = true;
      if (p.fadeable) p.mesh.material = ghost ? p.ghost : p.full;
      p.mesh.castShadow = !ghost;
      if (box.act !== undefined && box.move && box.look === 'bridge') p.mesh.visible = actAt(l, m, box.act) > 0.02;
    }
    for (const x of this.lit) {
      x.show.visible = x.z > z - BACK - 6 && x.z < z + AHEAD;
      if (x.show.visible) x.draw?.(t, dt);
    }
    this.bolts.forEach((x, i) => {
      if ((v.k >> i) & 1) x.visible = false;
    });
    this.batteries.forEach((x, i) => {
      const it = l.items[i];
      const who = v.i?.[i] ?? -1;
      x.visible = Math.abs(it.z - z) < AHEAD;
      if (who === -1) x.position.set(it.x, it.y + 0.7 + Math.sin(t * 2.5) * 0.1, -it.z);
      else if (who === 9) x.position.set(it.socket[0], it.socket[1] + 0.75, -it.socket[2]);
      else x.position.set(this.shown[who].x, this.shown[who].y + 2.6, -this.shown[who].z);
      x.rotation.y = who === 9 ? 0 : t * 1.6;
    });
    this.news(l);
    this.look(dt, seat);
    this.fly(dt);
    if (this.confetti > 0) {
      this.confetti -= dt;
      const p = this.shown[Math.random() < 0.5 ? 0 : 1];
      if (Math.random() < dt * 14) this.burst(p.x + (Math.random() - 0.5) * 6, p.y + 4 + Math.random() * 2, p.z + 2, 7, ['#ff4fa0', '#ffd23f', '#2f8fff', '#74d04c', '#ff8a1f'][Math.floor(Math.random() * 5)], 4, 0.15, 6);
    }
    this.renderer.render(this.scene, this.camera);
    this.keepUp(dt);
  }

  /** What changed since the last picture: sounds and puffs. */
  private news(l: Level) {
    const run = this.o.run;
    const v = run.v;
    if (!v) return;
    const old = this.before;
    const z = this.shown[run.seat].z;
    const say = this.o.heard;
    l.signals.forEach((g, i) => {
      if (old.sig.length && run.sig[i] && !old.sig[i] && (g.kind === 'plate' || g.kind === 'button') && Math.abs(g.z - z) < 40) say('plate');
    });
    l.acts.forEach((_, i) => {
      if (old.acts.length && run.now.acts[i][0] && !old.acts[i] && this.pieces.some((p) => (p.b.act === i || p.b.solid === i) && Math.abs(p.b.z - z) < 45)) say('open');
    });
    if (v.k !== old.bolts) {
      l.coins.forEach((c, i) => {
        if (((v.k >> i) & 1) && !((old.bolts >> i) & 1)) {
          this.burst(c[0], c[1], c[2], 16, '#ffd23f', 5, 0.16);
          say('bolt');
        }
      });
    }
    v.i?.forEach((who, i) => {
      if (old.items.length && old.items[i] !== who && who !== -1) say('battery');
    });
    v.d?.forEach((n, i) => {
      if (this.signs[i].at !== n) {
        if (this.signs[i].at < n) say('pad');
        else say('padbad');
        this.signs[i].at = n;
        this.signs[i].draw(n);
      }
    });
    for (const s of [0, 1] as const) {
      const hub = v.s[s][6];
      if (hub > old.hub[s]) {
        say(s === run.seat ? 'hub' : 'mate');
        const p = this.shown[s];
        this.burst(p.x, p.y + 1, p.z, 14, SEAT[s].main, 5, 0.15);
      }
    }
    if (v.end && !old.end) {
      this.confetti = 6;
      say('finish');
    }
    this.before = { sig: run.sig, acts: run.now.acts.map((a) => a[0]), bolts: v.k, items: v.i ?? [], hub: [v.s[0][6], v.s[1][6]], dance: v.d ?? [], end: !!v.end, key: run.key };
  }

  /** The dark spot under a robot, so a jump can be judged. */
  private blob(mesh: THREE.Mesh, p: Place, g: NonNullable<Runner['g']>) {
    const m = this.o.run.now;
    const o: Pose = { x: 0, y: 0, z: 0, yaw: 0, there: true };
    let top = -Infinity;
    for (const i of g.near(p.z)) {
      const b = g.l.boxes[i];
      if (b.hazard || !pose(g.l, m, b, m.t, o).there) continue;
      if (Math.abs(p.x - o.x) > b.sx / 2 + 0.1 || Math.abs(p.z - o.z) > b.sz / 2 + 0.1) continue;
      const y = o.y + b.sy / 2;
      if (y < p.y + 0.4 && y > top) top = y;
    }
    mesh.visible = top > p.y - 16 && !(p.f & F.out);
    mesh.position.set(p.x, top + 0.04, -p.z);
    mesh.scale.setScalar(Math.max(0.55, 1.15 - (p.y - top) * 0.06));
  }

  private beam(s: Seat, p: Place) {
    const beam = this.beams[s];
    const run = this.o.run;
    const l = (run.g as NonNullable<Runner['g']>).l;
    let to: { x: number; y: number; z: number } | null = null;
    if (p.f & (F.fly | F.hang)) {
      let best = 3.2;
      const other = this.shown[s ? 0 : 1];
      if (s === run.seat && run.body.ring >= 0) to = l.rings[run.body.ring];
      else for (const r of l.rings) {
        const d = Math.hypot(r.x - p.x, r.z - p.z, (r.y - p.y - 1.5) * 0.5);
        if (r.seat === s && d < best + 6) {
          best = d - 6;
          to = r;
        }
      }
      if (!to && other.f & F.magnet) to = { x: other.x, y: other.y + 1.6, z: other.z };
    }
    beam.visible = !!to;
    if (!to) return;
    const from = new THREE.Vector3(p.x, p.y + 1.8, -p.z);
    const dir = new THREE.Vector3(to.x, to.y, -to.z).sub(from);
    const len = dir.length();
    beam.position.copy(from);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    const fat = 1 + Math.sin(this.t * 40) * 0.35;
    beam.scale.set(fat, len, fat);
  }

  private label(p: Place, name: string) {
    if (name !== this.tagName) {
      this.tagName = name;
      if (this.tag) {
        this.scene.remove(this.tag);
        this.tag.material.map?.dispose();
        this.tag.material.dispose();
      }
      const c = document.createElement('canvas');
      const g = c.getContext('2d') as CanvasRenderingContext2D;
      const font = '700 40px system-ui, sans-serif';
      g.font = font;
      c.width = Math.min(520, Math.ceil(g.measureText(name).width) + 44);
      c.height = 60;
      g.font = font;
      g.fillStyle = SEAT[this.o.run.mateSeat].dark;
      g.beginPath();
      g.roundRect(0, 0, c.width, 60, 30);
      g.fill();
      g.fillStyle = '#fff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(name, c.width / 2, 32, c.width - 30);
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      this.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, transparent: true, fog: false }));
      this.tag.scale.set((c.width / 60) * 0.4, 0.4, 1);
      this.tag.renderOrder = 5;
      this.scene.add(this.tag);
    }
    this.tag?.position.set(p.x, p.y + 2.5, -p.z);
    // Off the screen: a little pointer at the edge.
    const el = this.o.where;
    if (!el) return;
    const at = new THREE.Vector3(p.x, p.y + 1, -p.z).project(this.camera);
    const off = Math.abs(at.x) > 1.02 || Math.abs(at.y) > 1.04 || at.z > 1;
    el.hidden = !off;
    if (!off) return;
    const k = at.z > 1 ? -1 : 1;
    const x = Math.max(-0.9, Math.min(0.9, at.x * k));
    const y = at.z > 1 ? -0.72 : Math.max(-0.72, Math.min(0.72, at.y * k));
    el.style.left = `${(x + 1) * 50}%`;
    el.style.top = `${(1 - y) * 50}%`;
  }

  private look(dt: number, seat: Seat) {
    const p = this.shown[seat];
    const c = this.cam;
    if (!c.ready) Object.assign(c, { x: p.x * 0.6, y: p.y, z: p.z, ready: true });
    const k = (n: number) => 1 - Math.exp(-n * dt);
    c.x += (p.x * 0.7 - c.x) * k(6);
    c.z += (p.z - c.z) * k(9);
    const dy = p.y - c.y;
    c.y += dy * k(p.f & (F.ground | F.hang) ? 6 : Math.abs(dy) > 3.2 ? 7 : 2.2);
    const s = this.shake * Math.sin(this.t * 70) * 0.5;
    this.shake = Math.max(0, this.shake - dt);
    const tight = this.size.w < this.size.h ? 1.35 : 1;
    this.camera.position.set(c.x + s, c.y + 5.7 * tight, -(c.z - 9.2 * tight) + s);
    this.camera.lookAt(c.x + s, c.y + 1.7, -(c.z + 4.6));
    this.sun.position.set(c.x + 7, c.y + 24, -(c.z - 5));
    this.sun.target.position.set(c.x, c.y, -(c.z + 6));
    this.sky?.position.set(c.x, c.y, -c.z);
    if (this.sea) {
      this.sea.position.set(c.x, c.y - 26, -c.z);
      const map = (this.sea.material as THREE.MeshBasicMaterial).map as THREE.Texture;
      map.offset.set((c.x / 700) * 40 + this.t * 0.02, (c.z / 700) * 40);
    }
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
      m.makeScale(s, s, s).setPosition(p.x, p.y, p.z);
      this.puffs.setMatrixAt(i, m);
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
    this.camera.fov = w < h ? 68 : 56;
    this.camera.updateProjectionMatrix();
  }

  close() {
    this.clear();
    for (const r of this.robots) r.close();
    this.renderer.dispose();
  }
}

// ------------------------------------------------------------ shapes

const starShape = (r: number) => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const k = i % 2 ? r * 0.48 : r;
    if (i) s.lineTo(Math.cos(a) * k, Math.sin(a) * k);
    else s.moveTo(Math.cos(a) * k, Math.sin(a) * k);
  }
  s.closePath();
  return s;
};
/** The four dance pads: triangle and star for Zip, circle and square for Zap. */
function shapeOf(n: number, r: number): THREE.BufferGeometry {
  if (n === 0) return new THREE.CircleGeometry(r * 1.15, 3, Math.PI / 2);
  if (n === 1) return new THREE.ShapeGeometry(starShape(r * 1.15));
  if (n === 2) return new THREE.CircleGeometry(r, 24);
  return new THREE.PlaneGeometry(r * 1.7, r * 1.7);
}
function glyphPath(g: CanvasRenderingContext2D, n: number, r: number) {
  g.beginPath();
  if (n === 2) g.arc(0, 0, r, 0, 7);
  else if (n === 3) g.rect(-r * 0.88, -r * 0.88, r * 1.76, r * 1.76);
  else {
    const points = n === 0 ? 3 : 10;
    for (let i = 0; i < points; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / points;
      const k = (n === 1 && i % 2 ? 0.48 : 1) * r * 1.15;
      g.lineTo(Math.cos(a) * k, Math.sin(a) * k);
    }
    g.closePath();
  }
}

/** Only the parts every joined shape has. */
function strip(g: THREE.BufferGeometry): THREE.BufferGeometry {
  for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(name)) g.deleteAttribute(name);
  return g;
}

const ball = (r: number, x: number, y: number, z: number, c: string, d = 1) => solid(new THREE.IcosahedronGeometry(r, d).translate(x, y, z), c);
const cone = (r: number, h: number, y: number, c: string, n = 8) => solid(new THREE.ConeGeometry(r, h, n).translate(0, y, 0), c);
const tube = (a: number, b: number, h: number, x: number, y: number, z: number, c: string, n = 10) => solid(new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z), c);
const cube = (s: number, x: number, y: number, z: number, c: string) => solid(new THREE.BoxGeometry(s, s, s).rotateY(x).translate(x, y, z), c);
const cloud = (c: string) => () => [ball(2, 0, 0, 0, c), ball(1.5, 2.1, -0.3, 0.3, c), ball(1.6, -2, -0.2, 0, c), ball(1.1, 0.9, 0.9, -0.4, c)];
const isle = (top: string, rock: string, more: THREE.BufferGeometry[]) => [tube(3, 3.1, 0.8, 0, 0, 0, top, 9), tube(2.9, 0.7, 4, 0, -2.4, 0, rock, 7), ...more];

/** Things floating by, for each world: low ones, ones about level with the way, and ones up in the sky. */
const SCENERY: readonly (() => THREE.BufferGeometry[])[][] = [
  [
    () => isle('#74d04c', '#96603c', [tube(0.25, 0.32, 1.8, 0.4, 1.2, 0, '#8a5a34'), ball(1.4, 0.4, 2.9, 0, '#3fae4a'), ball(0.9, 1.2, 2.4, 0.4, '#58c25a')]),
    () => [cube(2.2, 0, 0, 0, '#ff6f61'), cube(1.7, 0.4, 1.95, 0.1, '#ffd23f'), cube(1.2, 0.1, 3.4, 0, '#4fb0ff')],
    cloud('#ffffff'),
  ],
  [
    () => isle('#fff6e2', '#8fb7e6', [tube(0.55, 0.8, 3.4, 0, 2, 0, '#ffffff'), tube(0.62, 0.68, 0.7, 0, 1.8, 0, '#e5342b'), tube(0.5, 0.5, 0.6, 0, 4, 0, '#ffe14d'), cone(0.75, 0.8, 4.7, '#e5342b')]),
    () => [ball(1.7, 0, 3, 0, '#ff8a1f', 2), tube(0.5, 0.35, 0.7, 0, 0.3, 0, '#a56a3a'), tube(0.03, 0.03, 1.2, 0.3, 1.1, 0, '#6b4a2c'), tube(0.03, 0.03, 1.2, -0.3, 1.1, 0, '#6b4a2c')],
    cloud('#ffffff'),
  ],
  [
    () => isle('#f4fbff', '#5a86bd', [cone(1.4, 1.8, 1.6, '#3f8f7a'), cone(1.1, 1.6, 2.6, '#4aa58d'), cone(0.7, 1.2, 3.5, '#f4fbff')]),
    () => [solid(new THREE.OctahedronGeometry(1.6).scale(0.7, 1.7, 0.7), '#9fe6ff'), solid(new THREE.OctahedronGeometry(0.9).scale(0.7, 1.6, 0.7).translate(1.2, -0.8, 0.3), '#c9f2ff')],
    cloud('#f3e9ff'),
  ],
  [
    () => [tube(1.1, 4.2, 5, 0, 0, 0, '#4a3b50', 9), tube(0.95, 1.05, 0.3, 0, 2.5, 0, '#ff8a2a', 9)],
    () => [tube(0.9, 1.1, 5, 0, 0, 0, '#6d5c6e'), tube(1.15, 1.15, 0.5, 0, 2.6, 0, '#8d7f96'), ball(0.8, 0.3, 3.6, 0, '#6b5a66'), ball(1, 1, 4.8, 0.2, '#7d6b78')],
    cloud('#7b4a58'),
  ],
  [
    () => isle('#dcd8ea', '#6b6690', [tube(1, 1.2, 0.35, 0.8, 0.45, 0.5, '#a9a4c4', 12), solid(new THREE.SphereGeometry(1.1, 12, 6, 0, 7, 0, Math.PI / 2).translate(-1, 0.4, -0.4), '#8fe8ff')]),
    () => [ball(1.2, 0, 0, 0, '#8a85a8', 0), ball(0.6, 1.5, 0.6, 0.4, '#a7a2c4', 0)],
    () => [ball(1.8, 0, 0, 0, '#ff9ad0', 2), solid(new THREE.TorusGeometry(2.8, 0.25, 6, 28).rotateX(1.2), '#ffe3a8')],
  ],
];
