/**
 * Toon Flap's physics (docs/TOON-FLAP-PLAN.md, section 1). One step is 1/60 s. The only input is "flap this step", so a run
 * is just the list of step numbers with a flap: the browser plays it live and the server replays the same list to check it.
 *
 * The clock is the flying steps. While the bird hovers (before the first tap, after a bump, on a perch) no time passes,
 * and the next flap lifts it off. A bump adds `BUMP_PENALTY_STEPS` to the time and the bird hovers again just in front of
 * the wall it hit, so a bump costs about 3 seconds and never ends the run.
 */
import { ANSWER_RESPAWN_ROOM, BIRD_HALF, PICKUP_REACH, SPRING_BOUNCE, BUMP_PENALTY_STEPS, CHECK_BONUS_STEPS, DT, MAX_RUN_STEPS, POTIONS_PER_RUN, RESPAWN_BACK, RESPAWN_LOW, SKY, START_X, START_Y, STEPS_PER_SECOND, TAILWIND_STEPS, UNDERWATER, WALL_WIDTH, WINGS } from './config';
import type { Course, Gap, Wall, Zone } from './levels';

export type Mode = 'hover' | 'fly' | 'done';
export type Hover = 'start' | 'bump' | 'perch';

export interface RunState {
  /** Flying steps so far (the clock, before bumps and bonuses). */
  t: number;
  x: number;
  y: number;
  vy: number;
  mode: Mode;
  /** Why the bird is hovering. */
  hover: Hover;
  bumps: number;
  /** The first wall the bird hasn't passed yet. */
  nextWall: number;
  /** Checks reached so far (the perch the bird is on, or last left, is `perches - 1`). */
  perches: number;
  /** The gap each answer wall was first flown into (by index), null if not yet. */
  picks: Array<number | null>;
  /** Presents grabbed (by index; levels with 'presents'). Missing on states saved before presents. */
  got: boolean[];
  /** World 2: spring bounces, portals used (by index) and keys grabbed (by index). Missing on other levels. */
  bounces?: number;
  ported?: boolean[];
  keys?: boolean[];
  outcome: 'running' | 'finished' | 'timeout';
}

export type StepEvent = 'wait' | 'bump' | 'perch' | 'pick' | 'present' | 'spring' | 'portal' | 'key' | 'finish' | null;

/** How close the bird's middle must come to a present's middle to grab it. */
export const PRESENT_REACH = 0.6;

export function newRun(course: Course): RunState {
  return {
    t: 0, x: START_X, y: START_Y, vy: 0, mode: 'hover', hover: 'start', bumps: 0, nextWall: 0, perches: 0, picks: course.signs.map(() => null), got: course.presents.map(() => false), outcome: 'running',
    ...(course.springs ? { bounces: 0 } : {}),
    ...(course.portals ? { ported: course.portals.map(() => false) } : {}),
    ...(course.keys ? { keys: course.keys.map(() => false) } : {}),
  };
}

/** 0 to 1 and back, smoothed at the ends, over `period` steps: a sliding wall's position. No sin, so it is exact everywhere. */
function wave(t: number, period: number, offset: number): number {
  const p = ((t + offset) % period) / period;
  const tri = p < 0.5 ? p * 2 : 2 - p * 2;
  return tri * tri * (3 - 2 * tri);
}

/** The wall's openings at step `t` (a sliding wall moves them all together). */
export function gapsAt(wall: Wall, t: number): Gap[] {
  if (wall.breathe) {
    const k = 1 - wall.breathe.amp * wave(t, wall.breathe.period, wall.breathe.offset);
    return wall.gaps.map((g) => ({ y: g.y, h: g.h * k }));
  }
  if (wall.spin) {
    // Two openings swing past each other; while they overlap they are one tall opening.
    const g = wall.gaps[0];
    const shift = wall.spin.amp * (2 * wave(t, wall.spin.period, wall.spin.offset) - 1);
    const a = g.y - Math.abs(shift);
    const b = g.y + Math.abs(shift);
    if (b - a <= g.h) return [{ y: g.y, h: b - a + g.h }];
    return [{ y: a, h: g.h }, { y: b, h: g.h }];
  }
  if (!wall.slide) return wall.gaps;
  const shift = wall.slide.amp * (2 * wave(t, wall.slide.period, wall.slide.offset) - 1);
  return wall.gaps.map((g) => ({ y: g.y + shift, h: g.h }));
}

/**
 * The wall's openings at step `t` for this run: a gate wall is wide open once its key is grabbed. Use this (not gapsAt)
 * wherever there is a run state.
 */
export function wallGaps(wall: Wall, t: number, s?: Pick<RunState, 'keys'>): Gap[] {
  if (wall.gate && s?.keys?.[wall.gate.key]) return [wall.gate.open];
  return gapsAt(wall, t);
}

/** Is a timed zone (gust, steam) on at step `t`? Untimed zones always are. */
export function zoneOn(zone: Zone, t: number): boolean {
  return !zone.timed || (t + zone.timed.offset) % zone.timed.period < zone.timed.on;
}

