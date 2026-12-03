import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { daysLeft, meter, newRewards, XMAS_CHALLENGES } from './challenges';

describe('Christmas Spirit', () => {
  it('matches the database list (ids, measures and amounts, in order)', () => {
    const sql = readFileSync(new URL('../../supabase/migrations/20261204071553_xmas_spirit.sql', import.meta.url), 'utf8');
    const rows = [...sql.matchAll(/\('([a-z-]+)', '([a-z_]+)', (\d+), (\d+)\)/g)].map((m) => [m[1], m[2], Number(m[3])]);
    expect(rows).toEqual(XMAS_CHALLENGES.map((x) => [x.id, x.measure, x.amount]));
  });

  it('lights the tree, counts the days and finds new rewards', () => {
    expect(meter(0)).toMatchObject({ reached: 0, next: { at: 25 } });
    expect(meter(600)).toMatchObject({ reached: 6, next: undefined });
    expect(daysLeft('2026-12-31')).toBe(1);
    expect(daysLeft('2026-12-04')).toBe(28);
    expect(newRewards(2, 5).map((r) => r.at)).toEqual([3, 5]);
  });
});
