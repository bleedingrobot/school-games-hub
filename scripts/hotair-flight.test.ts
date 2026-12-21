import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './hotair-flight.mjs';

// Hot Air is built from src/games/hotair/flight/ into public/hotair/. After changing the flight, run
//   node scripts/hotair-flight.mjs
it('has public/hotair/ built from the flight as it is now, with the MIT notices kept', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/hotair/ is out of date: run node scripts/hotair-flight.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*Jakub W\. Adamczyk[\s\S]*three\.js[\s\S]*Open Font License/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Hot Air by Jakub W. Adamczyk');
});
