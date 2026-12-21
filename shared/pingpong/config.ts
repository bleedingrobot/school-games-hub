/**
 * Hyper Ping Pong (id `pingpong`): every tuning number in one place. Draw the missing pingpong parts of a chain-reaction
 * machine, press GO, and real physics sets every piece off the next (Hyper Ping Pong, an open-source MIT game by winchxyz).
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: a hint (the known answer, drawn faintly), an extra box of pingpong
 * when a level runs out, a skip ticket past a level that keeps beating you, and a gold sticker on a level you just solved.
 * Each is a question from the pupil's own maths focus (the ladder), made and marked by the server (way A). When the last one
 * is answered the visit is finished: points and achievements count it, and the next maths moment starts a new visit.
 * Solved levels are counted by the server for quests and achievements, at most one every MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, stickers, levels open, the drawings on each sheet): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 60_000;

/** A solved level counts only if the last one counted was at least this long ago (the quickest machines run about 3 s). */
export const MIN_FINISH_MS = 8_000;

/** New levels a pupil can open each NZ day (solved for the first time, or opened with a skip ticket; James, 21 Dec 2026);
 *  twice on a Double Turns Day, no limit on Unlimited today. Replays are free. The game counts them in its own save; the
 *  server sends the allowance. */
export const NEW_LEVELS_A_DAY = 3;

/** The extra box of pingpong: this share more pingpong on the level (once a level, when it runs out). */
export const INK_PERCENT = 50;

/** The skip ticket is offered after this many tries that didn't work on one level. */
export const SKIP_AFTER_FAILS = 3;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['hint', 'ink', 'skip', 'sticker'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  hint: 'Hint!',
  ink: 'More pingpong!',
  skip: 'Skip ticket!',
  sticker: 'Gold sticker!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  hint: 'Answer right to see a known answer, drawn faintly. Hints are free for the rest of this level.',
  ink: `Answer right for ${INK_PERCENT}% more pingpong on this level.`,
  skip: 'Answer right to open the next level. You can come back to this one any time.',
  sticker: 'You solved it! Answer right for a gold sticker on this level.',
};
