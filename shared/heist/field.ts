/**
 * How rabbits and possums move in Carrot Heist, and every way round a garden. The pupil's own device runs its rabbit with this
 * (src/games/heist/run.ts), and the room runs the computer's rabbits and the possums with it (brain.ts). Pure and plain JSON.
 */
import { GROUND, LEVELS, SHED_H, W, type Level } from './levels';

export const STEP_MS = 10;
const GRAVITY = 1550;
/** Half a rabbit's width, and how tall it stands. */
export const HALF = 14;
export const TALL = 46;
export const FULL = 10;
/** The most a loaded rabbit is asked to climb in one jump. */
const RISE = 112;
const GAP = 84;
/** Going up faster than this is still the jump itself: letting go cuts it short. Slower, holding jump rides the wind. */
export const RISING = -340;

export interface Body {
  x: number;
  /** Its feet. */
  y: number;
  vx: number; vy: number;
  /** -2 in the air, -1 on the ground, else the ledge (movers come after the ledges). */
  on: number;
  coyote: number;
  buffer: number;
  /** A ledge it is dropping down through, or -9. */
  thru: number;
  dir: number;
}
export interface Move { x: number; jump: boolean; hold: boolean; down: boolean }
/** What changes how a body moves: carrots carried, speed (1 is a rabbit's), the shed door, and a mate to bounce on. */
export interface How { load: number; fast: number; open: boolean; mate?: { x: number; y: number } | null }
export type Bumped = 'jump' | 'land' | 'spring' | 'mate' | null;

export const newBody = (x: number, y: number): Body => ({ x, y, vx: 0, vy: 0, on: -2, coyote: 0, buffer: 0, thru: -9, dir: x < W / 2 ? 1 : -1 });

/** Where a mover is at `t`. */
export function moverAt(l: Level, i: number, t: number): { x: number; y: number; w: number } {
  const m = l.movers[i];
  const k = (1 - Math.cos((2 * Math.PI * t) / m.ms)) / 2;
  return { x: m.x + m.dx * k, y: m.y + m.dy * k, w: m.w };
}
const surface = (l: Level, i: number, t: number) => (i < l.ledges.length ? l.ledges[i] : moverAt(l, i - l.ledges.length, t));
const NOTE = { bump: null as Bumped };

/** One step of at most STEP_MS. `t` is the garden's clock after it. Gives what happened, if anything worth hearing. */
export function step(l: Level, b: Body, mv: Move, ms: number, t: number, how: How): Bumped {
  const dt = ms / 1000;
  const load = Math.min(FULL, how.load);
  NOTE.bump = null;
  const grounded = b.on !== -2;
  const wasOn = b.on;
  if (b.on >= l.ledges.length) {
    const was = surface(l, b.on, t - ms);
    const now = surface(l, b.on, t);
    b.x += now.x - was.x;
    b.y += now.y - was.y;
  }
  const mud = b.on === -1 && l.mud.some(([a, z]) => b.x > a && b.x < z);
  const top = (235 - 7 * load) * how.fast * (mud ? 0.55 : 1);
  b.vx += (mv.x * top - b.vx) * Math.min(1, dt * (grounded ? 15 : 9));
  if (Math.abs(mv.x) > 0.1) b.dir = mv.x > 0 ? 1 : -1;
  b.coyote = grounded ? 100 : b.coyote - ms;
  b.buffer = mv.jump ? 130 : b.buffer - ms;
  if (mv.down && b.on >= 0 && !l.ledges[b.on]?.solid) {
    b.thru = b.on;
    b.on = -2;
    b.coyote = 0;
    b.vy = 60;
  }
  if (b.buffer > 0 && b.coyote > 0) {
    b.vy = -(760 - 11 * load);
    b.on = -2;
    b.coyote = b.buffer = 0;
    NOTE.bump = 'jump';
  }
  const wind = mv.hold && b.vy > RISING && l.winds.find(([a, z, high]) => b.x > a && b.x < z && b.y > high && b.on === -2);
  if (wind) b.vy += (-330 - b.vy) * Math.min(1, dt * 6);
  else b.vy += GRAVITY * dt * (b.vy < RISING && !mv.hold ? 1.7 : 1);
  b.vy = Math.min(b.vy, 900);

  const wasVy = b.vy;
  const wasX = b.x;
  const wasY = b.y;
  b.x = Math.max(HALF + 6, Math.min(W - HALF - 6, b.x + b.vx * dt));
  if (l.shed && b.y > GROUND - SHED_H + 2) {
    const { x1, x2, door } = l.shed;
    for (const side of [0, 1] as const) {
      const wall = side ? x2 : x1;
      const inWas = side ? wasX < wall : wasX > wall;
      const inNow = side ? b.x < wall : b.x > wall;
      // Anyone may always leave by the door.
      if (inWas === inNow || (side === door && (how.open || inWas))) continue;
      b.x = wasX < wall ? wall - 0.5 : wall + 0.5;
      b.vx = 0;
    }
  }
  if (b.on === -2) b.y += b.vy * dt;
  if (b.on === -2 && b.vy >= 0) {
    let land = -2;
    let at = Infinity;
    if (b.y >= GROUND) [land, at] = [-1, GROUND];
    for (let i = 0; i < l.ledges.length + l.movers.length; i++) {
      const p = surface(l, i, t);
      const before = i < l.ledges.length ? p.y : surface(l, i, t - ms).y;
      if (i === b.thru || b.x < p.x - 6 || b.x > p.x + p.w + 6 || wasY > before + 3 || b.y < p.y || p.y >= at) continue;
      [land, at] = [i, p.y];
    }
    if (land !== -2) {
      if (b.vy > 260) NOTE.bump = 'land';
      Object.assign(b, { y: at, vy: 0, on: land, thru: -9 });
    } else if (how.mate && Math.abs(b.x - how.mate.x) < 26 && b.vy > 80 && wasY <= how.mate.y - TALL + 8 && b.y >= how.mate.y - TALL) {
      b.vy = -960;
      NOTE.bump = 'mate';
    }
  } else if (b.on >= 0) {
    const p = surface(l, b.on, t);
    b.y = p.y;
    b.vy = 0;
    if (b.x < p.x - 6 || b.x > p.x + p.w + 6) b.on = -2;
  } else if (b.on === -1) b.vy = 0;
  if (b.thru !== -9 && b.on === -2 && b.y > surface(l, b.thru, t).y + 14) b.thru = -9;
  for (const [x, y] of l.springs) {
    if (Math.abs(b.x - x) < 24 && wasOn === -2 && wasVy > 60 && Math.abs(b.y - y) < 14) {
      b.vy = -1010;
      b.on = -2;
      b.coyote = 0;
      NOTE.bump = 'spring';
    }
  }
  return NOTE.bump;
}

