import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './derby-build.mjs';

// Demolition Derby is built from vendor/demolition-derby/ into public/derby/. After changing it, run
//   node scripts/derby-build.mjs
it('has public/derby/ built from vendor/demolition-derby as it is now, with the MIT notices kept', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/derby/ is out of date: run node scripts/derby-build.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/Patrick Hable[\s\S]*MIT License[\s\S]*kjregan120[\s\S]*three\.js[\s\S]*Rapier[\s\S]*Open Font License/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Demolition Derby by kjregan120 and Patrick Hable');
});
