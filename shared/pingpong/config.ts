/**
 * Hyper Ping Pong (id `pingpong`): every number the server and the hub's page need, in one place. The game itself is a 3D
 * table tennis World Tour against 20 robots (Hyper Ping Pong, an open-source MIT game by Danji Tosaka); how each robot plays is
 * in src/games/pingpong/table/js/foes.js.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: the Power bat, playing a lost point again, the gold star after a
 * tour win, and each new bat. Each is a question from the pupil's own maths focus (the ladder), made and marked by the
 * server (way A). When the last one is answered the visit is finished: points and achievements count it, and the next maths
 * moment starts a new visit. Finished matches are counted by the server for quests and achievements, at most one every
 * MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, bats, bests): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** A finished match counts only if the last one counted was at least this long ago (the quickest real matches take about 25 s). */
export const MIN_FINISH_MS = 20_000;

/** New tour players a pupil can beat each NZ day after the first few (table/js/save.js FREE_FOES); twice on a Double Turns
 *  Day, no limit on Unlimited today. Replays, Quick match and Hyper Rally are free. The game counts them in its own save; the
 *  server sends the allowance. */
export const NEW_FOES_A_DAY = 1;

/** Bats won with stars and a right answer (table/js/bats.js, all but the first). */
export const BATS_TO_WIN = 11;

/** The Power bat lasts this many points (table/js/match.js). */
export const POWER_POINTS = 3;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['power', 'rescue', 'star', 'bat'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Power bat!',
  rescue: 'Save it!',
  star: 'Gold star!',
  bat: 'New bat!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: `Answer right for a bigger bat and harder shots for ${POWER_POINTS} points.`,
  rescue: 'Answer right to play on.',
  star: 'You won! Answer right for the gold star.',
  bat: 'Answer right to win this bat. It is yours to keep.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  power: 'Power bat ready!',
  rescue: 'You are back in!',
  star: 'Gold star won!',
  bat: 'The bat is yours!',
};
