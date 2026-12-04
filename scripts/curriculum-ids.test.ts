/**
 * Curriculum codes on the maths ladder must be real teaching-sequence item ids, copied from the curriculum data, never typed
 * from memory: the Year 4-8 builds made up codes like MS.Y4.NUM.FR.P1 and MS.Y7.ALG.P1 that no item has (fixed in #1191 and
 * this test's PR). Checks every ladder step's `curriculumTags` and every `curriculum` item in shared/report/ladder-markers.json
 * against shared/report/curriculum-item-ids.json (how to refresh it is in that file), and that each code's year is the step's
 * own year, or the year either side of it, unless FAR_YEAR says why not.
 */
import { expect, it } from 'vitest';
import itemIds from '../shared/report/curriculum-item-ids.json';
import { LADDER } from '../shared/maths/ladder';
import { STEP_MARKERS } from '../shared/report/ladderMarkers';

/** Codes more than a year from their step, each with the reason (step id → code → why). */
const FAR_YEAR: Record<string, Record<string, string>> = {
  'time-y6': { 'MS.Y4.MEA.ME.P11': 'Changing between hours, minutes and seconds is the Year 4 item on equivalent durations; the Year 6 item is linked too.' },
  'whole-from-fraction': { 'MS.Y4.NUM.RN.P13': 'Finding the whole from a unit fraction is the Year 4 item; the Year 5 and 6 items are linked too.' },
  'pattern-next': { 'MS.Y4.ALG.ER.P3': 'Continuing a pattern that adds or multiplies is the Year 4 item; the Year 6 item is linked too.' },
  'fraction-add-easy': { 'MS.Y5.NUM.RN.P11': 'The adding itself is Year 5 content; the ladder calls it Year 7 because the answer must be in simplest form.' },
};

const REAL = new Set(itemIds.ids);
/** 6M (the first six months) counts as year 0. */
const yearOf = (y: string | number) => (y === '6M' ? 0 : Number(String(y).replace(/^Y/, '')));

it('tags every ladder step only with real curriculum items, near the step\'s own year', () => {
  const rows = new Map(STEP_MARKERS.map((s) => [s.id, s]));
  const wrong: string[] = [];
  for (const step of LADDER) {
    const row = rows.get(step.id)!;
    const year = yearOf(step.year ?? row.year);
    for (const [where, codes] of [['curriculumTags', step.curriculumTags], ['ladder-markers.json', row.curriculum]] as const) {
      for (const code of codes) {
        if (!REAL.has(code)) wrong.push(`${step.id} ${where}: ${code} is not a curriculum item`);
        else if (Math.abs(yearOf(code.split('.')[1]) - year) > 1 && !FAR_YEAR[step.id]?.[code]) wrong.push(`${step.id} ${where}: ${code} is far from Year ${year}`);
      }
    }
  }
  expect(wrong).toEqual([]);
  expect(itemIds.ids.some((id) => /^MS\.Y(9|10)\./.test(id))).toBe(false);
});
