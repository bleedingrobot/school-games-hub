import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { daysLeft, meter, newRewards, XMAS_CHALLENGES } from '../xmas/challenges';
import { HERO_TITLES, SPECIAL_TITLES, titleOf } from './titles';

describe('Hero Titles', () => {
  it('matches the lists the database checks (hero_title_ids, special_title_ids, xmas_challenges)', () => {
    const idsIn = (file: string) => {
      const sql = readFileSync(new URL(`../../supabase/migrations/${file}`, import.meta.url), 'utf8');
      const body = sql.slice(sql.indexOf('select array['), sql.indexOf(']::text[]'));
      return [...body.matchAll(/'([a-z-]+)'/g)].map((m) => m[1]);
    };
    expect(idsIn('20261130060949_silly_titles.sql')).toEqual(HERO_TITLES.map((t) => t.id));
    expect(idsIn('20261204071553_xmas_spirit.sql')).toEqual(SPECIAL_TITLES.map((t) => t.id));
    // Christmas Spirit's challenges match public.xmas_challenges too, and its tree, days left and new rewards add up.
    const xmas = readFileSync(new URL('../../supabase/migrations/20261204071553_xmas_spirit.sql', import.meta.url), 'utf8');
    const rows = [...xmas.matchAll(/\('([a-z-]+)', '([a-z_]+)', (\d+), (\d+)\)/g)].map((m) => [m[1], m[2], Number(m[3])]);
    expect(rows).toEqual(XMAS_CHALLENGES.map((x) => [x.id, x.measure, x.amount]));
    expect(meter(0)).toMatchObject({ reached: 0, next: { at: 25 } });
    expect(meter(600)).toMatchObject({ reached: 6, next: undefined });
    expect(daysLeft('2026-12-31')).toBe(1);
    expect(daysLeft('2026-12-04')).toBe(28);
    expect(newRewards(2, 5).map((r) => r.at)).toEqual([3, 5]);
  });

  it('has ids an avatar can carry, no repeats, and is read from an avatar', () => {
    const all = [...HERO_TITLES, ...SPECIAL_TITLES];
    for (const t of all) expect(t.id).toMatch(/^[a-z0-9-]{1,24}$/);
    expect(new Set(all.map((t) => t.id)).size).toBe(all.length);
    expect(new Set(all.map((t) => t.name)).size).toBe(all.length);
    expect(titleOf({ kind: 'cat', title: 'moon-walker' })?.name).toBe('Moon Walker');
    expect(titleOf({ title: 'ultimate-dragon-slayer' })).toMatchObject({ name: 'Ultimate Dragon Slayer', special: true });
    expect(titleOf({ title: 'the-best' })).toBeUndefined();
    expect(titleOf(null)).toBeUndefined();
  });
});
