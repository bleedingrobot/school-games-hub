/**
 * Malina's battlegrounds and waves (docs/MALINA-PLAN.md): 30 battles in five lands and the Long Night. Paths are drawn by
 * hand as points from the edge to the bush; the places for towers are worked out from them, the same on every device.
 */
import { FOES, FOE_KINDS, GOLDS, NIGHT_WAVES, TOWERS, TOWER_KINDS, type FoeKind, type TowerKind } from './config';

/** The garden is this far from the middle to each side. */
export const HALF_X = 19;
export const HALF_Z = 12;

export type Point = readonly [x: number, z: number];
export interface Lane { points: Point[]; /** Metres from the start to each point. */ at: number[]; len: number }
export interface Group { kind: FoeKind; n: number; /** Seconds between two. */ every: number; lane: number; /** Seconds into the wave. */ from: number }
export interface Wave { groups: Group[]; boss: FoeKind | null }
export interface Ground {
  lv: number;
  land: number;
  name: string;
  bush: Point;
  lanes: Lane[];
  pads: Point[];
  waves: Wave[];
  towers: TowerKind[];
}

export const LANDS = ['Raspberry Garden', 'Crystal Glade', 'Castle Orchard', 'Ember Fields', 'Misty Isle'] as const;
export const PER_LAND = 6;
/** The endless battle's number. */
export const NIGHT = 0;

/** A path map: where the bush is, and each path's points (the bush is added at the end). */
interface Plan { bush: Point; ways: Point[][] }
const PLANS: readonly Plan[] = [
  { bush: [11, 1], ways: [[[-20, -4], [-10, -4], [-10, 5], [0, 5], [0, -4], [11, -4]]] },
  { bush: [0, 7], ways: [[[-20, -7], [13, -7], [13, 0], [-11, 0], [-11, 7]]] },
  { bush: [0, 0], ways: [[[-20, -7], [-7, -7], [-7, 6], [0, 6]], [[20, 7], [7, 7], [7, -6], [0, -6]]] },
  { bush: [12, 0], ways: [[[-20, 0], [-12, 0], [-12, -8], [-3, -8], [-3, 7], [5, 7], [5, 0]]] },
  { bush: [0, 6], ways: [[[-20, 6], [-12, 6], [-12, -3], [-4, -3], [-4, 1], [0, 1]], [[20, 6], [12, 6], [12, -7], [0, -7], [0, 1]]] },
  { bush: [0, -1], ways: [[[-20, 8], [14, 8], [14, -8], [-13, -8], [-13, 2], [-7, 2], [-7, -1]]] },
  { bush: [13, -5], ways: [[[-20, 8], [-13, 8], [-13, -7], [-5, -7], [-5, 6], [4, 6], [4, -5]]] },
  { bush: [0, 0], ways: [[[-20, 0], [-13, 0], [-13, 8], [-6, 8], [-6, 0]], [[20, 0], [13, 0], [13, -8], [6, -8], [6, 0]]] },
  { bush: [-11, 5], ways: [[[20, -8], [-12, -8], [-12, -2], [10, -2], [10, 5]]] },
  { bush: [0, 5], ways: [[[0, -13], [0, -7], [-12, -7], [-12, 5]], [[20, -2], [6, -2], [6, 5]]] },
  { bush: [8, 6], ways: [[[-20, -8], [-14, -8], [-14, 7], [-7, 7], [-7, -6], [1, -6], [1, 6]], [[20, -8], [8, -8]]] },
  { bush: [0, 0], ways: [[[-20, -8], [0, -8]], [[-20, 8], [0, 8]], [[20, 0], [14, 0], [14, 6], [7, 6], [7, 0]]] },
  { bush: [13, 6], ways: [[[-20, -7], [6, -7], [6, 0], [-12, 0], [-12, 7], [0, 7], [0, 6]]] },
  { bush: [-1, 0], ways: [[[-20, 7], [-1, 7]], [[20, -7], [10, -7], [10, 4], [5, 4], [5, 0]], [[-20, -7], [-1, -7]]] },
  { bush: [0, 2], ways: [[[-20, 8], [-9, 8], [-9, -4], [0, -4]], [[20, 8], [9, 8], [9, -8], [0, -8], [0, -4]]] },
];
const NIGHT_PLAN: Plan = { bush: [0, 0], ways: [[[-20, -7], [-8, -7], [-8, 5], [0, 5]], [[20, 7], [8, 7], [8, -5], [0, -5]], [[-20, 9], [-13, 9], [-13, 0]]] };

