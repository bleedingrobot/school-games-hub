import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './tornado-storm.mjs';

// Tornado Simulator is built from src/games/tornado/storm/ into public/tornado/. After changing the game, run
//   node scripts/tornado-storm.mjs
it('has public/tornado/ built from the game as it is now, with the MIT notices kept and nothing online', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/tornado/ is out of date: run node scripts/tornado-storm.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/oryn-dev[\s\S]*MIT License[\s\S]*Babylon\.js/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Tornado Simulator: Storm County by oryn-dev');
  const game = readFileSync(join(OUT, 'build/game.js'), 'utf8');
  expect(game).not.toMatch(/babylonjs\.com\/(?!setup)|stun:|googleapis|unpkg\.com|jsdelivr/);
});
