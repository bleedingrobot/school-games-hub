/**
 * Delivery Dash's rules for the shared match room (docs/game-guide/12-two-player-live.md, docs/DASH-PLAN.md). A match is best of
 * three legs: a snack break first (questions for both at once; right answers fill turbo cells), then a Gate Race, a Parcel Dash or
 * a Stunt Show. Each device drives its own car, so steering never waits for the wifi, and says where the car is; the room checks
 * it could have got there, counts the gates and stops, and says who won. The same rules run in the page against a rival.
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK, type QuestionBreak } from '../duo/break';
import type { DuoNumbers, DuoRules, Seat } from '../duo/types';
import {
  CARS, DRIVE, EASE, FIRST_LOOK, FRIEND_LEGS, LEG, MAX_EASE, MAX_LEGS, PAINT_IDS, RIVALS, STAND_IN, STUNT_RATE, TOPS, placeOf,
  type Kind, type Look, type PlaceId,
} from './config';
import { courseFor, gridOf, type Course } from './course';
import { arrived, drive, newDriver, sendTo, type Driver, type Pose } from './driver';

interface Seated {
  pose: Pose;
  /** When the car was there, on the clock of whoever drives it (ms): the other device draws a smooth drive from these. */
  at: number;
  /** Goes up each time the room moves the car itself; a device's older messages are then out of date. */
  tp: number;
  /** The device has built its city. */
  set: boolean;
  driver: Driver | null;
  /** Gates or stops done this leg, and stunt points. */
  goal: number;
  points: number;
  /** How far this car could still have gone, metres, and how many points it could still have won. */
  credit: number;
  room: number;
  /** When it was last seen off the ground. */
  air: number;
}
interface Tally {
  legs: number;
  gates: number;
  parcels: number;
  tricks: number;
  show: number;
  fast: number;
}

export interface DashState {
  place: PlaceId;
  looks: [Look, Look];
  rival: number | null;
  ease: number;
  legs: Kind[];
  need: number;
  /** The leg on now, from 0. */
  leg: number;
  kind: Kind;
  seed: number;
  phase: 'snack' | 'load' | 'go' | 'rest';
  /** Since this part began; in `go` it starts below 0, for the countdown. */
  ms: number;
  pause: QuestionBreak | null;
  cells: [number, number];
  wins: [number, number];
  cars: [Seated, Seated];
  result: { winner: Seat | null } | null;
  tally: [Tally, Tally];
  random: number;
  over: { winner: Seat | null } | null;
}

/** What a device sends: no question to be had, the city is built, where its car is, or a trick it has landed. */
export type DashMove =
  | 'pass' | 'set'
  | [tp: number, at: number, x: number, y: number, z: number, yaw: number, speed: number, flags: number, flip: number, roll: number]
  | ['s', tp: number, points: number, tricks: number];
/** A car as it is sent: when (ms, its driver's clock), x, y, z (tenths of a metre), yaw (hundredths), speed, flags, flip, roll. */
export type PackedPose = [number, number, number, number, number, number, number, number, number];

export interface DashView {
  p: DashState['phase'];
  i: PlaceId;
  l: number;
  k: Kind;
  /** The course is worked out from this. */
  cs: number;
  w: [number, number];
  c: [number, number];
  /** Snack break: answered, right, seconds gone. */
  q?: { a: [number, number]; r: [number, number]; s: number };
  /** Ms since the start, below 0 in the countdown. */
  t: number;
  a: [PackedPose, PackedPose];
  n: number;
  g: [number, number];
  s: [number, number];
  /** Who the computer is driving for. */
  b: [0 | 1, 0 | 1];
  r?: { w: Seat | null };
}

const isLook = (raw: unknown): raw is Look => {
  const l = raw as Look | null;
  return !!l && typeof l === 'object' && CARS.includes(l.car) && PAINT_IDS.includes(l.paint) && TOPS.includes(l.top);
};
const lookOf = ({ car, paint, top }: Look): Look => ({ car, paint, top });
const setupOf = (raw: unknown) => {
  const s = (raw && typeof raw === 'object' ? raw : {}) as { rival?: unknown; place?: unknown; ease?: unknown };
  const rival = Number.isInteger(s.rival) && RIVALS[s.rival as number] ? (s.rival as number) : null;
  return { rival, ease: Math.min(MAX_EASE, Math.max(0, Number(s.ease) || 0)), place: rival === null ? placeOf(s.place).id : RIVALS[rival].place };
};
const next = (s: { random: number }) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let v = s.random;
  v = Math.imul(v ^ (v >>> 15), v | 1);
  v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
  return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
};
const levelOf = (s: DashState, seat: Seat) => (seat === 1 && s.rival !== null
  ? { good: RIVALS[s.rival].good, skill: Math.max(0, RIVALS[s.rival].skill - s.ease * EASE) } : STAND_IN);
