/**
 * Falcon Flight's 40 waves (docs/FALCON-PLAN.md section 2 for 1 to 12, the Far Islands 13 to 40 in
 * docs/plans/falcon-areas/PLAN.md) and `buildCourse`, which turns one wave into the flat, sorted
 * lists the engine plays. A wave is a fixed script (the same every time, so a pupil can learn it): air spawns at a time in
 * seconds, ground objects at a world distance, and on the boss waves (4, 8, 12) a boss that arrives at `boss.at` seconds.
 * Written by loops over a few helper shapes (a line of drones, a pair of lines) so the waves stay easy to tune; nothing
 * here is random.
 *
 * Exports (keep stable):
 *   Prize, SpawnDef, GroundDef, HazardDef, WaveDef, Sector, WAVES, SECTORS, FAR_FROM, waveById(id), waveByN(n)
 *   Course, CourseSpawn, CourseHazard, buildCourse(def, gentle?) -> Course, maxCrates(course) (also from maths.ts)
 *
 * Course: { def, gentle, spawns (sorted by step), ground (sorted by worldY), hazards (sorted by step), lengthSteps, quietSteps, bossStep, shotScale
 * (the wave's shot speed × 0.7 when gentle), damageScale (0.5 when gentle), crateCount, mode, rush, checkpointEvery, maxSteps } (the last
 * four are for the modes in modes.ts; a wave has mode null).
 */
import { GENTLE_DAMAGE, GENTLE_SHOT, MAX_FLIGHT_STEPS, PATH_DRIFT, STEPS_PER_SECOND, type BossKind, type EnemyKind, type GroundKind, type HazardKind } from './config';

export type Prize = 'guns' | 'shield' | 'bomb';
export type Path = 'down' | 'left' | 'right';

/** One thing (or a line of `count` things, `gap` seconds apart, each `dx` further along x) arriving from the top at `at` seconds. */
export interface SpawnDef {
  at: number;
  kind: EnemyKind;
  x: number;
  path?: Path;
  count?: number;
  gap?: number;
  dx?: number;
  /** A crate's prize. */
  prize?: Prize;
  /** Comes up from the bottom edge (after a warning) instead of down from the top: drones, zigzags, kites and lanterns. */
  from?: 'below';
}
/**
 * A hazard (the Far Islands), or `count` of them `gap` seconds apart, each `dx` further along x, starting at `at` seconds. `y` is
 * where it sits on the screen (whirlpool, wind band, dust devil, cannon row), `dir` which way it pushes, moves or fires (1 right,
 * −1 left).
 */
export interface HazardDef {
  at: number;
  kind: HazardKind;
  x: number;
  y?: number;
  dir?: 1 | -1;
  count?: number;
  gap?: number;
  dx?: number;
}
/** A ground thing at a world distance: it reaches the top of the screen when the scroll reaches `worldY`. */
export interface GroundDef {
  worldY: number;
  kind: GroundKind;
  x: number;
}
/** 1 to 3 the Home Islands, 4 to 10 the Far Islands. */
export type Sector = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export interface WaveDef {
  n: number;
  id: string;
  name: string;
  sector: Sector;
  /** Seconds the wave lasts (the scroll reaches its end). On boss waves it is only the plan's rough length: the boss comes at `boss.at`, the scroll stops, and the wave ends when the boss falls. */
  length: number;
  crates: number;
  /** The new thing this wave teaches (plan section 2). */
  news: string;
  /** Seconds at the start with no enemy shots (wave 1: 20). */
  quiet: number;
  /** Enemy shot speed × this (waves get a little faster). */
  shotSpeed: number;
  spawns: readonly SpawnDef[];
  ground: readonly GroundDef[];
  boss?: { kind: BossKind; at: number };
  hazards?: readonly HazardDef[];
  /** Night (Moonlight Bay): the screen is dark except around the plane, lanterns and searchlights (drawing only). */
  dark?: boolean;
}

export const SECTORS = [
  'Sunny Bay', 'Bush Ranges', 'Fire Mountain',
  'Kelp Coast', 'Thunder Plains', 'Frozen South', 'Red Canyon', 'Scrap City', 'Moonlight Bay', 'Swarm Sky Fortress',
] as const;
/** The first wave of the Far Islands (beating the Scrap King on wave 12 opens it). */
export const FAR_FROM = 13;

// ---- shapes --------------------------------------------------------------------------------------------------------------

const D = (at: number, kind: EnemyKind, x: number, extra: Partial<SpawnDef> = {}): SpawnDef => ({ at, kind, x, ...extra });
const G = (worldY: number, kind: GroundDef['kind'], x: number): GroundDef => ({ worldY, kind, x });
const H = (at: number, kind: HazardKind, x: number, extra: Partial<HazardDef> = {}): HazardDef => ({ at, kind, x, ...extra });
/** Robots from below. */
const up = (at: number, kind: EnemyKind, x: number, count = 1, gap = 0.7, dx = 0): SpawnDef => D(at, kind, clampX(x), { count, gap, dx, from: 'below' });
const clampX = (x: number) => Math.max(0.9, Math.min(8.1, x));
/** Calls `f(i, at)` for at = from, from + gap, … up to `to`, and joins what it makes. */
const rep = (from: number, to: number, gap: number, f: (i: number, at: number) => SpawnDef[]): SpawnDef[] => {
  const out: SpawnDef[] = [];
  for (let i = 0, at = from; at <= to + 1e-9; i++, at += gap) out.push(...f(i, at));
  return out;
};
const XS = [2.5, 6.5, 4.5, 1.8, 7.2, 3.4, 5.6, 2.0, 6.0, 4.0];
const xAt = (i: number, shift = 0) => XS[(i + shift) % XS.length];
/** A line of drones (or `kind`) straight down. */
const line = (at: number, kind: EnemyKind, x: number, count: number, gap: number, extra: Partial<SpawnDef> = {}) => D(at, kind, clampX(x), { count, gap, ...extra });
/** Two lines either side of x. */
const pair = (at: number, kind: EnemyKind, x: number, spread: number, count: number, gap: number): SpawnDef[] => [
  line(at, kind, x - spread, count, gap), line(at, kind, x + spread, count, gap),
];
/** A diagonal line starting at x, moving `dx` each. */
const slant = (at: number, kind: EnemyKind, x: number, count: number, gap: number, dx: number) => D(at, kind, clampX(x), { count, gap, dx });
const crate = (at: number, x: number, prize: Prize): SpawnDef => D(at, 'crate', x, { prize });
/** Ground things along the scroll: from, to, every. */
const along = (from: number, to: number, every: number, f: (i: number, y: number) => GroundDef[]): GroundDef[] => {
  const out: GroundDef[] = [];
  for (let i = 0, y = from; y <= to; i++, y += every) out.push(...f(i, y));
  return out;
};

