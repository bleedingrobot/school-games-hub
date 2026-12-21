/**
 * Disc Dogs (id `discdogs`): every tuning number in one place (docs/DISCDOGS-PLAN.md).
 *
 * A "set" (a visit, in the code) is VISIT_QUESTIONS maths moments (a bonus after each point your dogs score, a
 * pre-match treat, a rematch after a lost cup match, a new disc design), each a question from the pupil's own maths
 * focus, made and marked by the server (way A). When the last one is answered the set is finished: points, quests and
 * achievements count it, and the next maths moment starts a new set.
 */

/** Maths moments in one set. */
export const VISIT_QUESTIONS = 5;

/** Points for finishing a set, plus one for each right answer in it (the hub's 40-a-day cap still applies). */
export const VISIT_POINTS = 2;

/** The longest answer time kept (ms): a pupil who wandered off isn't recorded as slow for an hour. */
export const MAX_ANSWER_MS = 120_000;

/** The game's own save ({ text }: the cups, best paws, settings, disc designs): a plain object no bigger than this (bytes of JSON). */
export const MAX_STASH_BYTES = 20_000;

/** Seconds of speed bones a point bonus gives every dog at the next kickoff (public/discdogs/game.js BONUS_BONE_TIME). */
export const BONUS_BONE_SECONDS = 6;

/** Matches a pupil can start each NZ day (James, 21 Dec 2026); twice on a Double Turns Day, no limit on Unlimited today. The
 *  game counts them in its own save (zoomies-day); the server sends the allowance. */
export const MATCHES_A_DAY = 10;

/** The four maths moments, as the game names them. */
export const ACTIVITIES = ['bonus', 'treat', 'rematch', 'disc'] as const;
export type Activity = (typeof ACTIVITIES)[number];
export const isActivity = (v: unknown): v is Activity => typeof v === 'string' && (ACTIVITIES as readonly string[]).includes(v);

/** What the pop-up is called for each moment. */
export const MOMENT_TITLE: Record<Activity, string> = {
  bonus: 'Point bonus!',
  treat: 'Pre-match treat!',
  rematch: 'Rematch!',
  disc: 'New disc!',
};

/** One line under the title: what a right answer does. */
export const MOMENT_LINE: Record<Activity, string> = {
  bonus: 'Great point! Answer right for speed bones at the next kickoff.',
  treat: 'Answer right to start the match with Zoomies ready.',
  rematch: 'Answer right to play that match again.',
  disc: 'Answer right to unlock this disc.',
};

/** What a right answer gives, shown in the pop-up. */
export const REWARD: Record<Activity, string> = {
  bonus: 'Speed bones for every dog!',
  treat: 'Zoomies ready!',
  rematch: 'Rematch on!',
  disc: 'New disc unlocked!',
};
