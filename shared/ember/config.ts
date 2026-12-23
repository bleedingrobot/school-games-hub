/**
 * Ember Rescue (id `ember`): every number the server uses (docs/EMBER-PLAN.md). The flying's own numbers are in
 * src/games/ember/flight/js/config.js.
 *
 * A rescue helicopter game: LEVELS missions (called levels in the code) over 5 lands. The server keeps the highest mission
 * finished (they open strictly in order) and how many new ones were finished today.
 *
 * A "set" (a visit, in the code) is one go at the maths: VISIT_QUESTIONS maths moments (Hero Time, a full tank, back in the
 * air, a new helicopter, double coins), each a question from the pupil's own maths focus, made and marked by the server
 * (way A). When the last one is answered the set is finished: points and achievements count it, and the next maths moment
 * starts a new set.
 */

/** Missions in the game: 5 lands of 4, the fourth a big one. */
export const LEVELS = 20;

/** Missions anyone can finish on their first day; after those, NEW_LEVELS_A_DAY new ones a NZ day. */
export const FIRST_MISSIONS = 3;

/** New missions a NZ day (doubled on a Double Turns Day, no limit on Unlimited today). Replays are free. */
export const NEW_LEVELS_A_DAY = 1;

/** A finished mission counts only if the last counted one was at least this long ago (ms). */
export const MIN_FINISH_MS = 15_000;

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, coins, helicopters, upgrades, best Long Shift): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Helicopters that need a right answer (Ruby is free). */
export const HELIS_TO_WIN = 5;

/** How long Hero Time (nothing can hurt you, double points) lasts: `heroTime` in src/games/ember/flight/js/config.js. */
export const HERO_SECONDS = 15;

/** The maths moments, as the game names them (`upgrade`: asked before an upgrade is bought; it adds to no tally). */
export const ACTIVITIES = ['boost', 'fuel', 'revive', 'heli', 'bonus', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  boost: 'Hero Time!',
  fuel: 'Full tank!',
  revive: 'Back in the air!',
  heli: 'New helicopter!',
  bonus: 'Double coins!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  boost: `Answer right and nothing can hurt you for ${HERO_SECONDS} seconds, with double points.`,
  fuel: 'Answer right to fill your tank and mend a heart.',
  revive: 'Answer right to fix your helicopter and carry on from here.',
  heli: 'Answer right and this helicopter is yours for good.',
  bonus: 'Answer right to double your coins.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your coins.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  boost: 'Hero Time!',
  fuel: 'Full tank!',
  revive: 'All fixed!',
  heli: 'A new helicopter!',
  bonus: 'Double coins!',
  upgrade: 'Upgraded!',
};
