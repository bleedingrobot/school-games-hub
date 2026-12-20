import type { RunState } from './types';

/**
 * Games Hub: where the hub's maths moments reach into a run (set by src/hub/bridge.ts; they do nothing when the game runs
 * on its own). Kept outside the rules so the original game plays exactly as before.
 */
export const hubHooks = {
  /** Every player is down. True: the run waits (the hub asks a Second wind question); false: it ends as before. */
  fall: (_state: RunState): boolean => false,
  /** A chest was picked up (its card is already owed). */
  chest: (_state: RunState): void => {},
  /** The hub holds the run still (a question or one of its cards is up). */
  held: false,
  /** performance.now() of the last frame in which a run was playing (no pause, no offer, no hold). */
  playingAt: 0,
};
