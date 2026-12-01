/**
 * Term weeks for the facts check reminder (James, 1 Dec 2026: "prompt teachers to run one in week 5 and 10 of each term").
 * Dates are NZ calendar days ('YYYY-MM-DD'). Week 1 is the week (Monday to Sunday) the term starts in, so a term that starts
 * on a Wednesday still has its week 5 on a Monday-to-Sunday week, as the school calendar counts it.
 */

export interface Term {
  /** 'YYYY-MM-DD', first day. */
  starts: string;
  /** 'YYYY-MM-DD', last day. */
  ends: string;
}

/** The weeks of a term the reminder asks for a check in. */
export const CHECK_WEEKS = [5, 10] as const;

const DAY = 86_400_000;
const dayNumber = (d: string) => Math.floor(Date.parse(`${d}T00:00:00Z`) / DAY);
const dayString = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
/** Monday of the week day `n` is in (1970-01-01, day 0, was a Thursday). */
const mondayOf = (n: number) => n - ((n + 3) % 7);

/** Today in New Zealand, 'YYYY-MM-DD'. */
export function nzToday(now: Date = new Date()): string {
  return nzDay(now);
}

/** The NZ calendar day of a moment, 'YYYY-MM-DD'. */
export function nzDay(at: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit' }).format(at);
}

export interface TermWeek {
  /** 1-4: which term of its year. */
  term: number;
  week: number;
  /** Monday and Sunday of this week, 'YYYY-MM-DD'. */
  weekStarts: string;
  weekEnds: string;
}

/** Where `today` falls: the term and week, or null in the holidays (or with no term dates). */
export function termWeekOf(terms: readonly Term[], today: string): TermWeek | null {
  const t = dayNumber(today);
  const sorted = [...terms].sort((a, b) => a.starts.localeCompare(b.starts));
  for (const term of sorted) {
    const s = dayNumber(term.starts);
    if (t < s || t > dayNumber(term.ends)) continue;
    const week = Math.floor((t - mondayOf(s)) / 7) + 1;
    const year = term.starts.slice(0, 4);
    const monday = mondayOf(t);
    return {
      term: sorted.filter((x) => x.starts.startsWith(year) && x.starts <= term.starts).length,
      week,
      weekStarts: dayString(monday),
      weekEnds: dayString(monday + 6),
    };
  }
  return null;
}

/**
 * The reminder for a class: it's week 5 or week 10 and the class hasn't had a check started since that week's Monday (NZ).
 * `startedAt` are when the class's checks were started (ISO).
 */
export function checkReminder(terms: readonly Term[], today: string, startedAt: readonly string[]): TermWeek | null {
  const w = termWeekOf(terms, today);
  if (!w || !(CHECK_WEEKS as readonly number[]).includes(w.week)) return null;
  const ranThisWeek = startedAt.some((at) => nzDay(new Date(at)) >= w.weekStarts);
  return ranThisWeek ? null : w;
}
