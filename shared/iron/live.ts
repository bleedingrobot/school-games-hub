/**
 * Iron Thunder's live races (docs/IRON-PLAN.md, section 8, Stage 6): 2 to 4 pupils in one Cloudflare room, filled with
 * computer cars up to 8.
 *
 * The maths is the **pit crew** (James, 3 Dec 2026 NZ): in the waiting room each racer answers 5 questions at their own
 * pace. A right answer loads a weapon, a quick right answer loads three, a wrong one loads an oil slick, and one not answered
 * by the start spins the car out with oiled tyres for 30 s when its crate comes (no weapon). In the
 * race the crates hand out the loads in order, with no question, so nobody ever waits for anyone. Crates past the 5th
 * give an oil slick.
 *
 * Each device decides only its own car (and the host its computer cars), so the server can replay one racer's car on its
 * own (`replayLive`): the engine's live rules (physics.ts LiveWorld) keep every outside push, hit and weapon roll on the
 * record the device sends at the finish.
 *
 * Pure: the screens, the `iron` server function and the tests share it. The room's rules are room.ts.
 */
import { isArenaMode, type ArenaMode } from './arena';
import { CAR_RADIUS, CARS, DEFAULT_LAPS, MAX_RACE_STEPS } from './config';
import { levelShare } from './cups';
import { decodeInput, decodeLog, inputPlayer, NEUTRAL, type Input, type InputLog } from './inputs';
import { WEAPONS, type Arm, type ArmKind } from './items';
import { step, type LiveEffect, type LiveWorld, type World } from './physics';
import { newRace, pickableTrack, type Race, type RaceCar, type RaceSetup } from './race';

/** Live races on or off. Off: the Live button hides; solo races are unaffected. */
export const IRON_EDGE = true;

/** Pit crew questions a racer answers in the waiting room. */
export const PIT_QUESTIONS = 5;
/** People in one live race (the rest of the 8 are computer cars). */
export const LIVE_MAX = 4;
export const LIVE_CARS = 8;
/** Live races at once across the school, a cost guard (the 41st is turned away). */
export const LIVE_CAP = 40;
export const LIVE_FULL = 'The race track is full: try a solo race!';
/** Live races a day that give coins and hub points (more can be raced, for fun). */
export const LIVE_COIN_RACES = 8;
/** A Lobby code is 4 digits and lasts 3 hours. */
export const CODE_MS = 3 * 3600_000;
/** A racer silent this long is taken over by a computer car (the host runs it). */
export const SILENT_MS = 5000;
/** A device sends what changed at most this often, and where its cars are this often. */
export const SEND_MS = 100;
export const CHECK_MS = 500;
/** The race starts this long after the host presses Start (everyone's countdown begins together). */
export const GO_DELAY_MS = 2500;
/** Another device's car is eased toward each position check over this many steps (0.3 s), never snapped. */
export const BLEND_STEPS = 9;

/** Soft pushes between real cars: a spring, at most this much sideways speed a step, and this much in a whole race. */
export const PUSH_GAP = 2 * CAR_RADIUS + 0.2;
export const PUSH_K = 0.9;
export const PUSH_MAX = 1.2;
export const PUSH_BUDGET = 400;
/** Most pushes and hits a finish may carry. */
export const MAX_PUSHES = 6000;
export const MAX_EFFECTS = 400;

/** A racer in the waiting room: their slot (join order, 0 to 3) and car. */
export interface LiveRacer { racer: number; carId: string }

/**
 * The grid of a live race: the racers in places picked by the seed, the rest Medium computer cars (cars the racers didn't
 * pick first). 3 laps on the host's track.
 */
