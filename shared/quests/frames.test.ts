import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CENTURY_FRAMES, frameOf, HOLIDAY_FRAMES, QUEST_FRAMES, XMAS_FRAMES } from './frames';

describe('Quest Frames', () => {
  it('matches the database list, fits in an avatar, and is read from one', () => {
    const sql = readFileSync(new URL('../../supabase/migrations/20261119000800_quest_frames.sql', import.meta.url), 'utf8');
    const body = sql.slice(sql.indexOf('select array['), sql.indexOf(']::text[]'));
    expect([...body.matchAll(/'([a-z-]+)'/g)].map((m) => m[1])).toEqual(QUEST_FRAMES.map((f) => f.id));
    const century = readFileSync(new URL('../../supabase/migrations/20261203062940_century_awards.sql', import.meta.url), 'utf8');
    const list = century.slice(century.indexOf('century_frame_ids()\nreturns'), century.indexOf('revoke execute on function public.century_frame_ids'));
    expect([...list.matchAll(/'([a-z-]+)'/g)].map((m) => m[1])).toEqual(CENTURY_FRAMES.map((f) => f.id));
    const xmas = readFileSync(new URL('../../supabase/migrations/20261204071553_xmas_spirit.sql', import.meta.url), 'utf8');
    const xmasList = xmas.slice(xmas.indexOf('xmas_frame_ids()\nreturns'), xmas.indexOf('revoke execute on function public.xmas_frame_ids'));
    expect([...xmasList.matchAll(/'([a-z-]+)'/g)].map((m) => m[1])).toEqual(XMAS_FRAMES.map((f) => f.id));
    const hol = readFileSync(new URL('../../supabase/migrations/20261206102927_holiday_quests.sql', import.meta.url), 'utf8');
    const holList = hol.slice(hol.indexOf('holiday_frame_ids()\nreturns'), hol.indexOf('revoke execute on function public.holiday_frame_ids'));
    expect([...holList.matchAll(/'([a-z-]+)'/g)].map((m) => m[1])).toEqual(HOLIDAY_FRAMES.map((f) => f.id));
    const all = [...QUEST_FRAMES, ...CENTURY_FRAMES, ...XMAS_FRAMES, ...HOLIDAY_FRAMES];
    for (const f of all) expect(f.id).toMatch(/^[a-z0-9-]{1,24}$/);
    expect(new Set(all.map((f) => f.id)).size).toBe(all.length);
    expect(frameOf({ frame: 'century-gold' })?.name).toBe('Golden Ladder');
    expect(frameOf({ kind: 'cat', frame: 'vine' })?.name).toBe('Vine');
    expect(frameOf({ frame: 'gold-ring' })).toBeUndefined();
    expect(frameOf(null)).toBeUndefined();
  });
});
