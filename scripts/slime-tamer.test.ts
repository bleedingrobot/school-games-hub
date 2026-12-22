import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './slime-tamer.mjs';

// Slime Tamer is built from src/games/slime/tamer/ into public/slime/. After changing the game, run
//   node scripts/slime-tamer.mjs
it('has public/slime/ built from the game as it is now, with the MIT notices kept and nothing online', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/slime/ is out of date: run node scripts/slime-tamer.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*ywchen0711[\s\S]*three\.js/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Slime Tamer: The Wobble Gates by ywchen0711');
  const game = readFileSync(join(OUT, 'build/game.js'), 'utf8');
  expect(game).not.toMatch(/stun:|unpkg\.com|jsdelivr/);
});
