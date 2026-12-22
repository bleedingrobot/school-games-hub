import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './saucer-ship.mjs';

// Saucer Snatch is built from src/games/saucer/ship/ into public/saucer/. After changing the game, run
//   node scripts/saucer-ship.mjs
it('has public/saucer/ built from the game as it is now, with the MIT notices kept and nothing online', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/saucer/ is out of date: run node scripts/saucer-ship.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*IsaacSuo[\s\S]*three\.js/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Hover to Abduct by IsaacSuo');
  const game = readFileSync(join(OUT, 'build/game.js'), 'utf8');
  expect(game).not.toMatch(/stun:|googleapis|unpkg\.com|jsdelivr/);
});
