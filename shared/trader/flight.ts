/**
 * Flying (docs/plans/trader-flight/PLAN.md): the junk run (F.1), the pirate's telegraphed shots (F.2), the real-time
 * dogfight (F.3) and the flee chase (F.4). Every plan here is made from a seed, so the browser flies exactly the run or
 * fight the server will check. The browser reports what happened (rocks hit, shots landed, damage taken) and the server
 * keeps every number inside caps it works out from the same plan, so flying well helps but a hacked browser can't win riches.
 */
import { hasCrew } from './crew';
import { seededRandom } from '../maths/serverQuestions';
import { wantedById, type WantedStyle } from './bounty';
import {
  BANK_SIZE,
  BANK_SIZE_CAPACITOR,
  BIG_SHOT_PCT,
  CRATE_GOODS,
  DAMAGE_FLOOR_PCT,
  DOGFIGHT_REFILLS,
  JUNK_HULL_DAMAGE,
  LASER_DAMAGE_MULT,
  PIRATE_TIERS,
  RUN_MAX_CRATES,
  RUN_MAX_DAMAGE,
  RUN_ROCK_DAMAGE,
  SHIPS,
  TRIPLE_SHOT_PCT,
} from './config';
import type { Fight } from './fight';
import { laserPower } from './lasers';
import { FLARE_LASER_PCT } from './events';
import { freeHolds, setCargo, type Trader } from './state';

export const LANES = 3;
export type Lane = 0 | 1 | 2;
/** The Termite's runs are longer, with a third gate. */
const TERMITE = SHIPS.findIndex((s) => s.name === 'Termite');

const lane = (random: () => number): Lane => Math.floor(random() * LANES) as Lane;
const pick = <T>(random: () => number, list: readonly T[]): T => list[Math.floor(random() * list.length)];

// ---------------------------------------------------------------------------------------------
// F.1 The junk run
// ---------------------------------------------------------------------------------------------

export type HazardKind = 'ice' | 'mine' | 'flare';
/** Something in the run: reached `at` ms after the start, in a lane. */
export interface RunThing {
  at: number;
  lane: Lane;
}

export interface JunkRunPlan {
  /** How long the run lasts (ms). */
  ms: number;
  /** When each answer gate is reached (ms). Empty when maths is off. */
  gates: number[];
  rocks: RunThing[];
  /** Salvage crates, all of one cheap good. */
  crates: RunThing[];
  crateGood: number;
  /** This run's extra hazard: an ice comet (slows the ship), magnetic mine (pulls toward its lane) or solar flare (sweeps a lane). */
  hazard: HazardKind;
  hazards: RunThing[];
}

/** The run's seed: the same for the browser and the server, new on every jump. */
export const junkSeed = (t: Pick<Trader, 'day' | 'jumpNo'>): string => `trader-junk:${t.day}:${t.jumpNo}`;

/** How far (ms) the rocks and hazards keep from a gate, so the gate's lanes are clear to fly through. */
const GATE_CLEAR = 1700;

