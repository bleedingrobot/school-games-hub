/**
 * Tandem Drift's roads (docs/TANDEM-PLAN.md). A course is built from a short list of parts ("bends:2 jump:1 gate"), each
 * laying some road and what is on it. Everything a course does is worked out from the course and the clock, so the room and
 * both devices see the same sheep in the same place without sending them.
 *
 * The world: y is up, a heading of 0 looks along +z, and turning right makes the heading smaller. `s` is metres along the
 * road and `d` metres to the right of its middle.
 */
export type Surface = 0 | 1 | 2 | 3; // road, dirt, ice, planks
export type Kind =
  | 'bends' | 'corners' | 'hairpin' | 'sweep' | 'slalom' | 'hill' | 'jump' | 'bridge' | 'sheep' | 'gate' | 'ice' | 'mud' | 'roll' | 'boost' | 'swing' | 'bounce' | 'wind' | 'split' | 'tunnel' | 'swap';
export type Part = [Kind, number];

export interface Sample { x: number; z: number; y: number; h: number; w: number; m: number; f: Surface }
/** A thing that stands on the road. */
export interface Post { s: number; d: number; x: number; z: number; r: number; look: 'bale' | 'rock' | 'snowman' | 'barrel' | 'drum' | 'island' }
/** A thing that crosses the road and back. `sheep` run off when they hear the horn. */
export interface Mover { s: number; amp: number; ms: number; at: number; r: number; look: 'sheep' | 'ball' | 'swing'; part: number }
/** A barrier across the road: `open` ms open, then `shut` ms shut. */
export interface Gate { s: number; open: number; shut: number; at: number; train: boolean; part: number }
export interface Pad { s0: number; s1: number; d: number; half: number; kind: 'boost' | 'mud' | 'bounce' | 'wind'; push: number }
export interface Ramp { s0: number; s1: number; up: number }
export interface Gap { s0: number; s1: number }

export interface Course {
  name: string;
  world: number;
  road: Sample[];
  /** Metres from the start to the finish line. */
  length: number;
  /** Where each part starts: the places the car comes back to. The last is the finish. */
  stops: number[];
  parts: Part[];
  posts: Post[];
  movers: Mover[];
  gates: Gate[];
  pads: Pad[];
  ramps: Ramp[];
  gaps: Gap[];
  /** Golden wheels to pick up. */
  wheels: { s: number; d: number }[];
  /** Where the two swap jobs. */
  swaps: number[];
  /** Pit stops: maths questions at the start of these parts. */
  pits: number[];
  tunnels: Gap[];
}

export const STEP = 2;
const W = 6;
const GRASS = 7;

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LOOKS = ['bale', 'barrel', 'snowman', 'rock', 'drum'] as const;
const RAD = Math.PI / 180;

interface Go { w?: number; m?: number; f?: Surface; up?: number }

export class Builder {
  c: Course;
  private x = 0;
  private z = 0;
  private y = 0;
  private h = 0;
  private w = W;
  private m = GRASS;
  private rand: () => number;

