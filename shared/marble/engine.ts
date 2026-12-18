/**
 * Marble Rush's rules and physics, as plain functions (docs/MARBLE-PLAN.md, section 4).
 *
 * `newRun` makes the starting state, `stepRun` moves it forward one 1/60-second step with one
 * input, and `replay` plays a whole recorded run. The same inputs always give exactly the same
 * run, in every browser and on the server, so the server can work out a run's real time itself.
 *
 * The state is plain numbers: it can be saved, hashed and compared.
 */
import {
  BOOST, BRIDGE, CRUMBLE, PLATFORM, SWEEPER,
  AIR_GRAVITY, AIR_STEER, BALL_RADIUS, BOUNCE, BUMPER_RADIUS, BUMPER_SPEED, CHECKPOINT_BONUS_STEPS, DT, FALL_PENALTY_STEPS,
  CONVEYOR_PUSH, GEM_BONUS_STEPS, SAFE_SPOT_AGE, SAFE_SPOTS_KEPT, UNSAFE_TILES, GEM_PICKUP_RADIUS, MAX_GEM_BONUSES, JUMP_SPEED, KILL_BELOW, LEVEL, MAX_RUN_STEPS, OUCH_SPEED, SLOPE_GRAVITY, STEER, STEP_DOWN, STEP_UP, SURFACES, TIMED,
} from './config';
import type { Course, Lane, Tile } from './course';
import { BONUS, HOLD, MAX_CODE, MAX_INPUT_STEPS, REFUND, type InputRuns } from './inputs';

export type ClockMode = 'up' | 'down';

export interface RunOptions {
  mode?: ClockMode;
  /** Which shortcut doors (0 = A, 1 = B …) are open. Decided before the run, never changed during it. */
  openDoors?: readonly number[];
  /** Which gems (their numbers in `course.gemList`) are the right answers. Decided before the run, never changed during it. */
  rightGems?: readonly number[];
}

export type RunOutcome = 'running' | 'finished' | 'timeout';

export interface RunState {
  x: number;
  y: number;
  /** Height in tiles. */
  z: number;
  vx: number;
  vy: number;
  vz: number;
  grounded: boolean;
  /** Physics steps played (not counting held steps). */
  steps: number;
  /** Held steps (clock and marble stopped). */
  held: number;
  /** Time added by falls, in steps. */
  penalty: number;
  /** The penalty of the latest fall, while it can still be taken back. */
  refundable: number;
  /** Time added by checkpoints (hard mode only), in steps. */
  bonus: number;
  falls: number;
  /** Where a fall goes back to if no safe tile is old enough: the start, or the last checkpoint reached. */
  respawnX: number;
  respawnY: number;
  /** Recent safe tiles the marble rolled onto, oldest first, as pairs: tile number, step it was reached. A fall goes back to one of these. */
  safeSpots: number[];
  /** Checkpoint tiles reached (their tile numbers), in order. */
  checkpoints: number[];
  outcome: RunOutcome;
  /** Clock steps at the finish, when finished. */
  finishSteps: number;
  /** Steps left before a jump pad can fire again, so one pad can't fire twice in a row. */
  padCooldown: number;
  /** For each answer gate, the tunnel the marble went into first (0, 1, 2), or -1 if it has not reached the gate yet. Only written down; it never changes the physics. */
  gateChoices: number[];
  /** The stops reached (pit stops and question stops; a block of touching tiles is one), in order. */
  pitStops: number[];
  /** The stops that took time off for a right answer (a `BONUS` input), in order. Each stop pays once. */
  pitsPaid: number[];
  /** The right gems picked up, in order (each took `GEM_BONUS_STEPS` off the clock; at most `MAX_GEM_BONUSES` count). */
  gemsTaken: number[];
  /** Crumbling tiles touched and not yet back, as pairs: tile number, step first touched. */
  crumbles: number[];
  /** Steps left of a boost strip's launch (the speed limit is raised meanwhile). */
  boost: number;
}

const R2 = 0.7071067811865476;
/** Index = input code. North is up the grid (smaller y). */
export const DIRS: ReadonlyArray<readonly [number, number]> = [
  [0, 0], [0, -1], [R2, -R2], [1, 0], [R2, R2], [0, 1], [-R2, R2], [-1, 0], [-R2, -R2],
];

