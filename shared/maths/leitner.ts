/**
 * Mastery boxes (the Leitner system). Every fact sits in box 0–4:
 * correct and quick moves it up one box, correct but slow keeps it where it is, and wrong drops it: to box 1 from box 3 or 4,
 * and all the way to box 0 from box 2 or lower. So box 2 ("secure") always means the last two quick answers were right, or
 * three of the last four for a fact known well before (James, 23 Dec 2026: a pupil wrong half the time used to pass
 * everything). A fact that is a whole pick-one skill by itself (`ONE_FACT_PICKS`) also needs 4 right answers first.
 * The database keeps the records by the same rules (record_fact_answers, 20261223162201_ladder_ticks_harder.sql).
 * A fact only reaches box 4 ("fluent") once it has been answered
 * quickly and correctly on at least two different days, so one lucky lesson isn't enough.
 */
import { FLUENT_DAYS, keptMs, ONE_FACT_PICKS, ONE_FACT_RIGHTS, QUICK_MS, TOP_BOX } from './config';

export interface FactStats {
  key: string;
  attempts: number;
  correct: number;
  /** Average time to answer, in milliseconds. */
  avgMs: number;
  box: number;
  /** When it was last asked (milliseconds since 1970). */
  lastSeen: number;
  /** The most recent New Zealand days (YYYY-MM-DD) it was answered quickly and correctly. */
  quickDays: string[];
  /** The last three wrong answers given (oldest first), when the teacher's view has them. */
  wrong?: string[];
  /** When it was first answered (milliseconds since 1970), when the teacher's view has it. Facts older than 12 Nov 2026 have none. */
  firstSeen?: number;
}

/** One answer, as saved: the record is rebuilt from these on the server. */
export interface FactAnswer {
  key: string;
  correct: boolean;
  /** Time to answer, in milliseconds. */
  ms: number;
  /** When (milliseconds since 1970). */
  at: number;
  /** What the pupil answered, kept (the last three) when it was wrong, so a teacher can see "Often answers 54". */
  given?: number | string;
}

/** The most common value among a fact's recent wrong answers when it appears twice or more, else undefined. */
export function commonWrong(wrong: readonly string[] | undefined): string | undefined {
  if (!wrong) return undefined;
  const counts = new Map<string, number>();
  for (const w of wrong) counts.set(w, (counts.get(w) ?? 0) + 1);
  let best: string | undefined;
  for (const [w, n] of counts) if (n >= 2 && (best === undefined || n > counts.get(best)!)) best = w;
  return best;
}

/** A teacher's line for a fact's wrong answers: "Often answers 54", or "Last wrong: 54, 56"; '' when none are kept. */
export function wrongNote(wrong: readonly string[] | undefined): string {
  if (!wrong || wrong.length === 0) return '';
  const often = commonWrong(wrong);
  return often !== undefined ? `Often answers ${often}` : `Last wrong: ${[...new Set(wrong)].join(', ')}`;
}

export type Mastery = 'not-tried' | 'learning' | 'secure' | 'fluent';

export function newStats(key: string): FactStats {
  return { key, attempts: 0, correct: 0, avgMs: 0, box: 0, lastSeen: 0, quickDays: [] };
}

const nzDayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' });

/** The New Zealand date of a moment, as YYYY-MM-DD. */
export const nzDay = (at: number) => nzDayFormat.format(new Date(at));

/** The stats after one answer. Doesn't change the stats it's given. */
export function afterAnswer(stats: FactStats, correct: boolean, rawMs: number, at: number, quickMs: number = QUICK_MS): FactStats {
  const ms = keptMs(rawMs);
  const attempts = stats.attempts + 1;
  const next: FactStats = {
    ...stats,
    attempts,
    correct: stats.correct + (correct ? 1 : 0),
    avgMs: Math.round(stats.avgMs + (ms - stats.avgMs) / attempts),
    lastSeen: at,
    quickDays: [...stats.quickDays],
  };
  if (!correct) {
    next.box = stats.box >= 3 ? 1 : 0;
    return next;
  }
  if (ms > quickMs) return next;
  const day = nzDay(at);
  if (!next.quickDays.includes(day)) next.quickDays = [...next.quickDays, day].slice(-FLUENT_DAYS);
  const canBeFluent = next.quickDays.length >= FLUENT_DAYS;
  next.box = Math.min(stats.box + 1, canBeFluent ? TOP_BOX : TOP_BOX - 1);
  // Never below where it was: a fact already past box 1 keeps its place.
  if (next.correct < ONE_FACT_RIGHTS && ONE_FACT_PICKS.includes(stats.key)) next.box = Math.min(next.box, Math.max(stats.box, 1));
  return next;
}

/** In words, for the teacher's grid: never asked, learning (boxes 0–1), secure (2–3) or fluent (4). */
export function mastery(stats: FactStats | undefined): Mastery {
  if (!stats || stats.attempts === 0) return 'not-tried';
  if (stats.box >= TOP_BOX) return 'fluent';
  return stats.box >= 2 ? 'secure' : 'learning';
}
