/**
 * Boundshot's ground, rolling and flying balls (docs/BOUNDSHOT-PLAN.md), from Joshua Garrison's Boundshot (MIT). The room and
 * every device run the same `Volley` from the same numbers, so only the start of a volley is ever sent. For that, a volley uses
 * nothing but + - * / and square roots, which every browser works out the same.
 */
import {
  BLAST_PAD, BODY, COL, COLS, FIELD_H, FIELD_W, FLOOR_Y, GRAVITY, HORIZ_KEEP, MAX_HORIZ, MAX_POWER, MIDDLE, MUZZLE, PLACES,
  SELF_SHARE, STEEPEST, TANKS, TANK_FOOT, WIND_MAX, WIND_MAX_DRIFT, WIND_SCALE, type Shot,
} from './config';

export type Two<T> = [T, T];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const wave = (x: number, mid: number, wide: number) => Math.exp(-(((x - mid) * wide) ** 2));

export function groundY(g: readonly number[], x: number): number {
  const at = clamp(x / COL, 0, COLS - 1);
  const i = Math.min(COLS - 2, Math.floor(at));
  return g[i] + (g[i + 1] - g[i]) * (at - i);
}

/** Dirt too steep to stand crumbles down. */
function crumble(g: number[]) {
  for (let i = 1; i < COLS; i++) if (g[i] - g[i - 1] < -STEEPEST) g[i] = g[i - 1] - STEEPEST;
  for (let i = COLS - 2; i >= 0; i--) if (g[i] - g[i + 1] < -STEEPEST) g[i] = g[i + 1] - STEEPEST;
}

/** New ground for a place, and where the tanks start. */
export function makeGround(place: number, random: () => number): { ground: number[]; x: Two<number> } {
  const id = PLACES[place].id;
  const base = FIELD_H * 0.64;
  const p1 = random() * 6.28;
  const p2 = random() * 6.28;
  const size = 0.75 + random() * 0.5;
  const ground = Array.from({ length: COLS }, (_, i) => {
    const x = i * COL;
    const t = x / FIELD_W;
    let y = base + Math.sin(x * 0.025 + p2) * 10;
    if (id === 'meadows') y += Math.sin(x * 0.0065 + p1) * 62 * size + Math.sin(x * 0.017 + p2) * 26;
    else if (id === 'canyon') y += wave(t, 0.5, 4.2) * 150 * size - 40 + Math.sin(x * 0.009 + p1) * 24;
    else if (id === 'flatlands') y += 15 + Math.sin(x * 0.006 + p1) * 20 * size;
    else if (id === 'spires') y += 50 - wave(t, 0.33 + p1 * 0.006, 8) * 170 * size - wave(t, 0.67 - p2 * 0.006, 8) * 170 * size;
    else if (id === 'windrift') y += 40 - Math.floor(t * 5 + (p1 > 3.14 ? 0 : 0.5)) * 24 * size * (p2 > 3.14 ? 1 : -1) + Math.sin(x * 0.01 + p1) * 18 - (p2 > 3.14 ? 0 : 90);
    else {
      y += Math.sin(x * 0.008 + p1) * 34;
      for (const c of [0.36, 0.5, 0.64]) y += wave(t, c, 16) * 60 * size;
    }
    return clamp(y, 230, 620);
  });
  const x: Two<number> = [Math.round(110 + random() * 130), Math.round(FIELD_W - 110 - random() * 130)];
  for (let n = 0; n < 2; n++) for (let i = 1; i < COLS - 1; i++) ground[i] = (ground[i - 1] + ground[i] * 2 + ground[i + 1]) / 4;
  // A flat place to start.
  for (const at of x) {
    const mid = groundY(ground, at);
    for (let i = 0; i < COLS; i++) ground[i] += (mid - ground[i]) * clamp(1.6 - Math.abs(i * COL - at) / 42, 0, 1);
  }
  crumble(ground);
  return { ground: ground.map(Math.round), x };
}

/** The ground as letters, two a column: small enough to send whenever it is needed. */
export const packGround = (g: readonly number[]) => g.map((y) => Math.round(y).toString(36).padStart(2, '0')).join('');
export const unpackGround = (s: string) => Array.from({ length: COLS }, (_, i) => parseInt(s.slice(i * 2, i * 2 + 2), 36) || 0);

