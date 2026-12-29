/**
 * KleptoKitty (id `klepto`): every tuning number in one place (docs/KLEPTO-PLAN.md).
 *
 * A "heist" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (a second chance when the cat is caught, extra
 * time when the clock runs out, cracking the safe after a mansion, buying a look in the Wardrobe), each a question from
 * the pupil's own maths focus, made and marked by the server (way A). When the last one is answered the heist is finished:
 * points, quests and achievements count it, and the next maths moment starts a new heist.
 */

/** Maths moments in one heist (about 3 to 6 mansions of play). */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a heist, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: the cat's stash, looks and best runs): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 50_000;

/** Seconds on the clock in every mansion (as in the original game). */
export const LEVEL_SECONDS = 30;
/** Seconds a right "extra time" answer adds (the game itself adds them: src/games/klepto/heist). */
export const CLOCK_SECONDS = 10;
/** A right "crack the safe" answer multiplies the loot taken from that mansion into the stash by this. */
export const SAFE_MULTIPLIER = 2;
/**
 * Diamonds each piece of loot adds to the stash. Was 10 (the original game's score) until 30 Dec 2026 NZ: a mansion then
 * paid 130 to 440 diamonds with the safe, so every hat was bought in about ten escapes (James: "the economy needs fixing").
 * Now a mansion pays about 13 to 44, and all ten hats take about 45 escapes (src/games/klepto/heist/stash.ts LOOKS).
 */
export const LOOT_VALUE = 1;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['life', 'clock', 'safe', 'shop'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  life: 'Nine lives!',
  clock: 'Extra time!',
  safe: 'Crack the safe!',
  shop: 'Buy it!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  life: 'Answer right to slip away and carry on from your last spot.',
  clock: `Answer right for ${CLOCK_SECONDS} more seconds.`,
  safe: `Answer right to double the loot from this mansion.`,
  shop: 'Answer right to buy it. A wrong answer keeps your diamonds.',
};
