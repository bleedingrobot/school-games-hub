/**
 * Draws a jump (jump.ts) and passes the pupil's hands to it. One press does the ramp: hold to crouch, let go at the edge. In the
 * air a mouse sets the tilt by its height, a finger drags it from wherever it touches, and the arrow keys push it. The
 * picture looks after itself: if the device is slow, sharpness goes first, then the falling snow.
 */
import * as THREE from 'three';
import { readGhost, type Point } from './ghost';
import { Jump, TILT_MAX, TILT_MIN, ZONE_HALF, builtHill, type JumpResult } from './jump';
import type { SimState } from './phys/types';
import { Skier, type Mood } from './skier';
import type { Ski } from './skis';
import type { Sound } from './sound';
import type { Hill } from './tour';
import { World, bigness, free } from './world';

const { clamp, lerp } = THREE.MathUtils;

/** A pool of little square-ish puffs: snow, sparkles, confetti. */
class Puffs {
  readonly points: THREE.Points;
  private readonly pos: Float32Array;
  private readonly col: Float32Array;
  private readonly v: Float32Array;
  private readonly life: Float32Array;
  private next = 0;
  constructor(private readonly n: number, size: number, private readonly fall: number, glow = false) {
    this.pos = new Float32Array(n * 3).fill(-1e6);
    this.col = new Float32Array(n * 3).fill(1);
    this.v = new Float32Array(n * 3);
    this.life = new Float32Array(n);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.points = new THREE.Points(geo, new THREE.PointsMaterial({ size, vertexColors: true, map: dot(), transparent: true, depthWrite: false, fog: false, blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending }));
    this.points.frustumCulled = false;
  }
  add(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, c: THREE.Color): void {
    const i = this.next;
    this.next = (i + 1) % this.n;
    this.pos.set([x, y, z], i * 3);
    this.v.set([vx, vy, vz], i * 3);
    this.col.set([c.r, c.g, c.b], i * 3);
    this.life[i] = life;
  }
  clear(): void { this.life.fill(0); this.pos.fill(-1e6); this.points.geometry.attributes.position.needsUpdate = true; }
  step(dt: number): void {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      if (this.life[i] <= 0) { this.pos[i * 3 + 1] = -1e6; continue; }
      this.v[i * 3 + 1] -= this.fall * dt;
      for (let k = 0; k < 3; k++) this.pos[i * 3 + k] += this.v[i * 3 + k] * dt;
    }
    this.points.geometry.attributes.position.needsUpdate = this.points.geometry.attributes.color.needsUpdate = true;
  }
}
function dot(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 32;
  const c = cv.getContext('2d')!, g = c.createRadialGradient(16, 16, 2, 16, 16, 15);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.55, '#ffffffcc');
  g.addColorStop(1, '#ffffff00');
  c.fillStyle = g;
  c.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(cv);
}

type Frame = Pick<SimState, 'phase' | 'x' | 'y' | 'vx' | 'vy' | 'speed' | 'chordRad' | 'vOpen' | 'wobble' | 'charge' | 'crashed' | 'trackS'> & { t: number; landing: number; crouch: boolean };

export interface StageEvents {
  /** The skier left the edge: how well timed. */
  edge(late: number | null, good: boolean): void;
  landed(r: JumpResult): void;
  /** The skier has slowed down (or a couple of seconds have passed since landing): time for the card. */
  over(r: JumpResult): void;
  frame(jump: Jump): void;
}

const WHITE = new THREE.Color(0xffffff), GOLD = new THREE.Color(0xffd23f), PALE = new THREE.Color(0xbfe4ff);

export class Stage {
  paused = false;
  /** The level the picture has dropped to: 0 everything, 1 softer, 2 softest and no falling snow. */
  level = 0;
  jump: Jump | null = null;
  /** At the top, waiting for the first press. */
  waiting = false;
  world: World | null = null;
  readonly renderer: THREE.WebGLRenderer;
  readonly camera = new THREE.PerspectiveCamera(55, 1, 0.3, 3000);
  private readonly scene = new THREE.Scene();
  private readonly skier = new Skier();
  private readonly ghostSkier = new Skier(true);
  private readonly shade: THREE.Mesh;
  private readonly spray = new Puffs(260, 0.55, 9);
  private readonly spark = new Puffs(700, 0.24, 0.3, true);
  private readonly party = new Puffs(260, 0.7, 6);
  private readonly flakes: THREE.Points;
  private readonly streaks: THREE.LineSegments;
  private hill: Hill | null = null;
  private demo = true;
  private orbit = 0;
  private mood: Mood = null;
  private landing = 0;
  private overIn = -1;
  private keys = { up: false, down: false };
  private ghost: ((t: number) => { x: number; y: number } | null) | null = null;
  private airS = 0;
  private film: Frame[] = [];
  private path: Point[] = [];
  private showing: { t: number; done: () => void } | null = null;
  private readonly at = new THREE.Vector3();
  private readonly look = new THREE.Vector3();
  private snap = true;
  private last = performance.now();
  private slow = { time: 0, frames: 0 };
  private jolt = 0;

