import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './ember-flight.mjs';

// Ember Rescue is built from src/games/ember/flight/ into public/ember/. After changing the game, run
//   node scripts/ember-flight.mjs
it('has public/ember/ built from the game as it is now, with the MIT notices kept and nothing online', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/ember/ is out of date: run node scripts/ember-flight.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*Fitri Wulandari[\s\S]*three\.js/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Ember Rescue by Fitri Wulandari');
  const game = readFileSync(join(OUT, 'build/game.js'), 'utf8');
  expect(game).not.toMatch(/stun:|googleapis|unpkg\.com|jsdelivr/);
});
