import { expect, it } from 'vitest';
import { ladderOf, LITERACY_SKILLS } from '../literacy/skills';
import { literacyMarkerReport, LITERACY_MARKERS, practiceSummary, spellingMarkerOf } from './literacyMarkers';
import { MARKER_YEARS } from './ladderMarkers';
import type { FactRow, ReportPupil } from './markerEvidence';

const pupil = (year: number | null, literacy: FactRow[]): ReportPupil => ({ id: 'p1', name: 'Speedy Otter 27', realName: null, year, yearBy: null, classes: [], facts: [], literacy });
const rows = (skill: string, types: number, answers: number, right: number, box: number): FactRow[] => Array.from({ length: types }, (_, i) => [`lit:${skill}:t${i}`, answers, right, box, '2026-12-20']);

it('has a row for every reading and writing skill, and a real reason for every link and every skill without one', () => {
  const wanted = { reading: LITERACY_SKILLS.filter((s) => !['writing', 'talk'].includes(ladderOf(s))), writing: LITERACY_SKILLS.filter((s) => ladderOf(s) === 'writing') };
  for (const subject of ['reading', 'writing'] as const) {
    const { markers, steps } = LITERACY_MARKERS[subject];
    expect(steps.map((s) => s.id)).toEqual(wanted[subject].map((s) => s.id));
    const ids = new Set(markers.map((m) => m.id));
    expect(ids.size).toBe(markers.length);
    for (const m of markers) expect(MARKER_YEARS, m.id).toContain(m.id.split('.')[1]);
    for (const step of steps) {
      expect(new Set(step.markers.map((l) => l.id)).size, step.id).toBe(step.markers.length);
      for (const link of step.markers) {
        expect(ids.has(link.id), `${step.id} → ${link.id}`).toBe(true);
        // A tap isn't writing, so a writing link is never strong.
        expect(subject === 'writing' ? ['partial', 'weak'] : ['strong', 'partial', 'weak'], step.id).toContain(link.strength);
        expect(link.why.length, step.id).toBeGreaterThan(10);
      }
      if (step.markers.every((l) => l.strength === 'weak')) expect(step.note, step.id).toBeTruthy();
    }
  }
});

it('gives a skill secure, going well, started or not tried yet, and says where to look when no skill can show a marker', () => {
  const writing = literacyMarkerReport(pupil(5, [...rows('eigh-ie', 6, 3, 3, 2), ...rows('contractions-y5', 4, 3, 3, 1), ...rows('homophones-y5', 1, 2, 0, 0)]), 'writing');
  const spelling = writing.own.find((m) => m.marker.id === 'W.Y5.2')!;
  const level = (id: string) => spelling.steps.find((e) => e.step.id === id)!.level;
  expect([level('eigh-ie'), level('contractions-y5'), level('homophones-y5'), level('your-were')]).toEqual(['strong', 'some', 'started', 'none']);
  expect(practiceSummary(spelling, 'writing')).toBe(`Practice towards: secure on 1, going well on 1, started on 1 of ${spelling.steps.length} skills`);
  expect(practiceSummary(writing.own[0], 'writing')).toBe('Look at their writing');
  // Year 5 spelling counts towards the Year 6 marker too.
  expect(writing.other.map((m) => m.marker.id)).toEqual(['W.Y6.2']);
  expect(spellingMarkerOf(writing)).toBe('W.Y5.2');
  expect(literacyMarkerReport(pupil(5, rows('eigh-ie', 8, 3, 3, 2)), 'reading').answers).toBe(0);
  const first = literacyMarkerReport(pupil(1, []), 'writing');
  expect(spellingMarkerOf(first)).toBe('W.Y1.2');
  expect(practiceSummary(first.own.find((m) => m.marker.id === 'W.Y1.5')!, 'writing')).toBe('Listen to them');
});
