import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CENTURY_FRAMES, frameOf, QUEST_FRAMES } from './frames';

describe('Quest Frames', () => {
  it('matches the database list, fits in an avatar, and is read from one', () => {
    const sql = readFileSync(new URL('../../supabase/migrations/20261119000800_quest_frames.sql', import.meta.url), 'utf8');
    const body = sql.slice(sql.indexOf('select array['), sql.indexOf(']::text[]'));
    expect([...body.matchAll(/'([a-z-]+)'/g)].map((m) => m[1])).toEqual(QUEST_FRAMES.map((f) => f.id));
    const century = readFileSync(new URL('../../supabase/migrations/20261203062940_century_awards.sql', import.meta.url), 'utf8');
    const list = century.slice(century.indexOf('century_frame_ids()\nreturns'), century.indexOf('revoke execute on function public.century_frame_ids'));
    expect([...list.matchAll(/'([a-z-]+)'/g)].map((m) => m[1])).toEqual(CENTURY_FRAMES.map((f) => f.id));
    for (const f of [...QUEST_FRAMES, ...CENTURY_FRAMES]) expect(f.id).toMatch(/^[a-z0-9-]{1,24}$/);
    expect(new Set([...QUEST_FRAMES, ...CENTURY_FRAMES].map((f) => f.id)).size).toBe(QUEST_FRAMES.length + CENTURY_FRAMES.length);
    expect(frameOf({ frame: 'century-gold' })?.name).toBe('Golden Ladder');
    expect(frameOf({ kind: 'cat', frame: 'vine' })?.name).toBe('Vine');
    expect(frameOf({ frame: 'gold-ring' })).toBeUndefined();
    expect(frameOf(null)).toBeUndefined();
  });
});