// ---- the waves -----------------------------------------------------------------------------------------------------------

const W1: WaveDef = {
  n: 1, id: '1', name: 'First Flight', sector: 1, length: 80, crates: 3, quiet: 20, shotSpeed: 0.9,
  news: 'Guided first go: drones that fly straight down, no shots for 20 seconds',
  spawns: [
    ...rep(2, 76, 3.8, (i, at) => (i % 4 === 3 ? pair(at, 'drone', 4.5, 1.8, 3, 0.8) : [line(at, 'drone', xAt(i), 3, 0.8)])),
    ...rep(26, 70, 14, (i, at) => [D(at, 'shooter', i % 2 === 0 ? 2.5 : 6.5)]),
    crate(12, 4.5, 'guns'), crate(34, 6, 'shield'), crate(58, 3, 'bomb'),
  ],
  ground: [],
};

const W2: WaveDef = {
  n: 2, id: '2', name: 'Beach Patrol', sector: 1, length: 90, crates: 3, quiet: 6, shotSpeed: 0.9,
  news: 'Zigzag drones and the first slow shots',
  spawns: [
    ...rep(2, 84, 4.4, (i, at) => (i % 3 === 0 ? [line(at, 'drone', xAt(i), 3, 0.8)] : i % 3 === 1 ? [line(at, 'zig', xAt(i, 2), 4, 0.6)] : pair(at, 'drone', 4.5, 2.2, 2, 0.9))),
    ...rep(12, 80, 12, (i, at) => [D(at, 'shooter', i % 2 === 0 ? 6.5 : 2.5)]),
    crate(16, 3, 'guns'), crate(42, 6, 'shield'), crate(68, 4.5, 'bomb'),
  ],
  ground: [],
};

const W3: WaveDef = {
  n: 3, id: '3', name: 'Harbour Run', sector: 1, length: 100, crates: 3, quiet: 6, shotSpeed: 0.95,
  news: 'Ground tanks on the beach and boats on the water',
  spawns: [
    ...rep(2, 94, 5, (i, at) => (i % 3 === 0 ? [line(at, 'zig', xAt(i), 4, 0.6)] : i % 3 === 1 ? [line(at, 'drone', xAt(i, 3), 3, 0.8)] : pair(at, 'zig', 4.5, 2, 3, 0.7))),
    ...rep(16, 90, 18, (i, at) => [D(at, 'shooter', xAt(i, 4))]),
    crate(18, 6, 'guns'), crate(50, 3, 'shield'), crate(80, 4.5, 'bomb'),
  ],
  ground: [
    ...along(14, 190, 22, (i, y) => [G(y, 'tank', i % 2 === 0 ? 3.2 : 5.8)]),
    ...along(24, 190, 26, (i, y) => [G(y, 'boat', i % 2 === 0 ? 1.5 : 7.5)]),
  ],
};

const W4: WaveDef = {
  n: 4, id: '4', name: 'Boss: Crab-Tank', sector: 1, length: 110, crates: 4, quiet: 6, shotSpeed: 1,
  news: 'A big crab robot with two claw guns and a core',
  spawns: [
    ...rep(2, 64, 5, (i, at) => (i % 3 === 0 ? [line(at, 'zig', xAt(i), 4, 0.6)] : i % 3 === 1 ? [line(at, 'drone', xAt(i, 3), 3, 0.8)] : pair(at, 'zig', 4.5, 2.2, 3, 0.7))),
    ...rep(14, 60, 15, (i, at) => [D(at, 'shooter', xAt(i, 1))]),
    crate(10, 4.5, 'guns'), crate(24, 7, 'shield'), crate(40, 2, 'bomb'), crate(56, 4.5, 'guns'),
  ],
  ground: [...along(14, 90, 24, (i, y) => [G(y, 'tank', i % 2 === 0 ? 3 : 6)]), ...along(26, 90, 30, (i, y) => [G(y, 'boat', i % 2 === 0 ? 7.5 : 1.5)])],
  boss: { kind: 'crab', at: 72 },
};

const W5: WaveDef = {
  n: 5, id: '5', name: 'River Valley', sector: 2, length: 100, crates: 3, quiet: 4, shotSpeed: 1,
  news: 'Turrets in the bush that aim at you',
  spawns: [
    ...rep(2, 94, 5, (i, at) => (i % 3 === 0 ? [line(at, 'zig', xAt(i), 4, 0.6)] : i % 3 === 1 ? [line(at, 'drone', xAt(i, 3), 4, 0.7)] : [slant(at, 'drone', xAt(i, 5) < 4.5 ? 1.5 : 7.5, 5, 0.55, xAt(i, 5) < 4.5 ? 1.1 : -1.1)])),
    ...rep(14, 90, 16, (i, at) => [D(at, 'shooter', xAt(i, 6))]),
    crate(20, 4.5, 'guns'), crate(52, 6.5, 'shield'), crate(82, 2.5, 'bomb'),
  ],
  ground: along(12, 190, 12, (i, y) => [G(y, 'turret', [2, 7, 4.5, 1.2, 7.8, 3.2, 5.8][i % 7])]),
};

const W6: WaveDef = {
  n: 6, id: '6', name: 'Waterfall Gorge', sector: 2, length: 110, crates: 3, quiet: 4, shotSpeed: 1.05,
  news: 'Diving drones and fans of 3 shots',
  spawns: [
    ...rep(2, 104, 5.5, (i, at) => (i % 3 === 0 ? [line(at, 'diver', xAt(i), 3, 1.1)] : i % 3 === 1 ? [line(at, 'zig', xAt(i, 2), 4, 0.6)] : pair(at, 'drone', 4.5, 2.4, 3, 0.8))),
    ...rep(14, 100, 17, (i, at) => [D(at, 'shooter', xAt(i, 8))]),
    crate(22, 3.5, 'guns'), crate(56, 6, 'shield'), crate(90, 4.5, 'bomb'),
  ],
  ground: along(16, 210, 16, (i, y) => [G(y, 'turret', [3, 6.5, 1.5, 7.5, 4.5][i % 5])]),
};

const W7: WaveDef = {
  n: 7, id: '7', name: 'Cloud Forest', sector: 2, length: 110, crates: 4, quiet: 4, shotSpeed: 1.05,
  news: 'Mines that burst into rings of shots',
  spawns: [
    ...rep(2, 104, 5.5, (i, at) => (i % 3 === 0 ? [line(at, 'mine', xAt(i), 2, 2.4)] : i % 3 === 1 ? [line(at, 'zig', xAt(i, 4), 4, 0.6)] : [line(at, 'diver', xAt(i, 1), 2, 1.2), line(at + 1, 'drone', xAt(i, 6), 3, 0.8)])),
    ...rep(14, 100, 20, (i, at) => [D(at, 'shooter', xAt(i, 2))]),
    crate(14, 4.5, 'guns'), crate(40, 2.5, 'shield'), crate(66, 6.5, 'bomb'), crate(92, 4.5, 'guns'),
  ],
  ground: along(20, 200, 24, (i, y) => [G(y, 'turret', i % 2 === 0 ? 2 : 7)]),
};

