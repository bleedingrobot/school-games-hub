/**
 * Mastery boxes (the Leitner system). Every fact sits in box 0–4:
 * a right answer moves it up one box, and wrong drops it: to box 1 from box 3 or 4, and all the way to box 0 from box 2 or
 * lower. So box 2 ("secure") always means the last two answers were right, or three of the last four for a fact known well
 * before (James, 23 Dec 2026: a pupil wrong half the time used to pass everything).
 *  - Speed only matters above box 2 (James, 24 Dec 2026: a pupil who was always right at 6 seconds never moved up). A right but
 *    slow answer moves a fact up as far as box 2, never past it; boxes 3 and 4 need quick answers.
 *  - Some facts need more before box 2 (`FactNeed`, worked out by needs.ts): skills with few question types need more right
 *    answers, and pick-one questions need three right in a row.
 * The database keeps the records by the same rules (record_fact_answers, 20261224*_slow_rights_count.sql).
 * A fact only reaches box 4 ("fluent") once it has been answered
 * quickly and correctly on at least two different days, so one lucky lesson isn't enough.
 */
import { FLUENT_DAYS, keptMs, QUICK_MS, SECURE_BOX, TOP_BOX } from './config';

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
  /** Right answers in a row, when known (the database counts it; the page only counts from when it loaded the record). */
  run?: number;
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

/** What a fact needs, on top of two right answers, before it can be secure (box 2). */
export interface FactNeed {
  /** Right answers in all. */
  rights: number;
  /** Right answers in a row (0 = no more than the boxes already ask). */
  run: number;
}

/**
 * The needs of each fact. ladder.ts sets this when it loads, as they come from the ladder; a game that never loads the ladder
 * marks its own copy without them, and the database (which has them all) keeps the real record.
 */
let needOf: (key: string) => FactNeed | undefined = () => undefined;
export function setFactNeeds(of: (key: string) => FactNeed | undefined): void {
  needOf = of;
}

/**
 * The stats after one answer. Doesn't change the stats it's given. A right answer faster than `minMs` is counted but moves
 * nothing (a young child's lucky first tap, shared/juniorQuick.ts).
 */
export function afterAnswer(stats: FactStats, correct: boolean, rawMs: number, at: number, quickMs: number = QUICK_MS, minMs = 0): FactStats {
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
    next.run = 0;
    return next;
  }
  if (ms < minMs) return next;
  next.run = (stats.run ?? 0) + 1;
  if (ms <= quickMs) {
    const day = nzDay(at);
    if (!next.quickDays.includes(day)) next.quickDays = [...next.quickDays, day].slice(-FLUENT_DAYS);
    next.box = Math.min(stats.box + 1, next.quickDays.length >= FLUENT_DAYS ? TOP_BOX : TOP_BOX - 1);
  } else next.box = Math.max(stats.box, Math.min(stats.box + 1, SECURE_BOX));
  // Not secure yet if the fact needs more. Never below where it was: a fact already secure keeps its place.
  const need = needOf(stats.key);
  if (need && stats.box < SECURE_BOX && (next.correct < need.rights || next.run < need.run)) next.box = Math.min(next.box, SECURE_BOX - 1);
  return next;
}

/** In words, for the teacher's grid: never asked, learning (boxes 0–1), secure (2–3) or fluent (4). */
export function mastery(stats: FactStats | undefined): Mastery {
  if (!stats || stats.attempts === 0) return 'not-tried';
  if (stats.box >= TOP_BOX) return 'fluent';
  return stats.box >= SECURE_BOX ? 'secure' : 'learning';
}
