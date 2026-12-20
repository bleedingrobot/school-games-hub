/**
 * Snowdrift Valley (id `snowdrift`): every tuning number in one place. A cozy 3D Christmas penguin valley (an open-source
 * MIT game, zaydm2/test-penguin-game): waddle, belly-slide, fish, brew cocoa and find hidden gifts.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: the gift bonus when a hidden gift is found, doubling the coins
 * for a fish, the lucky snowflake on the HUD and the Outfitter deal (half price). Each is a question from the pupil's own
 * maths focus (the ladder), made and marked by the server (way A). When the last one is answered the visit is finished:
 * points, quests and achievements count it, and the next maths moment starts a new visit.
 */
/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: the valley's save as JSON): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Extra coins a right answer adds to a found gift (the gift itself gives 25). */
export const GIFT_BONUS = 25;

/** Coins a right answer at the lucky snowflake gives. */
export const FLAKE_COINS = 20;

/** The lucky snowflake comes back this long after it was last used (seconds of play). */
export const FLAKE_EVERY_S = 90;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['gift', 'flake', 'fish', 'shop'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  gift: 'Gift bonus!',
  flake: 'Lucky snowflake!',
  fish: 'Double coins!',
  shop: 'Outfitter deal!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  gift: `Answer right for ${GIFT_BONUS} more coins.`,
  flake: `Answer right for ${FLAKE_COINS} coins.`,
  fish: 'Answer right to double the coins for this catch.',
  shop: 'Answer right to get it for half price.',
};
