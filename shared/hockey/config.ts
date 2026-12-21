/**
 * Atelier Air Hockey (id `hockey`): every tuning number in one place. Air hockey (an open-source MIT game by Hans Sai)
 * against three computer rivals or two players on one screen, on ten themed tables.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: blocking a computer goal, confirming a two-player goal, a
 * head start before a match, opening a locked table, and trying a new mallet colour the first time. Each is a question
 * from the pupil's own maths focus (the ladder), made and marked by the server (way A). When the last one is answered
 * the visit is finished: points, quests and achievements count it, and the next maths moment starts a new visit.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** New tables (of the 6 that start locked) a pupil can open each NZ day (James, 21 Dec 2026): max(1, ceil(10 / 15)). Twice on a Double
 *  Turns Day, no limit on Unlimited today. A table counts when a match is first started on it (or opened with a right answer); the four
 *  first tables, and tables already opened, are free. The game counts them in its own save; the server sends the allowance. */
export const NEW_TABLES_A_DAY = 1;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: the original's records, tables and mallet colours): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 40_000;

/** Wins against the computer (any rival, any table) that unlock each mallet colour after the table's own. */
export const MALLET_WINS = [0, 2, 4, 7, 10, 15, 20] as const;

/** The maths moments, as the game names them (`goal`: confirming a two-player goal, James 20 Dec 2026). */
export const ACTIVITIES = ['saved', 'head', 'room', 'mallet', 'goal'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  saved: 'Block that goal!',
  head: 'Head start!',
  room: 'Open this table!',
  mallet: 'New mallet!',
  goal: 'Confirm the goal!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  saved: 'Answer right and the computer’s goal doesn’t count.',
  head: 'Answer right to start the match 1 goal up.',
  room: 'Answer right to open this table. It stays open.',
  mallet: 'Answer right to play with it. It stays yours after that.',
  goal: 'Answer right for the goal to count.',
};