const NAMES = [
  'First Berries', 'The Long Hedge', 'Two Gates', 'Moth Morning', 'Snail Trail', 'Baron Beetle',
  'Glitter Path', 'Beaver Brook', 'Crystal Bend', 'Jelly Jam', 'Moon Pools', 'Queen Moth',
  'Orchard Wall', 'Stampy Hill', 'Apple Alley', 'The Drawbridge', 'Windfall', 'Sir Shell',
  'Warm Stones', 'Ash Road', 'Bubble Vents', 'Red Ridge', 'Smoke Gate', 'Lava Toad',
  'Fog Bridge', 'Lantern Walk', 'The Old Pier', 'Whisper Wood', 'Last Light', 'Old Frost',
] as const;
/** Which path map each battle uses, and which way it is turned over (1 left to right, 2 top to bottom, 3 both). */
const MAPS: readonly (readonly [plan: number, flip: number])[] = [
  [0, 0], [1, 0], [2, 0], [3, 0], [5, 0], [4, 0],
  [6, 0], [8, 0], [7, 0], [12, 0], [9, 0], [14, 0],
  [10, 0], [0, 3], [7, 2], [11, 0], [3, 3], [2, 1],
  [12, 1], [4, 2], [13, 0], [6, 3], [9, 1], [14, 1],
  [8, 3], [10, 1], [11, 1], [5, 3], [13, 1], [7, 1],
];
/** Waves in each battle. */
const LONG = [3, 4, 4, 5, 5, 6, 5, 5, 6, 6, 6, 7, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 8, 8, 7, 7, 8, 8, 8, 8] as const;
const BOSSES: readonly FoeKind[] = ['baron', 'queen', 'shell', 'toad', 'frost'];
export const LEVELS = NAMES.length;
export const levelName = (lv: number) => (lv === NIGHT ? 'The Long Night' : NAMES[lv - 1]);
export const landOf = (lv: number) => (lv === NIGHT ? 4 : Math.floor((lv - 1) / PER_LAND));
export const towersIn = (lv: number): TowerKind[] => TOWER_KINDS.filter((k) => lv === NIGHT || TOWERS[k].from <= lv);

/** A repeatable random number, 0 to 1, from a seed kept in `r[0]`. */
export function random(r: [number]): number {
  r[0] = (r[0] + 0x6d2b79f5) >>> 0;
  let t = r[0];
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const far = (ax: number, az: number, bx: number, bz: number) => Math.sqrt((ax - bx) ** 2 + (az - bz) ** 2);

function laneOf(points: Point[]): Lane {
  const at = [0];
  for (let i = 1; i < points.length; i++) at.push(at[i - 1] + far(points[i - 1][0], points[i - 1][1], points[i][0], points[i][1]));
  return { points, at, len: at[at.length - 1] };
}
/** Where `d` metres along a path is, and which way it heads there. */
export function along(l: Lane, d: number): { x: number; z: number; dx: number; dz: number } {
  const to = Math.max(0, Math.min(l.len, d));
  let i = 1;
  while (i < l.at.length - 1 && l.at[i] < to) i++;
  const [a, b] = [l.points[i - 1], l.points[i]];
  const long = l.at[i] - l.at[i - 1];
  const k = (to - l.at[i - 1]) / long;
  return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, dx: (b[0] - a[0]) / long, dz: (b[1] - a[1]) / long };
}
/** How far a place is from the nearest bit of path. */
export function offPath(lanes: readonly Lane[], x: number, z: number): number {
  let best = Infinity;
  for (const l of lanes) {
    for (let i = 1; i < l.points.length; i++) {
      const [a, b] = [l.points[i - 1], l.points[i]];
      const [vx, vz] = [b[0] - a[0], b[1] - a[1]];
      const k = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz)));
      best = Math.min(best, far(x, z, a[0] + vx * k, a[1] + vz * k));
    }
  }
  return best;
}
/** Metres of path within `r` of a place: how good it is for a tower. */
export function covers(lanes: readonly Lane[], x: number, z: number, r: number): number {
  let n = 0;
  for (const l of lanes) for (let d = 0; d < l.len; d += 0.5) {
    const p = along(l, d);
    if (far(x, z, p.x, p.z) <= r) n += 0.5;
  }
  return n;
}

/** The best spots beside the paths, well apart, a few near every path. */
function padsOf(lanes: Lane[], bush: Point, n: number): Point[] {
  const spots: { p: Point; good: number }[] = [];
  for (let x = -16; x <= 16; x++) for (let z = -10; z <= 10; z++) {
    const off = offPath(lanes, x, z);
    if (off < 1.9 || off > 3.2 || far(x, z, bush[0], bush[1]) < 3.6) continue;
    spots.push({ p: [x, z], good: covers(lanes, x, z, 5.5) });
  }
  spots.sort((a, b) => b.good - a.good || a.p[0] - b.p[0] || a.p[1] - b.p[1]);
  const pads: Point[] = [];
  for (const s of spots) {
    if (pads.length >= n) break;
    if (pads.every((p) => far(p[0], p[1], s.p[0], s.p[1]) >= 4.1)) pads.push(s.p);
  }
  return pads;
}

