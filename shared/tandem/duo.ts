/**
 * Tandem Drift's rules for the live match room (docs/game-guide/12-two-player-live.md). Two pupils drive one car: one has the
 * wheel, the other the pedals. The room runs the car (car.ts) from both halves; a half the computer holds comes from pilot.ts.
 * A device sends what it is holding, numbered, and the room says which it used last, so the device can run the car a moment
 * ahead and its own half answers at once (src/games/tandem/drive.ts).
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK, type QuestionBreak } from '../duo/break';
import type { DuoBoost, DuoRules, Seat } from '../duo/types';
import { FALL, newCar, NOTHING, step, STEP_MS, type Car, type Controls } from './car';
import { locate, spot, type Course } from './course';
import { COURSES, courseFor, LONG, starsFor } from './courses';
import { newPilot, pedalsFor, steerFor, wantsHorn, type Pilot } from './pilot';

export const MAX_TURBOS = 9;
export const TURBO_MS = 1700;
/** How long the car takes to come back after a fall. */
export const BACK_MS = 1100;
/** After this many falls in one part, or this long in it, the pair may be towed on. */
export const FALLS_TO_TOW = 3;
export const WAIT_TO_TOW_MS = 40_000;
/** Swapping jobs again takes this long. */
export const SWAP_MS = 1500;
export const CARS_N = 12;
const GOOD = 0.75;
const LONG_MS = 45_000;
/** The Long Road: time won for the first part driven (a little less each one after), and for each point of a pit stop. */
export const LONG_PART_MS = 10_000;
export const LONG_RIGHT_MS = 1000;

export type Job = 0 | 1; // the wheel, the pedals
export interface Pick { lv: number; car: number; job: Job; say: boolean }

interface Half extends Controls {
  /** The number of the message these came in, and how long the room has used them, ms. */
  n: number;
  age: number;
  bot: Pilot | null;
  /** The computer only has it while this pupil answers a question for a turbo. */
  think: boolean;
  /** Wants to swap jobs. */
  swap: boolean;
}

export interface TandemState {
  lv: number;
  seed: number;
  look: number;
  t: number;
  q: QuestionBreak | null;
  /** The part of the course the car is in, and pit stops done. */
  part: number;
  pits: number;
  car: Car;
  halves: [Half, Half];
  /** Which seat has the wheel. */
  wheel: Seat;
  /** Swap gates gone through, swaps in all, and when the last one was. */
  gates: number;
  swaps: number;
  swapAt: number;
  /** When and where the horn last went. */
  horn: [number, number];
  got: number[];
  turbos: number;
  used: number;
  /** Counts each time the car is put somewhere. */
  sp: number;
  out: number;
  falls: number;
  here: number;
  partMs: number;
  /** Best drift boosts and longest jump, for fun. */
  drifts: number;
  /** The Long Road: time left, and metres. */
  left: number;
  far: number;
  done: number;
  random: number;
}

const kept = new Map<string, Course>();
/** The course a state is about, built once. */
export function courseOf(lv: number, seed: number): Course {
  const key = lv === LONG ? `r${seed}` : String(lv);
  let c = kept.get(key);
  if (!c) {
    if (kept.size > 6) kept.clear();
    c = courseFor(lv, seed);
    kept.set(key, c);
  }
  return c;
}

const rnd = (s: TandemState) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let t = s.random;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const num = (v: unknown, lo: number, hi: number, or = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : or);
const whole = (v: unknown, lo: number, hi: number, or = 0) => Math.round(num(v, lo, hi, or));

/** How fast the computer drives, m/s: gently on the first courses. */
export const botCap = (lv: number, part: number): number => (lv === LONG ? Math.min(20, 14.5 + part * 0.25) : Math.min(20, 13.5 + lv * 0.24));

/** Both halves put together. */
export function together(halves: readonly [Controls, Controls], wheel: Seat): Controls {
  const pedals = halves[wheel === 0 ? 1 : 0];
  return { steer: halves[wheel].steer, gas: pedals.gas, brake: pedals.brake, drift: pedals.drift };
}

const half = (bot: boolean): Half => ({ ...NOTHING, n: 0, age: 0, bot: bot ? newPilot() : null, think: false, swap: false });
const isBot = (s: TandemState, seat: Seat) => s.halves[seat].bot !== null && !s.halves[seat].think;
const pitStop = (s: TandemState) => newBreak([isBot(s, 0) ? GOOD : null, isBot(s, 1) ? GOOD : null]);