const W8: WaveDef = {
  n: 8, id: '8', name: 'Boss: Junk Moa', sector: 2, length: 120, crates: 4, quiet: 4, shotSpeed: 1.05,
  news: 'A walking giant bird robot: legs, wings and a core',
  spawns: [
    ...rep(2, 72, 5.5, (i, at) => (i % 3 === 0 ? [line(at, 'mine', xAt(i), 2, 2.6)] : i % 3 === 1 ? [line(at, 'zig', xAt(i, 4), 4, 0.6)] : [line(at, 'diver', xAt(i, 1), 2, 1.2), line(at + 1, 'drone', xAt(i, 6), 3, 0.8)])),
    ...rep(14, 70, 18, (i, at) => [D(at, 'shooter', xAt(i, 3))]),
    crate(10, 4.5, 'guns'), crate(26, 7, 'shield'), crate(46, 2, 'bomb'), crate(62, 4.5, 'guns'),
  ],
  ground: along(20, 100, 22, (i, y) => [G(y, 'tank', i % 2 === 0 ? 2.5 : 6.5)]),
  boss: { kind: 'moa', at: 80 },
};

const W9: WaveDef = {
  n: 9, id: '9', name: 'Ash Plains', sector: 3, length: 110, crates: 4, quiet: 4, shotSpeed: 1.1,
  news: 'Heavy carriers that launch small drones',
  spawns: [
    ...rep(10, 100, 26, (i, at) => [D(at, 'carrier', i % 2 === 0 ? 3 : 6)]),
    ...rep(2, 104, 5.5, (i, at) => (i % 3 === 0 ? [line(at, 'zig', xAt(i), 4, 0.6)] : i % 3 === 1 ? [line(at, 'diver', xAt(i, 3), 3, 1)] : pair(at, 'drone', 4.5, 2.4, 3, 0.8))),
    ...rep(18, 98, 22, (i, at) => [D(at, 'shooter', xAt(i, 5))]),
    crate(16, 4.5, 'guns'), crate(44, 7, 'shield'), crate(70, 2, 'bomb'), crate(96, 4.5, 'guns'),
  ],
  ground: along(18, 200, 20, (i, y) => [G(y, i % 3 === 2 ? 'tank' : 'turret', [2.5, 6.5, 4.5, 1.5, 7.5][i % 5])]),
};

const W10: WaveDef = {
  n: 10, id: '10', name: 'Snow Peak', sector: 3, length: 120, crates: 4, quiet: 3, shotSpeed: 1.15,
  news: 'Faster mixed squads and crossfire',
  spawns: [
    ...rep(2, 114, 5, (i, at) => (i % 4 === 0 ? [line(at, 'zig', xAt(i), 4, 0.5), line(at + 2, 'diver', xAt(i, 4), 3, 0.9)] : i % 4 === 1 ? pair(at, 'drone', 4.5, 2.6, 4, 0.6) : i % 4 === 2 ? [line(at, 'mine', xAt(i), 2, 2.2), line(at + 1, 'zig', xAt(i, 6), 4, 0.6)] : [line(at, 'diver', xAt(i, 2), 3, 0.9)])),
    ...rep(12, 110, 15, (_i, at) => [D(at, 'shooter', 1.5), D(at + 2, 'shooter', 7.5)]),
    ...rep(20, 100, 40, (i, at) => [D(at, 'carrier', i % 2 === 0 ? 3.5 : 5.5)]),
    crate(18, 4.5, 'guns'), crate(48, 2, 'shield'), crate(80, 7, 'bomb'), crate(106, 4.5, 'guns'),
  ],
  ground: along(16, 230, 18, (i, y) => [G(y, i % 2 === 0 ? 'turret' : 'tank', [2.5, 6.5, 4.5, 1.5, 7.5][i % 5])]),
};

const W11: WaveDef = {
  n: 11, id: '11', name: 'Lava Lake', sector: 3, length: 120, crates: 4, quiet: 3, shotSpeed: 1.15,
  news: 'Everything at once, with short breathers',
  spawns: [
    // Fifteen seconds of squads, then a short breather, over and over.
    ...rep(2, 112, 15, (i, at) => [
      line(at, 'zig', xAt(i), 4, 0.5), line(at + 2, 'diver', xAt(i, 3), 3, 0.9), line(at + 4, 'mine', xAt(i, 5), 2, 2),
      D(at + 5, 'shooter', xAt(i, 7)), ...pair(at + 7, 'drone', 4.5, 2.5, 3, 0.7), D(at + 8, 'carrier', xAt(i, 2) < 4.5 ? 6 : 3),
    ]),
    crate(18, 4.5, 'guns'), crate(48, 7, 'shield'), crate(78, 2, 'bomb'), crate(108, 4.5, 'guns'),
  ],
  ground: along(16, 230, 15, (i, y) => [G(y, i % 3 === 0 ? 'tank' : i % 3 === 1 ? 'turret' : 'boat', [2.5, 6.5, 4.5, 1.5, 7.5][i % 5])]),
};

const W12: WaveDef = {
  n: 12, id: '12', name: 'Boss: Scrap King', sector: 3, length: 140, crates: 4, quiet: 3, shotSpeed: 1.15,
  news: 'The Swarm’s flying fortress, in 3 phases',
  spawns: [
    ...rep(2, 84, 5.5, (i, at) => (i % 4 === 0 ? [line(at, 'zig', xAt(i), 4, 0.5), line(at + 2, 'diver', xAt(i, 4), 3, 0.9)] : i % 4 === 1 ? pair(at, 'drone', 4.5, 2.6, 4, 0.6) : i % 4 === 2 ? [line(at, 'mine', xAt(i), 2, 2.2), line(at + 1, 'zig', xAt(i, 6), 4, 0.6)] : [line(at, 'diver', xAt(i, 2), 3, 0.9)])),
    ...rep(12, 80, 17, (i, at) => [D(at, 'shooter', xAt(i, 1))]),
    ...rep(24, 70, 46, (i, at) => [D(at, 'carrier', i % 2 === 0 ? 3.5 : 5.5)]),
    crate(14, 4.5, 'guns'), crate(36, 7, 'shield'), crate(58, 2, 'bomb'), crate(78, 4.5, 'guns'),
  ],
  ground: along(16, 130, 18, (i, y) => [G(y, i % 2 === 0 ? 'turret' : 'tank', [2.5, 6.5, 4.5, 1.5, 7.5][i % 5])]),
  boss: { kind: 'king', at: 92 },
};