const CONVEYORS: Record<string, readonly [number, number]> = { e: [1, 0], w: [-1, 0], n: [0, -1], o: [0, 1] };
const BOOSTS: Record<string, readonly [number, number]> = { R: [1, 0], L: [-1, 0], U: [0, -1], V: [0, 1] };

const WALL: Tile = { ch: '=', level: 0, surface: 'normal', slope: null, door: -1 };
const VOID: Tile = { ch: '.', level: 0, surface: 'normal', slope: null, door: -1 };

export interface World {
  course: Course;
  mode: ClockMode;
  open: ReadonlySet<number>;
  /** The right gems, lowest number first. */
  rightGems: readonly number[];
  /** The step being played (set by `stepRun`); timed hazards depend only on this. */
  t: number;
  /** The crumbling tiles of the run being stepped (`RunState.crumbles`). */
  crumbles: readonly number[];
}

export function makeWorld(course: Course, options: RunOptions = {}): World {
  return { course, mode: options.mode ?? 'up', open: new Set(options.openDoors ?? []), rightGems: [...new Set(options.rightGems ?? [])].sort((a, b) => a - b), t: 0, crumbles: [] };
}

function tileAt(w: World, tx: number, ty: number): Tile {
  const c = w.course;
  if (tx < 0 || ty < 0 || tx >= c.width || ty >= c.height) return VOID;
  const t = c.tiles[ty * c.width + tx];
  if (t.door >= 0) return w.open.has(t.door) ? { ...t, ch: '#' } : WALL;
  if (t.ch === 't') return trapdoorSolid(w.t, tx) ? t : VOID;
  if (t.ch === 'q') return gateOpen(w.t, tx) ? { ...t, ch: '#' } : WALL;
  if (t.ch === 'x') return crumbleGone(w.crumbles, ty * c.width + tx, w.t) ? VOID : t;
  if (t.ch === 'r') {
    const i = ty * c.width + tx;
    return bridgeSolid(w.t, c.bridgeRole[i], c.bridgeOffset[i]) ? t : VOID;
  }
  return t;
}

/** True while a crumbling tile has fallen away (from `CRUMBLE.warn` steps after it was first touched, for `CRUMBLE.gone` steps). */
export function crumbleGone(crumbles: readonly number[], id: number, t: number): boolean {
  for (let i = 0; i < crumbles.length; i += 2) {
    if (crumbles[i] === id) return t >= crumbles[i + 1] + CRUMBLE.warn;
  }
  return false;
}

/** How far along its lane (in tiles, 0 to len − PLATFORM.size) a moving platform is at step `t`. Rests at each end, slides between. */
export function platformAt(lane: Lane, t: number): number {
  const span = lane.len - PLATFORM.size;
  const leg = span * PLATFORM.stepsPerTile;
  const D = PLATFORM.dwell;
  const p = (t + lane.offset) % (2 * (leg + D));
  if (p < D) return 0;
  if (p < D + leg) return (p - D) / PLATFORM.stepsPerTile;
  if (p < 2 * D + leg) return span;
  return span - (p - 2 * D - leg) / PLATFORM.stepsPerTile;
}

/** Where a turning bridge is in its turn: 0 east-west, 1 turning to north-south, 2 north-south, 3 turning back; with how far through it (0–1). */
export function bridgePhase(t: number, offset: number): { phase: 0 | 1 | 2 | 3; through: number } {
  const { hold, turn } = BRIDGE;
  const p = (t + offset) % (2 * (hold + turn));
  if (p < hold) return { phase: 0, through: p / hold };
  if (p < hold + turn) return { phase: 1, through: (p - hold) / turn };
  if (p < 2 * hold + turn) return { phase: 2, through: (p - hold - turn) / hold };
  return { phase: 3, through: (p - 2 * hold - turn) / turn };
}

/** Is this part of a turning bridge there at step `t`? Role 0 the middle (always), 1 an east-west arm, 2 a north-south arm. */
export function bridgeSolid(t: number, role: number, offset: number): boolean {
  if (role === 0) return true;
  const { phase } = bridgePhase(t, offset);
  return role === 1 ? phase === 0 : phase === 2;
}

/**
 * A sweeper bar's direction (cos, sin) at step `t`, from a table of 64 fixed numbers rather than Math.cos and Math.sin (those
 * can differ slightly between browsers). The bar turns from +x towards +y.
 */