export function junkRun(seed: string, ship: number, gatesOn: boolean): JunkRunPlan {
  const random = seededRandom(`${seed}:run`);
  const long = ship === TERMITE;
  const ms = long ? 30_000 : 24_000;
  const count = gatesOn ? (long ? 3 : 2) : 0;
  const gates = Array.from({ length: count }, (_, i) => Math.round(4000 + ((i + 1) * (ms - 7000)) / (count + 1)));
  const nearGate = (at: number): boolean => gates.some((g) => Math.abs(g - at) < GATE_CLEAR);
  const rocks: RunThing[] = [];
  for (let at = 2200; at < ms - 1500; at += 850 + Math.floor(random() * 650)) {
    const first = lane(random);
    const two = random() < 0.25;
    if (nearGate(at)) continue;
    rocks.push({ at, lane: first });
    if (two) rocks.push({ at, lane: ((first + 1 + Math.floor(random() * 2)) % LANES) as Lane });
  }
  const hazard = pick<HazardKind>(random, ['ice', 'mine', 'flare']);
  const hazards: RunThing[] = [];
  const hazardCount = long ? 3 : 2;
  for (let i = 0; i < hazardCount; i++) {
    let at = Math.round(3500 + ((i + 0.5) * (ms - 6000)) / hazardCount + (random() - 0.5) * 1500);
    while (nearGate(at)) at += 600;
    // Hazards sit apart from rocks, so a flare or mine is never stacked on a rock wall.
    const free = ([0, 1, 2] as Lane[]).filter((l) => !rocks.some((r) => r.lane === l && Math.abs(r.at - at) < 700));
    hazards.push({ at, lane: free.length ? pick(random, free) : lane(random) });
  }
  const crateGood = pick(random, CRATE_GOODS);
  const crates: RunThing[] = [];
  const crateCount = Math.floor(random() * (RUN_MAX_CRATES + 1));
  for (let i = 0; i < crateCount; i++) {
    let at = Math.round(3000 + random() * (ms - 5500));
    if (nearGate(at)) at = Math.min(ms - 2000, at + GATE_CLEAR + 400);
    const free = ([0, 1, 2] as Lane[]).filter((l) => !rocks.some((r) => r.lane === l && Math.abs(r.at - at) < 600) && !hazards.some((h) => h.lane === l && Math.abs(h.at - at) < 900));
    crates.push({ at, lane: free.length ? pick(random, free) : lane(random) });
  }
  return { ms, gates, rocks, crates, crateGood, hazard, hazards };
}

/** The most bumps a run can have (every rock and hazard hit). */
export const runBumps = (plan: JunkRunPlan): number => plan.rocks.length + plan.hazards.length;

/**
 * The end of a junk run. Hull lost: JUNK_HULL_DAMAGE for each gate missed or flown wrong, RUN_ROCK_DAMAGE a bump, at most
 * RUN_MAX_DAMAGE, never below 1 hull. Crates go in the hold if there is room, never more than the run had.
 */
export function settleRun(t: Trader, plan: JunkRunPlan, rights: readonly boolean[], bumps: number, crates: number): { state: Trader; hullLost: number; crates: number; good: number } {
  const right = rights.filter(Boolean).length;
  const hits = Math.max(0, Math.min(Math.floor(bumps), runBumps(plan)));
  const damage = Math.min(RUN_MAX_DAMAGE, JUNK_HULL_DAMAGE * Math.max(0, plan.gates.length - right) + RUN_ROCK_DAMAGE * hits);
  const state: Trader = { ...t, cargo: [...t.cargo] };
  state.hull = Math.max(1, t.hull - damage);
  const got = Math.max(0, Math.min(Math.floor(crates), plan.crates.length, RUN_MAX_CRATES, freeHolds(t)));
  if (got > 0) setCargo(state, plan.crateGood, state.cargo[plan.crateGood] + got);
  return { state, hullLost: t.hull - state.hull, crates: got, good: plan.crateGood };
}

// ---------------------------------------------------------------------------------------------
// F.2 Telegraphed shots and banked charges
// ---------------------------------------------------------------------------------------------

export type Shot = 'normal' | 'big' | 'triple' | 'sweep';

/** What the pirate will do next round (it glows with it first). Pirate captains sometimes sweep (dogfight only). */
function shotKind(random: () => number, tier: number, sweeps: boolean, style?: WantedStyle): Shot {
  const r = random() * 100;
  const [big, triple] = style === 'sniper' ? [40, 10] : style === 'swarm' ? [15, 40] : tier >= 1 ? [25, 20] : [20, 10];
  if (r < big) return 'big';
  if (r < big + triple) return 'triple';
  if (sweeps && tier >= 2 && r < big + triple + 12) return 'sweep';
  return 'normal';
}

/** The pirate's next shot in the turn-based fight, from the fight's seed and round. */
export const nextShot = (fight: Pick<Fight, 'seed' | 'round' | 'tier'>): Shot => shotKind(seededRandom(`trader-tell:${fight.seed}:${fight.round}`), fight.tier, false);

/** A shot's whole damage from a normal hit: big is 1.5 times, a triple is three small hits. */
export const shotDamage = (shot: Shot, hit: number): number =>
  shot === 'big' ? Math.round((hit * BIG_SHOT_PCT) / 100) : shot === 'triple' ? 3 * Math.max(1, Math.round((hit * TRIPLE_SHOT_PCT) / 100)) : hit;

