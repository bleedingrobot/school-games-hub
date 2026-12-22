/**
 * Hivebound (id `hivebound`): every tuning number in one place. A cozy 3D bee game: fly hex to hex, gather nectar, befriend
 * wild bees and build the Queen's hive (Hivebound, an open-source MIT game by zernonia).
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: a Busy Buzz (fast wings and gathering for 90 seconds), coaxing a shy
 * wild bee back after the befriending dance, and more golden pollen beside a golden spot. Each is a question from the
 * pupil's own maths focus (the ladder), made and marked by the server (way A). When the last one is answered the visit is
 * finished: points and achievements count it, and the next maths moment starts a new visit. Pouches flown home to the hive
 * (a "finish") are counted by the server for quests and achievements, at most one every MIN_FINISH_MS.
 */

/** New parts of the Queen's story (16 requests) a pupil can hand in each NZ day; twice on a Double Turns Day, no limit on
 *  Unlimited today. The very first request (a short how-to) is free, so the story lasts 15 school days. Flying, gathering,
 *  building, bees and little wishes never stop. The game counts them in its own save; the server sends the allowance. */
export const NEW_REQUESTS_A_DAY = 1;

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: the hive, the colony, the journal, the map): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 60_000;

/** A pouch flown home counts only if the last one counted was at least this long ago (a quick trip takes about 25 s). */
export const MIN_FINISH_MS = 20_000;

/** The three maths moments, as the game names them. */
export const ACTIVITIES = ['buzz', 'shy', 'golden'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  buzz: 'Busy Buzz!',
  shy: 'A shy bee!',
  golden: 'Golden pollen!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  buzz: 'Answer right for fast wings and quick gathering for 90 seconds.',
  shy: 'Answer right to coax the shy bee back. It will be your friend.',
  golden: 'Answer right to find 2 more golden pollen beside it.',
};
