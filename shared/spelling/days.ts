/**
 * The daily plan for a week of spelling: what is on each day, Monday to Friday. Teachers swap or turn off any day. The database checks
 * the same rules (spelling_clean_days in 20261227071330_spelling_days.sql).
 */
export type Activity = 'first' | 'build' | 'game' | 'sentence' | 'practice' | 'test';
/** One for each day, Monday first. null is a day with nothing on it. */
export type DayPlan = (Activity | null)[];

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const ACTIVITIES: Record<Activity, { name: string; does: string }> = {
  first: { name: 'First try', does: 'Spell every word once, to find the ones to practise.' },
  build: { name: 'Build the words', does: 'See this week’s rule, build words from their parts, then spell them.' },
  game: { name: 'Word Eater game', does: 'Fix and spell words to win them back from the Word Eater.' },
  sentence: { name: 'Words in sentences', does: 'Write words into their sentences, then make up two sentences in your book.' },
  practice: { name: 'All the steps', does: 'Hear, build, spell and use your words. This is the longest one.' },
  test: { name: 'Test', does: 'Your teacher opens it.' },
};
export const USUAL_PLAN: DayPlan = ['first', 'build', 'game', 'sentence', 'test'];

/** What is wrong with a plan, in words for the teacher, or '' when it is fine. */
export function planProblem(plan: DayPlan): string {
  const on = plan.filter((a) => a !== null);
  if (on.length === 0) return 'Put something on at least one day.';
  if (on.lastIndexOf('first') > 0) return 'The first try has to come before the other days, and only once.';
  const test = on.indexOf('test');
  if (test >= 0 && test < on.length - 1) return 'The test has to come after the other days, and only once.';
  return '';
}

const DAY_MS = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
/** The Mondays a teacher can pick from: this week's (or next week's from Wednesday, when most of this week has gone) comes first. */
export function mondays(today: string): { usual: string; all: string[] } {
  const at = Date.parse(`${today}T00:00:00Z`);
  const past = (new Date(at).getUTCDay() + 6) % 7;
  const all = [0, 7, 14, 21, 28, 35, 42].map((d) => iso(at + (d - past) * DAY_MS));
  return { usual: all[past < 2 ? 0 : 1], all };
}
export const dayAndMonth = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', timeZone: 'UTC' });