function place(s: TandemState, c: Course, at: number) {
  s.car = newCar(spot(c, at, 0), Math.floor(at / 2));
  s.sp++;
  s.out = 0;
}

function enter(s: TandemState, part: number) {
  s.part = part;
  s.here = 0;
  s.partMs = 0;
}

function swapJobs(s: TandemState) {
  s.wheel = s.wheel === 0 ? 1 : 0;
  s.swaps++;
  s.swapAt = s.t;
  for (const h of s.halves) {
    h.swap = false;
    if (h.bot) h.bot = newPilot();
  }
}

/** The computer looks after a half while its pupil answers a question, so the car never waits. */
function thinking(h: Half, on: boolean) {
  if (h.think === on) return;
  Object.assign(h, NOTHING, { think: on, bot: on ? newPilot() : null });
}

export const mayTow = (s: TandemState): boolean => !s.done && (s.here >= FALLS_TO_TOW || s.partMs > WAIT_TO_TOW_MS);

function turbo(s: TandemState) {
  if (s.turbos < 1 || s.car.boost > 600 || s.out > 0) return;
  s.turbos--;
  s.used++;
  s.car.boost = Math.max(s.car.boost, TURBO_MS);
}

/** One small step of play. */
function drive(s: TandemState, c: Course, ms: number) {
  s.t += ms;
  s.partMs += ms;
  if (s.out > 0) {
    s.out -= ms;
    if (s.out <= 0) place(s, c, c.stops[s.part] + 4);
    return;
  }
  for (const h of s.halves) h.age += ms;
  const u = together(s.halves, s.wheel);
  const w = step(c, s.car, u, s.t, ms, s.horn, (what) => {
    if (what === 'drift') s.drifts++;
  });
  if (s.car.y < w.y - FALL) {
    s.out = BACK_MS;
    s.falls++;
    s.here++;
    return;
  }
  c.wheels.forEach((g, i) => {
    if (!s.got[i] && Math.abs(g.s - w.s) < 2.6 && Math.abs(g.d - w.d) < 2.3) s.got[i] = 1;
  });
  while (s.gates < c.swaps.length && w.s >= c.swaps[s.gates]) {
    s.gates++;
    swapJobs(s);
  }
  if (!s.car.air && w.s >= c.stops[s.part + 1] && s.part < c.stops.length - 1) {
    enter(s, s.part + 1);
    if (s.lv === LONG) s.left += Math.max(4000, LONG_PART_MS - s.part * 380);
    if (s.part >= c.stops.length - 1) s.done = 1;
  }
  s.far = Math.max(s.far, w.s);
}

