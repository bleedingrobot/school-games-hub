/**
 * Neon Jump's physics (docs/plans/neonjump/CONTRACT.md "Engine"). One step is 1/60 s. The input each step is a bitmask
 * (LEFT 1, RIGHT 2, JUMP 4); a run is the list of masks, sent as changes (`encodeInputs`). The browser plays it live and
 * the server replays the same list (`replayRun`) with its own boss marks, so both always agree. Pure: no Math.random, no
 * Date, no Math.sin; the same course, inputs and boss marks always give the same state.
 *
 * Exports (the screens and the server use these; keep them stable):
 *   newRun(course) -> RunState
 *   stepRun(course, s, mask, ctx) -> StepEvent[]    one step; `ctx` = { maths, bossRight } (StepContext)
 *   replayRun(course, masks, bossRight, opts?) -> Replay { valid, state, steps }
 *   scoreRun(s, { stationsRight, doorsRight }) -> Score
 *   medalFor(course, seconds, maths, gentle?) -> Medal
 *   encodeInputs(masks) -> string,  decodeInputs(text) -> number[] | null
 *   drawing helpers: worldTime, moverAt, enemyAt, laserOn, fallerTop, crumbleBroken, bossAt, boltsAt, floorLit,
 *                    shieldDown, portalOpen, itemsGot
 *   stateKey(s)   a short text of the state (determinism checks)
 *
 * Rules in short: the clock `t` counts steps that aren't docked (and starts on the first key). A bump (spikes, laser,
 * enemy side, fall, glitch wall, boss, bolt, lit floor) is +3 s and a beam back to the last station; items picked stay
 * picked. A station docks once (the clock stops) until the next JUMP press. Crossing a door column picks the lane you are
 * in. In a boss arena each dock on the pad asks the next boss question; a right one drops the shield for 6 s and a stomp
 * on the boss is a hit; a wrong one cools the pad for 3 s. When the questions run out (or maths is off) touching the pad
 * drops the shield ("Overload!"). The portal opens when the boss is beaten (or straight away on other levels).
 */
import {
  AIR_ACCEL, AIR_DECEL, BELT_SPEED, BOLT, BOSS_COOL_STEPS, BOSS_DOWN_STEPS, BOT_H, BOT_W, BUFFER_STEPS, BUMP_PENALTY_STEPS,
  CHASE_GAP, CRUMBLE_BACK, CRUMBLE_STEPS, DOOR_BONUS_STEPS, DOUBLE_V, DT, FALL_DELAY, FALL_GRAVITY, FALL_OUT, FAN_ACCEL,
  FAN_RISE, GRAVITY, GROUND_ACCEL, GROUND_DECEL, JUMP, JUMP_V, LEFT, MAX_FALL, MAX_RUN_STEPS, RELEASE_GRAVITY, RIGHT, ROWS,
  RUN_SPEED, SAFE_STEPS, SHIELD_STEPS, SPRING_V, STATION_BONUS_STEPS, STEPS_PER_SECOND, STOMP_BOUNCE,
  WALL_JUMP_V, WALL_JUMP_VX, WALL_LOCK_STEPS, WALL_SLIDE,
} from './config';
import { tileAt, type Course, type Enemy, type Mover } from './levels';

export type Mode = 'ready' | 'run' | 'docked' | 'done';

export interface BossState {
  hits: number;
  /** Boss questions asked so far (the next dock asks slot bossBase + asked). */
  asked: number;
  /** The shield is down while t < downUntil. */
  downUntil: number;
  /** The pad is cooling down (after a wrong answer) while t < coolUntil. */
  coolUntil: number;
  beaten: boolean;
}

export interface RunState {
  /** Every step played (docked and waiting too): the replay's length. */
  step: number;
  /** The clock: steps running (not docked, not before the first key). */
  t: number;
  mode: Mode;
  outcome: 'running' | 'finished' | 'timeout';
  x: number;
  /** Feet. */
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  ground: boolean;
  /** Riding mover i (0…), faller 1000+i, or −1. */
  ride: number;
  belt: number;
  coyote: number;
  buffer: number;
  doubled: boolean;
  /** Touching a wall: −1 left, 1 right, 0 none. */
  wall: number;
  wallLock: number;
  /** A spring or stomp launch: letting go of jump doesn't cut it. */
  launched: boolean;
  prevMask: number;
  bumps: number;
  safeUntil: number;
  shieldUntil: number;
  /** Where a bump beams back: −1 start, a station index, or −2 the boss pad. */
  respawn: number;
  /** What it's docked at: a station index, −2 the boss pad, −1 nothing. */
  dock: number;
  /** Stations docked at (by index). */
  docked: boolean[];
  /** The lane picked at each door group (null: not crossed yet). */
  doors: Array<number | null>;
  /** Every item picked (by course item index). */
  got: boolean[];
  bits: number;
  chips: boolean[];
  gear: boolean;
  cores: number;
  stomps: number;
  alive: boolean[];
  /** When each crumbling block was stepped on (−1: never). */
  crumble: number[];
  /** When each falling block was stepped on (−1: never). */
  fall: number[];
  /** The level 9 glitch wall's x (−1e9 on other levels). */
  chaseX: number;
  boss: BossState | null;
}

