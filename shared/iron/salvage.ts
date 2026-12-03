/**
 * Iron Thunder's Salvage Hunt (docs/IRON-PLAN.md, section 6; Stage 8c): solo, find every gold bolt on the track before the
 * clock runs out. 12 bolts lie round the lap, some on the racing line and some out wide (placed by the seed, so the
 * server's replay finds the same ones). The clock starts at 90 s (a lap takes about 60 s); crates still ask a maths question, and a right answer
 * adds time instead of a weapon (5 s, a quick right 10 s, a plain roll 3 s, a wrong one nothing, a skip takes 10 s off). The hunt ends when the
 * last bolt is found or the clock runs out. Pure, like the rest of the engine.
 */
import { COUNTDOWN_STEPS, STEPS_PER_SECOND } from './config';
import type { ArmKind } from './items';
import type { RaceEvent, World } from './physics';
import { spotAt } from './track';
import { seeded } from '../seededRandom';

export const SALVAGE_BOLTS = 12;
export const SALVAGE_SECONDS = 90;
/** How close the car must come to pick a bolt up (m). */
export const BOLT_RADIUS = 2.6;
/** Seconds a crate's answer adds to the clock. */
export const SALVAGE_TIME: Record<ArmKind, number> = { triple: 10, right: 5, plain: 3, wrong: 0, skip: -10 };

export interface Bolt {
  x: number;
  y: number;
  z: number;
  /** The step it was picked up (−1: still there). */
  got: number;
}

export interface SalvageState {
  bolts: Bolt[];
  /** The step the clock runs out (crates push it back). */
  ends: number;
}

export function newSalvage(w: World, seed: number): SalvageState {
  const T = w.track;
  const rand = seeded(seed ^ 0x5a1a);
  const bolts: Bolt[] = [];
  for (let b = 0; b < SALVAGE_BOLTS; b++) {
    // Spread round the lap (none on the start straight's first 40 m), each nudged a little along and across the road.
    const along = 0.06 + (0.9 * (b + 0.2 + rand() * 0.6)) / SALVAGE_BOLTS;
    const i = Math.min(T.n - 1, Math.floor(along * T.n));
    const across = (rand() * 2 - 1) * T.w[i] * (b % 3 === 0 ? 0.75 : 0.45);
    const p = spotAt(T, i, across);
    bolts.push({ x: p.x, y: p.y, z: p.z, got: -1 });
  }
  return { bolts, ends: COUNTDOWN_STEPS + SALVAGE_SECONDS * STEPS_PER_SECOND };
}

/** A crate's answer landed: time on the clock instead of a weapon. */
export function salvageArm(w: World, k: number, kind: ArmKind, ev: RaceEvent[]): void {
  const S = w.salvage;
  if (!S) return;
  const add = SALVAGE_TIME[kind];
  S.ends += add * STEPS_PER_SECOND;
  const c = w.cars[k];
  ev.push({ kind: 'time', car: k, x: c.x, z: c.z, power: add });
}

/** Once a step: bolts picked up, and the end (all found, or the clock). */
export function stepSalvage(w: World, ev: RaceEvent[]): void {
  const S = w.salvage;
  if (!S) return;
  for (let k = 0; k < w.cars.length; k++) {
    const c = w.cars[k];
    if (c.finished >= 0) continue;
    for (const b of S.bolts) {
      if (b.got >= 0) continue;
      const dx = c.x - b.x;
      const dz = c.z - b.z;
      if (dx * dx + dz * dz >= BOLT_RADIUS * BOLT_RADIUS || Math.abs(c.y - b.y) > 3) continue;
      b.got = w.step;
      ev.push({ kind: 'bolt', car: k, x: b.x, z: b.z, power: boltsFound(S) });
    }
    if (boltsFound(S) === S.bolts.length || w.step >= S.ends) {
      c.finished = w.step;
      ev.push({ kind: 'finish', car: k, x: c.x, z: c.z });
    }
  }
}

export const boltsFound = (S: SalvageState) => S.bolts.filter((b) => b.got >= 0).length;

/** Seconds left on the clock. */
export const salvageLeft = (S: SalvageState, step: number) => Math.max(0, Math.ceil((S.ends - step) / STEPS_PER_SECOND));

/** Coins for a hunt: 10 to finish, 1 a bolt, 8 more for every bolt. Points: 4 for every bolt, else 2. */
export const salvageCoins = (found: number) => 10 + found + (found >= SALVAGE_BOLTS ? 8 : 0);
export const salvagePoints = (found: number) => (found >= SALVAGE_BOLTS ? 4 : 2);
