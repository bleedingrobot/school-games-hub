import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

// A game's save limit is written twice: MAX_..._BYTES in shared/<id>/config.ts (the server function) and in the database's
// <id>_save function. If the database's is smaller, a big save passes the server and is then refused, so the pupil silently
// stops saving (Skybreak Protocol, 22 Dec 2026).
it('no game’s database save function takes less than its server allows', () => {
  const root = process.cwd();
  const folder = join(root, 'supabase/migrations');
  const migrations = readdirSync(folder).filter((f) => f.endsWith('.sql')).sort().map((f) => readFileSync(join(folder, f), 'utf8'));
  const checked: string[] = [];
  const tooSmall: string[] = [];
  for (const id of readdirSync(join(root, 'shared'))) {
    const config = join(root, 'shared', id, 'config.ts');
    if (!existsSync(config)) continue;
    const allowed = /MAX_(?:STASH|STORY|ISLAND|SAVE|HOLE|TOWN)_BYTES = ([\d_]+)/.exec(readFileSync(config, 'utf8'));
    if (!allowed) continue;
    const server = Number(allowed[1].replaceAll('_', ''));
    // The newest migration that writes the function wins.
    let database = 0;
    for (const sql of migrations) {
      const body = new RegExp(`function public\\.${id}_save\\([\\s\\S]*?\\n\\$\\$;`).exec(sql)?.[0];
      const limit = body && /length\([^)]*\) > (\d+)/.exec(body);
      if (limit) database = Number(limit[1]);
    }
    checked.push(id);
    if (database < server) tooSmall.push(`${id}: server ${server}, database ${database || 'not found'}`);
  }
  expect(tooSmall).toEqual([]);
  expect(checked).toContain('skybreak');
});
