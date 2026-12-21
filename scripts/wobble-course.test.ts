import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './wobble-course.mjs';

// Wobble Rush is built from src/games/wobble/course/ into public/wobble/. After changing the course, run
//   node scripts/wobble-course.mjs
it('has public/wobble/ built from the course as it is now, with the MIT notices kept', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/wobble/ is out of date: run node scripts/wobble-course.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*YeonGyu Kim[\s\S]*three\.js[\s\S]*Open Font License/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Wobble Rush 3D by YeonGyu Kim');
});
