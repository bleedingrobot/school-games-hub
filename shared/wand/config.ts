/**
 * Wand Duel (id `wand`): every tuning number in one place (docs/WAND-PLAN.md).
 *
 * A "set" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (a Star boost for a ready super spell, a Lucky
 * shield when the other wizard is one point from winning, a new wizard to duel with), each a question from the pupil's own
 * maths focus, made and marked by the server (way A). When the last one is answered the set is finished: points, quests
 * and achievements count it, and the next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: tower floors, stars, wizards, settings): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Wizards that need a right answer (the first two are free): public/wand/index.html LOCKED. */
export const WIZARDS_TO_UNLOCK = 4;

/** Floors of the Wizard Tower (public/wand/index.html TOWER). */
export const TOWER_FLOORS = 12;

/** New tower floors (of 12) a pupil can win for the first time each NZ day (James, 21 Dec 2026): max(1, ceil(12 / 15)). Twice on a
 *  Double Turns Day, no limit on Unlimited today. Replays of floors already won, and duels against the bot, are free. The game
 *  counts them in its own save (`wandduel.day`); the server sends the allowance. */
export const NEW_FLOORS_A_DAY = 1;

/** Seconds into a duel before the Star boost button shows (public/wand/index.html BOOST_AFTER). */
export const BOOST_AFTER_SECONDS = 5;

/** The three maths moments, as the game names them. */
export const ACTIVITIES = ['boost', 'charm', 'wizard'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  boost: 'Star boost!',
  charm: 'Lucky shield!',
  wizard: 'New wizard!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  boost: 'Answer right to fill your star bar.',
  charm: 'Answer right for a gold shield that stops the next hit.',
  wizard: 'Answer right to unlock this wizard.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  boost: 'Super spell ready!',
  charm: 'Gold shield on!',
  wizard: 'New wizard unlocked!',
};
