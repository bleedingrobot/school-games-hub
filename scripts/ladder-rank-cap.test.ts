/**
 * A pupil's furthest place is saved as the skill's position on the ladder (`ladder_places.rank`), and the database refuses a
 * rank past its cap. On 23 Dec 2026 the ladder had grown to 249 skills while the cap was still 200, so places past step 200
 * silently stopped saving. This fails well before that can happen again: widen the check in a new migration first.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { LADDER } from '../shared/maths/ladder';

it('the ladder is well inside the rank the database will save', () => {
  const dir = resolve(__dirname, '../supabase/migrations');
  let cap = 0;
  for (const file of readdirSync(dir).sort()) {
    const found = /ladder_places[\s\S]{0,400}?rank between 0 and (\d+)/.exec(readFileSync(resolve(dir, file), 'utf8'));
    if (found) cap = Number(found[1]);
  }
  expect(cap).toBeGreaterThan(0);
  expect(LADDER.length + 100).toBeLessThanOrEqual(cap);
});
