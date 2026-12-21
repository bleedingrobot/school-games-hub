import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './kaiju-city.mjs';

// Kaiju Dokan is built from vendor/kaiju-dokan/ into public/kaiju/. After changing it, run
//   node scripts/kaiju-city.mjs
it('has public/kaiju/ built from vendor/kaiju-dokan as it is now, with the MIT notices kept', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/kaiju/ is out of date: run node scripts/kaiju-city.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*たぬ[\s\S]*three\.js/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Kaiju Dokan by tanuu5');
});