export function sweeperAngle(t: number, offset: number): readonly [number, number] {
  return TURN[Math.floor((((t + offset) % SWEEPER.period) * 64) / SWEEPER.period)];
}
const TURN: ReadonlyArray<readonly [number, number]> = [
  [1, 0], [0.995184726672197, 0.098017140329561], [0.98078528040323, 0.195090322016128], [0.956940335732209, 0.290284677254462], [0.923879532511287, 0.38268343236509], [0.881921264348355, 0.471396736825998], [0.831469612302545, 0.555570233019602], [0.773010453362737, 0.634393284163645], [0.707106781186548, 0.707106781186547], [0.634393284163645, 0.773010453362737], [0.555570233019602, 0.831469612302545], [0.471396736825998, 0.881921264348355], [0.38268343236509, 0.923879532511287], [0.290284677254462, 0.956940335732209], [0.195090322016128, 0.98078528040323], [0.098017140329561, 0.995184726672197], [0, 1], [-0.098017140329561, 0.995184726672197], [-0.195090322016128, 0.98078528040323], [-0.290284677254462, 0.956940335732209], [-0.38268343236509, 0.923879532511287], [-0.471396736825998, 0.881921264348355], [-0.555570233019602, 0.831469612302545], [-0.634393284163645, 0.773010453362737], [-0.707106781186547, 0.707106781186548], [-0.773010453362737, 0.634393284163645], [-0.831469612302545, 0.555570233019602], [-0.881921264348355, 0.471396736825998], [-0.923879532511287, 0.38268343236509], [-0.956940335732209, 0.290284677254462], [-0.98078528040323, 0.195090322016129], [-0.995184726672197, 0.098017140329561], [-1, 0], [-0.995184726672197, -0.098017140329561], [-0.98078528040323, -0.195090322016128], [-0.956940335732209, -0.290284677254462], [-0.923879532511287, -0.38268343236509], [-0.881921264348355, -0.471396736825998], [-0.831469612302545, -0.555570233019602], [-0.773010453362737, -0.634393284163645], [-0.707106781186548, -0.707106781186547], [-0.634393284163646, -0.773010453362737], [-0.555570233019602, -0.831469612302545], [-0.471396736825998, -0.881921264348355], [-0.38268343236509, -0.923879532511287], [-0.290284677254462, -0.956940335732209], [-0.195090322016129, -0.98078528040323], [-0.09801714032956, -0.995184726672197], [0, -1], [0.09801714032956, -0.995184726672197], [0.195090322016128, -0.98078528040323], [0.290284677254462, -0.956940335732209], [0.38268343236509, -0.923879532511287], [0.471396736825998, -0.881921264348355], [0.555570233019602, -0.831469612302545], [0.634393284163646, -0.773010453362737], [0.707106781186547, -0.707106781186548], [0.773010453362737, -0.634393284163646], [0.831469612302545, -0.555570233019602], [0.881921264348355, -0.471396736825998], [0.923879532511287, -0.38268343236509], [0.956940335732209, -0.290284677254462], [0.98078528040323, -0.195090322016129], [0.995184726672197, -0.098017140329561],
];

/** Hazards in the same column share a timer, so a row of them moves together. */
export const trapdoorSolid = (t: number, tx: number) => (t + tx * 53) % TIMED.trapdoor.period < TIMED.trapdoor.solid;
export const gateOpen = (t: number, tx: number) => (t + tx * 53) % TIMED.gate.period < TIMED.gate.open;
/** 0 = quiet, 1 = steaming (a warning), 2 = throwing the marble up. */
export function geyserPhase(t: number, tx: number, ty: number): 0 | 1 | 2 {
  const p = (t + tx * 37 + ty * 91) % TIMED.geyser.period;
  return p < TIMED.geyser.warn ? 1 : p < TIMED.geyser.warn + TIMED.geyser.active ? 2 : 0;
}
/** True while a gust of wind is blowing (and, with `warn`, for the steps just before). */
export function windBlowing(w: World, t: number, warn = false): boolean {
  const wind = w.course.def.wind;
  if (!wind) return false;
  const p = t % wind.period;
  return warn ? p >= wind.period - wind.warn || p < wind.on : p < wind.on;
}