/** The first thing below a point that something can lie on. */
export function floorBelow(l: Level, x: number, y: number): number {
  return Math.min(GROUND, ...l.ledges.filter((p) => x > p.x && x < p.x + p.w && p.y >= y - 4).map((p) => p.y));
}

// ---- ways round

export interface Seg { x1: number; x2: number; y: number; ledge: number; inside: boolean }
type Way = 'jump' | 'drop' | 'off' | 'door' | 'spring' | 'wind';
export interface Edge { to: number; way: Way; /** Where on this piece to start from. */ a: number; z: number; /** Which side to step off ('off'), or how high the wind must lift. */ n: number }
export interface Field { l: Level; segs: Seg[]; ways: Edge[][] }

const clamp = (v: number, a: number, z: number) => Math.max(a, Math.min(z, v));

function makeField(l: Level): Field {
  const segs: Seg[] = [];
  const s = l.shed;
  if (s) segs.push({ x1: HALF + 6, x2: s.x1, y: GROUND, ledge: -1, inside: false }, { x1: s.x1, x2: s.x2, y: GROUND, ledge: -1, inside: true }, { x1: s.x2, x2: W - HALF - 6, y: GROUND, ledge: -1, inside: false });
  else segs.push({ x1: HALF + 6, x2: W - HALF - 6, y: GROUND, ledge: -1, inside: false });
  l.ledges.forEach((p, i) => segs.push({ x1: p.x, x2: p.x + p.w, y: p.y, ledge: i, inside: false }));
  const under = (x: number, y: number) => {
    const floor = floorBelow(l, x, y + 6);
    return segs.findIndex((g) => g.y === floor && x > g.x1 && x < g.x2);
  };
  const ways = segs.map((from, i) => {
    const out: Edge[] = [];
    segs.forEach((to, j) => {
      if (i === j) return;
      const rise = from.y - to.y;
      const a = Math.max(from.x1, to.x1) + 12;
      const z = Math.min(from.x2, to.x2) - 12;
      if (rise > 6 && rise <= RISE) {
        if (z - a >= 0) out.push({ to: j, way: 'jump', a, z, n: 0 });
        else if (to.x1 >= from.x2 - 26 && to.x1 - from.x2 <= GAP) out.push({ to: j, way: 'jump', a: from.x2 - 22, z: from.x2 - 4, n: 0 });
        else if (from.x1 >= to.x2 - 26 && from.x1 - to.x2 <= GAP) out.push({ to: j, way: 'jump', a: from.x1 + 4, z: from.x1 + 22, n: 0 });
      } else if (rise <= 6 && rise > -60 && !from.inside && !to.inside && from.ledge >= 0 && to.ledge >= 0) {
        if (to.x1 >= from.x2 && to.x1 - from.x2 <= GAP + 20) out.push({ to: j, way: 'jump', a: from.x2 - 22, z: from.x2 - 4, n: 0 });
        else if (from.x1 >= to.x2 && from.x1 - to.x2 <= GAP + 20) out.push({ to: j, way: 'jump', a: from.x1 + 4, z: from.x1 + 22, n: 0 });
      }
      for (const [x, y] of l.springs) {
        if (y !== from.y || x < from.x1 || x > from.x2 || rise <= 0 || rise > 310) continue;
        const near = clamp(x, to.x1 + 16, to.x2 - 16);
        if (Math.abs(near - x) <= 150) out.push({ to: j, way: 'spring', a: x, z: x, n: 0 });
      }
      for (const [a1, z1, high] of l.winds) {
        const x = (a1 + z1) / 2;
        if (from.ledge >= 0 || x < from.x1 || x > from.x2 || to.y < high + 16 || rise <= 0) continue;
        const near = clamp(x, to.x1 + 16, to.x2 - 16);
        if (Math.abs(near - x) <= (z1 - a1) / 2 + 60) out.push({ to: j, way: 'wind', a: x, z: x, n: to.y - 16 });
      }
    });
    if (from.ledge >= 0) {
      if (!l.ledges[from.ledge].solid) {
        // Runs of x that all fall to the same place.
        let run: Edge | null = null;
        for (let x = from.x1 + 10; x <= from.x2 - 10; x += 8) {
          const to = under(x, from.y);
          if (run && run.to === to) run.z = x;
          else if (to >= 0) out.push((run = { to, way: 'drop', a: x, z: x, n: 0 }));
          else run = null;
        }
      }
      for (const side of [-1, 1]) {
        const edge = side < 0 ? from.x1 : from.x2;
        const to = under(edge + side * 26, from.y);
        if (to >= 0) out.push({ to, way: 'off', a: edge, z: edge, n: side });
      }
    }
    return out;
  });
  if (s) {
    const side = s.door ? 2 : 0;
    const at = s.door ? s.x2 : s.x1;
    ways[side].push({ to: 1, way: 'door', a: at, z: at, n: s.door ? -1 : 1 });
    ways[1].push({ to: side, way: 'door', a: at, z: at, n: s.door ? 1 : -1 });
  }
  return { l, segs, ways };
}

