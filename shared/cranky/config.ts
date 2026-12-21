/**
 * Cranky Coop (id `cranky`): every tuning number in one place. A farmyard slingshot game (an open-source MIT game by John
 * Houser): fling cranky hens at the raccoons hiding in barn forts.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: a spare hen when the last hen is used up, a bonus hen during a
 * level, the egg bonus on the level-cleared card, and trying a new hat the first time. Each is a question from the
 * pupil's own maths focus (the ladder), made and marked by the server (way A). When the last one is answered the visit
 * is finished: points, quests and achievements count it, and the next maths moment starts a new visit.
 */
/** New levels a pupil can clear each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited today.
 *  Replays of levels already cleared are free. The game counts them in its own save; the server sends the allowance. */
export const NEW_LEVELS_A_DAY = 2;

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best score, balls tried, games played): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** The egg bonus on the level-cleared card: a right answer adds this share of the level's score (for best scores and stars). */
export const BONUS_PERCENT = 20;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['rescue', 'lucky', 'bonus', 'wear'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  rescue: 'Spare hen!',
  lucky: 'Bonus hen!',
  bonus: 'Egg bonus!',
  wear: 'New hat!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  rescue: 'Answer right for one more hen.',
  lucky: 'Answer right to add a power hen to your line.',
  bonus: `Answer right to add ${BONUS_PERCENT}% to this level's score.`,
  wear: 'Answer right to try it. It stays yours after that.',
};
