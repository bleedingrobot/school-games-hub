/**
 * Slime Tamer (id `slime`): every tuning number the hub and the server share (docs/SLIME-PLAN.md).
 *
 * Make friends with wobbly slimes: LEVELS floors ("levels" in the code) in ten gates, each finished by reaching its
 * stairs or its guardian. The server keeps the highest floor finished (floors open strictly in order) and how many new
 * ones were finished today. The game's own numbers live in src/games/slime/tamer/js/rules.js.
 *
 * A "set" (a visit, in the code) is one go at the maths: VISIT_QUESTIONS maths moments (Wobble Power, a Friend Treat, a
 * Rescue, a Perfect Fusion, a Golden Chest), each a question from the pupil's own maths focus, made and marked by the
 * server (way A). When the last one is answered the set is finished: points and achievements count it, and the next
 * maths moment starts a new set.
 */

/** Floors on the road through the ten gates (STEPS in tamer/js/road.js is the same number; a test checks). */
export const LEVELS = 33;

/** Gates the floors belong to. */
export const GATES = 10;

/** Slimes in the Slime Book. */
export const SLIMES = 200;

/** New levels a NZ day (doubled on a Double Turns Day, no limit on Unlimited today). Replays are free. */
export const NEW_LEVELS_A_DAY = 2;

/** A finished level counts only if the last counted one was at least this long ago (ms). */
export const MIN_FINISH_MS = 8_000;

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: slimes, team, coins, book, settings): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** The five maths moments, as the game names them. */
export const ACTIVITIES = ['power', 'treat', 'rescue', 'fuse', 'chest', 'upgrade'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Wobble Power!',
  treat: 'Friend Treat!',
  rescue: 'Rescue!',
  fuse: 'Perfect Fusion!',
  chest: 'Golden Chest!',
  upgrade: 'Upgrade!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: 'Answer right to make your whole team much stronger for 3 rounds.',
  treat: 'Answer right and the slimes are much more likely to be your friends.',
  rescue: 'Your slimes are worn out! Answer right to bounce them all back up.',
  fuse: 'Answer right to give your new slime 2 extra strength stars.',
  chest: 'Answer right to get double treasure.',
  upgrade: 'Answer right to buy this upgrade. Get it wrong and you keep your coins.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  power: 'Wobble Power!',
  treat: 'Yum! They love it.',
  rescue: 'Boing! Everyone is back up!',
  fuse: 'A Perfect Fusion!',
  chest: 'Double treasure!',
  upgrade: 'Upgraded!',
};