export type EventType =
  | 'bump' | 'bit' | 'chip' | 'gear' | 'core' | 'stomp' | 'dock' | 'undock' | 'checkpoint' | 'door' | 'boss-hit'
  | 'boss-down' | 'boss-beaten' | 'finish' | 'jump' | 'wall-jump' | 'land' | 'double' | 'spring' | 'shield';

export type BumpReason = 'spikes' | 'laser' | 'enemy' | 'fall' | 'wall' | 'boss' | 'bolt' | 'floor';

/** One thing that happened in a step, with what the screens need for effects (x, y where it happened). */
export interface StepEvent {
  type: EventType;
  x: number;
  y: number;
  /** bump */
  reason?: BumpReason;
  /** bit/chip/gear/core: the course item index; chip: `k` is which chip (0-2). */
  item?: number;
  k?: number;
  /** dock: the question slot (null: none); station index (−2 boss pad). door: the group's slot. */
  slot?: number | null;
  station?: number;
  /** door: group index and lane picked (0 = top). */
  group?: number;
  lane?: number;
  /** boss-hit: hits so far. boss-down: until which clock step. */
  hits?: number;
  until?: number;
  /** boss-down: true when the questions ran out (or maths is off) and the pad dropped it ("Overload!"). */
  overload?: boolean;
  /** undock at the boss pad: was the answer right. */
  right?: boolean;
}

/** What a step needs to know besides inputs: is maths on, and the boss answers marked so far (by boss question order). */
export interface StepContext {
  maths: boolean;
  bossRight: readonly boolean[];
  /** Boss questions this run has (default: the boss's slots when maths is on, 0 when off). */
  bossSlots?: number;
}

const EPS = 1e-6;
const HALF = BOT_W / 2;
const C_SOLID = '#'.charCodeAt(0);
const C_ONEWAY = '='.charCodeAt(0);
const C_SPIKE = '^'.charCodeAt(0);
const C_LASER = 'L'.charCodeAt(0);
const C_LBELT = '<'.charCodeAt(0);
const C_RBELT = '>'.charCodeAt(0);
const C_SPRING = 'T'.charCodeAt(0);
const C_FAN = 'F'.charCodeAt(0);
const C_CRUMBLE = '%'.charCodeAt(0);

export function newRun(course: Course): RunState {
  return {
    step: 0, t: 0, mode: 'ready', outcome: 'running',
    x: course.start.x, y: course.start.y, vx: 0, vy: 0, facing: 1,
    ground: true, ride: -1, belt: 0, coyote: 0, buffer: 0, doubled: false, wall: 0, wallLock: 0, launched: false, prevMask: 0,
    bumps: 0, safeUntil: 0, shieldUntil: 0, respawn: -1, dock: -1,
    docked: course.stations.map(() => false),
    doors: course.doors.map(() => null),
    got: course.items.map(() => false),
    bits: 0, chips: Array.from({ length: course.chipsOf }, () => false), gear: false, cores: 0, stomps: 0,
    alive: course.enemies.map(() => true),
    crumble: Array.from({ length: course.crumbles }, () => -1),
    fall: course.fallers.map(() => -1),
    chaseX: course.def.chaseWall ? course.start.x - CHASE_GAP : -1e9,
    boss: course.boss ? { hits: 0, asked: 0, downUntil: 0, coolUntil: 0, beaten: false } : null,
  };
}

/* ---------------------------------------------------------------- the world at a moment (also for drawing) -------- */

/** The world's clock at run clock `t` (Gentle runs it at 0.8×). */
export const worldTime = (course: Course, t: number): number => t * course.worldSpeed;

/** 0 → 1 → 0 over `period`, starting `offset` in. */
function tri(w: number, period: number, offset: number): number {
  const p = ((w + offset) % period) / period;
  return p < 0.5 ? p * 2 : 2 - p * 2;
}
const smooth = (u: number) => u * u * (3 - 2 * u);

/** A moving platform's left edge and top at run clock `t`. */
export function moverAt(course: Course, m: Mover, t: number): { x: number; y: number } {
  const u = smooth(tri(worldTime(course, t), m.period, m.offset)) * m.range;
  return m.axis === 'x' ? { x: m.x + u, y: m.y } : { x: m.x, y: m.y - u };
}

/** An enemy's middle x and feet y at run clock `t`. */
export function enemyAt(course: Course, e: Enemy, t: number): { x: number; y: number } {
  return { x: e.x0 + (e.x1 - e.x0) * tri(worldTime(course, t), e.period, e.offset), y: e.y };
}

