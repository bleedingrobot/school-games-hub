/**
 * Monster Skyway (id `skyway`): every tuning number in one place (docs/SKYWAY-PLAN.md).
 *
 * A "set" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (a Mega turbo in a race, a Star bonus before
 * the results, a new monster truck in the garage), each a question from the pupil's own maths focus, made and marked by
 * the server (way A). When the last one is answered the set is finished: points, quests and achievements count it, and
 * the next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, trucks, settings): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Monster trucks that need a right answer once their stars are in (the first is free): vendor/monster-skyway/src/core.mjs TRUCKS. */
export const TRUCKS_TO_UNLOCK = 7;

/** What a right Star bonus adds to the garage (vendor/monster-skyway/src/main.mjs STAR_BONUS). */
export const STAR_BONUS = 15;

/** How long a Mega turbo lasts, in seconds (main.mjs MEGA_TURBO_SECONDS). */
export const MEGA_TURBO_SECONDS = 6;

/** The three maths moments, as the game names them. */
export const ACTIVITIES = ['turbo', 'bonus', 'truck'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  turbo: 'Mega turbo!',
  bonus: 'Star bonus!',
  truck: 'New truck!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  turbo: 'Answer right for a long, fast turbo.',
  bonus: `Race done! Answer right for ${STAR_BONUS} extra stars.`,
  truck: 'Answer right to unlock this monster truck.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  turbo: 'MEGA TURBO!',
  bonus: `+${STAR_BONUS} stars!`,
  truck: 'New truck unlocked!',
};