const other = (seat: Seat): Seat => (seat ? 0 : 1);
const courseOf = (s: DashState): Course => courseFor(s.kind, s.place, s.seed);

function newLeg(s: DashState) {
  s.leg++;
  s.kind = s.legs[s.leg % s.legs.length];
  s.seed = Math.floor(next(s) * 1e6);
  s.phase = 'snack';
  s.ms = 0;
  s.result = null;
  s.pause = newBreak([s.cars[0].driver ? levelOf(s, 0).good : null, s.cars[1].driver ? levelOf(s, 1).good : null]);
}

/** Cars on the start line, waiting for anyone still building the city. */
function toLine(s: DashState) {
  const b = s.pause as QuestionBreak;
  s.cells = [breakWon(b, 0), breakWon(b, 1)];
  s.pause = null;
  s.phase = 'load';
  s.ms = 0;
  const course = courseOf(s);
  s.cars.forEach((c, i) => {
    c.pose = { ...gridOf(course, i as Seat), y: 0, v: 0, flip: 0, roll: 0, f: 0 };
    c.tp++;
    c.goal = c.points = 0;
    c.credit = 40;
    c.room = 800;
    c.air = -9999;
    if (c.driver) sit(s, i as Seat);
  });
}

/** Puts the computer in a car, wherever the car is. */
function sit(s: DashState, seat: Seat) {
  const c = s.cars[seat];
  c.driver = newDriver(levelOf(s, seat).skill);
  c.driver.v = Math.max(0, Math.min(25, c.pose.v));
  if (s.phase !== 'snack') aim(s, seat);
}

function aim(s: DashState, seat: Seat) {
  const c = s.cars[seat];
  if (!c.driver) return;
  const goal = courseOf(s).goals[c.goal];
  if (goal) sendTo(c.driver, c.pose, goal);
  // A Stunt Show has nowhere to be: it drives round this part of the city.
  else sendTo(c.driver, c.pose, courseFor('gates', s.place, 1 + Math.floor(next(s) * 5)).goals[Math.floor(next(s) * LEG.gates)]);
}

/** The car went from one spot to another: any gates or stops on the way count, in order. */
function passed(s: DashState, seat: Seat, x0: number, z0: number) {
  const c = s.cars[seat];
  const { goals } = courseOf(s);
  const radius = s.kind === 'gates' ? LEG.gateRadius : LEG.stopRadius;
  const { x, z, y } = c.pose;
  while (c.goal < goals.length && y < 9) {
    const g = goals[c.goal];
    const dx = x - x0;
    const dz = z - z0;
    const long = dx * dx + dz * dz;
    const u = long ? Math.max(0, Math.min(1, ((g.x - x0) * dx + (g.z - z0) * dz) / long)) : 0;
    if (Math.hypot(x0 + dx * u - g.x, z0 + dz * u - g.z) > radius) return;
    c.goal++;
    if (s.kind === 'gates') s.tally[seat].gates++;
    else if (c.goal % 2 === 0) s.tally[seat].parcels++;
    if (c.goal >= goals.length) finish(s, seat);
    else aim(s, seat);
  }
}

function finish(s: DashState, winner: Seat | null) {
  if (s.phase !== 'go') return;
  if (winner !== null) {
    s.wins[winner]++;
    const t = s.tally[winner];
    t.legs++;
    if (s.kind === 'gates' && s.cars[winner].goal >= LEG.gates) t.fast = t.fast ? Math.min(t.fast, s.ms) : s.ms;
  }
  if (s.kind === 'stunts') s.tally.forEach((t, i) => (t.show = Math.max(t.show, s.cars[i].points)));
  s.result = { winner };
  s.phase = 'rest';
  s.ms = 0;
}