/** Is the laser in this cell on at run clock `t`? */
export function laserOn(course: Course, c: number, r: number, t: number): boolean {
  const laser = course.def.laser;
  if (!laser || c < 0 || c >= course.width || r < 0 || r >= ROWS) return false;
  const off = course.laserOff[r * course.width + c];
  if (off < 0) return false;
  return (worldTime(course, t) + off) % laser.period < laser.on;
}

/** How far a falling block has dropped (0 until it goes). */
function fallDrop(course: Course, s: RunState, i: number, t: number): number {
  const at = s.fall[i];
  if (at < 0) return 0;
  const e = (t - at) * course.worldSpeed - FALL_DELAY;
  if (e <= 0) return 0;
  const sec = e / STEPS_PER_SECOND;
  return 0.5 * FALL_GRAVITY * sec * sec;
}
/** A falling block's top at run clock `t` (it's gone once below the map). */
export const fallerTop = (course: Course, s: RunState, i: number, t = s.t): number => course.fallers[i].r + fallDrop(course, s, i, t);

/** Is crumbling block k broken at run clock `t`? */
export function crumbleBroken(course: Course, s: RunState, k: number, t = s.t): boolean {
  const at = s.crumble[k];
  if (at < 0) return false;
  const e = (t - at) * course.worldSpeed;
  return e >= CRUMBLE_STEPS && e < CRUMBLE_STEPS + CRUMBLE_BACK;
}

/** Mega Core's phase (0, 1, 2) from its hits; the Glitch King is always 0. */
const bossPhase = (course: Course, s: RunState): number =>
  course.boss?.kind === 'mega-core' && s.boss ? (s.boss.hits < 2 ? 0 : s.boss.hits < 4 ? 1 : 2) : 0;

const BOSS_MOVES = {
  'glitch-king': [{ amp: 5, period: 400 }],
  'mega-core': [{ amp: 4, period: 380 }, { amp: 6, period: 320 }, { amp: 3.5, period: 260 }],
} as const;

/** The boss's middle x and box bottom at run clock `t`, and whether its shield is down. */
export function bossAt(course: Course, s: RunState, t = s.t): { x: number; bottom: number; w: number; h: number; shield: boolean } | null {
  const b = course.boss;
  if (!b || !s.boss) return null;
  const moves = BOSS_MOVES[b.kind];
  const m = moves[Math.min(moves.length - 1, bossPhase(course, s))];
  const x = s.boss.beaten ? b.x : b.x + m.amp * (2 * smooth(tri(worldTime(course, t), m.period, 0)) - 1);
  return { x, bottom: b.bottom, w: b.w, h: b.h, shield: !(t < s.boss.downUntil) };
}

export const shieldDown = (s: RunState): boolean => !!s.boss && s.t < s.boss.downUntil;

const BOLT_COLUMNS = [4, 13, 8, 17, 6, 15, 10, 19, 3, 12];

/** How often bolts fall (steps; 0: none) for the boss's current phase. */
function boltEvery(course: Course, s: RunState): number {
  if (!course.boss || !s.boss || s.boss.beaten) return 0;
  if (course.boss.kind === 'glitch-king') return s.boss.hits === 0 ? 150 : 120;
  const phase = bossPhase(course, s);
  return phase === 0 ? 0 : phase === 1 ? 100 : 130;
}

/** The glitch bolts falling at run clock `t` (middle x and bottom y), for the arena's boss. */
export function boltsAt(course: Course, s: RunState, t = s.t): Array<{ x: number; y: number }> {
  const every = boltEvery(course, s);
  const b = course.boss;
  if (!every || !b) return [];
  const w = worldTime(course, t);
  const fallSteps = ((b.floor + 1) / BOLT.speed) * STEPS_PER_SECOND;
  const out: Array<{ x: number; y: number }> = [];
  const last = Math.floor(w / every);
  for (let k = Math.max(0, Math.floor((w - fallSteps) / every)); k <= last; k++) {
    const x = b.arena + BOLT_COLUMNS[k % BOLT_COLUMNS.length] + 0.5;
    if (course.pad && Math.abs(x - (course.pad.c + 0.5)) < 2) continue;
    const y = ((w - k * every) / STEPS_PER_SECOND) * BOLT.speed;
    if (y > 0 && y < b.floor + BOLT.size) out.push({ x, y });
  }
  return out;
}

/** Mega Core's last phase lights floor squares (2 tiles wide) in turn: is the arena floor under column `c` lit? */
export function floorLit(course: Course, s: RunState, c: number, t = s.t): boolean {
  const b = course.boss;
  if (!b || b.kind !== 'mega-core' || !s.boss || s.boss.beaten || bossPhase(course, s) < 2 || c < b.arena) return false;
  if (course.pad && Math.abs(c - course.pad.c) <= 2) return false;
  const w = worldTime(course, t);
  const beat = Math.floor(w / 150);
  return w % 150 >= 90 && (Math.floor((c - b.arena) / 2) + beat) % 2 === 0;
}

export const portalOpen = (course: Course, s: RunState): boolean => !course.boss || !!s.boss?.beaten;

