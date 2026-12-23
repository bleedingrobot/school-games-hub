/**
 * Hyperforge (id `hyperforge`): every number the server and the hub's page need, in one place. The game itself is hover racing on 3D tracks,
 * the pupil's own drawings among them (from Hyperforge, an open-source MIT game by rickey1990); the races, pilots and hangar are in
 * src/games/hyperforge/engine/js/cups.js and hangar.js.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: a Hyper boost, shields back, the gold star (with double sparks) after a race, and
 * each new craft or paint. Each is a question from the pupil's own maths focus (the ladder), made and marked by the server (way A). When the
 * last one is answered the visit is finished: points and achievements count it, and the next maths moment starts a new visit. Finished races
 * are counted by the server for quests and achievements, at most one every MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 140_000;

/** The game's own save ({ text }: stars, sparks, upgrades, craft, paints, the pupil's own tracks, bests): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 40_000;

/** A finished race counts only if the last one counted was at least this long ago (the quickest real races take about 45 s). */
export const MIN_FINISH_MS = 40_000;

/** New cup races a pupil can pass each NZ day after the first few (engine/js/save.js FREE_RACES); twice on a Double Turns
 *  Day, no limit on Unlimited today. Replays, own tracks and Time trial are free. The game counts them in its own save; the
 *  server sends the allowance. */
export const NEW_RACES_A_DAY = 1;

/** Craft and paints won with stars and a right answer (engine/js/hangar.js PRIZES, all but the ones a pupil starts with). */
export const PRIZES_TO_WIN = 16;

/** A Hyper boost lasts this many seconds (engine/js/sim.js HYPER_TIME). */
export const HYPER_SECONDS = 8;

/** The maths moments, as the game names them (`upgrade`: one question before each upgrade is bought; no tally of its own). */
export const ACTIVITIES = ['power', 'rescue', 'star', 'unlock', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Hyper boost!',
  rescue: 'Shields back!',
  star: 'Double it!',
  unlock: 'New prize!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: `Answer right to go super fast for ${HYPER_SECONDS} seconds.`,
  rescue: 'Answer right to get back in the race with full shields.',
  star: 'Answer right to double your sparks.',
  unlock: 'Answer right to win it. It is yours to keep.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your sparks.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  power: 'Hyper boost is on!',
  rescue: 'Shields are back!',
  star: 'Sparks doubled!',
  unlock: 'It is yours!',
  upgrade: 'Upgraded!',
};
