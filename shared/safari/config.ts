/**
 * Snap Safari (id `safari`): every tuning number in one place (docs/SAFARI-PLAN.md). An animal jigsaw (an open-source MIT
 * game by Ansu Badjie): build an animal piece by piece and it comes alive. Games Hub added six painted New Zealand animals.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: the Helper during a puzzle, the gold star after one, and unlocking
 * a New Zealand animal the first time. Each is a question from the pupil's own maths focus (the ladder), made and marked
 * by the server (way A). When the last one is answered the visit is finished: points, quests and achievements count it,
 * and the next maths moment starts a new visit.
 */
/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, gold stars, animals unlocked, level): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Pieces the Helper puts in place after a right answer (public/safari/game.js flies two). */
export const HELPER_PIECES = 2;

/** The New Zealand animals that unlock with a maths answer (public/safari/nz.js). */
export const NZ_ANIMALS = 6;

/** New animals a pupil can finish for the first time each NZ day (12 animals / 15, at least 1; James, 21 Dec 2026); twice on a
 *  Double Turns Day, no limit on Unlimited today. Puzzles of an animal already finished (any level) are free. The game counts
 *  them in its own save; the server sends the allowance. */
export const NEW_ANIMALS_A_DAY = 1;

/** The three maths moments, as the game names them. */
export const ACTIVITIES = ['peek', 'gold', 'animal'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  peek: 'Helper!',
  gold: 'Gold star!',
  animal: 'New animal!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  peek: `Answer right and ${HELPER_PIECES} pieces fly into place.`,
  gold: 'Answer right to make this star gold.',
  animal: 'Answer right to unlock this animal.',
};