/* ---------------------------------------------------------------------------------------------- collisions -------- */

function solidAt(course: Course, s: RunState, c: number, r: number, oneWay: boolean): boolean {
  const code = tileAt(course, c, r);
  if (code === C_SOLID || code === C_LBELT || code === C_RBELT || code === C_SPRING) return true;
  if (code === C_CRUMBLE) return !crumbleBroken(course, s, course.crumbleAt[r * course.width + c]);
  return oneWay && code === C_ONEWAY;
}

function rowsOf(y: number): [number, number] {
  return [Math.floor(y - BOT_H + EPS), Math.floor(y - EPS)];
}

function moveX(course: Course, s: RunState, dx: number): void {
  if (dx === 0) return;
  let nx = s.x + dx;
  const [r0, r1] = rowsOf(s.y);
  if (dx > 0) {
    const c = Math.floor(nx + HALF - EPS);
    for (let r = r0; r <= r1; r++) {
      if (solidAt(course, s, c, r, false)) {
        nx = c - HALF;
        s.vx = Math.min(0, s.vx);
        break;
      }
    }
  } else {
    const c = Math.floor(nx - HALF + EPS);
    for (let r = r0; r <= r1; r++) {
      if (solidAt(course, s, c, r, false)) {
        nx = c + 1 + HALF;
        s.vx = Math.max(0, s.vx);
        break;
      }
    }
  }
  s.x = nx;
}

/** Moves down or up; lands on tiles, moving platforms and falling blocks. Says what it landed on. */
function moveY(course: Course, s: RunState, dy: number, events: StepEvent[]): void {
  const oldY = s.y;
  let ny = s.y + dy;
  const c0 = Math.floor(s.x - HALF + EPS);
  const c1 = Math.floor(s.x + HALF - EPS);
  s.ground = false;
  s.ride = -1;
  s.belt = 0;
  let landedTile = -1;
  if (dy > 0) {
    const r = Math.floor(ny);
    if (r >= oldY - EPS) {
      for (let c = c0; c <= c1; c++) {
        if (solidAt(course, s, c, r, oldY <= r + EPS)) {
          ny = r;
          landedTile = tileAt(course, c, r);
          // Prefer the tile under the middle (for belts and springs).
          if (c === Math.floor(s.x)) break;
        }
      }
    }
  } else if (dy < 0) {
    const r = Math.floor(ny - BOT_H);
    if (r < Math.floor(oldY - BOT_H + EPS)) {
      for (let c = c0; c <= c1; c++) {
        if (solidAt(course, s, c, r, false)) {
          ny = r + 1 + BOT_H;
          s.vy = Math.max(0, s.vy);
          break;
        }
      }
    }
  }
  if (landedTile >= 0) {
    s.y = ny;
    s.vy = 0;
    s.ground = true;
    const under = Math.floor(ny);
    if (landedTile === C_LBELT) s.belt = -1;
    else if (landedTile === C_RBELT) s.belt = 1;
    else if (landedTile === C_SPRING) {
      s.vy = -SPRING_V;
      s.ground = false;
      s.launched = true;
      events.push({ type: 'spring', x: s.x, y: s.y });
    }
    // Every crumbling block under the feet starts to go.
    for (let c = c0; c <= c1; c++) {
      if (tileAt(course, c, under) === C_CRUMBLE) {
        const k = course.crumbleAt[under * course.width + c];
        const at = s.crumble[k];
        if (at < 0 || (s.t - at) * course.worldSpeed >= CRUMBLE_STEPS + CRUMBLE_BACK) s.crumble[k] = s.t;
      }
    }
    return;
  }
  s.y = ny;
  // Moving platforms and falling blocks: you land on their top if your feet were on or above it a step ago.
  if (s.vy >= 0) {
    for (const m of course.movers) {
      const now = moverAt(course, m, s.t);
      if (s.x + HALF <= now.x || s.x - HALF >= now.x + m.w) continue;
      const before = moverAt(course, m, s.t - 1);
      if (oldY - before.y <= 0.02 && s.y - now.y >= -0.02 && s.y - now.y <= 0.6) {
        s.y = now.y;
        s.vy = 0;
        s.ground = true;
        s.ride = m.i;
        return;
      }
    }
    for (const f of course.fallers) {
      if (s.x + HALF <= f.c || s.x - HALF >= f.c + 1) continue;
      const top = fallerTop(course, s, f.i, s.t);
      if (top > ROWS + 2) continue;
      const before = fallerTop(course, s, f.i, s.t - 1);
      if (oldY - before <= 0.02 && s.y - top >= -0.02 && s.y - top <= 0.6) {
        s.y = top;
        s.vy = 0;
        s.ground = true;
        s.ride = 1000 + f.i;
        if (s.fall[f.i] < 0) s.fall[f.i] = s.t;
        return;
      }
    }
  }
}

