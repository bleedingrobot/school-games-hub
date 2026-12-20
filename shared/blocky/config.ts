/**
 * Blocky Survivors (id `blocky`): every tuning number in one place (docs/BLOCKY-PLAN.md).
 *
 * A "power set" (a visit, in the code) is VISIT_QUESTIONS maths moments: a question at every ASK_EVERY-th level-up (as in
 * Goblin Storm: the answer decides how many cards you pick from), a Second wind when your hero falls, and Double chest!
 * after picking up a boss chest. Each is a question from the pupil's
 * own maths focus, made and marked by the server (way A). When the last one is answered the set is finished: points,
 * quests and achievements count it, and the next maths moment starts a new set.
 */

/** Maths moments in one power set (about ten minutes of play). */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best times and sound and effects settings): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/**
 * Level-up questions, copied from Goblin Storm (shared/goblinstorm/config.ts): every ASK_EVERY-th level-up of a solo run
 * (the 2nd, 5th, 8th …) pauses for one question, at most LEVEL_ASKS_PER_RUN a run; the others go straight to the cards.
 * The answer sets how many cards you pick from. The activity is still called `crate` in the code and the database (it
 * was the Power crate before 20 Dec 2026), so the tallies and achievements carry on.
 */
export const ASK_EVERY = 3;
export const LEVEL_ASKS_PER_RUN = 14;
export const LEVEL_CARDS = { wrong: 2, right: 3, quick: 4 } as const;
/** Level-up number (0 = the first) asks a question? */
export const asksAtLevelUp = (levelUp: number): boolean => levelUp % ASK_EVERY === ASK_EVERY - 1;
/** How long the Double chest! offer waits for a tap (seconds). */
export const CHEST_OFFER_SECONDS = 9;

/** The three maths moments, as the game names them. */
export const ACTIVITIES = ['crate', 'revive', 'chest'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  crate: 'Level up!',
  revive: 'Second wind!',
  chest: 'Double chest!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  crate: 'Right: pick from 3 cards. Quick and right: 4. Wrong: 2.',
  revive: 'Answer right to jump back up with full health.',
  chest: 'Answer right to open the chest again.',
};
