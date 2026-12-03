/** Year 3 card (fractions, time, measure): the right answer from the screen text alone. */
const read = (text: string) => Number(text.replace(/[^\d]/g, ''));

/** Time facts a pupil learns, as a table written out here again (not the generator's numbers). */
const FACTS: Record<string, number> = {
  'Seconds a minute': 60, 'Minutes an hour': 60, 'Hours a day': 24, 'Days a week': 7, 'Minutes half an hour': 30, 'Minutes a quarter of an hour': 15,
  'Months a year': 12, 'Weeks a year': 52, 'Days a year': 365, 'Days a leap year': 366, 'Years a decade': 10, 'Years a century': 100, 'Years a millennium': 1000,
};

export function oracle(key: string, parts: string[], prompt: string | undefined): number | null {
  if (key === 'fn3:whole') return { halves: 2, thirds: 3, quarters: 4, fifths: 5, sixths: 6, eighths: 8, tenths: 10, twelfths: 12 }[parts[1]] ?? NaN;
  if (key === 'hw3:whole') return read(parts[0].split('/')[0]) / read(parts[0].split('/')[1]);
  if (key === 'hw3:bottom') {
    const [n, d] = parts[0].split('/').map(Number);
    return d / n;
  }
  if (key === 'tf3:short' || key === 'tf3:long') return FACTS[`${parts[0]} ${parts[2]}`] ?? NaN;
  if (key === 'ar3:count') {
    const m = /(\d+) rows of (\d+)/.exec(prompt ?? '');
    return m ? Number(m[1]) * Number(m[2]) : NaN;
  }
  return null; // fn3:shaded/unshaded, cf3:, hw3:half and un3: are checked against their choices in measure.picks.ts
}
