/**
 * Iron Stride (id `stride`): every number the server and the hub's page need, in one place. The game itself is a 3D walking-mech game: 20
 * missions over five places, and Robot Rush (from Iron Stride, an open-source MIT game by Ron Sissons); the missions, robots and workshop
 * are in src/games/stride/mech/js/missions.js and shop.js.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: Overdrive, the emergency repair, the gold star (with double cogs) after a mission,
 * and each new paint, laser or hat. Each is a question from the pupil's own maths focus (the ladder), made and marked by the server (way A).
 * When the last one is answered the visit is finished: points and achievements count it, and the next maths moment starts a new visit.
 * Finished missions are counted by the server for quests and achievements, at most one every MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, cogs, upgrades, looks, the Robot File, bests): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** A finished mission counts only if the last one counted was at least this long ago (the quickest missions take about 20 s). */
export const MIN_FINISH_MS = 25_000;

/** New missions a pupil can pass each NZ day after the first few (mech/js/save.js FREE_MISSIONS); twice on a Double Turns
 *  Day, no limit on Unlimited today. Replays and Robot Rush are free. The game counts them in its own save; the
 *  server sends the allowance. */
export const NEW_MISSIONS_A_DAY = 1;

/** Paints, lasers and hats won with stars and a right answer (mech/js/shop.js, all but the ones a pupil starts with). */
export const PRIZES_TO_WIN = 14;

/** Overdrive lasts this many seconds (mech/js/sim.js OVERDRIVE). */
export const OVERDRIVE_SECONDS = 10;

/** The maths moments, as the game names them (`upgrade`: one question before each upgrade is bought; no tally of its own). */
export const ACTIVITIES = ['power', 'rescue', 'star', 'unlock', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Overdrive!',
  rescue: 'Emergency repair!',
  star: 'Double it!',
  unlock: 'New prize!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: `Answer right for ${OVERDRIVE_SECONDS} seconds of super lasers that never get hot.`,
  rescue: 'Answer right to get your mech going again.',
  star: 'Answer right to double your cogs.',
  unlock: 'Answer right to win it. It is yours to keep.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your cogs.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  power: 'Overdrive is on!',
  rescue: 'Good as new!',
  star: 'Cogs doubled!',
  unlock: 'It is yours!',
  upgrade: 'Upgraded!',
};
