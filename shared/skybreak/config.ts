/**
 * Skybreak Protocol (id `skybreak`): every tuning number in one place (docs/SKYBREAK-PLAN.md).
 *
 * A "set" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (a Power up 20 seconds into a run, a Patch up
 * when the hull is low, a Mission bonus before the results, a new ace plane in the hangar), each a question from the
 * pupil's own maths focus, made and marked by the server (way A). When the last one is answered the set is finished:
 * points, quests and achievements count it, and the next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/**
 * The game's own save ({ text }: best score, saved planes, settings, ace planes): a plain object no bigger than this
 * (bytes of JSON). The game keeps at most 12 saved planes and 5 recent runs (src/games/skybreak/protocol/js/save.js).
 */
export const MAX_STASH_BYTES = 60_000;

/** Ace sample planes that need a right answer (the other 10 are free): src/games/skybreak/protocol/js/blueprint.js ACE_NAMES. */
export const ACES_TO_UNLOCK = 6;

/**
 * Days with a finished maths set (the server's `days` tally) before each ace plane can be won, in ACE_NAMES order: one opens
 * every 3 such days, so the last comes after 15 school days (docs/SKYBREAK-PLAN.md "Days of new play").
 */
export const ACE_DAYS: readonly number[] = [0, 3, 6, 9, 12, 15];

/** What a right Mission bonus adds to the run's score (src/games/skybreak/protocol/js/main.js BONUS_PERCENT). */
export const BONUS_PERCENT = 20;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['power', 'heal', 'plane', 'bonus'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Power up!',
  heal: 'Patch up!',
  plane: 'Ace plane!',
  bonus: 'Mission bonus!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: 'Answer right for a power-up.',
  heal: 'Answer right to repair half your hull.',
  plane: 'Answer right to unlock this ace plane.',
  bonus: `Run over! Answer right for +${BONUS_PERCENT}% on your score.`,
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  power: 'Power-up on its way!',
  heal: 'Hull patched up!',
  plane: 'Ace plane unlocked!',
  bonus: `+${BONUS_PERCENT}% score!`,
};