const rules: DuoRules<TandemState> = {
  id: 'tandem',
  tickMs: 50,
  maxMessage: 200,
  readPick(raw, seat, setup): Pick {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const from = (setup && typeof setup === 'object' ? setup : {}) as Record<string, unknown>;
    return { lv: whole(r.lv ?? from.lv, 0, COURSES.length, 1), car: whole(r.car, 0, CARS_N - 1), job: r.job === 0 || r.job === 1 ? r.job : seat, say: r.say === true };
  },
  start({ seed, picks, bots }) {
    const [a, b] = picks as [Pick, Pick];
    // The first seat says which course and car, or the other one if the first has gone.
    const second = b.say && (!a.say || bots[0]);
    const lv = second ? b.lv : a.lv;
    const c = courseOf(lv, seed);
    // Each gets the job they asked for. Both the same: whoever's turn it is by the seed.
    const wheel: Seat = bots[1] ? (a.job === 0 ? 0 : 1) : bots[0] ? (b.job === 0 ? 1 : 0) : a.job !== b.job ? (a.job === 0 ? 0 : 1) : seed & 1 ? 1 : 0;
    const s: TandemState = {
      lv, seed, look: second ? b.car : a.car, t: 0, q: null, part: 0, pits: 0, car: newCar(spot(c, 14, 0), 7), halves: [half(bots[0]), half(bots[1])], wheel,
      gates: 0, swaps: 0, swapAt: -10_000, horn: [-100_000, 0], got: c.wheels.map(() => 0), turbos: 1, used: 0, sp: 1, out: 0, falls: 0, here: 0, partMs: 0, drifts: 0,
      left: lv === LONG ? LONG_MS : 0, far: 0, done: 0, random: seed >>> 0,
    };
    s.q = pitStop(s);
    return s;
  },
  input(s, seat, raw) {
    if (!raw || typeof raw !== 'object' || s.done) return;
    const m = raw as Record<string, unknown>;
    const h = s.halves[seat];
    if (isBot(s, seat)) return;
    if (m.k === 'think') {
      if (!s.q) thinking(h, m.on === 1);
      return;
    }
    if (h.bot) return;
    if (typeof m.n === 'number' && Number.isSafeInteger(m.n) && m.n > h.n) {
      h.n = m.n;
      h.age = 0;
      h.steer = whole(m.s, -100, 100) / 100;
      h.gas = m.g === 1 ? 1 : 0;
      h.brake = m.b === 1 ? 1 : 0;
      h.drift = m.d === 1 ? 1 : 0;
      return;
    }
    if (s.q) return;
    const c = courseOf(s.lv, s.seed);
    if (m.k === 'turbo') turbo(s);
    else if (m.k === 'horn') {
      if (s.t - s.horn[0] > 900) s.horn = [Math.round(s.t), Math.round(locate(c, s.car.x, s.car.z, s.car.i).s)];
    } else if (m.k === 'swap') {
      if (s.t - s.swapAt < SWAP_MS) return;
      h.swap = !h.swap;
      if (h.swap && (isBot(s, seat === 0 ? 1 : 0) || s.halves[seat === 0 ? 1 : 0].swap)) swapJobs(s);
    } else if (m.k === 'back') {
      if (s.out <= 0) s.out = BACK_MS;
    } else if (m.k === 'tow' && mayTow(s) && s.out <= 0) {
      // On the last part the tow stops just short of the line, so the pair still drive over it.
      const last = s.part >= c.stops.length - 2;
      if (!last) enter(s, s.part + 1);
      while (s.gates < c.swaps.length && c.swaps[s.gates] < c.stops[s.part]) s.gates++;
      place(s, c, last ? c.length - 16 : c.stops[s.part] + 4);
      if (last) [s.here, s.partMs] = [0, 0];
    }
  },
  boost(s, seat, b: DuoBoost) {
    if (s.q && !isBot(s, seat)) breakBoost(s.q, seat, b, READ_BREAK);
    else if (b.right) s.turbos = Math.min(MAX_TURBOS, s.turbos + 1);
  },
  computer(s, seat, on) {
    if (s.q) breakComputer(s.q, seat, on ? GOOD : null);
    const n = s.halves[seat].n;
    s.halves[seat] = { ...half(on), n };
  },
  tick(s, ms) {
    const c = courseOf(s.lv, s.seed);
    if (s.done) {
      s.done += ms;
      return;
    }
    if (s.q) {
      // The computer doesn't keep a pupil waiting once they have done theirs.
      for (const me of [0, 1] as const) {
        const b = s.q.computer[me];
        const pupil = me === 0 ? 1 : 0;
        if (b && !s.q.computer[pupil] && s.q.answered[pupil] >= BREAK.each) b.at = Math.min(b.at, s.q.ms + 400);
      }
      if (!breakTick(s.q, ms, () => rnd(s))) return;
      const won = breakWon(s.q, 0) + breakWon(s.q, 1);
      s.turbos = Math.min(MAX_TURBOS, s.turbos + won);
      if (s.lv === LONG && s.pits) s.left += won * LONG_RIGHT_MS;
      s.q = null;
      s.pits++;
    }
    // The computer's half, twice a tick.
    let left = ms;
    while (left > 0.01 && !s.done) {
      const part = Math.min(left, 25);
      for (const me of [0, 1] as const) {
        const h = s.halves[me];
        if (!h.bot || s.out > 0) continue;
        if (me === s.wheel) h.steer = Math.round(steerFor(c, s.car, s.t, s.horn, h.think ? [] : c.wheels.filter((_, i) => !s.got[i]), h.bot) * 100) / 100;
        else Object.assign(h, pedalsFor(c, s.car, s.t, s.horn, botCap(s.lv, s.part), h.bot, part));
        if (me === s.wheel && wantsHorn(c, s.car, s.t, s.horn)) s.horn = [Math.round(s.t), Math.round(s.car.i * 2)];
      }
      for (let k = 0; k < part - 0.01 && !s.done; k += STEP_MS) drive(s, c, Math.min(STEP_MS, part - k));
      left -= part;
    }
    if (s.done) return;
    if (s.lv === LONG) {
      s.left -= ms;
      if (s.left <= 0) s.done = 1;
    }
    if (s.pits - 1 < c.pits.length && s.part >= c.pits[s.pits - 1] && s.out <= 0) {
      for (const h of s.halves) if (h.think) thinking(h, false);
      s.q = pitStop(s);
    }
  },
  view(s) {
    return viewOf(s);
  },
  over(s) {
    if (s.done < 2200) return null;
    if (s.lv === LONG) {
      const road = Math.round(s.far);
      return { winner: null, add: [{ trips: 1 }, { trips: 1 }], best: [{ road }, { road }] };
    }
    const wheels = s.got.reduce((n, x) => n + x, 0);
    const add = { courses: 1, wheels, stars: starsFor(s.lv, wheels, s.t), swaps: s.swaps, ...(s.lv % 6 === 0 ? { big: 1 } : {}) };
    const ms = Math.round(s.t);
    return { winner: null, add: [add, { ...add }], best: [{ level: s.lv }, { level: s.lv }], least: [{ ms }, { ms }] };
  },
};
export default rules;

