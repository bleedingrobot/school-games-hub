/**
 * Malina's tuning numbers (docs/MALINA-PLAN.md), all in one place. Metres, seconds, and the bush's health out of 100.
 * After a change run `node scripts/malina-sim.mjs`: it plays every battle and says which got too hard or too easy.
 */

// ------------------------------------------------------------ the nibblers

export type FoeKind = 'nib' | 'ant' | 'moth' | 'snail' | 'gnaw' | 'jelly' | 'blob' | 'boar' | 'gold' | 'baron' | 'queen' | 'shell' | 'toad' | 'frost';

export interface FoeRule {
  name: string;
  hp: number;
  /** Metres a second. */
  speed: number;
  /** What each bite takes from the bush (a bite a second). */
  bite: number;
  /** Berries for each of the two when it is sent home. */
  pay: number;
  /** How much of a wave's budget it uses. */
  cost: number;
  /** How wide it is, for being hit and drawn. */
  r: number;
  /** The first battle it turns up in. */
  from: number;
  flies?: boolean;
  /** A hard shell: Pea Poppers and Storm Bells do this share. */
  shell?: number;
  /** Stamps the ground (heroes should step out of the ring): every so many seconds, and how wide. */
  stamp?: [every: number, r: number];
  /** Calls others: every so many seconds, what and how many. */
  calls?: [every: number, kind: FoeKind, n: number];
  /** Chills the nearest tower: every so many seconds, for how long. */
  chills?: [every: number, secs: number];
  boss?: boolean;
}

export const FOES: Record<FoeKind, FoeRule> = {
  nib: { name: 'Nibbler', hp: 22, speed: 1.75, bite: 2, pay: 3, cost: 3, r: 0.5, from: 1 },
  ant: { name: 'Dash Ant', hp: 15, speed: 3.1, bite: 1.5, pay: 3, cost: 3, r: 0.45, from: 2 },
  moth: { name: 'Fuzzy Moth', hp: 24, speed: 2.2, bite: 2, pay: 4, cost: 4, r: 0.5, from: 4, flies: true },
  snail: { name: 'Tough Snail', hp: 92, speed: 1.05, bite: 5, pay: 9, cost: 10, r: 0.75, from: 5, shell: 0.5 },
  gnaw: { name: 'Gnaw Beaver', hp: 55, speed: 1.7, bite: 3, pay: 7, cost: 8, r: 0.65, from: 8 },
  jelly: { name: 'Wobble Jelly', hp: 48, speed: 1.4, bite: 3, pay: 5, cost: 8, r: 0.7, from: 10 },
  blob: { name: 'Jelly Blob', hp: 16, speed: 2.1, bite: 1, pay: 2, cost: 2, r: 0.4, from: 99 },
  boar: { name: 'Stampy Boar', hp: 150, speed: 1.5, bite: 6, pay: 14, cost: 16, r: 0.9, from: 14, stamp: [6, 2.3] },
  gold: { name: 'Golden Beetle', hp: 60, speed: 2.5, bite: 0, pay: 10, cost: 0, r: 0.55, from: 1 },
  baron: { name: 'Baron Beetle', hp: 800, speed: 0.85, bite: 12, pay: 60, cost: 0, r: 1.5, from: 6, boss: true, stamp: [5.5, 2.8] },
  queen: { name: 'Queen Moth', hp: 850, speed: 0.95, bite: 10, pay: 60, cost: 0, r: 1.5, from: 12, boss: true, flies: true, calls: [7, 'moth', 2] },
  shell: { name: 'Sir Shell', hp: 1100, speed: 0.75, bite: 14, pay: 70, cost: 0, r: 1.7, from: 18, boss: true, shell: 0.6, calls: [8, 'nib', 3], stamp: [7, 3] },
  toad: { name: 'Lava Toad', hp: 1300, speed: 0.95, bite: 14, pay: 80, cost: 0, r: 1.7, from: 24, boss: true, stamp: [4, 3.2] },
  frost: { name: 'Old Frost', hp: 1600, speed: 0.8, bite: 16, pay: 100, cost: 0, r: 1.8, from: 30, boss: true, chills: [6, 4], calls: [10, 'ant', 4], stamp: [8, 3.2] },
};
export const FOE_KINDS = Object.keys(FOES) as FoeKind[];

