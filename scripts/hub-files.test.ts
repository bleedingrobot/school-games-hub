import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { HUB_GAMES } from '../shared/hubGames';
import { QUEST_KINDS } from '../shared/quests/kinds';
import { UNLIMITED_GAMES } from '../shared/unlimitedGames';

// A hub file (shared/<id>/hub.ts) puts a game in every shared list, so what used to be checked by adding up those lists is
// checked here for each game on its own (docs/game-guide/3-files-and-clashes.md "The hub file").
const ROOT = join(__dirname, '..');
const read = (path: string) => (existsSync(join(ROOT, path)) ? readFileSync(join(ROOT, path), 'utf8') : '');

it('every hub file is complete and matches its folder, its migration, its database test and its notes', () => {
  const folders = readdirSync(join(ROOT, 'shared')).filter((d) => existsSync(join(ROOT, 'shared', d, 'hub.ts')));
  expect(HUB_GAMES.map((g) => g.id).sort(), 'shared/<id>/hub.ts has id: "<id>"').toEqual(folders.sort());
  const migrations = readdirSync(join(ROOT, 'supabase/migrations')).map((f) => read(`supabase/migrations/${f}`));

  const wrong: string[] = [];
  for (const g of HUB_GAMES) {
    const must = (ok: boolean, what: string) => ok || wrong.push(`${g.id}: ${what}`);
    const id = g.id.replaceAll('-', '_');
    must(!/^import (?!type )/m.test(read(`shared/${g.id}/hub.ts`)), 'hub.ts imports types only (every page loads it)');
    must(/^\d{4}-\d\d-\d\d$/.test(g.newFrom), 'newFrom is YYYY-MM-DD');
    must(g.quests[0].id === `${g.id}-daily` && g.quests[0].rule === 'days', `the first quest is ${g.id}-daily, rule days`);
    must(g.quests[1].id === `${g.id}-total` && g.quests[1].rule === 'total', `the second quest is ${g.id}-total, rule total`);
    must(g.news.length > 0, 'has a What\'s new line');
    // Its migration: the switch, on for every class to start.
    must(migrations.some((sql) => new RegExp(`add column ${id}_enabled boolean not null default true`).test(sql)), `a migration adds ${id}_enabled, default true`);
    // Its own database test counts its own achievements, so one lost in a merge is noticed there, not in a shared total.
    must(new RegExp(`count\\(\\*\\)[^;]*achievement_types where game = '${g.id}'\\), \\d+`).test(read(`supabase/tests/database/${id}.test.sql`)), `supabase/tests/database/${id}.test.sql counts its achievement_types`);
    must(read(`docs/privacy/${g.id}.md`).length > 100, `docs/privacy/${g.id}.md says what is stored`);
    must(read(`shared/${g.id}/README.md`).length > 50, `shared/${g.id}/README.md says what is in the folder`);
  }
  expect(wrong).toEqual([]);

  // No game is in a list twice (in its hub file and in an old list by hand).
  for (const ids of [QUEST_KINDS.map((q) => q.id), UNLIMITED_GAMES.map((g) => g.id)]) expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
});

it('every game that reads its daily turns has an Unlimited today switch', () => {
  const listed = new Set(UNLIMITED_GAMES.map((g) => g.id));
  const walk = (dir: string): string[] =>
    readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  const unknown = ['shared', 'src', 'supabase/functions']
    .flatMap(walk)
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) && !/supabase\/functions\/[^/]+\/index\.ts$/.test(f))
    .flatMap((f) => [...read(f).matchAll(/\b(?:turnDay|isUnlimitedFor|isDoubleFor)\([^()]*?, '([a-z0-9-]+)'/g)].map((m) => `${f}: ${m[1]}`))
    .filter((use) => !listed.has(use.split(': ')[1]));
  expect(unknown).toEqual([]);
});
