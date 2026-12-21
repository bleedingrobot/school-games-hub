/**
 * Skateboard Halfpipe (id `halfpipe`): every tuning number in one place. A 3D skate park (an open-source MIT game by
 * Matthias Max, locorida/skateboard-halfpipe): pump for speed, spin, flip and grab on a skateboard, scooter or BMX.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: extra time when a 60-second session runs out, a lucky start
 * before a session, the session bonus on the end card, and the first go on a newly unlocked ride or park. Each is a
 * question from the pupil's own maths focus (the ladder), made and marked by the server (way A). When the last one is
 * answered the visit is finished: points, quests and achievements count it, and the next maths moment starts a new visit.
 * (The moment names are kept from the game the server was copied from: rescue = extra time, wear = a new ride or park.)
 */

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best scores, rides and parks tried, sessions played): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** The session bonus on the end card: a right answer adds this share of the session's score (for the best score and unlocks). */
export const BONUS_PERCENT = 20;

/** Seconds of double points a lucky start gives, from the drop in. */
export const LUCKY_SECONDS = 30;

/** Seconds a right answer adds when a 60-second session runs out (once a session). */
export const EXTRA_SECONDS = 20;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['rescue', 'lucky', 'bonus', 'wear'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  rescue: 'Extra time!',
  lucky: 'Lucky start!',
  bonus: 'Session bonus!',
  wear: 'New ride!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  rescue: `Answer right for ${EXTRA_SECONDS} more seconds.`,
  lucky: `Answer right to start with double points for ${LUCKY_SECONDS} seconds.`,
  bonus: `Answer right to add ${BONUS_PERCENT}% to this session's score.`,
  wear: 'Answer right to ride it. It stays yours after that.',
};

/** Sessions a pupil can start each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited today.
 *  The game counts them in its own save; the server sends the allowance. */
export const SESSIONS_A_DAY = 10;
