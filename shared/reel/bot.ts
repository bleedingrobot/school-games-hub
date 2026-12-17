/**
 * A pretend player for tuning and tests: reels while the tension is in the lower part of the green band (below 70% of the way up)
 * and eases off when the fish surges or the tension climbs. `botFight` plays a whole fight with it (optionally slow to react, like a young player).
 *
 * Exports (keep stable): botReel(state), botFight(bite, stats, opts, reaction?) -> { outcome, steps, inputs }.
 */
import type { Bite } from './bites';
import { MAX_FIGHT_STEPS } from './config';
import { newFight, stepFight, type FightOpts, type FightOutcome, type FightState, type FightStats } from './fight';

export function botReel(s: FightState): boolean {
  if (s.surge > 0.4) return false;
  return s.tension < s.band[0] + (s.band[1] - s.band[0]) * 0.7;
}

/** Plays a fight. `reaction`: steps between decisions (0 or 1: every step; 6 is a fifth of a second). */
export function botFight(bite: Bite, stats: FightStats, opts: FightOpts, reaction = 0): { outcome: FightOutcome; steps: number; inputs: boolean[] } {
  const s = newFight(bite, stats, opts);
  const inputs: boolean[] = [];
  let hold = false;
  while (s.steps < MAX_FIGHT_STEPS) {
    if (reaction <= 1 || s.steps % reaction === 0) hold = botReel(s);
    inputs.push(hold);
    if (stepFight(s, hold) !== 'fighting') return { outcome: s.state as FightOutcome, steps: s.steps, inputs };
  }
  return { outcome: 'escaped', steps: s.steps, inputs };
}