function touchingWall(course: Course, s: RunState, side: 1 | -1): boolean {
  const c = Math.floor(side > 0 ? s.x + HALF + 0.03 : s.x - HALF - 0.03);
  const [r0, r1] = rowsOf(s.y);
  for (let r = r0; r <= r1; r++) if (solidAt(course, s, c, r, false)) return true;
  return false;
}

const overlaps = (l: number, t: number, r: number, b: number, s: RunState) =>
  s.x + HALF > l && s.x - HALF < r && s.y > t && s.y - BOT_H < b;

/* ----------------------------------------------------------------------------------------------- the step -------- */

function respawn(course: Course, s: RunState): void {
  let c = Math.floor(course.start.x);
  let feet = course.start.y;
  if (s.respawn === -2 && course.pad) {
    c = course.pad.c;
    feet = course.pad.r + 1;
  } else if (s.respawn >= 0) {
    c = course.stations[s.respawn].c;
    feet = course.stations[s.respawn].r + 1;
  }
  s.x = c + 0.5;
  s.y = feet;
  s.vx = 0;
  s.vy = 0;
  s.ground = true;
  s.ride = -1;
  s.belt = 0;
  s.coyote = 0;
  s.buffer = 0;
  s.doubled = false;
  s.wallLock = 0;
  s.launched = false;
  s.safeUntil = s.t + SAFE_STEPS;
  s.crumble.fill(-1);
  s.fall.fill(-1);
  if (course.def.chaseWall) s.chaseX = s.x - CHASE_GAP;
}

/** A bump unless safe or shielded. Returns true if the run beamed back. */
function bump(course: Course, s: RunState, reason: BumpReason, events: StepEvent[]): boolean {
  if (reason !== 'fall' && reason !== 'wall') {
    if (s.t < s.safeUntil) return false;
    if (s.t < s.shieldUntil) {
      s.shieldUntil = 0;
      s.safeUntil = s.t + SAFE_STEPS;
      s.vy = -12;
      events.push({ type: 'shield', x: s.x, y: s.y });
      return false;
    }
  }
  events.push({ type: 'bump', x: s.x, y: s.y, reason });
  s.bumps++;
  respawn(course, s);
  return true;
}

function bossSlotsOf(course: Course, ctx: StepContext): number {
  if (!course.boss || !ctx.maths) return 0;
  return Math.min(course.boss.slots, ctx.bossSlots ?? course.boss.slots);
}

/**
 * One step with input `mask`. Returns what happened (often nothing). Waiting for the first key and docked steps don't
 * count on the clock; a docked robot undocks on the next JUMP press (the browser lets the press through only after the
 * question is done).
 */