/** How far towards `to` a tank rolls from `from` with `roll` to spend (uphill costs more), on its own side of the middle. */
export function rollTo(g: readonly number[], seat: 0 | 1, from: number, to: number, roll: number): number {
  const goal = seat === 0 ? clamp(to, 30, MIDDLE) : clamp(to, FIELD_W - MIDDLE, FIELD_W - 30);
  const dir = goal < from ? -1 : 1;
  let x = from;
  let left = roll;
  while (x !== goal) {
    const step = Math.min(4, Math.abs(goal - x));
    const up = groundY(g, x) - groundY(g, x + dir * step);
    left -= step + Math.max(0, up) * 0.8;
    if (left < 0) break;
    x += dir * step;
  }
  return Math.round(x);
}

/** The end of the barrel and the ball's speed. `angle`: degrees, 0 right, 90 up, 180 left. `power`: 0 to 100. */
export function launch(g: readonly number[], x: number, angle: number, power: number): { x: number; y: number; vx: number; vy: number } {
  const a = (angle * Math.PI) / 180;
  const speed = (power / 100) * MAX_POWER;
  let vx = Math.cos(a) * speed;
  if (Math.abs(vx) > MAX_HORIZ) vx = Math.sign(vx) * (MAX_HORIZ + (Math.abs(vx) - MAX_HORIZ) * HORIZ_KEEP);
  const r = (v: number) => Math.round(v * 100) / 100;
  return { x: r(x + Math.cos(a) * MUZZLE), y: r(groundY(g, x) - TANK_FOOT - 8 - Math.sin(a) * MUZZLE), vx: r(vx), vy: r(-Math.sin(a) * speed) };
}

/** A shot on its way: where it left from, its speed, and which tank's which shot. */
export interface Fired { x: number; y: number; vx: number; vy: number; tank: number; slot: 0 | 1 | 2 }

export interface Ball { seat: 0 | 1; shot: Shot; x: number; y: number; vx: number; vy: number; drift: number; age: number; wait: number; skipped: boolean; done: boolean }

/** What happened, for the picture and the sounds. */
export type Happening =
  | { what: 'fire'; seat: 0 | 1; x: number; y: number }
  | { what: 'boom'; seat: 0 | 1; x: number; y: number; r: number; heap: boolean; hurt: Two<number>; direct: boolean }
  | { what: 'skip'; x: number; y: number }
  | { what: 'clash'; x: number; y: number };

export interface VolleyStart {
  ground: readonly number[];
  wind: number;
  /** The place's share of the usual gravity. */
  gravity: number;
  x: Two<number>;
  hp: Two<number>;
  /** Body size (a boss is bigger). */
  size: Two<number>;
  fired: Two<Fired | null>;
  /** How much bigger blasts are now. */
  bigger: number;
}

function balls(seat: 0 | 1, f: Fired): Ball[] {
  const shot = TANKS[f.tank].shots[f.slot];
  const one = (vx: number, vy: number, wait = 0): Ball => ({ seat, shot, x: f.x, y: f.y, vx, vy, drift: 0, age: 0, wait, skipped: false, done: false });
  const many = shot.many ?? 1;
  if (shot.kind === 'fan') {
    // Turned a little either side. For angles this small, sine and cosine as short sums are the same everywhere.
    return Array.from({ length: many }, (_, i) => {
      const a = (((shot.spread as number) * 3.14159265) / 180) * ((2 * i) / (many - 1) - 1);
      const s = a - (a * a * a) / 6;
      const c = 1 - (a * a) / 2;
      return one(f.vx * c - f.vy * s, f.vx * s + f.vy * c);
    });
  }
  return Array.from({ length: many }, (_, i) => one(f.vx * (1 - i * 0.02), f.vy * (1 + i * 0.02), i * (shot.gap ?? 0)));
}

export class Volley {
  ground: number[];
  x: Two<number>;
  hp: Two<number>;
  balls: Ball[];
  frame = 0;
  /** Damage each seat did to the other, direct hits, its furthest hit (px) and balls met in the sky. */
  did: Two<number> = [0, 0];
  direct: Two<number> = [0, 0];
  far: Two<number> = [0, 0];
  clashes = 0;
  private from: Two<number>;

