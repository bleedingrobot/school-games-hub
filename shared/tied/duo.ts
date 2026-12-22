/**
 * Tied Together's rules for the live match room (docs/game-guide/12-two-player-live.md). The rope ties the two players'
 * movement together, so the room runs both bodies (physics.ts) from the buttons each device says it is holding; each device
 * runs the same steps ahead of the room (src/games/tied/run.ts), so its own player still answers at once. Falls, flags,
 * balloons and questions are decided only here. A seat the computer plays is pressed for by pilot.ts.
 */
import { BREAK, breakBoost, breakComputer, breakTick, breakWon, newBreak, READ_BREAK, type QuestionBreak } from '../duo/break';
import type { DuoRules, Seat } from '../duo/types';
import { BEADS, gatesOf, LEVELS, RUSH, worldFor } from './levels';
import { boxFree, fallen, flagSpots, newBody, newSim, resetRoom, ROPE, STEP_MS, step, T, tileAt, WHO } from './physics';
import { think } from './pilot';
import type { Body, Role, Room, Sim, World } from './types';

export const MAX_BALLOONS = 9;
export const ROPES_N = 12;
/** Steps a balloon ride takes. */
const FLOAT = 50;
/** The two may be lifted over a room after this many oopses in it, or this long. */
export const LIFT_OOPS = 4;
export const LIFT_MS = 60_000;
/** A friend who doesn't answer a lift goes along after this long. */
const LIFT_WAIT = 6000;
/** Two computers on their own, stuck: over it goes. */
const GIVE_UP = 40_000;
/** Of the queue a device may fill, and how far ahead of the room it may ask. */
const QUEUE = 24;
const AHEAD = 60;
const GOOD = 0.75;

/** What a pupil chose: the level, who to be, and a rope design. `say`: chose the level (not just came along). */
export interface Pick { lv: number; who: Role; rope: number; say: boolean }

interface Seated {
  bot: boolean;
  /** The buttons held, and the changes still to come: at which step, and what. */
  held: number;
  queue: [number, number][];
  /** The number of the newest message heard. */
  got: number;
  rope: number;
  /** Has asked for a lift. */
  lift: boolean;
}

export interface TiedState {
  lv: number;
  seed: number;
  /** Which role seat 0 has. */
  who: Role;
  sim: Sim;
  /** Time not yet run, less than a step. */
  rest: number;
  /** The newest flag both have reached (a room's number). */
  at: number;
  balloons: number;
  q: QuestionBreak | null;
  gates: number;
  oops: number;
  /** In this room: oopses and steps. */
  here: number;
  since: number;
  lifts: number;
  liftMs: number;
  /** Where each role last stood safely. */
  safe: [[number, number] | null, [number, number] | null];
  seats: [Seated, Seated];
  /** Rope Rush: time left. */
  left: number;
  done: number;
  random: number;
}

