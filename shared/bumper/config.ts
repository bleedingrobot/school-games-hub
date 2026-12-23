/**
 * Bumper Car Battle (id `bumper`): every tuning number in one place (docs/BUMPER-PLAN.md).
 *
 * Bumper cars on 8 rinks: LEVELS battles (called levels in the code), the 4th on each rink a boss. The server keeps the highest
 * battle won (they open strictly in order) and how many new ones were won today.
 *
 * A "set" (a visit, in the code) is one go at the maths: VISIT_QUESTIONS maths moments (Super Bumper, the rubber ring, a lucky
 * start, a new driver, double coins), each a question from the pupil's own maths focus, made and marked by the server
 * (way A). When the last one is answered the set is finished: points and achievements count it, and the next maths moment starts
 * a new set.
 */

/** Battles in the game: 8 rinks of 4. */
export const LEVELS = 32;

/** New levels a NZ day (doubled on a Double Turns Day, no limit on Unlimited today). Replays are free. */
export const NEW_LEVELS_A_DAY = 2;

/** A finished level counts only if the last counted one was at least this long ago (ms). */
export const MIN_FINISH_MS = 10_000;

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, coins, garage steps, drivers, best Bash-a-thon): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Drivers that need a right answer (Biscuit is free). */
export const DRIVERS_TO_UNLOCK = 9;

/** How long Super Bumper (huge, with rockets) lasts. */
export const SUPER_SECONDS = 10;

/** The maths moments, as the game names them (`upgrade`: asked before an upgrade is bought; it adds to no tally). */
export const ACTIVITIES = ['super', 'rescue', 'lucky', 'car', 'prize', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  super: 'Super Bumper!',
  rescue: 'Rubber ring!',
  lucky: 'Lucky start!',
  car: 'New driver!',
  prize: 'Double coins!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  super: `Answer right for a giant car with rockets for ${SUPER_SECONDS} seconds.`,
  rescue: 'Answer right to get back on the rink.',
  lucky: 'Answer right to start with a power-up.',
  car: 'Answer right to unlock this driver.',
  prize: 'Answer right to open the chest and double your coins.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your coins.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  super: 'Super Bumper!',
  rescue: 'Back on the rink!',
  lucky: 'A power-up to start!',
  car: 'New driver unlocked!',
  prize: 'Double coins!',
  upgrade: 'Upgraded!',
};
