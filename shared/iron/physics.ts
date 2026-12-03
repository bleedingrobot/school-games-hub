/**
 * Iron Thunder's car engine (docs/IRON-PLAN.md, section 2): `step(world, inputs)` moves every car one 30th of a second.
 * Same track, same seed and same inputs = the same race on every device and on the server. Pure + − × ÷ and sqrt, with
 * our own sine and cosine (config.ts), so no browser rounds differently.
 *
 * Game feel credit: the driving numbers and ideas (class factors, speed-dependent turn radius, powerslide boost levels,
 * launch boost, slipstream box, nitro, rescue time, suspension stiffness) come from reading SuperTuxKart
 * (https://github.com/supertuxkart/stk-code, GPL v3), data/kart_characteristics.xml and data/stk_config.xml, 1 Dec 2026.
 * This is new code written for Iron Thunder: no SuperTuxKart code, names, tracks, art or sounds are copied.
 */
import {
  AIR_STEPS, BOOST_FADE_STEPS, BRAKE_DECEL, BUMP_EVENT, BUMP_MAX, CAR_HALF_LENGTH, CAR_RADIUS, CLASSES, COAST_DECEL,
  COUNTDOWN_STEPS, DT, ENGINE_ACCEL, FALL_DEPTH, FALSE_START_WINDOW, GRAVITY, HEAVY_GRIP_LOSS, LAUNCH_BIG, LAUNCH_BIG_STEPS,
  LAUNCH_SMALL, LAUNCH_SMALL_STEPS, LAUNCH_STEPS, NITRO_ADD, NITRO_BIG, NITRO_BURN, NITRO_ENGINE, NITRO_LINGER_STEPS,
  NITRO_MAX, NITRO_SMALL, OFF_TRACK_MARGIN, PAD_ADD, PAD_STEPS, PICKUP_RADIUS, PICKUP_RESPAWN_STEPS, REVERSE_SPEED,
  ROLL_MAX, ROLL_PER_G, ROUGH_FACTOR, SCRAPE_SLOW, SLIDE_BOOSTS, SLIDE_LEVEL_1, SLIDE_LEVEL_2, SLIDE_MIN_SPEED,
  SLIDE_TURN_MAX, SLIDE_TURN_MIN, SLIDE_TURN_RATE, SLIP_ADD, SLIP_CHARGE_STEPS, SLIP_FADE_STEPS, SLIP_LENGTH,
  SLIP_MIN_CHARGE, SLIP_MIN_SPEED, SLIP_WIDTH, SPRING, SPRING_DAMP, STALL_STEPS, TOP_SPEED, TOW_STEPS, TURBO_ADD, TURN_RADIUS, HOOK_ADD,
  ELIMINATIONS, GUIDE_SLIDE_STEPS, SKIP_SLOW, WET_GRIP, carById, cos, sin, steps, type CarClass,
} from './config';
import type { Input } from './inputs';
import { stepArena, type ArenaState, type Claim } from './arena';
import { stepSalvage, type SalvageState } from './salvage';
import { stepHazards } from './hazards';
import { stepItems, type Arm, type Shot } from './items';
import { placings } from './places';
import { VERGE, headingOf, locate, spotAt, type Track } from './track';

export { spinOut } from './items';
export { progressOf } from './places';

export interface Car {
  carId: string;
  cls: CarClass;
  x: number;
  z: number;
  y: number;
  vy: number;
  heading: number;
  /** Along the heading, m/s (negative = reversing). */
  speed: number;
  /** A bump's sideways shove, m/s, fading fast. */
  px: number;
  pz: number;
  /** Track sample the car is on, where along the lap and how far right of the centre. */
  seg: number;
  s: number;
  d: number;
  grounded: boolean;
  airSteps: number;
  /** Laps done, checkpoints passed this lap (bits 1, 2, 4), the step this lap began, best lap in steps. */
  lap: number;
  cps: number;
  lapStart: number;
  bestLap: number;
  /** The step the car crossed the line for the last time, or −1. */
  finished: number;
  /** Powerslide: direction (−1, 0 = not sliding, 1) and how long. */
  slide: number;
  slideSteps: number;
  /** Boosts: extra m/s and steps left (each fades over its last second). */
  padAdd: number;
  padLeft: number;
  slideAdd: number;
  slideLeft: number;
  launchAdd: number;
  launchLeft: number;
  slipAdd: number;
  slipLeft: number;
  slipCharge: number;
  nitro: number;
  nitroLeft: number;
  /** The launch is settled (boost, stall or nothing); throttle was held in the false-start window. */
  launched: boolean;
  early: boolean;
  stall: number;
  /** Tow crane steps left; spun-out steps left; can't be hit for this long. */
  tow: number;
  spin: number;
  safe: number;
  /** The last sample the car was properly on the road (where the tow crane puts it back). */
  goodSeg: number;
  scrapeWait: number;
  /** Drawn only (but kept here so every device draws the same): body bounce and lean. */
  bounce: number;
  bounceV: number;
  roll: number;
  rollV: number;
  /** A computer car (it picks from a crate straight away; a person answers a question). */
  bot: boolean;
  /** Weapons (items.ts): what is held (−1 none) and how many, when it came; crates smashed; the step a question opened (−1 none). */
  item: number;
  itemCount: number;
  itemAt: number;
  crates: number;
  waiting: number;
  prevFire: boolean;
  /** Steps left of: oil armour, being slowed (to slowBy × the cap), turbo, tow hook, crusher, mud, squashed flat. */
  armour: number;
  slowBy: number;
  slowLeft: number;
  /** Steps left of oiled tyres from a skipped question (items.ts SKIP_SLOW). */
  oily: number;
  turboLeft: number;
  hookLeft: number;
  hookTarget: number;
  crush: number;
  mud: number;
  flat: number;
  /** Knocked out of an Eliminator (its `finished` is the step it went). */
  out: boolean;
}

