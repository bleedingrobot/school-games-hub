import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './barrelwing-engine.mjs';

// Barrelwing is built from src/games/barrelwing/engine/ into public/barrelwing/. After changing the engine, run
//   node scripts/barrelwing-engine.mjs
it('has public/barrelwing/ built from the engine as it is now, with the licences kept', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/barrelwing/ is out of date: run node scripts/barrelwing-engine.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*Phaser/);
});
