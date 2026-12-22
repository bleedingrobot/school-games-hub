/**
 * Toybox Crew (id `toybox`): every number the server and the hub's page need, in one place. The game itself is an eat-or-be-eaten
 * candy game (Antropos7's MIT BITE.io) with the hub's Job Board of 20 trays; its own rules are in src/games/toybox/tray/.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: the sugar rush, coming back after being eaten, the gold star
 * after clearing a tray, each new look, and double sugar. Each is a question from the pupil's own maths focus (the ladder),
 * made and marked by the server (way A). When the last one is answered the visit is finished: points and achievements count
 * it, and the next maths moment starts a new visit. Finished goes are counted by the server for quests and achievements,
 * at most one every MIN_FINISH_MS.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: stars, sugar, looks, bests): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 40_000;

/** A finished go counts only if the last one counted was at least this long ago. */
export const MIN_FINISH_MS = 30_000;

/** New Job Board jobs a pupil can clear each NZ day after the first three; twice on a Double Turns Day, no limit on
 *  Unlimited today. Replays, Free Play, 3 Minutes and Candy of the Day are free. The game counts them in its own save;
 *  the server sends the allowance. */
export const NEW_JOBS_A_DAY = 1;

/** New looks to win with sugar and a right answer. */
export const LOOKS_TO_WIN = 40;

/** The five maths moments, as the game names them. */
export const ACTIVITIES = ['boost', 'rescue', 'star', 'look', 'double'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  boost: 'Sugar rush!',
  rescue: 'Not over yet!',
  star: 'Gold star!',
  look: 'New look!',
  double: 'Double sugar!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  boost: 'Answer right to go faster, with a shield and a magnet.',
  rescue: 'Answer right to come back as big as you were.',
  star: 'You cleared it! Answer right for the gold star.',
  look: 'Answer right to win this look. It is yours to keep.',
  double: 'Answer right to double the sugar from this go.',
};

/** What a right answer says back. */
export const REWARD: Record<Activity, string> = {
  boost: 'Sugar rush on!',
  rescue: 'You are back!',
  star: 'Gold star won!',
  look: 'The look is yours!',
  double: 'Double sugar!',
};
