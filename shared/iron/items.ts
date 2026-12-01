/**
 * Weapon crates and the 10 weapons (docs/IRON-PLAN.md, section 3), run inside the physics step so every device and the
 * server's replay agree on who smashed which crate, what it gave, and every hit.
 *
 * A crate smashed by a car with empty hands (and no question open) opens a question for a person, or a quick pick for a
 * computer car. The weapon lands ROULETTE_STEPS later at the earliest: for a person, at the step written in the race's
 * arms list (`World.arms[car][slot]`), which the browser fills when the answer is marked and the server rebuilds from
 * its own marks. Right = a weapon from the odds table (a quick right answer in a solo race = the triple version); wrong =
 * one Oil Slick; 'plain' = a weapon with no triple (no signal: the answer is marked at the finish instead).
 *
 * The odds come from the race size and your place (blended from leader to last), never Turbo or Hunter Drone for the
 * leader, no Homing Missiles or Drones in the first 15 s; each pick comes from the race seed, the car and its crate
 * number, so the server picks the same. Pure + − × ÷ and sqrt, plus Math.imul for the seeded picks (exact everywhere).
 */
import {
  ARMOUR_STEPS, BALL_LIFE_STEPS, BALL_SPEED, BOOST_FADE_STEPS, CLASSES, COUNTDOWN_STEPS, CRATE_RADIUS, CRUSHER_STEPS,
  CRUSH_RADIUS, CRUSH_SLOW, CRUSH_SLOW_STEPS, DRONE_LIFE_STEPS, DRONE_SLOW, DRONE_SLOW_STEPS, DRONE_SPEED, DT, EMP_SLOW,
  GIRDER_SLOW, GIRDER_SLOW_STEPS, GIRDER_WARN_STEPS, HIT_RADIUS, HOOK_RANGE, HOOK_STEPS, MISSILE_LIFE_STEPS,
  MISSILE_RANGE, MISSILE_SPEED, MISSILE_TURN, MUD_MAX_STEPS, MUD_MIN_STEPS, NO_HOMING_STEPS, OIL_LIFE_STEPS, OIL_RADIUS,
  OIL_SLOW, OIL_SLOW_STEPS, OWN_SAFE_STEPS, PICKUP_RESPAWN_STEPS, ROULETTE_STEPS, SAFE_STEPS, SCRAMBLE_STEPS, SPIN_STEPS,
  TURBO_STEPS, cos, sin, steps,
} from './config';
import type { Input } from './inputs';
import type { Car, RaceEvent, World } from './physics';
import { isAhead, placeOf, progressOf } from './places';
import { VERGE, atan2, headingOf, locate, spotAt, type Track } from './track';

export const WEAPONS = [
  { id: 'oil', name: 'Oil Slick', icon: '🛢️', triple: true, how: 'Drop it behind you. Hold brake as you fire to wear it as armour for 10 s.' },
  { id: 'missile', name: 'Homing Missile', icon: '🚀', triple: true, how: 'Chases the nearest car ahead.' },
  { id: 'ball', name: 'Wrecking Ball', icon: '⚫', triple: true, how: 'Rolls straight ahead and bounces off walls.' },
  { id: 'turbo', name: 'Turbo Charge', icon: '⚡', triple: true, how: 'A huge burst of speed.' },
  { id: 'hook', name: 'Tow Hook', icon: '🪝', triple: false, how: 'Drags you up to the car ahead. A miss splats mud on their windscreen.' },
  { id: 'scrambler', name: 'Scrambler', icon: '🔀', triple: false, how: 'For 5 s crates act like oil slicks, and oil slicks give crates.' },
  { id: 'crusher', name: 'Crusher', icon: '🔨', triple: false, how: 'A press on your roof for 10 s flattens cars that get close.' },
  { id: 'drone', name: 'Hunter Drone', icon: '🛸', triple: false, how: 'Hunts down whoever is 1st and flattens them.' },
  { id: 'emp', name: 'EMP Pulse', icon: '📡', triple: false, how: 'Slows every car ahead of you.' },
  { id: 'girder', name: 'Falling Girder', icon: '🏗️', triple: false, how: 'Drops a steel girder on the leader.' },
] as const;
export type WeaponId = (typeof WEAPONS)[number]['id'];
export const weaponIndex = (id: WeaponId): number => WEAPONS.findIndex((w) => w.id === id);
const OIL = 0;
const MISSILE = 1;
const BALL = 2;
const TURBO = 3;
const HOOK = 4;
const SCRAMBLER = 5;
const CRUSHER = 6;
const DRONE = 7;
const EMP = 8;
const GIRDER = 9;

