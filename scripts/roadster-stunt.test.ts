import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './roadster-stunt.mjs';

// Roadster Flip is built from src/games/roadster/stunt/ into public/roadster/. After changing the stunt, run
//   node scripts/roadster-stunt.mjs
it('has public/roadster/ built from the stunt as it is now, with the MIT notices kept', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/roadster/ is out of date: run node scripts/roadster-stunt.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*thefhiter[\s\S]*three\.js[\s\S]*Open Font License/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Roadster Flip by thefhiter');
});
