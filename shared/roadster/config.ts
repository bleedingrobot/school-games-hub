/**
 * Roadster Flip (id `roadster`): every tuning number in one place (docs/ROADSTER-PLAN.md).
 *
 * A "set" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (a Super tank of thruster gas for a run, a
 * Landing bonus after a good landing, a new challenge, a new world, a new paint), each a question from the pupil's own
 * maths focus, made and marked by the server (way A). When the last one is answered the set is finished: points,
 * quests and achievements count it, and the next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best scores, unlocks, paint, world): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Challenges that need a right answer (J-Ramp and Car Jump are free): src/games/roadster/stunt/js/main.js LOCKED_LEVELS. */
export const RAMPS_TO_UNLOCK = 2;
/** Worlds that need a right answer (Earth is free): Moon, Mars, Arcade. */
export const WORLDS_TO_UNLOCK = 3;
/** Paints that need a right answer (Pearl White and Rocket Red are free). */
export const PAINTS_TO_UNLOCK = 6;

/** What a right Super tank does to the run's thruster gas (src/games/roadster/stunt/js/main.js SUPER_TANK). */
export const SUPER_TANK_PERCENT = 50;
/** What a right Landing bonus adds to the run's score (src/games/roadster/stunt/js/main.js LANDING_BONUS). */
export const LANDING_BONUS_PERCENT = 20;

/** The five maths moments, as the game names them. */
export const ACTIVITIES = ['tank', 'bonus', 'ramp', 'world', 'paint'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  tank: 'Super tank!',
  bonus: 'Landing bonus!',
  ramp: 'New challenge!',
  world: 'New world!',
  paint: 'New paint!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  tank: `Answer right for ${SUPER_TANK_PERCENT}% more thruster gas this run.`,
  bonus: `Great landing! Answer right for +${LANDING_BONUS_PERCENT}% on your score.`,
  ramp: 'Answer right to unlock this challenge.',
  world: 'Answer right to unlock this world.',
  paint: 'Answer right to unlock this paint.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  tank: 'Super tank filled!',
  bonus: `+${LANDING_BONUS_PERCENT}% score!`,
  ramp: 'New challenge unlocked!',
  world: 'New world unlocked!',
  paint: 'New paint unlocked!',
};

/** New runs a pupil can start each NZ day (James, 21 Dec 2026: "a few weeks out of each game"); twice on a Double Turns
 *  Day, no limit on Unlimited today. The game page counts them in the pupil's own save; the server sends the allowance. */
export const RUNS_A_DAY = 10;
