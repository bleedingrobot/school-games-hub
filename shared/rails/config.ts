/**
 * Rail Builder (id `rails`): every tuning number in one place. A 3D railway builder (Simon Glenn's open-source Rail
 * Builder, MIT or Apache 2.0): tap the ground to build a station, the track and its train come with it, and passengers
 * ride and pay fares in gold.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: a gold delivery, doubling a goal's reward, and cutting the ribbon
 * on the first train of each new kind. Each is a question from the pupil's own maths focus (the ladder), made and marked
 * by the server (way A). When the last one is answered the visit is finished: points, quests and achievements count it,
 * and the next maths moment starts a new visit.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: what was built, in order, plus the gold and goals): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 60_000;

/** Gold a right answer at a gold delivery adds. */
export const GRANT_GOLD = 300;

/** Gold deliveries a NZ day (held in the game, not here). */
export const GRANTS_A_DAY: number = 8;

/** The three maths moments, as the game names them. */
export const ACTIVITIES = ['grant', 'bonus', 'ribbon'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  grant: 'Gold delivery!',
  bonus: 'Double the reward!',
  ribbon: 'Cut the ribbon!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  grant: `Answer right for ${GRANT_GOLD} gold for your railway.`,
  bonus: 'Answer right to get this goal’s gold again.',
  ribbon: 'Answer right and this first train is free.',
};
