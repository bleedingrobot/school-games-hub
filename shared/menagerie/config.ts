/**
 * Menagerie (id `menagerie`): every tuning number in one place (docs/MENAGERIE-PLAN.md).
 *
 * A "zoo crate" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (a rescue when the tower falls, a glue pot,
 * swapping the waiting animal), each a question from the pupil's own maths focus, made and marked by the server (way A).
 * When the last one is answered the crate is finished: points, quests and achievements count it, and the next maths moment
 * starts a new crate. The stacking itself has no maths in it.
 */

/** Maths moments in one zoo crate. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a crate, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** A glue pot is offered after every GLUE_EVERY animals stacked since the last glue. */
export const GLUE_EVERY = 5;

/** Rescues a tower can have in one run (each needs a right answer; a wrong one ends the run). */
export const RESCUES_PER_RUN = 2;

/** The tallest tower the server keeps (animals): anything bigger is a mistake. */
export const MAX_TOWER = 200;

/** The three maths moments, as the game names them. */
export const ACTIVITIES = ['rescue', 'glue', 'swap'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  rescue: 'Rescue!',
  glue: 'Glue pot!',
  swap: 'Swap animal',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  rescue: 'The tower fell! Answer right to put it back as it was.',
  glue: 'Answer right to glue your tower so far. It can’t fall over.',
  swap: 'Answer right to swap this animal for the next one.',
};

/** Runs a pupil can start each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited today.
 *  The game counts them in its own save; the server sends the allowance. */
export const RUNS_A_DAY = 10;
