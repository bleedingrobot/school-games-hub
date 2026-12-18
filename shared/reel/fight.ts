/**
 * The line-tension fight. Ported from Tidewater's CatchMinigame.js (MIT, see TIDEWATER-LICENSE.md): hold to reel, keep the
 * tension in the green band so the fish tires, ease off when it surges. Changed so the browser and the server get the same fight
 * (docs/plans/reel/CONTRACT.md "Determinism"): fixed 1/30 s steps, surges from a seeded generator, only + - * / and Math.sqrt
 * (Tidewater's `1 - exp(-dt k)` smoothing is a number per step, `pow(x, 0.55)` is `sqrt(x)`, `pow(x, 0.35)` is `sqrt(sqrt(x))`).
 *
 * Exports (keep stable): FightStats, FightOpts, FightEvent, FightOutcome, FightState, newFight(bite, stats, opts),
 * stepFight(state, reeling), encodeInputs(reels), decodeInputs(text), replayFight(bite, stats, opts, inputs), LEGEND_MOVES.
 */
import { DT, FIGHT, FIRST_TRIP, GENTLE, MAX_FIGHT_STEPS, MAX_INPUT_TEXT } from './config';
import type { Bite } from './bites';
import { FISH, kindOf } from './fish';
import { makeRng } from './rng';

export interface FightStats {
  /** Breaking strength of the line, kg. */
  lineKg: number;
  /** Metres of line wound in each second of reeling. */
  reelSpeed: number;
  /** The green band of tension. */
  band: [number, number];
}

export interface FightOpts {
  /** Gentle: a wide green band, more slack allowed, the line never snaps. */
  gentle: boolean;
  /** The guided first fish: it pulls gently and can never snap the line or get away. */
  safe: boolean;
}

/** 'special': a legend's big move (every third surge is longer and harder: LEGEND_MOVES names it). */
export type FightEvent = 'surge' | 'jump' | 'snap' | 'escape' | 'caught' | 'special';
export type FightOutcome = 'caught' | 'snapped' | 'escaped';

export interface FightState {
  /** 0..1+; 1 is the breaking point. */
  tension: number;
  /** Metres from the rod. */
  distance: number;
  /** 1 fresh, 0 worn out. */
  stamina: number;
  /** 0..1: how hard it is surging now. */
  surge: number;
  band: [number, number];
  /** Steps taken. */
  steps: number;
  state: 'fighting' | FightOutcome;
  /** What happened in the last step (for sounds and splashes). */
  events: FightEvent[];
  // Inside the fight:
  power: number;
  staminaMax: number;
  reelSpeed: number;
  maxDistance: number;
  slack: number;
  overload: number;
  slackLimit: number;
  neverSnaps: boolean;
  neverEscapes: boolean;
  /** The fish can't take all the line (Gentle and the guided first fish). */
  neverSpools: boolean;
  jumpy: boolean;
  jumped: boolean;
  nextSurge: number;
  surgeLeft: number;
  /** A legend: every third surge is a special move. */
  legend: boolean;
  surges: number;
  special: boolean;
  rng: () => number;
}

/** What each legend's special move is called (the browser shows it; the fight is the same for all). */
export const LEGEND_MOVES: Partial<Record<string, string>> = {
  goldie: 'Golden tail slap!', ghosteel: 'Ghost twist!', moonfish: 'Moon dive!', kingkahawai: 'King leap!', bertha: 'Wreck dash!',
};

export function newFight(bite: Bite, stats: FightStats, opts: FightOpts): FightState {
  const f = FISH[bite.fish];
  const kg = bite.grams / 1000;
  const rng = makeRng(bite.fightSeed);
  let power = Math.min(FIGHT.maxPower, (0.25 + 0.75 * f.fight) * Math.sqrt(kg / Math.max(stats.lineKg * 0.5, 0.2)));
  if (opts.safe) power = Math.min(power, FIRST_TRIP.safePower);
  const staminaMax = f.stamina * Math.sqrt(Math.sqrt(Math.max(kg / f.kg[1], 0.15)));
  const distance = FIGHT.startDistance;
  return {
    tension: 0.3, distance, stamina: 1, surge: 0,
    band: opts.gentle ? [GENTLE.band[0], GENTLE.band[1]] : [stats.band[0], stats.band[1]],
    steps: 0, state: 'fighting', events: [],
    power, staminaMax, reelSpeed: stats.reelSpeed, maxDistance: Math.max(FIGHT.startDistance + 45, 60),
    slack: 0, overload: 0, slackLimit: opts.gentle || opts.safe ? GENTLE.slackSeconds : FIGHT.slackSeconds,
    neverSnaps: opts.gentle || opts.safe, neverEscapes: opts.safe, neverSpools: opts.gentle || opts.safe, jumpy: f.fight >= 0.4, jumped: false,
    nextSurge: 1.2 + rng() * 2, surgeLeft: 0, legend: kindOf(bite.fish) === 'legend', surges: 0, special: false, rng,
  };
}

