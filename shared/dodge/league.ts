/**
 * The League and the rest of a pupil's own save (docs/DODGE-PLAN.md): which teams are open and beaten, the animal and ball they
 * play with, and the best scores the boards read (`board`). It decides nothing that counts for points, achievements or quests.
 */
import type { DuoEnd } from '../duo/types';
import { ANIMALS, BALLS, LEAGUE, NEW_TEAMS_A_DAY, OPEN_AT_START, QUICK_SECS, STARTERS, type Bonus } from './config';

export interface DodgeSave {
  animal: string;
  ball: string;
  /** For each team, marks added up: 1 a win, 2 a win with no round lost, 4 its bonus star. */
  stars: number[];
  /** Teams open so far, and the NZ day the newest opened. */
  open: number;
  openDay: string;
  /** Losses in a row to the team being played: it softens. */
  lost: { rival: number; times: number };
  guided: boolean;
  /** What the leaderboard reads. Keep these names. */
  board: { teams: number; stars: number; outs: number; fast: number | null };
}
export interface Day { today: string; unlimited: boolean; double: boolean }

export const newSave = (): DodgeSave => ({
  animal: 'cat', ball: 'red', stars: LEAGUE.map(() => 0), open: OPEN_AT_START, openDay: '', lost: { rival: -1, times: 0 }, guided: false,
  board: { teams: 0, stars: 0, outs: 0, fast: null },
});
export const starCount = (mark: number) => (mark & 1) + ((mark >> 1) & 1) + ((mark >> 2) & 1);
const count = (stars: readonly number[]) => ({ teams: stars.filter((m) => m & 1).length, stars: stars.reduce((n, m) => n + starCount(m), 0) });

/** A save from the server made safe: anything missing or odd falls back to a new one's. */
export function readSave(raw: unknown): DodgeSave {
  const s = newSave();
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<DodgeSave>;
  if (Array.isArray(r.stars)) s.stars = s.stars.map((_, i) => (Number.isInteger(r.stars?.[i]) ? (r.stars as number[])[i] & 7 : 0));
  if (Number.isInteger(r.open)) s.open = Math.max(OPEN_AT_START, Math.min(LEAGUE.length, r.open as number));
  if (typeof r.openDay === 'string') s.openDay = r.openDay;
  if (r.lost && Number.isInteger(r.lost.rival) && Number.isInteger(r.lost.times)) s.lost = { rival: r.lost.rival, times: r.lost.times };
  s.guided = r.guided === true;
  s.board = { ...count(s.stars), outs: Number(r.board?.outs) || 0, fast: Number(r.board?.fast) || null };
  if (animalsWon(s).includes(r.animal as string)) s.animal = r.animal as string;
  if (ballsWon(s).includes(r.ball as string)) s.ball = r.ball as string;
  return s;
}

export const animalsWon = (s: DodgeSave) => ANIMALS.filter((a) => STARTERS.some((x) => x.id === a) || LEAGUE.some((r, i) => r.id === a && s.stars[i] & 1));
export const ballsWon = (s: DodgeSave) => BALLS.filter((b) => b.stars <= s.board.stars).map((b) => b.id);
export const canPlay = (s: DodgeSave, rival: number) => rival < s.open && (rival === 0 || !!(s.stars[rival - 1] & 1));

/** Opens the day's new team once the open ones are beaten. */
export function openTeams(s: DodgeSave, day: Day): DodgeSave {
  const at = s.stars.findIndex((m) => !(m & 1));
  const done = at === -1 ? LEAGUE.length : at;
  if (day.unlimited) return { ...s, open: Math.max(s.open, Math.min(LEAGUE.length, done + 1)) };
  if (done < s.open || s.openDay === day.today) return s.openDay ? s : { ...s, openDay: day.today };
  return { ...s, open: Math.min(LEAGUE.length, s.open + NEW_TEAMS_A_DAY * (day.double ? 2 : 1)), openDay: day.today };
}

export function gotBonus(bonus: Bonus, end: Pick<DuoEnd, 'add' | 'best' | 'least'>): boolean {
  const { outs = 0, catches = 0 } = end.add?.[0] ?? {};
  const left = end.best?.[0].left ?? 0;
  switch (bonus) {
    case 'catch1': return catches >= 1;
    case 'catch2': return catches >= 2;
    case 'outs3': return outs >= 3;
    case 'outs5': return outs >= 5;
    case 'left2': return left >= 2;
    case 'left3': return left >= 3;
    case 'quick': return (end.least?.[0].fast ?? Infinity) < QUICK_SECS;
  }
}

/** After a match with a League team. `joined`: beat them for the first time, so their animal is yours. */
export function afterMatch(s: DodgeSave, rival: number, end: Pick<DuoEnd, 'winner' | 'add' | 'best' | 'least'>): { save: DodgeSave; joined: boolean; balls: string[] } {
  const board = { ...s.board, outs: Math.max(s.board.outs, end.best?.[0].outs ?? 0) };
  if (end.winner !== 0) {
    return { save: { ...s, board, lost: { rival, times: s.lost.rival === rival ? s.lost.times + 1 : 1 } }, joined: false, balls: [] };
  }
  const before = s.stars[rival];
  const mark = before | 1 | (end.add?.[1].rounds ? 0 : 2) | (gotBonus(LEAGUE[rival].bonus, end) ? 4 : 0);
  const stars = s.stars.map((m, i) => (i === rival ? mark : m));
  const fast = end.least?.[0].fast ?? null;
  const save = {
    ...s, stars, lost: { rival: -1, times: 0 },
    board: { ...board, ...count(stars), fast: fast === null ? board.fast : Math.min(fast, board.fast ?? Infinity) },
  };
  const had = ballsWon(s);
  return { save, joined: !(before & 1), balls: ballsWon(save).filter((b) => !had.includes(b)) };
}

/** Two saves of the same pupil (another device saved first): the best of both, so nothing won is lost. */
export function mergeSaves(mine: DodgeSave, kept: DodgeSave): DodgeSave {
  const stars = mine.stars.map((m, i) => m | kept.stars[i]);
  const fasts = [mine.board.fast, kept.board.fast].filter((f): f is number => f !== null);
  return {
    ...mine, stars, open: Math.max(mine.open, kept.open), openDay: mine.openDay > kept.openDay ? mine.openDay : kept.openDay, guided: mine.guided || kept.guided,
    board: { ...count(stars), outs: Math.max(mine.board.outs, kept.board.outs), fast: fasts.length ? Math.min(...fasts) : null },
  };
}
