import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './fold-paper.mjs';
// @ts-expect-error a plain node script with no types
import { check } from './fold-solve.mjs';

// Fold is built from src/games/fold/paper/ into public/fold/. After changing the game, run
//   node scripts/fold-paper.mjs   (and node scripts/fold-solve.mjs first, after changing a room or the rules)
it('has public/fold/ built from the game as it is now, with nothing online, and every room can be finished', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/fold/ is out of date: run node scripts/fold-paper.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(readFileSync(join(OUT, 'build/game.js'), 'utf8')).not.toMatch(/https?:\/\//);
  expect(check(), 'rooms whose answer no longer works: run node scripts/fold-solve.mjs').toEqual([]);
});
