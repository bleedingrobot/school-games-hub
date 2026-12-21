/**
 * Hot Air (id `hotair`): every tuning number in one place (docs/HOTAIR-PLAN.md).
 *
 * A "set" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (a Weather report for the wind at every height,
 * a Top up of propane on the reserve, a Landing bonus after a safe landing, a new balloon colour), each a question from
 * the pupil's own maths focus, made and marked by the server (way A). When the last one is answered the set is
 * finished: points, quests and achievements count it, and the next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: records, settings, balloon colours): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Balloon colours that need a right answer (the first is free): src/games/hotair/flight/js/main.js COLOURS. */
export const COLOURS_TO_UNLOCK = 6;

/** What a right Landing bonus adds to the flight's score (src/games/hotair/flight/js/main.js LANDING_BONUS). */
export const LANDING_BONUS_PERCENT = 20;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['weather', 'gas', 'colour', 'bonus'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  weather: 'Weather report!',
  gas: 'Top up!',
  colour: 'New balloon!',
  bonus: 'Landing bonus!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  weather: 'Answer right to see the wind at every height.',
  gas: 'Answer right for more propane.',
  colour: 'Answer right to unlock these balloon colours.',
  bonus: `Safe landing! Answer right for +${LANDING_BONUS_PERCENT}% on your score.`,
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  weather: 'Every wind is on the ladder!',
  gas: 'More propane on board!',
  colour: 'New balloon unlocked!',
  bonus: `+${LANDING_BONUS_PERCENT}% score!`,
};

/** New flights a pupil can start each NZ day (James, 21 Dec 2026: "a few weeks out of each game"); twice on a Double Turns
 *  Day, no limit on Unlimited today. The game page counts them in the pupil's own save; the server sends the allowance. */
export const FLIGHTS_A_DAY = 10;
