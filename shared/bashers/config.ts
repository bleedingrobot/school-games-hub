/**
 * Sky Bashers (id `bashers`): every number the server and the pages share (docs/BASHERS-PLAN.md). The fighting's own numbers
 * are in src/games/bashers/engine/ (heroes.ts, sim.ts, levels.ts).
 *
 * A "set" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (Super power, a Comeback, Double coins, a new
 * hero), each a question from the pupil's own maths focus, made and marked by the server (way A). When the last one is
 * answered the set is finished: points, quests and achievements count it, and the next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, coins, heroes, colours): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Fights in each world, the last one its boss. */
export const FIGHTS_IN_WORLD = 4;

/**
 * Pacing (James, 21 Dec 2026: 3 to 4 weeks out of each game). A maths day is a day with a finished maths set, counted by the
 * server (`tallies.days`). World n opens once its number of maths days is done and the world before it is beaten.
 */
export const WORLD_DAYS = [0, 1, 3, 5, 7, 9, 11, 13, 15, 18] as const;
export const WORLDS = WORLD_DAYS.length;

/** Maths days before each of the six locked heroes can be won (Kiwi and Woolly are free). */
export const HERO_DAYS = { penguin: 0, kea: 2, tuatara: 5, robot: 8, dragon: 11, tiger: 14 } as const;
export const HEROES_TO_UNLOCK = Object.keys(HERO_DAYS).length;

/** How long Super power lasts (seconds), and how long into a fight its button shows. */
export const SUPER_SECONDS = 12;
export const SUPER_AFTER_SECONDS = 8;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['power', 'heal', 'hero', 'bonus'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Super power!',
  heal: 'Comeback!',
  hero: 'New hero!',
  bonus: 'Double coins!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: `Answer right to be big, strong and speedy for ${SUPER_SECONDS} seconds.`,
  heal: 'Answer right for one more life in this fight.',
  hero: 'Answer right and this hero joins your team.',
  bonus: 'You won! Answer right to double your coins.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  power: 'Super power!',
  heal: '+1 life!',
  hero: 'New hero!',
  bonus: 'Coins doubled!',
};
