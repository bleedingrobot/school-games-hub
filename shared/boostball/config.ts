/**
 * Boost Ball's numbers, all in one place (docs/BOOSTBALL-PLAN.md). Shared by the browser, the preview and the server.
 *
 * Exports (keep stable): MATCH_SECONDS, OVERTIME_SECONDS, MATCHES_A_DAY, POINT_MATCHES_A_DAY, KICKOFF_SLOTS, PAD_SLOTS,
 * SLOTS, START_BOOST, FULL_BOOST, TURBO_SECONDS, PADS_PER_MATCH, CUPS, CupDef, QUICK_LEVELS, QuickLevel, COINS, POINTS,
 * MAX_GOALS, FINISH_TIME_SHARE, GARAGE, GarageItem, GarageKind, FREE_ITEMS, botSkillFor.
 */

/** Match length in seconds of play (the clock stops for questions, goals and replays). */
export const MATCH_SECONDS = 180;
/** Golden-goal overtime after a draw, at most this long; then the match ends as a draw. */
export const OVERTIME_SECONDS = 60;

/** League or quick matches a pupil may start in an NZ day (free play is always open and has no limit). */
export const MATCHES_A_DAY = 8;
/** Finished matches a day that earn hub points. */
export const POINT_MATCHES_A_DAY = 8;

/** Question slots kept with a match: 0..15 are kickoffs (in order), 16..23 are maths pads (in order). */
export const KICKOFF_SLOTS = 16;
export const PAD_SLOTS = 8;
export const SLOTS = KICKOFF_SLOTS + PAD_SLOTS;

/** Boost at a kickoff: normal, and after a right kickoff answer. */
export const START_BOOST = 33;
export const FULL_BOOST = 100;
/** A right answer at a maths pad: boost never runs out for this long. */
export const TURBO_SECONDS = 8;
/** Maths pads that appear in a match (at these seconds of match clock gone). */
export const PADS_PER_MATCH = 4;
export const PAD_TIMES = [25, 70, 115, 150] as const;

export interface CupDef {
  /** 1..4 */
  n: number;
  id: 'rookie' | 'town' | 'city' | 'champions';
  name: string;
  /** Cars a side. */
  size: 1 | 2 | 3;
  /** The computer players' skill in round 1 (Kickoff's bot skill, 0..1); each round adds ROUND_STEP. */
  skill: number;
  rounds: number;
  /** One line for the cup road. */
  blurb: string;
}

export const ROUND_STEP = 0.05;

export const CUPS: readonly CupDef[] = [
  { n: 1, id: 'rookie', name: 'Rookie Cup', size: 1, skill: 0.15, rounds: 3, blurb: 'One against one. Learn to drive, boost and score.' },
  { n: 2, id: 'town', name: 'Town Cup', size: 2, skill: 0.3, rounds: 3, blurb: 'Two against two, with a team-mate.' },
  { n: 3, id: 'city', name: 'City Cup', size: 3, skill: 0.45, rounds: 3, blurb: 'Three against three. Pass, block and boost.' },
  { n: 4, id: 'champions', name: 'Champions Cup', size: 3, skill: 0.6, rounds: 3, blurb: 'The best computer teams. Win this to be champion!' },
];

/** The computer players' skill for a cup round (round 0..2). */
export function botSkillFor(cup: CupDef, round: number): number {
  return Math.min(0.9, cup.skill + ROUND_STEP * Math.max(0, Math.min(cup.rounds - 1, round)));
}

/** Quick match levels; each opens when that cup is reached. */
export interface QuickLevel {
  id: 'easy' | 'medium' | 'hard' | 'pro';
  name: string;
  skill: number;
  /** Opens once the pupil has reached this cup (1..4). */
  opensAtCup: number;
}
export const QUICK_LEVELS: readonly QuickLevel[] = [
  { id: 'easy', name: 'Easy', skill: 0.15, opensAtCup: 1 },
  { id: 'medium', name: 'Medium', skill: 0.35, opensAtCup: 2 },
  { id: 'hard', name: 'Hard', skill: 0.55, opensAtCup: 3 },
  { id: 'pro', name: 'Pro', skill: 0.75, opensAtCup: 4 },
];

export const COINS = { win: 20, draw: 10, loss: 5, goal: 3, maxGoals: 10, right: 2 } as const;
export const POINTS = { finish: 3, win: 2, cup: 5 } as const;

/** Goals one side may have in a match before the server refuses it as made up. */
export const MAX_GOALS = 30;
/** A match can't be finished sooner than this share of its length after it started (real time). */
export const FINISH_TIME_SHARE = 0.9;

export type GarageKind = 'car' | 'paint' | 'boost';
export interface GarageItem {
  id: string;
  kind: GarageKind;
  name: string;
  price: number;
  /** car: the model file in public/boostball/cars; paint: a colour; boost: the flame colours. */
  look: string;
}

export const GARAGE: readonly GarageItem[] = [
  { id: 'hatch', kind: 'car', name: 'Box Hatch', price: 0, look: 'box-hatch' },
  { id: 'sports', kind: 'car', name: 'Zoomer', price: 120, look: 'cartoon-sports' },
  { id: 'suv', kind: 'car', name: 'Big Boot', price: 160, look: 'cartoon-suv' },
  { id: 'offroad', kind: 'car', name: 'Mud Bug', price: 220, look: 'offroad' },
  { id: 'paint-blue', kind: 'paint', name: 'Team blue', price: 0, look: '#2f7bff' },
  { id: 'paint-green', kind: 'paint', name: 'Kiwi green', price: 60, look: '#3fbf4a' },
  { id: 'paint-purple', kind: 'paint', name: 'Grape', price: 60, look: '#8a4fe0' },
  { id: 'paint-gold', kind: 'paint', name: 'Gold', price: 90, look: '#f2c230' },
  { id: 'paint-pink', kind: 'paint', name: 'Bubblegum', price: 60, look: '#ff6fb5' },
  { id: 'paint-black', kind: 'paint', name: 'Midnight', price: 90, look: '#23262e' },
  { id: 'boost-fire', kind: 'boost', name: 'Fire', price: 0, look: '#ff8a1f,#ffd23a' },
  { id: 'boost-ice', kind: 'boost', name: 'Ice', price: 80, look: '#5fd0ff,#e8fbff' },
  { id: 'boost-lime', kind: 'boost', name: 'Lime', price: 80, look: '#7cff4f,#e9ffb0' },
  { id: 'boost-candy', kind: 'boost', name: 'Candy', price: 80, look: '#ff5fd2,#ffd0f0' },
  { id: 'boost-rainbow', kind: 'boost', name: 'Rainbow', price: 200, look: 'rainbow' },
];

/** Owned and fitted from the start. */
export const FREE_ITEMS = ['hatch', 'paint-blue', 'boost-fire'] as const;
