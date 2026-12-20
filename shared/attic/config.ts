/**
 * Magic Attic (id `attic`): every tuning number in one place. A cosy hidden-object game (an open-source MIT game by
 * LumioLab): find the things on the list in six magical rooms, and spot the golden mouse in each.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: more boosters (in place of the original's free or ad boosters),
 * +30 seconds when time runs out (once a room), and the room bonus on the win card (double this room's coins). Each is a
 * question from the pupil's own maths focus (the ladder), made and marked by the server (way A). When the last one is
 * answered the visit is finished: points, quests and achievements count it, and the next maths moment starts a new visit.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: level, coins, boosters, stars, golden mice): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Boosters a right answer gives (public/attic/src/main.js, the "More hints" card). */
export const BOOST_GIFT = 2;

/** Seconds a right answer adds when time is up (public/attic/src/game.js TIME_ADD). */
export const RESCUE_SECONDS = 30;

/** The three maths moments, as the game names them. */
export const ACTIVITIES = ['boost', 'rescue', 'bonus'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  boost: 'More boosters!',
  rescue: 'More time!',
  bonus: 'Room bonus!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  boost: `Answer right for ${BOOST_GIFT} more.`,
  rescue: `Answer right for ${RESCUE_SECONDS} more seconds.`,
  bonus: 'Answer right to double this room’s coins.',
};