/** `mode`: a race (3 laps), or an arena game (Stage 7b, arena.ts) on the same grid. */
export function liveRace(racers: readonly LiveRacer[], seed: number, track: string, mode: 'race' | ArenaMode = 'race'): RaceSetup {
  let s = seed;
  const rand = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const taken = new Set(racers.map((r) => r.carId));
  const spare = [...CARS.filter((c) => !taken.has(c.id)), ...CARS.filter((c) => taken.has(c.id))].map((c) => c.id);
  const spots = Array.from({ length: LIVE_CARS }, (_, i) => ({ i, r: rand() })).sort((a, b) => a.r - b.r).map((x) => x.i);
  const cars: RaceCar[] = Array.from({ length: LIVE_CARS }, () => ({ carId: '' }));
  racers.slice(0, LIVE_MAX).forEach((r, n) => (cars[spots[n]] = { carId: r.carId, racer: r.racer }));
  let b = 0;
  for (let i = 0; i < LIVE_CARS; i++) if (cars[i].carId === '') cars[i] = { carId: spare[b % spare.length], bot: levelShare('medium', b++), lvl: 'medium' };
  return { track: pickableTrack(track) ? track : 'scrapyard', laps: DEFAULT_LAPS, seed, cars, mode: isArenaMode(mode) ? mode : 'live' };
}

/** The car number of a racer in a live setup, or −1. */
export const carOfRacer = (setup: RaceSetup, racer: number): number => setup.cars.findIndex((c) => c.racer === racer);

/** Gives a race the live rules: `mine` are the cars this device decides. The race shows `show`'s crates and cans. */
export function makeLive(race: Race, mine: readonly boolean[], show: number): LiveWorld {
  const w = race.world;
  const live: LiveWorld = {
    mine: [...mine],
    crates: w.cars.map(() => w.track.crates.map(() => 0)),
    cans: w.cars.map(() => w.track.cans.map(() => 0)),
    pending: [],
  };
  w.live = live;
  if (show >= 0) {
    w.crates = live.crates[show];
    w.cans = live.cans[show];
  }
  return live;
}

/**
 * The soft push on car k from the cars it overlaps (a spring, capped), rounded so the replay adds exactly the same; null
 * if none. The device adds it to the car's sideways speed just before the step and records it.
 */
export function softPush(w: World, k: number): [number, number] | null {
  const A = w.cars[k];
  if (A.tow > 0 || A.out || A.finished >= 0) return null;
  let px = 0;
  let pz = 0;
  for (let j = 0; j < w.cars.length; j++) {
    if (j === k) continue;
    const B = w.cars[j];
    if (B.tow > 0 || B.out) continue;
    const dx = A.x - B.x;
    const dz = A.z - B.z;
    const dd = dx * dx + dz * dz;
    if (dd >= PUSH_GAP * PUSH_GAP || (A.y - B.y) * (A.y - B.y) > 4) continue;
    const d = Math.sqrt(dd);
    const depth = PUSH_GAP - d;
    px += (d > 1e-6 ? dx / d : 1) * depth * PUSH_K;
    pz += (d > 1e-6 ? dz / d : 0) * depth * PUSH_K;
  }
  const m = Math.hypot(px, pz);
  if (m < 0.01) return null;
  if (m > PUSH_MAX) {
    px = (px * PUSH_MAX) / m;
    pz = (pz * PUSH_MAX) / m;
  }
  return [Math.round(px * 1000) / 1000, Math.round(pz * 1000) / 1000];
}

/** A push: [step, sideways x, sideways z]. A hit from outside: [step, ...LiveEffect]. A crate's weapon: [crate, item, count]. */
export type LivePush = [step: number, px: number, pz: number];
export type LiveHit = [step: number, ...rest: LiveEffect];
export type LiveRoll = [crate: number, item: number, count: number];
/** A pit crew load: 0 an oil slick (wrong), 1 one weapon, 2 three, 3 skipped (no weapon, oiled tyres for 30 s). */
export type Load = 0 | 1 | 2 | 3;
/** A crate the device opened: its number, the step its weapon lands and the pit crew load it used. */
export type LiveArm = [crate: number, step: number, load: Load];

export const LOAD_KINDS: readonly ArmKind[] = ['wrong', 'right', 'triple', 'skip'];
/** A pit crew answer as a load: 3 (not answered), 0 (wrong), 1 (right), 2 (quick right). */
export const loadOf = (mark: { right: boolean; quick: boolean } | undefined): Load => (!mark ? 3 : !mark.right ? 0 : mark.quick ? 2 : 1);
/** How good a load is (a skip is worst), so a device can never claim better than its answers. */
const LOAD_RANK: Record<Load, number> = { 3: -1, 0: 0, 1: 1, 2: 2 };

