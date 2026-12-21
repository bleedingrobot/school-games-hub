/**
 * Paper Plane (id `plane`): every tuning number in one place. Pull back, throw a paper plane out of the window, hold to lift
 * the nose and ride the warm air over a hand-drawn town (Paper Plane, an open-source MIT game by Pratyush Shivam).
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: a tail wind for the next throw, a bonus throw at the end of a round,
 * a new paper the first time, and the log book check after each round of three throws. Each is a question from the pupil's
 * own maths focus (the ladder), made and marked by the server (way A). When the last one is answered the visit is
 * finished: points and achievements count it, and the next maths moment starts a new visit. A round goes in the log book
 * (counted by the server for quests and achievements) with a right answer to the log book question, at most one every
 * MIN_ROUND_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best distances, today's best flight, papers won): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 60_000;

/** A logged round (a right answer to the log book question) counts only if the last one counted was at least this long
 *  ago (three quick throws take about 20 s; the database uses the same 20 seconds in plane_claim). */
export const MIN_ROUND_MS = 20_000;

/** The maths moments, as the game names them ('gate': a checkpoint every 200 m of a flight, 20261222073100_plane_checkpoints.sql). */
export const ACTIVITIES = ['wind', 'extra', 'paper', 'log', 'gate'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  wind: 'Tail wind!',
  extra: 'Bonus throw!',
  paper: 'New paper!',
  log: 'Log book!',
  gate: 'Checkpoint!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  wind: 'Answer right and a tail wind pushes your next throw much further.',
  extra: 'Answer right for one more throw this round.',
  paper: 'Answer right to win this paper. It stays yours after that.',
  log: 'Answer right to stamp this round in your log book.',
  gate: 'Answer right and a gust carries your plane on. Miss it and you lose 50 m.',
};
