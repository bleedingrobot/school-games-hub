/**
 * Iron Thunder's arena modes (docs/IRON-PLAN.md, section 6; Stages 7 and 7b): Demolition Derby, Free-for-all and Flag Raid,
 * played on the race tracks (each circuit is the arena) for 3 minutes with the arena weapon odds.
 *
 * - Demolition Derby: 3 lives; every weapon hit that lands costs one; no lives left = out (pulled off by the tow crane).
 *   Last car running wins; else, at the whistle, most lives, then most hits landed.
 * - Free-for-all: +1 for each hit you land on another car, −1 for hitting yourself; most points wins.
 * - Flag Raid: two teams (grid order: even cars Red, odd cars Blue; solo, you are Red). Each team's flag sits at its base
 *   (Red's a quarter of the way round, Blue's three quarters). Drive through their base to take their flag, then through
 *   your own to score (your own flag needn't be home: on a loop both teams carry at once, so that rule only stalled
 *   games). A hit on the carrier, or the tow crane, sends the flag home. Teammates' weapons don't hit each other.
 *
 * Everything that changes a score is a **claim** ([kind, car, arg, step]: a hit that landed, a flag taken, a flag home),
 * and `arenaClaim` applies one to the score. Solo, the engine makes and applies claims inside the step, so the server's
 * replay scores a game exactly. Live (Stage 7b), each device claims only for the cars it drives and sends them to the room
 * (shared/iron/room.ts), which applies them in the order they come and passes on the ones that count; every device then
 * applies those, in that order, so every scoreboard agrees. The room's final order is what the server pays out on.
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
  /** Per car: the step before which a hit on it doesn't count again; the step it went out (Derby; −1 still running). */
  grace: number[];
  outAt: number[];
  /** Per car: where along the lap it was last step (Flag Raid crossings). */
  lastS: number[];
  /** Flag Raid: each team's base (distance along the lap), who carries each team's flag (−1 home), and team scores. */
  base: [number, number];
  flag: [number, number];
  score: [number, number];
}

/** A score change: 0 a hit landed on `car` by `arg` (the weapon's owner); 1 `car` took the other team's flag; 2 `car` took it home. */
export type Claim = [kind: 0 | 1 | 2, car: number, arg: number, step: number];

/** What a claim did, for shouts and the drawing (power: the points, lives left, place or team). */
export interface ArenaEffect {
  kind: 'score' | 'life' | 'out' | 'flag-take' | 'flag-drop' | 'flag-score' | 'last';
  car: number;
  power: number;
}

export const arenaEnds = () => COUNTDOWN_STEPS + ARENA_SECONDS * STEPS_PER_SECOND;

/** A fresh score for `n` cars (`L`: the lap length, for Flag Raid's bases; `s`: where each car starts along the lap). */
export function freshArena(mode: ArenaMode, n: number, L = 0, s: readonly number[] = []): ArenaState {
  return {
    mode, ends: arenaEnds(),
    lives: Array.from({ length: n }, () => (mode === 'derby' ? ARENA_LIVES : 0)),
    pts: Array.from({ length: n }, () => 0),
    caps: Array.from({ length: n }, () => 0),
    team: Array.from({ length: n }, (_, k) => k % 2),
    grace: Array.from({ length: n }, () => 0),
    outAt: Array.from({ length: n }, () => -1),
    lastS: Array.from({ length: n }, (_, k) => s[k] ?? 0),
    base: [L * 0.25, L * 0.75],
    flag: [-1, -1],
    score: [0, 0],
  };
}

export const newArena = (mode: ArenaMode, w: World): ArenaState => freshArena(mode, w.cars.length, w.track.length, w.cars.map((c) => c.s));

/** Teammates in Flag Raid: their weapons pass each other by. */
export function friendly(w: World, a: number, b: number): boolean {
  const A = w.arena;
  return !!A && A.mode === 'flag' && a !== b && A.team[a] === A.team[b];
}

/** Cars still running (Derby). */
const running = (A: ArenaState) => A.outAt.filter((x) => x < 0).length;

/** Applies one claim to the score: what it did ([] = it didn't count). The room and every device run exactly this. */
export function arenaClaim(A: ArenaState, [kind, car, arg, step]: Claim): ArenaEffect[] {
  const n = A.team.length;
  if (!(car >= 0 && car < n) || !(step <= A.ends) || A.outAt[car] >= 0) return [];
  if (A.mode === 'derby' && running(A) <= 1) return [];
  const out: ArenaEffect[] = [];
  if (kind === 0) {
    const owner = arg;
    if (!(owner >= 0 && owner < n) || step < A.grace[car]) return [];
    if (A.mode === 'flag' && owner !== car && A.team[owner] === A.team[car]) return [];
    A.grace[car] = step + GRACE_STEPS;
    if (A.mode === 'ffa') {
      A.pts[owner] += owner === car ? -1 : 1;
      out.push({ kind: 'score', car: owner, power: A.pts[owner] });
      return out;
    }
    if (owner !== car) A.pts[owner]++;
    if (A.mode === 'flag') {
      for (let t = 0; t < 2; t++) {
        if (A.flag[t] !== car) continue;
        A.flag[t] = -1;
        out.push({ kind: 'flag-drop', car, power: t });
      }
      if (owner !== car) out.push({ kind: 'score', car: owner, power: A.pts[owner] });
      return out;
    }
    A.lives[car]--;
    out.push({ kind: 'life', car, power: A.lives[car] });
    if (A.lives[car] > 0) return out;
    A.outAt[car] = step;
    out.push({ kind: 'out', car, power: running(A) + 1 });
    if (running(A) === 1) out.push({ kind: 'last', car: A.outAt.findIndex((x) => x < 0), power: 1 });
    return out;
  }
  if (A.mode !== 'flag' || (kind !== 1 && kind !== 2)) return [];
  const mine = A.team[car];
  const theirs = 1 - mine;
  if (kind === 1) {
    if (A.flag[theirs] !== -1) return [];
    A.flag[theirs] = car;
    return [{ kind: 'flag-take', car, power: theirs }];
  }
  if (A.flag[theirs] !== car) return [];
  A.flag[theirs] = -1;
  A.score[mine]++;
  A.caps[car]++;
  return [{ kind: 'flag-score', car, power: mine }];
}

