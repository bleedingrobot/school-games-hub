import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { AVATAR_ITEMS } from '../../shared/avatar/items';
import { AVATAR_OPTIONS } from './avatarParts';

// The same rules as public.is_valid_avatar() in the database migration.
const KEY = /^[a-z][a-zA-Z]{0,19}$/;
const VALUE = /^([a-z0-9-]{1,24}|#[0-9a-f]{6})$/;

describe('avatar parts', () => {
  it('only uses codes the server will accept, and the server has the same painted pieces', () => {
    for (const [part, options] of Object.entries(AVATAR_OPTIONS)) {
      expect(part).toMatch(KEY);
      for (const option of options) expect(option).toMatch(VALUE);
    }

    // The database has the same painted pieces and unlock rules (run scripts/avatar-items-sql.mjs after a change).
    const dir = 'supabase/migrations';
    const files = readdirSync(dir).sort().filter((f) => f.endsWith('.sql'));
    const copies = files.map((f) => /-- avatar-items:start\n([\s\S]*?)-- avatar-items:end/.exec(readFileSync(`${dir}/${f}`, 'utf8'))?.[1]).filter((c) => c !== undefined);
    const rows = [...copies.at(-1)!.matchAll(/^ {2}\('([^']+)', '([^']+)', '([^']+)', (\w+), (?:null|'([^']+)')\)/gm)].map((m) => [m[1], m[2], m[3], m[4], m[5] ?? 'null'].join(' '));
    expect(rows).toEqual(AVATAR_ITEMS.map((i) => [i.part, i.id, i.need.by, 'n' in i.need ? i.need.n : 'null', 'id' in i.need ? i.need.id : 'null'].join(' ')));
    for (const i of AVATAR_ITEMS) expect(i.id).toMatch(VALUE);
  });
});