// ---- the Far Islands (docs/plans/falcon-areas/PLAN.md): 7 areas of 3 waves and a boss ------------------------------------------

/** Hazards along the wave: calls `f(i, at)` every `gap` seconds from `from` to `to`. */
const hz = (from: number, to: number, gap: number, f: (i: number, at: number) => HazardDef[]): HazardDef[] => {
  const out: HazardDef[] = [];
  for (let i = 0, at = from; at <= to + 1e-9; i++, at += gap) out.push(...f(i, at));
  return out;
};
/** The Home Islands' robots as background squads (four shapes in turn, `shift` picks where to start). */
const squads = (from: number, to: number, gap: number, shift = 0): SpawnDef[] =>
  rep(from, to, gap, (i, at) => {
    switch ((i + shift) % 4) {
      case 0: return [line(at, 'zig', xAt(i), 4, 0.5), line(at + 2, 'diver', xAt(i, 4), 2, 0.9)];
      case 1: return pair(at, 'drone', 4.5, 2.6, 3, 0.6);
      case 2: return [line(at, 'mine', xAt(i), 2, 2.2), line(at + 1, 'zig', xAt(i, 6), 3, 0.6)];
      default: return [line(at, 'diver', xAt(i, 2), 3, 0.9)];
    }
  });
const shooters = (from: number, to: number, gap: number, shift = 0): SpawnDef[] => rep(from, to, gap, (i, at) => [D(at, 'shooter', xAt(i, shift))]);
const FIELD_W_DEV = 8.8;
const SIDES = [2.2, 6.8, 4.5, 1.6, 7.4, 3.4, 5.6] as const;
const side = (i: number, shift = 0) => SIDES[(i + shift) % SIDES.length];

// Kelp Coast: bubble subs and whirlpools.
const W13: WaveDef = {
  n: 13, id: '13', name: 'Kelp Shallows', sector: 4, length: 110, crates: 3, quiet: 4, shotSpeed: 1.1,
  news: 'Bubble subs dive and come up. Shoot them while they are up!',
  spawns: [...squads(2, 104, 6), ...shooters(14, 100, 20, 1), crate(16, 4.5, 'guns'), crate(48, 6.5, 'shield'), crate(82, 2.5, 'bomb')],
  ground: [...along(14, 200, 13, (i, y) => [G(y, 'sub', side(i))]), ...along(34, 200, 34, (i, y) => [G(y, 'boat', i % 2 === 0 ? 7.4 : 1.6)])],
};
const W14: WaveDef = {
  n: 14, id: '14', name: 'Whale Road', sector: 4, length: 115, crates: 3, quiet: 4, shotSpeed: 1.1,
  news: 'Whirlpools pull your plane. Fly out of the swirl!',
  spawns: [...squads(2, 108, 6, 1), ...shooters(16, 104, 22, 3), crate(18, 4.5, 'guns'), crate(52, 2.5, 'shield'), crate(86, 6.5, 'bomb')],
  ground: along(16, 210, 17, (i, y) => [G(y, 'sub', side(i, 2))]),
  hazards: hz(10, 100, 15, (i, at) => [H(at, 'whirlpool', i % 2 === 0 ? 2.6 : 6.4, { y: 1.5 + (i % 3) })]),
};
const W15: WaveDef = {
  n: 15, id: '15', name: 'Shipwreck Reef', sector: 4, length: 120, crates: 4, quiet: 3, shotSpeed: 1.12,
  news: 'Subs and whirlpools around the old shipwrecks',
  spawns: [
    ...squads(2, 112, 6, 2), ...shooters(14, 110, 24, 5), ...rep(30, 100, 35, (i, at) => [D(at, 'carrier', i % 2 === 0 ? 3.2 : 5.8)]),
    crate(14, 4.5, 'guns'), crate(42, 6.5, 'shield'), crate(70, 2.5, 'bomb'), crate(98, 4.5, 'guns'),
  ],
  ground: [...along(14, 220, 12, (i, y) => [G(y, 'sub', side(i, 4))]), ...along(26, 220, 28, (i, y) => [G(y, 'boat', i % 2 === 0 ? 1.6 : 7.4)])],
  hazards: hz(18, 108, 18, (i, at) => [H(at, 'whirlpool', i % 2 === 0 ? 6.4 : 2.6, { y: 2 + (i % 2) })]),
};
const W16: WaveDef = {
  n: 16, id: '16', name: 'Boss: Iron Octopus', sector: 4, length: 125, crates: 4, quiet: 3, shotSpeed: 1.12,
  news: 'The Iron Octopus: its arms rise one at a time, then the head',
  spawns: [...squads(2, 72, 6, 3), ...shooters(14, 70, 20, 2), crate(10, 4.5, 'guns'), crate(28, 7, 'shield'), crate(48, 2, 'bomb'), crate(64, 4.5, 'guns')],
  ground: along(16, 110, 15, (i, y) => [G(y, 'sub', side(i, 1))]),
  hazards: hz(20, 60, 20, (i, at) => [H(at, 'whirlpool', i % 2 === 0 ? 2.6 : 6.4)]),
  boss: { kind: 'octopus', at: 80 },
};