/**
 * Odds rows (weights, in WEAPONS order) for the leader, the middle of the pack and last place. A race of n cars blends
 * them by the fraction of the way from 1st to last, so each race size has its own table (oddsTable).
 */
//                      oil missile ball turbo hook scram crush drone emp girder
const LEADER_ROW = [25, 8, 25, 0, 17, 5, 20, 0, 0, 0];
const MIDDLE_ROW = [14, 18, 16, 14, 12, 6, 8, 4, 4, 4];
const LAST_ROW = [4, 14, 6, 34, 8, 4, 2, 12, 10, 6];
/** Arenas (Stage 7): missiles and wrecking balls, no turbos. */
export const ARENA_ROW: readonly number[] = [15, 35, 35, 0, 0, 5, 10, 0, 0, 0];

function blendRow(f: number): number[] {
  const [a, b, t] = f <= 0.5 ? [LEADER_ROW, MIDDLE_ROW, f * 2] : [MIDDLE_ROW, LAST_ROW, (f - 0.5) * 2];
  return a.map((x, i) => x + (b[i] - x) * t);
}

/** The odds table for a race of `size` cars: one row per place, 1st first. */
export function oddsTable(size: number): number[][] {
  if (size <= 1) return [blendRow(0.5)];
  return Array.from({ length: size }, (_, p) => blendRow(p / (size - 1)));
}

/** The odds for one crate: by race size and place, missiles and drones held back in the first 15 s. */
export function oddsFor(size: number, place: number, sinceGo: number, arena = false): number[] {
  const row = arena ? [...ARENA_ROW] : oddsTable(size)[Math.min(size, Math.max(1, place)) - 1].slice();
  if (sinceGo < NO_HOMING_STEPS) {
    row[MISSILE] = 0;
    row[DRONE] = 0;
  }
  return row;
}

/** Picks from weights with r in [0, 1). */
export function pick(weights: readonly number[], r: number): number {
  let total = 0;
  for (const w of weights) total += w;
  let at = r * total;
  for (let i = 0; i < weights.length; i++) {
    if (weights[i] <= 0) continue;
    at -= weights[i];
    if (at < 0) return i;
  }
  return weights.findIndex((w) => w > 0);
}

function mix(a: number): number {
  a = Math.imul(a ^ (a >>> 16), 0x45d9f3b);
  a = Math.imul(a ^ (a >>> 16), 0x45d9f3b);
  return (a ^ (a >>> 16)) >>> 0;
}

/** A number in [0, 1) from the race seed, the car and which of its crates this is (and a salt for other picks). */
export function crateRandom(seed: number, car: number, n: number, salt = 0): number {
  return mix(mix(seed | 0) ^ Math.imul(car + 1, 0x9e3779b1) ^ Math.imul(n + 1, 0x85ebca6b) ^ Math.imul(salt + 7, 0xc2b2ae35)) / 4294967296;
}

/** How a crate's question went: 'triple' = right and quick (solo), 'plain' = no signal (marked at the finish). */
export type ArmKind = 'right' | 'triple' | 'wrong' | 'plain';
export interface Arm {
  /** The step the weapon lands (never before ROULETTE_STEPS after the crate). */
  step: number;
  kind: ArmKind;
  /** A live race: your place when it landed (the finish check replays your car alone, so it can't work it out). */
  place?: number;
}

