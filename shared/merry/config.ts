/**
 * Merry's Big Escape (id `merry`): every tuning number in one place (docs/MERRY-PLAN.md).
 *
 * A "walk" (a visit, in the code) is VISIT_QUESTIONS maths moments: a Double stars! offer after a big win in the game, a
 * chance to talk Doug the dog warden round when he catches you, and the Treat tin that fills while you play. Each is a
 * question from the pupil's own maths focus, made and marked by the server (way A). When the last one is answered the walk
 * is finished: points, quests and achievements count it, and the next maths moment starts a new walk.
 */

/** Maths moments in one walk (about ten to fifteen minutes of play). */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a walk, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: the dog, its stars and outfit, the towns, pals, medals): no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 150_000;

/** A star award in the game at least this big offers Double stars! (not more often than BONUS_GAP seconds). */
export const BONUS_MIN_STARS = 10;
export const BONUS_GAP = 75;
/** How long the Double stars! offer waits for a tap (seconds). */
export const BONUS_OFFER_SECONDS = 9;
/** Seconds of play (the game open and showing, no question up) to fill the Treat tin. */
export const TIN_SECONDS = 180;
/** Stars a right Treat tin answer gives: this share of the way to the next level, at least TIN_MIN_STARS. */
export const TIN_SHARE = 0.25;
export const TIN_MIN_STARS = 15;

/** The three maths moments, as the game names them. */
export const ACTIVITIES = ['bonus', 'escape', 'tin'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  bonus: 'Double stars!',
  escape: 'Talk Doug round!',
  tin: 'Treat tin!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  bonus: 'Answer right to get those stars again.',
  escape: 'Answer right and Doug lets you off. Wrong, and it’s off to Sunny Paws!',
  tin: 'Answer right for a pawful of bonus stars.',
};

/** Stars from a right Treat tin answer, for a dog this far from its next level. */
export const tinStars = (toNext: number): number => Math.max(TIN_MIN_STARS, Math.round(Math.max(0, toNext) * TIN_SHARE));