/** How many laser charges can be stored before a fight (a Laser capacitor adds one). */
export const bankSize = (t: Pick<Trader, 'specials' | 'crew'>): number => (t.specials?.includes('capacitor') ? BANK_SIZE_CAPACITOR : BANK_SIZE) + (hasCrew(t, 'gunner') ? 1 : 0);
/** The most charges a fight can ever gain: the store before it, plus the top-ups in a dogfight. */
export const bankMax = (t: Pick<Trader, 'specials' | 'crew'>): number => bankSize(t) + DOGFIGHT_REFILLS;

// ---------------------------------------------------------------------------------------------
// F.3 The dogfight
// ---------------------------------------------------------------------------------------------

export interface Volley {
  /** When it hits (ms). The browser shows the warning glow before this. */
  at: number;
  kind: Shot;
  /** The lane it is aimed at. A sweep hits every lane (only shields help). */
  lane: Lane;
  /** Its whole damage if it lands, unshielded. */
  dmg: number;
  /** Fired by one of Rust-Beard's two raiders in his last stand (only once phase 3 has started). */
  raider?: boolean;
  /** Minefield Mo's mine (A.3): drifts slowly down its lane, so it can be seen a long way off. */
  mine?: boolean;
}

export interface DogfightPlan {
  ms: number;
  volleys: Volley[];
  /** Where the pirate is: it moves to `lane` at `at`. */
  path: RunThing[];
  /** Breaks between waves (ms): the pirate holds fire for BREAK_MS and a laser charge can be topped up. */
  breaks: number[];
  /** The lasers auto-fire every `autoEvery` ms, `autoDmg` a hit (0: no lasers). */
  autoEvery: number;
  autoDmg: number;
  /** A beam can be fired at most every `beamGap` ms. */
  beamGap: number;
  /** A full laser shot (a beam on a full charge). */
  full: number;
  /** Rust-Beard's three phases (F.6), and Queen Cutlass's (A.4). */
  boss: boolean;
  /** Which boss, for the pictures. */
  who?: 'rustbeard' | 'cutlass';
  /** The Phantom (A.3): times it fades out (from, to ms). Laser hits only land while it shows. */
  hidden?: [number, number][];
  /** A pirate armada (A.3): the hull left when the 2nd and 3rd ship arrive (the browser shows "Ship 2 of 3"). */
  armada?: [number, number];
}

export const BREAK_MS = 3000;
export const WARN_MS = 900;
export const WARN_MS_SLOW = 1400;
const AUTO_EVERY = 600;
const BEAM_GAP = 1500;

/** The lasers in a fight: the ship's own plus any lent (Commander Vex's Navy laser). */
const powerIn = (t: Trader, fight: Fight): number => Math.floor(((laserPower(t) + (fight.lent ?? 0)) * (fight.flare ? FLARE_LASER_PCT : 100)) / 100);