export interface World {
  track: Track;
  step: number;
  laps: number;
  cars: Car[];
  /** Per nitro can: the step it comes back (0 = there now). */
  cans: number[];
  /** The race seed (weapon picks), per crate the step it comes back, everything fired, when a Scrambler ends. */
  seed: number;
  crates: number[];
  shots: Shot[];
  scramble: number;
  /** Per car, per crate question: when the weapon lands and how the answer went (people only). */
  arms: Arm[][];
  /** An arena game (Stage 7, arena.ts): its scores, lives and flags, and its own weapon odds. */
  arena?: ArenaState;
  /** Chief's guided first go: a short slide is enough for a boost, and the computer cars wait for you (bot.ts). */
  guide?: boolean;
  /** Rain (the Harbour Cup): less grip in the bends. */
  wet?: boolean;
  /** An Eliminator: which knock-out comes next (config.ts ELIMINATIONS). Missing = not an Eliminator. */
  elim?: number;
  /** A live race (Stage 6, live.ts): what this device (or the server's replay) decides, and what comes from outside. */
  live?: LiveWorld;
  /** Salvage Hunt (Stage 8c, salvage.ts): the gold bolts and the clock. */
  salvage?: SalvageState;
}

/**
 * A live race's rules in the engine (docs/IRON-PLAN.md, section 8). Each device decides only its own cars (`mine`), so
 * the server can replay one racer's car on its own and get the very same race:
 * - no mass-shared bumps or slipstream between cars (live.ts `softPush` nudges your car off others, and is recorded);
 * - every car has its own crates and nitro cans, so nobody's pick changes another car's race;
 * - a weapon hit on one of my cars from another car waits to the end of the step (`pending`) and is recorded; a hit on a
 *   car that isn't mine is left to that car's own device; no car is hit by its own weapons;
 * - weapons that need another car to work out where you go (the tow hook) or that change everyone's crates (the Scrambler)
 *   are a Turbo instead, and a crate's weapon can be given (`rolls`, the replay) instead of rolled.
 */
export interface LiveWorld {
  mine: boolean[];
  crates: number[][];
  cans: number[][];
  /** Hits on my cars this step, and whose weapon (−1: a hit the replay is given). */
  pending: { car: number; e: LiveEffect; by: number }[];
  /** An arena game: score claims for my cars, to send to the room (arena.ts). */
  claims?: Claim[];
  /** The replay: weapons as the racer's device rolled them ([car][crate]), and hits from outside by step. */
  rolls?: ({ item: number; count: number } | undefined)[][];
  inject?: (step: number) => readonly LiveEffect[] | undefined;
  /** The device: hears each hit on its cars and each weapon rolled, to record them. */
  onEffect?: (car: number, step: number, e: LiveEffect) => void;
  onRoll?: (car: number, crate: number, item: number, count: number) => void;
}

/** A hit from another car: [0 slow, by, steps, cause, flat 1/0, speed × after, only if not safe 1/0] or [1 blast, cause]. */
export type LiveEffect = readonly [0, number, number, number, 0 | 1, number, 0 | 1] | readonly [1, number];

export type EventKind =
  | 'go' | 'launch-big' | 'launch-small' | 'stall' | 'slide-blue' | 'slide-orange' | 'boost-blue' | 'boost-orange'
  | 'pad' | 'nitro' | 'can' | 'slip-ready' | 'slip-boost' | 'bump' | 'scrape' | 'crash' | 'jump' | 'land' | 'tow'
  | 'towed' | 'lap' | 'finish' | 'bolt' | 'time' | 'oily'
  | 'crate' | 'ask' | 'arm' | 'fire' | 'hit' | 'slowed' | 'armour' | 'armour-pop' | 'boom' | 'bounce' | 'scramble' | 'mud'
  | 'hook' | 'girder-warn' | 'girder' | 'out' | 'hazard'
  | 'score' | 'life' | 'flag-take' | 'flag-drop' | 'flag-score';

