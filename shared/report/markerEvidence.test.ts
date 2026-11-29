import { expect, it } from 'vitest';
import { LADDER } from '../maths/ladder';
import { evidenceText, markerReport, markerSummary, markerYearsOf, type FactRow, type ReportPupil } from './markerEvidence';

// A made-up pupil. Test records are never copied from a real pupil.
const keysOf = (id: string) => LADDER.find((s) => s.id === id)!.keys;
const pupil = (year: number | null, facts: FactRow[]): ReportPupil => ({ id: 'p1', name: 'Speedy Otter 27', realName: 'sam.t', year, yearBy: 'pupil', classes: ['Room 12'], facts });
const all = (id: string, attempts: number, correct: number, box: number, day = '2026-11-20'): FactRow[] => keysOf(id).map((k) => [k, attempts, correct, box, day]);
const marker = (r: ReturnType<typeof markerReport>, id: string) => [...r.own, ...r.other].find((m) => m.marker.id === id);

it('gives a step strong, some, started or none from the answers on its facts', () => {
  const seven = keysOf('tables-7');
  const r = markerReport(
    pupil(5, [
      ...all('tables-6', 3, 3, 2), // every fact in box 2: secure
      ...seven.slice(0, 4).map((k): FactRow => [k, 3, 3, 1, '2026-11-21']), // 12 answers, all right, nothing in box 2 yet
      [keysOf('tables-9')[0], 2, 1, 0, '2026-11-19'], // two answers
    ]),
  );
  const facts = marker(r, 'MA.Y5.5')!;
  const level = (step: string) => facts.steps.find((e) => e.step.id === step)!.level;
  expect(level('tables-6')).toBe('strong');
  expect(level('tables-7')).toBe('some');
  expect(level('tables-9')).toBe('started');
  expect(level('tables-12')).toBe('none');
  expect(facts.best).toBe('strong');
  expect(markerSummary(facts)).toBe('Evidence towards: strong on 1, some on 1, started on 1 of 12 steps');
  expect(evidenceText(facts.steps.find((e) => e.step.id === 'tables-7')!)).toBe(`0 of ${seven.length} facts secure · 12 answers, 100% right`);
  expect(facts.steps.find((e) => e.step.id === 'tables-7')!.last).toBe('2026-11-21');
});

it('shows every marker of the pupil\'s own year, and other years only where there is evidence', () => {
  const r = markerReport(pupil(6, all('tables-6', 3, 3, 2)));
  expect(r.ownYears).toEqual(['Y6']);
  expect(r.own.map((m) => m.marker.id)).toHaveLength(11);
  expect(r.own.every((m) => m.best === 'none')).toBe(true);
  expect(markerSummary(marker(r, 'MA.Y6.4')!)).toBe('No evidence yet');
  expect(markerSummary(marker(r, 'MA.Y6.3')!)).toBe('No ladder step counts as evidence for this marker');
  // ×6 counts for the Year 4 and Year 5 facts markers, and nothing else.
  expect(r.other.map((m) => m.marker.id)).toEqual(['MA.Y4.3', 'MA.Y5.5']);
  expect(markerYearsOf(0)).toEqual(['6M', 'Y1']);
  expect(markerYearsOf(null)).toEqual([]);
  expect(markerReport(pupil(null, [])).own).toEqual([]);
});

it('never counts a weak link as evidence, and counts only the questions a narrowed link names', () => {
  // Square and cube numbers only have a weak (related) link, to the Year 8 powers marker.
  const squares = markerReport(pupil(8, all('squares-cubes', 4, 4, 3)));
  const powers = marker(squares, 'MA.Y8.2')!;
  expect(powers.best).toBe('none');
  expect(powers.related.find((e) => e.step.id === 'squares-cubes')!.level).toBe('strong');
  expect(squares.other).toEqual([]);
  expect(squares.countedAnswers).toBe(0);
  // Percentages of an amount: only the "find the whole" questions count towards finding the whole.
  const pct = keysOf('percent-of');
  const whole = pct.filter((k) => k.startsWith('pct:whole'));
  const r = markerReport(pupil(6, pct.filter((k) => !k.startsWith('pct:whole')).map((k): FactRow => [k, 5, 5, 3, '2026-11-20'])));
  expect(marker(r, 'MA.Y6.4')!.steps.find((e) => e.step.id === 'percent-of')).toMatchObject({ level: 'none', facts: whole.length });
  expect(marker(r, 'MA.Y6.5')!.steps.find((e) => e.step.id === 'percent-of')!.level).toBe('some');
});
