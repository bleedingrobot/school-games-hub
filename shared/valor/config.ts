/**
 * Valor Party (id `valor`, "Valor Party: Boss Rush"): every number the server and the hub's page need, in one place. A pupil leads five
 * little heroes against BOSSES giant bosses (seven lands of three), pressing their skills at the right moment (from Valor Party: Boss Rush,
 * an open-source MIT game by Kenny Tu); the heroes, bosses and battles are in src/games/valor/arena/.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: full power, a team heal, getting everybody up, a new hero and a golden chest.
 * Each is a question from the pupil's own maths focus (the ladder), made and marked by the server (way A). When the last one is
 * answered the visit is finished: points and achievements count it, and the next maths moment starts a new visit. Finished battles
 * are counted by the server for quests and achievements, at most one every MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, heroes, experience, skill points, bests): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** A finished battle counts only if the last one counted was at least this long ago. */
export const MIN_FINISH_MS = 30_000;

/** Bosses, seven lands of three. */
export const BOSSES = 21;

/** Bosses ready from the first day. */
export const FREE_BOSSES = 3;

/** New bosses a pupil can beat each NZ day after the first FREE_BOSSES; twice on a Double Turns Day, no limit on Unlimited
 *  today. Replays are free. The game counts them in its own save; the server sends the allowance. */
export const NEW_BOSSES_A_DAY = 1;

/** New heroes won along the way with a right answer (all but the ones a pupil starts with). */
export const HEROES_TO_WIN = 15;

/** Full power lasts this many seconds. */
export const POWER_SECONDS = 12;

/** The five maths moments, as the game names them. */
export const ACTIVITIES = ['power', 'heal', 'revive', 'hero', 'bonus', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Full power!',
  heal: 'Team heal!',
  revive: 'Everybody up!',
  hero: 'New hero!',
  bonus: 'Golden chest!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: `Answer right: every skill is ready and your team is twice as strong for ${POWER_SECONDS} seconds.`,
  heal: 'Answer right to give your whole team lots of health back.',
  revive: 'Your team needs a rest. Answer right and they all jump back up.',
  hero: 'Answer right and this hero joins your team for good.',
  bonus: 'Answer right to open it: double team XP and a skill point.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your skill points.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  power: 'Full power is on!',
  heal: 'Your team feels great!',
  revive: 'Your team is back!',
  hero: 'A new hero joins you!',
  bonus: 'Double prizes!',
  upgrade: 'Upgraded!',
};