const fields = LEVELS.map(() => null as Field | null);
/** Garden 1 to 30, worked out once. */
export const fieldOf = (lv: number): Field => (fields[lv - 1] ??= makeField(LEVELS[lv - 1]));

/** The piece somebody is standing on, or -1 (in the air or on a mover). */
export function segOf(f: Field, b: { x: number; y: number; on: number }): number {
  if (b.on === -2 || b.on >= f.l.ledges.length) return -1;
  return f.segs.findIndex((g) => (b.on === -1 ? g.ledge === -1 && b.x >= g.x1 - 1 && b.x <= g.x2 + 1 : g.ledge === b.on));
}
export const segAt = (f: Field, x: number, y: number) => f.segs.findIndex((g) => Math.abs(g.y - y) < 3 && x >= g.x1 - 1 && x <= g.x2 + 1);

export interface Reach { cost: number[]; first: (Edge | null)[]; x: number[] }
/** How far it is to every piece from here, and the first step of the way. */
export function reach(f: Field, seg: number, x: number, open: boolean, shed = true): Reach {
  const n = f.segs.length;
  const r: Reach = { cost: Array.from({ length: n }, () => Infinity), first: Array.from({ length: n }, () => null), x: Array.from({ length: n }, () => x) };
  r.cost[seg] = 0;
  const done = new Set<number>();
  for (;;) {
    let i = -1;
    for (let j = 0; j < n; j++) if (!done.has(j) && r.cost[j] < Infinity && (i < 0 || r.cost[j] < r.cost[i])) i = j;
    if (i < 0) return r;
    done.add(i);
    for (const e of f.ways[i]) {
      const to = f.segs[e.to];
      if (to.inside && (e.way === 'door' ? !open || !shed : true)) continue;
      const at = clamp(r.x[i], e.a, e.z);
      const land = clamp(e.way === 'off' ? at + e.n * 26 : at, to.x1 + 14, to.x2 - 14);
      const cost = r.cost[i] + Math.abs(r.x[i] - at) + Math.abs(land - at) + (e.way === 'jump' ? 90 : e.way === 'wind' ? 170 : e.way === 'spring' ? 120 : 50);
      if (cost >= r.cost[e.to]) continue;
      r.cost[e.to] = cost;
      r.first[e.to] = i === seg ? e : r.first[i];
      r.x[e.to] = land;
    }
  }
}
