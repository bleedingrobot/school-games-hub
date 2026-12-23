import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './weather-village.mjs';
// @ts-expect-error a plain node script with no types
import { check } from './weather-play.mjs';

// Tiny Weather is built from src/games/weather/village/ into public/weather/. After changing the game, run
//   node scripts/weather-village.mjs   (and node scripts/weather-play.mjs first, after changing a forecast or the rules)
it('has public/weather/ built from the game as it is now, with nothing online, and every forecast can be won', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/weather/ is out of date: run node scripts/weather-village.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(readFileSync(join(OUT, 'build/game.js'), 'utf8')).not.toMatch(/https?:\/\//);
  expect(check(), 'forecasts no pretend pupil can manage: run node scripts/weather-play.mjs').toEqual([]);
});
