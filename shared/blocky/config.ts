/**
 * Blocky Survivors (id `blocky`): every tuning number in one place (docs/BLOCKY-PLAN.md).
 *
 * A "power set" (a visit, in the code) is VISIT_QUESTIONS maths moments: the Power crate that fills while you play, a
 * Second wind when your hero falls, and Double chest! after picking up a boss chest. Each is a question from the pupil's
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

/** Seconds of play (a run going, no pause, card or question up) to fill the Power crate. */
export const CRATE_SECONDS = 90;
/** How long the Double chest! offer waits for a tap (seconds). */
export const CHEST_OFFER_SECONDS = 9;

/** The three maths moments, as the game names them. */
export const ACTIVITIES = ['crate', 'revive', 'chest'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  crate: 'Power crate!',
  revive: 'Second wind!',
  chest: 'Double chest!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  crate: 'Answer right for a bonus power-up card.',
  revive: 'Answer right to jump back up with full health.',
  chest: 'Answer right to open the chest again.',
};

/** New runs a pupil can start each NZ day (James, 21 Dec 2026: "a few weeks out of each game"); twice on a Double Turns
 *  Day, no limit on Unlimited today. The game page counts them in the pupil's own save; the server sends the allowance. */
export const RUNS_A_DAY = 10;
