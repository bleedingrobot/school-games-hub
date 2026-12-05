import { expect, it } from 'vitest';
import { LADDER } from '../maths/ladder';
import { keysForLink, MARKER_YEARS, PROGRESS_MARKERS, STEP_MARKERS } from './ladderMarkers';

it('has one row for every step of the ladder, in ladder order, with the ladder\'s own labels', () => {
  expect(STEP_MARKERS.map((s) => s.id)).toEqual(LADDER.map((s) => s.id));
  expect(STEP_MARKERS.map((s) => s.label)).toEqual(LADDER.map((s) => s.label));
  expect(STEP_MARKERS.map((s) => s.onLadder)).toEqual(LADDER.map((s) => s.inAuto !== false));
  for (const step of STEP_MARKERS) expect(MARKER_YEARS, step.id).toContain(step.year);
});

it('links only to real markers, once each, and every narrowed link still matches some of the step\'s facts', () => {
  const markers = new Map(PROGRESS_MARKERS.map((m) => [m.id, m]));
  expect(markers.size).toBe(PROGRESS_MARKERS.length);
  for (const m of PROGRESS_MARKERS) expect(m.id.startsWith(`MA.${m.year}.`), m.id).toBe(true);
  for (const step of STEP_MARKERS) {
    const keys = LADDER.find((s) => s.id === step.id)!.keys;
    expect(new Set(step.markers.map((m) => m.id)).size, step.id).toBe(step.markers.length);
    for (const link of step.markers) {
      expect(markers.has(link.id), `${step.id} → ${link.id}`).toBe(true);
      expect(markers.get(link.id)!.retired, `${step.id} → retired ${link.id}`).toBeUndefined();
      expect(['strong', 'partial', 'weak'], step.id).toContain(link.strength);
      expect(link.why.length, step.id).toBeGreaterThan(10);
      expect(keysForLink(keys, link).length, `${step.id} → ${link.id}`).toBeGreaterThan(0);
    }
  }
});

it('says why whenever a step has no marker that counts as evidence, and never names a year past Year 8', () => {
  for (const step of STEP_MARKERS) {
    if (step.markers.every((m) => m.strength === 'weak')) expect(step.note, step.id).toBeTruthy();
  }
  expect(JSON.stringify([STEP_MARKERS, PROGRESS_MARKERS])).not.toMatch(/Y(9|10)\b|Year (9|10)\b/);
});