export interface RaceEvent {
  kind: EventKind;
  car: number;
  x: number;
  z: number;
  /** How hard (bumps, landings, crashes), the can or crate number, or the weapon. */
  power?: number;
  /** How many (a weapon from a crate). */
  n?: number;
}

const fade = (add: number, left: number, over: number) => (left <= 0 ? 0 : left >= over ? add : (add * left) / over);

/** Turn radius at a speed, from the SuperTuxKart-style curve. */
function radiusAt(speed: number): number {
  const v = speed < 0 ? -speed : speed;
  for (let k = 1; k < TURN_RADIUS.length; k++) {
    const [v1, r1] = TURN_RADIUS[k];
    if (v <= v1 || k === TURN_RADIUS.length - 1) {
      const [v0, r0] = TURN_RADIUS[k - 1];
      return r0 + ((r1 - r0) * (v - v0)) / (v1 - v0);
    }
  }
  return TURN_RADIUS[TURN_RADIUS.length - 1][1];
}

export function topSpeed(car: Car): number {
  return TOP_SPEED * CLASSES[car.cls].speed;
}

/** Extra speed from every boost right now. */
export function boostNow(c: Car): number {
  return (
    fade(c.padAdd, c.padLeft, BOOST_FADE_STEPS) +
    fade(c.slideAdd, c.slideLeft, BOOST_FADE_STEPS) +
    fade(c.launchAdd, c.launchLeft, BOOST_FADE_STEPS) +
    fade(c.slipAdd, c.slipLeft, SLIP_FADE_STEPS) +
    fade(NITRO_ADD, c.nitroLeft, NITRO_LINGER_STEPS) +
    fade(TURBO_ADD, c.turboLeft, BOOST_FADE_STEPS) +
    (c.hookLeft > 0 ? HOOK_ADD : 0)
  );
}

/** The flames out of the exhaust: 0 none, 1 blue (slide), 2 orange (big slide), 3 purple (nitro), 4 white (launch / pad). */
export function flameOf(c: Car): number {
  if (c.nitroLeft > 0 || c.turboLeft > 0) return 3;
  if (c.launchLeft > 0 || c.padLeft > 0 || c.hookLeft > 0) return 4;
  if (c.slideLeft > 0) return c.slideAdd > SLIDE_BOOSTS[0].add ? 2 : 1;
  return 0;
}

/** A car on the grid at track sample `i`, `d` right of centre, facing along the track. */
export function newCar(carId: string, T: Track, i: number, d: number): Car {
  const p = spotAt(T, i, d);
  const at = locate(T, p.x, p.z, i);
  return {
    carId, cls: carById(carId).cls, x: p.x, z: p.z, y: p.y, vy: 0, heading: headingOf(T, i), speed: 0, px: 0, pz: 0,
    seg: at.i, s: at.s, d: at.d, grounded: true, airSteps: 0, lap: 0, cps: 0, lapStart: COUNTDOWN_STEPS, bestLap: 0,
    finished: -1, slide: 0, slideSteps: 0, padAdd: 0, padLeft: 0, slideAdd: 0, slideLeft: 0, launchAdd: 0, launchLeft: 0,
    slipAdd: 0, slipLeft: 0, slipCharge: 0, nitro: 0, nitroLeft: 0, launched: false, early: false, stall: 0, tow: 0,
    spin: 0, safe: 0, goodSeg: at.i, scrapeWait: 0, bounce: 0, bounceV: 0, roll: 0, rollV: 0,
    bot: false, item: -1, itemCount: 0, itemAt: 0, crates: 0, waiting: -1, prevFire: false, armour: 0, slowBy: 1, slowLeft: 0, oily: 0,
    turboLeft: 0, hookLeft: 0, hookTarget: -1, crush: 0, mud: 0, flat: 0, out: false,
  };
}

function startTow(c: Car, ev: RaceEvent[], k: number, T?: Track) {
  // Fell into a jump's pit: the crane puts you down on the far side (put back before the ramp at a standstill, a car
  // could never clear it, and fall in again and again).
  if (T && T.pit[c.seg]) {
    let i = c.seg;
    for (let n = 0; n < T.n && T.pit[i]; n++) i = (i + 1) % T.n;
    c.goodSeg = (i + 2) % T.n;
  }
  c.tow = TOW_STEPS;
  c.speed = 0;
  c.slide = 0;
  c.slideSteps = 0;
  c.px = 0;
  c.pz = 0;
  ev.push({ kind: 'tow', car: k, x: c.x, z: c.z });
}

