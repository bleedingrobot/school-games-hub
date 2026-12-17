import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HOLIDAY_QUESTS, holidayMeter, questOn } from '../holidays/quests';
import { daysLeft, meter, newRewards, XMAS_CHALLENGES } from '../xmas/challenges';
import { HERO_TITLES, SPECIAL_TITLES, titleOf } from './titles';

describe('Hero Titles', () => {
  it('matches the lists the database checks (hero_title_ids, special_title_ids, xmas_challenges, holiday quests)', () => {
    const idsIn = (file: string) => {
      const sql = readFileSync(new URL(`../../supabase/migrations/${file}`, import.meta.url), 'utf8');
      const body = sql.slice(sql.indexOf('select array['), sql.indexOf(']::text[]'));
      return [...body.matchAll(/'([a-z-]+)'/g)].map((m) => m[1]);
    };
    expect(idsIn('20261130060949_silly_titles.sql')).toEqual(HERO_TITLES.map((t) => t.id));
    expect(idsIn('20261217124659_monsters_alien_rewards.sql')).toEqual(SPECIAL_TITLES.map((t) => t.id));
    // Christmas Spirit's challenges match public.xmas_challenges too, and its tree, days left and new rewards add up.
    const xmas = readFileSync(new URL('../../supabase/migrations/20261204071553_xmas_spirit.sql', import.meta.url), 'utf8');
    const rows = [...xmas.matchAll(/\('([a-z-]+)', '([a-z_]+)', (\d+), (\d+)\)/g)].map((m) => [m[1], m[2], Number(m[3])]);
    expect(rows).toEqual(XMAS_CHALLENGES.map((x) => [x.id, x.measure, x.amount]));
    expect(meter(0)).toMatchObject({ reached: 0, next: { at: 25 } });
    expect(meter(600)).toMatchObject({ reached: 6, next: undefined });
    expect(daysLeft('2026-12-31')).toBe(1);
    expect(daysLeft('2026-12-04')).toBe(28);
    expect(newRewards(2, 5).map((r) => r.at)).toEqual([3, 5]);
    // Holiday quests: challenges, windows and rewards match the migration's rows, and one quest at a time.
    const hol = readFileSync(new URL('../../supabase/migrations/20261206102927_holiday_quests.sql', import.meta.url), 'utf8');
    const holRows = [...hol.matchAll(/\('([a-z-]+)', '([a-z-]+)', '([a-z_]+)', (\d+), \d+\)/g)].map((m) => [m[1], m[2], m[3], Number(m[4])]);
    expect(holRows).toEqual(HOLIDAY_QUESTS.flatMap((q) => q.challenges.map((c) => [q.id, c.id, c.measure, c.amount])));
    const wins = [...hol.matchAll(/\('([a-z-]+)', (\d{4}), date '([\d-]+)', date '([\d-]+)'\)/g)].map((m) => [m[1], Number(m[2]), m[3], m[4]]);
    expect(wins).toEqual(HOLIDAY_QUESTS.flatMap((q) => Object.entries(q.windows).map(([y, w]) => [q.id, Number(y), w.starts, w.ends])));
    const rewards = [...hol.matchAll(/\('([a-z-]+)', (\d+), (null|'[a-z-]+'), (null|'[a-z-]+'), (null|\d)\)/g)].map((m) => m.slice(1).join(' '));
    expect(rewards).toEqual(HOLIDAY_QUESTS.flatMap((q) => [
      `${q.id} 1 '${q.firstTitle}' null null`,
      `${q.id} ${q.trophyAt[0]} null '${q.frame}' 1`,
      `${q.id} ${q.trophyAt[1]} null null 2`,
      `${q.id} ${q.challenges.length} '${q.legendTitle}' null 3`,
    ]));
    for (const q of HOLIDAY_QUESTS) {
      expect(q.rewards.map((r) => r.at)).toEqual([1, ...q.trophyAt]);
      expect(q.trophyAt[2]).toBe(q.challenges.length);
      expect(SPECIAL_TITLES.find((t) => t.id === q.legendTitle)?.name).toBe(q.legendName);
    }
    expect(questOn('2027-06-25')?.quest.id).toBe('matariki');
    expect(questOn('2027-08-01')).toBeUndefined();
    expect(holidayMeter(HOLIDAY_QUESTS[0], 45)).toMatchObject({ reached: 2, next: { at: 90 } });
    // has ids an avatar can carry, no repeats, and is read from an avatar
    {
      const all = [...HERO_TITLES, ...SPECIAL_TITLES];
      for (const t of all) expect(t.id).toMatch(/^[a-z0-9-]{1,24}$/);
      expect(new Set(all.map((t) => t.id)).size).toBe(all.length);
      expect(new Set(all.map((t) => t.name)).size).toBe(all.length);
      expect(titleOf({ kind: 'cat', title: 'moon-walker' })?.name).toBe('Moon Walker');
      expect(titleOf({ title: 'ultimate-dragon-slayer' })).toMatchObject({ name: 'Ultimate Dragon Slayer', special: true });
      expect(titleOf({ title: 'the-best' })).toBeUndefined();
      expect(titleOf(null)).toBeUndefined();
    }
  });
});
