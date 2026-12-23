/**
 * Fists of Fluff (id `fluff`): every tuning number in one place (docs/FLUFF-PLAN.md).
 *
 * A teddy-bear beat 'em up toy rescue: LEVELS levels, each rescuing one lost toy. The server keeps the highest level
 * finished (levels open strictly in order) and how many new ones were finished today.
 *
 * A "set" (a visit, in the code) is one go at the maths: VISIT_QUESTIONS maths moments (Super Fluff, Patch up, Back on
 * your paws, a new hero, the Gold ribbon), each a question from the pupil's own maths focus, made and marked by the
 * server (way A). When the last one is answered the set is finished: points and achievements count it, and the next
 * maths moment starts a new set.
 */

/** Levels in the game (6 districts of 6), one lost toy each. */
export const LEVELS = 36;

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

/** The game's own save ({ text }: stars, buttons, upgrades, settings, heroes): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Heroes that need a right answer (Bear is free). */
export const HEROES_TO_UNLOCK = 3;

/** How long Super Fluff (double strength) lasts. */
export const SUPER_SECONDS = 12;

/** How many more buttons a right Gold ribbon answer gives. */
export const RIBBON_BONUS_PERCENT = 50;

/** The maths moments, as the game names them (`upgrade`: asked before an upgrade is bought; it adds to no tally). */
export const ACTIVITIES = ['power', 'heal', 'revive', 'hero', 'bonus', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Super Fluff!',
  heal: 'Patch up!',
  revive: 'Back on your paws!',
  hero: 'New hero!',
  bonus: 'Gold ribbon!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: `Answer right to be twice as strong for ${SUPER_SECONDS} seconds.`,
  heal: 'Answer right to get half your stuffing back.',
  revive: 'You got knocked down! Answer right to stand up again with full stuffing.',
  hero: 'Answer right to unlock this hero.',
  bonus: `Toy rescued! Answer right to give it a gold ribbon and get ${RIBBON_BONUS_PERCENT}% more buttons.`,
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your buttons.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  power: 'Super Fluff!',
  heal: 'All patched up!',
  revive: 'Back on your paws!',
  hero: 'New hero unlocked!',
  bonus: 'Gold ribbon!',
  upgrade: 'Upgraded!',
};
