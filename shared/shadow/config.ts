/**
 * Shadow Shift (id `shadow`): every number the server uses (docs/SHADOW-PLAN.md). The game's own numbers are in
 * src/games/shadow/wall/js/ (world.js for the rules, rooms.js for the rooms).
 *
 * A puzzle platform game: a paper person walks on the shadows of toys, and the pupil moves the lamp. LEVELS rooms (called
 * levels in the code) over 6 nights. The server keeps the highest room finished (they open strictly in order) and how many
 * new ones were finished today.
 *
 * A "set" (a visit, in the code) is one go at the maths: VISIT_QUESTIONS maths moments (a bright idea, Moon Jump, the candle
 * lit again, a new paper friend, double moonbeams), each a question from the pupil's own maths focus, made and marked by the
 * server (way A). When the last one is answered the set is finished: points and achievements count it, and the next maths
 * moment starts a new set.
 */

/** Rooms in the game: 6 nights of 6. */
export const LEVELS = 36;

/** Rooms anyone can finish on their first day; after those, NEW_LEVELS_A_DAY new ones a NZ day. */
export const FIRST_ROOMS = 4;

/** New rooms a NZ day (doubled on a Double Turns Day, no limit on Unlimited today). Replays are free. */
export const NEW_LEVELS_A_DAY = 2;

/** A finished room counts only if the last counted one was at least this long ago (ms). A quick pupil's finish is sent again by the page. */
export const MIN_FINISH_MS = 10_000;

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, moonbeams, friends, lamps, drawings, best Candle Run): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Paper friends that need a right answer (Pip is free). */
export const FRIENDS_TO_WIN = 6;

/** How long Moon Jump (jump twice as high) lasts: `moonTime` in src/games/shadow/wall/js/things.js. */
export const MOON_SECONDS = 20;

/** The five maths moments, as the game names them. */
export const ACTIVITIES = ['hint', 'moon', 'candle', 'friend', 'bonus'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  hint: 'A bright idea!',
  moon: 'Moon Jump!',
  candle: 'Light the candle!',
  friend: 'New paper friend!',
  bonus: 'Double moonbeams!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  hint: 'Answer right to see where the lamp should go.',
  moon: `Answer right to jump twice as high for ${MOON_SECONDS} seconds.`,
  candle: 'Answer right to light your candle again and keep running.',
  friend: 'Answer right and this paper friend is yours for good.',
  bonus: 'Answer right to double your moonbeams.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  hint: 'A bright idea!',
  moon: 'Moon Jump!',
  candle: 'The candle is lit!',
  friend: 'A new paper friend!',
  bonus: 'Double moonbeams!',
};
