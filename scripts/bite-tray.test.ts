import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { NEW_TRAYS_A_DAY } from '../shared/bite/config';
// @ts-expect-error a plain node script with no types
import { ENGINE, licence, sourceList, OUT } from './bite-tray.mjs';

// Bite is built from src/games/bite/tray/ into public/bite/. After changing the game, run
//   node scripts/bite-tray.mjs
it('has public/bite/ built from the game as it is now, with the MIT notice kept and nothing online', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/bite/ is out of date: run node scripts/bite-tray.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*Antropos7[\s\S]*Open Font License/i);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on BITE.io (KUS.io) by Antropos7');
  expect(readFileSync(join(OUT, 'build/game.js'), 'utf8')).not.toMatch(/fetch\(|XMLHttpRequest|WebSocket|yandex|t\.me/i);
});

it('keeps Sweet Road going for three to four school weeks, one new tray a day', () => {
  type Save = { stars: Record<number, number[]> };
  const rules = new Function(`${readFileSync(join(ENGINE, 'js/19-road.js'), 'utf8')}; return { ROAD, roadFresh, roadState, roadEnd, roadNext, roadTotal };`)() as {
    ROAD: unknown[]; roadFresh: () => Save; roadTotal: (s: Save) => number; roadNext: (s: Save) => number;
    roadState: (s: Save, i: number, today: string, allowed: number | null) => string;
    roadEnd: (s: Save, i: number, passed: boolean, bonus: boolean, today: string) => boolean;
  };
  const save = rules.roadFresh();
  let days = 0;
  while (rules.roadNext(save) >= 0 && days < 100) {
    days++;
    for (let i = rules.roadNext(save); i >= 0 && rules.roadState(save, i, `d${days}`, NEW_TRAYS_A_DAY) === 'open'; i = rules.roadNext(save)) rules.roadEnd(save, i, true, true, `d${days}`);
  }
  expect(days).toBeGreaterThanOrEqual(15);
  expect(days).toBeLessThanOrEqual(20);
  expect(rules.roadTotal(save)).toBe(rules.ROAD.length * 2); // the gold stars come from right answers
});