/** One 1/30 s step. */
export function stepFight(s: FightState, reeling: boolean): FightState['state'] {
  s.events = [];
  if (s.state !== 'fighting') return s.state;
  s.steps++;
  const tired = 1 - s.stamina;

  // Surges: sudden runs, rarer and weaker as the fish tires.
  s.nextSurge -= DT;
  if (s.nextSurge <= 0 && s.surgeLeft <= 0) {
    s.surgeLeft = 0.8 + s.rng() * 1.2 * (1 - tired * 0.6);
    s.nextSurge = (2 + s.rng() * 3) * (1 + tired);
    s.jumped = false;
    s.events.push('surge');
    if (s.legend && ++s.surges % 3 === 0) {
      s.special = true;
      s.surgeLeft = 1.8 + s.rng() * 0.6;
      s.events.push('special');
    }
  }
  s.surgeLeft -= DT;
  if (s.surgeLeft <= 0) s.special = false;
  const surgeTarget = s.surgeLeft > 0 ? (s.special ? 1.35 : 1) : 0;
  s.surge += (surgeTarget - s.surge) * FIGHT.smoothSurge;
  if (s.jumpy && !s.jumped && s.surge > 0.8) {
    s.jumped = true;
    s.events.push('jump');
  }

  // The fish's pull and the tension it and the reel make.
  const pull = s.power * (0.35 + 0.65 * s.surge) * (1 - 0.65 * tired);
  const target = reeling ? 0.25 + pull * 0.95 + 0.25 : pull * 0.72;
  s.tension += (target - s.tension) * (reeling ? FIGHT.smoothReel : FIGHT.smoothSlack);

  // Line in or out.
  if (reeling) s.distance -= s.reelSpeed * DT * (1.15 - 0.6 * s.surge * (1 - tired));
  else s.distance += pull * 1.4 * DT;
  if (s.distance < 0) s.distance = 0;
  if (s.neverSpools && s.distance > s.maxDistance) s.distance = s.maxDistance;

  // Tiring: fastest in the green band, slowly otherwise.
  const inBand = s.tension >= s.band[0] && s.tension <= s.band[1];
  s.stamina = Math.max(0, s.stamina - (DT / s.staminaMax) * (inBand ? 1 : 0.3));

  // How it ends.
  s.overload = s.tension > 1 ? s.overload + DT : Math.max(0, s.overload - DT * 2);
  if (s.overload > FIGHT.snapSeconds && !s.neverSnaps) {
    s.state = 'snapped';
    s.events.push('snap');
  } else {
    s.slack = s.tension < FIGHT.slackBelow ? s.slack + DT : Math.max(0, s.slack - DT * 2);
    if (!s.neverEscapes && (s.slack > s.slackLimit || s.distance > s.maxDistance)) {
      s.state = 'escaped';
      s.events.push('escape');
    } else if (s.distance < FIGHT.catchDistance) {
      s.state = 'caught';
      s.events.push('caught');
    }
  }
  return s.state;
}

/**
 * The fight's inputs as text: the steps where reeling changes (start of "not reeling"), in base 36, comma separated. A fight that
 * ends while reeling ends with a last change at its length. Steps of "not reeling" at the end are left off.
 */
export function encodeInputs(reels: boolean[]): string {
  const changes: string[] = [];
  let on = false;
  for (let i = 0; i < reels.length; i++) {
    if (reels[i] !== on) {
      on = reels[i];
      changes.push(i.toString(36));
    }
  }
  if (on) changes.push(reels.length.toString(36));
  return changes.join(',');
}

/** The inputs back as one boolean per step (up to the last change), or null if the text is malformed or too long. */
export function decodeInputs(text: string): boolean[] | null {
  if (typeof text !== 'string' || text.length > MAX_INPUT_TEXT) return null;
  if (text === '') return [];
  const parts = text.split(',');
  if (parts.length % 2 !== 0) return null;
  const out: boolean[] = [];
  let prev = -1;
  let on = false;
  for (const part of parts) {
    if (!/^[0-9a-z]{1,4}$/.test(part)) return null;
    const at = parseInt(part, 36);
    if (at <= prev || at > MAX_FIGHT_STEPS) return null;
    while (out.length < at) out.push(on);
    on = !on;
    prev = at;
  }
  return out;
}

/**
 * Plays the inputs again (steps after the end of the inputs count as not reeling). It ends when the fight does; if nothing has
 * ended by MAX_FIGHT_STEPS the fish has got away. `unfinished` is never returned today (kept for the type).
 */
export function replayFight(bite: Bite, stats: FightStats, opts: FightOpts, inputs: boolean[]): { outcome: FightOutcome | 'unfinished'; steps: number } {
  const s = newFight(bite, stats, opts);
  while (s.steps < MAX_FIGHT_STEPS) {
    if (stepFight(s, inputs[s.steps] === true) !== 'fighting') return { outcome: s.state as FightOutcome, steps: s.steps };
  }
  return { outcome: 'escaped', steps: s.steps };
}
