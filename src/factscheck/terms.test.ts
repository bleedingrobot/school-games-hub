import { describe, expect, it } from 'vitest';
import { checkReminder, termWeekOf, type Term } from './terms';

// NZ 2027 terms: Term 1 starts on a Wednesday.
const TERMS: Term[] = [
  { starts: '2027-02-03', ends: '2027-04-16' },
  { starts: '2027-05-03', ends: '2027-07-09' },
];

describe('facts check reminder weeks', () => {
  it('counts term weeks from the Monday the term starts in, and reminds in weeks 5 and 10 until a check is started', () => {
    expect(termWeekOf(TERMS, '2027-02-03')).toMatchObject({ term: 1, week: 1, weekStarts: '2027-02-01' });
    // Week 5 of Term 1: Monday 1 March to Sunday 7 March.
    expect(termWeekOf(TERMS, '2027-03-01')).toMatchObject({ term: 1, week: 5, weekStarts: '2027-03-01', weekEnds: '2027-03-07' });
    expect(termWeekOf(TERMS, '2027-03-07')?.week).toBe(5);
    expect(termWeekOf(TERMS, '2027-05-31')).toMatchObject({ term: 2, week: 5 });
    expect(termWeekOf(TERMS, '2027-04-20')).toBeNull();
    expect(termWeekOf([], '2027-03-01')).toBeNull();
    // Reminds in weeks 5 and 10 until the class has started a check that week.
    expect(checkReminder(TERMS, '2027-03-02', [])?.week).toBe(5);
    expect(checkReminder(TERMS, '2027-04-07', [])?.week).toBe(10);
    expect(checkReminder(TERMS, '2027-03-09', [])).toBeNull();
    // Started last week: still reminded. Started Monday morning NZ (Sunday evening UTC): done.
    expect(checkReminder(TERMS, '2027-03-02', ['2027-02-24T21:00:00Z'])?.week).toBe(5);
    expect(checkReminder(TERMS, '2027-03-02', ['2027-02-28T20:30:00Z'])).toBeNull();
  });
});