// Thunder Plains: spark kites, robots from below, lightning.
const W17: WaveDef = {
  n: 17, id: '17', name: 'Storm Front', sector: 5, length: 115, crates: 3, quiet: 3, shotSpeed: 1.15,
  news: 'Spark kites leave a crackle trail. Don’t touch it!',
  spawns: [
    ...squads(2, 108, 7, 1), ...rep(8, 106, 9, (i, at) => [line(at, 'kite', xAt(i, 3), 2, 1.2)]), ...shooters(16, 104, 22),
    crate(18, 4.5, 'guns'), crate(52, 6.5, 'shield'), crate(88, 2.5, 'bomb'),
  ],
  ground: along(20, 210, 22, (i, y) => [G(y, i % 2 === 0 ? 'turret' : 'tank', side(i))]),
};
const W18: WaveDef = {
  n: 18, id: '18', name: 'Hail Alley', sector: 5, length: 115, crates: 3, quiet: 3, shotSpeed: 1.15,
  news: 'Robots sneak up from below. Watch the bottom edge!',
  spawns: [
    ...squads(2, 108, 7, 2), ...rep(10, 104, 11, (i, at) => [up(at, i % 3 === 2 ? 'kite' : 'drone', side(i, 1), 3, 0.7)]),
    ...rep(14, 100, 16, (i, at) => [line(at, 'kite', xAt(i, 5), 2, 1.2)]), ...shooters(20, 100, 24, 4),
    crate(16, 4.5, 'guns'), crate(50, 2.5, 'shield'), crate(84, 6.5, 'bomb'),
  ],
  ground: along(20, 210, 22, (i, y) => [G(y, 'turret', side(i, 3))]),
};
const W19: WaveDef = {
  n: 19, id: '19', name: 'Lightning Field', sector: 5, length: 120, crates: 4, quiet: 3, shotSpeed: 1.17,
  news: 'Lightning flashes for a second, then strikes. Move away!',
  spawns: [
    ...squads(2, 112, 7, 3), ...rep(10, 108, 14, (i, at) => [line(at, 'kite', xAt(i, 1), 2, 1.2)]), ...rep(20, 104, 21, (i, at) => [up(at, 'drone', side(i, 2), 3, 0.7)]),
    ...shooters(16, 108, 23, 2), crate(14, 4.5, 'guns'), crate(42, 6.5, 'shield'), crate(70, 2.5, 'bomb'), crate(98, 4.5, 'guns'),
  ],
  ground: along(20, 220, 20, (i, y) => [G(y, i % 2 === 0 ? 'tank' : 'turret', side(i, 5))]),
  hazards: hz(9, 110, 6.5, (i, at) => [H(at, 'lightning', [2.2, 6.6, 4.4, 1.4, 7.6, 3.2, 5.6][i % 7])]),
};
const W20: WaveDef = {
  n: 20, id: '20', name: 'Boss: Storm Kite', sector: 5, length: 125, crates: 4, quiet: 3, shotSpeed: 1.17,
  news: 'The Storm Kite drops lightning where you fly',
  spawns: [
    ...squads(2, 72, 7), ...rep(8, 70, 13, (i, at) => [line(at, 'kite', xAt(i, 2), 2, 1.2)]), ...rep(16, 70, 18, (i, at) => [up(at, 'drone', side(i), 3, 0.7)]),
    ...shooters(14, 70, 20, 1), crate(10, 4.5, 'guns'), crate(28, 7, 'shield'), crate(48, 2, 'bomb'), crate(64, 4.5, 'guns'),
  ],
  ground: along(20, 110, 22, (i, y) => [G(y, 'turret', side(i, 2))]),
  hazards: hz(12, 70, 9, (i, at) => [H(at, 'lightning', [6.6, 2.2, 4.4, 7.6, 1.4][i % 5])]),
  boss: { kind: 'stormkite', at: 80 },
};

// Frozen South: ice skaters and sideways wind.
const W21: WaveDef = {
  n: 21, id: '21', name: 'Pack Ice', sector: 6, length: 115, crates: 3, quiet: 3, shotSpeed: 1.18,
  news: 'Ice skaters slide fast from side to side',
  spawns: [...squads(2, 108, 6.5, 1), ...shooters(14, 104, 20, 6), ...rep(26, 100, 25, (i, at) => [up(at, 'zig', side(i), 3, 0.7)]), crate(18, 4.5, 'guns'), crate(52, 6.5, 'shield'), crate(86, 2.5, 'bomb')],
  ground: along(12, 210, 12, (i, y) => [G(y, i % 4 === 3 ? 'turret' : 'skater', side(i, 1))]),
};
const W22: WaveDef = {
  n: 22, id: '22', name: 'Penguin Point', sector: 6, length: 115, crates: 3, quiet: 3, shotSpeed: 1.18,
  news: 'Snowy wind pushes your plane sideways',
  spawns: [...squads(2, 108, 6.5, 2), ...shooters(16, 104, 21, 3), ...rep(20, 100, 20, (i, at) => [up(at, 'drone', side(i, 3), 3, 0.7)]), crate(16, 4.5, 'guns'), crate(50, 2.5, 'shield'), crate(84, 6.5, 'bomb')],
  ground: along(16, 210, 16, (i, y) => [G(y, 'skater', side(i, 4))]),
  hazards: hz(10, 104, 9, (i, at) => [H(at, 'wind', 0, { y: [12, 9, 13.5, 7][i % 4], dir: i % 2 === 0 ? 1 : -1 })]),
};
const W23: WaveDef = {
  n: 23, id: '23', name: 'Ice Shelf', sector: 6, length: 120, crates: 4, quiet: 3, shotSpeed: 1.2,
  news: 'Skaters, wind and robots from below, all on the ice shelf',
  spawns: [
    ...squads(2, 112, 6.5, 3), ...shooters(14, 108, 20, 5), ...rep(12, 108, 13, (i, at) => [up(at, i % 2 === 0 ? 'drone' : 'kite', side(i, 5), 3, 0.7)]),
    ...rep(30, 100, 35, (i, at) => [D(at, 'carrier', i % 2 === 0 ? 5.8 : 3.2)]),
    crate(14, 4.5, 'guns'), crate(42, 6.5, 'shield'), crate(70, 2.5, 'bomb'), crate(98, 4.5, 'guns'),
  ],
  ground: along(12, 220, 13, (i, y) => [G(y, i % 3 === 2 ? 'turret' : 'skater', side(i, 6))]),
  hazards: hz(14, 108, 12, (i, at) => [H(at, 'wind', 0, { y: [11, 13.5, 8][i % 3], dir: i % 2 === 0 ? -1 : 1 })]),
};
const W24: WaveDef = {
  n: 24, id: '24', name: 'Boss: Walrus Plough', sector: 6, length: 125, crates: 4, quiet: 3, shotSpeed: 1.2,
  news: 'The Walrus Plough slides about and sprays snowballs',
  spawns: [...squads(2, 72, 6.5), ...shooters(14, 70, 19, 4), ...rep(18, 70, 17, (i, at) => [up(at, 'drone', side(i, 2), 3, 0.7)]), crate(10, 4.5, 'guns'), crate(28, 7, 'shield'), crate(48, 2, 'bomb'), crate(64, 4.5, 'guns')],
  ground: along(14, 110, 14, (i, y) => [G(y, 'skater', side(i, 3))]),
  hazards: hz(20, 66, 15, (i, at) => [H(at, 'wind', 0, { y: 12, dir: i % 2 === 0 ? 1 : -1 })]),
  boss: { kind: 'walrus', at: 82 },
};

