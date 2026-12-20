import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './blocky-engine.mjs';

// Blocky Survivors is built from src/games/blocky/engine/ into public/blocky/. After changing the engine, run
//   node scripts/blocky-engine.mjs
it('has public/blocky/ built from the engine as it is now, with the MIT notices kept and no links out', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/blocky/ is out of date: run node scripts/blocky-engine.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*Eduardo Sotero[\s\S]*Phaser/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Blocky Survivors by Eduardo Sotero');
  expect(readFileSync(join(OUT, 'build/game.js'), 'utf8')).not.toContain('github.com/dudusotero');
});
