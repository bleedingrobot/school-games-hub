/**
 * Spellbound Orbit (id `orbit`): every tuning number in one place (docs/ORBIT-PLAN.md).
 *
 * A wizard tower-defence game: LEVELS nights (called levels in the code) over 5 planets. The server keeps the highest night
 * won (they open strictly in order) and how many new ones were won today.
 *
 * A "set" (a visit, in the code) is one go at the maths: VISIT_QUESTIONS maths moments (Starlight, Mend, Second Dawn, a new
 * wizard, two relics, double crystals), each a question from the pupil's own maths focus, made and marked by the server
 * (way A). When the last one is answered the set is finished: points and achievements count it, and the next maths moment
 * starts a new set.
 */

/** Nights in the game: 5 planets of 4, the fourth with a boss. */
export const LEVELS = 20;

/** Nights anyone can win on their first day; after those, NEW_LEVELS_A_DAY new ones a NZ day. */
export const FIRST_NIGHTS = 3;

/** New nights a NZ day (doubled on a Double Turns Day, no limit on Unlimited today). Replays are free. */
export const NEW_LEVELS_A_DAY = 1;

/** A finished night counts only if the last counted one was at least this long ago (ms). */
export const MIN_FINISH_MS = 15_000;

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, crystals, wizards, Spellbook, best Long Night): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Wizards that need a right answer (Fire, Ice and Thunder are free). */
export const HEROES_TO_UNLOCK = 5;

/** How long Starlight (everyone twice as strong) lasts: STARLIGHT in public/orbit/js/data.js. */
export const STARLIGHT_SECONDS = 15;

/** The six maths moments, as the game names them. */
export const ACTIVITIES = ['power', 'heal', 'revive', 'hero', 'relic', 'bonus', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Starlight!',
  heal: 'Mend the planet!',
  revive: 'Second Dawn!',
  hero: 'New wizard!',
  relic: 'Two relics!',
  bonus: 'Double crystals!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: `Answer right and every wizard is twice as strong for ${STARLIGHT_SECONDS} seconds.`,
  heal: 'Answer right to give the planet half its health back.',
  revive: 'Answer right to wake the planet up and blow every foe away.',
  hero: 'Answer right and this wizard joins you for good.',
  relic: 'Answer right to take two relics instead of one.',
  bonus: 'Answer right to double your crystals.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your gold and crystals.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  power: 'Starlight!',
  heal: 'Planet mended!',
  revive: 'A new day!',
  hero: 'A new wizard!',
  relic: 'Pick two!',
  bonus: 'Double crystals!',
  upgrade: 'Upgraded!',
};