/** A battle's waves: what is new comes early, then mixes; the budget grows with the battle and the wave. */
function wavesOf(lv: number, lanes: number): Wave[] {
  const r: [number] = [lv * 7331 + 17];
  const total = LONG[lv - 1];
  const known = FOE_KINDS.filter((k) => FOES[k].from <= lv && FOES[k].cost > 0);
  const fresh = known.filter((k) => FOES[k].from === lv || FOES[k].from === lv - 1);
  const golds = [0.3, 0.6, 0.95].map((k) => Math.min(total - 1, Math.floor(total * k)));
  return Array.from({ length: total }, (_, w) => {
    const boss = lv % PER_LAND === 0 && w === total - 1 ? BOSSES[landOf(lv)] : null;
    let budget = (24 + lv * 1.7) * (1 + w * 0.36) * (boss ? 0.6 : 1);
    const groups: Group[] = [];
    const parts = w === 0 ? 1 : Math.min(4, 2 + Math.floor(w / 3));
    for (let i = 0; i < parts; i++) {
      const kind = w > 0 && i === 0 && fresh.length ? fresh[w % fresh.length] : w === 0 ? (lv > 9 && lv % 2 ? 'ant' : 'nib') : known[Math.floor(random(r) * known.length)];
      const n = Math.max(1, Math.round(Math.min(budget, budget / (parts - i)) / FOES[kind].cost));
      budget -= n * FOES[kind].cost;
      const gap = Math.max(0.45, (FOES[kind].cost > 7 ? 2.4 : 1.15) - lv * 0.012 - w * 0.04);
      groups.push({ kind, n, every: Math.round(gap * 100) / 100, lane: (w + i) % lanes, from: i * 5 });
    }
    golds.forEach((g, i) => {
      if (g === w) groups.push({ kind: 'gold', n: 1, every: 1, lane: (w + i) % lanes, from: 7 + i * 3 });
    });
    if (boss) groups.push({ kind: boss, n: 1, every: 1, lane: w % lanes, from: 4 });
    return { groups, boss };
  });
}

/** The Long Night's wave `w` (from 1), a new one for every seed. */
export function nightWave(seed: number, w: number): Wave {
  const r: [number] = [(seed ^ (w * 40503)) >>> 0];
  const known = FOE_KINDS.filter((k) => FOES[k].cost > 0 && FOES[k].from <= 3 + w * 1.6);
  const boss = w % 6 === 0 ? BOSSES[(w / 6 - 1) % BOSSES.length] : null;
  let budget = (34 + w * 14) * (boss ? 0.6 : 1);
  const groups: Group[] = [];
  const parts = Math.min(5, 1 + Math.ceil(w / 3));
  for (let i = 0; i < parts; i++) {
    const kind = known[Math.floor(random(r) * known.length)];
    const n = Math.max(1, Math.round(budget / (parts - i) / FOES[kind].cost));
    budget -= n * FOES[kind].cost;
    groups.push({ kind, n: Math.min(24, n), every: Math.max(0.4, (FOES[kind].cost > 7 ? 2 : 1) - w * 0.02), lane: Math.floor(random(r) * Math.min(3, 1 + Math.floor(w / 2))), from: i * 4 });
  }
  if (w % 3 === 2) groups.push({ kind: 'gold', n: 1, every: 1, lane: 0, from: 8 });
  if (boss) groups.push({ kind: boss, n: 1, every: 1, lane: w % 2, from: 4 });
  return { groups, boss };
}

const kept = new Map<number, Ground>();
export function groundOf(lv: number): Ground {
  const had = kept.get(lv);
  if (had) return had;
  const [plan, flip] = lv === NIGHT ? [NIGHT_PLAN, 0] : [PLANS[MAPS[lv - 1][0]], MAPS[lv - 1][1]];
  const turn = ([x, z]: Point): Point => [flip & 1 ? -x : x, flip & 2 ? -z : z];
  const bush = turn(plan.bush);
  const lanes = plan.ways.map((w) => laneOf([...w.map(turn), bush]));
  const g: Ground = {
    lv, land: landOf(lv), name: levelName(lv), bush, lanes, towers: towersIn(lv),
    pads: padsOf(lanes, bush, lv === NIGHT ? 14 : Math.min(13, 7 + Math.floor(lv / 5) + lanes.length)),
    waves: lv === NIGHT ? [] : wavesOf(lv, lanes.length),
  };
  kept.set(lv, g);
  return g;
}
export const waveCount = (lv: number) => (lv === NIGHT ? NIGHT_WAVES : LONG[lv - 1]);
export const waveOf = (g: Ground, seed: number, w: number): Wave => (g.lv === NIGHT ? nightWave(seed, w) : g.waves[w - 1]);
/** The waves with a Golden Beetle: a battle always has all of them. */
export const goldsIn = (g: Ground) => g.waves.reduce((n, w) => n + w.groups.filter((x) => x.kind === 'gold').length, 0) || GOLDS;
