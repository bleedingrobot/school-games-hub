import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './skyway-build.mjs';

// Monster Skyway is built from vendor/monster-skyway/ into public/skyway/. After changing it, run
//   node scripts/skyway-build.mjs
it('has public/skyway/ built from vendor/monster-skyway as it is now, with the MIT notices kept', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/skyway/ is out of date: run node scripts/skyway-build.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*Monster Skyway contributors[\s\S]*three\.js/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Monster Skyway, MIT licence');
});