/** The floor's height (in tiles) at a point, or null for a gap or a wall. */
function floorAt(w: World, x: number, y: number): number | null {
  const tx = Math.floor(x);
  const ty = Math.floor(y);
  const t = tileAt(w, tx, ty);
  if (t.ch === '.' || t.ch === '=') return null;
  if (t.ch === 'l' || t.ch === 'd') {
    const lane = w.course.lanes[w.course.laneAt[ty * w.course.width + tx]];
    const at = lane.from + platformAt(lane, w.t);
    const u = lane.axis === 'x' ? x : y;
    return u >= at && u < at + PLATFORM.size ? t.level * LEVEL : null;
  }
  if (!t.slope) return t.level * LEVEL;
  const u = x - tx;
  const v = y - ty;
  const down = t.slope === 'E' ? u : t.slope === 'W' ? 1 - u : t.slope === 'S' ? v : 1 - v;
  return (t.level - down) * LEVEL;
}

const isWall = (w: World, x: number, y: number) => tileAt(w, Math.floor(x), Math.floor(y)).ch === '=';

/** True if the marble can't be there: a wall, or floor too far above it to step up onto. */
function blockedAt(w: World, s: RunState, x: number, y: number, axis: 'x' | 'y', sign: number): boolean {
  const R = BALL_RADIUS;
  const side = R * 0.7;
  for (let k = -1; k <= 1; k++) {
    const px = axis === 'x' ? x + sign * R : x + k * side;
    const py = axis === 'y' ? y + sign * R : y + k * side;
    if (isWall(w, px, py)) return true;
    const f = floorAt(w, px, py);
    if (f !== null && f > s.z + (s.grounded ? STEP_UP : 0.02)) return true;
  }
  return false;
}

export function newRun(w: World): RunState {
  const { x, y } = w.course.start;
  return {
    x, y, z: floorAt(w, x, y) ?? 0, vx: 0, vy: 0, vz: 0, grounded: true,
    steps: 0, held: 0, penalty: 0, refundable: 0, bonus: 0, falls: 0,
    respawnX: x, respawnY: y, safeSpots: [], checkpoints: [], outcome: 'running', finishSteps: 0, padCooldown: 0,
    gateChoices: w.course.gates.map(() => -1), pitStops: [], pitsPaid: [], gemsTaken: [], crumbles: [], boost: 0,
  };
}

/** Time on the clock, in steps: count-up is the time so far; count-down is what is left. */
export function clockSteps(w: World, s: RunState): number {
  const used = s.steps + s.penalty;
  return w.mode === 'up' ? used : w.course.def.hardSeconds * 60 + s.bonus - used;
}

function fall(w: World, s: RunState): void {
  s.falls++;
  s.penalty += FALL_PENALTY_STEPS;
  s.refundable = FALL_PENALTY_STEPS;
  // Back onto the track: the newest safe tile reached at least SAFE_SPOT_AGE ago (so not right on the edge just gone over).
  const spots = s.safeSpots;
  let spot = -1;
  for (let i = spots.length - 2; i >= 0; i -= 2) {
    if (spots[i + 1] <= s.steps - SAFE_SPOT_AGE) {
      spot = spots[i];
      break;
    }
  }
  const W = w.course.width;
  s.x = spot >= 0 ? (spot % W) + 0.5 : s.respawnX;
  s.y = spot >= 0 ? Math.floor(spot / W) + 0.5 : s.respawnY;
  s.z = floorAt(w, s.x, s.y) ?? 0;
  // Start the list again from here, old enough to be used straight away if the marble falls again at once.
  const id = Math.floor(s.y) * W + Math.floor(s.x);
  s.safeSpots = [id, s.steps - SAFE_SPOT_AGE];
  s.vx = s.vy = s.vz = 0;
  s.boost = 0;
  s.grounded = true;
}

function checkClock(w: World, s: RunState): void {
  if (s.outcome !== 'running') return;
  const left = clockSteps(w, s);
  if (w.mode === 'down' ? left <= 0 : left >= MAX_RUN_STEPS) s.outcome = 'timeout';
}

