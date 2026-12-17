/**
 * Falcon Flight's 12 waves (docs/FALCON-PLAN.md section 2) and `buildCourse`, which turns one wave into the flat, sorted
 * lists the engine plays. A wave is a fixed script (the same every time, so a pupil can learn it): air spawns at a time in
 * seconds, ground objects at a world distance, and on the boss waves (4, 8, 12) a boss that arrives at `boss.at` seconds.
 * Written by loops over a few helper shapes (a line of drones, a pair of lines) so the waves stay easy to tune; nothing
 * here is random.
 *
 * Exports (keep stable):
 *   Prize, SpawnDef, GroundDef, WaveDef, WAVES, SECTORS, waveById(id), waveByN(n)
 *   Course, CourseSpawn, buildCourse(def, gentle?) -> Course, maxCrates(course) (also from maths.ts)
 *
 * Course: { def, gentle, spawns (sorted by step), ground (sorted by worldY), lengthSteps, quietSteps, bossStep, shotScale
 * (the wave's shot speed × 0.7 when gentle), damageScale (0.5 when gentle), crateCount }.
 */
import { GENTLE_DAMAGE, GENTLE_SHOT, PATH_DRIFT, STEPS_PER_SECOND, type BossKind, type EnemyKind } from './config';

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
}
/** A ground thing at a world distance: it reaches the top of the screen when the scroll reaches `worldY`. */
export interface GroundDef {
  worldY: number;
  kind: 'tank' | 'boat' | 'turret';
  x: number;
}
export interface WaveDef {
  n: number;
  id: string;
  name: string;
  sector: 1 | 2 | 3;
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
}

export const SECTORS = ['Sunny Bay', 'Bush Ranges', 'Fire Mountain'] as const;

// ---- shapes --------------------------------------------------------------------------------------------------------------

const D = (at: number, kind: EnemyKind, x: number, extra: Partial<SpawnDef> = {}): SpawnDef => ({ at, kind, x, ...extra });
const G = (worldY: number, kind: GroundDef['kind'], x: number): GroundDef => ({ worldY, kind, x });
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

export const WAVES: readonly WaveDef[] = [W1, W2, W3, W4, W5, W6, W7, W8, W9, W10, W11, W12];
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
}

export interface Course {
  def: WaveDef;
  gentle: boolean;
  spawns: CourseSpawn[];
  ground: GroundDef[];
  lengthSteps: number;
  quietSteps: number;
  /** The step the boss arrives (null: no boss). */
  bossStep: number | null;
  /** Enemy shot speed multiplier (the wave's, × GENTLE_SHOT in gentle mode) and shield damage multiplier. */
  shotScale: number;
  damageScale: number;
  crateCount: number;
}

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
        ...(sp.prize ? { prize: sp.prize } : {}), order: order++,
      });
    }
  }
  items.sort((a, b) => a.step - b.step || a.order - b.order);
  return {
    def,
    gentle,
    spawns: items.map(({ order: _order, ...rest }) => rest),
    ground: [...def.ground].sort((a, b) => a.worldY - b.worldY),
    lengthSteps: def.length * STEPS_PER_SECOND,
    quietSteps: def.quiet * STEPS_PER_SECOND,
    bossStep: def.boss ? def.boss.at * STEPS_PER_SECOND : null,
    shotScale: def.shotSpeed * (gentle ? GENTLE_SHOT : 1),
    damageScale: gentle ? GENTLE_DAMAGE : 1,
    crateCount: def.spawns.filter((s) => s.kind === 'crate').length,
  };
}

/** Crates a course has (one question slot each). */
export const maxCrates = (course: Course): number => course.crateCount;