// ------------------------------------------------------------------ what is sent

/** The car as sent: x, y, z and their speeds in cm, heading, turn and wheel in thousandths, in the air, boost, slide, dizzy, road sample. */
export type CarSent = [number, number, number, number, number, number, number, number, number, number, number, number, number, number];

export interface TandemView {
  lv: number;
  sd: number;
  /** Which car it looks like. */
  lk: number;
  t: number;
  c: CarSent;
  /** What each seat is holding: steer in hundredths, and gas 1, brake 2, drift 4. */
  u: [[number, number], [number, number]];
  /** The newest message used from each seat, and for how long, ms. */
  n: [number, number];
  a: [number, number];
  /** The seat with the wheel, swaps so far, and who wants one. */
  w: Seat;
  sw: number;
  ws: [number, number];
  p: number;
  h: [number, number];
  /** Golden wheels got, a bit each. */
  k: number;
  tb: number;
  sp: number;
  df: number;
  out?: 1;
  tow?: 1;
  q?: { ms: number; ans: [number, number] };
  r?: number;
  end?: 1;
}

const m100 = (v: number) => Math.round(v * 100);
const m1000 = (v: number) => Math.round(v * 1000);
const held = (h: Controls): [number, number] => [m100(h.steer), (h.gas ? 1 : 0) | (h.brake ? 2 : 0) | (h.drift ? 4 : 0)];

export const unheld = (u: readonly [number, number]): Controls => ({ steer: u[0] / 100, gas: u[1] & 1, brake: (u[1] >> 1) & 1, drift: (u[1] >> 2) & 1 });
export const carOf = (c: CarSent): Car => ({
  x: c[0] / 100, y: c[1] / 100, z: c[2] / 100, vx: c[3] / 100, vy: c[4] / 100, vz: c[5] / 100, h: c[6] / 1000, yr: c[7] / 1000, st: c[8] / 1000,
  air: c[9] === 1, boost: c[10], slide: c[11], dizzy: c[12], i: c[13],
});

export function viewOf(s: TandemState): TandemView {
  const c = s.car;
  return {
    lv: s.lv, sd: s.seed, lk: s.look, t: Math.round(s.t),
    c: [m100(c.x), m100(c.y), m100(c.z), m100(c.vx), m100(c.vy), m100(c.vz), m1000(c.h), m1000(c.yr), m1000(c.st), c.air ? 1 : 0, Math.round(c.boost), Math.round(c.slide), Math.round(c.dizzy), c.i],
    u: [held(s.halves[0]), held(s.halves[1])], n: [s.halves[0].n, s.halves[1].n], a: [Math.round(s.halves[0].age), Math.round(s.halves[1].age)],
    w: s.wheel, sw: s.swaps, ws: [s.halves[0].swap ? 1 : 0, s.halves[1].swap ? 1 : 0], p: s.part, h: s.horn, k: s.got.reduce((n, g, i) => n | (g << i), 0), tb: s.turbos, sp: s.sp, df: s.drifts,
    ...(s.out > 0 ? { out: 1 as const } : {}), ...(mayTow(s) ? { tow: 1 as const } : {}),
    ...(s.q ? { q: { ms: Math.floor(s.q.ms / 1000) * 1000, ans: s.q.answered } } : {}),
    ...(s.lv === LONG ? { r: Math.max(0, Math.round(s.left / 100) * 100) } : {}), ...(s.done ? { end: 1 as const } : {}),
  };
}
