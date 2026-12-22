/**
 * Block City Pizza Dash (id `pizza`): every number the server and the hub's page need, in one place. The game itself is a 3D
 * block city where you deliver hot pizzas in a kart: 20 shifts, Pizza Rush and My City (from Trevor Banks's open-source MIT game
 * Block City Pizza Dash); the shifts are in src/games/pizza/city/js/shifts.js.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: three turbos, a second chance, the gold star after a won shift, and
 * each new kart. Each is a question from the pupil's own maths focus (the ladder), made and marked by the server (way A).
 * When the last one is answered the visit is finished: points and achievements count it, and the next maths moment starts a
 * new visit. Finished drives (a shift or a Pizza Rush) are counted by the server for quests and achievements, at most one
 * every MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, karts, blocks, bests): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** A finished drive counts only if the last one counted was at least this long ago (the quickest real shifts take about 25 s). */
export const MIN_FINISH_MS = 20_000;

/** New shifts a pupil can finish each NZ day after the first few (city/js/save.js FREE_SHIFTS); twice on a Double Turns Day, no
 *  limit on Unlimited today. Replays, Pizza Rush and My City are free. The game counts them in its own save; the server sends
 *  the allowance. */
export const NEW_SHIFTS_A_DAY = 1;

/** Karts won with stars and a right answer (city/js/karts.js, all but the first). */
export const KARTS_TO_WIN = 10;

/** Turbos for one right answer, and the seconds a second chance gives (city/js/dash.js). */
export const TURBOS = 3;
export const RESCUE_SECONDS = 20;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['turbo', 'rescue', 'star', 'kart'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  turbo: '3 Turbos!',
  rescue: 'Second chance!',
  star: 'Gold star!',
  kart: 'New kart!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  turbo: `Answer right for ${TURBOS} turbo boosts.`,
  rescue: 'Answer right to keep driving.',
  star: 'You won! Answer right for the gold star.',
  kart: 'Answer right to win this kart. It is yours to keep.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  turbo: 'Turbos ready!',
  rescue: 'You are back on the road!',
  star: 'Gold star won!',
  kart: 'The kart is yours!',
};