/** Moves one car one step (not bumps or slipstream between cars: `step` does those after). */
function driveCar(w: World, k: number, input: Input, ev: RaceEvent[]): void {
  const c = w.cars[k];
  const T = w.track;
  const st = CLASSES[c.cls];
  const now = w.step;
  if (c.out) return;

  // ---- Countdown and launch ----
  if (now < COUNTDOWN_STEPS) {
    if (input.throttle > 0 && now >= COUNTDOWN_STEPS - FALSE_START_WINDOW) c.early = true;
    else if (input.throttle <= 0 && now >= COUNTDOWN_STEPS - FALSE_START_WINDOW) c.early = false;
    return;
  }
  if (!c.launched) {
    const since = now - COUNTDOWN_STEPS;
    if (c.early) {
      c.launched = true;
      c.stall = STALL_STEPS;
      ev.push({ kind: 'stall', car: k, x: c.x, z: c.z });
    } else if (input.throttle > 0 && since < LAUNCH_SMALL_STEPS) {
      c.launched = true;
      const big = since < LAUNCH_BIG_STEPS;
      const add = (big ? LAUNCH_BIG : LAUNCH_SMALL) * st.start;
      c.launchAdd = add;
      c.launchLeft = LAUNCH_STEPS + BOOST_FADE_STEPS;
      c.speed += add;
      ev.push({ kind: big ? 'launch-big' : 'launch-small', car: k, x: c.x, z: c.z, power: add });
    } else if (since >= LAUNCH_SMALL_STEPS) c.launched = true;
  }

  // ---- Timers ----
  if (c.padLeft > 0) c.padLeft--;
  if (c.slideLeft > 0) c.slideLeft--;
  if (c.launchLeft > 0) c.launchLeft--;
  if (c.slipLeft > 0) c.slipLeft--;
  if (c.safe > 0) c.safe--;
  if (c.scrapeWait > 0) c.scrapeWait--;

  // ---- Tow crane: lifted out, then put back on the road ----
  if (c.tow > 0) {
    c.tow--;
    if (c.tow === 0) {
      const p = spotAt(T, c.goodSeg, 0);
      c.x = p.x;
      c.z = p.z;
      c.y = p.y;
      c.vy = 0;
      c.heading = headingOf(T, c.goodSeg);
      c.grounded = true;
      c.airSteps = 0;
      const at = locate(T, c.x, c.z, c.goodSeg);
      c.seg = at.i;
      c.s = at.s;
      c.d = at.d;
      c.safe = Math.max(c.safe, 30);
      ev.push({ kind: 'towed', car: k, x: c.x, z: c.z });
    }
    return;
  }

  const done = c.finished >= 0;
  const spun = c.spin > 0;
  if (spun) c.spin--;
  if (c.stall > 0) c.stall--;
  const steer = done || spun ? 0 : input.steer;
  const throttle = done ? 0 : spun || c.stall > 0 ? 0 : input.throttle;

  // ---- Nitro ----
  const burning = !done && !spun && c.oily === 0 && input.nitro && c.nitro > 0;
  if (burning) {
    c.nitro = Math.max(0, c.nitro - NITRO_BURN * DT);
    if (c.nitroLeft < NITRO_LINGER_STEPS) ev.push({ kind: 'nitro', car: k, x: c.x, z: c.z });
    c.nitroLeft = NITRO_LINGER_STEPS;
  } else if (c.nitroLeft > 0) c.nitroLeft--;

  // ---- Speed ----
  const rough = c.grounded && (c.d > T.w[c.seg] || -c.d > T.w[c.seg]) ? ROUGH_FACTOR : 1;
  const slowed = c.slowLeft > 0;
  const cap = (topSpeed(c) * rough + boostNow(c)) * (slowed ? c.slowBy : 1) * (c.oily > 0 ? SKIP_SLOW : 1);
  if (c.grounded) {
    if (throttle > 0) {
      if (c.speed < 0) c.speed += BRAKE_DECEL * DT;
      else if (c.speed < cap) c.speed += ENGINE_ACCEL * st.engine * (burning ? NITRO_ENGINE : 1) * rough * (1 - (c.speed / cap) * 0.85) * DT;
    } else if (throttle < 0) {
      if (c.speed > 0) c.speed = Math.max(0, c.speed - BRAKE_DECEL * DT);
      else if (c.speed > -REVERSE_SPEED) c.speed -= ENGINE_ACCEL * 0.5 * DT;
    } else if (c.speed > 0) c.speed = Math.max(0, c.speed - COAST_DECEL * DT);
    else if (c.speed < 0) c.speed = Math.min(0, c.speed + COAST_DECEL * DT);
    // Above the cap (a boost fading, or onto the rough): ease back down.
    if (c.speed > cap) c.speed -= (c.speed - cap) * (slowed ? 8 : 2.5) * DT + 0.02;
    if (spun) c.speed *= 0.93;
  }

  // ---- Powerslide (Chief's guided go: a short slide is enough for blue) ----
  const blueAt = w.guide ? GUIDE_SLIDE_STEPS : SLIDE_LEVEL_1;
  if (c.slide === 0) {
    if (!done && !spun && input.slide && steer !== 0 && c.grounded && c.speed >= SLIDE_MIN_SPEED) {
      c.slide = steer;
      c.slideSteps = 0;
    }
  } else {
    c.slideSteps++;
    if (c.slideSteps === blueAt) ev.push({ kind: 'slide-blue', car: k, x: c.x, z: c.z });
    if (c.slideSteps === SLIDE_LEVEL_2) ev.push({ kind: 'slide-orange', car: k, x: c.x, z: c.z });
    if (!input.slide || done || spun || c.speed < SLIDE_MIN_SPEED * 0.7) {
      if (!spun && c.slideSteps >= blueAt) {
        const b = SLIDE_BOOSTS[c.slideSteps >= SLIDE_LEVEL_2 ? 1 : 0];
        c.slideAdd = b.add;
        c.slideLeft = b.steps + BOOST_FADE_STEPS;
        c.speed += b.add * 0.5;
        ev.push({ kind: c.slideSteps >= SLIDE_LEVEL_2 ? 'boost-orange' : 'boost-blue', car: k, x: c.x, z: c.z, power: b.add });
      }
      c.slide = 0;
      c.slideSteps = 0;
    } else c.speed *= 0.9985;
  }

  // ---- Turning ----
  let turn = 0;
  if (spun) turn = 9 * DT;
  else if (c.grounded) {
    const rate = c.speed / (radiusAt(c.speed) * st.turn);
    let share: number = steer;
    if (c.slide !== 0) share = c.slide * (SLIDE_TURN_MIN + ((SLIDE_TURN_MAX - SLIDE_TURN_MIN) * (steer * c.slide + 1)) / 2) * SLIDE_TURN_RATE;
    else if (c.cls === 'heavy' && steer !== 0 && c.speed > topSpeed(c) * 0.9) share *= HEAVY_GRIP_LOSS;
    if (w.wet || T.wet) share *= WET_GRIP;
    turn = share * rate * DT;
  } else turn = steer * 0.6 * DT;
  c.heading += turn;
  if (c.heading > Math.PI) c.heading -= 2 * Math.PI;
  else if (c.heading < -Math.PI) c.heading += 2 * Math.PI;

  // ---- Move ----
  const fx = cos(c.heading);
  const fz = sin(c.heading);
  c.x += (fx * c.speed + c.px) * DT;
  c.z += (fz * c.speed + c.pz) * DT;
  c.px *= 0.82;
  c.pz *= 0.82;
  const at = locate(T, c.x, c.z, c.seg);
  const prevS = c.s;
  c.seg = at.i;
  c.s = at.s;
  c.d = at.d;

  // ---- Up and down: follow the ground, fly off ramps, fall into pits ----
  if (c.grounded) {
    if (at.ground !== null && at.ground >= c.y - 0.6) {
      let vy = (at.ground - c.y) / DT;
      if (vy > 12) vy = 12;
      else if (vy < -12) vy = -12;
      c.vy = vy;
      c.y = at.ground;
    } else {
      c.grounded = false;
      c.airSteps = 0;
      if (c.vy > 1.5) ev.push({ kind: 'jump', car: k, x: c.x, z: c.z, power: c.vy });
    }
  }
  if (!c.grounded) {
    c.vy -= GRAVITY * DT;
    c.y += c.vy * DT;
    c.airSteps++;
    if (at.ground !== null && c.y <= at.ground) {
      const hit = -c.vy;
      c.y = at.ground;
      c.grounded = true;
      c.vy = 0;
      if (c.airSteps >= AIR_STEPS) {
        c.bounceV -= hit * 0.12;
        ev.push({ kind: 'land', car: k, x: c.x, z: c.z, power: hit });
      }
      c.airSteps = 0;
    } else if (at.ground === null && c.y < T.h[at.i] - FALL_DEPTH) {
      startTow(c, ev, k, T);
      return;
    }
  }

  // ---- Walls and open edges ----
  const edge = T.w[c.seg] + VERGE;
  const ad = c.d < 0 ? -c.d : c.d;
  if (T.wall[c.seg]) {
    const limit = edge - CAR_RADIUS * 0.8;
    if (ad > limit) {
      const back = (ad - limit) * (c.d > 0 ? 1 : -1);
      // The track's right is (−dz, dx): move back towards the centre.
      c.x += T.dz[c.seg] * back;
      c.z -= T.dx[c.seg] * back;
      c.d -= back;
      // Lose the part of the speed going into the wall, a little more for the scrape, and turn to run along it.
      const into = (c.d > 0 ? 1 : -1) * (-fx * T.dz[c.seg] + fz * T.dx[c.seg]);
      if (into > 0) {
        c.speed *= SCRAPE_SLOW * (1 - 0.5 * into);
        c.heading -= (c.d > 0 ? 1 : -1) * into * 0.5;
      }
      if (c.scrapeWait === 0) {
        ev.push({ kind: 'scrape', car: k, x: c.x, z: c.z, power: c.speed });
        c.scrapeWait = 6;
      }
    }
  } else if (ad > edge + OFF_TRACK_MARGIN && c.grounded) {
    startTow(c, ev, k);
    return;
  }

  // ---- Obstacles: boxes and circles (cars are two circles, front and back) ----
  hitObstacles(c, T, k, ev);

  // ---- Nitro cans (a live race: each car its own) ----
  const cans = w.live ? w.live.cans[k] : w.cans;
  for (let n = 0; n < T.cans.length; n++) {
    if (cans[n] > now) continue;
    const can = T.cans[n];
    const ex = c.x - can.x;
    const ez = c.z - can.z;
    if (ex * ex + ez * ez < PICKUP_RADIUS * PICKUP_RADIUS && c.y < can.y + 2.5) {
      c.nitro = Math.min(NITRO_MAX, c.nitro + (can.big ? NITRO_BIG : NITRO_SMALL));
      cans[n] = now + PICKUP_RESPAWN_STEPS;
      ev.push({ kind: 'can', car: k, x: can.x, z: can.z, power: n });
    }
  }

  // ---- Boost pads ----
  if (c.grounded) {
    for (const p of T.pads) {
      const on = p.from <= p.to ? c.seg >= p.from && c.seg < p.to : c.seg >= p.from || c.seg < p.to;
      if (on && c.d >= p.dMin && c.d <= p.dMax && c.padLeft < PAD_STEPS + BOOST_FADE_STEPS - 10) {
        c.padAdd = PAD_ADD;
        c.padLeft = PAD_STEPS + BOOST_FADE_STEPS;
        c.speed += 3;
        ev.push({ kind: 'pad', car: k, x: c.x, z: c.z });
      }
    }
  }

  // ---- On the road: where the tow crane would put the car back ----
  if (c.grounded && at.ground !== null && ad < T.w[c.seg] && !T.ramp[c.seg]) c.goodSeg = c.seg;

  // ---- Checkpoints and laps ----
  const L = T.length;
  if (c.s < prevS - L / 2) {
    // Over the line forwards.
    if (c.cps === 7) {
      c.lap++;
      const lapSteps = now - c.lapStart;
      if (c.bestLap === 0 || lapSteps < c.bestLap) c.bestLap = lapSteps;
      c.lapStart = now;
      if (c.lap >= w.laps && c.finished < 0) {
        c.finished = now;
        ev.push({ kind: 'finish', car: k, x: c.x, z: c.z });
      } else ev.push({ kind: 'lap', car: k, x: c.x, z: c.z, power: c.lap });
    }
    c.cps = 0;
  } else if (c.s > prevS + L / 2) {
    // Backwards over the line: this lap's checkpoints are lost.
    c.cps = 0;
  } else {
    for (let q = 1; q <= 3; q++) {
      const mark = (L * q) / 4;
      if (prevS < mark && c.s >= mark && (q === 1 || c.cps & (1 << (q - 2)))) c.cps |= 1 << (q - 1);
    }
  }

  // ---- Suspension bounce and body lean (drawn) ----
  c.bounceV += (-SPRING * c.bounce - SPRING_DAMP * c.bounceV) * DT;
  c.bounce += c.bounceV * DT;
  let lean = (c.speed * turn) / DT * ROLL_PER_G * (c.cls === 'heavy' ? 1.3 : c.cls === 'muscle' ? 1.1 : 0.9);
  if (lean > ROLL_MAX) lean = ROLL_MAX;
  else if (lean < -ROLL_MAX) lean = -ROLL_MAX;
  c.rollV += (-SPRING * (c.roll - lean) - SPRING_DAMP * c.rollV) * DT;
  c.roll += c.rollV * DT;
}

