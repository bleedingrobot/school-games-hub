/**
 * Echo Cave (id `echo`): every number the server uses (docs/ECHO-PLAN.md). The game's own numbers are in
 * src/games/echo/cave/js/ (world.js for the rules, caves.js for the maps).
 *
 * An exploring puzzle seen from above: Pip the baby bat squeaks in the dark, each squeak lights the walls for a moment, and
 * wakes the Grumps. LEVELS caves (called levels in the code) in 6 places. The server keeps the highest cave finished (they
 * open strictly in order) and how many new ones were finished today.
 *
 * A "set" (a visit, in the code) is one go at the maths: VISIT_QUESTIONS maths moments (a firefly trail, a Glow Berry, the
 * moon brought back, a new bat friend, double fireflies), each a question from the pupil's own maths focus, made and marked by
 * the server (way A). When the last one is answered the set is finished: points and achievements count it, and the next maths
 * moment starts a new set.
 */

/** Caves in the game: 6 places of 6. */
export const LEVELS = 36;

/** Caves anyone can finish on their first day; after those, NEW_LEVELS_A_DAY new ones a NZ day. */
export const FIRST_CAVES = 4;

/** New caves a NZ day (doubled on a Double Turns Day, no limit on Unlimited today). Replays are free. */
export const NEW_LEVELS_A_DAY = 2;

/** A finished cave counts only if the last counted one was at least this long ago (ms). A quick pupil's finish is sent again by the page. */
export const MIN_FINISH_MS = 5_000;

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, fireflies, friends, squeaks, lost pups, best Moon Run): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Bat friends that need a right answer (Pip is free). */
export const FRIENDS_TO_WIN = 6;

/** How long a Glow Berry lasts: `glowTime` in src/games/echo/cave/js/things.js. */
export const GLOW_SECONDS = 20;

/** The five maths moments, as the game names them. */
export const ACTIVITIES = ['hint', 'glow', 'moon', 'friend', 'bonus'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  hint: 'Firefly trail!',
  glow: 'Glow Berry!',
  moon: 'Bring back the moon!',
  friend: 'New bat friend!',
  bonus: 'Double fireflies!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  hint: 'Answer right and fireflies show you the way.',
  glow: `Answer right and Pip glows brightly for ${GLOW_SECONDS} seconds.`,
  moon: 'Answer right to bring back the moon and keep running.',
  friend: 'Answer right and this bat friend is yours for good.',
  bonus: 'Answer right to double your fireflies.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  hint: 'A firefly trail!',
  glow: 'You are glowing!',
  moon: 'The moon is back!',
  friend: 'A new bat friend!',
  bonus: 'Double fireflies!',
};
