/**
 * Century Club (id `century`, docs/plans/ladder-100/PLAN.md): 100 maths ladder questions a day, in Speed (timed facts) or
 * Chill and think (untimed, Help me), on My step, Past steps or something new. Every number the rules use is here.
 */

export const CENTURY_ID = 'century';

/** The daily goal, and the checkpoints that give a small reward on the way (James, 2 Dec 2026: 25, 50, 75 and 100). */
export const DAILY_GOAL = 100;
export const CHECKPOINTS = [25, 50, 75, 100] as const;
export type Checkpoint = (typeof CHECKPOINTS)[number];
/** Hub points at each checkpoint: 10 a day in all, inside the shared 40-a-day cap. */
export const CHECKPOINT_POINTS: Readonly<Record<Checkpoint, number>> = { 25: 2, 50: 2, 75: 2, 100: 4 };

/** Answers counted in a day (150 and 200 are the "Extra mile" badges). More can be answered, but the day is full. */
export const DAILY_MAX = 200;
/** Questions in a set. */
export const SET_SIZE = 10;
/** A wrong answer quicker than this is a guess: it doesn't count towards the 100. */
export const GUESS_MS = 800;
/** Guesses in a row before the pad locks for a moment. */
export const GUESSES_TO_LOCK = 3;
export const LOCK_MS = 1000;
/** Kept time of an answer, at most. */
export const MAX_ANSWER_MS = 120_000;
/** "Learn something new" offers this many steps after the current one. */
export const NEW_CHOICES = 3;
/** "Mix my weakest" in Past steps takes this many of the weakest skills behind the pupil. */
export const PAST_MIX = 5;
/** Sets a pupil keeps (older ones are deleted when a new one starts). */
export const SETS_KEPT = 60;

export type Mode = 'speed' | 'chill';
export type Pick = 'step' | 'past' | 'new';
export const MODES: readonly Mode[] = ['speed', 'chill'];
export const PICKS: readonly Pick[] = ['step', 'past', 'new'];

/** The highest checkpoint reached with this many counted answers, or 0. */
export function checkpointOf(answered: number): 0 | Checkpoint {
  let reached: 0 | Checkpoint = 0;
  for (const c of CHECKPOINTS) if (answered >= c) reached = c;
  return reached;
}

/** Checkpoints passed going from `before` to `after` counted answers. */
export function checkpointsPassed(before: number, after: number): Checkpoint[] {
  return CHECKPOINTS.filter((c) => before < c && after >= c);
}
