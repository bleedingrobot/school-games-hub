/**
 * Mini Golf (id `golf`): every tuning number in one place. Nine holes of 3D mini golf (Pocket Links, an open-source MIT
 * game by CTBot000): drag back from the ball to aim and set the power, let go to putt.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: the putt line (see where this putt will roll), a mulligan (take
 * the last stroke back, once a hole) and trying a new golf ball the first time. Each is a question from the pupil's own
 * maths focus (the ladder), made and marked by the server (way A). When the last one is answered the visit is finished:
 * points, achievements count it, and the next maths moment starts a new visit. Rounds (all nine holes) are counted by the
 * server for quests and achievements, at most one every MIN_ROUND_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best round, balls tried, the ball in use): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** A finished round counts only if the last one counted was at least this long ago (nine holes take a few minutes). */
export const MIN_ROUND_MS = 90_000;

/** Rounds (nine holes) a pupil can start each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited
 *  today. The game counts them in its own save (day), at a round's first putt; the server sends the allowance. */
export const ROUNDS_A_DAY = 10;

/** The three maths moments, as the game names them. */
export const ACTIVITIES = ['line', 'mulligan', 'ball'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  line: 'Putt line!',
  mulligan: 'Mulligan!',
  ball: 'New ball!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  line: 'Answer right to see where this putt will roll.',
  mulligan: 'Answer right to take your last stroke back.',
  ball: 'Answer right to play with this ball. It stays yours after that.',
};
