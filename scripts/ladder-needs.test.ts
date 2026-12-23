import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { afterAnswer, newStats } from '../shared/maths/leitner';
import { FACT_NEEDS, LADDER, ladderProgress, questionForKey } from '../shared/maths/ladder';
import { PICK_ONE_KEYS } from '../shared/maths/needs';
import { isDefaultUntimed } from '../shared/maths/untimed';
import { SKILL_RIGHTS } from '../shared/maths/config';

const onLadder = LADDER.filter((s) => s.built && s.inAuto !== false);

it('the list of pick-one types, the database rows and the timer all follow the one rule for every skill', () => {
  const rolls = new Map(onLadder.flatMap((s) => s.keys).map((k) => [k, Array.from({ length: 12 }, (_, i) => questionForKey(k, i + 1)!)]));
  const pick = [...rolls].filter(([, qs]) => qs.every((q) => q.choices)).map(([k]) => k);
  expect([...PICK_ONE_KEYS].sort(), 'PICK_ONE_KEYS (needs.ts) should be the types that always have choices').toEqual(pick.sort());

  const inDatabase = new Map<string, string>();
  for (const file of readdirSync('supabase/migrations').sort()) {
    const sql = readFileSync(`supabase/migrations/${file}`, 'utf8');
    for (const [, rows] of sql.matchAll(/insert into public\.fact_needs \(fact_key, rights, run\) values\s+([^;]+);/g))
      for (const [, key, rights, run] of rows.matchAll(/\('([^']+)', (\d+), (\d+)\)/g)) inDatabase.set(key, `${rights}, ${run}`);
  }
  // A key that needs nothing any more is set to 0, 0 in a later migration.
  const wanted = new Map([...FACT_NEEDS].map(([k, n]) => [k, `${n.rights}, ${n.run}`]));
  const missing = [...new Set([...wanted.keys(), ...inDatabase.keys()])].filter((k) => (inDatabase.get(k) ?? '0, 0') !== (wanted.get(k) ?? '0, 0'));
  const lines = missing.map((k) => `  ('${k}', ${wanted.get(k) ?? '0, 0'})`).join(',\n');
  expect(lines, `Add to a new migration:\ninsert into public.fact_needs (fact_key, rights, run) values\n${lines}\non conflict (fact_key) do update set rights = excluded.rights, run = excluded.run;`).toBe('');

  // Recall is timed. A picture, or a sentence to read first, is not (untimed.ts).
  const wordy = onLadder.filter((s) => !isDefaultUntimed(s.id) && s.keys.some((k) => rolls.get(k)!.some((q) => q.figure || (q.prompt ?? '').split(' ').length > 9)));
  expect(wordy.map((s) => s.id), 'these skills have a picture or a sentence, so they belong in UNTIMED_SKILLS').toEqual([]);
});

it('slow right answers tick a skill off but never make it fluent, a small skill needs 8 right, and pick-one needs 3 in a row', () => {
  const run = (key: string, marks: string, ms = 1000) => [...marks].reduce((f, m, i) => afterAnswer(f, m === 'R', ms, Date.UTC(2027, 1, 1 + i)), newStats(key)).box;
  expect([run('mul:7x8', 'RR', 20_000), run('mul:7x8', 'RRRRRR', 20_000), run('mul:7x8', 'RRRR')]).toEqual([2, 2, 4]);
  expect(run('mul:7x8', 'RWRWRWR')).toBe(1);
  expect(run('mul:7x8', 'RRRWR')).toBe(2);
  // Its only type: 8 right. Three in a row after a slip, once it has them.
  expect([run('divis:by', 'RRRRRRR'), run('divis:by', 'RRRRRRRR'), run('divis:by', 'RRRRRRRRWRWRR'), run('divis:by', 'RRRRRRRRWWRRR')]).toEqual([1, 2, 1, 2]);
  // Every skill: a pupil who is always right needs at least 8 right answers to tick it off, and it does tick off.
  for (const skill of onLadder) {
    let stats = skill.keys.map(newStats);
    const ticked = () => ladderProgress(stats, { y78Taught: LADDER.map((s) => s.id) }).skills.find((p) => p.skill === skill)!.share >= 0.7;
    let rights = 0;
    while (!ticked() && rights < 400) {
      const i = stats.findIndex((f) => f.box < 2);
      stats = stats.map((f, j) => (j === i ? afterAnswer(f, true, 60_000, Date.UTC(2027, 1, 1)) : f));
      rights++;
    }
    expect(rights, skill.id).toBeGreaterThanOrEqual(SKILL_RIGHTS);
    expect(rights, skill.id).toBeLessThan(400);
  }
});
