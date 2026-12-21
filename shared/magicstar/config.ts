/**
 * Magic Star Adventure (id `magicstar`): every tuning number in one place (docs/MAGICSTAR-PLAN.md).
 *
 * A "set" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (Star power, an Extra heart after losing one,
 * a Level bonus before the results, a new hero), each a question from
 * the pupil's own maths focus, made and marked by the server (way A). When the last one is answered the set is
 * finished: points, quests and achievements count it, and the next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best scores, worlds, settings, heroes): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Heroes that need a right answer (Explorer is free): vendor/magic-star/src/game/characters.js. */
export const HEROES_TO_UNLOCK = 7;

/** Worlds in the game (vendor/magic-star/src/game/levels.js; 6-10 added for the hub). */
export const WORLDS = 10;

/** What a right Level bonus adds to the level's score (vendor/magic-star/src/main.js LEVEL_BONUS). */
export const LEVEL_BONUS_PERCENT = 20;

/** How long Star power lasts (vendor/magic-star/src/game/Game.js STAR_POWER_SECONDS). */
export const STAR_POWER_SECONDS = 12;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['power', 'heal', 'hero', 'bonus'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Star power!',
  heal: 'Extra heart!',
  hero: 'New hero!',
  bonus: 'Level bonus!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: `Answer right for ${STAR_POWER_SECONDS} seconds of every power-up at once.`,
  heal: 'Answer right to get a heart back.',
  hero: 'Answer right to unlock this hero.',
  bonus: `Level done! Answer right for +${LEVEL_BONUS_PERCENT}% on your score.`,
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  power: 'Star power!',
  heal: '+1 heart!',
  hero: 'New hero unlocked!',
  bonus: `+${LEVEL_BONUS_PERCENT}% score!`,
};