export type ShotKind = 'oil' | 'missile' | 'ball' | 'drone' | 'girder';
export interface Shot {
  kind: ShotKind;
  x: number;
  z: number;
  y: number;
  heading: number;
  seg: number;
  owner: number;
  /** The car it chases (missile, drone) or drops on (girder); −1 none. */
  target: number;
  born: number;
  /** The step it goes. */
  until: number;
}

/** What a new race needs for crates and weapons. */
export function freshItems(T: Track, seed = 0) {
  return { seed, crates: T.crates.map(() => 0), shots: [] as Shot[], scramble: 0, arms: [] as Arm[][] };
}

/** A weapon for a crate: from the odds (wrong = one oil slick; triple = 3 of a triple-able weapon). */
export function rollFor(w: World, k: number, kind: ArmKind, place?: number): { item: number; count: number } {
  if (kind === 'wrong') return { item: OIL, count: 1 };
  const c = w.cars[k];
  const odds = oddsFor(w.size ?? w.cars.length, place ?? placeOf(w, k), w.step - COUNTDOWN_STEPS, w.arena);
  const item = pick(odds, crateRandom(w.seed, c.grid ?? k, c.crates));
  return { item, count: kind === 'triple' && WEAPONS[item].triple ? 3 : 1 };
}

/** Spins a car out: 1.5 s × the class's knock factor, then 7 s it can't be hit. */
export function spinOut(c: Car, safeSteps: number): boolean {
  if (c.safe > 0 || c.tow > 0) return false;
  c.spin = Math.round(SPIN_STEPS * CLASSES[c.cls].knock);
  c.safe = c.spin + safeSteps;
  c.slide = 0;
  c.slideSteps = 0;
  return true;
}

/** Armour soaks one hit. True if it did. */
function armoured(c: Car, k: number, ev: RaceEvent[]): boolean {
  if (c.armour <= 0) return false;
  c.armour = 0;
  ev.push({ kind: 'armour-pop', car: k, x: c.x, z: c.z });
  return true;
}

/** A missile or wrecking ball: spun out (unless armoured, safe or towed). */
function blast(w: World, k: number, cause: number, ev: RaceEvent[], from: number): void {
  const c = w.cars[k];
  if (c.tow > 0 || armoured(c, k, ev)) return;
  if (spinOut(c, SAFE_STEPS)) {
    c.speed *= 0.4;
    ev.push({ kind: 'hit', car: k, x: c.x, z: c.z, power: cause, by: from });
  }
}

/** Slowed to `by` × top speed for `n` steps (oil, crusher, drone, EMP, girder); `flat` squashes the car in the drawing. */
function slow(w: World, k: number, by: number, n: number, cause: number, ev: RaceEvent[], flat: boolean, from: number): boolean {
  const c = w.cars[k];
  if (c.tow > 0 || c.finished >= 0 || armoured(c, k, ev)) return false;
  c.slowBy = c.slowLeft > 0 ? Math.min(c.slowBy, by) : by;
  c.slowLeft = Math.max(c.slowLeft, n);
  if (flat) c.flat = Math.max(c.flat, n);
  ev.push({ kind: 'slowed', car: k, x: c.x, z: c.z, power: cause, n, by: from });
  return true;
}

/** The sample about `metres` ahead of sample i. */
function ahead(T: Track, i: number, metres: number): number {
  let j = i;
  for (let left = metres; left > 0; j = (j + 1) % T.n) left -= T.len[j];
  return j;
}

/** The car in 1st place that isn't `not` (−1 if none is racing). */
function leaderBut(w: World, not: number): number {
  let best = -1;
  for (let j = 0; j < w.cars.length; j++) {
    if (j === not || w.cars[j].finished >= 0) continue;
    if (best < 0 || isAhead(w, j, best)) best = j;
  }
  return best;
}

