import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './merry-engine.mjs';

// Merry's Big Escape is built from src/games/merry/engine/ into public/merry/. After changing the engine, run
//   node scripts/merry-engine.mjs
it('has public/merry/ built from the engine as it is now, with the MIT notices kept', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/merry/ is out of date: run node scripts/merry-engine.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*Chris--A[\s\S]*three\.js/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Merry\'s Big Escape by Chris--A');
});