export function dogfightPlan(t: Trader, fight: Fight): DogfightPlan {
  const random = seededRandom(`trader-dogfight:${fight.seed}`);
  const pirate = PIRATE_TIERS[fight.tier];
  const boss = fight.boss === 'rustbeard' || fight.boss === 'cutlass';
  const style = fight.style ?? wantedById(fight.wanted)?.style;
  const ms = fight.tier >= 2 ? 45_000 : 40_000;
  const breaks = [1, 2, 3].map((i) => Math.round((ms * i) / 4));
  const inBreak = (at: number): boolean => breaks.some((b) => at >= b - 500 && at < b + BREAK_MS);
  const path: RunThing[] = [{ at: 0, lane: 1 }];
  const [still, more] = style === 'zigzag' ? [700, 800] : [1300, 1700];
  for (let at = 1200 + Math.floor(random() * 1500); at < ms; at += still + Math.floor(random() * more)) {
    const prev = path[path.length - 1].lane;
    path.push({ at, lane: ((prev + 1 + Math.floor(random() * 2)) % LANES) as Lane });
  }
  const laneAt = (at: number): Lane => [...path].reverse().find((p) => p.at <= at)?.lane ?? 1;
  const gap = fight.tier >= 2 ? 2500 : fight.tier === 1 ? 2800 : 3200;
  const times: number[] = [];
  for (let at = 2500; at < ms - 500; at += gap + Math.floor(random() * 600)) if (!inBreak(at)) times.push(at);
  // Undodged, all the volleys come to about 1.3 times what six turn-based rounds would hit for.
  const each = (2.6 * pirate.power) / Math.max(1, times.length);
  const volleys: Volley[] = times.map((at) => {
    const kind = shotKind(random, fight.tier, true, style);
    const hit = Math.max(1, Math.round(each * (0.75 + random() * 0.5)));
    // Minefield Mo: every second shot is a mine instead, dropped in a lane the pirate is not in.
    if (style === 'mines' && random() < 0.5) return { at, kind: 'normal' as Shot, lane: ((laneAt(at) + 1 + Math.floor(random() * 2)) % LANES) as Lane, dmg: hit, mine: true };
    return { at, kind, lane: laneAt(at), dmg: shotDamage(kind, hit) };
  });
  // The Phantom fades out for 1.5 to 2.5 s every 4 to 5 s.
  const hidden: [number, number][] = [];
  if (style === 'phantom') for (let at = 3000 + Math.floor(random() * 1000); at < ms; at += 4000 + Math.floor(random() * 1000)) hidden.push([at, at + 1500 + Math.floor(random() * 1000)]);
  if (boss) {
    // Phase 3: two scrappy raiders join in from 60% of the way through, small shots at a random lane.
    const small = Math.max(1, Math.round((2.6 * PIRATE_TIERS[0].power) / 14));
    for (let at = Math.round(ms * 0.6); at < ms - 500; at += 1900 + Math.floor(random() * 700)) {
      if (!inBreak(at)) volleys.push({ at, kind: 'normal', lane: lane(random), dmg: small, raider: true });
    }
    volleys.sort((a, b) => a.at - b.at);
  }
  const power = powerIn(t, fight);
  return {
    ms, volleys, path, breaks, autoEvery: AUTO_EVERY, autoDmg: power > 0 ? Math.max(1, Math.round(power * 0.1)) : 0, beamGap: BEAM_GAP, full: power * LASER_DAMAGE_MULT, boss,
    ...(hidden.length ? { hidden } : {}),
    ...(fight.boss ? { who: fight.boss } : {}),
    ...(style === 'armada' ? { armada: armadaSplits() } : {}),
  };
}

/** The Phantom is showing at `at` (ms). */
export const phantomShows = (plan: Pick<DogfightPlan, 'hidden'>, at: number): boolean => !(plan.hidden ?? []).some(([a, b]) => at >= a && at < b);

/** How long the Phantom showed in the first `ms`. */
export function shownMs(plan: Pick<DogfightPlan, 'hidden'>, ms: number): number {
  return ms - (plan.hidden ?? []).reduce((a, [from, to]) => a + Math.max(0, Math.min(to, ms) - Math.min(from, ms)), 0);
}

/** A pirate armada (A.3): two scrappy pirates then a raider, one after the other. Its whole hull and bounty. */
export const ARMADA = { hull: PIRATE_TIERS[0].hull * 2 + PIRATE_TIERS[1].hull, bounty: PIRATE_TIERS[0].bounty * 2 + PIRATE_TIERS[1].bounty } as const;
/** The hull left when ship 2 and ship 3 arrive. */
export const armadaSplits = (): [number, number] => [ARMADA.hull - PIRATE_TIERS[0].hull, PIRATE_TIERS[1].hull];
/** Which armada ship (1 to 3) is fighting, from the hull left. */
export const armadaShip = (hullLeft: number): 1 | 2 | 3 => (hullLeft > armadaSplits()[0] ? 1 : hullLeft > armadaSplits()[1] ? 2 : 3);

/** Rust-Beard's phase from his hull: 1 shields up (lasers do half), 2 engines open (beams double), 3 last stand. */
export const bossPhase = (pirateHull: number, maxHull: number): 1 | 2 | 3 => (pirateHull > (maxHull * 2) / 3 ? 1 : pirateHull > maxHull / 3 ? 2 : 3);

