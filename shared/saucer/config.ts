/**
 * Saucer Snatch (id `saucer`): every number the server and the hub's page need, in one place. The game itself is a 3D flying-saucer
 * game: 20 missions over five places, and Sky Rush (from Hover to Abduct, an open-source MIT game by IsaacSuo); the missions, rivals
 * and workshop are in src/games/saucer/ship/js/missions.js and shop.js.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: the Mega Beam, extra time, the gold star (with double coins) after a flight,
 * and each new saucer, beam or hat. Each is a question from the pupil's own maths focus (the ladder), made and marked by the
 * server (way A). When the last one is answered the visit is finished: points and achievements count it, and the next maths
 * moment starts a new visit. Finished flights are counted by the server for quests and achievements, at most one every
 * MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, coins, upgrades, looks, the Space Zoo, bests): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** A finished flight counts only if the last one counted was at least this long ago (the quickest list missions take about 30 s). */
export const MIN_FINISH_MS = 25_000;

/** New missions a pupil can pass each NZ day after the first few (ship/js/save.js FREE_MISSIONS); twice on a Double Turns
 *  Day, no limit on Unlimited today. Replays and Sky Rush are free. The game counts them in its own save; the
 *  server sends the allowance. */
export const NEW_MISSIONS_A_DAY = 1;

/** Saucers, beams and hats won with stars and a right answer (ship/js/shop.js, all but the ones a pupil starts with). */
export const PRIZES_TO_WIN = 14;

/** The Mega Beam lasts this many seconds (ship/js/sim.js MEGA_TIME). */
export const MEGA_SECONDS = 8;

/** The maths moments, as the game names them (`upgrade`: one question before each upgrade is bought; no tally of its own). */
export const ACTIVITIES = ['power', 'rescue', 'star', 'unlock', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Mega Beam!',
  rescue: 'Extra time!',
  star: 'Double it!',
  unlock: 'New prize!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: `Answer right for a giant beam that works while you fly, for ${MEGA_SECONDS} seconds.`,
  rescue: 'Answer right to keep flying with more time.',
  star: 'Answer right to double your coins.',
  unlock: 'Answer right to win it. It is yours to keep.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your coins.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  power: 'Mega Beam is on!',
  rescue: 'Extra time!',
  star: 'Coins doubled!',
  unlock: 'It is yours!',
  upgrade: 'Upgraded!',
};