function hitObstacles(c: Car, T: Track, k: number, ev: RaceEvent[]): void {
  const fx = cos(c.heading);
  const fz = sin(c.heading);
  for (let end = -1; end <= 1; end += 2) {
    const cx = c.x + fx * CAR_HALF_LENGTH * end;
    const cz = c.z + fz * CAR_HALF_LENGTH * end;
    for (const o of T.circles) {
      const ex = cx - o.x;
      const ez = cz - o.z;
      const r = o.r + CAR_RADIUS;
      const dd = ex * ex + ez * ez;
      if (dd >= r * r || dd === 0) continue;
      const dist = Math.sqrt(dd);
      push(c, ex / dist, ez / dist, r - dist, fx, fz, k, ev);
    }
    for (const b of T.boxes) {
      if (c.y > T.h[c.seg] + b.height) continue;
      const rx = cx - b.x;
      const rz = cz - b.z;
      // Into the box's own frame: along (ax, az), across (−az, ax).
      const u = rx * b.ax + rz * b.az;
      const v = -rx * b.az + rz * b.ax;
      const cu = u < -b.halfLength ? -b.halfLength : u > b.halfLength ? b.halfLength : u;
      const cv = v < -b.halfWidth ? -b.halfWidth : v > b.halfWidth ? b.halfWidth : v;
      let nu = u - cu;
      let nv = v - cv;
      let dd = nu * nu + nv * nv;
      let depth: number;
      if (dd === 0) {
        // The circle's centre is inside the box: out the nearest side.
        const gu = b.halfLength - (u < 0 ? -u : u);
        const gv = b.halfWidth - (v < 0 ? -v : v);
        if (gu < gv) {
          nu = u < 0 ? -1 : 1;
          nv = 0;
          depth = gu + CAR_RADIUS;
        } else {
          nu = 0;
          nv = v < 0 ? -1 : 1;
          depth = gv + CAR_RADIUS;
        }
        dd = 1;
      } else {
        if (dd >= CAR_RADIUS * CAR_RADIUS) continue;
        const dist = Math.sqrt(dd);
        nu /= dist;
        nv /= dist;
        depth = CAR_RADIUS - dist;
      }
      push(c, nu * b.ax - nv * b.az, nu * b.az + nv * b.ax, depth, fx, fz, k, ev);
    }
  }
}

