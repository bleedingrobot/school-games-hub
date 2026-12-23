/**
 * Pom Patrol (id `pom`): every number the server and the hub's page need, in one place. The game itself is 3D tower defence: 20 patrols
 * over five places, and the Long Patrol (from Pom Patrol: Jungle Defense, an open-source MIT game by Mangodude1); the patrols, Poms, cats
 * and training are in src/games/pom/field/js/patrols.js, poms.js, cats.js and shop.js.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: the Big Howl, bonus bones, saving the den, the gold star (with double treats)
 * after a win, and each new hat or scarf. Each is a question from the pupil's own maths focus (the ladder), made and marked by the
 * server (way A). When the last one is answered the visit is finished: points and achievements count it, and the next maths
 * moment starts a new visit. Finished patrols are counted by the server for quests and achievements, at most one every
 * MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, treats, upgrades, looks, the Cat Book, bests): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** A finished patrol counts only if the last one counted was at least this long ago (the quickest win takes over a minute). */
export const MIN_FINISH_MS = 40_000;

/** New patrols a pupil can pass each NZ day after the first few (field/js/save.js FREE_PATROLS); twice on a Double Turns
 *  Day, no limit on Unlimited today. Replays and Long Patrol are free. The game counts them in its own save; the
 *  server sends the allowance. */
export const NEW_PATROLS_A_DAY = 1;

/** Hats and scarves won with stars and a right answer (field/js/shop.js WEAR, all but the ones a pupil starts with). */
export const PRIZES_TO_WIN = 13;

/** The Big Howl lasts this many seconds before any training (field/js/shop.js trainingFor). */
export const HOWL_SECONDS = 8;

/** The five maths moments, as the game names them. */
export const ACTIVITIES = ['power', 'treat', 'rescue', 'star', 'unlock', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'The Big Howl!',
  treat: 'Treat time!',
  rescue: 'Save the den!',
  star: 'Double it!',
  unlock: 'New outfit!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: 'Answer right and every Pom goes twice as fast.',
  treat: 'Answer right to win bonus bones.',
  rescue: 'Answer right to save the den and carry on.',
  star: 'Answer right for the gold star and double treats.',
  unlock: 'Answer right to win it. It is yours to keep.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your treats.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  power: 'Aroooo! The Big Howl!',
  treat: 'Bonus bones!',
  rescue: 'The den is saved!',
  star: 'Gold star! Treats doubled!',
  unlock: 'It is yours!',
  upgrade: 'Upgraded!',
};