/** Plays one 1/60-second step with one input. Changes `s`. Does nothing once the run is over. */
export function stepRun(w: World, s: RunState, input: number): void {
  if (s.outcome !== 'running') return;
  if (input === HOLD) {
    s.held++;
    return;
  }
  if (input === BONUS) {
    // A right answer at the stop the marble reached last: its value comes off the clock, once per stop.
    const stop = s.pitStops[s.pitStops.length - 1];
    if (stop !== undefined && !s.pitsPaid.includes(stop)) {
      s.pitsPaid.push(stop);
      s.penalty -= w.course.pitValue[stop];
    }
    return;
  }
  if (input === REFUND) {
    s.penalty -= s.refundable;
    s.refundable = 0;
    return;
  }
  const c = w.course;
  s.steps++;
  w.t = s.steps;
  // Crumbling tiles that have come back are forgotten (they can crumble again).
  for (let i = s.crumbles.length - 2; i >= 0; i -= 2) {
    if (w.t >= s.crumbles[i + 1] + CRUMBLE.warn + CRUMBLE.gone) s.crumbles.splice(i, 2);
  }
  w.crumbles = s.crumbles;
  const dir = DIRS[input] ?? DIRS[0];
  const here = tileAt(w, Math.floor(s.x), Math.floor(s.y));
  let max: number = SURFACES.normal.max;
  // A moving platform carries the marble riding it.
  if (s.grounded && (here.ch === 'l' || here.ch === 'd')) {
    const lane = c.lanes[c.laneAt[Math.floor(s.y) * c.width + Math.floor(s.x)]];
    const moved = platformAt(lane, w.t) - platformAt(lane, w.t - 1);
    if (lane.axis === 'x') s.x += moved;
    else s.y += moved;
  }

  if (s.grounded) {
    const surf = SURFACES[here.surface];
    max = surf.max;
    let ax = dir[0] * STEER * surf.steer;
    let ay = dir[1] * STEER * surf.steer;
    if (here.slope) {
      const g = SLOPE_GRAVITY * LEVEL;
      if (here.slope === 'E') ax += g;
      else if (here.slope === 'W') ax -= g;
      else if (here.slope === 'S') ay += g;
      else ay -= g;
    }
    const belt = CONVEYORS[here.ch];
    if (belt) {
      ax += belt[0] * CONVEYOR_PUSH;
      ay += belt[1] * CONVEYOR_PUSH;
    }
    s.vx = (s.vx + ax * DT) * (1 - surf.drag);
    s.vy = (s.vy + ay * DT) * (1 - surf.drag);
    const launch = BOOSTS[here.ch];
    if (launch) {
      const along = s.vx * launch[0] + s.vy * launch[1];
      if (along < BOOST.speed) {
        s.vx += launch[0] * (BOOST.speed - along);
        s.vy += launch[1] * (BOOST.speed - along);
      }
      s.boost = BOOST.steps;
    }
  } else {
    s.vx += dir[0] * STEER * AIR_STEER * DT;
    s.vy += dir[1] * STEER * AIR_STEER * DT;
    s.vz -= AIR_GRAVITY * DT;
  }
  const wind = c.def.wind;
  if (wind && s.steps % wind.period < wind.on) {
    s.vx += wind.dx * wind.force * DT;
    s.vy += wind.dy * wind.force * DT;
  }
  if (s.boost > 0) {
    s.boost--;
    max = BOOST.speed;
  }
  const v2 = s.vx * s.vx + s.vy * s.vy;
  if (v2 > max * max) {
    const k = max / Math.sqrt(v2);
    s.vx *= k;
    s.vy *= k;
  }

  // Move along x, then y, bouncing off anything in the way.
  const nx = s.x + s.vx * DT;
  if (s.vx !== 0 && blockedAt(w, s, nx, s.y, 'x', s.vx > 0 ? 1 : -1)) s.vx = -s.vx * BOUNCE;
  else s.x = nx;
  const ny = s.y + s.vy * DT;
  if (s.vy !== 0 && blockedAt(w, s, s.x, ny, 'y', s.vy > 0 ? 1 : -1)) s.vy = -s.vy * BOUNCE;
  else s.y = ny;

  // Up and down.
  const floor = floorAt(w, s.x, s.y);
  let gone = false;
  if (s.grounded) {
    if (floor === null || floor < s.z - STEP_DOWN) {
      s.grounded = false;
      s.vz = 0;
    } else s.z = floor;
  }
  if (!s.grounded) {
    s.z += s.vz * DT;
    if (floor !== null && s.z <= floor) {
      if (-s.vz > OUCH_SPEED) gone = true;
      else {
        s.z = floor;
        s.vz = 0;
        s.grounded = true;
      }
    }
    if (s.z < c.floorMin - KILL_BELOW) gone = true;
  }
  if (gone) {
    fall(w, s);
    checkClock(w, s);
    return;
  }

  // What the marble is touching.
  if (s.padCooldown > 0) s.padCooldown--;
  const tx = Math.floor(s.x);
  const ty = Math.floor(s.y);
  const on = tileAt(w, tx, ty);
  // Remember safe tiles rolled onto, for falls.
  if (s.grounded && !on.slope && on.surface !== 'ice' && !UNSAFE_TILES.includes(on.ch)) {
    const id = ty * c.width + tx;
    const spots = s.safeSpots;
    if (spots[spots.length - 2] !== id) {
      spots.push(id, s.steps);
      if (spots.length > SAFE_SPOTS_KEPT * 2) spots.splice(0, 2);
    }
  }
  if (on.ch === 'x' && s.grounded) {
    const id = ty * c.width + tx;
    let known = false;
    for (let i = 0; i < s.crumbles.length; i += 2) if (s.crumbles[i] === id) known = true;
    if (!known) s.crumbles.push(id, s.steps);
  }
  if (s.grounded) for (const sw of c.sweepers) sweep(w, s, sw.x, sw.y, sw.level, sw.offset);
  const tunnel = c.tunnelAt[ty * c.width + tx];
  if (tunnel) {
    const gate = (tunnel - 1) >> 3;
    if (s.gateChoices[gate] < 0) s.gateChoices[gate] = (tunnel - 1) & 7;
  }
  // Number gems: rolling through a right one takes a second off, up to five a run. Wrong gems do nothing, so they are not looked at.
  if (w.rightGems.length) {
    for (const id of w.rightGems) {
      if (s.gemsTaken.includes(id)) continue;
      const gem = c.gemList[id];
      const gx = s.x - gem.x;
      const gy = s.y - gem.y;
      if (gx * gx + gy * gy >= GEM_PICKUP_RADIUS * GEM_PICKUP_RADIUS) continue;
      s.gemsTaken.push(id);
      if (s.gemsTaken.length <= MAX_GEM_BONUSES) s.penalty -= GEM_BONUS_STEPS;
    }
  }
  if (on.ch === 'b' || on.ch === 'y') {
    const cx = tx + 0.5;
    const cy = ty + 0.5;
    const dx = s.x - cx;
    const dy = s.y - cy;
    const d2 = dx * dx + dy * dy;
    if (d2 < BUMPER_RADIUS * BUMPER_RADIUS) {
      const d = Math.sqrt(d2);
      const nxv = d < 1e-6 ? 0 : dx / d;
      const nyv = d < 1e-6 ? -1 : dy / d;
      s.x = cx + nxv * BUMPER_RADIUS;
      s.y = cy + nyv * BUMPER_RADIUS;
      s.vx = nxv * BUMPER_SPEED;
      s.vy = nyv * BUMPER_SPEED;
    }
  } else if (on.ch === 'g' && s.grounded && s.padCooldown === 0 && geyserPhase(s.steps, tx, ty) === 2) {
    s.grounded = false;
    s.vz = JUMP_SPEED * TIMED.geyser.boost;
    s.padCooldown = 30;
  } else if (on.ch === 'j' && s.grounded && s.padCooldown === 0) {
    s.grounded = false;
    s.vz = JUMP_SPEED;
    s.padCooldown = 30;
  } else if (on.ch === 'c') {
    const id = ty * c.width + tx;
    if (!s.checkpoints.includes(id)) {
      s.checkpoints.push(id);
      if (!s.pitStops.includes(c.pitAt[id])) s.pitStops.push(c.pitAt[id]);
      s.respawnX = tx + 0.5;
      s.respawnY = ty + 0.5;
      if (w.mode === 'down') s.bonus += CHECKPOINT_BONUS_STEPS;
    }
  } else if (on.ch === 'k' || on.ch === 'h') {
    const stop = c.pitAt[ty * c.width + tx];
    if (!s.pitStops.includes(stop)) s.pitStops.push(stop);
  } else if (on.ch === 'f') {
    s.outcome = 'finished';
    s.finishSteps = s.steps + s.penalty;
    return;
  }
  checkClock(w, s);
}

