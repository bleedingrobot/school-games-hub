/**
 * Clay Brigade (id `clay`): every tuning number in one place (docs/CLAY-PLAN.md).
 *
 * A "set" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (a Supply drop once a stage, a Second chance
 * when you're knocked down, Double coins after a run, a new Command Strike), each a question from the pupil's own maths
 * focus, made and marked by the server (way A). When the last one is answered the set is finished: points, quests and
 * achievements count it, and the next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/**
 * The game's own save ({ text }: coins, upgrades, medals, foes met, settings): a plain object no bigger than this (bytes
 * of JSON). The game's save is about 2 KB; clay_save in the migration refuses more than 20,000 characters.
 */
export const MAX_STASH_BYTES = 18_000;

/** Command Strikes that need a right answer (the Mortar Salvo is free): public/clay/core.js E.STRIKES, after the first. */
export const STRIKES_TO_UNLOCK = 5;

/**
 * Days with a finished maths set (the server's `days` tally) before each strike can be won, in E.STRIKES order (Big Cannon,
 * Rocket Battery, Bomber Plane, Bath Battleship, Friendly Chopper): docs/CLAY-PLAN.md "Days of new play".
 */
export const STRIKE_DAYS: readonly number[] = [0, 3, 6, 10, 14];

/** Maths days before Army Builder's captains join (Squad, Tank, Scout, Sky); Army Builder itself opens with the first. */
export const CAPTAIN_DAYS: readonly number[] = [2, 5, 8, 12];

/** The maths moments, as the game names them (`upgrade`: asked before an upgrade is bought; it adds to no tally). */
export const ACTIVITIES = ['supply', 'rescue', 'strike', 'bonus', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/**
 * Marches a pupil can start each NZ day (daily limits, James 21 Dec 2026: "a few weeks out of each game"); twice on a Double
 * Turns Day, no limit on Unlimited today. The game page counts them in the pupil's own save; the server sends the allowance.
 */
export const MARCHES_A_DAY = 8;

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  supply: 'Supply drop!',
  rescue: 'Second chance!',
  strike: 'New strike!',
  bonus: 'Double coins!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  supply: 'Answer right to fill your strike and get 35 HP.',
  rescue: 'Answer right to get back up and march on.',
  strike: 'Answer right to win this strike.',
  bonus: 'Answer right to double your coins.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your coins.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  supply: 'Strike ready!',
  rescue: 'Back up you get!',
  strike: 'The strike is yours!',
  bonus: 'Coins doubled!',
  upgrade: 'Upgraded!',
};
