import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT, ENGINE } from './magicstar-world.mjs';

// Magic Star Adventure is built from vendor/magic-star/ into public/magicstar/. After changing it, run
//   node scripts/magicstar-world.mjs
it('has public/magicstar/ built from vendor/magic-star as it is now, with the MIT notices kept', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/magicstar/ is out of date: run node scripts/magicstar-world.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*Ambuj Sharma[\s\S]*three\.js[\s\S]*Open Font License/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Magic Star Adventure by Ambuj Sharma');
});

it('can cross every gap in all twenty worlds with a normal jump (vendor/magic-star/scripts/validate-levels.mjs)', () => {
  const run = spawnSync(process.execPath, [join(ENGINE, 'scripts/validate-levels.mjs')], { encoding: 'utf8' });
  expect(run.stdout).toContain('Level 20 Rainbow Kingdom');
  expect(run.status, run.stdout + run.stderr).toBe(0);
});
