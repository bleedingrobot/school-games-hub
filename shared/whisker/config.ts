/**
 * Whisker Trap (id `whisker`): every tuning number in one place. A mouse pushes crates to box in the cats (an open-source MIT
 * game by jcackowski); trapped cats turn to cheese.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: an extra life when the last one is lost, a sleepy start before a
 * level, the cheese bonus on the level-cleared card, and trying a new mouse colour the first time. Each is a question from
 * the pupil's own maths focus (and the cheese spell during a level, whenever a cat is trapped, which turns the trapped cats into cheese) (the ladder), made and marked by the server (way A). When the last one is answered the visit
 * is finished: points, quests and achievements count it, and the next maths moment starts a new visit.
 */

/** New levels a pupil can clear each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited today.
 *  Replays of levels already cleared are free. The game counts them in its own save; the server sends the allowance. */
export const NEW_LEVELS_A_DAY = 1;

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: levels reached, best score, mouse colours): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** The cheese bonus on the level-cleared card: a right answer adds this many points to the score. */
export const BONUS_POINTS = 300;

/** Seconds the cats creep at half speed after a sleepy start. */
export const NAP_SECONDS = 20;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['life', 'nap', 'bonus', 'wear', 'cheese'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  life: 'Extra life!',
  nap: 'Sleepy start!',
  bonus: 'Cheese bonus!',
  wear: 'New colour!',
  cheese: 'Cheese spell!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  life: 'Answer right for one more life.',
  nap: `Answer right and the cats creep slowly for ${NAP_SECONDS} seconds.`,
  bonus: `Answer right for ${BONUS_POINTS} more points.`,
  wear: 'Answer right to try it. It stays yours after that.',
  cheese: 'Answer right and the trapped cats turn into cheese!',
};
