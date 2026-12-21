/**
 * Kaiju Dokan (id `kaiju`): every tuning number in one place (docs/KAIJU-PLAN.md).
 *
 * A "set" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (a Power up that fills the magma breath, a
 * Second wind when the kaiju's HP is low, a Rampage bonus before the results, a new kaiju colour), each a question from
 * the pupil's own maths focus, made and marked by the server (way A). When the last one is answered the set is
 * finished: points, quests and achievements count it, and the next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best score, settings, kaiju colours): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Kaiju colours that need a right answer (the first is free): vendor/kaiju-dokan/src/kaijuColours.ts. */
export const COLOURS_TO_UNLOCK = 6;

/** What a right Rampage bonus adds to the final score (vendor/kaiju-dokan/src/game/game.ts RAMPAGE_BONUS). */
export const RAMPAGE_BONUS_PERCENT = 20;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['power', 'heal', 'colour', 'bonus'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Power up!',
  heal: 'Second wind!',
  colour: 'New colour!',
  bonus: 'Rampage bonus!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: 'Answer right to fill your magma breath.',
  heal: 'Answer right to get half your HP back.',
  colour: 'Answer right to unlock this kaiju colour.',
  bonus: `Rampage over! Answer right for +${RAMPAGE_BONUS_PERCENT}% on your score.`,
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  power: 'Magma breath is full!',
  heal: '+50% HP!',
  colour: 'New colour unlocked!',
  bonus: `+${RAMPAGE_BONUS_PERCENT}% score!`,
};

/** New rampages a pupil can start each NZ day (James, 21 Dec 2026: "a few weeks out of each game"); twice on a Double Turns
 *  Day, no limit on Unlimited today. The game page counts them in the pupil's own save; the server sends the allowance. */
export const RAMPAGES_A_DAY = 10;