/** Pushes a car out of an obstacle along (nx, nz): head-on is a crunch, a glancing blow a scrape. */
function push(c: Car, nx: number, nz: number, depth: number, fx: number, fz: number, k: number, ev: RaceEvent[]): void {
  c.x += nx * depth;
  c.z += nz * depth;
  const into = -(fx * nx + fz * nz) * (c.speed < 0 ? -1 : 1);
  if (into > 0.6 && (c.speed > 8 || c.speed < -8)) {
    ev.push({ kind: 'crash', car: k, x: c.x, z: c.z, power: c.speed < 0 ? -c.speed : c.speed });
    c.bounceV -= 1.5;
    c.speed *= 0.35;
    c.slide = 0;
    c.slideSteps = 0;
  } else {
    c.speed *= into > 0 ? SCRAPE_SLOW * (1 - 0.5 * into) : SCRAPE_SLOW;
    if (c.scrapeWait === 0) {
      ev.push({ kind: 'scrape', car: k, x: c.x, z: c.z, power: c.speed });
      c.scrapeWait = 6;
    }
  }
}

/** Car against car: the heavier shoves the lighter (each car's share of the push is the other's mass ÷ both masses). */
function bumpCars(w: World, ev: RaceEvent[]): void {
  const cars = w.cars;
  const reach = 2 * (CAR_RADIUS + CAR_HALF_LENGTH);
  for (let a = 0; a < cars.length; a++) {
    const A = cars[a];
    if (A.tow > 0 || A.out) continue;
    for (let b = a + 1; b < cars.length; b++) {
      const B = cars[b];
      if (B.tow > 0 || B.out) continue;
      const ex = B.x - A.x;
      const ez = B.z - A.z;
      if (ex * ex + ez * ez > reach * reach) continue;
      const dy = B.y - A.y;
      if (dy > 1.4 || dy < -1.4) continue;
      const afx = cos(A.heading);
      const afz = sin(A.heading);
      const bfx = cos(B.heading);
      const bfz = sin(B.heading);
      // The deepest of the four circle pairs.
      let best = 0;
      let nx = 0;
      let nz = 0;
      for (let i = -1; i <= 1; i += 2) {
        for (let j = -1; j <= 1; j += 2) {
          const qx = B.x + bfx * CAR_HALF_LENGTH * j - (A.x + afx * CAR_HALF_LENGTH * i);
          const qz = B.z + bfz * CAR_HALF_LENGTH * j - (A.z + afz * CAR_HALF_LENGTH * i);
          const dd = qx * qx + qz * qz;
          const r = 2 * CAR_RADIUS;
          if (dd >= r * r) continue;
          const dist = Math.sqrt(dd);
          const depth = r - dist;
          if (depth > best) {
            best = depth;
            nx = dist > 1e-6 ? qx / dist : 1;
            nz = dist > 1e-6 ? qz / dist : 0;
          }
        }
      }
      if (best === 0) continue;
      const ma = CLASSES[A.cls].mass;
      const mb = CLASSES[B.cls].mass;
      const shareA = mb / (ma + mb);
      const shareB = ma / (ma + mb);
      A.x -= nx * best * shareA;
      A.z -= nz * best * shareA;
      B.x += nx * best * shareB;
      B.z += nz * best * shareB;
      // How fast they close along the normal.
      const va = (afx * A.speed + A.px) * nx + (afz * A.speed + A.pz) * nz;
      const vb = (bfx * B.speed + B.px) * nx + (bfz * B.speed + B.pz) * nz;
      const closing = va - vb;
      if (closing <= 0) continue;
      let j = closing * 1.3;
      if (j > BUMP_MAX) j = BUMP_MAX;
      // Along each car's heading the speed changes; the rest is a sideways shove.
      const aAlong = afx * nx + afz * nz;
      const bAlong = bfx * nx + bfz * nz;
      A.speed -= j * shareA * aAlong;
      B.speed += j * shareB * bAlong;
      A.px -= j * shareA * (nx - afx * aAlong);
      A.pz -= j * shareA * (nz - afz * aAlong);
      B.px += j * shareB * (nx - bfx * bAlong);
      B.pz += j * shareB * (nz - bfz * bAlong);
      A.bounceV -= 0.4 * j * shareA;
      B.bounceV -= 0.4 * j * shareB;
      if (j >= BUMP_EVENT) ev.push({ kind: 'bump', car: a, x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, power: j });
    }
  }
}

