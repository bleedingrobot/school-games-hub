/**
 * Blob Knight (id `blob`): every tuning number in one place (docs/BLOB-PLAN.md).
 *
 * A top-down dungeon action game: LEVELS floors (called levels in the code), 16 worlds with a boss each. The server keeps the
 * highest floor finished (they open strictly in order) and how many new ones were finished today.
 *
 * A "set" (a visit, in the code) is one go at the maths: VISIT_QUESTIONS maths moments (Mega Blob, Bubble up, Pop
 * back, a new hero, the golden chest), each a question from the pupil's own maths focus, made and marked by the
 * server (way A). When the last one is answered the set is finished: points and achievements count it, and the next
 * maths moment starts a new set.
 */

/** Floors in the game: 16 worlds, each a floor of foes and then its boss. */
export const LEVELS = 32;

/** New levels a NZ day (doubled on a Double Turns Day, no limit on Unlimited today). Replays are free. */
export const NEW_LEVELS_A_DAY = 2;

/** A finished level counts only if the last counted one was at least this long ago (ms). */
export const MIN_FINISH_MS = 15_000;

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, coins, weapons, upgrades, heroes, best dive): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Heroes that need a right answer (Blob is free). */
export const HEROES_TO_UNLOCK = 2;

/** How long Mega Blob (double strength) lasts. */
export const MEGA_SECONDS = 12;

/** How many more coins a right golden chest answer gives (100: double). */
export const CHEST_BONUS_PERCENT = 100;

/** The maths moments, as the game names them (`upgrade`: asked before an upgrade is bought; it adds to no tally). */
export const ACTIVITIES = ['power', 'heal', 'revive', 'hero', 'bonus', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Mega Blob!',
  heal: 'Bubble up!',
  revive: 'Pop back!',
  hero: 'New hero!',
  bonus: 'Golden chest!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: `Answer right to grow giant and twice as strong for ${MEGA_SECONDS} seconds.`,
  heal: 'Answer right to get most of your hearts back.',
  revive: 'You burst! Answer right to pop back up with all your hearts.',
  hero: 'Answer right to unlock this hero.',
  bonus: 'Answer right to open it and double your coins.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your coins.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  power: 'Mega Blob!',
  heal: 'Hearts back!',
  revive: 'You popped back!',
  hero: 'New hero unlocked!',
  bonus: 'Double coins!',
  upgrade: 'Upgraded!',
};