/** A sweeper's bar shoves a marble it touches out to the side (forwards, if the bar is coming towards it). */
function sweep(w: World, s: RunState, cx: number, cy: number, level: number, offset: number): void {
  const L = SWEEPER.length;
  const reach = L + BALL_RADIUS + SWEEPER.thick;
  const dx = s.x - cx;
  const dy = s.y - cy;
  if (dx > reach || dx < -reach || dy > reach || dy < -reach || s.z > level * LEVEL + 0.4) return;
  const [cs, sn] = sweeperAngle(w.t, offset);
  const a = dx * cs + dy * sn;
  const d = -dx * sn + dy * cs;
  const near = BALL_RADIUS + SWEEPER.thick;
  if (a > L + 0.05 || a < -L - 0.05 || d >= near || d <= -near) return;
  const side = d >= 0 ? 1 : -1;
  const nx = -sn * side;
  const ny = cs * side;
  const oldX = s.x;
  const oldY = s.y;
  s.x += nx * (near - d * side);
  s.y += ny * (near - d * side);
  if (isWall(w, s.x, s.y)) {
    s.x = oldX;
    s.y = oldY;
  }
  const into = s.vx * nx + s.vy * ny;
  // The bar's side moving towards +d is the half with a > 0 (it turns from +x towards +y).
  const front = (a >= 0 ? 1 : -1) === side;
  const want = front ? SWEEPER.push : 0;
  if (into < want) {
    s.vx += nx * (want - into);
    s.vy += ny * (want - into);
  }
}

