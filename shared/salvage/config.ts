/**
 * Deep Salvage (id `salvage`): every tuning number in one place (docs/SALVAGE-PLAN.md).
 *
 * A "trip" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (a workshop upgrade, an appraisal when
 * docking with a haul, the emergency winch when the power or hull gives out, a battery recharge), each a question from
 * the pupil's own maths focus, made and marked by the server (way A). When the last one is answered the trip is
 * finished: points, quests and achievements count it, and the next maths moment starts a new trip.
 */

/** Maths moments in one trip. */
/** Dives a pupil can start each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited today.
 *  The game counts them in its own save; the server sends the allowance. */
export const DIVES_A_DAY = 10;

export const VISIT_QUESTIONS = 5;

/** Points for finishing a trip, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: credits, upgrades, logbook pages, cargo sold): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 50_000;

/** A right appraisal answer makes the haul pay this much more (0.5 = 50% more). */
export const APPRAISE_BONUS = 0.5;
/** A right recharge answer gives this much battery back (0.4 = 40%), and the Recharge button shows below RECHARGE_BELOW. */
export const RECHARGE_AMOUNT = 0.4;
export const RECHARGE_BELOW = 0.3;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['upgrade', 'appraise', 'winch', 'recharge'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  upgrade: 'Workshop!',
  appraise: 'Appraisal!',
  winch: 'Emergency winch!',
  recharge: 'Recharge!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  upgrade: 'Answer right to fit the upgrade. A wrong answer keeps your credits.',
  appraise: `Answer right and the haul pays ${Math.round(APPRAISE_BONUS * 100)}% more.`,
  winch: 'Answer right and the winch keeps your finds safe in the basket.',
  recharge: `Answer right to get ${Math.round(RECHARGE_AMOUNT * 100)}% battery back.`,
};
