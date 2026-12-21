/**
 * Quimbleshaw (id `quimble`): every tuning number in one place. A hat-stacking party platformer (an open-source MIT game by
 * Marcus Quinn): catch falling hats, balance a wobbly tower, knock rivals' hats off, most hats at the bell wins. You play
 * three bots (Lord Quimbleshaw, the Dowager Duchess and the Baron), always labelled as bots.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: a lucky start before a round, keeping your feathers after a bad
 * round, a bonus feather after a good one, and trying a new outfit the first time. Each is a question from the pupil's
 * own maths focus (the ladder), made and marked by the server (way A). When the last one is answered the visit is
 * finished: points, quests and achievements count it, and the next maths moment starts a new visit.
 */

/** Rounds a pupil can start each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited today.
 *  The game counts them in its own save; the server sends the allowance. */
export const ROUNDS_A_DAY = 10;

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: rank, feathers, outfits, best hats): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Hats a lucky start puts on your head before the bell. */
export const LUCKY_HATS = 3;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['rescue', 'lucky', 'bonus', 'wear'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  rescue: 'Keep your feathers!',
  lucky: 'Lucky start!',
  bonus: 'Bonus feather!',
  wear: 'New outfit!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  rescue: 'Answer right and you lose no feathers this round.',
  lucky: `Answer right to start the round with ${LUCKY_HATS} hats on your head.`,
  bonus: 'Answer right for one more feather.',
  wear: 'Answer right to wear it. It stays yours after that.',
};
