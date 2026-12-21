/**
 * Rugby Goal Kick (id `rugby`): every tuning number in one place (docs/RUGBY-PLAN.md).
 *
 * A "set" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (a Coach's tip for a full aim line, a Second
 * chance at a missed kick, a new ball design, a bonus point after each goal), each a question from the pupil's own maths focus, made and marked by the
 * server (way A). When the last one is answered the set is finished: points, quests and achievements count it, and the
 * next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best scores, settings, ball designs): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Ball designs that need a right answer (the Classic ball is free): src/games/rugby/kick/src/world/ball.js BALLS. */
export const BALLS_TO_UNLOCK = 6;

/** Bonus points a right answer after a goal adds to the match score (Match and Daily). */
export const GOAL_BONUS = 1;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['tip', 'retry', 'ball', 'bonus'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  tip: 'Coach’s tip!',
  retry: 'Second chance!',
  ball: 'New ball!',
  bonus: 'Goal bonus!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  tip: 'Answer right to see the whole aim line for this kick.',
  retry: 'Answer right to take that kick again.',
  ball: 'Answer right to unlock this ball.',
  bonus: `Great kick! Answer right for +${GOAL_BONUS} bonus point.`,
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  tip: 'Full aim line this kick!',
  retry: 'Take that kick again!',
  ball: 'New ball unlocked!',
  bonus: `+${GOAL_BONUS} bonus point!`,
};

/** Matches a pupil can start each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited today.
 *  The game counts them in its own save; the server sends the allowance. */
export const MATCHES_A_DAY = 10;
