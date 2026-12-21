import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './parkour-course.mjs';

// Parkour Universe is copied from src/games/parkour/course/ into public/parkour/. After changing the course, run
//   node scripts/parkour-course.mjs
it('has public/parkour/ copied from the course as it is now, with the MIT notices kept and nothing from a CDN', () => {
  expect(readFileSync(join(OUT, 'SOURCE.txt'), 'utf8') === sourceList(), 'public/parkour/ is out of date: run node scripts/parkour-course.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*Isaac Olmstead[\s\S]*three\.js[\s\S]*cannon\.js/);
  const page = readFileSync(join(OUT, 'index.html'), 'utf8');
  expect(page).toContain('Based on Parkour Universe by Isaac Olmstead');
  expect(page).not.toMatch(/https?:\/\/(?!www\.w3\.org)/);
});
