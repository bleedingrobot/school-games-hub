/**
 * Extreme Ski Jumping (id `skijump`): every number the server and the hub's page need, in one place. The game itself is a 3D ski
 * jumping tour of 20 hills, from 20 metres to 5 kilometres (Extreme Ski Jumping, an open-source MIT game by djancz); the hills are
 * in src/games/skijump/hill/tour.ts.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: rocket wax, saving a fall, the gold star after clearing a hill, and
 * each new pair of skis. Each is a question from the pupil's own maths focus (the ladder), made and marked by the server (way
 * A). When the last one is answered the visit is finished: points and achievements count it, and the next maths moment starts
 * a new visit. Finished goes are counted by the server for quests and achievements, at most one every MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, skis, bests, and the best jump on each hill for its ghost): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 40_000;

/** A finished go counts only if the last one counted was at least this long ago (three quick jumps take about 25 s). */
export const MIN_FINISH_MS = 20_000;

/** New hills a pupil can clear each NZ day after the first few (hill/save.ts FREE_HILLS); twice on a Double Turns Day, no
 *  limit on Unlimited today. Jumping again on cleared hills and Endless Hills are free. The game counts them in its own save;
 *  the server sends the allowance. */
export const NEW_HILLS_A_DAY = 1;

/** Pairs of skis won with stars and a right answer (hill/skis.ts, all but the first). */
export const SKIS_TO_WIN = 11;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['wax', 'rescue', 'star', 'skis'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  wax: 'Rocket wax!',
  rescue: 'Save it!',
  star: 'Gold star!',
  skis: 'New skis!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  wax: 'Answer right to go faster down every ramp this go.',
  rescue: 'Answer right to stay on your feet and carry on.',
  star: 'You cleared it! Answer right for the gold star.',
  skis: 'Answer right to win these skis. They are yours to keep.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  wax: 'Rocket wax on!',
  rescue: 'Saved!',
  star: 'Gold star won!',
  skis: 'The skis are yours!',
};
