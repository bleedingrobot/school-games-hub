/**
 * Tiny Weather (id `weather`): every number the server uses (docs/WEATHER-PLAN.md). The game's own numbers are in
 * src/games/weather/village/js/ (world.js for the rules, days.js for the forecasts).
 *
 * The pupil is a small cloud looking after a village: rain, wind, snow, shade and lightning grant wishes. LEVELS forecasts
 * (called levels in the code) over 6 places. The server keeps the highest forecast finished (they open strictly in order)
 * and how many new ones were finished today.
 *
 * A "set" (a visit, in the code) is one go at the maths: VISIT_QUESTIONS maths moments (a big drink, a rainbow, one more
 * chance, a new cloud, double sunbeams), each a question from the pupil's own maths focus, made and marked by the server
 * (way A). When the last one is answered the set is finished: points and achievements count it, and the next maths moment
 * starts a new set.
 */

/** Forecasts in the game: 6 places of 6. */
export const LEVELS = 36;

/** Forecasts anyone can finish on their first day; after those, NEW_LEVELS_A_DAY new ones a NZ day. */
export const FIRST_FORECASTS = 4;

/** New forecasts a NZ day (doubled on a Double Turns Day, no limit on Unlimited today). Replays are free. */
export const NEW_LEVELS_A_DAY = 2;

/** A finished forecast counts only if the last counted one was at least this long ago (ms). The shortest lasts 50 seconds. */
export const MIN_FINISH_MS = 30_000;

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: suns, sunbeams, clouds, funny rain, critters, best Forever Day): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Cloud friends that need a right answer (Puff is free). */
export const FRIENDS_TO_WIN = 6;

/** How long a big drink keeps the cloud full, and a rainbow keeps everybody patient (world.js, bigDrink and rainbow). */
export const DRINK_SECONDS = 15;
export const RAINBOW_SECONDS = 9;

/** The five maths moments, as the game names them. */
export const ACTIVITIES = ['drink', 'rainbow', 'again', 'friend', 'bonus'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  drink: 'Big drink!',
  rainbow: 'Rainbow!',
  again: 'One more chance!',
  friend: 'New cloud!',
  bonus: 'Double sunbeams!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  drink: `Answer right and you stay full of water for ${DRINK_SECONDS} seconds.`,
  rainbow: `Answer right and everybody waits happily for ${RAINBOW_SECONDS} seconds.`,
  again: 'Answer right and everybody comes back outside.',
  friend: 'Answer right and this cloud is yours for good.',
  bonus: 'Answer right to double your sunbeams.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  drink: 'Full to the top!',
  rainbow: 'A rainbow!',
  again: 'Everybody is back!',
  friend: 'A new cloud!',
  bonus: 'Double sunbeams!',
};