/** The nearest racing car ahead of k by distance round the race, within `range` m (−1 if none). */
function nextAhead(w: World, k: number, range: number): { car: number; gap: number } {
  const me = progressOf(w.cars[k], w.track);
  let car = -1;
  let gap = Infinity;
  for (let j = 0; j < w.cars.length; j++) {
    if (j === k || w.cars[j].finished >= 0) continue;
    const g = progressOf(w.cars[j], w.track) - me;
    if (g > 0 && g < gap) {
      gap = g;
      car = j;
    }
  }
  return gap <= range ? { car, gap } : { car: -1, gap };
}

/** Turns heading `h` towards angle `to` by at most `max` radians. */
function turnTowards(h: number, to: number, max: number): number {
  let d = to - h;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return h + (d > max ? max : d < -max ? -max : d);
}

function newShot(w: World, k: number, kind: ShotKind, back: number, target: number, life: number): Shot {
  const c = w.cars[k];
  const x = c.x + cos(c.heading) * back;
  const z = c.z + sin(c.heading) * back;
  return { kind, x, z, y: c.y, heading: c.heading, seg: locate(w.track, x, z, c.seg).i, owner: k, target, born: w.step, until: w.step + life };
}

/** Car k fires its weapon. */
function fire(w: World, k: number, input: Input, ev: RaceEvent[]): void {
  const c = w.cars[k];
  const item = c.item;
  ev.push({ kind: 'fire', car: k, x: c.x, z: c.z, power: item });
  if (item === OIL) {
    if (input.throttle < 0) {
      c.armour = ARMOUR_STEPS;
      ev.push({ kind: 'armour', car: k, x: c.x, z: c.z });
    } else w.shots.push(newShot(w, k, 'oil', -3.4, -1, OIL_LIFE_STEPS));
  } else if (item === MISSILE) {
    w.shots.push(newShot(w, k, 'missile', 2.6, nextAhead(w, k, MISSILE_RANGE).car, MISSILE_LIFE_STEPS));
  } else if (item === BALL) {
    w.shots.push(newShot(w, k, 'ball', 2.8, -1, BALL_LIFE_STEPS));
  } else if (item === TURBO) {
    c.turboLeft = TURBO_STEPS + BOOST_FADE_STEPS;
    c.speed += 4;
  } else if (item === HOOK) {
    const next = nextAhead(w, k, Infinity);
    if (next.car >= 0 && next.gap <= HOOK_RANGE) {
      c.hookLeft = HOOK_STEPS;
      c.hookTarget = next.car;
      ev.push({ kind: 'hook', car: k, x: c.x, z: c.z, power: next.car });
    } else if (next.car >= 0) {
      const t = w.cars[next.car];
      t.mud = MUD_MIN_STEPS + Math.floor(crateRandom(w.seed, c.grid ?? k, c.crates, w.step) * (MUD_MAX_STEPS - MUD_MIN_STEPS + 1));
      ev.push({ kind: 'mud', car: next.car, x: t.x, z: t.z, n: t.mud, by: k });
    }
  } else if (item === SCRAMBLER) {
    w.scramble = w.step + SCRAMBLE_STEPS;
    ev.push({ kind: 'scramble', car: k, x: c.x, z: c.z });
  } else if (item === CRUSHER) {
    c.crush = CRUSHER_STEPS;
  } else if (item === DRONE) {
    const t = leaderBut(w, k);
    if (t >= 0) w.shots.push({ ...newShot(w, k, 'drone', 0, t, DRONE_LIFE_STEPS), y: c.y + 4 });
  } else if (item === EMP) {
    const me = progressOf(c, w.track);
    for (let j = 0; j < w.cars.length; j++) {
      const o = w.cars[j];
      if (j === k || o.finished >= 0 || !isAhead(w, j, k)) continue;
      const gap = progressOf(o, w.track) - me;
      const n = steps(1 + 2 * Math.min(1, gap / 200) + Math.min(1, Math.max(0, o.speed) / 25));
      slow(w, j, EMP_SLOW, n, EMP, ev, false, k);
    }
  } else if (item === GIRDER) {
    const t = leaderBut(w, k);
    if (t >= 0) {
      w.shots.push({ ...newShot(w, k, 'girder', 0, t, GIRDER_WARN_STEPS), x: w.cars[t].x, z: w.cars[t].z });
      ev.push({ kind: 'girder-warn', car: t, x: w.cars[t].x, z: w.cars[t].z });
    }
  }
  if (--c.itemCount <= 0) {
    c.item = -1;
    c.itemCount = 0;
  }
  c.itemAt = w.step;
}

