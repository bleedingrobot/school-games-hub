/**
 * Fruit Slice Party (id `fruit`): every tuning number in one place. Swipe to slice flying fruit and dodge the bombs (an
 * open-source MIT game by Kevin Alliswell), on three speeds.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: keeping going after slicing a bomb, extra time when the clock
 * runs out, a juice boost before a round, and trying a new blade the first time. Each is a question from the pupil's own
 * maths focus (the ladder), made and marked by the server (way A). When the last one is answered the visit is finished:
 * points, quests and achievements count it, and the next maths moment starts a new visit.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: the original's best scores and blade colours): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 40_000;

/** Levels won (of 30) that unlock each blade after the first (public/fruit/src/main.js has the same list). */
export const BLADE_LEVELS = [0, 2, 5, 9, 14, 20, 28] as const;

/** New levels a pupil can win each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited today.
 *  Replays of levels already won are free. The game counts them in its own save; the server sends the allowance. */
export const NEW_LEVELS_A_DAY = 3;

/** Levels at each speed (Easy, Busy, Expert), each about 3 minutes (James, 21 Dec 2026); public/fruit/src/game-rules.js. */
export const LEVELS_PER_SPEED = 10;

/** Seconds added by a right answer when the clock runs out (once a round). */
export const EXTRA_SECONDS = 20;

/** A juice boost: every fruit scores double for this many seconds at the start of the next round. */
export const BOOST_SECONDS = 20;

/** The maths moments, as the game names them. */
export const ACTIVITIES = ['bomb', 'extra', 'boost', 'blade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  bomb: 'Oops, a bomb!',
  extra: 'Time’s up!',
  boost: 'Juice boost!',
  blade: 'New blade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  bomb: 'Answer right to keep your score and carry on.',
  extra: `Answer right for ${EXTRA_SECONDS} more seconds.`,
  boost: `Answer right and every fruit scores double for the first ${BOOST_SECONDS} seconds of your next round.`,
  blade: 'Answer right to slice with it. It stays yours after that.',
};
