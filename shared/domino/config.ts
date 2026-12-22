/**
 * Domino Topple (id `domino`): every number the server and the hub's page need, in one place. The game itself is a 3D table to
 * lay dominoes on: 40 levels in five rooms and the free Topple Party table (Domino Topple, an open-source MIT game by Ron
 * Picard); the levels are in src/games/domino/table/game/levels/plans.ts.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: the Magic hand, more dominoes, the gold star after finishing a
 * level, and each new domino set. Each is a question from the pupil's own maths focus (the ladder), made and marked by the
 * server (way A). When the last one is answered the visit is finished: points and achievements count it, and the next maths
 * moment starts a new visit. Finished goes are counted by the server for quests and achievements, at most one every MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, sets, bests and the party table's layout): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 40_000;

/** A go (GO pressed and the dominoes done falling) counts only if the last one counted was at least this long ago. */
export const MIN_FINISH_MS = 20_000;

/** New levels a pupil can finish each NZ day after the first FREE_LEVELS; twice on a Double Turns Day, no limit on Unlimited
 *  today. Playing finished levels again and the Topple Party are free. The game counts them in its own save; the server
 *  sends the allowance. */
export const NEW_LEVELS_A_DAY = 2;
export const FREE_LEVELS = 4;

/** Domino sets won with stars and a right answer (src/games/domino/table/sets.ts, all but the first two). */
export const SETS_TO_WIN = 12;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['hand', 'extra', 'star', 'set'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  hand: 'Magic hand!',
  extra: 'More dominoes!',
  star: 'Gold star!',
  set: 'New dominoes!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  hand: 'Answer right and glowing dominoes show you where to build.',
  extra: 'Answer right to put more dominoes in your box.',
  star: 'You finished it! Answer right for the gold star.',
  set: 'Answer right to win this set. It is yours to keep.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  hand: 'The Magic hand is here!',
  extra: 'More dominoes for you!',
  star: 'Gold star won!',
  set: 'The set is yours!',
};
