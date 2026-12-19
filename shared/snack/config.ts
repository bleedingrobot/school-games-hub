/**
 * Snack Hole (id `snack`): every tuning number in one place (docs/SNACK-PLAN.md).
 *
 * A "snack stack" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (extra time when a round's clock runs
 * out, a bonus bite after a round, buying in the shop), each a question from the pupil's own maths focus, made and marked
 * by the server (way A). When the last one is answered the stack is finished: points, quests and achievements count it,
 * and the next maths moment starts a new stack.
 */

/** Maths moments in one snack stack (about 3 to 6 rounds of play). */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a stack, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: the original game's save text): a plain object no bigger than this (bytes of JSON). */
export const MAX_HOLE_BYTES = 100_000;

/** Seconds a right "extra time" answer adds to a round (the game itself adds them: src/games/snack/hole). */
export const OVERTIME_SECONDS = 10;
/** Share of a round's cash a right "bonus bite" answer adds. */
export const BONUS_SHARE = 0.25;

/** The three maths moments, as the game names them. */
export const ACTIVITIES = ['overtime', 'bonus', 'shop'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  overtime: 'Extra time!',
  bonus: 'Bonus bite!',
  shop: 'Buy it!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  overtime: `Answer right for ${OVERTIME_SECONDS} more seconds of snacking.`,
  bonus: `Answer right for ${BONUS_SHARE * 100}% more cash from this round.`,
  shop: 'Answer right to buy it. A wrong answer keeps your cash.',
};

/**
 * Rounds a day (James, 20 Dec 2026: "lets go 10 a day"): Tier 10 took him 245 rounds, so a child finishes in about a month.
 * Classic and Tour rounds both count. Unlimited turns today lifts it; a Century Chest Double Turns Day doubles it.
 */
export const ROUNDS_A_DAY = 10;