/** A claim's effects on the race: a Derby car out stops (its finish is when it went); the last one running wins. */
export function applyEffects(w: World, fx: readonly ArenaEffect[], step: number, ev: RaceEvent[]): void {
  for (const f of fx) {
    const c = w.cars[f.car];
    if (!c) continue;
    if (f.kind === 'out') {
      c.out = true;
      c.finished = step;
      c.slide = 0;
      c.speed = 0;
    }
    if (f.kind === 'last') {
      if (c.finished < 0) c.finished = step;
      ev.push({ kind: 'finish', car: f.car, x: c.x, z: c.z });
      continue;
    }
    ev.push({ kind: f.kind, car: f.car, x: c.x, z: c.z, power: f.power });
  }
}

/**
 * A claim made on this device: solo, applied at once; live, kept to send to the room (live.ts LiveWorld.claims) and
 * applied when the room passes it on.
 */
function claim(w: World, c: Claim, ev: RaceEvent[]): void {
  if (w.live) {
    (w.live.claims ??= []).push(c);
    return;
  }
  applyEffects(w, arenaClaim(w.arena!, c), w.step, ev);
}

/** Car `owner`'s weapon has just landed on car `victim` (items.ts; live: only ever on a car this device drives). */
export function arenaHit(w: World, victim: number, owner: number, ev: RaceEvent[]): void {
  const c = w.cars[victim];
  if (!w.arena || c.out || c.finished >= 0) return;
  claim(w, [0, victim, owner, w.step], ev);
}

/** Did a car go forward from `from` to `to` (along a lap of length L) through the point `at`? */
function crossed(from: number, to: number, at: number, L: number): boolean {
  let d = to - from;
  if (d < -L / 2) d += L;
  if (d <= 0 || d > L / 2) return false;
  const gap = (((at - from) % L) + L) % L;
  return gap > 0 && gap <= d;
}

/** Once a step, after the weapons: Flag Raid's takes and scores (live: for the cars this device drives), and the whistle. */
export function stepArena(w: World, ev: RaceEvent[]): void {
  const A = w.arena;
  if (!A) return;
  const L = w.track.length;
  if (A.mode === 'flag') {
    for (let k = 0; k < w.cars.length; k++) {
      const c = w.cars[k];
      const from = A.lastS[k];
      A.lastS[k] = c.s;
      if (w.live && !w.live.mine[k]) continue;
      if (c.out || c.finished >= 0) continue;
      const mine: number = A.team[k];
      const theirs = 1 - mine;
      // The tow crane takes the flag home too (a claim like a hit on yourself that doesn't score: kind 0 by a teammate is
      // refused, so it is sent as the carrier hitting itself, which drops the flag and scores nothing in Flag Raid).
      if (c.tow > 0) {
        if (A.flag[theirs] === k && w.step >= A.grace[k]) claim(w, [0, k, k, w.step], ev);
        continue;
      }
      if (A.flag[theirs] === -1 && crossed(from, c.s, A.base[theirs], L)) claim(w, [1, k, 0, w.step], ev);
      else if (A.flag[theirs] === k && crossed(from, c.s, A.base[mine], L)) claim(w, [2, k, 0, w.step], ev);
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

/** The sort keys of car k (bigger first). Derby: running beats out, of two out the one that lasted longer, then lives, then hits. */
function keys(A: ArenaState, k: number): number[] {
  if (A.mode === 'derby') return [A.outAt[k] < 0 ? 1 : 0, A.outAt[k] < 0 ? 0 : A.outAt[k], A.lives[k], A.pts[k]];
  if (A.mode === 'ffa') return [A.pts[k]];
  const t = A.team[k];
  return [A.score[t] - A.score[1 - t], A.caps[k], A.pts[k]];
}

/** Is car a ahead of car b in an arena game? Ties go to the lower car number. */
export function arenaAheadOf(A: ArenaState, a: number, b: number): boolean {
  const ka = keys(A, a);
  const kb = keys(A, b);
  for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i]) return ka[i] > kb[i];
  return a < b;
}

/** places.ts: an arena game's order. */
export const arenaAhead = (w: World, a: number, b: number): boolean => arenaAheadOf(w.arena!, a, b);

/** Car numbers from first to last. */
export const arenaOrder = (A: ArenaState): number[] => A.team.map((_, k) => k).sort((a, b) => (a === b ? 0 : arenaAheadOf(A, a, b) ? -1 : 1));

/** Seconds left on the clock. */
export const arenaLeft = (A: ArenaState, step: number) => Math.max(0, Math.ceil((A.ends - step) / STEPS_PER_SECOND));
