/**
 * Musical Match Saga (id `match`): every tuning number in one place. A match-3 game with musical instruments (an open-source MIT game by
 * Hannah Olbrich): swap instruments into rows of three to reach each level's goals before the moves or the clock run out.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: five more moves when the moves run out, more time when the clock
 * runs out, a power note during a level, the encore bonus on the level-complete card, and a combo bonus when a combo pops. Each is a question from the
 * pupil's own maths focus (the ladder), made and marked by the server (way A). When the last one is answered the visit
 * is finished: points, quests and achievements count it, and the next maths moment starts a new visit.
 */
/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: the level game, best score, badges, leaderboard): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** The encore bonus on the level-complete card: a right answer adds this share of the level's score (for best scores). */
export const BONUS_PERCENT = 20;

/** Moves a right answer adds when the moves run out (once a level). */
export const KEEP_GOING_MOVES = 5;

/** Seconds a right answer adds when the clock runs out (once a level; doubled on Extra time). */
export const MORE_TIME_SECONDS = 30;

/** New levels a pupil can win each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited today.
 *  Replays of levels already won are free. The game counts them in its own save; the server sends the allowance. */
export const NEW_LEVELS_A_DAY = 3;

/** Combo questions a level attempt (a combo pops one), at least COMBO_GAP moves apart (public/match/src/hubMoments.js). */
export const COMBO_ASKS = 3;

/** The maths moments, as the game names them. */
export const ACTIVITIES = ['rescue', 'lucky', 'bonus', 'clock', 'combo'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  rescue: 'Keep going!',
  lucky: 'Power note!',
  bonus: 'Encore bonus!',
  clock: 'More time!',
  combo: 'Combo!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  rescue: `Answer right for ${KEEP_GOING_MOVES} more moves.`,
  lucky: 'Answer right to drop a power note on the board.',
  bonus: `Answer right to add ${BONUS_PERCENT}% to this level's score.`,
  clock: `Answer right for ${MORE_TIME_SECONDS} more seconds.`,
  combo: 'Answer right to double this combo\'s points and get one more move.',
};
