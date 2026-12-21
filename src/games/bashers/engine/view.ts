/**
 * Draws a Fight in 3D: the painted sky far behind, the arena, the heroes, and the cartoon bangs. It only looks at the
 * fight; nothing here changes who wins. One picture is one draw() call from the page's own loop.
 */
import * as THREE from 'three';
import { SKIES } from '../art/skies';
import { buildExtras, buildPlatform } from './arenaModel';
import { buildHero, pose, type HeroModel } from './heroModel';
import type { Fight, FightEvent, ItemKind } from './sim';
import { ball, join, ring, toon, tube, box } from './shapes';

/** Each team's colour, for the marks over heads and the cards at the top (you are always the first). */
export const TEAM_COLOURS = ['#ffe14d', '#ff5a6e', '#59b7ff', '#7be06a', '#c78bff', '#ff9a3c', '#4fe0d0', '#ff8ad0'];

interface Puff { mesh: THREE.Mesh; vx: number; vy: number; vz: number; life: number; full: number; size: number; grow: number; spin: number }

const WORDS = ['POW!', 'BONK!', 'WHAM!', 'BOP!', 'BIFF!', 'OOF!'];
function wordPicture(text: string, colour: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d');
  if (g) {
    g.translate(128, 66);
    g.rotate(-0.1);
    g.font = '900 62px "Arial Black", Impact, system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 16;
    g.strokeStyle = '#241a33';
    g.strokeText(text, 0, 0, 236);
    g.fillStyle = colour;
    g.fillText(text, 0, 0, 236);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const ITEM_LOOK: Record<ItemKind, () => THREE.BufferGeometry> = {
  star: () => join([ball(0.38, '#ffd23f'), ring(0.45, 0.06, '#ffffff')]),
  heart: () => join([ball(0.22, '#ff4f7b', { at: [-0.14, 0.1, 0] }), ball(0.22, '#ff4f7b', { at: [0.14, 0.1, 0] }), ball(0.24, '#ff4f7b', { at: [0, -0.12, 0], size: [0.95, 1.2, 0.9] })]),
  bubble: () => join([ball(0.36, '#8ff0ff'), ball(0.1, '#ffffff', { at: [-0.13, 0.14, 0.27] })]),
  boots: () => join([tube(0.14, 0.14, 0.4, '#46c98a', { at: [-0.06, 0.08, 0] }), ball(0.18, '#46c98a', { at: [0.1, -0.12, 0], size: [1.4, 0.8, 1] }), box(0.5, 0.07, 0.3, '#ffffff', { at: [0.06, -0.26, 0] })]),
};

export class View {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  /** Set on a small touch screen (FightScreen). */
  raised = false;
  private readonly camera = new THREE.PerspectiveCamera(36, 1.6, 0.5, 200);
  private readonly heroes: HeroModel[] = [];
  private readonly shadows: THREE.Mesh[] = [];
  private readonly marks: THREE.Mesh[] = [];
  private readonly platforms: THREE.Mesh[] = [];
  private readonly extras: ReturnType<typeof buildExtras>;
  private readonly shots = new Map<object, THREE.Mesh>();
  private readonly items = new Map<object, THREE.Group>();
  private readonly zones = new Map<object, THREE.Mesh>();
  private puffs: Puff[] = [];
  private readonly free: THREE.Mesh[] = [];
  private words: { sprite: THREE.Sprite; life: number }[] = [];
  private readonly wordArt: THREE.CanvasTexture[];
  private rings: { mesh: THREE.Mesh; life: number; full: number; size: number }[] = [];
  private beams: { mesh: THREE.Mesh; life: number }[] = [];
  private readonly sky: THREE.Mesh;
  private readonly clouds: THREE.Mesh[] = [];
  private readonly puffGeo = new THREE.IcosahedronGeometry(1, 1);
  private readonly ringGeo = new THREE.TorusGeometry(1, 0.09, 6, 40);
  private readonly beamGeo = new THREE.CylinderGeometry(1, 1, 1, 8);
  private shake = 0;
  private t = 0;
  private eye = new THREE.Vector3(0, 4, 26);
  private low = 0;
  private pixel: number;
  private gone = false;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly fight: Fight, private readonly calm: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.pixel = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.pixel);
    const look = fight.arena.look;
    this.scene.add(new THREE.HemisphereLight('#ffffff', look.sky[1], 1.5));
    const sun = new THREE.DirectionalLight(look.light, 2.3);
    sun.position.set(-5, 11, 12);
    this.scene.add(sun);

    // The sky: a painted picture, or three colours until it has loaded.
    const plain = document.createElement('canvas');
    plain.width = 4;
    plain.height = 256;
    const g = plain.getContext('2d');
    if (g) {
      const fade = g.createLinearGradient(0, 0, 0, 256);
      look.sky.forEach((c, i) => fade.addColorStop(i / 2, c));
      g.fillStyle = fade;
      g.fillRect(0, 0, 4, 256);
    }
    const first = new THREE.CanvasTexture(plain);
    first.colorSpace = THREE.SRGBColorSpace;
    const paper = new THREE.MeshBasicMaterial({ map: first, depthWrite: false });
    this.sky = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), paper);
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);
    const url = SKIES[fight.arena.id];
    if (url) {
      new THREE.TextureLoader().load(url, (tex) => {
        if (this.gone) return tex.dispose();
        tex.colorSpace = THREE.SRGBColorSpace;
        paper.map = tex;
        paper.needsUpdate = true;
        first.dispose();
      }, undefined, () => undefined);
    }

    fight.platforms.forEach((p, i) => {
      const m = buildPlatform(fight.arena, p, i);
      this.platforms.push(m);
      this.scene.add(m);
    });
    this.extras = buildExtras(fight.arena);
    for (const e of this.extras) {
      e.mesh.position.set(e.x, e.y, 0);
      this.scene.add(e.mesh);
    }
    // Small clouds drifting by, below and behind.
    const cloudColour = fight.arena.id === 'space' || fight.arena.id === 'crystal' ? '#9a86d8' : fight.arena.id === 'volcano' ? '#c98a9a' : '#ffffff';
    for (let i = 0; i < 7; i++) {
      const geo = join([ball(1, cloudColour, { size: [1.5, 0.6, 0.8] }, 12), ball(0.8, cloudColour, { at: [1.1, 0.12, 0], size: [1.2, 0.65, 0.8] }, 12), ball(0.75, cloudColour, { at: [-1.1, 0.08, 0], size: [1.2, 0.55, 0.8] }, 12)]);
      const c = new THREE.Mesh(geo, toon({ transparent: true, opacity: 0.72 }));
      c.position.set(-24 + i * 8, -7.5 - (i % 3) * 1.3, -7 - (i % 4) * 2.5);
      c.scale.setScalar(1.3 + (i % 3) * 0.5);
      this.clouds.push(c);
      this.scene.add(c);
    }

    const dark = new THREE.MeshBasicMaterial({ color: '#1a1030', transparent: true, opacity: 0.3, depthWrite: false });
    const disc = new THREE.CircleGeometry(0.5, 20);
    disc.rotateX(-Math.PI / 2);
    const arrow = new THREE.ConeGeometry(0.2, 0.32, 4);
    arrow.rotateX(Math.PI);
    fight.fighters.forEach((f) => {
      const h = buildHero(f.hero.id, f.colour);
      h.root.scale.setScalar(f.baseSize);
      this.heroes.push(h);
      this.scene.add(h.root);
      const s = new THREE.Mesh(disc, dark);
      this.shadows.push(s);
      this.scene.add(s);
      const m = new THREE.Mesh(arrow, new THREE.MeshBasicMaterial({ color: TEAM_COLOURS[f.human === 1 ? 2 : f.team % 8] }));
      m.scale.setScalar(f.human >= 0 ? 1.5 : 0.85);
      this.marks.push(m);
      this.scene.add(m);
    });
    this.wordArt = WORDS.map((w, i) => wordPicture(w, ['#ffe14d', '#ff8a5a', '#7dfcff'][i % 3]));
    this.resize();
  }

  resize(): void {
    const w = this.canvas.clientWidth || 800;
    const h = this.canvas.clientHeight || 450;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private puff(x: number, y: number, colour: string, o: Partial<Puff> & { z?: number } = {}): void {
    if (this.puffs.length > 110) return;
    const mesh = this.free.pop() ?? new THREE.Mesh(this.puffGeo, new THREE.MeshBasicMaterial({ transparent: true }));
    (mesh.material as THREE.MeshBasicMaterial).color.set(colour);
    mesh.position.set(x, y, o.z ?? 0.4);
    const life = o.life ?? 0.5;
    this.puffs.push({ mesh, vx: o.vx ?? 0, vy: o.vy ?? 0, vz: o.vz ?? 0, life, full: life, size: o.size ?? 0.2, grow: o.grow ?? 0, spin: o.spin ?? 0 });
    this.scene.add(mesh);
  }

  private burst(x: number, y: number, n: number, colours: string[], speed: number, size: number, life = 0.45): void {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random();
      const v = speed * (0.5 + Math.random() * 0.7);
      this.puff(x, y, colours[i % colours.length], { vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: Math.random() * 2, size: size * (0.6 + Math.random() * 0.7), life: life * (0.7 + Math.random() * 0.6), z: 0.8 });
    }
  }

  private wave(x: number, y: number, colour: string, size: number, flat: boolean, life = 0.4): void {
    const mesh = new THREE.Mesh(this.ringGeo, new THREE.MeshBasicMaterial({ color: colour, transparent: true, depthWrite: false }));
    mesh.position.set(x, y, 0.8);
    if (flat) mesh.rotation.x = Math.PI / 2;
    this.rings.push({ mesh, life, full: life, size });
    this.scene.add(mesh);
  }

  private beam(x: number, y: number, x2: number, y2: number, colour: string, thick: number, life: number): void {
    const mesh = new THREE.Mesh(this.beamGeo, new THREE.MeshBasicMaterial({ color: colour, transparent: true }));
    const d = Math.hypot(x2 - x, y2 - y);
    mesh.scale.set(thick, d, thick);
    mesh.position.set((x + x2) / 2, (y + y2) / 2, 0.7);
    mesh.rotation.z = Math.atan2(y2 - y, x2 - x) - Math.PI / 2;
    this.beams.push({ mesh, life });
    this.scene.add(mesh);
  }

  /** The bangs for what just happened. */
  show(events: readonly FightEvent[]): void {
    for (const e of events) {
      switch (e.type) {
        case 'hit': {
          const big = e.power > 13;
          this.burst(e.x, e.y, big ? 12 : 6, ['#ffffff', '#ffe14d', '#ff9a3c'], big ? 11 : 6, big ? 0.24 : 0.15);
          if (big) {
            this.wave(e.x, e.y, '#ffffff', 2.2, false, 0.28);
            this.shake = Math.max(this.shake, Math.min(0.55, e.power * 0.018));
            const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.wordArt[Math.floor(Math.random() * WORDS.length)], transparent: true, depthTest: false }));
            sprite.position.set(e.x, e.y + 1.4, 2);
            this.words.push({ sprite, life: 0.6 });
            this.scene.add(sprite);
          }
          break;
        }
        case 'ko': {
          const c = TEAM_COLOURS[this.fight.fighters[e.who].team % 8];
          const a = Math.atan2(3 - e.y, -e.x);
          for (let i = 0; i < 26; i++) {
            const v = 6 + Math.random() * 20;
            const s = a + (Math.random() - 0.5) * 0.5;
            this.puff(e.x, e.y, i % 3 ? c : '#ffffff', { vx: Math.cos(s) * v, vy: Math.sin(s) * v, size: 0.3 + Math.random() * 0.4, life: 0.5 + Math.random() * 0.5, z: 1 });
          }
          this.wave(e.x, e.y, c, 5, false, 0.5);
          this.shake = 0.6;
          break;
        }
        case 'jump': for (let i = 0; i < 4; i++) this.puff(e.x + (i - 1.5) * 0.25, e.y + 0.05, '#ffffff', { vx: (i - 1.5) * 1.6, vy: 0.6, size: 0.17, life: 0.3 }); break;
        case 'land': for (let i = 0; i < 6; i++) this.puff(e.x + (i - 2.5) * 0.15, e.y + 0.08, '#fff6e0', { vx: (i - 2.5) * 1.8, vy: 0.9, size: 0.18, life: 0.35 }); break;
        case 'rescue': this.wave(e.x, e.y, '#7dfcff', 1.6, true); this.burst(e.x, e.y, 9, ['#ffffff', '#7dfcff'], 5, 0.22); break;
        case 'spring': this.wave(e.x, e.y + 0.3, '#ff4f6b', 1.4, true); break;
        case 'bump': this.burst(e.x, e.y, 10, ['#ff8af0', '#ffffff'], 8, 0.17); break;
        case 'block': this.wave(e.x, e.y, '#8ff0ff', 1.3, false, 0.22); break;
        case 'dizzy': this.burst(e.x, e.y, 8, ['#ffe14d'], 3.5, 0.15, 0.8); break;
        case 'crack': this.burst(e.x, e.y, 10, ['#d99a55', '#a5703f'], 4, 0.22, 0.7); break;
        case 'spawn': this.wave(e.x, e.y, '#ffffff', 1.6, false); break;
        case 'special': this.wave(e.x, e.y + 0.7, '#ffe14d', 1.5, false, 0.3); break;
        case 'super': this.wave(e.x, e.y, '#ffb400', 4, false, 0.6); this.burst(e.x, e.y, 22, ['#ffe14d', '#ffffff', '#ff9a3c'], 10, 0.26, 0.8); this.shake = 0.3; break;
        case 'shock': this.wave(e.x, e.y + 0.1, '#ffe27a', 3.9, true, 0.4); this.burst(e.x, e.y + 0.2, 14, ['#c9a37a', '#ffffff'], 7, 0.27); this.shake = 0.45; break;
        case 'bang': this.wave(e.x, e.y, '#ff9a3c', 2.4, false, 0.35); this.burst(e.x, e.y, 18, ['#ff5a2e', '#ffb02e', '#ffe14d'], 8, 0.36, 0.55); this.shake = 0.35; break;
        case 'freeze': this.burst(e.x, e.y + 0.8, 10, ['#dff8ff', '#8fdcff'], 5, 0.2); break;
        case 'zap': for (let i = 0, x = e.x, y = e.y; i < 5; i++) {
          const k = (i + 1) / 5;
          const nx = i === 4 ? e.x2 : e.x + (e.x2 - e.x) * k + (Math.random() - 0.5) * 0.9;
          const ny = i === 4 ? e.y2 : e.y + (e.y2 - e.y) * k + (Math.random() - 0.5) * 0.9;
          this.beam(x, y, nx, ny, '#9ff4ff', 0.075, 0.22);
          x = nx; y = ny;
        } break;
        case 'bolt': this.beam(e.x - 0.4, 15, e.x + 0.4, 7, '#fff7c0', 0.22, 0.28); this.beam(e.x + 0.4, 7, e.x, 0, '#fff7c0', 0.28, 0.28); this.wave(e.x, 0.1, '#ffe14d', 1.8, true); this.shake = 0.3; break;
        case 'geyser': for (let i = 0; i < 16; i++) this.puff(e.x + (Math.random() - 0.5), 0.2, i % 2 ? '#ff8a2b' : '#ffd06b', { vx: (Math.random() - 0.5) * 2, vy: 8 + Math.random() * 9, size: 0.34, life: 0.6 }); break;
        case 'item': this.burst(e.x, e.y, 10, ['#ffffff', '#ffe14d', '#8bffb0'], 5, 0.16, 0.6); break;
        case 'wind': for (let i = 0; i < 18; i++) this.puff(-e.dir * (14 - i * 0.7), Math.random() * 8 - 1, '#dfe6ff', { vx: e.dir * (16 + Math.random() * 8), size: 0.09, life: 1.5 }); break;
        default: break;
      }
    }
  }

  draw(dt: number): void {
    const g = this.fight;
    this.t += dt;
    g.platforms.forEach((p, i) => {
      const m = this.platforms[i];
      m.position.set(p.px + (p.crack >= 0 && !p.gone ? Math.sin(this.t * 60) * 0.05 : 0), p.py, 0);
      m.visible = !p.gone;
    });
    for (const e of this.extras) if (e.kind === 'bumper') e.mesh.scale.setScalar(1 + Math.sin(this.t * 4 + e.x) * 0.05);
    g.fighters.forEach((f, i) => {
      pose(this.heroes[i], f, g, this.t, dt);
      const shown = f.away <= 0 && !f.out;
      const under = shown ? g.platforms.filter((p) => !p.gone && Math.abs(f.x - p.px) < p.w / 2 + 0.2 && p.py <= f.y + 0.15).sort((a, b) => b.py - a.py)[0] : undefined;
      const s = this.shadows[i];
      s.visible = !!under;
      if (under) {
        s.position.set(f.x, under.py + 0.03, 0);
        s.scale.setScalar(Math.max(0.35, 1.15 - (f.y - under.py) * 0.12) * g.size(f));
      }
      const m = this.marks[i];
      m.visible = shown;
      m.position.set(f.x, f.y + 2.05 * g.size(f) + (f.human >= 0 ? 0.15 + Math.sin(this.t * 5) * 0.08 : 0), 0);
      m.rotation.y = this.t * 2;
      // Trails behind anyone flying fast.
      if (shown && (f.stun > 0.1 || f.special >= 0) && Math.hypot(f.vx, f.vy) > 11 && Math.random() < 0.65) this.puff(f.x, f.y + 0.7, f.special >= 0 ? '#ffe9a0' : '#ffffff', { size: 0.34, grow: -0.3, life: 0.4, z: -0.4 });
      if (shown && f.superFor > 0 && Math.random() < 0.3) this.puff(f.x + (Math.random() - 0.5), f.y + Math.random(), '#ffe14d', { vy: 2.5, size: 0.11, life: 0.6 });
    });
    this.drawShots();
    this.drawItems();
    this.drawZones();
    this.fade(dt);
    this.aim(dt);
    for (const c of this.clouds) {
      c.position.x += dt * 0.35;
      if (c.position.x > 30) c.position.x = -30;
    }
    this.renderer.render(this.scene, this.camera);
    // A slow device: draw fewer pixels rather than fewer pictures.
    if (dt > 0.03) this.low++;
    else this.low = Math.max(0, this.low - 0.5);
    if (this.low > 45 && this.pixel > 0.8) {
      this.low = 0;
      this.pixel = Math.max(0.75, this.pixel * 0.75);
      this.renderer.setPixelRatio(this.pixel);
      this.resize();
    }
  }

  private drawShots(): void {
    for (const s of this.fight.shots) {
      let m = this.shots.get(s);
      if (!m) {
        m = new THREE.Mesh(this.puffGeo, new THREE.MeshBasicMaterial({ color: s.kind === 'snow' ? '#f4fcff' : s.kind === 'fire' ? '#ff7a2e' : '#e6fff4', transparent: s.kind === 'gust', opacity: s.kind === 'gust' ? 0.3 : 1 }));
        this.shots.set(s, m);
        this.scene.add(m);
      }
      m.position.set(s.x, s.y, 0.2);
      m.rotation.z += 0.3;
      m.scale.setScalar(s.kind === 'gust' ? s.r : 0.36);
      if (Math.random() < 0.6) this.puff(s.x, s.y + (s.kind === 'gust' ? (Math.random() - 0.5) * 2.2 : 0), s.kind === 'snow' ? '#cfefff' : s.kind === 'fire' ? '#ffd23f' : '#ffffff', { size: 0.17, life: 0.35, vx: s.vx * 0.35 });
    }
    for (const [s, m] of this.shots) if (!this.fight.shots.includes(s as never)) this.drop(this.shots, s, m);
  }

  private drawItems(): void {
    for (const it of this.fight.items) {
      let m = this.items.get(it);
      if (!m) {
        m = new THREE.Group();
        const chute = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2.3), new THREE.MeshToonMaterial({ color: '#ff8ad0', side: THREE.DoubleSide }));
        chute.position.y = 0.75;
        m.add(new THREE.Mesh(ITEM_LOOK[it.kind](), toon({ emissive: new THREE.Color('#333333') })), chute);
        this.items.set(it, m);
        this.scene.add(m);
      }
      m.position.set(it.x, it.y + 0.05 + (it.landed ? Math.sin(this.t * 4) * 0.08 : 0), 0.2);
      m.children[0].rotation.y = this.t * 2;
      m.children[1].visible = !it.landed;
      m.visible = it.life > 3 || Math.floor(this.t * 8) % 2 === 0;
    }
    for (const [it, m] of this.items) {
      if (this.fight.items.includes(it as never)) continue;
      m.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
      this.scene.remove(m);
      this.items.delete(it);
    }
  }

  private drawZones(): void {
    for (const z of this.fight.zones) {
      let m = this.zones.get(z);
      if (!m) {
        m = new THREE.Mesh(this.ringGeo, new THREE.MeshBasicMaterial({ color: z.kind === 'bolt' ? '#ffe14d' : '#ff6a2e', transparent: true, opacity: 0.9 }));
        m.rotation.x = Math.PI / 2;
        this.zones.set(z, m);
        this.scene.add(m);
      }
      m.position.set(z.x, 0.1, 0);
      m.scale.setScalar(1.1 + Math.sin(this.t * 16) * 0.12);
      if (z.warn > 0 && Math.random() < 0.4) this.puff(z.x + (Math.random() - 0.5) * 1.4, 0.15, z.kind === 'bolt' ? '#fff7c0' : '#c9b0b0', { vy: 2.4, size: 0.2, life: 0.6 });
    }
    for (const [z, m] of this.zones) if (!this.fight.zones.includes(z as never)) this.drop(this.zones, z, m);
  }

  /** Takes a mesh that shares its shape with others off the scene. */
  private drop(map: Map<object, THREE.Mesh>, key: object, m: THREE.Mesh): void {
    this.scene.remove(m);
    (m.material as THREE.Material).dispose();
    map.delete(key);
  }

  private fade(dt: number): void {
    this.puffs = this.puffs.filter((p) => {
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.free.push(p.mesh);
        return false;
      }
      const k = p.life / p.full;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.vx *= 1 - 2.5 * dt;
      p.vy *= 1 - 2.5 * dt;
      p.mesh.scale.setScalar(Math.max(0.01, p.size * (0.3 + 0.7 * k) * (1 + p.grow * (1 - k))));
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = Math.min(1, k * 1.7);
      return true;
    });
    this.rings = this.rings.filter((r) => {
      r.life -= dt;
      const m = r.mesh.material as THREE.MeshBasicMaterial;
      if (r.life <= 0) {
        this.scene.remove(r.mesh);
        m.dispose();
        return false;
      }
      const k = 1 - r.life / r.full;
      r.mesh.scale.setScalar(0.2 + r.size * Math.sqrt(k));
      m.opacity = 1 - k;
      return true;
    });
    this.beams = this.beams.filter((b) => {
      b.life -= dt;
      if (b.life > 0) {
        b.mesh.visible = Math.random() > 0.15;
        return true;
      }
      this.scene.remove(b.mesh);
      (b.mesh.material as THREE.Material).dispose();
      return false;
    });
    this.words = this.words.filter((w) => {
      w.life -= dt;
      if (w.life <= 0) {
        this.scene.remove(w.sprite);
        w.sprite.material.dispose();
        return false;
      }
      const k = 1 - w.life / 0.6;
      const s = Math.min(1, k * 7) * (k < 0.25 ? 1.25 - k : 1);
      w.sprite.scale.set(3 * s, 1.5 * s, 1);
      w.sprite.position.y += dt * 1.1;
      w.sprite.material.opacity = Math.min(1, w.life * 5);
      return true;
    });
  }

  /** Follows everyone still in, leaning towards the player. */
  private aim(dt: number): void {
    const g = this.fight;
    let x1 = -6;
    let x2 = 6;
    // On a phone the touch buttons cover the bottom of the screen: keep the island above them.
    let y1 = this.raised ? -3.4 : -1.6;
    let y2 = 5.2;
    const lim = g.edge + 3.5;
    for (const f of g.fighters) {
      if (f.out || f.away > 0) continue;
      const m = f.human >= 0 ? 2.2 : 1.3;
      x1 = Math.min(x1, Math.max(-lim, f.x) - m);
      x2 = Math.max(x2, Math.min(lim, f.x) + m);
      y1 = Math.min(y1, Math.max(-4.5, f.y) - 0.8);
      y2 = Math.max(y2, Math.min(9.5, f.y) + 2.6);
    }
    const half = Math.tan((this.camera.fov * Math.PI) / 360);
    const dist = Math.max((y2 - y1) / 2 / half, (x2 - x1) / 2 / (half * this.camera.aspect)) * 1.08 + 1;
    // The arena sits a little low on the screen: the cards are at the top.
    this.eye.set(
      THREE.MathUtils.damp(this.eye.x, (x1 + x2) / 2, 3.2, dt),
      THREE.MathUtils.damp(this.eye.y, (y1 + y2) / 2 + 0.7, 3.2, dt),
      THREE.MathUtils.damp(this.eye.z, dist, 2.6, dt),
    );
    this.shake = Math.max(0, this.shake - dt * 1.6);
    const s = this.calm ? 0 : this.shake;
    this.camera.position.set(this.eye.x + (Math.random() - 0.5) * s, this.eye.y + 1.4 + (Math.random() - 0.5) * s, this.eye.z);
    this.camera.lookAt(this.eye.x, this.eye.y, 0);
    // The painting always covers the whole view, sliding a little as the camera moves.
    const far = 46;
    const d = this.eye.z + far;
    const h = 2 * half * d * 1.24;
    const w = Math.max(h * (16 / 9), 2 * half * d * this.camera.aspect * 1.2);
    this.sky.position.set(this.eye.x * 0.86, this.eye.y * 0.92 - 1.5, -far);
    this.sky.scale.set(w, Math.max(h, w * (9 / 16)), 1);
  }

  dispose(): void {
    this.gone = true;
    for (const h of this.heroes) h.dispose();
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Sprite) {
        o.geometry.dispose();
        const mat = o.material as THREE.MeshBasicMaterial;
        mat.map?.dispose();
        mat.dispose();
      }
    });
    for (const w of this.wordArt) w.dispose();
    this.puffGeo.dispose();
    this.ringGeo.dispose();
    this.beamGeo.dispose();
    this.renderer.dispose();
    // Hand the graphics back at once: iPads allow only a few 3D screens.
    this.renderer.forceContextLoss();
  }
}
