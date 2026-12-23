/**
 * Battle Tank Arena (id `tanks`): every tuning number in one place (docs/TANKS-PLAN.md).
 *
 * A "set" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (a Power crate for a free skill, a Second
 * chance when the tank is knocked out, Double coins after a boss, a new tank paint), each a question from the pupil's own
 * maths focus, made and marked by the server (way A). When the last one is answered the set is finished: points, quests
 * and achievements count it, and the next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** New stages (of 50) a pupil can clear for the first time each NZ day (James, 21 Dec 2026): ceil(50 / 15), so the campaign lasts
 *  3+ school weeks. Twice on a Double Turns Day, no limit on Unlimited today. Replays of cleared stages are free. The game counts
 *  them in its own save (`day`); the server sends the allowance. */
export const NEW_STAGES_A_DAY = 4;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stages, stars, coins, garage, settings, paints): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Tank paints that need a right answer (the first is free): public/tanks/js/game.js PAINTS. */
export const PAINTS_TO_UNLOCK = 6;

/** Seconds of play in a stage before the Power crate shows (public/tanks/js/game.js CRATE_AFTER). */
export const CRATE_AFTER_SECONDS = 40;

/** The maths moments, as the game names them (`upgrade`: asked before an upgrade is bought; it adds to no tally). */
export const ACTIVITIES = ['crate', 'revive', 'double', 'paint', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  crate: 'Power crate!',
  revive: 'Second chance!',
  double: 'Double coins!',
  paint: 'New paint!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  crate: 'Answer right for a free skill.',
  revive: 'Answer right and your tank comes back.',
  double: 'Answer right to double this stage’s coins.',
  paint: 'Answer right to unlock this tank paint.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your coins.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  crate: 'Pick a free skill!',
  revive: 'Back in action!',
  double: 'Coins doubled!',
  paint: 'New paint unlocked!',
  upgrade: 'Upgraded!',
};