// Red Canyon: burrowers and dust devils.
const W25: WaveDef = {
  n: 25, id: '25', name: 'Dust Devils', sector: 7, length: 115, crates: 3, quiet: 3, shotSpeed: 1.2,
  news: 'Dust devils spin across the canyon and push you',
  spawns: [...squads(2, 108, 6.5, 1), ...shooters(14, 104, 19, 2), ...rep(22, 100, 19, (i, at) => [up(at, 'zig', side(i, 4), 3, 0.7)]), crate(18, 4.5, 'guns'), crate(52, 6.5, 'shield'), crate(86, 2.5, 'bomb')],
  ground: along(16, 210, 16, (i, y) => [G(y, i % 2 === 0 ? 'tank' : 'turret', side(i, 2))]),
  hazards: hz(8, 104, 8, (i, at) => [H(at, 'devil', i % 2 === 0 ? 0.2 : FIELD_W_DEV, { y: [5, 9, 7, 11][i % 4], dir: i % 2 === 0 ? 1 : -1 })]),
};
const W26: WaveDef = {
  n: 26, id: '26', name: 'Canyon Run', sector: 7, length: 115, crates: 3, quiet: 3, shotSpeed: 1.22,
  news: 'Burrowers pop out of the sand, fire once, then hide',
  spawns: [...squads(2, 108, 6.5, 2), ...shooters(16, 104, 20, 5), ...rep(14, 100, 16, (i, at) => [up(at, 'drone', side(i, 1), 3, 0.7)]), crate(16, 4.5, 'guns'), crate(50, 2.5, 'shield'), crate(84, 6.5, 'bomb')],
  ground: along(10, 210, 9, (i, y) => [G(y, i % 4 === 3 ? 'tank' : 'burrower', side(i, 3))]),
};
const W27: WaveDef = {
  n: 27, id: '27', name: 'Oasis Raid', sector: 7, length: 120, crates: 4, quiet: 3, shotSpeed: 1.22,
  news: 'Burrowers and dust devils around the oasis',
  spawns: [
    ...squads(2, 112, 6.5, 3), ...shooters(14, 108, 21, 1), ...rep(12, 108, 15, (i, at) => [up(at, i % 2 === 0 ? 'kite' : 'drone', side(i, 6), 3, 0.7)]),
    ...rep(30, 100, 35, (i, at) => [D(at, 'carrier', i % 2 === 0 ? 3.2 : 5.8)]),
    crate(14, 4.5, 'guns'), crate(42, 6.5, 'shield'), crate(70, 2.5, 'bomb'), crate(98, 4.5, 'guns'),
  ],
  ground: along(10, 220, 11, (i, y) => [G(y, i % 3 === 2 ? 'skater' : 'burrower', side(i, 4))]),
  hazards: hz(12, 108, 11, (i, at) => [H(at, 'devil', i % 2 === 0 ? FIELD_W_DEV : 0.2, { y: [8, 5, 11][i % 3], dir: i % 2 === 0 ? -1 : 1 })]),
};
const W28: WaveDef = {
  n: 28, id: '28', name: 'Boss: Sand Drill', sector: 7, length: 130, crates: 4, quiet: 3, shotSpeed: 1.22,
  news: 'The Sand Drill dives under and bursts up somewhere else',
  spawns: [...squads(2, 74, 6.5), ...shooters(14, 72, 19, 3), ...rep(16, 72, 16, (i, at) => [up(at, 'drone', side(i, 5), 3, 0.7)]), crate(10, 4.5, 'guns'), crate(28, 7, 'shield'), crate(48, 2, 'bomb'), crate(66, 4.5, 'guns')],
  ground: along(10, 115, 12, (i, y) => [G(y, 'burrower', side(i, 2))]),
  hazards: hz(16, 70, 14, (i, at) => [H(at, 'devil', i % 2 === 0 ? 0.2 : FIELD_W_DEV, { y: 7, dir: i % 2 === 0 ? 1 : -1 })]),
  boss: { kind: 'drill', at: 84 },
};

// Scrap City: fix-it drones and chimney sparks.
const W29: WaveDef = {
  n: 29, id: '29', name: 'Conveyor Yard', sector: 8, length: 120, crates: 3, quiet: 3, shotSpeed: 1.24,
  news: 'Fix-it drones mend hurt robots. Pop them first!',
  spawns: [
    ...squads(2, 112, 6.5, 1), ...shooters(14, 108, 18, 4), ...rep(10, 104, 14, (i, at) => [D(at, 'fixer', side(i, 2))]),
    ...rep(30, 100, 35, (i, at) => [D(at, 'carrier', i % 2 === 0 ? 5.8 : 3.2)]),
    crate(18, 4.5, 'guns'), crate(54, 6.5, 'shield'), crate(90, 2.5, 'bomb'),
  ],
  ground: along(16, 220, 15, (i, y) => [G(y, i % 2 === 0 ? 'tank' : 'turret', side(i, 1))]),
};
const W30: WaveDef = {
  n: 30, id: '30', name: 'Smelter', sector: 8, length: 120, crates: 3, quiet: 3, shotSpeed: 1.24,
  news: 'Chimneys flash, then sparks rise. Move aside!',
  spawns: [
    ...squads(2, 112, 6.5, 2), ...shooters(14, 108, 19, 2), ...rep(16, 104, 22, (i, at) => [D(at, 'fixer', side(i, 4))]),
    crate(16, 4.5, 'guns'), crate(52, 2.5, 'shield'), crate(88, 6.5, 'bomb'),
  ],
  ground: along(16, 220, 16, (i, y) => [G(y, i % 2 === 0 ? 'turret' : 'tank', side(i, 3))]),
  hazards: hz(9, 110, 7, (i, at) => [H(at, 'sparks', [2.0, 7.0, 4.5, 3.0, 6.0][i % 5])]),
};
const W31: WaveDef = {
  n: 31, id: '31', name: 'Robot Rail', sector: 8, length: 125, crates: 4, quiet: 3, shotSpeed: 1.25,
  news: 'Fix-it drones, chimneys and robots from below',
  spawns: [
    ...squads(2, 116, 6.5, 3), ...shooters(14, 112, 20, 6), ...rep(12, 110, 16, (i, at) => [D(at, 'fixer', side(i, 6))]),
    ...rep(18, 110, 15, (i, at) => [up(at, i % 2 === 0 ? 'drone' : 'zig', side(i, 3), 3, 0.7)]),
    crate(14, 4.5, 'guns'), crate(44, 6.5, 'shield'), crate(74, 2.5, 'bomb'), crate(102, 4.5, 'guns'),
  ],
  ground: along(14, 230, 14, (i, y) => [G(y, i % 3 === 0 ? 'turret' : i % 3 === 1 ? 'tank' : 'skater', side(i, 5))]),
  hazards: hz(11, 112, 10, (i, at) => [H(at, 'sparks', [6.5, 2.5, 4.5][i % 3])]),
};
const W32: WaveDef = {
  n: 32, id: '32', name: 'Boss: Mega Crane', sector: 8, length: 130, crates: 4, quiet: 3, shotSpeed: 1.25,
  news: 'The Mega Crane swings a wrecking ball',
  spawns: [
    ...squads(2, 76, 6.5), ...shooters(14, 74, 18, 5), ...rep(12, 72, 16, (i, at) => [D(at, 'fixer', side(i, 1))]),
    crate(10, 4.5, 'guns'), crate(28, 7, 'shield'), crate(48, 2, 'bomb'), crate(66, 4.5, 'guns'),
  ],
  ground: along(14, 120, 16, (i, y) => [G(y, i % 2 === 0 ? 'tank' : 'turret', side(i, 4))]),
  hazards: hz(14, 72, 12, (i, at) => [H(at, 'sparks', [2.5, 6.5][i % 2])]),
  boss: { kind: 'crane', at: 86 },
};

