import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { migrationIds } from '../../scripts/migrationRows';
import { QUEST_KINDS } from './kinds';

it('has two quests for every complex and easy maths game, each with a painting and a row in the database', () => {
  const ids = QUEST_KINDS.map((k) => k.id);
  expect(new Set(ids).size).toBe(ids.length);
  const perGame = new Map<string, number>();
  for (const k of QUEST_KINDS) perGame.set(k.card, (perGame.get(k.card) ?? 0) + 1);
  expect([...perGame.values()].every((n) => n === 2)).toBe(true);
  // The site and the database have the same quests, so none is lost in a merge (nobody keeps a count by hand).
  expect([...ids].sort()).toEqual(migrationIds('quest_kinds'));

  // Each game's quest pictures are in its own docs/<id>-quests-art/config.json; older games' are all in docs/quests-art.
  const docs = join(__dirname, '../../docs');
  const painted = new Set(
    readdirSync(docs)
      .filter((d) => d.endsWith('quests-art') && existsSync(join(docs, d, 'config.json')))
      .flatMap((d) => (JSON.parse(readFileSync(join(docs, d, 'config.json'), 'utf8')) as { pictures: { name: string }[] }).pictures.map((p) => p.name)),
  );
  expect(ids.filter((id) => !painted.has(`quest-${id}`))).toEqual([]);

  const dir = join(__dirname, '../../supabase/migrations');
  const sql = readdirSync(dir).filter((f) => f >= '20261118003100').map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
  for (const k of QUEST_KINDS.filter((q) => q.rule !== 'turns')) {
    expect(sql).toContain(`('${k.id}', `);
    expect(sql).toMatch(new RegExp(`\('${k.id}', [^)]*'${k.rule}', '[a-z_]+', ${k.amount}\)`));
  }
});
