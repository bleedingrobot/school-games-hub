/**
 * CatDuck Pinball (id `catduck`): every tuning number in one place. Pond pinball (an open-source MIT game by bindy): flip
 * the ball round lily-pad bumpers, light C-A-T and D-U-C-K, don't let it drain.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: a rescue ball when the last ball drains, a lucky start before a
 * game, the pond bonus on the game-over card, and trying a new ball the first time. Each is a question from the pupil's
 * own maths focus (the ladder), made and marked by the server (way A). When the last one is answered the visit is
 * finished: points, quests and achievements count it, and the next maths moment starts a new visit.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best score, balls tried, games played): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** The pond bonus on the game-over card: a right answer adds this share of the game's score (for the best score and new balls). */
export const BONUS_PERCENT = 20;

/** Seconds of double score a lucky start gives (the CAT multiplier, lit from the first launch). */
export const LUCKY_SECONDS = 30;

/** The six tables (public/catduck/src/tables.js has their layouts, words and paintings), in the order the menu shows them. */
export const TABLE_IDS = ['pond', 'candy', 'snow', 'jungle', 'space', 'pirate'] as const;
export type TableId = (typeof TABLE_IDS)[number];
export const isTableId = (v: unknown): v is TableId => typeof v === 'string' && (TABLE_IDS as readonly string[]).includes(v);

export const TABLE_NAME: Record<TableId, string> = {
  pond: 'Lily Pond', candy: 'Candy Castle', snow: 'Snowy Peak', jungle: 'Jungle Temple', space: 'Star Station', pirate: 'Pirate Cove',
};

/** Levels on each table. Reaching a level's score ends the game, cleared; the next go plays the next level. */
export const LEVELS = 10;

/** Levels a pupil can clear on each table in one NZ day (after that the table is free play until tomorrow). */
export const LEVELS_PER_DAY = 2;

/**
 * The score that clears each level, per table (set from a bot simulation of a beginner who misses 3 flips in 10: level 7
 * is about their middle score, level 10 nearly twice it). Some tables score far more than others, so each has its own.
 */
export const LEVEL_TARGETS: Record<TableId, readonly number[]> = {
  pond: [6000, 10000, 14000, 20000, 26000, 32000, 40000, 51000, 63000, 77000],
  candy: [1500, 2600, 3600, 5000, 6500, 8000, 10000, 13000, 16000, 19500],
  snow: [500, 900, 1200, 1800, 2300, 2800, 3600, 4400, 5500, 6500],
  jungle: [800, 1400, 2000, 2800, 3600, 4500, 5500, 7000, 8500, 10500],
  space: [5000, 8500, 12000, 17500, 23000, 28000, 35000, 44000, 54000, 66000],
  pirate: [900, 1500, 2100, 3000, 3900, 4800, 6000, 7500, 9500, 11500],
};

/** The maths moments, as the game names them. `endless`: in Endless mode (all ten levels cleared) every lost ball asks one. */
export const ACTIVITIES = ['rescue', 'lucky', 'bonus', 'wear', 'endless'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  rescue: 'Rescue ball!',
  lucky: 'Lucky start!',
  bonus: 'Pond bonus!',
  wear: 'New ball!',
  endless: 'Keep going!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  rescue: 'Answer right for one more ball.',
  lucky: `Answer right to start with double score for ${LUCKY_SECONDS} seconds.`,
  bonus: `Answer right to add ${BONUS_PERCENT}% to this game's score.`,
  wear: 'Answer right to play with it. It stays yours after that.',
  endless: 'Answer right to get the ball back and keep your score going.',
};
