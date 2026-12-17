/**
 * Falcon Flight's two modes (docs/plans/falcon-areas/PLAN.md stage A.4), open once the Swarm Queen (wave 40) is beaten. Each is a
 * Course the engine flies like a wave, so the server replays it the same way (shared/falcon/server.ts):
 *
 *   Boss Rush ('rush'):        all ten bosses back to back (RUSH_BOSSES) on ONE shield: nothing refills it but a supply crate's
 *                              prize. A crate (one maths question, the same crate flow and prizes as the waves) drops between
 *                              bosses; with maths off there are no crates. Finished when all ten are beaten, limped when the
 *                              shield is gone.
 *   Endless Skies ('endless'): a flight that never ends (until ENDLESS.seconds) mixing robots and hazards from every area, harder
 *                              each minute. A maths checkpoint every minute pauses it for one question (engine.ts `checkpoint`,
 *                              the same slots as crates): right tops the shield up and gives bonus stars, wrong gives nothing and
 *                              takes nothing. With maths off there are no checkpoints. It ends when the shield is gone.
 *
 * The Endless schedule is made from the run's seed only (the server keeps it with the run, so its replay makes the same one)
 * with a small integer generator: no Math.random, no Date, and only + - * / and bit operations.
 *
 * Exports (keep stable):
 *   ModeId, MODE_IDS, isMode(id), RUSH_BOSSES, RUSH_DEF, ENDLESS_DEF, modeDef(id)
 *   buildRushCourse(gentle, maths), buildEndlessCourse(seed, gentle, maths), modeCourse(id, gentle, maths, seed) -> Course
 *   courseFor(wave, gentle, maths, seed) -> Course | null   a wave ("1".."40") or a mode, as the server and the screens fly it
 *   seedNumber(seed), endlessLevel(step) (0 in the first minute, up to 9)
 */
import { ENDLESS, MODE_MAX_STEPS, RUSH, STEPS_PER_SECOND, type BossKind, type EnemyKind, type GroundKind, type HazardKind } from './config';
import { buildCourse, waveById, type Course, type GroundDef, type HazardDef, type SpawnDef, type WaveDef } from './waves';

export type ModeId = 'rush' | 'endless';
export const MODE_IDS: readonly ModeId[] = ['rush', 'endless'];
export const isMode = (id: unknown): id is ModeId => id === 'rush' || id === 'endless';

/** Every boss, in the order the waves bring them. */
export const RUSH_BOSSES: readonly BossKind[] = ['crab', 'moa', 'king', 'octopus', 'stormkite', 'walrus', 'drill', 'crane', 'owl', 'queen'];

const MODE_BASE = { length: ENDLESS.seconds, quiet: 0, spawns: [], ground: [] } as const;
export const RUSH_DEF: WaveDef = {
  ...MODE_BASE, n: 0, id: 'rush', name: 'Boss Rush', sector: 10, crates: RUSH_BOSSES.length - 1, shotSpeed: RUSH.shotSpeed,
  news: 'Every boss in a row on one shield',
};
export const ENDLESS_DEF: WaveDef = {
  ...MODE_BASE, n: 0, id: 'endless', name: 'Endless Skies', sector: 1, crates: ENDLESS.seconds / 60 - 1, shotSpeed: 1.05, quiet: 3,
  news: 'Fly as far as you can, with a checkpoint every minute',
};
export const modeDef = (id: ModeId): WaveDef => (id === 'rush' ? RUSH_DEF : ENDLESS_DEF);

export function buildRushCourse(gentle: boolean, maths: boolean): Course {
  return {
    ...buildCourse(RUSH_DEF, gentle), mode: 'rush', rush: RUSH_BOSSES, crateCount: maths ? RUSH_BOSSES.length - 1 : 0,
    lengthSteps: MODE_MAX_STEPS, maxSteps: MODE_MAX_STEPS,
  };
}

/** A whole number from a run's seed text (the server's digits), the same everywhere. */
export function seedNumber(seed: string): number {
  let h = 2166136261 % 2147483647;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 2147483647;
  return h || 1;
}

/** A 32-bit xorshift: numbers from 0 up to (not including) 1. */
function generator(seed: number): () => number {
  let x = seed | 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}

/** How hard Endless Skies is at a step: one level a minute, 0 to 9. */
export const endlessLevel = (step: number): number => Math.min(9, Math.floor(step / (60 * STEPS_PER_SECOND)));

const BELOW_OK = new Set<EnemyKind>(['drone', 'zig', 'kite', 'lantern']);
const airKinds = (level: number): EnemyKind[] => [
  'drone', 'zig', ...(level >= 1 ? (['diver', 'kite'] as const) : []), ...(level >= 2 ? (['lantern', 'mine'] as const) : []),
];
const groundKinds = (level: number): GroundKind[] => [
  'tank', 'boat', 'turret', ...(level >= 1 ? (['sub', 'skater'] as const) : []), ...(level >= 2 ? (['burrower'] as const) : []),
];
const hazardKinds = (level: number): HazardKind[] => [
  'whirlpool', 'wind', 'lightning', ...(level >= 3 ? (['devil', 'sparks'] as const) : []), ...(level >= 4 ? (['cannon'] as const) : []),
  ...(level >= 6 ? (['searchlight'] as const) : []),
];

