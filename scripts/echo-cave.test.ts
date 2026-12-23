import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './echo-cave.mjs';
// @ts-expect-error a plain node script with no types
import { check } from './echo-solve.mjs';

// Echo Cave is built from src/games/echo/cave/ into public/echo/. After changing the game, run
//   node scripts/echo-cave.mjs   (and node scripts/echo-solve.mjs first, after changing a cave or the rules)
it('has public/echo/ built from the game as it is now, with nothing online, and every cave can be finished', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/echo/ is out of date: run node scripts/echo-cave.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(readFileSync(join(OUT, 'build/game.js'), 'utf8')).not.toMatch(/https?:\/\//);
  expect(check(), 'caves whose answer no longer works: run node scripts/echo-solve.mjs').toEqual([]);
});