/** Gives car k a crate: a question (a person) or a quick pick (a computer car) opens, if its hands are empty. */
function smash(w: World, k: number, ev: RaceEvent[], from = -1): boolean {
  const c = w.cars[k];
  if (c.item >= 0 || c.waiting >= 0) return false;
  c.waiting = w.step;
  ev.push({ kind: 'ask', car: k, x: c.x, z: c.z, power: c.crates, ...(from >= 0 ? { by: from } : {}) });
  c.crates++;
  return true;
}

/** Moves a missile, ball or drone; true when it is spent. */
function fly(w: World, s: Shot, ev: RaceEvent[]): boolean {
  const T = w.track;
  if (s.kind === 'missile') {
    const t = s.target >= 0 ? w.cars[s.target] : null;
    let to: number;
    if (t && t.finished < 0 && t.tow === 0) to = atan2(t.z - s.z, t.x - s.x);
    else {
      const p = spotAt(T, ahead(T, s.seg, 14), 0);
      to = atan2(p.z - s.z, p.x - s.x);
    }
    s.heading = turnTowards(s.heading, to, MISSILE_TURN * DT);
    s.x += cos(s.heading) * MISSILE_SPEED * DT;
    s.z += sin(s.heading) * MISSILE_SPEED * DT;
  } else if (s.kind === 'ball') {
    s.x += cos(s.heading) * BALL_SPEED * DT;
    s.z += sin(s.heading) * BALL_SPEED * DT;
  } else {
    const t = w.cars[s.target];
    if (!t || t.finished >= 0) return true;
    const dx = t.x - s.x;
    const dz = t.z - s.z;
    const d = Math.sqrt(dx * dx + dz * dz) || 1;
    const move = Math.min(d, DRONE_SPEED * DT);
    s.x += (dx / d) * move;
    s.z += (dz / d) * move;
    s.y += (t.y + 1.2 - s.y) * 0.08;
    s.heading = atan2(dz, dx);
  }
  const at = locate(T, s.x, s.z, s.seg);
  s.seg = at.i;
  if (s.kind === 'ball') {
    const edge = T.w[at.i] + VERGE - 0.7;
    if (at.d > edge || at.d < -edge) {
      if (!T.wall[at.i]) return true;
      // Bounce: mirror the heading in the road's direction and come back inside.
      s.heading = 2 * headingOf(T, at.i) - s.heading;
      const back = at.d - (at.d > 0 ? edge : -edge);
      s.x += T.dz[at.i] * back;
      s.z -= T.dx[at.i] * back;
      ev.push({ kind: 'bounce', car: s.owner, x: s.x, z: s.z });
    }
    s.y = at.ground ?? s.y;
  } else if (s.kind === 'missile') s.y += ((at.ground ?? s.y) + 0.9 - s.y) * 0.2;
  // Hits: any car but the owner in its first second (a missile or drone only ever hits; the ball rolls on through).
  for (let j = 0; j < w.cars.length; j++) {
    if (j === s.owner && (w.live || w.step - s.born < OWN_SAFE_STEPS * 2)) continue;
    if (s.kind === 'drone' && j !== s.target) continue;
    const c = w.cars[j];
    const dx = c.x - s.x;
    const dz = c.z - s.z;
    const dy = c.y - s.y;
    const r = s.kind === 'drone' ? HIT_RADIUS + 0.6 : HIT_RADIUS;
    if (dx * dx + dz * dz > r * r || dy > 2.5 || dy < -2.5 || c.tow > 0) continue;
    if (s.kind === 'drone') slow(w, j, DRONE_SLOW, DRONE_SLOW_STEPS, DRONE, ev, true, s.owner);
    else blast(w, j, s.kind === 'missile' ? MISSILE : BALL, ev, s.owner);
    ev.push({ kind: 'boom', car: j, x: s.x, z: s.z, power: s.kind === 'missile' ? MISSILE : s.kind === 'ball' ? BALL : DRONE });
    return true;
  }
  if (w.step >= s.until) {
    ev.push({ kind: 'boom', car: -1, x: s.x, z: s.z, power: -1 });
    return true;
  }
  return false;
}

