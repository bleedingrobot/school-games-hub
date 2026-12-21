/**
 * Claw Machine (id `claw`): every tuning number in one place (docs/CLAW-PLAN.md).
 *
 * The claw machine itself (src/games/claw/machine/, from neciszhang's MIT claw3d) has no maths in it. Each go costs one
 * play coin, kept on the server. Maths comes on top, from the pupil's own focus, made and marked by the server (way A):
 * a coin top-up, a Super grip before a drop and a double-stars offer after a catch. A "coin crate" (a visit in the code)
 * is CRATE_QUESTIONS of those moments; finishing one gives points, counts for quests and achievements, and the next
 * moment starts a new crate.
 */

/** Maths moments in one coin crate. */
export const CRATE_QUESTIONS = 5;

/** Points for finishing a crate, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const CRATE_POINTS = 2;

/** The longest answer time kept (ms). */
export const MAX_ANSWER_MS = 120_000;

/** Free play coins: the wallet is filled up to this at the start of each NZ day. */
export const DAILY_COINS = 10;

/** Coins for a right answer in a coin top-up, and for a wrong one (so nobody is ever stuck). */
export const COINS_RIGHT = 3;
export const COINS_WRONG = 1;

/** The most coins a wallet can hold. */
export const MAX_COINS = 99;

export type Rarity = 'common' | 'rare' | 'hidden';
export type ToyKey = 'kiwi' | 'sheep' | 'penguin' | 'pukeko' | 'kea' | 'kakapo';

export interface ToyDef {
  key: ToyKey;
  name: string;
  rarity: Rarity;
  scale: number;
  density: number;
  /** Multiplier on the chance of slipping (heavier or slippier toys). */
  slipFactor: number;
  /** Stars for each catch. */
  stars: number;
  /** How often it turns up in the machine. */
  weight: number;
}

/** The toys in the machine, made for Games Hub (the original's dog model had no source listed). */
export const TOYS: readonly ToyDef[] = [
  { key: 'kiwi', name: 'Kiwi', rarity: 'common', scale: 1.0, density: 1.0, slipFactor: 1.0, stars: 1, weight: 30 },
  { key: 'sheep', name: 'Woolly Sheep', rarity: 'common', scale: 1.02, density: 0.9, slipFactor: 0.95, stars: 1, weight: 26 },
  { key: 'penguin', name: 'Little Blue Penguin', rarity: 'rare', scale: 0.96, density: 1.0, slipFactor: 1.15, stars: 3, weight: 15 },
  { key: 'pukeko', name: 'Pūkeko', rarity: 'rare', scale: 1.0, density: 1.05, slipFactor: 1.2, stars: 3, weight: 13 },
  { key: 'kea', name: 'Kea', rarity: 'rare', scale: 1.04, density: 1.3, slipFactor: 1.3, stars: 4, weight: 10 },
  { key: 'kakapo', name: 'Golden Kākāpō', rarity: 'hidden', scale: 1.08, density: 1.35, slipFactor: 1.45, stars: 8, weight: 6 },
];

export const TOY_KEYS = TOYS.map((t) => t.key);
export const isToy = (v: unknown): v is ToyKey => typeof v === 'string' && (TOY_KEYS as string[]).includes(v);
export const toyDef = (k: ToyKey): ToyDef => TOYS.find((t) => t.key === k) as ToyDef;

/** The three maths moments. */
export const ACTIVITIES = ['coins', 'grip', 'double'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

export const MOMENT_TITLE: Record<Activity, string> = {
  coins: 'Coin top-up',
  grip: 'Super grip!',
  double: 'Double stars!',
};

export const MOMENT_LINE: Record<Activity, string> = {
  coins: `Answer right for ${COINS_RIGHT} play coins.`,
  grip: 'Answer right and the claw holds tight. This toy can’t slip!',
  double: 'Answer right to double the stars for this toy.',
};