export interface ReplayResult {
  outcome: RunOutcome | 'unfinished';
  /** Clock steps at the finish (0 unless finished). */
  finishSteps: number;
  falls: number;
  checkpoints: number;
  held: number;
  steps: number;
  state: RunState;
}

/** Plays a recorded run from the start. Returns null if the inputs aren't well made. */
export function replay(course: Course, runs: InputRuns, options: RunOptions = {}): ReplayResult | null {
  const w = makeWorld(course, options);
  const s = newRun(w);
  let total = 0;
  for (const [code, n] of runs) {
    if (!Number.isInteger(code) || code < 0 || code > MAX_CODE || !Number.isInteger(n) || n < 1) return null;
    total += n;
    if (total > MAX_INPUT_STEPS) return null;
  }
  for (const [code, n] of runs) {
    for (let i = 0; i < n && s.outcome === 'running'; i++) stepRun(w, s, code);
    if (s.outcome !== 'running') break;
  }
  return {
    outcome: s.outcome === 'running' ? 'unfinished' : s.outcome,
    finishSteps: s.outcome === 'finished' ? s.finishSteps : 0,
    falls: s.falls,
    checkpoints: s.checkpoints.length,
    held: s.held,
    steps: s.steps,
    state: s,
  };
}

/** Every number in the state as text, so two runs can be compared exactly (and between browsers). */
export function stateKey(s: RunState): string {
  return [s.x, s.y, s.z, s.vx, s.vy, s.vz, s.grounded ? 1 : 0, s.steps, s.held, s.penalty, s.bonus, s.falls, s.checkpoints.join('.'), s.safeSpots.join('.'), s.gateChoices.join('.'), s.pitStops.join('.'), s.pitsPaid.join('.'), s.gemsTaken.join('.'), s.outcome, s.finishSteps, s.crumbles.join('.'), s.boost].join('|');
}

/** Medal for a finish time in clock steps, or null. */
export function medalFor(course: Course, finishSteps: number, maths = false): 'gold' | 'silver' | 'bronze' | null {
  const sec = finishSteps / 60;
  const m = course.def.medals;
  // With maths the pit stops and gems can take seconds off, so gold is a little faster.
  return sec <= (maths ? (m.goldMaths ?? m.gold) : m.gold) ? 'gold' : sec <= m.silver ? 'silver' : sec <= m.bronze ? 'bronze' : null;
}

/** The floor's height (in tiles) under a point, or null over a gap or a wall. For drawing. */
export function floorHeightAt(w: World, x: number, y: number): number | null {
  return floorAt(w, x, y);
}

/** What a tile is, for drawing. Shut doors are walls. */
export function drawTileAt(w: World, tx: number, ty: number): Tile {
  return tileAt(w, tx, ty);
}
