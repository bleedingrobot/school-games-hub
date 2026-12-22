import { describe, expect, it } from 'vitest';
// @ts-expect-error plain script, no types
import { PUPILS, garage, play } from './bumper-play.mjs';

// The whole check is `node scripts/bumper-play.mjs` (docs/BUMPER-PLAN.md); this plays one battle of each kind and the last boss.
describe('Bumper Car Battle', () => {
  it('can be won by an ordinary player, with the help each loss brings', () => {
    for (const n of [1, 2, 3, 4, 6, 10, 13, 32]) {
      const won = Array.from({ length: 6 }, (_, go) => play(n, PUPILS.steady, { help: Math.min(3, go), seed: n * 100 + go, up: garage(n) })).some((r) => r.won);
      expect(won, `battle ${n}`).toBe(true);
    }
  });
});
