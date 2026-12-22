/**
 * Bay Road and the rest of a pupil's own save (docs/DASH-PLAN.md): which rivals are open and beaten, the cars, paints and roof
 * toppers won, and the best scores the boards read (`board`). It decides nothing that counts for points, achievements or quests.
 */
import { CARS, FIRST_LOOK, NEW_RIVALS_A_DAY, OPEN_AT_START, PAINT_IDS, RIVALS, TOPS, type Car, type Look, type Paint, type Top } from './config';

export interface DashSave {
  look: Look;
  /** For each rival, three yes or no marks added up (`starsOf`): 1 a win, 2 a win with no leg lost, 4 a win with a full tank (three cells). */
  stars: number[];
  /** Rivals open so far, and the day (NZ) the newest opened. */
  open: number;
  openDay: string;
  /** Losses in a row to the rival being played. */
  lost: { rival: number; times: number };
  streak: number;
  /** Has been through the guide. */
  guided: boolean;
  /** What the leaderboard reads. Keep these names. `show`: best Stunt Show; `fast`: quickest Gate Race, seconds. */
  board: { rivals: number; stars: number; streak: number; show: number; fast: number | null };
}

export const newSave = (): DashSave => ({
  look: FIRST_LOOK, stars: RIVALS.map(() => 0), open: OPEN_AT_START, openDay: '', lost: { rival: -1, times: 0 }, streak: 0, guided: false,
  board: { rivals: 0, stars: 0, streak: 0, show: 0, fast: null },
});

/** A save from the server made safe: anything missing or odd falls back to a new one's. */
export function readSave(raw: unknown): DashSave {
  const s = newSave();
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<DashSave>;
  if (Array.isArray(r.stars)) s.stars = s.stars.map((_, i) => ([0, 1, 2, 3, 4, 5, 6, 7].includes(r.stars?.[i] as number) ? (r.stars as number[])[i] : 0));
  if (Number.isInteger(r.open)) s.open = Math.max(OPEN_AT_START, Math.min(RIVALS.length, r.open as number));
  if (typeof r.openDay === 'string') s.openDay = r.openDay;
  if (r.lost && Number.isInteger(r.lost.rival) && Number.isInteger(r.lost.times)) s.lost = { rival: r.lost.rival, times: r.lost.times };
  if (Number.isInteger(r.streak)) s.streak = r.streak as number;
  s.guided = r.guided === true;
  const l = r.look;
  if (l) s.look = { car: CARS.includes(l.car) ? l.car : 'taxi', paint: PAINT_IDS.includes(l.paint) ? l.paint : 'yellow', top: TOPS.includes(l.top) ? l.top : 'none' };
  s.board = { ...count(s.stars), streak: Number(r.board?.streak) || 0, show: Number(r.board?.show) || 0, fast: Number(r.board?.fast) || null };
  return s;
}

const bits = (n: number) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
export const starsOf = (mark: number): [boolean, boolean, boolean] => [!!(mark & 1), !!(mark & 2), !!(mark & 4)];
const count = (stars: readonly number[]) => ({ rivals: stars.filter((m) => m & 1).length, stars: stars.reduce((n, m) => n + bits(m), 0) });

/** Opens the day's new rivals once the open ones are beaten. */
export function openRivals(s: DashSave, day: { today: string; unlimited: boolean; double: boolean }): DashSave {
  const first = s.stars.findIndex((m) => !(m & 1));
  const done = first === -1 ? RIVALS.length : first;
  if (day.unlimited) return { ...s, open: Math.max(s.open, Math.min(RIVALS.length, done + 1)) };
  if (done < s.open || s.openDay === day.today) return s.openDay ? s : { ...s, openDay: day.today };
  return { ...s, open: Math.min(RIVALS.length, s.open + NEW_RIVALS_A_DAY * (day.double ? 2 : 1)), openDay: day.today };
}

export const canPlay = (s: DashSave, rival: number) => rival < s.open && (rival === 0 || !!(s.stars[rival - 1] & 1));

export interface MatchDone {
  won: boolean;
  lostLegs: number;
  /** Three turbo cells from one snack break. */
  full: boolean;
  show: number;
  fast: number | null;
}
/** Best scores count from any match, won or lost, with a friend or a rival. */
export function keepBests(s: DashSave, r: Pick<MatchDone, 'show' | 'fast'>): DashSave {
  const fast = r.fast === null ? s.board.fast : Math.min(r.fast, s.board.fast ?? Infinity);
  return { ...s, board: { ...s.board, show: Math.max(s.board.show, r.show), fast } };
}
/** After a match with a rival. `gift`: won it just now. */
export function afterRival(was: DashSave, rival: number, r: MatchDone): { save: DashSave; gift: boolean; newStars: number } {
  const s = keepBests(was, r);
  if (!r.won) {
    return { save: { ...s, streak: 0, lost: { rival, times: s.lost.rival === rival ? s.lost.times + 1 : 1 } }, gift: false, newStars: 0 };
  }
  const before = s.stars[rival];
  const mark = before | 1 | (r.lostLegs ? 0 : 2) | (r.full ? 4 : 0);
  const stars = s.stars.map((m, i) => (i === rival ? mark : m));
  const streak = s.streak + 1;
  return {
    save: { ...s, stars, streak, lost: { rival: -1, times: 0 }, board: { ...s.board, ...count(stars), streak: Math.max(streak, s.board.streak) } },
    gift: !(before & 1), newStars: bits(mark) - bits(before),
  };
}

const won = (s: DashSave, key: 'car' | 'paint' | 'top', id: string) => RIVALS.some((r, i) => s.stars[i] & 1 && key in r.gift && (r.gift as Record<string, string>)[key] === id);
export const carsWon = (s: DashSave): Car[] => CARS.filter((c) => c === 'taxi' || won(s, 'car', c));
export const paintsWon = (s: DashSave): Paint[] => PAINT_IDS.filter((p) => p === 'yellow' || p === 'red' || won(s, 'paint', p));
export const topsWon = (s: DashSave): Top[] => TOPS.filter((t) => t === 'none' || won(s, 'top', t));

/** Two saves of the same pupil (another device saved first): the best of both, so nothing won is lost. */
export function mergeSaves(mine: DashSave, kept: DashSave): DashSave {
  const stars = mine.stars.map((m, i) => m | kept.stars[i]);
  const fasts = [mine.board.fast, kept.board.fast].filter((f): f is number => f !== null);
  return {
    ...mine, stars, open: Math.max(mine.open, kept.open), openDay: mine.openDay > kept.openDay ? mine.openDay : kept.openDay, guided: mine.guided || kept.guided,
    board: {
      ...count(stars), streak: Math.max(mine.board.streak, kept.board.streak), show: Math.max(mine.board.show, kept.board.show),
      fast: fasts.length ? Math.min(...fasts) : null,
    },
  };
}
