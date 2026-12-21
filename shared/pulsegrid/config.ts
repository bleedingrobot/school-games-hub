/**
 * Pulse Grid (id `pulsegrid`): every tuning number in one place. A bright four-lane rhythm game (CTBot000's MIT PULSEGRID):
 * tap the lanes as the notes reach the line, to music made in the browser.
 *
 * A "visit" is one set of VISIT_QUESTIONS maths moments: keep going when the life bar runs out, the bonus stars on the
 * results card, and every buy in the Star Shop. Each is a question from the pupil's own maths focus (the ladder), made and
 * marked by the server (way A). When the last one is answered the visit is finished: points, quests and achievements count
 * it, and the next maths moment starts a new visit.
 */

/** Songs a pupil can start each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited today.
 *  The game counts them in its own save; the server sends the allowance. */
export const SONGS_A_DAY = 10;

/** Maths moments in one visit. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a visit, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: best scores, stars, what's bought): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 40_000;

/** Keep going (revive) refills the life bar to this share, once a song (enforced in the game). */
export const REVIVE_LIFE = 0.6;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['revive', 'bonus', 'shop'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  revive: 'Keep going!',
  bonus: 'Bonus stars!',
  shop: 'Star Shop!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  revive: 'Answer right to fill your life bar and finish the song.',
  bonus: 'Answer right to double the stars from this song.',
  shop: 'Answer right to buy it. It stays yours after that.',
};