  constructor(name: string, private world: number, seed: number) {
    this.rand = rng(seed * 7919 + 13);
    this.c = { name, world, road: [], length: 0, stops: [], parts: [], posts: [], movers: [], gates: [], pads: [], ramps: [], gaps: [], wheels: [], swaps: [], pits: [], tunnels: [] };
    this.put(0);
    this.straight(24);
  }
  next() {
    return this.rand();
  }
  private get s() {
    return (this.c.road.length - 1) * STEP;
  }
  private put(f: Surface) {
    this.c.road.push({ x: this.x, z: this.z, y: this.y, h: this.h, w: this.w, m: this.m, f });
  }
  private get dirt(): Surface {
    return this.world === 3 ? 1 : 0;
  }
  /** Road for `len` metres turning by `turn` radians in all (right is plus). */
  private lay(len: number, turn: number, o: Go = {}) {
    const n = Math.max(1, Math.round(len / STEP));
    const { w: w0, m: m0, y: y0, h: h0 } = this;
    const w1 = o.w ?? W;
    const m1 = o.m ?? GRASS;
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      // The turn eases in and out, so no corner starts with a jerk.
      const e = turn ? (k < 0.2 ? (k * k) / 0.32 : k > 0.8 ? 1 - ((1 - k) * (1 - k)) / 0.32 : (k - 0.1) / 0.8) : 0;
      const h = h0 - turn * e;
      const mid = (this.h + h) / 2;
      this.x += Math.sin(mid) * STEP;
      this.z += Math.cos(mid) * STEP;
      this.h = h;
      this.y = y0 + (o.up ?? 0) * (0.5 - Math.cos(k * Math.PI) / 2);
      const near = Math.min(1, (i * STEP) / 12);
      this.w = w0 + (w1 - w0) * near;
      this.m = m1 < 0 ? (near < 1 ? Math.max(0.2, m0 * (1 - near)) : -1) : m0 < 0 ? m1 * near : m0 + (m1 - m0) * near;
      this.put(o.f ?? this.dirt);
    }
  }
  private straight(len: number, o: Go = {}) {
    this.lay(len, 0, o);
  }
  private bend(deg: number, r: number, o: Go = {}) {
    this.lay(Math.abs(deg) * RAD * r * 1.25, deg * RAD, o);
  }
  /** Which way to turn, so the road never goes round in a circle. */
  private way(): 1 | -1 {
    const lean = this.h / 1.4;
    return this.rand() * 2 - 1 < lean * 1.3 ? 1 : -1;
  }
  private post(s: number, d: number, r = 1.1, look: Post['look'] = LOOKS[this.world]) {
    const p = spot(this.c, s, d);
    this.c.posts.push({ s, d, x: p.x, z: p.z, r, look });
  }

  /** Lays one part. False if the road would run into itself: the caller tries again. */
  part(kind: Kind, n: number, o: { wheel?: boolean; pit?: boolean } = {}): boolean {
    const { c } = this;
    const from = this.s;
    const i = c.parts.length;
    const first = c.road.length;
    c.stops.push(from);
    c.parts.push([kind, n]);
    if (o.pit) c.pits.push(i);
    let wheel: { s: number; d: number } | null = null;
    const side = this.way();
    this.straight(14);
    switch (kind) {
      case 'bends': {
        let k: number = side;
        for (let j = 0; j < n + 1; j++) {
          this.bend(k * (38 + this.rand() * 16), 40 - n * 3);
          k = -k;
        }
        wheel = { s: from + 40, d: side * 3.5 };
        break;
      }
      case 'corners': {
        let k: number = side;
        for (let j = 0; j < n + 1; j++) {
          this.bend(k * 72, 20);
          wheel ??= { s: this.s + 4, d: k * 3.5 };
          this.straight(22);
          k = -k;
        }
        break;
      }
      case 'hairpin': {
        // Out and back again, so it ends pointing the way it came.
        const turn = Math.min(165, 120 + n * 15);
        this.bend(side * (turn - 40), 21);
        this.bend(side * 40, 24);
        wheel = { s: this.s, d: side * 3 };
        this.straight(20);
        this.bend(-side * turn, 22);
        break;
      }
      case 'sweep':
        this.bend(side * (70 + n * 12), 46, { w: 7.5 });
        wheel = { s: this.s - 10, d: side * 4.5 };
        this.bend(-side * (60 + n * 10), 42, { w: 7.5 });
        break;
      case 'slalom': {
        this.straight(16, { w: 7 });
        let k: number = side;
        for (let j = 0; j < n + 2; j++) {
          const at = this.s;
          this.straight(24, { w: 7 });
          this.post(at + 6, k * 2.6, 1.2);
          this.post(at + 6, k * 5.4, 1.2);
          if (j === 1) wheel = { s: at + 6, d: -k * 2.8 };
          k = -k;
        }
        break;
      }
      case 'hill':
        this.straight(46, { up: 3 + n * 1.6 });
        this.bend(side * 34, 40);
        wheel = { s: this.s - 6, d: -side * 3.5 };
        this.straight(50, { up: -(3 + n * 1.6) });
        break;
      case 'jump': {
        for (let j = 0; j < (n > 2 ? 2 : 1); j++) {
          this.straight(j ? 40 : 34);
          this.straight(12, { m: 0.6 });
          const lip = this.s;
          const gap = 5 + n * 1.5;
          c.ramps.push({ s0: lip - 9, s1: lip, up: 2 });
          c.gaps.push({ s0: lip, s1: lip + gap });
          this.straight(Math.ceil(gap / 2) * 2, { m: 0.6 });
          if (!j) wheel = { s: lip - 20, d: side * 3.8 };
          this.straight(24, { m: 2 });
        }
        break;
      }
      case 'bridge': {
        this.straight(12, { w: 5 - n * 0.4 });
        const go = { w: 5 - n * 0.4, m: -1, f: 3 as Surface };
        this.straight(26, go);
        for (let j = 0; j < n; j++) this.bend((j % 2 ? -1 : 1) * side * 30, 34, go);
        wheel = { s: this.s, d: side * 2 };
        this.straight(22, go);
        this.straight(14);
        break;
      }
      case 'sheep':
        this.straight(30);
        for (let j = 0; j < n; j++) {
          const at = this.s + 8;
          this.straight(40);
          const k = this.rand();
          for (let q = 0; q < 3; q++) c.movers.push({ s: at + q * 2.6, amp: 9, ms: 9000, at: k * 9000 + q * 420, r: 0.95, look: 'sheep', part: i });
          if (!j) wheel = { s: at + 3, d: side * 4 };
        }
        break;
      case 'gate':
        for (let j = 0; j < n; j++) {
          this.straight(50);
          c.gates.push({ s: this.s, open: 4600, shut: 3600, at: this.rand() * 8200, train: j === n - 1 && (this.world === 0 || this.world === 3), part: i });
          if (!j) wheel = { s: this.s - 14, d: side * 4 };
          this.straight(16);
        }
        break;
      case 'ice':
        this.straight(16, { w: 7.5 });
        this.bend(side * (30 + n * 7), 46, { w: 7.5, f: 2 });
        this.straight(16, { w: 7.5, f: 2 });
        wheel = { s: this.s - 8, d: side * 3.5 };
        this.bend(-side * (30 + n * 7), 46, { w: 7.5, f: 2 });
        break;
      case 'mud': {
        this.straight(16);
        let k: number = side;
        for (let j = 0; j < n + 1; j++) {
          const at = this.s;
          this.straight(28);
          c.pads.push({ s0: at + 4, s1: at + 16, d: k * 3, half: 3, kind: 'mud', push: 0 });
          if (!j) wheel = { s: at + 10, d: -k * 3 };
          k = -k;
        }
        break;
      }
      case 'roll':
        this.straight(26, { w: 6.5 });
        for (let j = 0; j < n + 1; j++) {
          const at = this.s;
          this.straight(30, { w: 6.5 });
          c.movers.push({ s: at + 12, amp: 13, ms: 5200, at: this.rand() * 5200, r: 1.5, look: 'ball', part: i });
          if (!j) wheel = { s: at + 22, d: side * 4.4 };
        }
        break;
      case 'boost': {
        this.straight(12);
        for (let j = 0; j < n; j++) {
          const at = this.s;
          this.straight(36);
          const d = (this.rand() - 0.5) * 5;
          c.pads.push({ s0: at + 4, s1: at + 9, d, half: 1.8, kind: 'boost', push: 0 });
          if (!j) wheel = { s: at + 26, d: -Math.sign(d) * 3.6 };
        }
        this.bend(side * 32, 50, { w: 7 });
        break;
      }
      case 'swing':
        this.straight(26);
        for (let j = 0; j < n + 1; j++) {
          const at = this.s;
          this.straight(30);
          c.movers.push({ s: at + 12, amp: 5.2, ms: 4200, at: this.rand() * 4200, r: 1.35, look: 'swing', part: i });
          if (!j) wheel = { s: at + 22, d: side * 3.8 };
        }
        break;
      case 'bounce':
        this.straight(14);
        for (let j = 0; j < n + 1; j++) {
          const at = this.s;
          this.straight(34);
          c.pads.push({ s0: at + 6, s1: at + 10, d: 0, half: 6, kind: 'bounce', push: 0 });
          if (j === 1) wheel = { s: at + 28, d: side * 3.6 };
        }
        break;
      case 'wind': {
        const at = this.s;
        this.straight(20, { m: 1.5 });
        this.straight(28 + n * 14, { m: -1, f: 3 });
        this.straight(18);
        c.pads.push({ s0: at + 20, s1: this.s - 20, d: 0, half: 9, kind: 'wind', push: side * (1.6 + n * 0.7) });
        wheel = { s: at + 40, d: -side * 2.6 };
        break;
      }
      case 'split':
        for (let j = 0; j < n; j++) {
          this.straight(22, { w: 9.5 });
          const at = this.s;
          this.straight(30, { w: 9.5 });
          for (let q = 0; q < 6; q++) this.post(at + 6 + q * 3, 0, 1.9, 'island');
          if (!j) wheel = { s: at + 14, d: side * 5.6 };
          this.straight(14);
        }
        break;
      case 'tunnel': {
        this.straight(12, { m: 0.4 });
        const at = this.s;
        this.straight(16, { m: 0.4 });
        this.bend(side * (40 + n * 12), 34, { m: 0.4 });
        wheel = { s: this.s - 8, d: side * 3.4 };
        this.straight(16, { m: 0.4 });
        c.tunnels.push({ s0: at, s1: this.s });
        this.straight(12);
        break;
      }
      case 'swap':
        this.straight(30);
        c.swaps.push(this.s);
        this.straight(30);
        this.bend(side * 36, 44);
        break;
    }
    if (o.wheel && wheel) c.wheels.push(wheel);
    this.straight(12);
    c.length = this.s;
    return this.clear(first);
  }

  /** Is the road from sample `first` on well away from all the road before it? */
  private clear(first: number): boolean {
    const r = this.c.road;
    for (let i = first; i < r.length; i += 2) {
      for (let j = 0; j < i - 34; j += 2) if (Math.hypot(r[i].x - r[j].x, r[i].z - r[j].z) < 32) return false;
    }
    return true;
  }

  /** Lays a part, trying other shapes until it fits. */
  add(kind: Kind, n: number, o: { wheel?: boolean; pit?: boolean } = {}) {
    const { x, z, y, h, w, m } = this;
    const c = this.c;
    const sizes = Object.entries(c).flatMap(([k, v]) => (Array.isArray(v) ? [[k, v.length] as const] : []));
    for (let t = 0; t < 40; t++) {
      if (this.part(kind, n, o)) return;
      if (t === 39) break;
      for (const [k, len] of sizes) (c[k as keyof Course] as unknown[]).length = len;
      Object.assign(this, { x, z, y, h, w, m });
    }
  }

  done(): Course {
    const { c } = this;
    c.stops.push(this.s);
    c.length = this.s;
    this.straight(60);
    return c;
  }
}

