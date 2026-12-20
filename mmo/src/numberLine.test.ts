import { describe, expect, it } from 'vitest';
import { gateOpens, makeRound, stoneAt, stonePosition, stoneValue, STONE_COUNT, TILE } from './numberLine';

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

describe('number line gate', () => {
  it('finds the stone under a player standing on it, and none between stones', () => {
    for (let i = 0; i < STONE_COUNT; i++) {
      const { x, y } = stonePosition(i);
      expect(stoneAt(x, y)).toBe(i);
    }
    const { x, y } = stonePosition(3);
    expect(stoneAt(x + 7, y + 7)).toBe(3);
    expect(stoneAt(x + TILE, y)).toBeNull();
    expect(stoneAt(x, y - TILE)).toBeNull();
    expect(stoneAt(x, y + TILE)).toBeNull();
  });

  it('opens only when everyone is on the target stone', () => {
    expect(gateOpens([], 4)).toBe(false);
    expect(gateOpens([4], 4)).toBe(true);
    expect(gateOpens([4, 4, 4], 4)).toBe(true);
    expect(gateOpens([4, null, 4], 4)).toBe(false);
    expect(gateOpens([4, 5], 4)).toBe(false);
  });

  it('makes rounds whose answer is a stone and matches the prompt', () => {
    const rng = seeded(42);
    let last: number | null = null;
    for (let n = 0; n < 500; n++) {
      const r = makeRound(rng, last);
      expect(r.target).toBeGreaterThanOrEqual(0);
      expect(r.target).toBeLessThan(STONE_COUNT);
      expect(r.target).not.toBe(last);
      const nums = [...r.prompt.matchAll(/\d[\d ]*\d|\d/g)].map((m) => Number(m[0].replace(/ /g, '')));
      const t = stoneValue(r.target);
      if (r.kind === 'place') expect(nums).toEqual([t]);
      if (r.kind === 'more') expect(nums[0] + nums[1]).toBe(t);
      if (r.kind === 'less') expect(nums[0] - nums[1]).toBe(t);
      if (r.kind === 'round') expect(Math.round(nums[0] / 100_000) * 100_000).toBe(t);
      if (r.kind === 'halfway') expect((nums[0] + nums[1]) / 2).toBe(t);
      last = r.target;
    }
  });
});
