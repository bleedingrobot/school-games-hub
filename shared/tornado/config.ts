/**
 * Tornado Simulator (id `tornado`): every number the server and the hub's page need, in one place. The game itself is a 3D
 * twister in a toy model county where nobody lives (Tornado Simulator: Storm County by oryn-dev, MIT): a Storm Season of 24
 * storms in six places, the Big Storm, a Sandbox and the Storm Lab, all in src/games/tornado/storm/.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: Mega Twister, the Second wind, the gold star (with double coins)
 * after a storm, and each new twister look. Each is a question from the pupil's own maths focus (the ladder), made and marked
 * by the server (way A). When the last one is answered the visit is finished: points and achievements count it, and the next
 * maths moment starts a new visit. Finished storms are counted by the server for quests and achievements, at most one every
 * MIN_FINISH_MS.
 */
/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, coins, upgrades, twister looks, bests): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** A finished storm (Storm Season or Big Storm; not the Sandbox) counts only if the last one counted was at least this long ago. */
export const MIN_FINISH_MS = 40_000;

/** New Storm Season storms a pupil can pass each NZ day after the first three; twice on a Double Turns Day, no limit on
 *  Unlimited today. Replays are free. The game counts them in its own save; the server sends the allowance. */
export const NEW_STORMS_A_DAY = 1;

/** Twister looks won with stars and a right answer. */
export const PRIZES_TO_WIN = 14;

/** A right answer in a Mega Twister moment makes the pupil the biggest twister for this many seconds. */
export const MEGA_SECONDS = 8;

/** A right Second wind answer gives this many more seconds. */
export const SECOND_WIND_SECONDS = 30;

/** The maths moments, as the game names them (`upgrade`: one question before each upgrade is bought; no tally of its own). */
export const ACTIVITIES = ['power', 'rescue', 'star', 'unlock', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Mega Twister!',
  rescue: 'Second wind!',
  star: 'Double it!',
  unlock: 'New look!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: `Answer right to be the biggest twister for ${MEGA_SECONDS} seconds.`,
  rescue: `Answer right to get ${SECOND_WIND_SECONDS} more seconds.`,
  star: 'Answer right to double your coins and win the gold star.',
  unlock: 'Answer right to win it. It is yours to keep.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your coins.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  power: 'Mega Twister is on!',
  rescue: 'The wind is back!',
  star: 'Coins doubled!',
  unlock: 'It is yours!',
  upgrade: 'Upgraded!',
};
