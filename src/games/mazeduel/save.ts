/** Maze Duel's own save (docs/MAZEDUEL-PLAN.md): stars, looks, bests. It decides nothing that counts. */
import { FREE_LEVELS, LEVELS, LOOKS, NEW_LEVELS_A_DAY, starsIn } from '../../../shared/mazeduel/config';
import type { MazeView } from '../../../shared/mazeduel/duo';
import type { Seat } from '../../../shared/duo/types';

export interface MazeSave {
  /** Maze Road: level -> bits (1 won, 2 lost no maze, 4 found the diamond). */
  stars: Record<string, number>;
  /** New levels won today, past the first three. */
  today: { day: string; n: number };
  look: string;
  /** Mazes won, every mode. */
  mazes: number;
  diamonds: number;
  /** Fastest win on Maze Road's first maze, ms (0: none yet). */
  fast: number;
  /** Mazes of the Day won, the newest day tried, and its best time in ms. */
  days: number;
  day: { day: string; ms: number };
  /** Has seen the welcome. */
  met: boolean;
}

export const newSave = (): MazeSave => ({ stars: {}, today: { day: '', n: 0 }, look: 'fox', mazes: 0, diamonds: 0, fast: 0, days: 0, day: { day: '', ms: 0 }, met: false });

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.round(v) : 0);
const obj = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});

/** Reads a kept save, leaving out anything odd. */
export function readSave(raw: unknown): MazeSave {
  const r = obj(raw);
  const today = obj(r.today);
  const day = obj(r.day);
  return {
    stars: Object.fromEntries(Object.entries(obj(r.stars)).filter(([k, v]) => LEVELS[Number(k)] && num(v) > 0).map(([k, v]) => [k, num(v) & 7])),
    today: { day: String(today.day ?? ''), n: num(today.n) },
    look: LOOKS.some((l) => l.id === r.look) ? (r.look as string) : 'fox',
    mazes: num(r.mazes), diamonds: num(r.diamonds), fast: num(r.fast), days: num(r.days),
    day: { day: String(day.day ?? ''), ms: num(day.ms) },
    met: r.met === true,
  };
}

/** Two devices' saves put together: the best of each, so nothing won is lost. */
export function mergeSaves(a: MazeSave, b: MazeSave): MazeSave {
  const least = (x: number, y: number) => (x && y ? Math.min(x, y) : x || y);
  const stars = { ...b.stars };
  for (const [k, v] of Object.entries(a.stars)) stars[k] = (stars[k] ?? 0) | v;
  const same = a.today.day === b.today.day;
  const later = a.today.day >= b.today.day ? a : b;
  return {
    stars, today: same ? { day: a.today.day, n: Math.max(a.today.n, b.today.n) } : later.today, look: a.look,
    mazes: Math.max(a.mazes, b.mazes), diamonds: Math.max(a.diamonds, b.diamonds), fast: least(a.fast, b.fast), days: Math.max(a.days, b.days),
    day: a.day.day === b.day.day ? { day: a.day.day, ms: least(a.day.ms, b.day.ms) } : a.day.day > b.day.day ? a.day : b.day,
    met: a.met || b.met,
  };
}

export interface Today {
  today: string;
  unlimited: boolean;
  double: boolean;
}

/** New levels that can still be won today (null: as many as they like). */
export function newLeft(save: MazeSave, t: Today): number | null {
  if (t.unlimited) return null;
  const used = save.today.day === t.today ? save.today.n : 0;
  return Math.max(0, NEW_LEVELS_A_DAY * (t.double ? 2 : 1) - used);
}

/** won, open to play now, ready tomorrow (today's new ones are used up), or locked behind the one before. */
export function levelState(save: MazeSave, level: number, t: Today): 'won' | 'open' | 'tomorrow' | 'locked' {
  if ((save.stars[level] ?? 0) & 1) return 'won';
  if (level > 0 && !((save.stars[level - 1] ?? 0) & 1)) return 'locked';
  if (level < FREE_LEVELS) return 'open';
  return newLeft(save, t) === 0 ? 'tomorrow' : 'open';
}

export const looksOpen = (save: MazeSave) => LOOKS.filter((l) => l.stars <= starsIn(save.stars));

export interface MatchDone {
  save: MazeSave;
  /** New star bits, and explorers opened by them. */
  fresh: number;
  looks: string[];
}

/** A finished match put into the save. `level` is a Maze Road level, `day` the Maze of the Day's date, or neither. */
export function matchDone(save: MazeSave, v: Pick<MazeView, 'mazes' | 'won' | 'need'>, me: Seat, about: { level?: number; day?: string }, t: Today): MatchDone {
  const next: MazeSave = structuredClone(save);
  const won = v.won[me] > v.won[me === 0 ? 1 : 0];
  const mine = v.mazes.filter((m) => m.winner === me);
  next.mazes += mine.length;
  next.diamonds += v.mazes.filter((m) => m.gems[me]).length;
  let fresh = 0;
  if (about.level !== undefined && won) {
    const had = next.stars[about.level] ?? 0;
    const got = 1 | (v.won[me === 0 ? 1 : 0] === 0 ? 2 : 0) | (v.mazes.some((m) => m.gems[me]) ? 4 : 0);
    fresh = got & ~had;
    next.stars[about.level] = had | got;
    if (!(had & 1) && about.level >= FREE_LEVELS) next.today = { day: t.today, n: (next.today.day === t.today ? next.today.n : 0) + 1 };
  }
  if (about.level === 0 && v.mazes[0]?.winner === me) next.fast = next.fast ? Math.min(next.fast, v.mazes[0].ms) : v.mazes[0].ms;
  if (about.day && won) {
    if (next.day.day !== about.day) {
      next.day = { day: about.day, ms: mine[0].ms };
      next.days++;
    } else next.day.ms = Math.min(next.day.ms || Infinity, mine[0].ms);
  }
  const before = looksOpen(save).map((l) => l.id);
  return { save: next, fresh, looks: looksOpen(next).map((l) => l.id).filter((id) => !before.includes(id)) };
}
