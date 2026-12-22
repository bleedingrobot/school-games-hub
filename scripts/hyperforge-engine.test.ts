import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './hyperforge-engine.mjs';

// Hyperforge is built from src/games/hyperforge/engine/ into public/hyperforge/. After changing the game, run
//   node scripts/hyperforge-engine.mjs
it('has public/hyperforge/ built from the game as it is now, with the MIT notices kept and nothing online', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/hyperforge/ is out of date: run node scripts/hyperforge-engine.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*rickey1990[\s\S]*three\.js/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Hyperforge by rickey1990');
  const game = readFileSync(join(OUT, 'build/game.js'), 'utf8');
  expect(game).not.toMatch(/stun:|googleapis|unpkg\.com|jsdelivr/);
});