/** Slipstream: sit in the 8 × 4 m box behind another car to charge up, pull out for a boost. */
function slipstream(w: World, ev: RaceEvent[]): void {
  const cars = w.cars;
  for (let a = 0; a < cars.length; a++) {
    const A = cars[a];
    if (A.tow > 0 || A.finished >= 0) continue;
    let inside = false;
    if (A.speed >= SLIP_MIN_SPEED && A.grounded) {
      for (let b = 0; b < cars.length && !inside; b++) {
        if (b === a) continue;
        const B = cars[b];
        if (B.tow > 0 || B.out || B.speed < SLIP_MIN_SPEED) continue;
        const bfx = cos(B.heading);
        const bfz = sin(B.heading);
        const rx = A.x - B.x;
        const rz = A.z - B.z;
        const along = rx * bfx + rz * bfz;
        const side = -rx * bfz + rz * bfx;
        if (along < -1.5 && along > -1.5 - SLIP_LENGTH && side < SLIP_WIDTH / 2 && side > -SLIP_WIDTH / 2) inside = true;
      }
    }
    if (inside) {
      if (A.slipCharge < SLIP_CHARGE_STEPS) {
        A.slipCharge++;
        if (A.slipCharge === SLIP_CHARGE_STEPS) ev.push({ kind: 'slip-ready', car: a, x: A.x, z: A.z });
      }
    } else if (A.slipCharge > 0) {
      if (A.slipCharge >= SLIP_MIN_CHARGE) {
        A.slipAdd = (SLIP_ADD * A.slipCharge) / SLIP_CHARGE_STEPS;
        A.slipLeft = SLIP_FADE_STEPS;
        A.speed += A.slipAdd * 0.5;
        ev.push({ kind: 'slip-boost', car: a, x: A.x, z: A.z, power: A.slipAdd });
      }
      A.slipCharge = 0;
    }
  }
}