/** Endless Skies' whole schedule from the run's seed: air robots, hoverers, ground robots and hazards, busier each minute. */
function endlessSchedule(seed: string): { spawns: SpawnDef[]; ground: GroundDef[]; hazards: HazardDef[] } {
  const r = generator(seedNumber(seed));
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
  const end = ENDLESS.seconds;
  const levelAt = (seconds: number) => Math.min(9, Math.floor(seconds / 60));
  const clampX = (x: number) => Math.max(0.9, Math.min(8.1, x));
  const spawns: SpawnDef[] = [];
  // Air robots: a line, a pair, a slant or (from the third minute) a line from below, closer together each minute.
  for (let at = 2; at < end - 1; ) {
    const level = levelAt(at);
    const kind = pick(airKinds(level));
    const count = kind === 'mine' ? 1 + Math.floor(r() * 2) : 2 + Math.floor(r() * (2 + level / 3));
    const x = clampX(1.2 + r() * 6.6);
    const shape = r();
    const gap = kind === 'diver' ? 0.9 : 0.7;
    if (level >= 2 && shape < 0.16 && BELOW_OK.has(kind)) spawns.push({ at, kind, x, count, gap, from: 'below' });
    else if (shape < 0.36) {
      const spread = 1.2 + r() * 1.6;
      spawns.push({ at, kind, x: clampX(4.5 - spread), count: Math.max(1, count - 1), gap }, { at, kind, x: clampX(4.5 + spread), count: Math.max(1, count - 1), gap });
    } else if (shape < 0.56) spawns.push({ at, kind, x, count, gap, dx: x < 4.5 ? 0.8 : -0.8 });
    else spawns.push({ at, kind, x, count, gap });
    at += Math.max(1.4, 3.6 - 0.24 * level) * (0.8 + r() * 0.4);
  }
  // Hoverers: shooters, and from the fourth minute fix-it drones, shield bots and the odd carrier.
  for (let at = 8; at < end - 4; ) {
    const level = levelAt(at);
    const roll = r();
    const kind: EnemyKind = level >= 4 && roll < 0.1 ? 'carrier' : level >= 3 && roll < 0.4 ? pick(['fixer', 'shieldbot'] as const) : 'shooter';
    spawns.push({ at, kind, x: pick([2, 2.6, 4.5, 6.4, 7]) });
    at += Math.max(6.5, 13 - level * 0.8) * (0.85 + r() * 0.3);
  }
  // Ground robots along the scroll (1.5 units a second).
  const ground: GroundDef[] = [];
  for (let y = 10; y < end * 1.5; ) {
    const level = levelAt(y / 1.5);
    ground.push({ worldY: y, kind: pick(groundKinds(level)), x: clampX(1.2 + r() * 6.6) });
    y += Math.max(5, 11 - 0.6 * level) * (0.85 + r() * 0.3);
  }
  // Hazards from the 40th second, closer together each minute.
  const hazards: HazardDef[] = [];
  for (let at = 40; at < end - 3; ) {
    const level = levelAt(at);
    const kind = pick(hazardKinds(level));
    const dir: 1 | -1 = r() < 0.5 ? 1 : -1;
    const x = clampX(1.2 + r() * 6.6);
    if (kind === 'cannon') hazards.push({ at, kind, x: 0, y: pick([9.5, 12.5, 14]), dir });
    else if (kind === 'wind') hazards.push({ at, kind, x: 0, y: 6 + r() * 6, dir });
    else if (kind === 'searchlight') hazards.push({ at, kind, x: 4.5 });
    else hazards.push({ at, kind, x, dir });
    at += Math.max(9, 20 - level * 1.2) * (0.85 + r() * 0.3);
  }
  return { spawns, ground, hazards };
}

export function buildEndlessCourse(seed: string, gentle: boolean, maths: boolean): Course {
  const lengthSteps = ENDLESS.seconds * STEPS_PER_SECOND;
  return {
    ...buildCourse({ ...ENDLESS_DEF, ...endlessSchedule(seed) }, gentle), mode: 'endless', crateCount: maths ? lengthSteps / ENDLESS.checkpoint - 1 : 0,
    checkpointEvery: maths ? ENDLESS.checkpoint : 0, lengthSteps, maxSteps: MODE_MAX_STEPS,
  };
}

export const modeCourse = (id: ModeId, gentle: boolean, maths: boolean, seed: string): Course =>
  id === 'rush' ? buildRushCourse(gentle, maths) : buildEndlessCourse(seed, gentle, maths);

/** The course a kept run flies: a wave by its id, or a mode. Null: no such wave. */
export function courseFor(wave: string, gentle: boolean, maths: boolean, seed: string): Course | null {
  if (isMode(wave)) return modeCourse(wave, gentle, maths, seed);
  const def = waveById(wave);
  return def ? buildCourse(def, gentle) : null;
}