export function stepRun(course: Course, s: RunState, mask: number, ctx: StepContext): StepEvent[] {
  const events: StepEvent[] = [];
  if (s.mode === 'done') return events;
  if (s.step >= MAX_RUN_STEPS) {
    s.mode = 'done';
    s.outcome = 'timeout';
    events.push({ type: 'finish', x: s.x, y: s.y });
    return events;
  }
  s.step++;
  const pressed = (mask & JUMP) !== 0 && (s.prevMask & JUMP) === 0;
  s.prevMask = mask;
  if (s.mode === 'ready') {
    if ((mask & (LEFT | RIGHT | JUMP)) === 0) return events;
    s.mode = 'run';
  }
  if (s.mode === 'docked') {
    if (!pressed) return events;
    s.mode = 'run';
    const at = s.dock;
    s.dock = -1;
    if (at === -2 && s.boss) {
      const i = s.boss.asked++;
      const right = i < bossSlotsOf(course, ctx) && ctx.bossRight[i] === true;
      events.push({ type: 'undock', x: s.x, y: s.y, station: -2, right });
      if (right) {
        s.boss.downUntil = s.t + BOSS_DOWN_STEPS;
        events.push({ type: 'boss-down', x: s.x, y: s.y, until: s.boss.downUntil });
      } else s.boss.coolUntil = s.t + BOSS_COOL_STEPS;
    } else events.push({ type: 'undock', x: s.x, y: s.y, station: at });
    return events;
  }

  s.t++;
  const def = course.def;
  if (def.chaseWall) s.chaseX += def.chaseWall * DT * course.worldSpeed;

  // Left and right.
  const dir = ((mask & RIGHT) ? 1 : 0) - ((mask & LEFT) ? 1 : 0);
  if (dir !== 0) s.facing = dir > 0 ? 1 : -1;
  if (s.wallLock > 0) s.wallLock--;
  else {
    const target = dir * RUN_SPEED;
    const accel = s.ground ? (dir ? GROUND_ACCEL : GROUND_DECEL) : dir ? AIR_ACCEL : AIR_DECEL;
    const dv = accel * DT;
    if (s.vx < target) s.vx = Math.min(target, s.vx + dv);
    else if (s.vx > target) s.vx = Math.max(target, s.vx - dv);
  }

  // Jumping: from the ground (or just off an edge), off a wall, or a double jump in the air.
  if (pressed) s.buffer = BUFFER_STEPS;
  if (s.buffer > 0) {
    if (s.ground || s.coyote > 0) {
      s.vy = -JUMP_V;
      s.ground = false;
      s.coyote = 0;
      s.buffer = 0;
      s.launched = false;
      events.push({ type: 'jump', x: s.x, y: s.y });
    } else if (def.wallJump && s.wall !== 0) {
      s.vy = -WALL_JUMP_V;
      s.vx = -s.wall * WALL_JUMP_VX;
      s.facing = s.wall > 0 ? -1 : 1;
      s.wallLock = WALL_LOCK_STEPS;
      s.buffer = 0;
      s.doubled = false;
      s.launched = false;
      events.push({ type: 'wall-jump', x: s.x, y: s.y });
    } else if (pressed && def.doubleJump && !s.doubled) {
      s.vy = -DOUBLE_V;
      s.doubled = true;
      s.buffer = 0;
      s.launched = false;
      events.push({ type: 'double', x: s.x, y: s.y });
    } else s.buffer--;
  }
  if (!s.ground && s.coyote > 0) s.coyote--;

  // Gravity (stronger while rising with jump let go: a short hop), fans, wall slides.
  let fan = false;
  {
    const c = Math.floor(s.x);
    const [r0, r1] = rowsOf(s.y);
    for (let r = r0; r <= r1 && !fan; r++) fan = tileAt(course, c, r) === C_FAN;
  }
  let g = GRAVITY;
  if (s.vy >= 0 || fan) s.launched = false;
  if (s.vy < 0 && (mask & JUMP) === 0 && !s.launched && !fan) g *= RELEASE_GRAVITY;
  s.vy += g * DT;
  if (fan) {
    const was = s.vy;
    s.vy -= FAN_ACCEL * DT;
    if (was >= -FAN_RISE && s.vy < -FAN_RISE) s.vy = -FAN_RISE;
  }
  if (def.wallJump && !s.ground && s.wall !== 0 && s.wall === dir && s.vy > WALL_SLIDE) s.vy = WALL_SLIDE;
  if (s.vy > MAX_FALL) s.vy = MAX_FALL;

  // Carried by what it stands on.
  let carryX = 0;
  let carryY = 0;
  if (s.ride >= 1000) {
    const i = s.ride - 1000;
    carryY = fallerTop(course, s, i, s.t) - fallerTop(course, s, i, s.t - 1);
  } else if (s.ride >= 0) {
    const m = course.movers[s.ride];
    const a = moverAt(course, m, s.t - 1);
    const b = moverAt(course, m, s.t);
    carryX = b.x - a.x;
    carryY = b.y - a.y;
  }
  const wasGround = s.ground;
  const prevX = s.x;
  const prevY = s.y;
  moveX(course, s, s.vx * DT + carryX + s.belt * BELT_SPEED * DT);
  moveY(course, s, s.vy * DT + carryY, events);
  if (s.ground) {
    s.coyote = course.coyote;
    s.doubled = false;
    if (!wasGround) events.push({ type: 'land', x: s.x, y: s.y });
  }
  s.wall = s.ground ? 0 : touchingWall(course, s, 1) ? 1 : touchingWall(course, s, -1) ? -1 : 0;

  // Hazards.
  if (s.y - BOT_H > ROWS + FALL_OUT) {
    bump(course, s, 'fall', events);
    return events;
  }
  if (s.x - HALF < s.chaseX) {
    bump(course, s, 'wall', events);
    return events;
  }
  {
    const c0 = Math.floor(s.x - HALF + EPS);
    const c1 = Math.floor(s.x + HALF - EPS);
    const [r0, r1] = rowsOf(s.y);
    for (let c = c0; c <= c1; c++) {
      for (let r = r0; r <= r1; r++) {
        const code = tileAt(course, c, r);
        if (code === C_SPIKE && overlaps(c + 0.12, r + 0.45, c + 0.88, r + 1, s)) {
          if (bump(course, s, 'spikes', events)) return events;
        } else if (code === C_LASER && laserOn(course, c, r, s.t) && overlaps(c + 0.3, r, c + 0.7, r + 1, s)) {
          if (bump(course, s, 'laser', events)) return events;
        }
      }
    }
  }
  for (const e of course.enemies) {
    if (!s.alive[e.i]) continue;
    const at = enemyAt(course, e, s.t);
    if (!overlaps(at.x - e.w / 2, at.y - e.h, at.x + e.w / 2, at.y, s)) continue;
    if (s.vy > 0 && prevY <= at.y - e.h + 0.3) {
      s.alive[e.i] = false;
      s.stomps++;
      s.vy = -STOMP_BOUNCE;
      s.launched = true;
      events.push({ type: 'stomp', x: at.x, y: at.y - e.h / 2 });
    } else if (bump(course, s, 'enemy', events)) return events;
  }
  if (course.boss && s.boss && !s.boss.beaten) {
    // Into the arena: a bump now beams back to the pad, never to the last station outside it (the camera is locked to
    // the arena, so Bit Bot vanished off the left of the screen when a bolt or the shield hit before the first dock).
    if (s.x >= course.boss.arena && course.pad) s.respawn = -2;
    const b = bossAt(course, s)!;
    if (overlaps(b.x - b.w / 2, b.bottom - b.h, b.x + b.w / 2, b.bottom, s)) {
      if (!b.shield && s.vy > 0 && prevY <= b.bottom - b.h + 0.35) {
        s.boss.hits++;
        s.boss.downUntil = s.t;
        s.vy = -STOMP_BOUNCE;
        s.launched = true;
        events.push({ type: 'boss-hit', x: b.x, y: b.bottom - b.h, hits: s.boss.hits });
        if (s.boss.hits >= course.boss.hits) {
          s.boss.beaten = true;
          events.push({ type: 'boss-beaten', x: b.x, y: b.bottom - b.h / 2 });
        }
      } else if (b.shield) {
        if (bump(course, s, 'boss', events)) return events;
      }
    }
    for (const bolt of boltsAt(course, s)) {
      const h = BOLT.size / 2;
      if (overlaps(bolt.x - h, bolt.y - BOLT.size, bolt.x + h, bolt.y, s) && bump(course, s, 'bolt', events)) return events;
    }
    if (s.ground && Math.abs(s.y - course.boss.floor) < 0.01 && floorLit(course, s, Math.floor(s.x)) && bump(course, s, 'floor', events)) return events;
  }

  // Items.
  {
    const c0 = Math.max(0, Math.floor(s.x - HALF - 1));
    const c1 = Math.min(course.width - 1, Math.floor(s.x + HALF));
    for (let c = c0; c <= c1; c++) {
      for (const i of course.itemCols[c]) {
        if (s.got[i]) continue;
        const it = course.items[i];
        if (!overlaps(it.c + 0.15, it.r + 0.15, it.c + 0.85, it.r + 0.85, s)) continue;
        s.got[i] = true;
        const ev: StepEvent = { type: it.kind, x: it.c + 0.5, y: it.r + 0.5, item: i };
        if (it.kind === 'bit') s.bits++;
        else if (it.kind === 'chip') {
          s.chips[it.k] = true;
          ev.k = it.k;
        } else if (it.kind === 'gear') s.gear = true;
        else {
          s.cores++;
          s.shieldUntil = s.t + SHIELD_STEPS;
        }
        events.push(ev);
      }
    }
  }

  // Answer doors: the lane you're in as your middle crosses the door column.
  for (const d of course.doors) {
    if (s.doors[d.i] !== null) continue;
    const line = d.c + 0.5;
    if (prevX < line && s.x >= line) {
      const mid = s.y - BOT_H / 2;
      let lane = d.lanes.findIndex((l) => mid >= l.top && mid < l.bottom);
      if (lane < 0) {
        let best = Infinity;
        d.lanes.forEach((l, k) => {
          const dist = Math.min(Math.abs(mid - l.top), Math.abs(mid - l.bottom));
          if (dist < best) {
            best = dist;
            lane = k;
          }
        });
      }
      s.doors[d.i] = lane;
      events.push({ type: 'door', x: line, y: mid, slot: d.slot, group: d.i, lane });
    }
  }

  // Stations: crossing the station's column at any height docks (jumping over it still pulls Bit Bot onto the pad),
  // so the maths can't be skipped.
  for (const st of course.stations) {
    if (s.docked[st.i]) continue;
    if (s.x < st.c + 0.5) continue;
    s.docked[st.i] = true;
    s.respawn = st.i;
    if (ctx.maths) {
      s.mode = 'docked';
      s.dock = st.i;
      // Snap onto the charging pad.
      s.x = st.c + 0.5;
      s.y = st.r + 1;
      s.vx = 0;
      s.vy = 0;
      s.ground = true;
      s.ride = -1;
      events.push({ type: 'dock', x: s.x, y: s.y, slot: st.i, station: st.i });
      return events;
    }
    events.push({ type: 'checkpoint', x: s.x, y: s.y, station: st.i });
  }

  // The boss pad.
  if (course.pad && s.boss && !s.boss.beaten) {
    const p = course.pad;
    if (s.x >= p.c && s.x <= p.c + 1 && s.ground && Math.abs(s.y - (p.r + 1)) < 0.01) {
      s.respawn = -2;
      if (s.t >= s.boss.downUntil && s.t >= s.boss.coolUntil) {
        if (s.boss.asked < bossSlotsOf(course, ctx)) {
          s.mode = 'docked';
          s.dock = -2;
          s.x = p.c + 0.5;
          s.vx = 0;
          events.push({ type: 'dock', x: s.x, y: s.y, slot: course.bossBase + s.boss.asked, station: -2 });
          return events;
        }
        s.boss.downUntil = s.t + BOSS_DOWN_STEPS;
        events.push({ type: 'boss-down', x: s.x, y: s.y, until: s.boss.downUntil, overload: true });
      }
    }
  }

  // The portal.
  if (portalOpen(course, s) && overlaps(course.portal.c, course.portal.r - 1, course.portal.c + 1, course.portal.r + 1, s)) {
    s.mode = 'done';
    s.outcome = 'finished';
    events.push({ type: 'finish', x: s.x, y: s.y });
  }
  return events;
}

