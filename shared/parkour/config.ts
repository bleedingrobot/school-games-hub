/**
 * Parkour Universe (id `parkour`): every tuning number in one place (docs/PARKOUR-PLAN.md).
 *
 * A "set" (a visit, in the code) is one go: VISIT_QUESTIONS maths moments (Rocket boots for a level, a Time bonus after a
 * level, a new runner skin, a new world to explore), each a question from the pupil's own maths focus, made and marked by
 * the server (way A). When the last one is answered the set is finished: points, quests and achievements count it, and
 * the next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** New levels (campaign levels and level codes not cleared before) a pupil can clear each NZ day (James, 21 Dec 2026): ceil(100 / 15),
 *  so the campaign lasts 3+ school weeks. Twice on a Double Turns Day, no limit on Unlimited today. Replays, Turbo, the Moon and the
 *  worlds are free. The game counts them in its own save (`day`); the server sends the allowance. */
export const NEW_LEVELS_A_DAY = 7;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: cleared levels, best times, skins, worlds, settings, a few builds): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 60_000;

/** Runner skins that need a right answer (the first is free): src/games/parkour/course/hub-parts.js SKINS. */
export const SKINS_TO_UNLOCK = 6;

/** Worlds that need a right answer (Earth Sandbox is free): src/games/parkour/course/index.html WORLDS. */
export const WORLDS_TO_UNLOCK = 5;

/** How long Rocket boots last (seconds) and how much higher they jump. */
export const BOOTS_SECONDS = 20;

/** What a right Time bonus takes off the level's time (src/games/parkour/course/index.html TIME_BONUS). */
export const TIME_BONUS_PERCENT = 10;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['boots', 'world', 'skin', 'bonus'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  boots: 'Rocket boots!',
  world: 'New world!',
  skin: 'New runner!',
  bonus: 'Time bonus!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  boots: `Answer right for ${BOOTS_SECONDS} seconds of super jumps.`,
  world: 'Answer right to unlock this world.',
  skin: 'Answer right to unlock this runner.',
  bonus: `Level done! Answer right to take ${TIME_BONUS_PERCENT}% off your time.`,
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  boots: 'Rocket boots on!',
  world: 'New world unlocked!',
  skin: 'New runner unlocked!',
  bonus: `${TIME_BONUS_PERCENT}% off your time!`,
};