export interface LiveFinish {
  id: number;
  /** The step the device saw its car finish (the replay must agree). */
  steps: number;
  inputs: string;
  log: InputLog;
  arms: LiveArm[];
  pushes: LivePush[];
  hits: LiveHit[];
  rolls: LiveRoll[];
  /** An arena game: the room's signed final order (arena.ts; the place comes from it). */
  fin?: string;
}

const isInt = (n: unknown, lo: number, hi: number): n is number => Number.isInteger(n) && (n as number) >= lo && (n as number) <= hi;
const isNum = (n: unknown, lo: number, hi: number): n is number => typeof n === 'number' && Number.isFinite(n) && n >= lo && n <= hi;

/** A hit as sent: only the shapes the engine makes (every hit only slows you, so nothing is gained by adding them). */
export function readEffect(x: readonly unknown[]): LiveEffect | null {
  if (x[0] === 1) return x.length === 2 && isInt(x[1], 0, 9) ? [1, x[1]] : null;
  if (x[0] !== 0 || x.length !== 7) return null;
  const [, by, n, cause, flat, mul, safe0] = x;
  if (!isNum(by, 0, 1) || !isInt(n, 0, 600) || !isInt(cause, 0, 9) || (flat !== 0 && flat !== 1) || !isNum(mul, 0, 1) || (safe0 !== 0 && safe0 !== 1)) return null;
  return [0, by, n, cause, flat, mul, safe0];
}

/** Reads what a live finish sends; null if anything is out of shape or over its caps. */
export function parseLiveFinish(body: Record<string, unknown>): LiveFinish | null {
  const { id, steps, inputs, arms, pushes, hits, rolls, fin } = body;
  if (fin !== undefined && (typeof fin !== 'string' || fin.length > 2000)) return null;
  if (!isInt(id, 1, Number.MAX_SAFE_INTEGER) || !isInt(steps, 1, MAX_RACE_STEPS) || typeof inputs !== 'string' || inputs.length > 60_000) return null;
  const log = decodeLog(inputs);
  if (!log) return null;
  if (!Array.isArray(arms) || arms.length > 200 || !Array.isArray(pushes) || pushes.length > MAX_PUSHES) return null;
  if (!Array.isArray(hits) || hits.length > MAX_EFFECTS || !Array.isArray(rolls) || rolls.length > 200) return null;
  const a: LiveArm[] = [];
  for (const x of arms) {
    if (!Array.isArray(x) || x.length !== 3 || !isInt(x[0], 0, 199) || !isInt(x[1], 0, MAX_RACE_STEPS) || !isInt(x[2], 0, 3)) return null;
    a.push([x[0], x[1], x[2] as Load]);
  }
  if (a.some((x, i) => x[0] !== i)) return null;
  const p: LivePush[] = [];
  let total = 0;
  for (const x of pushes) {
    if (!Array.isArray(x) || x.length !== 3 || !isInt(x[0], 0, MAX_RACE_STEPS) || !isNum(x[1], -PUSH_MAX, PUSH_MAX) || !isNum(x[2], -PUSH_MAX, PUSH_MAX)) return null;
    const last = p[p.length - 1];
    if (last && x[0] <= last[0]) return null;
    if (Math.hypot(x[1], x[2]) > PUSH_MAX + 0.002) return null;
    total += Math.hypot(x[1], x[2]);
    p.push([x[0], x[1], x[2]]);
  }
  if (total > PUSH_BUDGET + 1) return null;
  const h: LiveHit[] = [];
  for (const x of hits) {
    if (!Array.isArray(x) || !isInt(x[0], 0, MAX_RACE_STEPS)) return null;
    const e = readEffect(x.slice(1));
    const last = h[h.length - 1];
    if (!e || (last && x[0] < last[0])) return null;
    h.push([x[0], ...e] as LiveHit);
  }
  const r: LiveRoll[] = [];
  for (const x of rolls) {
    if (!Array.isArray(x) || x.length !== 3 || !isInt(x[0], 0, 199) || !isInt(x[1], 0, WEAPONS.length - 1) || !isInt(x[2], 1, 3)) return null;
    const wp = WEAPONS[x[1]];
    // A live race has no tow hook or Scrambler; three only of a weapon that comes in threes.
    if (wp.id === 'hook' || wp.id === 'scrambler' || x[2] === 2 || (x[2] === 3 && !wp.triple)) return null;
    r.push([x[0], x[1], x[2]]);
  }
  return { id, steps, inputs, log, arms: a, pushes: p, hits: h, rolls: r, ...(typeof fin === 'string' ? { fin } : {}) };
}

