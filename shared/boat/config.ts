/**
 * Paper Boat (id `boat`): every tuning number in one place (docs/BOAT-PLAN.md).
 *
 * A "voyage" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (bailing out when the boat is soaked
 * through, a lock gate on the way, the lantern bonus after a sail, buying a look in the Boat Shed), each a question from
 * the pupil's own maths focus, made and marked by the server (way A). When the last one is answered the voyage is
 * finished: points, quests and achievements count it, and the next maths moment starts a new voyage.
 */

/** Maths moments in one voyage (about two or three sails). */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a voyage, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: lanterns, looks, best score): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 50_000;

/** Seconds of sailing between lock gates (the first comes sooner). */
export const LOCK_EVERY = 45;
export const FIRST_LOCK = 30;
/** Lanterns a right lock-gate answer gives (the lock keeper's gift), and the seconds of calmer water. */
export const LOCK_LANTERNS = 5;
export const CALM_SECONDS = 15;
/** A right lantern-bonus answer multiplies the lanterns from that sail by this. */
export const BONUS_MULTIPLIER = 2;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['bail', 'lock', 'bonus', 'shop'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  bail: 'Bail out!',
  lock: 'Lock gate!',
  bonus: 'Lantern bonus!',
  shop: 'Buy it!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  bail: 'Answer right to bail out the water and keep sailing.',
  lock: `Answer right for ${LOCK_LANTERNS} lanterns and calmer water. The gate opens either way.`,
  bonus: 'Answer right to double the lanterns from this sail.',
  shop: 'Answer right to buy it. A wrong answer keeps your lanterns.',
};