/* ------------------------------------------------------------------------------------------- replay and score ----- */

export interface Replay {
  /** True if the inputs reach the portal on their last step. */
  valid: boolean;
  state: RunState;
}

/**
 * Plays a whole input list from the start with the server's boss marks (`bossRight[i]`: the i-th boss answer was right).
 * Valid only if the run finishes exactly on its last input.
 */
export function replayRun(course: Course, masks: readonly number[], bossRight: readonly boolean[] = [], opts: { maths?: boolean; bossSlots?: number } = {}): Replay {
  const s = newRun(course);
  const ctx: StepContext = { maths: opts.maths ?? true, bossRight, ...(opts.bossSlots !== undefined ? { bossSlots: opts.bossSlots } : {}) };
  let k = 0;
  for (; k < masks.length && s.mode !== 'done'; k++) {
    const m = masks[k];
    if (!Number.isInteger(m) || m < 0 || m > 7) return { valid: false, state: s };
    stepRun(course, s, m, ctx);
  }
  return { valid: s.outcome === 'finished' && k === masks.length, state: s };
}

export interface Score {
  /** The time in steps: running + bumps − bonuses (never below 0). */
  steps: number;
  seconds: number;
  running: number;
  bumpSteps: number;
  stationBonus: number;
  doorBonus: number;
}

