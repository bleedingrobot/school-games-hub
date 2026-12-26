/** Working out a week's results for the teacher from what the database sends. */
import type { Activity } from '../../../shared/spelling/days';
import type { GoKind, ResultGo, StudentResult } from '../../spelling/data';

export const score = (go: ResultGo) => go.words.filter((w) => w.right).length;
/** The go that counts: the first one. A second go at a test is shown beside it. */
export const goOf = (r: StudentResult | undefined, kind: GoKind, again = false) => r?.goes.find((g) => g.kind === kind && g.again === again);

/** Has this student done what is on this day of the plan? */
export const didDay = (r: StudentResult | undefined, day: number, activity: Activity) => (activity === 'first' || activity === 'test' ? goOf(r, activity)?.done === true : r?.days.includes(day) === true);

export interface HardWord {
  word: string;
  missed: number;
  tried: number;
  /** The wrong spellings, most common first. */
  as: string[];
}
/** The words the class missed most, from finished goes. Words brought back from earlier weeks count too. */
export function hardest(results: StudentResult[], kind: GoKind): HardWord[] {
  const words = new Map<string, { missed: number; tried: number; as: Map<string, number> }>();
  for (const r of results) {
    const go = goOf(r, kind);
    if (!go?.done) continue;
    for (const w of go.words) {
      const h = words.get(w.word) ?? { missed: 0, tried: 0, as: new Map<string, number>() };
      h.tried++;
      if (!w.right) {
        h.missed++;
        const typed = w.typed?.trim();
        if (typed) h.as.set(typed, (h.as.get(typed) ?? 0) + 1);
      }
      words.set(w.word, h);
    }
  }
  return [...words]
    .filter(([, h]) => h.missed > 0)
    .map(([word, h]) => ({ word, missed: h.missed, tried: h.tried, as: [...h.as].sort((a, b) => b[1] - a[1]).map(([t]) => t).slice(0, 4) }))
    .sort((a, b) => b.missed - a.missed || b.missed / b.tried - a.missed / a.tried);
}