function inside(y: number, g: Gap): boolean {
  return y - BIRD_HALF >= g.y - g.h / 2 && y + BIRD_HALF <= g.y + g.h / 2;
}

/** Where a bumped bird comes back: in front of the wall it hit (or was heading for), in the middle of its nearest opening. */
function respawn(course: Course, s: RunState): void {
  const wall = course.walls[s.nextWall];
  if (wall) {
    const before = s.nextWall > 0 ? course.walls[s.nextWall - 1].x + WALL_WIDTH : START_X;
    if (wall.answer !== undefined) {
      // An answer wall: come back right after the wall before, in the middle of the sky, so there is room to reach
      // any answer, even the bottom one (James, 17 Nov 2026: from just in front, the bird couldn't drop far enough).
      s.x = before + ANSWER_RESPAWN_ROOM;
      s.y = SKY / 2 - RESPAWN_LOW;
    } else {
      s.x = wall.x - (wall.x - before) * RESPAWN_BACK;
      const gaps = wallGaps(wall, s.t, s);
      // A little below the middle of the opening, because the flap that sets off lifts the bird about a unit.
      s.y = gaps.reduce((best, g) => (Math.abs(g.y - SKY / 2) < Math.abs(best.y - SKY / 2) ? g : best), gaps[0]).y - RESPAWN_LOW;
    }
  } else {
    const last = course.walls[course.walls.length - 1];
    s.x = Math.max(last.x + WALL_WIDTH + 0.5, s.x - 1.5);
    s.y = SKY / 2;
  }
  s.vy = 0;
  s.mode = 'hover';
  s.hover = 'bump';
}

/**
 * One step. `flap` is true if the player flapped this step. While hovering, a step without a flap does nothing
 * (returns 'wait', no time passes).
 */
export function stepRun(course: Course, s: RunState, flap: boolean): StepEvent {
  if (s.mode === 'done') return null;
  if (s.mode === 'hover') {
    if (!flap) return 'wait';
    s.mode = 'fly';
  }
  const wings = WINGS[course.def.pace];
  const water = course.def.features.includes('underwater');
  let gravity = wings.gravity * (water ? UNDERWATER.gravity : 1);
  const maxFall = wings.maxFall * (water ? UNDERWATER.maxFall : 1);
  let push = 0;
  for (const z of course.zones) {
    if (s.x >= z.x0 && s.x <= z.x1 && zoneOn(z, s.t)) {
      push += z.push;
      gravity *= z.gravity;
    }
  }
  // In a flip zone (Pop Art City) gravity pulls up, and a flap pushes down.
  const up = gravity < 0 ? -1 : 1;
  const lift = wings.lift * (water ? UNDERWATER.lift : 1);
  if (flap) s.vy = lift * up;
  s.vy += (push - gravity) * DT;
  if (up > 0) {
    if (s.vy < -maxFall) s.vy = -maxFall;
    if (s.vy > wings.lift * 1.5) s.vy = wings.lift * 1.5;
  } else {
    if (s.vy > maxFall) s.vy = maxFall;
    if (s.vy < -wings.lift * 1.5) s.vy = -wings.lift * 1.5;
  }
  s.y += s.vy * DT;
  s.x += course.speed * DT;
  s.t++;
  let event: StepEvent = null;
  // A spring on the ground (Old Reel) bounces the bird back up instead of a bump.
  if (s.y - BIRD_HALF < 0 && course.springs?.some((sp) => s.x >= sp.x0 && s.x <= sp.x1)) {
    s.y = BIRD_HALF;
    s.vy = wings.lift * SPRING_BOUNCE;
    s.bounces = (s.bounces ?? 0) + 1;
    event = 'spring';
  }
  // A portal panel (Funny Pages) pops the bird out higher or lower, once.
  for (const p of course.portals ?? []) {
    if (s.ported?.[p.i] || Math.abs(p.x - s.x) > PICKUP_REACH || Math.abs(p.y - s.y) > PICKUP_REACH) continue;
    if (s.ported) s.ported[p.i] = true;
    s.y = p.toY;
    s.vy = 0;
    event = 'portal';
  }
  for (const k of course.keys ?? []) {
    if (s.keys?.[k.i] || Math.abs(k.x - s.x) > PICKUP_REACH || Math.abs(k.y - s.y) > PICKUP_REACH) continue;
    if (s.keys) s.keys[k.i] = true;
    event ??= 'key';
  }

  // Walls behind the bird are passed.
  while (s.nextWall < course.walls.length && course.walls[s.nextWall].x + WALL_WIDTH < s.x - BIRD_HALF) s.nextWall++;
  let bumped = s.y - BIRD_HALF < 0 || s.y + BIRD_HALF > SKY;
  for (let w = s.nextWall; !bumped && w < course.walls.length; w++) {
    const wall = course.walls[w];
    if (wall.x > s.x + BIRD_HALF) break;
    const gaps = wallGaps(wall, s.t, s);
    const at = gaps.findIndex((g) => inside(s.y, g));
    if (at < 0) bumped = true;
    else if (wall.answer !== undefined && s.picks[wall.answer] === null) {
      s.picks[wall.answer] = at;
      event = 'pick';
    }
  }
  if (bumped) {
    s.bumps++;
    respawn(course, s);
    return 'bump';
  }
  for (const gift of course.presents) {
    if (s.got[gift.i] || Math.abs(gift.x - s.x) > PRESENT_REACH || Math.abs(gift.y - s.y) > PRESENT_REACH) continue;
    s.got[gift.i] = true;
    event ??= 'present';
  }
  const perch = course.perches[s.perches];
  if (perch && s.x >= perch.x) {
    s.x = perch.x;
    s.y = perch.y;
    s.vy = 0;
    s.perches++;
    s.mode = 'hover';
    s.hover = 'perch';
    return 'perch';
  }
  if (s.x >= course.nestX) {
    s.mode = 'done';
    s.outcome = 'finished';
    return 'finish';
  }
  if (s.t >= (course.maxSteps ?? MAX_RUN_STEPS)) {
    s.mode = 'done';
    s.outcome = 'timeout';
    return 'finish';
  }
  return event;
}

