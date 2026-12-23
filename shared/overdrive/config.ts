/**
 * Overdrive Riot (id `overdrive`): every number the server and the hub's page need, in one place. The game itself is 3D combat racing:
 * the Riot League of 20 races on eight alien tracks (Overdrive Riot, an open-source MIT game by 0xInsiderhq); the races, rivals and
 * garage are in src/games/overdrive/riot/js/league.js and garage.js.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: Overdrive, the Quick fix, the gold star (with double prize money) after a
 * race, and each new car or paint. Each is a question from the pupil's own maths focus (the ladder), made and marked by the
 * server (way A). When the last one is answered the visit is finished: points and achievements count it, and the next maths
 * moment starts a new visit. Finished races are counted by the server for quests and achievements, at most one every
 * MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, prize money, upgrades, cars, paints, bests): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** A finished race counts only if the last one counted was at least this long ago (the quickest real races take about 45 s). */
export const MIN_FINISH_MS = 40_000;

/** New league races a pupil can pass each NZ day after the first few (riot/js/save.js FREE_RACES); twice on a Double Turns
 *  Day, no limit on Unlimited today. Replays, Quick race and Time trial are free. The game counts them in its own save; the
 *  server sends the allowance. */
export const NEW_RACES_A_DAY = 1;

/** Cars and paints won with stars and a right answer (riot/js/garage.js, all but the ones a pupil starts with). */
export const PRIZES_TO_WIN = 14;

/** Overdrive lasts this many seconds (riot/js/race.js OVERDRIVE_TIME). */
export const OVERDRIVE_SECONDS = 8;

/** The maths moments, as the game names them (`upgrade`: one question before each upgrade is bought; no tally of its own). */
export const ACTIVITIES = ['power', 'rescue', 'star', 'unlock', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Overdrive!',
  rescue: 'Quick fix!',
  star: 'Double it!',
  unlock: 'New prize!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: `Answer right to go super fast with a shield for ${OVERDRIVE_SECONDS} seconds.`,
  rescue: 'Answer right to get back in the race with full armour.',
  star: 'Answer right to double your prize money.',
  unlock: 'Answer right to win it. It is yours to keep.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your prize money.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  power: 'Overdrive is on!',
  rescue: 'Good as new!',
  star: 'Prize money doubled!',
  unlock: 'It is yours!',
  upgrade: 'Upgraded!',
};
