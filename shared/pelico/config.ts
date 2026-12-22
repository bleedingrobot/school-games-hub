/**
 * Pelico Mania (id `pelico`): every number the server and the hub's page need, in one place. The game itself is a pelican on
 * a springy trials bike, 56 stages in six worlds (Pelico Mania, an open-source MIT game by Bukati); the stages are in
 * src/games/pelico/bike/stages.ts.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: super wings, two more helmets, the gold star after finishing a
 * stage, and each new bike. Each is a question from the pupil's own maths focus (the ladder), made and marked by the server
 * (way A). When the last one is answered the visit is finished: points and achievements count it, and the next maths moment
 * starts a new visit. Finished goes are counted by the server for quests and achievements, at most one every MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, bikes, bests, and the best ride on the newest stages for its ghost): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 40_000;

/** A finished go counts only if the last one counted was at least this long ago (a quick stage takes about 25 s). */
export const MIN_FINISH_MS = 20_000;

/** New stages a pupil can finish each NZ day after the first few (bike/save.ts FREE_STAGES); twice on a Double Turns Day, no
 *  limit on Unlimited today. Riding finished stages again and Fish Rush are free. The game counts them in its own save;
 *  the server sends the allowance. */
export const NEW_STAGES_A_DAY = 3;

/** Bikes won with stars and a right answer (bike/rides.ts, all but the first). */
export const RIDES_TO_WIN = 11;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['wings', 'rescue', 'star', 'ride'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  wings: 'Super wings!',
  rescue: 'One more try!',
  star: 'Gold star!',
  ride: 'New bike!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  wings: 'Answer right and your wings fill up twice as fast this go.',
  rescue: 'Answer right to carry on from here.',
  star: 'You finished it! Answer right for the gold star.',
  ride: 'Answer right to win this bike. It is yours to keep.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  wings: 'Super wings on!',
  rescue: 'Off you go again!',
  star: 'Gold star won!',
  ride: 'The bike is yours!',
};
