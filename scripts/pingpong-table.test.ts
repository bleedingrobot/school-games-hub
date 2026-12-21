import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './pingpong-table.mjs';

// Hyper Ping Pong is built from src/games/pingpong/table/ into public/pingpong/. After changing the game, run
//   node scripts/pingpong-table.mjs
it('has public/pingpong/ built from the game as it is now, with the MIT notices kept and nothing online', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/pingpong/ is out of date: run node scripts/pingpong-table.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*Larryzpl123[\s\S]*three\.js/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Hyper Ping Pong by Larryzpl123');
  const game = readFileSync(join(OUT, 'build/game.js'), 'utf8');
  expect(game).not.toMatch(/stun:|unpkg\.com|workers\.dev/);
});
