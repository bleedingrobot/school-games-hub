/**
 * Blocky Survivors (id `blocky`): every tuning number in one place (docs/BLOCKY-PLAN.md).
 *
 * A "power set" (a visit, in the code) is VISIT_QUESTIONS maths moments: a question at every upgrade (each level-up and
 * each boss chest; as in Goblin Storm the answer decides how many cards you pick from) and a Second wind when your hero
 * falls. Each is a question from the pupil's
 * own maths focus, made and marked by the server (way A). When the last one is answered the set is finished: points,
 * quests and achievements count it, and the next maths moment starts a new set.
 */

/** Maths moments in one power set (about ten minutes of play). */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best times and sound and effects settings): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/**
 * Upgrade questions, after Goblin Storm (shared/goblinstorm/config.ts) but at every upgrade (James, 20 Dec 2026: "the
 * maths power up should not be optional, and happen for each upgrade"): each level-up (`crate`, its old name from the
 * Power crate, so tallies and achievements carry on) and each boss chest (`chest`) of a solo run pauses for one question;
 * the answer sets how many cards you pick from.
 */
export const LEVEL_CARDS = { wrong: 2, right: 3, quick: 4 } as const;

/** The three maths moments, as the game names them. */
export const ACTIVITIES = ['crate', 'revive', 'chest'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  crate: 'Level up!',
  revive: 'Second wind!',
  chest: 'Boss chest!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  crate: 'Right: pick from 3 cards. Quick and right: 4. Wrong: 2.',
  revive: 'Answer right to jump back up with full health.',
  chest: 'Right: pick from 3 cards. Quick and right: 4. Wrong: 2.',
};

/** New runs a pupil can start each NZ day (James, 21 Dec 2026: "a few weeks out of each game"); twice on a Double Turns
 *  Day, no limit on Unlimited today. The game page counts them in the pupil's own save; the server sends the allowance. */
export const RUNS_A_DAY = 10;
