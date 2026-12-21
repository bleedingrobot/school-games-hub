import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './rugby-kick.mjs';

// Rugby Goal Kick is built from src/games/rugby/kick/ into public/rugby/. After changing the kick, run
//   node scripts/rugby-kick.mjs
it('has public/rugby/ built from the kick as it is now, with the MIT notices kept', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/rugby/ is out of date: run node scripts/rugby-kick.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*Neo Malesa[\s\S]*three\.js[\s\S]*Open Font License/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Rugby Goal Kick by Neo Malesa');
});
