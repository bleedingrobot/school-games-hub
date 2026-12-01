/**
 * Iron Thunder's live races (docs/IRON-PLAN.md, section 8): 2 to 4 pupils, filled with computer cars up to 8, in one
 * Cloudflare room (the `IronRace` Durable Object in cloudflare/classlive-edge, the same Worker as Class Live's moving
 * games). Pure: the Worker, the `iron` server function, the game and the tests all use this file.
 *
 *   - Each device drives its own car and has the final say on it. It sends the room what it pressed (as it changes, at
 *     most 10 messages a second), where its car is every 0.5 s, what it fired, and its finish. The race host's messages
 *     also carry its computer cars' presses and checks, so computer cars cost no extra messages.
 *   - The room (`IronRoom`) sends every device one frame every 0.1 s with what changed. A device silent for 5 s is taken
 *     over by a computer car (the host runs it); if it comes back it watches. The host going quiet hands the computer cars
 *     to the next player. The race never waits for anyone.
 *   - Other cars are moved on each device by the shared engine from their last presses and eased toward each check over
 *     0.3 s (never snapped). Two real cars touching = a soft push on each device (`softPush`). A weapon hit counts when the
 *     hit car's own device has it.
 *   - The finish check (`checkLive`): the server replays that racer's car alone from the shared seed, its own presses and
 *     what other cars did to it (pushes, hits, slipstream: each capped), and refuses anything impossible.
 *
 * Turn it off with IRON_EDGE (the Live button hides; solo races are not touched).
 */
import { CAR_HALF_LENGTH, CAR_RADIUS, CLASSES, COUNTDOWN_STEPS, cos, sin, MAX_RACE_STEPS, SCRAMBLE_STEPS, SLIP_ADD, SLIP_FADE_STEPS, SLIP_MIN_CHARGE, STEPS_PER_SECOND, steps } from './config';
import { decodeInput, inputPlayer, NEUTRAL, type InputLog } from './inputs';
import { takeHit, type Arm } from './items';
import { step, type Car, type RaceEvent, type World } from './physics';
import { placeOf } from './places';
import { newRace, type RaceSetup } from './race';

/** Live races on (the Live button shows). Off: the button hides; solo races are not touched. */
export const IRON_EDGE = true;

/** A cost guard: at most this many live races at once across the site; the next is told the track is full. */
export const LIVE_MAX_RACES = 40;
export const LIVE_FULL = 'The race track is full: try a solo race!';
/** People in a live race, and cars with the computer cars. */
export const LIVE_MIN = 2;
export const LIVE_MAX = 4;
export const LIVE_CARS = 8;
/** A live race waiting for players this long is closed (and leaves the class's pop-up after 2 minutes). */
export const LIVE_LOBBY_MS = 10 * 60_000;
export const LIVE_ASK_MS = 2 * 60_000;
/** From the host's Start to the first countdown light, so every device has the start and its questions (ms). */
export const LIVE_START_DELAY_MS = 4000;
/** Coins from at most this many live races a NZ day (live races never use one of the day's 8). */
export const LIVE_COIN_RACES = 8;
/** Live crates: at most one question marked every 4 s (a crate sooner gives a plain nitro can, no question). */
export const LIVE_ANSWER_GAP_MS = 4000;

/** A device sends at most every 100 ms; the room's frame goes out every 100 ms; a position check every 0.5 s. */
export const SEND_MS = 100;
export const FRAME_MS = 100;
export const CHECK_MS = 500;
/** With nothing new the room still sends a frame this often (it carries the room's clock). */
export const FRAME_IDLE_MS = 1000;
/** Messages closer than this from one device are dropped (10 a second, with a little room for wobbly wifi). */
const MIN_GAP_MS = 60;
/** Silent this long once racing: a computer car takes over. */
export const SILENCE_MS = 5000;
/** Other cars ease toward each position check over this many steps (0.3 s). */
export const BLEND_STEPS = Math.round(0.3 * STEPS_PER_SECOND);
/** A device's message is at most this long (a busy host with 7 computer cars stays well under it). */
export const MAX_MESSAGE = 2000;