// Moonlight Bay: night, lantern drones and searchlights.
const W33: WaveDef = {
  n: 33, id: '33', name: 'Moonrise', sector: 9, length: 120, crates: 3, quiet: 3, shotSpeed: 1.25, dark: true,
  news: 'Night falls. Lantern drones light the way',
  spawns: [
    ...squads(2, 112, 6.5, 1), ...shooters(16, 108, 22, 3), ...rep(6, 110, 8, (i, at) => [line(at, 'lantern', xAt(i, 4), 2, 1.4)]),
    crate(18, 4.5, 'guns'), crate(54, 6.5, 'shield'), crate(90, 2.5, 'bomb'),
  ],
  ground: [...along(16, 220, 16, (i, y) => [G(y, 'sub', side(i, 2))]), ...along(30, 220, 30, (i, y) => [G(y, 'boat', i % 2 === 0 ? 7.4 : 1.6)])],
};
const W34: WaveDef = {
  n: 34, id: '34', name: 'Searchlights', sector: 9, length: 120, crates: 3, quiet: 3, shotSpeed: 1.26, dark: true,
  news: 'Fly through a searchlight and more drones come',
  spawns: [
    ...squads(2, 112, 7, 2), ...shooters(16, 108, 22, 1), ...rep(8, 110, 10, (i, at) => [line(at, 'lantern', xAt(i, 2), 2, 1.4)]),
    crate(16, 4.5, 'guns'), crate(52, 2.5, 'shield'), crate(88, 6.5, 'bomb'),
  ],
  ground: along(18, 220, 18, (i, y) => [G(y, i % 2 === 0 ? 'turret' : 'boat', side(i, 1))]),
  hazards: hz(10, 100, 14, (i, at) => [H(at, 'searchlight', i % 2 === 0 ? 2.4 : 6.6)]),
};
const W35: WaveDef = {
  n: 35, id: '35', name: 'Comet Trail', sector: 9, length: 125, crates: 4, quiet: 3, shotSpeed: 1.27, dark: true,
  news: 'Lanterns, searchlights and spark kites in the dark',
  spawns: [
    ...squads(2, 116, 7, 3), ...shooters(14, 112, 21, 4), ...rep(6, 114, 10, (i, at) => [line(at, 'lantern', xAt(i, 6), 2, 1.4)]),
    ...rep(12, 112, 12, (i, at) => [line(at, 'kite', xAt(i, 1), 2, 1.2)]), ...rep(20, 108, 22, (i, at) => [up(at, 'drone', side(i, 4), 3, 0.7)]),
    crate(14, 4.5, 'guns'), crate(44, 6.5, 'shield'), crate(74, 2.5, 'bomb'), crate(102, 4.5, 'guns'),
  ],
  ground: along(16, 230, 16, (i, y) => [G(y, i % 2 === 0 ? 'sub' : 'turret', side(i, 6))]),
  hazards: hz(14, 104, 16, (i, at) => [H(at, 'searchlight', i % 2 === 0 ? 6.6 : 2.4)]),
};
const W36: WaveDef = {
  n: 36, id: '36', name: 'Boss: Owl-bot', sector: 9, length: 130, crates: 4, quiet: 3, shotSpeed: 1.27, dark: true,
  news: 'The Owl-bot hides, its eyes show, then it swoops',
  spawns: [
    ...squads(2, 76, 7), ...shooters(14, 74, 19, 2), ...rep(6, 76, 9, (i, at) => [line(at, 'lantern', xAt(i, 3), 2, 1.4)]),
    crate(10, 4.5, 'guns'), crate(28, 7, 'shield'), crate(48, 2, 'bomb'), crate(66, 4.5, 'guns'),
  ],
  ground: along(16, 120, 16, (i, y) => [G(y, 'sub', side(i, 3))]),
  hazards: hz(16, 64, 24, (i, at) => [H(at, 'searchlight', i % 2 === 0 ? 2.4 : 6.6)]),
  boss: { kind: 'owl', at: 86 },
};

// The Swarm Sky Fortress: shield bots, cannon rows, and the Swarm Queen.
const W37: WaveDef = {
  n: 37, id: '37', name: 'Cloud Docks', sector: 10, length: 125, crates: 3, quiet: 3, shotSpeed: 1.28,
  news: 'Shield bots guard the robots near them. Pop the shield bot first!',
  spawns: [
    ...squads(2, 116, 6.5, 1), ...shooters(16, 112, 20, 5), ...rep(10, 110, 13, (i, at) => [D(at, 'shieldbot', side(i, 3))]),
    ...rep(20, 108, 20, (i, at) => [up(at, 'drone', side(i), 3, 0.7)]),
    crate(18, 4.5, 'guns'), crate(56, 6.5, 'shield'), crate(94, 2.5, 'bomb'),
  ],
  ground: along(16, 230, 15, (i, y) => [G(y, i % 2 === 0 ? 'turret' : 'tank', side(i, 2))]),
};
const W38: WaveDef = {
  n: 38, id: '38', name: 'Gun Deck', sector: 10, length: 125, crates: 3, quiet: 3, shotSpeed: 1.28,
  news: 'Cannon rows flash, then fire a line of shots',
  spawns: [
    ...squads(2, 116, 6.5, 2), ...shooters(16, 112, 21, 1), ...rep(14, 110, 18, (i, at) => [D(at, 'shieldbot', side(i, 5))]),
    crate(16, 4.5, 'guns'), crate(54, 2.5, 'shield'), crate(92, 6.5, 'bomb'),
  ],
  ground: along(16, 230, 16, (i, y) => [G(y, 'turret', side(i, 4))]),
  hazards: hz(9, 114, 7.5, (i, at) => [H(at, 'cannon', 0, { y: [12.5, 9, 14, 10.5, 7.5][i % 5], dir: i % 2 === 0 ? 1 : -1 })]),
};
const W39: WaveDef = {
  n: 39, id: '39', name: 'Engine Room', sector: 10, length: 130, crates: 4, quiet: 3, shotSpeed: 1.3,
  news: 'Everything from the Far Islands at once',
  spawns: [
    ...squads(2, 122, 6.5, 3), ...shooters(14, 118, 22, 2), ...rep(10, 118, 17, (i, at) => [D(at, i % 2 === 0 ? 'shieldbot' : 'fixer', side(i, 6))]),
    ...rep(16, 116, 14, (i, at) => [line(at, 'kite', xAt(i, 4), 2, 1.2)]), ...rep(22, 116, 18, (i, at) => [up(at, i % 2 === 0 ? 'drone' : 'zig', side(i, 2), 3, 0.7)]),
    crate(14, 4.5, 'guns'), crate(46, 6.5, 'shield'), crate(78, 2.5, 'bomb'), crate(108, 4.5, 'guns'),
  ],
  ground: along(12, 240, 12, (i, y) => [G(y, (['burrower', 'skater', 'sub', 'turret'] as const)[i % 4], side(i, 1))]),
  hazards: [
    ...hz(12, 116, 13, (i, at) => [H(at, 'cannon', 0, { y: [12.5, 9.5, 14][i % 3], dir: i % 2 === 0 ? -1 : 1 })]),
    ...hz(18, 116, 13, (i, at) => [H(at, 'lightning', [2.2, 6.6, 4.4][i % 3])]),
    ...hz(24, 110, 26, (i, at) => [H(at, 'sparks', [6.5, 2.5][i % 2])]),
  ],
};
const W40: WaveDef = {
  n: 40, id: '40', name: 'Boss: Swarm Queen', sector: 10, length: 150, crates: 4, quiet: 3, shotSpeed: 1.3,
  news: 'The Swarm Queen: shielded, then spinning, then fast',
  spawns: [
    ...squads(2, 78, 6.5, 2), ...shooters(14, 76, 20, 6), ...rep(10, 76, 16, (i, at) => [D(at, 'shieldbot', side(i, 2))]),
    ...rep(18, 76, 18, (i, at) => [up(at, 'drone', side(i, 5), 3, 0.7)]),
    crate(10, 4.5, 'guns'), crate(28, 7, 'shield'), crate(48, 2, 'bomb'), crate(68, 4.5, 'guns'),
  ],
  ground: along(14, 125, 15, (i, y) => [G(y, i % 2 === 0 ? 'turret' : 'tank', side(i, 3))]),
  hazards: hz(16, 74, 14, (i, at) => [H(at, 'cannon', 0, { y: [12.5, 10][i % 2], dir: i % 2 === 0 ? 1 : -1 })]),
  boss: { kind: 'queen', at: 88 },
};