// ---------------------------------------------------------------------------------------------
// F.4 The flee chase
// ---------------------------------------------------------------------------------------------

export interface ChasePlan {
  ms: number;
  /** The pirate's shots from behind. */
  shots: Volley[];
  rocks: RunThing[];
  /** When the boost question opens (ms). A right answer cuts the rest of the chase short. */
  boostAt: number;
}

/** A boost cuts the chase to this share of its length. */
export const BOOST_PCT = 70;

/** The chase after fleeing: short in a quick ship (a Flea), long in a slow one (a Termite). */
export function chasePlan(seed: string, ship: number, tier: number, boosted: boolean): ChasePlan {
  const random = seededRandom(`trader-chase:${seed}`);
  const full = 8000 + (100 - SHIPS[ship].fleePct) * 180;
  const ms = boosted ? Math.round((full * BOOST_PCT) / 100) : full;
  const per = Math.max(1, Math.round(PIRATE_TIERS[tier].power * 0.35));
  const shots: Volley[] = [];
  for (let at = 2000; at < full - 600; at += 1500 + Math.floor(random() * 500)) {
    const kind: Shot = random() < 0.25 ? 'big' : 'normal';
    if (at < ms - 600) shots.push({ at, kind, lane: lane(random), dmg: shotDamage(kind, per) });
  }
  const rocks: RunThing[] = [];
  for (let at = 2600; at < ms - 800; at += 1600 + Math.floor(random() * 900)) rocks.push({ at, lane: lane(random) });
  return { ms, shots, rocks, boostAt: 3500 };
}

// ---------------------------------------------------------------------------------------------
// The server's check of a real-time fight (F.3, F.4, F.5, F.6)
// ---------------------------------------------------------------------------------------------

/**
 * A hit on the pirate in a dogfight (the browser shows it with this too, so both agree): their shield soaks it first.
 * Rust-Beard (F.6): in phase 1 his shields are up (auto-fire does half), in phase 2 his engines are open (beams double).
 */
export function hitPirate(p: { pirateHull: number; pirateShield: number }, plan: Pick<DogfightPlan, 'boss'>, maxHull: number, amount: number, beam: boolean): void {
  let dmg = amount;
  if (plan.boss) {
    const phase = bossPhase(p.pirateHull, maxHull);
    if (phase === 1 && !beam) dmg = Math.floor(dmg / 2);
    if (phase === 2 && beam) dmg *= 2;
  }
  const soaked = Math.min(p.pirateShield, dmg);
  p.pirateShield -= soaked;
  p.pirateHull = Math.max(0, p.pirateHull - (dmg - soaked));
}

/**
 * What the browser says happened in a dogfight. `events` lists, in order, each auto-fire hit ('h'), beam fired ('b'),
 * Lock-on missile ('m'), EMP pulse ('e') and Decoy ('d'). `taken` is the damage the ship took (after its own shield taps).
 * `fled`: the pupil fled at `ms` and flew the chase, taking `taken` on the way.
 */
export interface LiveReport {
  ms: number;
  events: string;
  taken: number;
  fled?: { taken: number };
}

const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, Number.isFinite(n) ? n : lo));

/** The damage the pirate's shots in `list` could do, and the floor the browser can't report below. */
function takenRange(list: readonly Volley[], decoy: boolean): { max: number; floor: number } {
  const dmgs = list.map((v) => v.dmg).sort((a, b) => b - a);
  if (decoy) dmgs.shift();
  const max = dmgs.reduce((a, b) => a + b, 0);
  const main = list.filter((v) => !v.raider).map((v) => v.dmg).sort((a, b) => b - a);
  if (decoy) main.shift();
  const floor = Math.floor((main.reduce((a, b) => a + b, 0) * DAMAGE_FLOOR_PCT) / 100);
  return { max, floor: Math.min(floor, max) };
}

