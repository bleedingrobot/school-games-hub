/**
 * Atelier Air Hockey (id `hockey`): every tuning number in one place. Air hockey (an open-source MIT game by Hans Sai)
 * against three computer rivals or two players on one screen, on ten themed tables.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: a second chance when the computer scores its winning goal, a
 * head start before a match, opening a locked table, and trying a new mallet colour the first time. Each is a question
 * from the pupil's own maths focus (the ladder), made and marked by the server (way A). When the last one is answered
 * the visit is finished: points, quests and achievements count it, and the next maths moment starts a new visit.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: the original's records, tables and mallet colours): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 40_000;

/** Wins against the computer (any rival, any table) that unlock each mallet colour after the table's own. */
export const MALLET_WINS = [0, 2, 4, 7, 10, 15, 20] as const;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['saved', 'head', 'room', 'mallet'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  saved: 'Second chance!',
  head: 'Head start!',
  room: 'Open this table!',
  mallet: 'New mallet!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  saved: 'Answer right and that winning goal doesn’t count.',
  head: 'Answer right to start the match 1 goal up.',
  room: 'Answer right to open this table. It stays open.',
  mallet: 'Answer right to play with it. It stays yours after that.',
};