// ---- Soft pushes between real cars ----

/** The most one step's push may change a car's sideways speed (m/s), and how hard the spring is. */
export const PUSH_MAX = 1.5;
const PUSH_SPRING = 1;
/** Two cars closer than this (centre to centre, m) push. */
const PUSH_REACH = 2 * CAR_RADIUS + CAR_HALF_LENGTH;

/**
 * A soft push on car `me` from car `other` touching it: a spring along the line between them, the lighter car moved
 * more (its share is the other car's mass ÷ both), capped. [vx, vz] m/s to add to the car's sideways shove, or null.
 */
export function softPush(me: Car, other: Car): [number, number] | null {
  if (me.tow > 0 || other.tow > 0 || me.out || other.out) return null;
  const dx = me.x - other.x;
  const dz = me.z - other.z;
  const dy = me.y - other.y;
  if (dy > 1.4 || dy < -1.4) return null;
  const d2 = dx * dx + dz * dz;
  if (d2 >= PUSH_REACH * PUSH_REACH) return null;
  const d = Math.sqrt(d2);
  const nx = d > 1e-6 ? dx / d : 1;
  const nz = d > 1e-6 ? dz / d : 0;
  const ma = CLASSES[me.cls].mass;
  const mb = CLASSES[other.cls].mass;
  const v = Math.min(PUSH_MAX, PUSH_SPRING * (PUSH_REACH - d) * (mb / (ma + mb)));
  return [nx * v, nz * v];
}

/** Adds up the pushes on car k from every other car, capped as one push; null if none. Rounded so the log replays exactly. */
export function pushesOn(w: World, k: number): [number, number] | null {
  let vx = 0;
  let vz = 0;
  let any = false;
  for (let j = 0; j < w.cars.length; j++) {
    if (j === k) continue;
    const p = softPush(w.cars[k], w.cars[j]);
    if (!p) continue;
    vx += p[0];
    vz += p[1];
    any = true;
  }
  if (!any) return null;
  const m = Math.hypot(vx, vz);
  if (m > PUSH_MAX) {
    vx = (vx * PUSH_MAX) / m;
    vz = (vz * PUSH_MAX) / m;
  }
  return [Math.round(vx * 100) / 100, Math.round(vz * 100) / 100];
}

export function applyPush(c: Car, v: readonly [number, number]): void {
  const m = Math.hypot(v[0], v[1]);
  const f = m > PUSH_MAX ? PUSH_MAX / m : 1;
  c.px += v[0] * f;
  c.pz += v[1] * f;
}

// ---- What other cars did to mine (kept for the finish check) ----

/**
 * One thing that happened to a device's own car from outside it, by step: a push (vx, vz ×100), a hit from another car's
 * weapon (missile or ball), a slow (weapon, steps), mud (steps), a crate from another car's oil under a Scrambler, a
 * slipstream boost (m/s ×100) or another car's Scrambler (until step).
 */
export type Ext =
  | [step: number, kind: 'p', vx: number, vz: number]
  | [step: number, kind: 'h', cause: number]
  | [step: number, kind: 's', cause: number, n: number]
  | [step: number, kind: 'm', n: number]
  | [step: number, kind: 'a']
  | [step: number, kind: 'w', add: number]
  | [step: number, kind: 'c', until: number];

/** At most this many of each in one race (a crowded race leans on a car for about 1,500 steps). */
export const EXT_LIMITS = { p: 6000, hits: 80 } as const;
/**
 * Pushes in one race add up to at most this (m/s), and along the car's way (a push from behind) to at most PUSH_AHEAD.
 * Crowded 8-car test races reach about 740 and 260; a car pushing itself along every step would be thousands.
 */
export const PUSH_TOTAL = 1500;
export const PUSH_AHEAD = 500;

