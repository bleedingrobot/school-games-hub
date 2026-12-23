/**
 * Wave Riders (id `waveriders`): every number the server and the hub's page need, in one place. The game itself is 3D boat racing on a
 * rolling sea: the Wave Cup of 20 races on eleven courses (from Wave Riders, an open-source MIT game by Davi); the races, rivals and boats
 * are in src/games/waveriders/sea/js/league.js and dock.js.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: a Super Boost, a dolphin tow, the gold star (with double shells) after a
 * race, and each new boat or outfit. Each is a question from the pupil's own maths focus (the ladder), made and marked by the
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

/** The game's own save ({ text }: stars, shells, upgrades, boats, outfits, bests): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** A finished race counts only if the last one counted was at least this long ago (the quickest real races take about 60 s). */
export const MIN_FINISH_MS = 40_000;

/** New cup races a pupil can pass each NZ day after the first few (sea/js/save.js FREE_RACES); twice on a Double Turns
 *  Day, no limit on Unlimited today. Replays, Quick race and Time trial are free. The game counts them in its own save; the
 *  server sends the allowance. */
export const NEW_RACES_A_DAY = 1;

/** Boats and outfits won with stars and a right answer (sea/js/dock.js, all but the ones a pupil starts with). */
export const PRIZES_TO_WIN = 17;

/** A Super Boost lasts this many seconds (sea/js/race.js SUPER_TIME). */
export const SUPER_SECONDS = 7;

/** The maths moments, as the game names them (`upgrade`: one question before each upgrade is bought; no tally of its own). */
export const ACTIVITIES = ['power', 'rescue', 'star', 'unlock', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Super Boost!',
  rescue: 'Dolphin tow!',
  star: 'Double it!',
  unlock: 'New prize!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: `Answer right to go super fast for ${SUPER_SECONDS} seconds.`,
  rescue: 'Answer right and the dolphins pull you back to the race.',
  star: 'Answer right to double your shells.',
  unlock: 'Answer right to win it. It is yours to keep.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your shells.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  power: 'Super Boost is on!',
  rescue: 'Here come the dolphins!',
  star: 'Shells doubled!',
  unlock: 'It is yours!',
  upgrade: 'Upgraded!',
};