// ------------------------------------------------------------ the towers

export type TowerKind = 'pea' | 'melon' | 'fern' | 'pepper' | 'storm';
export interface TowerRule {
  name: string;
  /** A few words on its card. */
  what: string;
  cost: number;
  range: number;
  /** Seconds between shots. */
  every: number;
  hit: number;
  /** Metres of splash. */
  splash?: number;
  /** Slows what it hits: how much (0 to 1), for how long. */
  slow?: [number, number];
  /** How many it hits at once. */
  many?: number;
  /** Hits flying ones. */
  air: boolean;
  /** Goes on hurting: hit a second, for how long. */
  burn?: [number, number];
  /** Shells don't stop it. */
  cracks?: boolean;
  /** The first battle it can be built in. */
  from: number;
}
export const TOWERS: Record<TowerKind, TowerRule> = {
  pea: { name: 'Pea Popper', what: 'Quick peas, one at a time', cost: 60, range: 6.6, every: 0.5, hit: 6, air: true, from: 1 },
  melon: { name: 'Melon Lobber', what: 'Big splats. Can’t reach flyers', cost: 100, range: 7.4, every: 2.2, hit: 24, splash: 2.1, air: false, cracks: true, from: 1 },
  fern: { name: 'Frost Fern', what: 'Slows everyone near', cost: 80, range: 5.4, every: 0.9, hit: 4, many: 6, slow: [0.45, 1.6], air: true, cracks: true, from: 3 },
  pepper: { name: 'Pepper Pot', what: 'Hot puffs. Good on shells', cost: 90, range: 4.6, every: 1, hit: 9, many: 5, burn: [5, 3], air: false, cracks: true, from: 5 },
  storm: { name: 'Storm Bell', what: 'Lightning that jumps', cost: 150, range: 7, every: 1.7, hit: 22, many: 4, air: true, from: 9 },
};
export const TOWER_KINDS = Object.keys(TOWERS) as TowerKind[];
export const TOP_LEVEL = 3;
export const LEVEL_HIT = [1, 1.75, 2.8] as const;
export const LEVEL_RANGE = [0, 0.7, 1.4] as const;
/** Going up costs this share of the price. */
export const LEVEL_COST = [0, 0.8, 1.3] as const;
export const SELL_BACK = 0.7;
export const upCost = (k: TowerKind, to: number) => Math.round((TOWERS[k].cost * LEVEL_COST[to - 1]) / 5) * 5;
/** A beaver's gnawing and a hero's mending, out of 100 a second. */
export const GNAW = 9;
export const MEND = 28;
export const MEND_REACH = 2.6;
export const GNAW_REACH = 3.4;

// ------------------------------------------------------------ the heroes

export const HERO_SPEED = 5.2;
export const HERO_R = 0.45;
export const HEARTS = 3;
/** Dizzy until this many seconds go by, or a friend stands near for HELP_SECS. */
export const DIZZY_SECS = 9;
export const HELP_SECS = 1;
export const HELP_REACH = 1.9;
/** After being bumped nothing hurts for a moment. */
export const SAFE_SECS = 1.6;
export const BUILD_REACH = 2.7;
export const TOWER_R = 0.85;
export const BUSH_R = 1.5;

