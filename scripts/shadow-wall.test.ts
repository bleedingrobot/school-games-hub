import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './shadow-wall.mjs';
// @ts-expect-error a plain node script with no types
import { check } from './shadow-solve.mjs';

// Shadow Shift is built from src/games/shadow/wall/ into public/shadow/. After changing the game, run
//   node scripts/shadow-wall.mjs   (and node scripts/shadow-solve.mjs first, after changing a room or the rules)
it('has public/shadow/ built from the game as it is now, with nothing online, and every room can be finished', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/shadow/ is out of date: run node scripts/shadow-wall.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(readFileSync(join(OUT, 'build/game.js'), 'utf8')).not.toMatch(/https?:\/\//);
  expect(check(), 'rooms whose answer no longer works: run node scripts/shadow-solve.mjs').toEqual([]);
});