// ------------------------------------------------------------------ asking a course

export interface Spot { x: number; z: number; y: number; h: number }
/** The place `d` metres right of the road's middle, `s` metres along. */
export function spot(c: Pick<Course, 'road'>, s: number, d: number): Spot {
  const r = c.road;
  const i = Math.max(0, Math.min(r.length - 2, Math.floor(s / STEP)));
  const k = Math.max(0, Math.min(1, s / STEP - i));
  const a = r[i];
  const b = r[i + 1];
  const h = a.h + (b.h - a.h) * k;
  return { x: a.x + (b.x - a.x) * k - Math.cos(h) * d, z: a.z + (b.z - a.z) * k + Math.sin(h) * d, y: a.y + (b.y - a.y) * k, h };
}

export interface Where { i: number; s: number; d: number; y: number; h: number; w: number; m: number; f: Surface; slope: number }
/** Where a point is on the road, looking only near sample `i` (roads pass near each other). */
export function locate(c: Course, x: number, z: number, i: number): Where {
  const r = c.road;
  let best = Infinity;
  let at = Math.max(0, Math.min(r.length - 2, i));
  let kk = 0;
  for (let j = Math.max(0, at - 5), to = Math.min(r.length - 2, at + 6); j <= to; j++) {
    const a = r[j];
    const b = r[j + 1];
    const ex = b.x - a.x;
    const ez = b.z - a.z;
    const k = Math.max(0, Math.min(1, ((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez)));
    const dd = (a.x + ex * k - x) ** 2 + (a.z + ez * k - z) ** 2;
    if (dd < best) [best, at, kk] = [dd, j, k];
  }
  const a = r[at];
  const b = r[at + 1];
  const h = a.h + (b.h - a.h) * kk;
  const px = a.x + (b.x - a.x) * kk;
  const pz = a.z + (b.z - a.z) * kk;
  return {
    i: at, s: (at + kk) * STEP, d: -(x - px) * Math.cos(h) + (z - pz) * Math.sin(h), y: a.y + (b.y - a.y) * kk, h, w: a.w + (b.w - a.w) * kk,
    m: a.m < 0 || b.m < 0 ? (a.m < 0 && b.m < 0 ? -1 : Math.max(a.m, b.m)) : a.m + (b.m - a.m) * kk, f: a.f, slope: (b.y - a.y) / STEP,
  };
}

/** The road's height there with any ramp on it, or null over a gap. */
export function ground(c: Course, w: Where): { y: number; slope: number } | null {
  if (w.m < 0 && Math.abs(w.d) > w.w + 0.5) return null;
  for (const g of c.gaps) if (w.s > g.s0 && w.s < g.s1) return null;
  for (const r of c.ramps) if (w.s >= r.s0 && w.s <= r.s1) return { y: w.y + (r.up * (w.s - r.s0)) / (r.s1 - r.s0), slope: w.slope + r.up / (r.s1 - r.s0) };
  return { y: w.y, slope: w.slope };
}

/** How long sheep stay out of the way after the horn, and how near it must be, m. */
export const HORN_MS = 5000;
export const HORN_FAR = 55;

/** Where a mover is across the road, and how fast it is going that way. `horn`: when the horn last went, and where. */
export function moverAt(m: Mover, t: number, horn: readonly [number, number]): { d: number; v: number } {
  const f = (((t + m.at) % m.ms) + m.ms) % m.ms / m.ms;
  if (m.look === 'ball') return { d: -m.amp + 2 * m.amp * f, v: (2000 * m.amp) / m.ms };
  if (m.look === 'swing') return { d: m.amp * Math.sin(f * Math.PI * 2), v: ((2000 * Math.PI * m.amp) / m.ms) * Math.cos(f * Math.PI * 2) };
  // Sheep walk over, have a rest, and walk back.
  const walk = 0.36;
  const e = f < walk ? f / walk : f < 0.5 ? 1 : f < 0.5 + walk ? 1 - (f - 0.5) / walk : 0;
  const d = -m.amp + 2 * m.amp * e;
  const since = t - horn[0];
  if (since < 0 || since > HORN_MS + 800 || Math.abs(horn[1] - m.s) > HORN_FAR) return { d, v: 0 };
  const run = Math.min(1, since / 450, (HORN_MS + 800 - since) / 800);
  return { d: d + ((d >= 0 ? m.amp : -m.amp) - d) * run, v: 0 };
}

/** Is a gate open, and how long until it changes, ms. */
export function gateAt(g: Gate, t: number): { open: boolean; left: number } {
  const all = g.open + g.shut;
  const f = (((t + g.at) % all) + all) % all;
  return f < g.open ? { open: true, left: g.open - f } : { open: false, left: all - f };
}