export interface Replay {
  /** False if the flap list can't have come from playing (out of order, or a hover that the next flap doesn't match). */
  valid: boolean;
  state: RunState;
}

/** Plays a whole flap list from the start. The server does this to check a run before saving it. */
export function replayRun(course: Course, flaps: readonly number[]): Replay {
  const s = newRun(course);
  let k = 0;
  while (s.mode !== 'done') {
    const next = k < flaps.length ? flaps[k] : -1;
    if (next >= 0 && next < s.t) return { valid: false, state: s };
    const flap = next === s.t;
    if (s.mode === 'hover' && !flap) return { valid: next < 0, state: s };
    if (flap) k++;
    stepRun(course, s, flap);
  }
  return { valid: k === flaps.length, state: s };
}

export interface Score {
  /** The time, in steps: flying + bumps − bonuses (never below 0). */
  steps: number;
  seconds: number;
  flying: number;
  bumpSteps: number;
  checkBonus: number;
  tailwind: number;
  /** A revive potion cancelled one bump. */
  potion: boolean;
}

/**
 * The run's time. `checksRight` (marked by the server) and `gapsRight` (the replay's picks against the seed's right gaps,
 * maths.ts) take time off. A potion cancels one bump (at most `POTIONS_PER_RUN`).
 */
export function scoreRun(s: RunState, opts: { checksRight: number; gapsRight: number; potion?: boolean; tailwindSteps?: number }): Score {
  const cancelled = opts.potion ? Math.min(POTIONS_PER_RUN, s.bumps) : 0;
  const bumpSteps = (s.bumps - cancelled) * BUMP_PENALTY_STEPS;
  const checkBonus = Math.min(opts.checksRight, s.perches) * CHECK_BONUS_STEPS;
  const tailwind = Math.min(opts.gapsRight, s.picks.length) * (opts.tailwindSteps ?? TAILWIND_STEPS);
  const steps = Math.max(0, s.t + bumpSteps - checkBonus - tailwind);
  return { steps, seconds: steps / STEPS_PER_SECOND, flying: s.t, bumpSteps, checkBonus, tailwind, potion: cancelled > 0 };
}

export type Medal = 'gold' | 'silver' | 'bronze';

/** Any finish is bronze. Gold needs normal wings; with Gentle wings the best is silver. */
export function medalFor(course: Course, seconds: number, maths: boolean, gentle = false): Medal {
  const gold = maths ? course.medals.gold : course.medals.goldPlain;
  const silver = maths ? course.medals.silver : course.medals.silverPlain;
  if (!gentle && seconds <= gold) return 'gold';
  if (seconds <= silver) return 'silver';
  return 'bronze';
}

/** Flaps as text for sending: each step number as the gap from the one before, in base 36, comma separated. */
export function encodeFlaps(flaps: readonly number[]): string {
  let last = 0;
  return flaps.map((f) => {
    const d = f - last;
    last = f;
    return d.toString(36);
  }).join(',');
}

export function decodeFlaps(text: string): number[] | null {
  if (text === '') return [];
  if (text.length > 40000 || !/^[0-9a-z]+(,[0-9a-z]+)*$/.test(text)) return null;
  let at = 0;
  const out: number[] = [];
  for (const part of text.split(',')) {
    at += parseInt(part, 36);
    out.push(at);
  }
  return out;
}

/** A short text of the whole state, for the determinism check. */
export const stateKey = (s: RunState): string => `${s.t}|${s.x.toFixed(6)}|${s.y.toFixed(6)}|${s.vy.toFixed(6)}|${s.mode}|${s.bumps}|${s.perches}|${s.picks.join('.')}|${presentsGot(s)}|${s.bounces ?? ''}|${(s.ported ?? []).map(Number).join('')}|${(s.keys ?? []).map(Number).join('')}`;

/** How many presents a run grabbed. */
export const presentsGot = (s: RunState): number => (s.got ?? []).filter(Boolean).length;
