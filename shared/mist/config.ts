/**
 * Marble Mist (id `mist`): every tuning number in one place. Steer a marble down 44 floating courses in thick fog, against
 * ten other marbles, or bet play coins on who wins (Marble Mist, an open-source MIT game by nearbycoder).
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: a turbo roll and bubbles during a race, the bonus after one, and a
 * new look for your marble. Each is a question from the pupil's own maths focus (the ladder), made and marked by the server
 * (way A). When the last one is answered the visit is finished: points and achievements count it, and the next maths moment
 * starts a new visit. Races the pupil steered to the finish are counted by the server for quests and achievements, at most
 * one every MIN_FINISH_MS; a race they only bet on never is.
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: coins, best places, courses open, marbles): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 60_000;

/** A finished race counts only if the last one counted was at least this long ago (the quickest course takes over 20 s). */
export const MIN_FINISH_MS = 15_000;

/** New courses that can open each NZ day (one for each course finished for the first time): 40 to open, so about 20 school
 *  days; twice on a Double Turns Day, no limit on Unlimited today. Replays and bets are free. The game counts them in its own
 *  save; the server sends the allowance. */
export const NEW_LEVELS_A_DAY = 2;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['turbo', 'bubble', 'bonus', 'marble'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  turbo: 'Turbo roll!',
  bubble: 'Bubble!',
  bonus: 'Bonus coins!',
  marble: 'New marble!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  turbo: 'Answer right to roll much faster for 10 seconds.',
  bubble: 'Answer right for 3 bubbles. Next time you fall, a bubble puts you straight back.',
  bonus: 'Answer right for these extra coins.',
  marble: 'Answer right to unlock this marble. A wrong answer costs no coins.',
};
