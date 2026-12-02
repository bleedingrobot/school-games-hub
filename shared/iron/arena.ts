/**
 * Iron Thunder's arena modes (docs/IRON-PLAN.md, section 6; Stage 7): Demolition Derby, Free-for-all and Flag Raid, played
 * on the race tracks (each circuit is the arena) for 3 minutes with the arena weapon odds. Run inside the physics step,
 * so the server's replay scores a game exactly as the browser did.
 *
 * - Demolition Derby: 3 lives; every weapon hit that lands costs one; no lives left = out (pulled off by the tow crane).
 *   Last car running wins; else, at the whistle, most lives, then most hits landed.
 * - Free-for-all: +1 for each hit you land on another car, −1 for hitting yourself; most points wins.
 * - Flag Raid: two teams (grid order: even cars Red, odd cars Blue; you are Red). Each team's flag sits at its base (Red's a
 *   quarter of the way round, Blue's three quarters). Drive through their base to take their flag, then through your own
 *   to score (your own flag needn't be home: on a loop both teams carry at once, so that rule only stalled games). A hit
 *   on the carrier, or the tow crane, sends the flag home. Teammates' weapons don't hit each other.
 *
 * A car hit again within GRACE_STEPS of a counted hit doesn't count again (one weapon, one hit).
 * Imports only types from physics.ts (physics.ts and items.ts call in here).
 */
import { COUNTDOWN_STEPS, STEPS_PER_SECOND } from './config';
import type { RaceEvent, World } from './physics';

export const ARENA_MODES = ['derby', 'ffa', 'flag'] as const;
export type ArenaMode = (typeof ARENA_MODES)[number];
export const isArenaMode = (m: unknown): m is ArenaMode => typeof m === 'string' && (ARENA_MODES as readonly string[]).includes(m);

/** How long a game lasts, its lives, and the gap before the same car can be hit for a count again. */
export const ARENA_SECONDS = 180;
export const ARENA_LIVES = 3;
export const GRACE_STEPS = 3 * STEPS_PER_SECOND;
export const TEAM_NAMES = ['Red', 'Blue'] as const;

export interface ArenaState {
  mode: ArenaMode;
  /** The step the whistle goes. */
  ends: number;
  /** Per car: lives (Derby), points (hits landed, minus hits on yourself in Free-for-all), flags scored, team (0 Red, 1 Blue). */
  lives: number[];
  pts: number[];
  caps: number[];
  team: number[];
  /** Per car: the step before which a hit on it doesn't count again. */
  grace: number[];
  /** Per car: where along the lap it was last step (Flag Raid crossings). */
  lastS: number[];
  /** Flag Raid: each team's base (distance along the lap), who carries each team's flag (−1 home), and team scores. */
  base: [number, number];
  flag: [number, number];
  score: [number, number];
}

export const arenaEnds = () => COUNTDOWN_STEPS + ARENA_SECONDS * STEPS_PER_SECOND;

export function newArena(mode: ArenaMode, w: World): ArenaState {
  const n = w.cars.length;
  const L = w.track.length;
  return {
    mode, ends: arenaEnds(),
    lives: Array.from({ length: n }, () => (mode === 'derby' ? ARENA_LIVES : 0)),
    pts: Array.from({ length: n }, () => 0),
    caps: Array.from({ length: n }, () => 0),
    team: Array.from({ length: n }, (_, k) => k % 2),
    grace: Array.from({ length: n }, () => 0),
    lastS: w.cars.map((c) => c.s),
    base: [L * 0.25, L * 0.75],
    flag: [-1, -1],
    score: [0, 0],
  };
}

/** Teammates in Flag Raid: their weapons pass each other by. */
export function friendly(w: World, a: number, b: number): boolean {
  const A = w.arena;
  return !!A && A.mode === 'flag' && a !== b && A.team[a] === A.team[b];
}