/** Out of time: the better show, or whoever is further on. */
function ahead(s: DashState): Seat | null {
  const [a, b] = s.cars;
  if (s.kind === 'stunts') return a.points === b.points ? null : a.points > b.points ? 0 : 1;
  if (a.goal !== b.goal) return a.goal > b.goal ? 0 : 1;
  const { goals } = courseOf(s);
  const far = (c: Seated) => Math.hypot(goals[c.goal].x - c.pose.x, goals[c.goal].z - c.pose.z);
  return Math.abs(far(a) - far(b)) < 1 ? null : far(a) < far(b) ? 0 : 1;
}

const whole = (v: unknown, lo: number, hi: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi;
const pack = ({ at, pose: { x, y, z, yaw, v, f, flip, roll } }: Seated): PackedPose => [
  at, Math.round(x * 10), Math.round(y * 10), Math.round(z * 10), Math.round(yaw * 100), Math.round(v), f, flip, roll,
];

export const dash: DuoRules<DashState> = {
  id: 'dash',
  tickMs: 100,
  maxMessage: 120,
  readPick(raw, seat, setup): Look {
    const { rival } = setupOf(setup);
    if (seat === 1 && rival !== null) return lookOf(RIVALS[rival]);
    return isLook(raw) ? lookOf(raw) : { ...FIRST_LOOK, paint: seat ? 'blue' : 'yellow' };
  },
  start({ seed, picks, bots, setup }) {
    const { rival, ease, place } = setupOf(setup);
    const looks = picks as [Look, Look];
    const car = (bot: boolean): Seated => ({
      pose: { x: 0, y: 0, z: 0, yaw: 0, v: 0, flip: 0, roll: 0, f: 0 }, at: 0, tp: 0, set: false, driver: bot ? newDriver(0) : null,
      goal: 0, points: 0, credit: 0, room: 0, air: -9999,
    });
    const blank = (): Tally => ({ legs: 0, gates: 0, parcels: 0, tricks: 0, show: 0, fast: 0 });
    const s: DashState = {
      place, looks: [lookOf(looks[0]), lookOf(looks[1])], rival, ease, legs: [], need: 1, leg: -1, kind: 'gates', seed: 0, phase: 'snack', ms: 0,
      pause: null, cells: [0, 0], wins: [0, 0], cars: [car(bots[0]), car(bots[1])], result: null, tally: [blank(), blank()], random: seed >>> 0, over: null,
    };
    s.legs = rival === null ? [...FRIEND_LEGS] : [...RIVALS[rival].legs];
    // Friends get the three kinds in any order.
    if (rival === null) {
      for (let i = s.legs.length - 1; i > 0; i--) {
        const j = Math.floor(next(s) * (i + 1));
        [s.legs[i], s.legs[j]] = [s.legs[j], s.legs[i]];
      }
    }
    s.need = s.legs.length > 1 ? 2 : 1;
    newLeg(s);
    return s;
  },
  input(s, seat, raw) {
    const c = s.cars[seat];
    // No question could be fetched: it counts as answered, so nobody waits for it.
    if (raw === 'pass') {
      if (s.pause) breakBoost(s.pause, seat, { id: '', right: false, quick: false });
      return;
    }
    if (raw === 'set') {
      c.set = true;
      return;
    }
    if (!Array.isArray(raw) || c.driver) return;
    if (raw[0] === 's') {
      const [, tp, points, tricks] = raw as unknown[];
      if (raw.length !== 4 || tp !== c.tp || s.kind !== 'stunts' || s.phase !== 'go' || s.ms < 0 || !whole(points, 1, 20_000) || !whole(tricks, 0, 20)) return;
      const got = Math.floor(Math.min(points, c.room));
      c.room -= got;
      c.points += got;
      // Only a car just seen in the air can have landed something.
      if (tricks && s.ms - c.air < 4000) s.tally[seat].tricks += Math.min(tricks, 4);
      return;
    }
    const [tp, at, x, y, z, yaw, v, f, flip, roll] = raw as unknown[];
    if (raw.length !== 10 || tp !== c.tp || (s.phase !== 'go' && s.phase !== 'rest') || (s.phase === 'go' && s.ms < 0)) return;
    if (!whole(at, 0, 1e9) || !whole(x, -9999, 9999) || !whole(y, -500, 3000) || !whole(z, -9999, 9999) || !whole(yaw, -100_000, 100_000) || !whole(v, -200, 200)
      || !whole(f, 0, 7) || !whole(flip, -100_000, 100_000) || !whole(roll, -100_000, 100_000)) return;
    const { x: x0, z: z0 } = c.pose;
    const far = Math.hypot(x / 10 - x0, z / 10 - z0);
    if (far > c.credit) {
      // It could not have got there: back to where it was.
      c.tp++;
      return;
    }
    c.credit -= far;
    c.at = at;
    c.pose = { x: x / 10, y: y / 10, z: z / 10, yaw: (yaw % 628) / 100, v, f, flip: flip % 360, roll: roll % 360 };
    if (f & 4) c.air = s.ms;
    if (s.phase === 'go') passed(s, seat, x0, z0);
  },
  boost(s, seat, b) {
    if (s.pause) breakBoost(s.pause, seat, b, READ_BREAK);
  },
  computer(s, seat, on) {
    const c = s.cars[seat];
    c.tp++;
    if (on) sit(s, seat);
    else c.driver = null;
    if (s.pause) breakComputer(s.pause, seat, on ? levelOf(s, seat).good : null);
  },
  tick(s, ms) {
    if (s.over) return;
    const random = () => next(s);
    if (s.pause) {
      // A pupil who has finished never waits for a computer player to think.
      for (const i of [0, 1] as const) {
        const c = s.pause.computer[i];
        if (c && !s.cars[other(i)].driver && s.pause.answered[other(i)] >= BREAK.each) c.at = Math.min(c.at, s.pause.ms + 300);
      }
      if (breakTick(s.pause, ms, random)) toLine(s);
      return;
    }
    s.ms += ms;
    if (s.phase === 'load') {
      if (s.cars.every((c) => c.set || c.driver) || s.ms >= LEG.loadMs) {
        s.phase = 'go';
        s.ms = -LEG.countdownMs;
      }
      return;
    }
    if (s.phase === 'rest') {
      if (s.ms < LEG.restMs) return;
      const [a, b] = s.wins;
      if (Math.max(a, b) >= s.need || s.leg + 1 >= MAX_LEGS) s.over = { winner: a === b ? null : a > b ? 0 : 1 };
      else newLeg(s);
      return;
    }
    if (s.ms <= 0) return;
    for (const seat of [0, 1] as const) {
      const c = s.cars[seat];
      c.credit = Math.min(LEG.fastest * 5, c.credit + (LEG.fastest * ms) / 1000);
      c.room = Math.min(STUNT_RATE.most, c.room + (STUNT_RATE.perSecond * ms) / 1000);
      if (!c.driver || s.phase !== 'go') continue;
      c.at += ms;
      const { x, z } = c.pose;
      const extra = s.ms < s.cells[seat] * DRIVE.cellMs ? DRIVE.perCell * s.cells[seat] : 0;
      const won = drive(c.driver, c.pose, ms, extra, s.kind === 'stunts', random);
      if (won) {
        c.points += won;
        s.tally[seat].tricks++;
      }
      passed(s, seat, x, z);
      if (c.driver && arrived(c.driver)) aim(s, seat);
    }
    if (s.phase === 'go' && s.ms >= (s.kind === 'stunts' ? LEG.stuntMs : LEG.longestMs)) finish(s, ahead(s));
  },
  view(s, seat): DashView {
    const [a, b] = s.cars;
    return {
      p: s.phase, i: s.place, l: s.leg, k: s.kind, cs: s.seed, w: s.wins, c: s.cells,
      ...(s.pause ? { q: { a: s.pause.answered, r: s.pause.right, s: Math.floor(s.pause.ms / 1000) } } : {}),
      // Only the race needs a clock that moves every tick.
      t: s.phase === 'go' ? s.ms : 0, a: [pack(a), pack(b)], n: s.cars[seat].tp, g: [a.goal, b.goal], s: [a.points, b.points],
      b: [a.driver ? 1 : 0, b.driver ? 1 : 0], ...(s.result ? { r: { w: s.result.winner } } : {}),
    };
  },
  over(s) {
    if (!s.over) return null;
    const add = ({ legs, gates, parcels, tricks }: Tally): DuoNumbers => ({ legs, gates, parcels, tricks });
    const best = (t: Tally): DuoNumbers => ({ show: t.show });
    const least = (t: Tally): DuoNumbers => (t.fast ? { fast: Math.round(t.fast / 100) / 10 } : {});
    const [a, b] = s.tally;
    return { winner: s.over.winner, add: [add(a), add(b)], best: [best(a), best(b)], least: [least(a), least(b)] };
  },
};

/** Seconds a snack break usually lasts, for the clock on the screen. */
export const SNACK_SECONDS = BREAK.ms / 1000;
export default dash;