  constructor(private s: VolleyStart) {
    this.ground = [...s.ground];
    this.x = [...s.x];
    this.from = [...s.x];
    this.hp = [...s.hp];
    this.balls = s.fired.flatMap((f, i) => (f ? balls(i as 0 | 1, f) : []));
  }

  get done(): boolean {
    return this.balls.every((b) => b.done);
  }

  y(seat: 0 | 1): number {
    return groundY(this.ground, this.x[seat]) - TANK_FOOT;
  }

  /** One 60th of a second. */
  step(): Happening[] {
    const out: Happening[] = [];
    this.frame++;
    for (const b of this.balls) {
      if (b.done) continue;
      if (b.wait > 0) {
        b.wait--;
        continue;
      }
      if (b.age++ === 0) out.push({ what: 'fire', seat: b.seat, x: b.x, y: b.y });
      stepBall(b, this.s.wind, this.s.gravity);
      if (b.x < -60 || b.x > FIELD_W + 60 || b.age > 1200) {
        b.done = true;
        continue;
      }
      const hit = ([0, 1] as const).find((t) => this.hp[t] > 0 && !(t === b.seat && b.age < 14) && Math.sqrt((this.x[t] - b.x) ** 2 + (this.y(t) - 4 - b.y) ** 2) < BODY * this.s.size[t]);
      if (hit !== undefined) {
        b.done = true;
        out.push(this.boom(b, b.y, hit !== b.seat));
        continue;
      }
      const floor = groundY(this.ground, b.x);
      if (b.y < floor) continue;
      if (b.shot.kind === 'skip' && !b.skipped) {
        b.skipped = true;
        b.y = floor - 2;
        b.vy = -Math.abs(b.vy) * (b.shot.keep as number);
        b.vx *= 0.85;
        out.push({ what: 'skip', x: b.x, y: floor });
        continue;
      }
      b.done = true;
      out.push(this.boom(b, floor, false));
    }
    // Two balls that meet in the sky pop.
    for (const a of this.balls) {
      for (const b of this.balls) {
        if (a.seat !== 0 || b.seat !== 1 || a.done || b.done || a.age < 1 || b.age < 1 || (a.x - b.x) ** 2 + (a.y - b.y) ** 2 > 24 * 24) continue;
        a.done = b.done = true;
        this.clashes++;
        out.push({ what: 'clash', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      }
    }
    return out;
  }

  /** To the end at once. */
  finish(): this {
    while (!this.done) this.step();
    return this;
  }

  private boom(b: Ball, y: number, direct: boolean): Happening {
    const { shot, seat } = b;
    const blast = shot.blast * this.s.bigger;
    const hurt: Two<number> = [0, 0];
    const before: Two<number> = [this.y(0), this.y(1)];
    if (shot.kind === 'mound') this.heap(b.x, y, (shot.heap as number) * this.s.bigger);
    else this.dig(b.x, y, blast);
    const reach = blast + BLAST_PAD;
    for (const t of [0, 1] as const) {
      if (this.hp[t] <= 0) continue;
      const d = Math.sqrt((this.x[t] - b.x) ** 2 + (before[t] - y) ** 2);
      if (d >= reach) continue;
      const near = 1 - d / reach;
      const dmg = Math.round(shot.damage * this.s.bigger * (0.35 + 0.65 * near) * (t === seat ? SELF_SHARE : 1));
      hurt[t] = Math.min(this.hp[t], dmg);
      this.hp[t] -= hurt[t];
      if (t !== seat) {
        this.did[seat] += dmg;
        this.far[seat] = Math.max(this.far[seat], Math.abs(this.x[t] - this.from[seat]));
      }
      const push = this.x[t] + ((this.x[t] - b.x) / (d || 1)) * near * 14;
      this.x[t] = Math.round(t === 0 ? clamp(push, 30, MIDDLE) : clamp(push, FIELD_W - MIDDLE, FIELD_W - 30));
    }
    if (direct) this.direct[seat]++;
    return { what: 'boom', seat, x: b.x, y, r: blast, heap: shot.kind === 'mound', hurt, direct };
  }

  private dig(cx: number, cy: number, r: number) {
    const g = this.ground;
    for (let i = Math.max(0, Math.ceil((cx - r) / COL)); i <= Math.min(COLS - 1, Math.floor((cx + r) / COL)); i++) {
      const half = Math.sqrt(Math.max(0, r * r - (i * COL - cx) ** 2));
      if (cy - half <= g[i] + 2 && cy + half > g[i]) g[i] = Math.min(FLOOR_Y, cy + half);
    }
    this.tidy();
  }

  /** A heap of dirt, never on top of a tank. */
  private heap(cx: number, cy: number, r: number) {
    const g = this.ground;
    const feet = ([0, 1] as const).map((t) => ({ x: this.x[t], y: groundY(g, this.x[t]) }));
    for (let i = Math.max(0, Math.ceil((cx - r) / COL)); i <= Math.min(COLS - 1, Math.floor((cx + r) / COL)); i++) {
      let top = Math.max(120, cy - Math.sqrt(Math.max(0, r * r - (i * COL - cx) ** 2)) * 0.7);
      for (const f of feet) {
        const d = Math.abs(f.x - i * COL) - 26;
        top = Math.max(top, d < 0 ? FIELD_H : f.y - d * 0.9);
      }
      if (top < g[i]) g[i] = top;
    }
    this.tidy();
  }

  private tidy() {
    // Holes crumble at the edges. Whole numbers keep every device's ground the same.
    const g = this.ground;
    crumble(g);
    for (let i = 0; i < COLS; i++) g[i] = Math.round(g[i]);
  }
}

/** Gravity, wind (up to a most it can add) and one frame of flying. */
export function stepBall(b: { x: number; y: number; vx: number; vy: number; drift: number }, wind: number, gravity: number) {
  b.vy += GRAVITY * gravity;
  const drift = clamp(b.drift + wind * WIND_SCALE * gravity, -WIND_MAX_DRIFT, WIND_MAX_DRIFT);
  b.vx += drift - b.drift;
  b.drift = drift;
  b.x += b.vx;
  b.y += b.vy;
}

/** The first `frames` of a shot's path, for the dotted line and the computer's aim. */
export function path(g: readonly number[], x: number, angle: number, power: number, wind: number, gravity: number, frames: number): { x: number; y: number }[] {
  const b = { ...launch(g, x, angle, power), drift: 0 };
  const out = [{ x: b.x, y: b.y }];
  for (let i = 0; i < frames; i++) {
    stepBall(b, wind, gravity);
    out.push({ x: b.x, y: b.y });
    if (b.y >= groundY(g, b.x) || b.x < -60 || b.x > FIELD_W + 60) break;
  }
  return out;
}

/** The computer's best shot from `x` at `foe`: angle and power, and how close it lands. */
export function bestShot(g: readonly number[], x: number, foe: number, wind: number, gravity: number): { angle: number; power: number; miss: number } {
  const right = foe > x;
  const fy = groundY(g, foe) - TANK_FOOT - 4;
  let best = { angle: right ? 50 : 130, power: 70, miss: Infinity };
  const look = (angle: number, power: number) => {
    const b = { ...launch(g, x, angle, power), drift: 0 };
    let miss = Infinity;
    for (let i = 0; i < 420; i++) {
      stepBall(b, wind, gravity);
      const d = Math.sqrt((b.x - foe) ** 2 + (b.y - fy) ** 2);
      if (d < miss) miss = d;
      if (d < 18 || b.x < -60 || b.x > FIELD_W + 60) break;
      if (b.y >= groundY(g, b.x)) {
        miss = Math.max(miss, Math.abs(b.x - foe) * 0.9);
        break;
      }
    }
    if (miss < best.miss) best = { angle, power, miss };
  };
  for (const up of [45, 55, 65, 37, 74]) {
    const angle = right ? up : 180 - up;
    for (let p = 30; p <= 100; p += 4) look(angle, p);
    const { power } = best;
    if (best.angle === angle) for (const d of [-3, -2, -1, 1, 2, 3]) look(angle, clamp(power + d, 1, 100));
    if (best.miss < 26) break;
  }
  return best;
}

export const newWind = (was: number | null, bias: number, random: () => number): number => {
  const w = was === null ? Math.round((random() * 2 - 1) * 6) + bias : was + Math.round((random() * 2 - 1) * 4) + (bias && was < bias ? 1 : 0);
  return clamp(w, -WIND_MAX, WIND_MAX) || 1;
};