/** Car `owner`'s weapon has just landed on car `victim` (items.ts). */
export function arenaHit(w: World, victim: number, owner: number, ev: RaceEvent[]): void {
  const A = w.arena;
  const c = w.cars[victim];
  if (!A || c.out || c.finished >= 0 || w.step < A.grace[victim]) return;
  A.grace[victim] = w.step + GRACE_STEPS;
  if (A.mode === 'ffa') {
    A.pts[owner] += owner === victim ? -1 : 1;
    if (owner !== victim) ev.push({ kind: 'score', car: owner, x: c.x, z: c.z, power: A.pts[owner] });
    return;
  }
  if (owner !== victim) A.pts[owner]++;
  if (A.mode === 'flag') {
    for (let t = 0; t < 2; t++) {
      if (A.flag[t] !== victim) continue;
      A.flag[t] = -1;
      ev.push({ kind: 'flag-drop', car: victim, x: c.x, z: c.z, power: t });
    }
    return;
  }
  // Demolition Derby.
  A.lives[victim]--;
  ev.push({ kind: 'life', car: victim, x: c.x, z: c.z, power: A.lives[victim] });
  if (A.lives[victim] > 0) return;
  c.out = true;
  c.finished = w.step;
  c.slide = 0;
  c.speed = 0;
  ev.push({ kind: 'out', car: victim, x: c.x, z: c.z, power: w.cars.filter((x) => !x.out).length + 1 });
  const left = w.cars.map((_, k) => k).filter((k) => !w.cars[k].out);
  if (left.length === 1) {
    const last = w.cars[left[0]];
    last.finished = w.step;
    ev.push({ kind: 'finish', car: left[0], x: last.x, z: last.z });
  }
}

/** Did a car go forward from `from` to `to` (along a lap of length L) through the point `at`? */
function crossed(from: number, to: number, at: number, L: number): boolean {
  let d = to - from;
  if (d < -L / 2) d += L;
  if (d <= 0 || d > L / 2) return false;
  const gap = (((at - from) % L) + L) % L;
  return gap > 0 && gap <= d;
}

/** Once a step, after the weapons: Flag Raid's takes and scores, and the whistle. */
export function stepArena(w: World, ev: RaceEvent[]): void {
  const A = w.arena;
  if (!A) return;
  const L = w.track.length;
  if (A.mode === 'flag') {
    for (let k = 0; k < w.cars.length; k++) {
      const c = w.cars[k];
      const from = A.lastS[k];
      A.lastS[k] = c.s;
      if (c.out || c.finished >= 0 || c.tow > 0) {
        // The tow crane takes the flag home too.
        for (let t = 0; t < 2; t++) if (A.flag[t] === k && c.tow > 0) {
          A.flag[t] = -1;
          ev.push({ kind: 'flag-drop', car: k, x: c.x, z: c.z, power: t });
        }
        continue;
      }
      const mine: number = A.team[k];
      const theirs = 1 - mine;
      if (A.flag[theirs] === -1 && crossed(from, c.s, A.base[theirs], L)) {
        A.flag[theirs] = k;
        ev.push({ kind: 'flag-take', car: k, x: c.x, z: c.z, power: theirs });
      } else if (A.flag[theirs] === k && crossed(from, c.s, A.base[mine], L)) {
        A.flag[theirs] = -1;
        A.score[mine]++;
        A.caps[k]++;
        ev.push({ kind: 'flag-score', car: k, x: c.x, z: c.z, power: mine });
      }
    }
  }
  if (w.step === A.ends) {
    for (let k = 0; k < w.cars.length; k++) {
      const c = w.cars[k];
      if (c.finished >= 0) continue;
      c.finished = w.step;
      ev.push({ kind: 'finish', car: k, x: c.x, z: c.z });
    }
  }
}

/**
 * Is car a ahead of car b in an arena game? (places.ts) Derby: still running beats out; of two out, the one that lasted
 * longer; else more lives, then more hits. Free-for-all: more points. Flag Raid: the winning team, then flags scored, then
 * hits. Ties go to the lower car number.
 */
export function arenaAhead(w: World, a: number, b: number): boolean {
  const A = w.arena!;
  const ca = w.cars[a];
  const cb = w.cars[b];
  const keys = (k: number, out: boolean, finished: number): number[] => {
    if (A.mode === 'derby') return [out ? 0 : 1, out ? finished : 0, A.lives[k], A.pts[k]];
    if (A.mode === 'ffa') return [A.pts[k]];
    const t = A.team[k];
    return [A.score[t] - A.score[1 - t], A.caps[k], A.pts[k]];
  };
  const ka = keys(a, ca.out, ca.finished);
  const kb = keys(b, cb.out, cb.finished);
  for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i]) return ka[i] > kb[i];
  return a < b;
}

/** Seconds left on the clock. */
export const arenaLeft = (A: ArenaState, step: number) => Math.max(0, Math.ceil((A.ends - step) / STEPS_PER_SECOND));