/** The things in one step's events that came from another car, for car `me` (its own weapons are replayed anyway). */
export function extsFrom(events: readonly RaceEvent[], me: number, stepNo: number, scrambleBefore: number, w: World): Ext[] {
  const out: Ext[] = [];
  for (const e of events) {
    if (e.car !== me) {
      // Another car's Scrambler changes my crates too.
      if (e.kind === 'scramble' && w.scramble > scrambleBefore) out.push([stepNo, 'c', w.scramble]);
      continue;
    }
    if (e.kind === 'slip-boost') out.push([stepNo, 'w', Math.round((e.power ?? 0) * 100)]);
    if (e.by === undefined || e.by < 0 || e.by === me) continue;
    if (e.kind === 'hit') out.push([stepNo, 'h', e.power ?? 1]);
    else if (e.kind === 'slowed') out.push([stepNo, 's', e.power ?? 0, e.n ?? 0]);
    else if (e.kind === 'mud') out.push([stepNo, 'm', e.n ?? 0]);
    else if (e.kind === 'ask') out.push([stepNo, 'a']);
  }
  return out;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isInt = (v: unknown, lo: number, hi: number): v is number => Number.isInteger(v) && (v as number) >= lo && (v as number) <= hi;

/** Reads what a finish sends as its other-car log; null if out of shape or over the limits ("too many pushes"). */
export function readExts(x: unknown): Ext[] | null {
  if (!Array.isArray(x) || x.length > EXT_LIMITS.p + EXT_LIMITS.hits * 2) return null;
  const out: Ext[] = [];
  let pushes = 0;
  let total = 0;
  let hits = 0;
  let last = 0;
  for (const e of x) {
    if (!Array.isArray(e) || !isInt(e[0], 0, MAX_RACE_STEPS) || e[0] < last) return null;
    last = e[0];
    const k = e[1];
    if (k === 'p' && e.length === 4 && isNum(e[2]) && isNum(e[3]) && Math.hypot(e[2], e[3]) <= PUSH_MAX + 0.02) {
      if (++pushes > EXT_LIMITS.p || (total += Math.hypot(e[2], e[3])) > PUSH_TOTAL) return null;
      out.push([e[0], 'p', e[2], e[3]]);
    } else if (k === 'h' && e.length === 3 && isInt(e[2], 0, 9)) out.push([e[0], 'h', e[2]]);
    else if (k === 's' && e.length === 4 && isInt(e[2], 0, 9) && isInt(e[3], 0, steps(5))) out.push([e[0], 's', e[2], e[3]]);
    else if (k === 'm' && e.length === 3 && isInt(e[2], 0, steps(5))) out.push([e[0], 'm', e[2]]);
    else if (k === 'a' && e.length === 2) out.push([e[0], 'a']);
    else if (k === 'w' && e.length === 3 && isInt(e[2], 0, SLIP_ADD * 100)) out.push([e[0], 'w', e[2]]);
    else if (k === 'c' && e.length === 3 && isInt(e[2], e[0], e[0] + SCRAMBLE_STEPS + 1)) out.push([e[0], 'c', e[2]]);
    else return null;
    if (k !== 'p' && k !== 'w' && ++hits > EXT_LIMITS.hits) return null;
  }
  // A slipstream needs at least 0.5 s behind a car to charge: no more often than that.
  const slips = out.filter((e) => e[1] === 'w').map((e) => e[0]);
  if (slips.some((s, i) => i > 0 && s - slips[i - 1] < SLIP_MIN_CHARGE)) return null;
  return out;
}

// ---- The finish check ----

/** A finish may be this much quicker than the replay of the car alone (a Tow Hook pulls you along; the replay has no car to hook). */
export const FINISH_SLACK_STEPS = steps(1);
export const HOOK_SLACK_STEPS = steps(2.5);

export interface LiveCheck {
  ok: boolean;
  /** Why not (for the logs, never shown to pupils). */
  why?: 'no-finish' | 'too-fast' | 'bad-car' | 'pushed';
  /** The replay's finish step, best lap and the Tow Hooks it fired. */
  finished: number;
  bestLap: number;
  hooks: number;
}

/**
 * Replays car `me` of a live race alone, from the shared seed, its own log and arms (each with its place), and what other
 * cars did to it. `claimed` is the finish step the room has for it: refused if the replay doesn't finish, or the claim is
 * quicker than the replay by more than the slack (1 s, and 2.5 s for each Tow Hook).
 */
export function checkLive(setup: RaceSetup, me: number, log: InputLog, arms: readonly Arm[], exts: readonly Ext[], claimed: number): LiveCheck {
  if (me < 0 || me >= setup.cars.length || setup.cars[me].bot !== undefined) return { ok: false, why: 'bad-car', finished: -1, bestLap: 0, hooks: 0 };
  const w = soloWorld(setup, me, arms);
  const play = inputPlayer(log);
  const c = w.cars[0];
  let i = 0;
  let hooks = 0;
  let ahead = 0;
  const ev: RaceEvent[] = [];
  while (w.step < MAX_RACE_STEPS && c.finished < 0) {
    const s = w.step;
    while (i < exts.length && exts[i][0] < s) i++;
    // Pushes go in before the step (as on the device); everything else after it.
    for (let j = i; j < exts.length && exts[j][0] === s; j++) {
      const e = exts[j];
      if (e[1] !== 'p') continue;
      applyPush(c, [e[2], e[3]]);
      ahead += e[2] * cos(c.heading) + e[3] * sin(c.heading);
    }
    const events = step(w, [decodeInput(play(s))]);
    for (const e of events) if (e.kind === 'fire' && e.power === 4) hooks++;
    for (; i < exts.length && exts[i][0] === s; i++) {
      const e = exts[i];
      ev.length = 0;
      if (e[1] === 'h') takeHit(w, 0, 'hit', e[2], 0, ev);
      else if (e[1] === 's') takeHit(w, 0, 'slowed', e[2], e[3], ev);
      else if (e[1] === 'm') takeHit(w, 0, 'mud', 0, e[2], ev);
      else if (e[1] === 'a') takeHit(w, 0, 'ask', 0, 0, ev);
      else if (e[1] === 'c') w.scramble = Math.max(w.scramble, Math.min(e[2], s + SCRAMBLE_STEPS));
      else if (e[1] === 'w') {
        c.slipAdd = Math.min(SLIP_ADD, e[2] / 100);
        c.slipLeft = SLIP_FADE_STEPS;
        c.speed += c.slipAdd * 0.5;
      }
    }
  }
  if (ahead > PUSH_AHEAD) return { ok: false, why: 'pushed', finished: c.finished, bestLap: c.bestLap, hooks };
  if (c.finished < 0) return { ok: false, why: 'no-finish', finished: -1, bestLap: c.bestLap, hooks };
  const slack = FINISH_SLACK_STEPS + hooks * HOOK_SLACK_STEPS;
  if (claimed < c.finished - slack) return { ok: false, why: 'too-fast', finished: c.finished, bestLap: c.bestLap, hooks };
  return { ok: true, finished: c.finished, bestLap: c.bestLap, hooks };
}

/** The live world for one car alone (the finish check), with its arms: its own crates and cans, nothing else on the track. */
function soloWorld(setup: RaceSetup, me: number, arms: readonly Arm[]): World {
  const race = newRace(setup);
  const w = race.world;
  const c = w.cars[me];
  c.grid = me;
  c.bot = false;
  w.size = w.cars.length;
  w.cars = [c];
  w.arms = [arms.map((a) => ({ ...a }))];
  w.live = { remote: [false], soft: [true], crates: [w.track.crates.map(() => 0)], cans: [w.track.cans.map(() => 0)] };
  return w;
}

/** A device's live world: every car's own crates and cans, people's bumps soft, the cars driven from the network marked. */
export function liveWorld(w: World, people: readonly number[], remote: readonly number[]): void {
  w.live = {
    remote: w.cars.map((_, k) => remote.includes(k)),
    soft: w.cars.map((_, k) => people.includes(k)),
    crates: w.cars.map(() => w.track.crates.map(() => 0)),
    cans: w.cars.map(() => w.track.cans.map(() => 0)),
  };
  w.size = w.cars.length;
}

/**
 * Before each step on a device: the place its own car is in, put on the weapon that's about to land (the finish check
 * replays the car alone, so it takes the place from the arm). Call with the device's arms list for that car.
 */
export function stampPlace(w: World, k: number): void {
  const c = w.cars[k];
  if (c.waiting < 0) return;
  const arm = w.arms[k]?.[c.crates - 1];
  if (arm && arm.place === undefined) arm.place = placeOf(w, k);
}

// ---- Messages ----

/** Where a car is: [step, x, z, y, heading, speed, lap, checkpoints]. */
export type Check = [step: number, x: number, z: number, y: number, h: number, v: number, lap: number, cps: number];

/**
 * What a device sends (JSON, a few dozen bytes): `i` its presses since the last message ([step, code], the code is
 * inputs.ts's 0 to 71), `c` its car's check (every 0.5 s), `f` weapons fired ([car, weapon, brake 1/0]), `h` "I was hit"
 * (the weapon, for the others' explosions), `n` finishes ([car, step]). The host adds `b` its computer cars' presses
 * ([car, step, code]) and `k` their checks ([car, ...Check]).
 */
export interface DeviceMsg {
  i?: [number, number][];
  c?: Check;
  f?: [number, number, number][];
  h?: number;
  n?: [number, number][];
  b?: [number, number, number][];
  k?: [number, ...Check][];
}

const r2 = (v: number) => Math.round(v * 100) / 100;
export const checkOf = (c: Car, stepNo: number): Check => [stepNo, r2(c.x), r2(c.z), r2(c.y), Math.round(c.heading * 1000) / 1000, r2(c.speed), c.lap, c.cps];

const isCheck = (c: unknown): c is Check =>
  Array.isArray(c) && c.length === 8 && isInt(c[0], 0, MAX_RACE_STEPS) && c.slice(1, 6).every((v) => isNum(v) && Math.abs(v as number) < 1e5) && isInt(c[6], 0, 99) && isInt(c[7], 0, 7);

/** Reads a device's message; null if it's not one (the room drops it). */
export function readDevice(text: string): DeviceMsg | null {
  if (text.length > MAX_MESSAGE) return null;
  let m: unknown;
  try {
    m = JSON.parse(text);
  } catch {
    return null;
  }
  if (!m || typeof m !== 'object' || Array.isArray(m)) return null;
  const o = m as Record<string, unknown>;
  const out: DeviceMsg = {};
  const car = (v: unknown) => isInt(v, 0, LIVE_CARS - 1);
  if (o.i !== undefined) {
    if (!Array.isArray(o.i) || o.i.length > 12 || !o.i.every((x) => Array.isArray(x) && x.length === 2 && isInt(x[0], 0, MAX_RACE_STEPS) && isInt(x[1], 0, 71))) return null;
    out.i = o.i as [number, number][];
  }
  if (o.c !== undefined) {
    if (!isCheck(o.c)) return null;
    out.c = o.c;
  }
  if (o.f !== undefined) {
    if (!Array.isArray(o.f) || o.f.length > 8 || !o.f.every((x) => Array.isArray(x) && x.length === 3 && car(x[0]) && isInt(x[1], 0, 9) && isInt(x[2], 0, 1))) return null;
    out.f = o.f as [number, number, number][];
  }
  if (o.h !== undefined) {
    if (!isInt(o.h, 0, 9)) return null;
    out.h = o.h;
  }
  if (o.n !== undefined) {
    if (!Array.isArray(o.n) || o.n.length > LIVE_CARS || !o.n.every((x) => Array.isArray(x) && x.length === 2 && car(x[0]) && isInt(x[1], COUNTDOWN_STEPS, MAX_RACE_STEPS))) return null;
    out.n = o.n as [number, number][];
  }
  if (o.b !== undefined) {
    if (!Array.isArray(o.b) || o.b.length > 40 || !o.b.every((x) => Array.isArray(x) && x.length === 3 && car(x[0]) && isInt(x[1], 0, MAX_RACE_STEPS) && isInt(x[2], 0, 71))) return null;
    out.b = o.b as [number, number, number][];
  }
  if (o.k !== undefined) {
    if (!Array.isArray(o.k) || o.k.length > LIVE_CARS || !o.k.every((x) => Array.isArray(x) && x.length === 9 && car(x[0]) && isCheck(x.slice(1)))) return null;
    out.k = o.k as [number, ...Check][];
  }
  return out;
}

/** One racer in the waiting room and the race. */
export interface Seat {
  /** Their sign-in id (never sent to devices). */
  u: string;
  /** Their car on the grid (0 to 3). */
  car: number;
  name: string;
  carId: string;
}

/** The waiting room as devices see it: first names and cars, who hosts (a car number), and the code. */
export interface Roster {
  seats: { car: number; name: string; carId: string }[];
  host: number;
  code: string;
}

/**
 * What the room sends: `t` its clock (ms), `m` the devices' messages since the last frame ([car, message], the sender's
 * own included: it skips them), `x` cars a computer took over, `h` the host's car, `r` the waiting room, `go` the race's
 * setup and the time its countdown starts, `you` (first frame only) your car and whether you only watch.
 */
export interface RoomFrame {
  t: number;
  m?: [number, DeviceMsg][];
  x?: number[];
  h?: number;
  r?: Roster;
  go?: { setup: RaceSetup; startAt: number };
  you?: { car: number; watch: boolean };
}

/** What the server function sends the room (Bearer secret): the waiting room, then the start. */
export interface RoomSync {
  seats: Seat[];
  /** The host's sign-in id. */
  host: string;
  code: string;
  go?: { setup: RaceSetup; startAt: number };
}

/** The room's results for the server function's finish check: each car's finish step, and the cars a computer took over. */
export interface RoomResult {
  fin: Record<string, number>;
  gone: number[];
  started: boolean;
}

// ---- The room ----

/**
 * One live race's rules, in memory (the Durable Object holds one; the tests run it in Node). Who is in, the 0.1 s frame
 * of what changed, taking over the silent, handing the host on, and the finishes.
 */
export class IronRoom {
  seats: Seat[] = [];
  host = '';
  code = '';
  go: RoomSync['go'] | null = null;
  /** Cars taken over by a computer car (their device went quiet), and those who came back to watch. */
  gone = new Set<number>();
  /** When each sign-in was last heard (racing only). */
  heard = new Map<string, number>();
  private lastMsg = new Map<string, number>();
  /** Messages for the next frame, and whether the roster, host or take-overs changed. */
  private pending: [number, DeviceMsg][] = [];
  private news = { roster: false, host: false, gone: [] as number[] };
  fin = new Map<number, number>();
  private sentAt = -Infinity;
  /** Counted for the message test: messages in (kept and dropped) and frames out (one per device). */
  stats = { in: 0, dropped: 0, frames: 0 };

  sync(s: RoomSync, now: number): void {
    this.seats = s.seats.slice(0, LIVE_MAX);
    if (s.host !== this.host) this.news.host = true;
    this.host = s.host;
    this.code = s.code;
    this.news.roster = true;
    if (s.go && !this.go) {
      this.go = s.go;
      // Everyone counts as heard at the start, so nobody is taken over before their first message.
      for (const seat of this.seats) this.heard.set(seat.u, Math.max(now, s.go.startAt));
    }
  }

  seatOf(u: string): Seat | undefined {
    return this.seats.find((s) => s.u === u);
  }

  hostCar(): number {
    return this.seatOf(this.host)?.car ?? -1;
  }

  /** A device connected: its first frame (the whole state), or null if it isn't in this race. */
  hello(u: string, now: number): RoomFrame | null {
    const seat = this.seatOf(u);
    if (!seat) return null;
    const watch = this.gone.has(seat.car);
    return { t: now, you: { car: seat.car, watch }, r: this.roster(), h: this.hostCar(), x: [...this.gone], ...(this.go ? { go: this.go } : {}) };
  }

  roster(): Roster {
    return { seats: this.seats.map((s) => ({ car: s.car, name: s.name, carId: s.carId })), host: this.hostCar(), code: this.code };
  }

  /** A device's message: kept for the next frame if it's in shape and only about cars it may speak for. True if kept. */
  message(u: string, text: string, now: number): boolean {
    this.stats.in++;
    const seat = this.seatOf(u);
    const last = this.lastMsg.get(u) ?? -Infinity;
    if (!seat || !this.go || this.gone.has(seat.car) || now - last < MIN_GAP_MS) {
      this.stats.dropped++;
      return false;
    }
    const m = readDevice(text);
    if (!m) {
      this.stats.dropped++;
      return false;
    }
    this.lastMsg.set(u, now);
    this.heard.set(u, now);
    const isHost = u === this.host;
    // The host speaks for the computer cars (and the taken-over); everyone for their own car only.
    const mine = (car: number) => car === seat.car || (isHost && this.isComputer(car));
    const kept: DeviceMsg = {};
    if (m.i) kept.i = m.i;
    if (m.c) kept.c = m.c;
    if (m.h !== undefined) kept.h = m.h;
    if (m.f) kept.f = m.f.filter((f) => mine(f[0]));
    if (m.n) {
      kept.n = m.n.filter((f) => mine(f[0]));
      for (const [car, at] of kept.n) if (!this.fin.has(car)) this.fin.set(car, at);
    }
    if (isHost && m.b) kept.b = m.b.filter((b) => this.isComputer(b[0]));
    if (isHost && m.k) kept.k = m.k.filter((k) => this.isComputer(k[0]));
    this.pending.push([seat.car, kept]);
    return true;
  }

  /** A computer car: not a person's, or a person's taken over. */
  isComputer(car: number): boolean {
    return !this.seats.some((s) => s.car === car) || this.gone.has(car);
  }

  /**
   * Every 0.1 s: takes over anyone silent for 5 s (handing the host on if it was them) and gives the frame to send, or
   * null if nothing changed and the last frame went out under a second ago.
   */
  tick(now: number): RoomFrame | null {
    if (this.go && now >= this.go.startAt) {
      for (const seat of this.seats) {
        if (this.gone.has(seat.car) || this.fin.has(seat.car)) continue;
        if (now - (this.heard.get(seat.u) ?? this.go.startAt) > SILENCE_MS) {
          this.gone.add(seat.car);
          this.news.gone.push(seat.car);
        }
      }
      const host = this.seatOf(this.host);
      if (host && this.gone.has(host.car)) {
        const next = this.seats.find((s) => !this.gone.has(s.car));
        if (next) {
          this.host = next.u;
          this.news.host = true;
        }
      }
    }
    const changed = this.pending.length > 0 || this.news.roster || this.news.host || this.news.gone.length > 0;
    if (!changed && now - this.sentAt < FRAME_IDLE_MS) return null;
    const f: RoomFrame = { t: now };
    if (this.pending.length) f.m = this.pending;
    if (this.news.gone.length) f.x = this.news.gone;
    if (this.news.host || this.news.gone.length) f.h = this.hostCar();
    if (this.news.roster) {
      f.r = this.roster();
      if (this.go) f.go = this.go;
    }
    this.pending = [];
    this.news = { roster: false, host: false, gone: [] };
    this.sentAt = now;
    return f;
  }

  result(): RoomResult {
    return { fin: Object.fromEntries([...this.fin].map(([car, at]) => [String(car), at])), gone: [...this.gone], started: !!this.go };
  }
}

/**
 * Places from the room's finishes (car order): finished cars by finish step (ties to the lower car), then the rest. The
 * server uses this for coins, so a car the finish check refused can't take a place from anyone it wasn't really ahead of.
 */
export function livePlaces(size: number, fin: Record<string, number>): number[] {
  const order = Array.from({ length: size }, (_, k) => k).sort((a, b) => {
    const fa = fin[String(a)] ?? Infinity;
    const fb = fin[String(b)] ?? Infinity;
    return fa === fb ? a - b : fa - fb;
  });
  const place: number[] = [];
  order.forEach((k, i) => (place[k] = i + 1));
  return place;
}

/** The neutral press, for a car the device hasn't heard from yet. */
export const LIVE_NEUTRAL = NEUTRAL;
