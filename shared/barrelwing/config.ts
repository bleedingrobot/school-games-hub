/**
 * Barrelwing (id `barrelwing`): every number the server and the hub's page need, in one place. The game itself is a pixel platform
 * game: 21 stages, Sky Sprint and Barrel Brawl (from Barrelwing: The Great Sky Heist, an open-source MIT game by lukifer23); its stages,
 * friends and upgrades are in src/games/barrelwing/engine/src/game/data/.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: Super courier, a second wind when the lives run out, the double after a
 * run, and each new friend, trail or upgrade. Each is a question from the pupil's own maths focus (the ladder), made and marked by the
 * server (way A). When the last one is answered the visit is finished: points and achievements count it, and the next maths
 * moment starts a new visit. Finished runs (a stage, a sprint or a brawl) are counted by the server for quests and
 * achievements, at most one every MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stages, gems, friends, trails, upgrades, bests): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** A finished run counts only if the last one counted was at least this long ago (the quickest stages take about 30 s). */
export const MIN_FINISH_MS = 25_000;

/** New stages a pupil can clear each NZ day after the first few (the engine's SaveManager.ts, FREE_STAGES); twice on a Double Turns
 *  Day, no limit on Unlimited today. Replays, Sky Sprint and Barrel Brawl are free. The game counts them in its own save; the
 *  server sends the allowance. */
export const NEW_STAGES_A_DAY = 1;

/** Friends (4), wind trails (6) and upgrade levels (15), each won with sky shards and a right answer (the engine's data/). */
export const PRIZES_TO_WIN = 25;

/** Super courier lasts this many seconds (the engine's GameScene.ts). */
export const SUPER_SECONDS = 15;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['power', 'rescue', 'star', 'unlock'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  power: 'Super courier!',
  rescue: 'Second wind!',
  star: 'Double it!',
  unlock: 'New prize!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  power: 'Answer right and get a big boost straight away.',
  rescue: 'Answer right to keep going.',
  star: 'Answer right to win more sky shards.',
  unlock: 'Answer right to win it. It is yours to keep.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  power: 'Here comes your boost!',
  rescue: 'Off you go again!',
  star: 'More sky shards!',
  unlock: 'It is yours!',
};