/** The run's time: (t + bumps·3 s − stations right·3 s − doors right·2 s), never below 0. */
export function scoreRun(s: RunState, opts: { stationsRight: number; doorsRight: number }): Score {
  const bumpSteps = s.bumps * BUMP_PENALTY_STEPS;
  const stationBonus = Math.min(opts.stationsRight, s.docked.filter(Boolean).length) * STATION_BONUS_STEPS;
  const doorBonus = Math.min(opts.doorsRight, s.doors.filter((d) => d !== null).length) * DOOR_BONUS_STEPS;
  const steps = Math.max(0, s.t + bumpSteps - stationBonus - doorBonus);
  return { steps, seconds: steps / STEPS_PER_SECOND, running: s.t, bumpSteps, stationBonus, doorBonus };
}

export type Medal = 'gold' | 'silver' | 'bronze';

/** Any finish is bronze. Gold needs normal mode; in Gentle mode the best is silver. */
export function medalFor(course: Course, seconds: number, maths: boolean, gentle = false): Medal {
  const gold = maths ? course.medals.gold : course.medals.goldPlain;
  const silver = maths ? course.medals.silver : course.medals.silverPlain;
  if (!gentle && seconds <= gold) return 'gold';
  if (seconds <= silver) return 'silver';
  return 'bronze';
}

/**
 * Inputs as text: `step:mask` pairs for every change, comma separated, ending with `length:-` (the run's length).
 * e.g. "0:2,30:6,41:2,900:-".
 */
export function encodeInputs(masks: readonly number[]): string {
  const out: string[] = [];
  let last = -1;
  masks.forEach((m, i) => {
    if (m !== last) out.push(`${i}:${m}`);
    last = m;
  });
  out.push(`${masks.length}:-`);
  return out.join(',');
}

export function decodeInputs(text: string): number[] | null {
  if (typeof text !== 'string' || text.length > 200_000 || !/^([0-9]+:[0-7],)*[0-9]+:-$/.test(text)) return null;
  const pairs = text.split(',');
  const length = parseInt(pairs[pairs.length - 1], 10);
  if (length > MAX_RUN_STEPS + 1) return null;
  const masks: number[] = new Array(length);
  let at = 0;
  let mask = 0;
  for (let p = 0; p < pairs.length - 1; p++) {
    const [stepText, maskText] = pairs[p].split(':');
    const step = parseInt(stepText, 10);
    if (step < at || step >= length || (p === 0 && step !== 0)) return null;
    for (; at < step; at++) masks[at] = mask;
    mask = parseInt(maskText, 10);
  }
  if (pairs.length === 1 && length > 0) return null;
  for (; at < length; at++) masks[at] = mask;
  return masks;
}

/** Items a run picked: bits, chips (each), gear, power cores. */
export const itemsGot = (s: RunState) => ({ bits: s.bits, chips: [...s.chips], gear: s.gear, cores: s.cores, stomps: s.stomps });

/** A short text of the whole state, for determinism checks. */
export const stateKey = (s: RunState): string =>
  [s.step, s.t, s.mode, s.x.toFixed(6), s.y.toFixed(6), s.vx.toFixed(6), s.vy.toFixed(6), s.bumps, s.bits, s.stomps, s.docked.join(''), s.doors.join('.'), s.boss ? `${s.boss.hits}/${s.boss.asked}` : ''].join('|');
