/**
 * CatDuck Pinball (id `catduck`): every tuning number in one place. Pond pinball (an open-source MIT game by bindy): flip
 * the ball round lily-pad bumpers, light C-A-T and D-U-C-K, don't let it drain.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: a rescue ball when the last ball drains, a lucky start before a
 * game, the pond bonus on the game-over card, and trying a new ball the first time. Each is a question from the pupil's
 * own maths focus (the ladder), made and marked by the server (way A). When the last one is answered the visit is
 * finished: points, quests and achievements count it, and the next maths moment starts a new visit.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best score, balls tried, games played): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** The pond bonus on the game-over card: a right answer adds this share of the game's score (for the best score and new balls). */
export const BONUS_PERCENT = 20;

/** Seconds of double score a lucky start gives (the CAT multiplier, lit from the first launch). */
export const LUCKY_SECONDS = 30;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['rescue', 'lucky', 'bonus', 'wear'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  rescue: 'Rescue ball!',
  lucky: 'Lucky start!',
  bonus: 'Pond bonus!',
  wear: 'New ball!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  rescue: 'Answer right for one more ball.',
  lucky: `Answer right to start with double score for ${LUCKY_SECONDS} seconds.`,
  bonus: `Answer right to add ${BONUS_PERCENT}% to this game's score.`,
  wear: 'Answer right to play with it. It stays yours after that.',
};
