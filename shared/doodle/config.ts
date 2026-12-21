/**
 * Doodle Drive (id `doodle`): every tuning number in one place. Draw any machine with a finger, press Go, and real physics
 * drives it over hills to the flag (Doodle Drive, an open-source MIT game by Pratyush Shivam).
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: a turbo for the next go, a tow truck when the machine is stuck,
 * a new magic paint the first time, and the flag check that finishes a course. Each is a question from the pupil's own maths focus (the ladder), made and marked
 * by the server (way A). When the last one is answered the visit is finished: points and achievements count it, and the
 * next maths moment starts a new visit. Finished courses (the machine reached the flag) are counted by the server for
 * quests and achievements, at most one every MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best times, paints won, the drawing on the paper): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 60_000;

/** A finished course (a right answer to the flag question) counts only if the last one counted was at least this long ago
 *  (the quickest course takes about 7 s; the database uses the same 15 seconds in doodle_claim). */
export const MIN_FINISH_MS = 15_000;

/** The three maths moments, as the game names them. */
/** New courses a pupil can finish each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited
 *  today. Replays of courses already finished are free. The game counts them in its own save; the server sends the allowance. */
export const NEW_COURSES_A_DAY = 3;

export const ACTIVITIES = ['turbo', 'tow', 'paint', 'flag'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  turbo: 'Turbo!',
  tow: 'Tow truck!',
  paint: 'Magic paint!',
  flag: 'At the flag!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  turbo: 'Answer right for super-strong motors on this go.',
  tow: 'Answer right and the tow truck sets your machine back on its wheels.',
  paint: 'Answer right to win this paint. It stays yours after that.',
  flag: 'Answer right to finish the course and keep your stars.',
};