export interface LiveReplay {
  /** The step the car finished (−1 if it didn't), and its best lap. */
  finished: number;
  bestLap: number;
}

/**
 * Replays one racer's car on its own (the server's finish check): its keys, the crates' loads as the server marked them,
 * and its pushes, hits and weapon rolls from the record. Every other car is parked on the grid and touches nothing.
 */
export function replayLive(
  setup: RaceSetup, me: number, log: InputLog, arms: readonly Arm[], pushes: readonly LivePush[], hits: readonly LiveHit[], rolls: readonly LiveRoll[],
): LiveReplay {
  const parked: RaceSetup = { ...setup, cars: setup.cars.map((c, k) => (k === me ? { carId: c.carId, racer: c.racer } : { carId: c.carId })), arms: setup.cars.map((_, k) => (k === me ? arms : [])) };
  const race = newRace(parked);
  const w = race.world;
  const live = makeLive(race, w.cars.map((_, k) => k === me), -1);
  const given: ({ item: number; count: number } | undefined)[] = [];
  for (const [crate, item, count] of rolls) given[crate] = { item, count };
  live.rolls = w.cars.map((_, k) => (k === me ? given : []));
  const byStep = new Map<number, LiveEffect[]>();
  for (const [s, ...e] of hits) {
    const list = byStep.get(s) ?? [];
    list.push(e as unknown as LiveEffect);
    byStep.set(s, list);
  }
  live.inject = (s) => byStep.get(s);
  const play = inputPlayer(log);
  const still: Input = decodeInput(NEUTRAL);
  const car = w.cars[me];
  let p = 0;
  while (w.step < MAX_RACE_STEPS && car.finished < 0) {
    while (p < pushes.length && pushes[p][0] < w.step) p++;
    if (p < pushes.length && pushes[p][0] === w.step) {
      car.px += pushes[p][1];
      car.pz += pushes[p][2];
    }
    const inputs = w.cars.map((_, k) => (k === me ? decodeInput(play(w.step)) : still));
    step(w, inputs);
  }
  return { finished: car.finished, bestLap: car.bestLap };
}

/** The arms the server gives a live finish: each crate's load, never better than the pit crew answers it marked. */
export function liveArms(report: readonly LiveArm[], loads: readonly Load[]): Arm[] | null {
  const out: Arm[] = [];
  for (const [crate, at, load] of report) {
    const best = crate < PIT_QUESTIONS ? loads[crate] ?? 3 : 0;
    if (LOAD_RANK[load] > LOAD_RANK[best]) return null;
    out.push({ step: at, kind: LOAD_KINDS[load] });
  }
  return out;
}

/** Each crate's weapon fits its load: an oil slick for 0, one of anything for 1, three (of a weapon that comes in threes) for 2, none for a skip. */
export function rollsFit(arms: readonly LiveArm[], rolls: readonly LiveRoll[]): boolean {
  const oil = WEAPONS.findIndex((wp) => wp.id === 'oil');
  return rolls.every(([crate, item, count]) => {
    const arm = arms[crate];
    if (!arm) return false;
    if (arm[2] === 3) return false;
    if (arm[2] === 0) return item === oil && count === 1;
    if (arm[2] === 1) return count === 1;
    return count === (WEAPONS[item].triple ? 3 : 1);
  });
}

/** A random 4-digit Lobby code (1000 to 9999). */
export const lobbyCode = (r: number): string => String(1000 + Math.floor(r * 9000));
