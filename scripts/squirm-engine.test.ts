import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { engineFiles, OUT } from './squirm-engine.mjs';

// Squirm's garden is built from src/games/squirm/engine/ into public/squirm/. After changing the engine, run
//   node scripts/squirm-engine.mjs
it('has public/squirm/ built from the engine as it is now, with the MIT notices kept', () => {
  const files = engineFiles() as Record<string, string>;
  for (const [name, text] of Object.entries(files)) expect(readFileSync(join(OUT, name), 'utf8') === text, `${name} is out of date`).toBe(true);
  expect(files['LICENSE.txt']).toMatch(/MIT License[\s\S]*Farzin Mirzaie[\s\S]*three\.js/);
  expect(files['game.js']).toMatch(/^\/\* Squirm, Copyright \(c\) 2026 Farzin Mirzaie, MIT License/);
});