/**
 * One step of crates and weapons, after every car has moved (physics.ts `step` calls it once GO has gone). Changes `w`.
 */
export function stepItems(w: World, inputs: readonly Input[], ev: RaceEvent[]): void {
  const now = w.step;
  const scrambled = w.scramble > now;
  const cars = w.cars;

  for (let k = 0; k < cars.length; k++) {
    const c = cars[k];
    if (c.armour > 0) c.armour--;
    if (c.slowLeft > 0) c.slowLeft--;
    if (c.flat > 0) c.flat--;
    if (c.turboLeft > 0) c.turboLeft--;
    if (c.mud > 0) c.mud--;
    if (c.hookLeft > 0) {
      const t = cars[c.hookTarget] ?? c;
      const dx = t.x - c.x;
      const dz = t.z - c.z;
      c.hookLeft = dx * dx + dz * dz < 25 || c.tow > 0 || c.spin > 0 ? 0 : c.hookLeft - 1;
    }
    if (c.crush > 0) {
      c.crush--;
      for (let j = 0; j < cars.length; j++) {
        const o = cars[j];
        if (j === k || o.flat > 0 || o.safe > 0) continue;
        const dx = o.x - c.x;
        const dz = o.z - c.z;
        if (dx * dx + dz * dz < CRUSH_RADIUS * CRUSH_RADIUS + 4 && (o.y - c.y) * (o.y - c.y) < 4) slow(w, j, CRUSH_SLOW, CRUSH_SLOW_STEPS, CRUSHER, ev, true, k);
      }
    }
    // A live race's network-driven car: its crates and weapons happen on its own device (net.ts).
    if (c.tow > 0 || c.finished >= 0 || w.live?.remote[k]) {
      c.prevFire = inputs[k].fire;
      continue;
    }

    // Crates (under a Scrambler they act like oil slicks); each car its own in a live race.
    const T = w.track;
    const crates = w.live ? w.live.crates[k] : w.crates;
    for (let n = 0; n < T.crates.length; n++) {
      if (crates[n] > now) continue;
      const box = T.crates[n];
      const ex = c.x - box.x;
      const ez = c.z - box.z;
      if (ex * ex + ez * ez >= CRATE_RADIUS * CRATE_RADIUS || c.y > box.y + 2.5) continue;
      crates[n] = now + PICKUP_RESPAWN_STEPS;
      ev.push({ kind: 'crate', car: k, x: box.x, z: box.z, power: n });
      if (scrambled) slow(w, k, OIL_SLOW, OIL_SLOW_STEPS, OIL, ev, false, -1);
      else smash(w, k, ev);
    }

    // The roulette lands: a computer car's straight away, a person's when their answer is in.
    if (c.waiting >= 0 && now >= c.waiting + ROULETTE_STEPS) {
      const arm = c.bot ? { step: now, kind: 'right' as const } : w.arms[k]?.[c.crates - 1];
      if (arm && arm.step <= now) {
        const got = rollFor(w, k, arm.kind, (arm as Arm).place);
        c.item = got.item;
        c.itemCount = got.count;
        c.itemAt = now;
        c.waiting = -1;
        ev.push({ kind: 'arm', car: k, x: c.x, z: c.z, power: got.item, n: got.count });
      }
    }

    // Fire on the press (not while spun out).
    const input = inputs[k];
    if (input.fire && !c.prevFire && c.item >= 0 && c.spin === 0) fire(w, k, input, ev);
    c.prevFire = input.fire;
  }

  // Oil slicks on the road, and everything flying.
  const keep: Shot[] = [];
  for (const s of w.shots) {
    if (s.kind === 'oil') {
      let gone = now >= s.until;
      for (let j = 0; j < cars.length && !gone; j++) {
        if (j === s.owner && (w.live || now - s.born < OWN_SAFE_STEPS)) continue;
        const c = cars[j];
        const dx = c.x - s.x;
        const dz = c.z - s.z;
        if (dx * dx + dz * dz >= OIL_RADIUS * OIL_RADIUS || !c.grounded || c.tow > 0 || c.finished >= 0) continue;
        gone = true;
        if (scrambled) {
          smash(w, j, ev, s.owner);
        } else if (slow(w, j, OIL_SLOW, OIL_SLOW_STEPS, OIL, ev, false, s.owner)) c.speed *= 0.75;
      }
      if (!gone) keep.push(s);
    } else if (s.kind === 'girder') {
      const t = cars[s.target];
      s.x = t.x;
      s.z = t.z;
      if (now >= s.until) {
        if (t.safe === 0) {
          if (slow(w, s.target, GIRDER_SLOW, GIRDER_SLOW_STEPS, GIRDER, ev, true, s.owner)) t.speed *= GIRDER_SLOW;
        }
        ev.push({ kind: 'girder', car: s.target, x: t.x, z: t.z });
      } else keep.push(s);
    } else if (!fly(w, s, ev)) keep.push(s);
  }
  // At most 60 things out at once: the oldest oil slicks go first.
  while (keep.length > 60) keep.splice(keep.findIndex((s) => s.kind === 'oil'), 1);
  w.shots = keep;
}