export const WAVES: readonly WaveDef[] = [
  W1, W2, W3, W4, W5, W6, W7, W8, W9, W10, W11, W12,
  W13, W14, W15, W16, W17, W18, W19, W20, W21, W22, W23, W24, W25, W26, W27, W28, W29, W30, W31, W32, W33, W34, W35, W36, W37, W38, W39, W40,
];
export const waveById = (id: string): WaveDef | undefined => WAVES.find((w) => w.id === id);
export const waveByN = (n: number): WaveDef | undefined => WAVES.find((w) => w.n === n);

// ---- the course ----------------------------------------------------------------------------------------------------------

/** One thing arriving at a step: `vx` is the sideways drift of its path. */
export interface CourseSpawn {
  step: number;
  kind: EnemyKind;
  x: number;
  vx: number;
  prize?: Prize;
  below?: boolean;
}
/** One hazard starting at a step. */
export interface CourseHazard {
  step: number;
  kind: HazardKind;
  x: number;
  y: number;
  dir: 1 | -1;
}

export interface Course {
  def: WaveDef;
  gentle: boolean;
  spawns: CourseSpawn[];
  ground: GroundDef[];
  hazards: CourseHazard[];
  lengthSteps: number;
  quietSteps: number;
  /** The step the boss arrives (null: no boss). */
  bossStep: number | null;
  /** Enemy shot speed multiplier (the wave's, × GENTLE_SHOT in gentle mode) and shield damage multiplier. */
  shotScale: number;
  damageScale: number;
  crateCount: number;
  /** A mode (shared/falcon/modes.ts: Boss Rush or Endless Skies), null for a wave. */
  mode: 'rush' | 'endless' | null;
  /** Boss Rush: the bosses in the order they come (empty for a wave). */
  rush: readonly BossKind[];
  /** Endless Skies: a maths checkpoint every this many steps (0: none). */
  checkpointEvery: number;
  /** The flight stops (limped) after this many steps (MAX_FLIGHT_STEPS for a wave). */
  maxSteps: number;
}

/** Where a hazard sits on the screen when the wave doesn't say. */
const HAZARD_Y: Record<HazardKind, number> = { whirlpool: 2, lightning: 0, wind: 9, devil: 6, sparks: 16, searchlight: 0, cannon: 8 };

const drift = (path: Path | undefined): number => (path === 'left' ? -PATH_DRIFT : path === 'right' ? PATH_DRIFT : 0);

/** Expands a wave's lines into single spawns sorted by step (ties keep the script's order), ground by world distance. */
export function buildCourse(def: WaveDef, gentle = false): Course {
  const items: Array<CourseSpawn & { order: number }> = [];
  let order = 0;
  for (const sp of def.spawns) {
    const count = sp.count ?? 1;
    for (let k = 0; k < count; k++) {
      items.push({
        step: Math.round((sp.at + k * (sp.gap ?? 0)) * STEPS_PER_SECOND), kind: sp.kind, x: sp.x + k * (sp.dx ?? 0), vx: drift(sp.path),
        ...(sp.prize ? { prize: sp.prize } : {}), ...(sp.from === 'below' ? { below: true } : {}), order: order++,
      });
    }
  }
  items.sort((a, b) => a.step - b.step || a.order - b.order);
  const hazards: Array<CourseHazard & { order: number }> = [];
  for (const h of def.hazards ?? []) {
    const count = h.count ?? 1;
    for (let k = 0; k < count; k++) {
      hazards.push({ step: Math.round((h.at + k * (h.gap ?? 0)) * STEPS_PER_SECOND), kind: h.kind, x: h.x + k * (h.dx ?? 0), y: h.y ?? HAZARD_Y[h.kind], dir: h.dir ?? 1, order: order++ });
    }
  }
  hazards.sort((a, b) => a.step - b.step || a.order - b.order);
  return {
    def,
    gentle,
    spawns: items.map(({ order: _order, ...rest }) => rest),
    ground: [...def.ground].sort((a, b) => a.worldY - b.worldY),
    hazards: hazards.map(({ order: _order, ...rest }) => rest),
    lengthSteps: def.length * STEPS_PER_SECOND,
    quietSteps: def.quiet * STEPS_PER_SECOND,
    bossStep: def.boss ? def.boss.at * STEPS_PER_SECOND : null,
    shotScale: def.shotSpeed * (gentle ? GENTLE_SHOT : 1),
    damageScale: gentle ? GENTLE_DAMAGE : 1,
    crateCount: def.spawns.filter((s) => s.kind === 'crate').length,
    mode: null,
    rush: [],
    checkpointEvery: 0,
    maxSteps: MAX_FLIGHT_STEPS,
  };
}

/** Crates a course has (one question slot each). */
export const maxCrates = (course: Course): number => course.crateCount;
