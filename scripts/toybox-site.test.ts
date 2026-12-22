import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { JOBS_ON_BOARD, LOOKS_TO_WIN, NEW_JOBS_A_DAY } from '../shared/toybox/config';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './toybox-site.mjs';
// @ts-expect-error the game's own plain modules
import { JOBS, FREE_JOBS, KINDS, bonusText, startRun } from '../src/games/toybox/site/js/jobs.js';
// @ts-expect-error the game's own plain modules
import { LOOKS } from '../src/games/toybox/site/js/looks.js';

// Toybox Crew is built from src/games/toybox/site/ into public/toybox/. After changing the game, run
//   node scripts/toybox-site.mjs     and, if a job changed,     node scripts/toybox-play.mjs
it('has public/toybox/ built from the game as it is now, with the MIT notice kept and nothing online', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/toybox/ is out of date: run node scripts/toybox-site.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*Beniamin Dan[\s\S]*Fredoka/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Crew (Toybox Crew) by Beniamin Dan');
  expect(readFileSync(join(OUT, 'build/game.js'), 'utf8')).not.toMatch(/fetch\(|XMLHttpRequest|WebSocket|beniamindan\.com|jsdelivr/);
});

it('has 24 jobs that last about a month of school days, each starting with its goal still to reach', () => {
  expect([JOBS.length, LOOKS.length]).toEqual([JOBS_ON_BOARD, LOOKS_TO_WIN]);
  const days = Math.ceil((JOBS.length - FREE_JOBS) / NEW_JOBS_A_DAY);
  expect(days).toBeGreaterThanOrEqual(15);
  expect(days).toBeLessThanOrEqual(22);
  for (const job of JOBS) {
    const run = startRun(job);
    for (let i = 0; i < 6; i++) run.update(1 / 60);
    expect(run.state, job.name).toBe('play');
    expect(run.have, job.name).toBeLessThan(run.need);
    expect(KINDS[job.kind] && bonusText(job), job.name).toBeTruthy();
  }
});