/**
 * A live race: another device's car fires (its weapon came from its own crate and question there). The shot is made here
 * from where that car is on this device; any hit on this device's own car is this device's to apply and report.
 */
export function fireAs(w: World, k: number, item: number, brake: boolean, ev: RaceEvent[]): void {
  const c = w.cars[k];
  if (!c || item < 0 || item >= WEAPONS.length || c.finished >= 0 || c.tow > 0) return;
  c.item = item;
  c.itemCount = 1;
  fire(w, k, { steer: 0, throttle: brake ? -1 : 1, slide: false, nitro: false, fire: true }, ev);
}

/** The longest each weapon can slow a car (EMP: up to 4 s), for the live finish check's caps. */
const SLOW_CAP: Record<number, number> = { [OIL]: OIL_SLOW_STEPS, [CRUSHER]: CRUSH_SLOW_STEPS, [DRONE]: DRONE_SLOW_STEPS, [EMP]: steps(4), [GIRDER]: GIRDER_SLOW_STEPS };

/**
 * The live finish check: a hit another car's weapon gave car k, as its device reported it (net.ts ExtHit), applied the way
 * that weapon does it, every number capped. `n` is how long (slows and mud).
 */
export function takeHit(w: World, k: number, kind: 'hit' | 'slowed' | 'mud' | 'ask', cause: number, n: number, ev: RaceEvent[]): void {
  const c = w.cars[k];
  if (kind === 'ask') smash(w, k, ev, 0);
  else if (kind === 'hit') blast(w, k, cause === BALL ? BALL : MISSILE, ev, -1);
  else if (kind === 'mud') c.mud = Math.max(c.mud, Math.min(MUD_MAX_STEPS, Math.max(0, n)));
  else {
    const at = cause in SLOW_CAP ? cause : OIL;
    const by = at === OIL ? OIL_SLOW : at === CRUSHER ? CRUSH_SLOW : at === DRONE ? DRONE_SLOW : at === EMP ? EMP_SLOW : GIRDER_SLOW;
    if (slow(w, k, by, Math.min(SLOW_CAP[at], Math.max(0, n)), at, ev, at === CRUSHER || at === DRONE || at === GIRDER, -1)) {
      if (at === OIL) c.speed *= 0.75;
      if (at === GIRDER) c.speed *= GIRDER_SLOW;
    }
  }
}