/**
 * Plays a real-time fight's report against its plan and gives the fight with its outcome: won, fled, robbed (time ran
 * out), destroyed, or knocked (a gentle quest fight). Whatever the report says, hits can't come faster than the lasers
 * fire, beams can't outnumber the charges, and damage taken can't go below DAMAGE_FLOOR_PCT of the shots that were fired.
 */
export function settleLive(t: Trader, fight: Fight, report: LiveReport, mathsOff = false): Fight {
  const plan = dogfightPlan(t, fight);
  const pirate = PIRATE_TIERS[fight.tier];
  const next: Fight = { ...fight, round: fight.round + 1, log: [], used: [...(fight.used ?? [])] };
  const ms = Math.round(clamp(report.ms, 0, plan.ms));
  // Maths off: every charge is full, the store and all its top-ups.
  const bank = mathsOff ? Array.from({ length: bankMax(t) }, () => 100) : fight.bank ?? [];
  // The Phantom: auto-fire only lands while it shows.
  const autoMax = plan.autoDmg > 0 ? Math.floor(shownMs(plan, ms) / plan.autoEvery) + 1 : 0;
  const beamMax = Math.min(bank.length, Math.floor(ms / plan.beamGap) + 1);
  let hits = 0;
  let beams = 0;
  let decoy = false;
  const owns = (id: 'missile' | 'emp' | 'decoy'): boolean => (t.specials ?? []).includes(id) && !next.used!.includes(id);
  const maxHull = fight.style === 'armada' || fight.boss === 'cutlass' ? Math.max(pirate.hull, fight.pirateHull) : pirate.hull;
  const deal = (amount: number, beam: boolean): void => hitPirate(next, plan, maxHull, amount, beam);
  for (const ev of String(report.events ?? '').slice(0, 600)) {
    if (next.pirateHull <= 0) break;
    if (ev === 'h' && hits < autoMax) {
      hits += 1;
      deal(plan.autoDmg, false);
    } else if (ev === 'b' && beams < beamMax) {
      deal(Math.floor((plan.full * bank[beams]) / 100), true);
      beams += 1;
    } else if (ev === 'm' && owns('missile') && plan.full > 0) {
      next.used!.push('missile');
      deal(Math.floor(plan.full / 2), false);
    } else if (ev === 'e' && owns('emp')) {
      next.used!.push('emp');
      next.pirateShield = 0;
    } else if (ev === 'd' && owns('decoy')) {
      next.used!.push('decoy');
      decoy = true;
    }
  }
  const won = next.pirateHull <= 0;
  const takeHit = (amount: number): void => {
    const soaked = Math.min(next.shield, amount);
    next.shield -= soaked;
    next.hull -= amount - soaked;
  };
  const fired = plan.volleys.filter((v) => v.at <= ms);
  const range = takenRange(fired, decoy);
  takeHit(Math.round(clamp(report.taken, range.floor, range.max)));
  next.log.push(`You landed ${hits} laser hit${hits === 1 ? '' : 's'} and ${beams} beam${beams === 1 ? '' : 's'}.`);
  if (won) {
    next.hull = Math.max(1, next.hull);
    next.outcome = 'won';
    next.log.push('The pirates are beaten!');
    return next;
  }
  if (next.hull > 0 && report.fled) {
    const chase = chasePlan(fight.seed, t.ship, fight.tier, fight.boost === true);
    const c = takenRange(chase.shots, false);
    const rockMax = chase.rocks.length * RUN_ROCK_DAMAGE;
    takeHit(Math.round(clamp(report.fled.taken, c.floor, c.max + rockMax)));
    if (next.hull > 0) {
      next.outcome = 'fled';
      next.log.push('You reached the warp gate. You got away!');
      return next;
    }
  }
  if (next.hull <= 0) {
    next.hull = 0;
    next.outcome = fight.gentle ? 'knocked' : 'destroyed';
    next.log.push(fight.gentle ? 'They knocked your ship about, but they took nothing. The pirate ship is still there.' : 'Your ship is wrecked. The escape pod works!');
    return next;
  }
  next.outcome = fight.gentle ? 'knocked' : 'robbed';
  next.log.push(fight.gentle ? 'The pirate ship dodged away. It is still there, so you can try again.' : 'Time ran out. The pirates grab some cargo and go.');
  return next;
}
