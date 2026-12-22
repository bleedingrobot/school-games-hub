import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './skijump-hill.mjs';

// Extreme Ski Jumping is built from src/games/skijump/hill/ into public/skijump/. After changing the game, run
//   node scripts/skijump-hill.mjs
it('has public/skijump/ built from the game as it is now, with the MIT notices kept and nothing online', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/skijump/ is out of date: run node scripts/skijump-hill.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*djancz[\s\S]*three\.js/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Extreme Ski Jumping by djancz');
  const game = readFileSync(join(OUT, 'build/game.js'), 'utf8');
  expect(game).not.toMatch(/stun:|unpkg\.com|jsdelivr/);
});