/** One step for the whole race: every car's input (in car order), then bumps and slipstream. Changes `w` in place. */
export function step(w: World, inputs: readonly Input[]): RaceEvent[] {
  const ev: RaceEvent[] = [];
  if (w.step === COUNTDOWN_STEPS) ev.push({ kind: 'go', car: -1, x: 0, z: 0 });
  for (let k = 0; k < w.cars.length; k++) driveCar(w, k, inputs[k], ev);
  if (w.step >= COUNTDOWN_STEPS) {
    stepHazards(w, ev);
    // A live race: no bumps or slipstream between cars (live.ts softPush instead).
    if (!w.live) {
      bumpCars(w, ev);
      slipstream(w, ev);
    }
    stepItems(w, inputs, ev);
    if (w.arena) stepArena(w, ev);
    if (w.salvage) stepSalvage(w, ev);
    if (w.elim !== undefined && w.elim < ELIMINATIONS.length && w.step - COUNTDOWN_STEPS === steps(ELIMINATIONS[w.elim])) eliminate(w, ev);
    // A bump can shove a car across a sample: find it again.
    for (const c of w.cars) {
      const at = locate(w.track, c.x, c.z, c.seg);
      c.seg = at.i;
      c.d = at.d;
    }
  }
  w.step++;
  return ev;
}

/**
 * An Eliminator's knock-out: the last car still racing is out (pulled off by the tow crane), and when only one is left
 * it has won. Knocked-out cars place by when they went (later = better).
 */
function eliminate(w: World, ev: RaceEvent[]): void {
  if (w.elim === undefined) return;
  w.elim++;
  const order = placings(w).filter((k) => !w.cars[k].out);
  const last = order[order.length - 1];
  if (last === undefined || order.length < 2) return;
  const c = w.cars[last];
  c.out = true;
  c.finished = w.step;
  c.slide = 0;
  c.speed = 0;
  ev.push({ kind: 'out', car: last, x: c.x, z: c.z, power: order.length });
  if (order.length === 2) {
    const winner = w.cars[order[0]];
    winner.finished = w.step + 1;
    w.elim = ELIMINATIONS.length;
    ev.push({ kind: 'finish', car: order[0], x: winner.x, z: winner.z });
  }
}
