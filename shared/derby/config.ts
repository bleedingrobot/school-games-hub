/**
 * Demolition Derby (id `derby`): every tuning number in one place (docs/DERBY-PLAN.md).
 *
 * A "set" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (the Pit crew mends a hurt car, a Second
 * chance when the car is knocked out, Double points after a match, unlocking a car or paint), each a question from
 * the pupil's own maths focus, made and marked by the server (way A). When the last one is answered the set is
 * finished: points, quests and achievements count it, and the next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: Derby points, unlocked cars and paints, garage and settings): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Cars and paints that need a right answer (vendor/demolition-derby/src/hubGame.ts LOCKED_CARS + LOCKED_PAINTS). */
export const CARS_TO_UNLOCK = 3;
export const PAINTS_TO_UNLOCK = 5;
export const UNLOCKS = CARS_TO_UNLOCK + PAINTS_TO_UNLOCK;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['repair', 'revive', 'unlock', 'double'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  repair: 'Pit crew!',
  revive: 'Second chance!',
  unlock: 'Unlock it!',
  double: 'Double points!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  repair: 'Answer right and the pit crew fixes most of your car.',
  revive: 'Answer right to get your car going again.',
  unlock: 'Answer right to unlock this car or paint for good.',
  double: 'Answer right to double the Derby points from this match.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  repair: 'Car fixed!',
  revive: 'You’re back in!',
  unlock: 'Unlocked!',
  double: 'Points doubled!',
};