/** What a hero swats with. `reach` metres, `many` at most at once, `every` seconds, `push` metres back along the path. */
export interface ToolRule { name: string; what: string; stars: number; hit: number; every: number; reach: number; many: number; push: number; stun?: number; slow?: number; shot?: boolean; splash?: number }
export const TOOLS: readonly ToolRule[] = [
  { name: 'Broom', what: 'Sweeps a few back', stars: 0, hit: 12, every: 0.55, reach: 2.3, many: 3, push: 0.5 },
  { name: 'Big Spoon', what: 'Bonks one, hard', stars: 4, hit: 24, every: 0.6, reach: 2.1, many: 1, push: 0.6 },
  { name: 'Bubble Wand', what: 'Bubbles from far away', stars: 9, hit: 12, every: 0.6, reach: 6, many: 1, push: 0, shot: true },
  { name: 'Feather Duster', what: 'Very quick tickles', stars: 15, hit: 7, every: 0.26, reach: 2.1, many: 2, push: 0.1 },
  { name: 'Umbrella', what: 'Whoosh! A big push', stars: 22, hit: 12, every: 0.8, reach: 2.6, many: 5, push: 1.6 },
  { name: 'Frying Pan', what: 'Bong! Makes them stop', stars: 30, hit: 24, every: 0.95, reach: 2.2, many: 3, push: 0.2, stun: 0.8 },
  { name: 'Snow Shaker', what: 'Slows all around you', stars: 39, hit: 11, every: 0.6, reach: 2.9, many: 6, push: 0, slow: 1.4 },
  { name: 'Water Balloon', what: 'A splash from far away', stars: 49, hit: 17, every: 0.95, reach: 6.2, many: 1, push: 0.3, shot: true, splash: 1.7 },
  { name: 'Big Drum', what: 'Boom! Hits all around you', stars: 61, hit: 22, every: 0.85, reach: 3, many: 8, push: 0.7 },
  { name: 'Golden Rake', what: 'The best tool in the garden', stars: 75, hit: 26, every: 0.6, reach: 2.7, many: 5, push: 0.7 },
];

/** The Berry Burst, charged by a right answer. Two bursts close together make a Team Burst over the whole garden. */
export const BURST = { hit: 55, reach: 5, stun: 1.6, keep: 2 } as const;
export const TEAM_BURST = { hit: 70, stun: 3, secs: 3.5, heal: 8 } as const;

// ------------------------------------------------------------ a battle

/** Berries each to start with, and what 0, 1 or 2 right answers add for the one who answered. */
export const START_BERRIES = 130;
export const RIGHT_BERRIES = [0, 50, 75] as const;
export const WAVE_BERRIES = 24;
/** Seconds to build before the first wave and between waves; both pressing Ready skips the rest for berries. */
export const FIRST_REST = 24;
export const REST = 13;
export const SKIP_BERRIES = 1.5;
/** Golden Beetles in a battle, each worth one golden berry. */
export const GOLDS = 3;
/** The bush at least this healthy at the end wins the second star. */
export const WELL = 75;
/** One right answer from either brings the bush back once a battle, with this much. */
export const SAVED_BUSH = 45;
/** The most waves in one Long Night, and how often it stops for questions. */
export const NIGHT_WAVES = 40;
export const NIGHT_STOP = 4;
/** After losing the same battle, nibblers have this much less health, up to three times. */
export const EASE = 0.1;
export const MOST_FOES = 42;

/**
 * How tough each battle's nibblers are beside the plain sum below, so a path that is easy to guard isn't a walkover. Found by
 * playing: about half of what two computers can beat at the start, up to four fifths by the last battle.
 */
const TOUGH = [1.1, 1.25, 1.4, 1.5, 1.6, 1.52, 2.3, 1.91, 2.3, 2.3, 1.39, 1.24, 1.55, 2.3, 2.3, 1.5, 2.3, 0.86, 2.3, 2.3, 0.8, 2.3, 1.77, 0.78, 2.3, 1.68, 1.46, 2.3, 1.5, 0.86];
/** Health of the nibblers in a battle's wave (both counted from 1). */
export const foeHealth = (lv: number, wave: number) => TOUGH[lv - 1] * (1.12 + (lv - 1) * 0.062) * (1 + (wave - 1) * 0.12);
/** A boss on the Long Night is this much of one, so the night doesn't always end at the same boss. */
export const NIGHT_BOSS = 0.4;
export const nightHealth = (wave: number) => 1.4 * 1.25 ** (wave - 1);