const rnd = (s: TiedState) => {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let t = s.random;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const whole = (v: unknown, lo: number, hi: number, or = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(Math.max(lo, Math.min(hi, v))) : or);

export const seatOf = (who: Role, role: Role): Seat => (who === role ? 0 : 1);
export const roleOf = (who: Role, seat: Seat): Role => (seat === 0 ? who : who ? 0 : 1);

/** Time on the level's clock, in ms. */
export const clock = (s: { sim: Sim }) => s.sim.n * STEP_MS;

const RUSH_START = 75_000;
/** Rope Rush: seconds a room gives, by what is in it, less as the rooms go by. */
const ROOM_SECS: Partial<Record<Room['kind'], number>> = { walk: 9, ride: 24, beat: 20, dangle: 16, lanes: 15 };
export const RUSH_RIGHT_MS = 3000;
export const roomTime = (w: World, i: number) => (ROOM_SECS[w.rooms[i].kind] ?? 12) * Math.max(0.6, 1 - i * 0.012) * 1000;

/** One star to finish, one for all the golden beads, one for finishing inside the time. */
export const starsFor = (lv: number, beads: number, ms: number) => 1 + (beads >= BEADS ? 1 : 0) + (ms <= LEVELS[lv - 1].par * 1000 ? 1 : 0);
export const countBits = (n: number) => {
  let c = 0;
  for (let v = n; v; v &= v - 1) c++;
  return c;
};

const gateBreak = (s: TiedState) => newBreak([s.seats[0].bot ? GOOD : null, s.seats[1].bot ? GOOD : null]);

function float(b: Body, [x, y]: readonly [number, number]) {
  Object.assign(b, { out: FLOAT, ox: x, oy: y, vx: 0, vy: 0, g: 0, on: -1, jp: 0, jb: 0, br: 0 });
}
function toFlag(s: TiedState, w: World) {
  resetRoom(w, s.sim, s.at);
  const spots = flagSpots(w, s.at);
  s.sim.p.forEach((b, i) => float(b, spots[i]));
}

/** Level ground with room to stand, and nothing sharp. */
function canStand(w: World, sim: Sim, x: number, y: number, role: Role): boolean {
  if (!boxFree(w, sim, x, y, WHO[role])) return false;
  return [-0.4, 0.4].every((k) => {
    const tx = Math.floor((x + k * WHO[role].w) / T);
    return '#~='.includes(tileAt(w, tx, Math.floor((y + 1) / T))) && tileAt(w, tx, Math.floor((y - 1) / T)) !== '^';
  });
}
/** Where a balloon can put this role down: beside a mate who is safe, or where they last stood. */
function landing(s: TiedState, w: World, role: Role): [number, number] | null {
  const other: Role = role ? 0 : 1;
  const mate = s.sim.p[other];
  if (fallen(w, s.sim, other) || mate.out) return null;
  if (mate.g && mate.on === -1) {
    const side = s.sim.p[role].x < mate.x ? -1 : 1;
    for (const d of [side * 1.1, -side * 1.1, side * 2, -side * 2, 0]) if (canStand(w, s.sim, mate.x + d * T, mate.y, role)) return [mate.x + d * T, mate.y];
  }
  const own = s.safe[role];
  return own && canStand(w, s.sim, ...own, role) && Math.hypot(own[0] - mate.x, own[1] - mate.y) < ROPE - T ? own : null;
}

function nextFlag(s: TiedState) {
  s.at++;
  s.here = 0;
  s.since = s.sim.n;
  s.safe = [null, null];
  s.seats.forEach((p) => { p.lift = false; });
  s.liftMs = 0;
}

const passed = (s: TiedState) => s.at - s.lifts;
export const mayLift = (s: TiedState) => !s.done && (s.here >= LIFT_OOPS || (s.sim.n - s.since) * STEP_MS > LIFT_MS);

function lift(s: TiedState, w: World) {
  if (s.at >= w.rooms.length - 1) return;
  s.lifts++;
  nextFlag(s);
  toFlag(s, w);
}

/** What only the room decides, after each step. */
function judge(s: TiedState, w: World) {
  const { sim } = s;
  const down = ([0, 1] as const).filter((r) => fallen(w, sim, r));
  if (down.length) {
    s.oops++;
    s.here++;
    const spot = down.length === 1 && s.balloons > 0 ? landing(s, w, down[0]) : null;
    if (spot) {
      s.balloons--;
      float(sim.p[down[0]], spot);
    } else toFlag(s, w);
    return;
  }
  if (sim.n % 10 === 0) {
    for (const r of [0, 1] as const) {
      const b = sim.p[r];
      if (b.g && b.on === -1 && !b.out && canStand(w, sim, b.x, b.y, r)) s.safe[r] = [Math.round(b.x), Math.round(b.y)];
    }
  }
  const set = sim.p.every((b) => b.g && !b.out);
  if (!set) return;
  const last = w.rooms.length - 1;
  while (s.at < last && sim.p.every((b) => b.x > w.rooms[s.at + 1].x0 * T + 10)) {
    if (s.lv === RUSH) s.left += roomTime(w, s.at);
    nextFlag(s);
  }
  const gates = gatesOf(s.lv);
  if (s.at === last && sim.p.every((b) => Math.abs(b.x - goalX(w)) < 1.6 * T)) s.done = 1;
  else if (s.gates > 0 && s.gates <= gates.length && s.at >= gates[s.gates - 1]) s.q = gateBreak(s);
}
export const goalX = (w: World) => {
  const r = w.rooms[w.rooms.length - 1];
  return (w.rows[r.floor - 1].indexOf('G', r.x0) + 0.5) * T;
};

/** What a role presses this step: the computer's, or the next change its device asked for. One change a step, so a quick tap still counts. */
export function pressed(w: World, sim: Sim, seat: { bot: boolean; held: number; queue: [number, number][] }, role: Role, at: number): number {
  if (seat.bot) return think(w, sim, role, at);
  if (seat.queue.length && seat.queue[0][0] <= sim.n + 1) seat.held = (seat.queue.shift() as [number, number])[1];
  return seat.held;
}

const rules: DuoRules<TiedState> = {
  id: 'tied',
  tickMs: 50,
  maxMessage: 120,
  readPick(raw, _seat, setup): Pick {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const from = (setup && typeof setup === 'object' ? setup : {}) as Record<string, unknown>;
    return { lv: whole(r.lv ?? from.lv, 0, LEVELS.length, 1), who: (r.who ?? from.who) === 1 ? 1 : 0, rope: whole(r.rope, 0, ROPES_N - 1), say: r.say === true };
  },
  start({ seed, picks, bots }) {
    const [a, b] = picks as [Pick, Pick];
    // The first seat says which level and who is who, or the other one if the first has gone.
    const second = b.say && (!a.say || bots[0]);
    const lv = second ? b.lv : a.lv;
    const w = worldFor(lv, seed);
    const seat = (bot: boolean, rope: number): Seated => ({ bot, held: 0, queue: [], got: 0, rope, lift: false });
    const s: TiedState = {
      lv, seed, who: second ? (b.who ? 0 : 1) : a.who, sim: newSim(w), rest: 0, at: 0, balloons: 0, q: null, gates: 0, oops: 0, here: 0, since: 0, lifts: 0, liftMs: 0,
      safe: [null, null], seats: [seat(bots[0], a.rope), seat(bots[1], b.rope)], left: lv === RUSH ? RUSH_START : 0, done: 0, random: seed >>> 0,
    };
    s.q = gateBreak(s);
    return s;
  },
  input(s, seat, raw) {
    if (!raw || typeof raw !== 'object') return;
    const m = raw as Record<string, unknown>;
    const p = s.seats[seat];
    if (p.bot || s.done) return;
    if (m.k === 'lift') {
      if (mayLift(s)) p.lift = true;
      return;
    }
    if (m.k === 'flag') {
      if (!s.q && s.sim.p.every((b) => !b.out)) toFlag(s, worldFor(s.lv, s.seed));
      return;
    }
    if (typeof m.k !== 'number' || typeof m.b !== 'number' || typeof m.i !== 'number' || !(m.i > p.got)) return;
    p.got = whole(m.i, 0, 1e9);
    if (p.queue.length >= QUEUE) p.queue.shift();
    const after = p.queue.at(-1)?.[0] ?? 0;
    p.queue.push([Math.max(after, whole(m.k, 0, s.sim.n + AHEAD)), whole(m.b, 0, 15)]);
  },
  boost(s, seat, b) {
    if (s.q && !s.seats[seat].bot) breakBoost(s.q, seat, b, READ_BREAK);
    else if (b.right) s.balloons = Math.min(MAX_BALLOONS, s.balloons + 1);
  },
  computer(s, seat, on) {
    const p = s.seats[seat];
    if (s.q) breakComputer(s.q, seat, on ? GOOD : null);
    Object.assign(p, { bot: on, held: 0, queue: [], lift: false });
  },
  tick(s, ms) {
    if (s.done) {
      s.done += ms;
      return;
    }
    if (s.q) {
      // The computer doesn't keep a pupil waiting once they have done theirs.
      for (const me of [0, 1] as const) {
        const c = s.q.computer[me];
        const pupil = me === 0 ? 1 : 0;
        if (c && !s.q.computer[pupil] && s.q.answered[pupil] >= BREAK.each) c.at = Math.min(c.at, s.q.ms + 400);
      }
      if (!breakTick(s.q, ms, () => rnd(s))) return;
      const won = breakWon(s.q, 0) + breakWon(s.q, 1);
      s.balloons = Math.min(MAX_BALLOONS, s.balloons + won);
      if (s.lv === RUSH) s.left += won * RUSH_RIGHT_MS;
      s.q = null;
      s.gates++;
      return;
    }
    const w = worldFor(s.lv, s.seed);
    s.rest += ms;
    while (s.rest > STEP_MS - 0.01 && !s.q && !s.done) {
      s.rest -= STEP_MS;
      step(w, s.sim, [0, 1].map((r) => pressed(w, s.sim, s.seats[seatOf(s.who, r as Role)], r as Role, s.at)) as [number, number]);
      judge(s, w);
    }
    if (s.q || s.done) s.rest = 0;
    if (s.lv === RUSH && !s.done) {
      s.left -= ms;
      if (s.left <= 0) s.done = 1;
    }
    const asked = s.seats.filter((p) => p.lift).length;
    if (asked) s.liftMs += ms;
    if (asked && (s.liftMs >= LIFT_WAIT || s.seats.every((p) => p.lift || p.bot))) lift(s, w);
    else if (s.seats.every((p) => p.bot) && (s.sim.n - s.since) * STEP_MS > GIVE_UP) lift(s, w);
  },
  view: (s, seat) => viewOf(s, seat),
  over(s) {
    if (s.done < 1500) return null;
    if (s.lv === RUSH) return { winner: null, add: [{ rushes: 1 }, { rushes: 1 }], best: [{ rush: passed(s) }, { rush: passed(s) }] };
    const beads = countBits(s.sim.beads);
    const add = { levels: 1, beads, stars: starsFor(s.lv, beads, clock(s)), ...(s.oops ? {} : { clean: 1 }), ...(s.lv % 6 === 0 ? { big: 1 } : {}) };
    const as = (seat: Seat) => ({ ...add, ...(roleOf(s.who, seat) ? { bean: 1 } : { noodle: 1 }) });
    return { winner: null, add: [as(0), as(1)], best: [{ level: s.lv }, { level: s.lv }], ...(s.lv === 1 ? { least: [{ first: Math.round(clock(s) / 100) }, { first: Math.round(clock(s) / 100) }] as [{ first: number }, { first: number }] } : {}) };
  },
};
export default rules;

// ------------------------------------------------------------------ what is sent

type Sent = number[];
export interface TiedView {
  lv: number;
  sd: number;
  /** Which role seat 0 has. */
  w: Role;
  n: number;
  at: number;
  p: [Sent, Sent];
  /** Boxes near here: which, and how they are. */
  c?: Sent[];
  /** Doors open now and for good in the rooms from `at - 1` on. */
  o: number[];
  k?: number[];
  cr?: [number, number][];
  b: number;
  /** Last step's buttons, by role. */
  h: [number, number];
  /** For each seat: buttons held, changes to come, the newest message heard, computer, rope design. */
  s: [[number, [number, number][], number, 0 | 1, number], [number, [number, number][], number, 0 | 1, number]];
  bal: number;
  oo: number;
  q?: { ms: number; ans: [number, number]; won: number };
  r?: number;
  /** A lift may be asked for; and who has asked. */
  l?: [boolean, boolean];
  end?: 1;
  /** Rooms lifted over. */
  up?: number;
}

const to2 = (v: number) => Math.round(v * 100) / 100;
const BODY = ['x', 'y', 'vx', 'vy', 'g', 'on', 'co', 'jb', 'jp', 'br', 'dir', 'face', 'out', 'ox', 'oy'] as const;
/** A body as a short list: the zeros at its end left off. */
function sent(b: Body): Sent {
  const out = BODY.map((k) => to2(b[k]));
  while (out.length && !out[out.length - 1]) out.pop();
  return out;
}
const got = (v: Sent): Body => {
  const b = newBody(0, 0);
  BODY.forEach((k, i) => { b[k] = v[i] ?? 0; });
  return b;
};

export function viewOf(s: TiedState, _seat: Seat): TiedView {
  const w = worldFor(s.lv, s.seed);
  const { sim } = s;
  const near = [s.at - 1, s.at, s.at + 1].filter((i) => i >= 0 && i < w.rooms.length);
  const boxes = near.flatMap((i) => w.rooms[i].crates).map((i) => [i, ...sent(sim.c[i])]);
  const seat = (p: Seated): TiedView['s'][0] => [p.held, p.queue, p.got, p.bot ? 1 : 0, p.rope];
  return {
    lv: s.lv, sd: s.seed, w: s.who, n: sim.n, at: s.at, p: [sent(sim.p[0]), sent(sim.p[1])], ...(boxes.length ? { c: boxes } : {}),
    o: near.flatMap((i) => [i, sim.open[i], sim.stuck[i]]), ...(sim.keys.length ? { k: sim.keys } : {}), ...(sim.crumbs.length ? { cr: sim.crumbs } : {}), b: sim.beads, h: sim.held,
    s: [seat(s.seats[0]), seat(s.seats[1])], bal: s.balloons, oo: s.oops,
    ...(s.q ? { q: { ms: Math.floor(s.q.ms / 1000) * 1000, ans: s.q.answered, won: breakWon(s.q, 0) + breakWon(s.q, 1) } } : {}),
    ...(s.lv === RUSH ? { r: Math.max(0, Math.round(s.left / 100) * 100) } : {}), ...(mayLift(s) ? { l: [s.seats[0].lift, s.seats[1].lift] as [boolean, boolean] } : {}),
    ...(s.done ? { end: 1 as const } : {}), ...(s.lifts ? { up: s.lifts } : {}),
  };
}

/** The other way: the room's moment, to carry on from. `keep` has what was last known of the rooms that aren't sent. */
export function simOf(v: TiedView, keep: Sim | null): Sim {
  const w = worldFor(v.lv, v.sd);
  const s = newSim(w);
  if (keep) {
    s.c = keep.c.map((c) => ({ ...c }));
    s.open = [...keep.open];
    s.stuck = [...keep.stuck];
  }
  s.n = v.n;
  s.p = [got(v.p[0]), got(v.p[1])];
  v.c?.forEach(([i, ...b]) => { s.c[i] = got(b); });
  for (let i = 0; i < v.o.length; i += 3) [s.open[v.o[i]], s.stuck[v.o[i]]] = [v.o[i + 1], v.o[i + 2]];
  s.crumbs = (v.cr ?? []).map((k) => [...k]);
  s.keys = [...(v.k ?? [])];
  s.beads = v.b;
  s.held = [...v.h];
  return s;
}
