/**
 * Cozy Island (id `cozy`): every tuning number in one place (docs/COZY-PLAN.md).
 *
 * A "visit" is one go: VISIT_QUESTIONS maths moments (landing a fish, picking a ripe plant, finishing a dish, snapping a
 * bird), each a question from the pupil's own maths focus, made and marked by the server (way A). When the last one is
 * answered the visit is finished: points, quests and achievements count it, and the next maths moment starts a new visit.
 */

/** Maths moments in one visit (about 6 to 10 minutes of island play). */
export const VISIT_QUESTIONS = 6;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The island's own save (garden beds, pantry, journal ticks): a plain object no bigger than this (bytes of JSON). */
export const MAX_ISLAND_BYTES = 60_000;

/** The four maths moments, as the island names them. */
export const ACTIVITIES = ['fish', 'garden', 'cook', 'bird'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  fish: 'Reel it in!',
  garden: 'Pick it!',
  cook: 'Finish the dish!',
  bird: 'Snap the photo!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  fish: 'Answer right to land your fish.',
  garden: 'Answer right to pick your plant.',
  cook: 'Answer right to finish cooking.',
  bird: 'Answer right to take the photo.',
};
