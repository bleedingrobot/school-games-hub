import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { engineFiles, OUT } from './cinderwatch-engine.mjs';

// Cinderwatch's 3D battle is built from src/games/cinderwatch/engine/ into public/cinderwatch/. After changing the engine, run
//   node scripts/cinderwatch-engine.mjs
it('has public/cinderwatch/ built from the engine as it is now, with the MIT notices kept', () => {
  const files = engineFiles() as Record<string, string>;
  for (const [name, text] of Object.entries(files)) expect(readFileSync(join(OUT, name), 'utf8') === text, `${name} is out of date`).toBe(true);
  expect(files['LICENSE.txt']).toMatch(/MIT License[\s\S]*kevintngo[\s\S]*three\.js/);
  expect(files['game.js']).toMatch(/^\/\* Cinderwatch, Copyright \(c\) 2026 kevintngo, MIT License/);
});
