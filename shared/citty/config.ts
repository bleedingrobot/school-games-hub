/**
 * Citty (id `citty`): the server's tuning numbers (docs/CITTY-PLAN.md). The story's own rules (spells, monsters, bosses)
 * are in rules.ts; they decide nothing that counts.
 *
 * An "adventure" (called a visit in the code, as in Cozy Island) is VISIT_QUESTIONS spell casts, each a question from the
 * pupil's own maths focus, made and marked by the server (way A). When the last one is answered the adventure is finished:
 * points, quests and achievements count it, and the next cast starts a new adventure.
 */

/** Questions in one adventure (a Charged spell uses 2, Overcharged 3). */
export const VISIT_QUESTIONS = 8;

/** Points for finishing an adventure, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The story save (chapter, monsters beaten, shards, locks, sparks, looks): a plain object no bigger than this (bytes of JSON). */
export const MAX_STORY_BYTES = 30_000;

/** Adventures (maths sets of spell casts) a pupil can start each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no
 *  limit on Unlimited today. The game counts them in its story save (day); the server sends the allowance. */
export const ADVENTURES_A_DAY = 10;

/** The kinds of maths moment, as the server tallies them. */
export const ACTIVITIES = ['dummy', 'monster', 'boss', 'lock', 'lumia'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);
