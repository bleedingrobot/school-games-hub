/**
 * The Weekly Cup (Expansion 2, docs/plans/toonflap-expansions/PLAN.md): the same 3 levels for everyone, Monday to Friday
 * 3 pm (NZ). A pupil's Cup time is their best time on each of the 3 levels this week added up (Gentle wings flights don't
 * count). The class board ranks everyone who has flown all 3; at Friday 3 pm the top 3 of each class get the Toon Cup
 * (bronze, silver, gold). Opens after Donut Town (level 5), so every Cup level is already open for everyone in it.
 */
import { levelRecord, type Progress } from './collection';
import { LEVELS } from './levels';

/** The levels a Cup can pick from: World 1's first 5. */
export const CUP_POOL = LEVELS.slice(0, 5).map((l) => l.id);
export const CUP_LEVELS = 3;
/** The Cup closes at this NZ hour on Friday. */
export const CUP_CLOSE_HOUR = 15;

const nzParts = (now: Date): { day: string; weekday: number; hour: number } => {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', hourCycle: 'h23' });
  const parts = Object.fromEntries(f.formatToParts(now).map((p) => [p.type, p.value]));
  const weekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(parts.weekday) + 1; // 1 Monday … 7 Sunday
  return { day: `${parts.year}-${parts.month}-${parts.day}`, weekday, hour: Number(parts.hour) };
};

const addDays = (day: string, n: number): string => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** The Cup's week (its Monday, YYYY-MM-DD, NZ) and whether it is open now (Monday to Friday 3 pm). */
export function cupNow(now: Date): { week: string; open: boolean } {
  const { day, weekday, hour } = nzParts(now);
  const week = addDays(day, 1 - weekday);
  return { week, open: weekday < 5 || (weekday === 5 && hour < CUP_CLOSE_HOUR) };
}

/** The week before (its Monday). */
export const weekBefore = (week: string): string => addDays(week, -7);

/** This week's 3 levels, in trail order: the same for everyone, picked from the week's date. */
export function cupLevels(week: string): string[] {
  let h = 2166136261;
  for (const c of `toonflap-cup:${week}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const pool = [...CUP_POOL];
  const picked: string[] = [];
  while (picked.length < CUP_LEVELS) {
    h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0;
    picked.push(pool.splice(h % pool.length, 1)[0]);
  }
  return CUP_POOL.filter((id) => picked.includes(id));
}

/** Is the Cup open to this pupil (Donut Town finished)? */
export const cupOpen = (p: Progress): boolean => levelRecord(p, CUP_POOL[CUP_POOL.length - 1]).finishes > 0;

/** One line of a class's Cup board. */
export interface CupRow {
  place: number;
  name: string;
  /** All 3 best times added up, seconds. */
  total: number;
  me: boolean;
}

export interface CupBoard {
  week: string;
  levels: string[];
  open: boolean;
  rows: CupRow[];
  /** Your own line (null: not all 3 flown this week). */
  mine: CupRow | null;
  /** Your best time on each Cup level this week (missing: not flown yet). */
  times: Record<string, number>;
}
