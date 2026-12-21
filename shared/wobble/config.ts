/**
 * Wobble Rush (id `wobble`): every tuning number in one place (docs/WOBBLE-PLAN.md).
 *
 * A "set" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (a Turbo start before GO, a Bounce shield
 * in the race, a Time bonus after the finish, a new wobbler colour), each a question from the pupil's own maths
 * focus, made and marked by the server (way A). When the last one is answered the set is finished: points, quests and
 * achievements count it, and the next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best time, colours): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Wobbler colours that need a right answer (the first two are free): src/games/wobble/course/client/game.ts FREE_COLOURS. */
export const COLOURS_TO_UNLOCK = 6;

/** What a right Time bonus takes off the race time (src/games/wobble/course/client/game.ts TIME_BONUS_MS). */
export const TIME_BONUS_SECONDS = 3;

/** How long a Turbo start and a Bounce shield last (game.ts TURBO_SEC, SHIELD_SEC). */
export const TURBO_SECONDS = 5;
export const SHIELD_SECONDS = 10;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['turbo', 'shield', 'colour', 'bonus'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  turbo: 'Turbo start!',
  shield: 'Bounce shield!',
  colour: 'New colour!',
  bonus: 'Time bonus!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  turbo: `Answer right to run extra fast for ${TURBO_SECONDS} seconds after GO.`,
  shield: `Answer right and the red bars can't knock you over for ${SHIELD_SECONDS} seconds.`,
  colour: 'Answer right to unlock this colour.',
  bonus: `Answer right to take ${TIME_BONUS_SECONDS} seconds off your time.`,
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  turbo: 'Turbo on!',
  shield: 'Shield on!',
  colour: 'New colour unlocked!',
  bonus: `${TIME_BONUS_SECONDS} seconds off!`,
};

/** Races a pupil can start each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited today.
 *  The game counts them in its own save; the server sends the allowance. */
export const RACES_A_DAY = 10;