  constructor(holder: HTMLElement, private readonly sound: Sound, private readonly on: StageEvents) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.NoToneMapping;
    holder.appendChild(this.renderer.domElement);
    this.shade = new THREE.Mesh(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x16305a, transparent: true, opacity: 0.4, depthWrite: false }));
    this.shade.renderOrder = 1;
    const n = 420, pos = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) pos[i] = Math.random() * 60 - 30;
    const flakes = new THREE.BufferGeometry();
    flakes.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.flakes = new THREE.Points(flakes, new THREE.PointsMaterial({ size: 0.2, color: 0xffffff, map: dot(), transparent: true, opacity: 0.9, depthWrite: false, fog: false }));
    this.flakes.frustumCulled = false;
    const lines = new THREE.BufferGeometry();
    lines.setAttribute('position', new THREE.BufferAttribute(new Float32Array(46 * 6), 3));
    this.streaks = new THREE.LineSegments(lines, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, fog: false, depthWrite: false }));
    this.streaks.frustumCulled = false;
    this.ghostSkier.group.visible = false;
    this.scene.add(this.skier.group, this.ghostSkier.group, this.shade, this.spray.points, this.spark.points, this.party.points, this.flakes, this.streaks);
    this.listen();
    this.resize();
    this.renderer.setAnimationLoop((t) => this.tick(t));
  }

  dress(ski: Ski): void { this.skier.dress(ski); this.ghostSkier.dress(ski); }

  /** Builds the place round a hill (only when it changes). `demo`: a slow look round it, for the menus. */
  show(hill: Hill, best: number, demo: boolean): void {
    if (!this.world || !this.hill || this.hill.line !== hill.line || this.hill.place !== hill.place || this.hill.goal[1] !== hill.goal[1]) {
      this.world?.dispose();
      this.world = new World(builtHill(hill.line), hill, this.scene);
      this.renderer.renderLists.dispose();
    }
    this.hill = hill;
    this.world.showBest(best);
    this.camera.far = 1800 + hill.line * 2.4;
    this.camera.near = Math.max(0.3, bigness(hill.line) * 0.35);
    this.camera.updateProjectionMatrix();
    this.demo = demo;
    this.snap = true;
    this.showing = null;
    this.mood = null;
    if (demo) this.stand();
  }

  private stand(): void {
    this.jump = null;
    this.ghostSkier.group.visible = false;
    for (const p of [this.spray, this.spark, this.party]) p.clear();
  }

  /** Puts a jump at the top of the ramp; it sets off at the first press. */
  ready(jump: Jump, ghost: string): void {
    this.stand();
    this.jump = jump;
    this.waiting = true;
    this.demo = false;
    this.snap = true;
    this.mood = null;
    this.landing = 0;
    this.overIn = -1;
    this.airS = 0;
    this.film = [];
    this.path = [];
    this.showing = null;
    this.ghost = readGhost(ghost);
    this.skier.reset();
    this.ghostSkier.reset();
  }

  /** The path of the jump just made (for the ghost). */
  get flown(): readonly Point[] { return this.path; }
  setMood(m: Mood): void { this.mood = m; if (m === 'cheer') { this.world?.cheer(4); this.confetti(); } }
  get canReplay(): boolean { return this.film.length > 30; }
  replay(done: () => void): void { this.showing = { t: 0, done }; this.snap = true; this.mood = null; this.skier.reset(); }
  stopReplay(): void { const d = this.showing?.done; this.showing = null; this.snap = true; d?.(); }

  // ---------------------------------------------------------------- hands

  /** The big button, the space bar, or a press anywhere: crouch, or land. */
  press(): void {
    const j = this.jump;
    if (!j || this.paused || this.showing) return;
    if (this.waiting) this.waiting = false;
    if (j.state.phase === 'inrun') { j.hold(true); return; }
    this.land();
  }
  land(): void {
    const j = this.jump;
    if (!j || this.paused || j.state.phase !== 'flight' || !j.sim.canLand) return;
    const t = j.toGround();
    if (t === null || t > 0.92) return; // Far too high still: the tap is ignored, not wasted.
    j.land();
    this.landing = 1;
  }
  /** The skier can land now, and whether the pupil has asked to. */
  get canLand(): boolean { return this.jump?.sim.canLand ?? false; }
  get landed(): boolean { return this.landing > 0; }
  get moody(): boolean { return this.mood !== null; }
  release(): void { if (this.jump?.holding) this.jump.hold(false); }

  private listen(): void {
    const el = this.renderer.domElement;
    let finger: { id: number; y: number } | null = null;
    const mouse = (e: PointerEvent) => { if (this.jump) this.jump.aim = clamp(27 + (0.5 - e.clientY / innerHeight) * 62, TILT_MIN, TILT_MAX); };
    el.addEventListener('pointerdown', (e) => {
      this.sound.unlock();
      if (e.pointerType === 'mouse') { if (e.button === 0) this.press(); mouse(e); return; }
      const inrun = this.jump?.state.phase === 'inrun';
      if (!finger) { finger = { id: e.pointerId, y: e.clientY }; el.setPointerCapture?.(e.pointerId); }
      if (inrun) this.press(); // In the air a finger on the picture tilts; the button lands.
    });
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') return mouse(e);
      if (!finger || finger.id !== e.pointerId || !this.jump) return;
      if (this.jump.state.phase === 'flight') this.jump.aim = clamp(this.jump.aim - ((e.clientY - finger.y) / Math.min(innerHeight, 700)) * 85, TILT_MIN, TILT_MAX);
      finger.y = e.clientY;
    });
    const up = (e: PointerEvent) => {
      if (finger?.id === e.pointerId) finger = null;
      if (e.type === 'pointercancel' && this.jump?.state.phase === 'inrun' && this.jump.state.trackS < this.jump.edgeS - 14) return;
      this.release();
    };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('keydown', (e) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.keys.up = true;
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') this.keys.down = true;
      else if (e.code === 'Space' && !e.repeat && !(e.target instanceof HTMLButtonElement)) { this.sound.unlock(); this.press(); } else if (e.code !== 'Space') return;
      if (this.jump && !(e.target instanceof HTMLButtonElement && e.code === 'Space')) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.keys.up = false;
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') this.keys.down = false;
      else if (e.code === 'Space') this.release();
    });
    window.addEventListener('blur', () => { this.keys.up = this.keys.down = false; });
    window.addEventListener('resize', () => this.resize());
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  resize(): void {
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, [2, 1.25, 0.85][this.level]));
    this.renderer.setSize(innerWidth, innerHeight);
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
  }

  // ---------------------------------------------------------------- every frame

  private tick(now: number): void {
    const raw = (now - this.last) / 1000;
    this.last = now;
    if (!document.hidden && raw < 0.5) {
      this.slow.time += raw;
      if (++this.slow.frames >= 90) {
        if (this.slow.time / 90 > 1 / 32 && this.level < 2) { this.level++; this.resize(); }
        this.slow = { time: 0, frames: 0 };
      }
    }
    if (!this.paused) this.advance(Math.min(raw, 0.05));
    this.renderer.render(this.scene, this.camera);
  }

  /** Moves everything on by dt (the test hook calls this too). */
  advance(dt: number): void {
    if (!this.world) return;
    if (this.demo) this.lookRound(dt);
    else if (this.showing) this.playBack(dt);
    else if (this.jump) this.fly(this.jump, dt);
    for (const p of [this.spray, this.spark, this.party]) p.step(dt);
    this.weather(dt);
    this.world.update(dt, this.camera);
  }

  private fly(j: Jump, dt: number): void {
    if (this.keys.up !== this.keys.down) j.aim = clamp(j.aim + (this.keys.up ? 1 : -1) * 46 * dt, TILT_MIN, TILT_MAX);
    const before = j.state.phase;
    if (!this.waiting) {
      for (const e of j.step(dt)) {
        if (e.kind === 'takeoff') {
          const late = e.quality > 0 && e.timingErrorS < 0.28 ? e.timingErrorS : null;
          this.on.edge(late, late !== null && Math.abs(late) <= 0.09);
        } else if (e.kind === 'landing' && j.result) {
          this.touchDown(j, j.result);
        }
      }
      if (before === 'inrun' && j.state.phase === 'flight') { this.airS = 0; j.aim = clamp(j.zone, TILT_MIN, TILT_MAX); }
    }
    const s = j.state;
    if (s.phase === 'flight') {
      this.airS += dt;
      this.path.push({ t: this.airS, x: s.x, y: s.y });
      this.trail(j);
    }
    this.film.push({ phase: s.phase, x: s.x, y: s.y, vx: s.vx, vy: s.vy, speed: s.speed, chordRad: s.chordRad, vOpen: s.vOpen, wobble: s.wobble, charge: s.charge, crashed: s.crashed, trackS: s.trackS, t: j.playedS, landing: this.landing, crouch: j.holding });
    if (this.film.length > 60 * 80) this.film.shift();
    this.pose(s, dt, j.holding, this.landing);
    this.onSnow(s, dt);
    const fast = clamp(s.speed / 34, 0, 1);
    this.sound.rush(this.waiting ? 0 : fast, s.phase === 'flight' ? 0 : 1);
    this.follow(s, dt, j.hill.line);
    this.ghostly(s, dt);
    this.on.frame(j);
    if (this.overIn > 0) { this.overIn -= dt; if (this.overIn <= 0 && j.result) this.on.over(j.result); }
  }

  private touchDown(j: Jump, r: JumpResult): void {
    this.overIn = r.outcome === 'fall' ? 2.2 : 1.7;
    this.path.push({ t: this.airS, x: j.state.x, y: j.state.y });
    this.jolt = r.outcome === 'fall' ? 1 : 0.45;
    const big = this.world!.big, s = j.state;
    for (let i = 0; i < (r.outcome === 'fall' ? 120 : 60); i++) {
      const a = Math.random() * 6.28, v = (2 + Math.random() * 7) * Math.sqrt(big);
      this.spray.add(s.x, s.y + 0.2, 0, s.vx * 0.25 + Math.cos(a) * v, 2 + Math.random() * 5 * Math.sqrt(big), Math.sin(a) * v, 0.6 + Math.random() * 0.7, WHITE);
    }
    this.on.landed(r);
  }

  private pose(s: Frame | SimState, dt: number, crouch: boolean, landing: number): void {
    const slope = this.slopeAt(s.trackS);
    this.skier.update(s, slope, dt, { crouch, landing, mood: this.mood, landed: s.phase === 'outrun' });
    const g = this.world!.built.poly;
    const x = clamp(s.x, 0.01, g.xs[g.pointCount - 1] - 0.01), under = g.atX(x), high = Math.max(0, s.y - under.y);
    this.shade.position.set(x, under.y + 0.09, 0);
    this.shade.rotation.z = under.angleRad;
    const size = 0.8 + high * 0.05;
    this.shade.scale.set(size * 1.25, 1, size * 0.8);
    (this.shade.material as THREE.MeshBasicMaterial).opacity = 0.42 / (1 + high * 0.035);
  }
  private slopeAt(trackS: number): number {
    const poly = this.world!.built.poly;
    return poly.atS(clamp(trackS, 0, poly.marks.endS - 0.01)).angleRad;
  }

  private onSnow(s: SimState, dt: number): void {
    if (s.phase === 'flight' || s.speed < 4 || this.waiting) return;
    const n = Math.min(4, Math.ceil(s.speed * dt * 3)), wide = s.crashed ? 5 : 1.4;
    for (let i = 0; i < n; i++) this.spray.add(s.x - 0.8, s.y + 0.1, (Math.random() - 0.5) * 0.7, s.speed * 0.25, 0.8 + Math.random() * 2.4, (Math.random() - 0.5) * wide * 3, 0.35 + Math.random() * 0.4, WHITE);
  }

  /** Two ribbons off the skis: gold while they are in the steady zone. */
  private trail(j: Jump): void {
    const s = j.state, steady = Math.abs(j.tilt - j.zone) <= ZONE_HALF, c = steady ? GOLD : PALE;
    const n = 4, w = j.hill.warp / 60 / n;
    for (let i = 0; i < n; i++) for (const side of [-1, 1]) this.spark.add(s.x - 1.1 - s.vx * w * i, s.y + 0.1 - s.vy * w * i, side * 0.75, 0, 0, side * 0.4, steady ? 0.7 : 0.25, c);
  }

  private confetti(): void {
    const s = this.jump?.state;
    if (!s) return;
    const c = new THREE.Color();
    for (let i = 0; i < 220; i++) this.party.add(s.x + 4 + (Math.random() - 0.5) * 18, s.y + 5 + Math.random() * 7, (Math.random() - 0.5) * 18, s.speed * 0.6, 1 + Math.random() * 3, (Math.random() - 0.5) * 3, 2 + Math.random() * 1.6, c.setHSL(Math.random(), 0.95, 0.6));
  }

  private ghostly(s: SimState, dt: number): void {
    const at = this.ghost && s.phase !== 'inrun' ? this.ghost(this.airS) : null;
    this.ghostSkier.group.visible = !!at;
    if (!at || !this.jump) return;
    this.ghostSkier.update({ ...s, phase: 'flight', x: at.x, y: at.y, wobble: 0, vOpen: 1, crashed: false, chordRad: Math.max(s.chordRad, -0.3) }, 0, dt);
    this.ghostSkier.group.position.z = -2.2;
  }

  // ---------------------------------------------------------------- cameras

  private aimCamera(px: number, py: number, pz: number, lx: number, ly: number, lz: number, fov: number, k: number, dt: number): void {
    const e = this.snap ? 1 : 1 - Math.exp(-k * dt);
    this.at.lerp(_v.set(px, py, pz), e);
    this.look.lerp(_v.set(lx, ly, lz), e);
    this.snap = false;
    this.jolt = Math.max(0, this.jolt - dt * 2.2);
    const shake = this.jolt * this.jolt * 0.5;
    this.camera.position.set(this.at.x, this.at.y + (Math.random() - 0.5) * shake, this.at.z + (Math.random() - 0.5) * shake);
    // Never inside the snow.
    this.camera.position.y = Math.max(this.camera.position.y, this.world!.groundAt(this.at.x, this.at.z) + 0.9);
    this.camera.lookAt(this.look);
    const tall = innerHeight > innerWidth ? 12 : 0;
    if (Math.abs(this.camera.fov - fov - tall) > 0.05) { this.camera.fov = lerp(this.camera.fov, fov + tall, e); this.camera.updateProjectionMatrix(); }
  }

  private follow(s: SimState, dt: number, line: number): void {
    const b = 1 + (bigness(line) - 1) * 0.12, v = Math.max(1, Math.hypot(s.vx, s.vy));
    // Moves with the skier exactly; only the way it looks is eased, so fast hills don't leave it behind.
    if (this.world?.hut) this.world.hut.visible = !(s.phase === 'inrun' || this.waiting);
    if (s.phase === 'inrun' || this.waiting) {
      const slope = this.slopeAt(s.trackS), dx = Math.cos(slope), dy = Math.sin(slope);
      this.carry(s);
      this.aimCamera(s.x - dx * 6.4, s.y - dy * 6.4 + 2.5, 1.9, s.x + dx * 9, s.y + dy * 9 + 0.3, 0, 58, 6, dt);
    } else if (s.phase === 'flight') {
      const dx = s.vx / v, dy = clamp(s.vy / v, -0.62, 0.1);
      this.carry(s);
      this.aimCamera(s.x - dx * 8 * b, s.y - dy * 5 * b + 3.1 * b, 3.1 * b, s.x + dx * 9 * b, s.y + dy * 9 * b - 0.6 * b, 0, 60 + clamp((s.speed - 18) * 0.5, 0, 10), 3.2, dt);
    } else {
      this.carry(s);
      const front = this.overIn > 0 && this.overIn < 1 ? 1 : 0.2;
      this.aimCamera(s.x + lerp(-4, 5.5, front), s.y + 2.4, 6.4, s.x + 0.8, s.y + 1, 0, 50, 4, dt);
    }
  }
  private readonly was = new THREE.Vector3();
  /** Shifts the eased camera by however far the skier just moved. */
  private carry(s: { x: number; y: number }): void {
    if (!this.snap) { _v.set(s.x - this.was.x, s.y - this.was.y, 0); this.at.add(_v); this.look.add(_v); }
    this.was.set(s.x, s.y, 0);
  }

  /** A slow look round the hill, behind the menus. */
  private lookRound(dt: number): void {
    const { built, big } = this.world!, line = built.def.kM;
    this.orbit += dt;
    const p = built.poly.atS(built.poly.marks.tableEdgeS + line * 0.45), a = Math.sin(this.orbit * 0.09) * 0.55;
    const r = 34 * big + line * 0.42;
    this.skier.group.visible = this.shade.visible = false;
    (this.streaks.material as THREE.LineBasicMaterial).opacity = 0;
    this.sound.rush(0, 0);
    const x = p.x + Math.cos(a) * r * 0.75, z = Math.cos(a * 0.7 + 0.35) * r * 0.8;
    this.aimCamera(x, p.y + r * 0.36, z, p.x - line * 0.12, p.y + r * 0.06, 0, 50, 2, dt);
  }

  private playBack(dt: number): void {
    const show = this.showing!, film = this.film, end = film[film.length - 1].t;
    const landed = film.find((f) => f.phase === 'outrun')?.t ?? end, off = film.find((f) => f.phase === 'flight')?.t ?? 0;
    if (show.t === 0) show.t = Math.max(0.01, off - 1.1);
    const near = Math.abs(show.t - landed) < 0.45 || Math.abs(show.t - off) < 0.35;
    show.t += dt * (near ? 0.35 : 1);
    let i = film.findIndex((f) => f.t >= show.t);
    if (i < 1) i = film.length - 1;
    const f = film[i];
    this.pose(f, dt, f.crouch, f.landing);
    this.ghostSkier.group.visible = false;
    const b = 1 + (this.world!.big - 1) * 0.25;
    this.carry(f);
    if (f.phase === 'outrun') this.aimCamera(f.x + 7, f.y + 2.2, 6, f.x, f.y + 1, 0, 48, 2.5, dt);
    else this.aimCamera(f.x + 4 * b, f.y + 1.2 * b, 11 * b, f.x + 0.5, f.y + 0.6, 0, 42, 3, dt);
    this.sound.rush(clamp(f.speed / 40, 0, 0.7), f.phase === 'flight' ? 0 : 1);
    if (show.t >= Math.min(end, landed + 1.4)) this.stopReplay();
  }

  private weather(dt: number): void {
    const playing = !!this.jump;
    if (playing) this.skier.group.visible = this.shade.visible = true;
    this.flakes.visible = this.level < 2 && this.hill?.place !== 4;
    const c = this.camera.position;
    if (this.flakes.visible) {
      const a = this.flakes.geometry.attributes.position as THREE.BufferAttribute, p = a.array as Float32Array;
      for (let i = 0; i < p.length; i += 3) {
        p[i + 1] -= dt * (2 + (i % 5) * 0.4);
        p[i] -= dt * 0.8;
        for (const [k, o] of [[0, c.x], [1, c.y], [2, c.z]] as const) p[i + k] = o + ((((p[i + k] - o + 30) % 60) + 60) % 60) - 30;
      }
      a.needsUpdate = true;
    }
    const s = this.jump?.state, mat = this.streaks.material as THREE.LineBasicMaterial;
    const fast = s && s.phase === 'flight' && !this.showing ? clamp((s.speed - 14) / 22, 0, 1) : 0;
    mat.opacity += (fast * 0.42 - mat.opacity) * Math.min(1, dt * 5);
    if (mat.opacity > 0.01 && s) {
      const a = this.streaks.geometry.attributes.position as THREE.BufferAttribute, p = a.array as Float32Array;
      const vx = s.vx / s.speed, vy = s.vy / s.speed, len = 1.2 + fast * 3;
      for (let i = 0; i < p.length; i += 6) {
        const behind = (p[i] - c.x) * vx + (p[i + 1] - c.y) * vy;
        if (behind < -2 || behind > 60 || Math.abs(p[i + 1] - c.y) > 40) {
          const d = 12 + Math.random() * 46, r = 3.5 + Math.random() * 11, q = Math.random() * 6.28;
          p[i] = c.x + vx * d - vy * Math.cos(q) * r;
          p[i + 1] = c.y + vy * d + vx * Math.cos(q) * r;
          p[i + 2] = c.z + Math.sin(q) * r;
        }
        p[i + 3] = p[i] + vx * len;
        p[i + 4] = p[i + 1] + vy * len;
        p[i + 5] = p[i + 2];
      }
      a.needsUpdate = true;
    }
  }

  dispose(): void { this.renderer.setAnimationLoop(null); free(this.scene); this.renderer.dispose(); }
}
const _v = new THREE.Vector3();
