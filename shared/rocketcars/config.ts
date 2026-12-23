/**
 * Rocket Cars (id `rocketcars`): every number the server and the hub's page need, in one place. The game itself is a side-on rocket car
 * racer: the Rocket Cup (20 races in five cups), Quick race and Pilot School (from Tryskoauta, an open-source MIT game by Jiří Rajský);
 * the races, rivals and garage are in public/rocketcars/js/league.js.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: Rocket Boost, a tow back to the others, the gold star (with double coins)
 * after a race, and each new car, flame or smoke. Each is a question from the pupil's own maths focus (the ladder), made and marked
 * by the server (way A). When the last one is answered the visit is finished: points and achievements count it, and the next maths
 * moment starts a new visit. Finished races are counted by the server for quests and achievements, at most one every MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, coins, upgrades, looks, best laps): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** A finished race counts only if the last one counted was at least this long ago (the quickest races take about 27 s). */
export const MIN_FINISH_MS = 25_000;

/** New races a pupil can pass each NZ day after the first few (js/league.js FREE_RACES); twice on a Double Turns Day, no limit on
 *  Unlimited today. Old races, Quick race and Pilot School are free. The game counts them in its own save; the server sends the
 *  allowance. */
export const NEW_RACES_A_DAY = 1;

/** Cars, flames and smokes won with stars and a right answer (js/league.js, all but the ones a pupil starts with). */
export const PRIZES_TO_WIN = 14;

/** Rocket Boost lasts at least this many seconds (js/league.js carFor). */
export const BOOST_SECONDS = 7;

/** The maths moments, as the game names them (`upgrade`: asked before an upgrade is bought; it adds to no tally). */
export const ACTIVITIES = ['power', 'rescue', 'star', 'unlock', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Rocket Boost!',
  rescue: 'Need a tow?',
  star: 'Double it!',
  unlock: 'New prize!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: `Answer right for a huge boost with no overheating, for ${BOOST_SECONDS} seconds.`,
  rescue: 'Answer right for a tow back to the others.',
  star: 'Answer right to double your coins.',
  unlock: 'Answer right to win it. It is yours to keep.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your coins.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  power: 'Rocket Boost is on!',
  rescue: 'Here comes your tow!',
  star: 'Coins doubled!',
  unlock: 'It is yours!',
  upgrade: 'Upgraded!',
};
