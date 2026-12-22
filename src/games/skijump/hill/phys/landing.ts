import { DEG_TO_RAD } from './shared';
import type { LandingParams } from './tuning';
import type { LandingOutcome } from './types';

/**
 * How a landing went. Games Hub's rule, simpler than the original's: tap Land just before you touch down for a perfect
 * landing, a little early for a wobbly one, much too early or not at all and you tumble. Coming down very hard or with the
 * skis far off the slope is a tumble too.
 *
 * @param sincePressS seconds between the Land tap and touching down (Infinity: no tap)
 */
export function classifyLanding(vnMs: number, mismatchRad: number, sincePressS: number, l: LandingParams, flewOffEnd: boolean): LandingOutcome {
  if (flewOffEnd) return 'crash';
  if (vnMs > l.fallNormalMs || mismatchRad > l.maxMismatchDeg * DEG_TO_RAD) return 'fall';
  if (sincePressS <= l.perfectWindowS) return 'telemark';
  return sincePressS <= l.telemarkWindowS ? 'landed' : 'fall';
}
