/**
 * Hot Spring Road and the rest of a pupil's own save (docs/CAPY-PLAN.md): which rivals are open and beaten, the looks won and
 * the best scores the boards read (`board`). It decides nothing that counts for points, achievements or quests.
 */
import { COLOURS, HATS, NEW_RIVALS_A_DAY, OPEN_AT_START, RIVALS, type Colour, type Hat, type Look } from './config';

export interface CapySave {
  look: Look;
  /** For each rival, three yes or no marks added up (`starsOf`): 1 a win, 2 a win with no round lost, 4 a win with a splash. */
  stars: number[];
  /** Rivals open so far, and the day (NZ) the newest opened. */
  open: number;
  openDay: string;
  /** Losses in a row to the rival being played. */
  lost: { rival: number; times: number };
  streak: number;
  /** Has been through the guide. */
  guided: boolean;
  /** What the leaderboard reads. Keep these names. */
  board: { rivals: number; stars: number; streak: number; fast: number | null };
}

export const newSave = (): CapySave => ({
  look: { kind: 'noodle', hat: 'none', colour: 'blue' }, stars: RIVALS.map(() => 0), open: OPEN_AT_START, openDay: '', lost: { rival: -1, times: 0 }, streak: 0, guided: false,
  board: { rivals: 0, stars: 0, streak: 0, fast: null },
});

/** A save from the server made safe: anything missing or odd falls back to a new one's. */
export function readSave(raw: unknown): CapySave {
  const s = newSave();
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<CapySave>;
  if (Array.isArray(r.stars)) s.stars = s.stars.map((_, i) => ([0, 1, 2, 3, 4, 5, 6, 7].includes(r.stars?.[i] as number) ? (r.stars as number[])[i] : 0));
  if (Number.isInteger(r.open)) s.open = Math.max(OPEN_AT_START, Math.min(RIVALS.length, r.open as number));
  if (typeof r.openDay === 'string') s.openDay = r.openDay;
  if (r.lost && Number.isInteger(r.lost.rival) && Number.isInteger(r.lost.times)) s.lost = { rival: r.lost.rival, times: r.lost.times };
  if (Number.isInteger(r.streak)) s.streak = r.streak as number;
  s.guided = r.guided === true;
  const l = r.look;
  if (l && (l.kind === 'noodle' || l.kind === 'pillow')) s.look = { kind: l.kind, hat: HATS.includes(l.hat) ? l.hat : 'none', colour: COLOURS.includes(l.colour) ? l.colour : 'blue' };
  const b = r.board;
  s.board = { ...count(s.stars), streak: Number(b?.streak) || 0, fast: Number(b?.fast) || null };
  return s;
}

const bits = (n: number) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
/** Stars are kept as three yes or no marks: 1 a win, 2 no round lost, 4 a splash. */
export const starsOf = (mark: number): [boolean, boolean, boolean] => [!!(mark & 1), !!(mark & 2), !!(mark & 4)];
const count = (stars: readonly number[]) => ({ rivals: stars.filter((m) => m & 1).length, stars: stars.reduce((n, m) => n + bits(m), 0) });

/** Opens the day's new rivals once the open ones are beaten. */
export function openRivals(s: CapySave, day: { today: string; unlimited: boolean; double: boolean }): CapySave {
  const beaten = s.stars.findIndex((m) => !(m & 1));
  const done = beaten === -1 ? RIVALS.length : beaten;
  if (day.unlimited) return { ...s, open: Math.max(s.open, Math.min(RIVALS.length, done + 1)) };
  if (done < s.open || s.openDay === day.today) return s.openDay ? s : { ...s, openDay: day.today };
  return { ...s, open: Math.min(RIVALS.length, s.open + NEW_RIVALS_A_DAY * (day.double ? 2 : 1)), openDay: day.today };
}

export const canPlay = (s: CapySave, rival: number) => rival < s.open && (rival === 0 || !!(s.stars[rival - 1] & 1));

/** After a match with a rival. `gift`: won it just now. */
export function afterRival(s: CapySave, rival: number, r: { won: boolean; lostRounds: number; splashes: number; fast: number | null }): { save: CapySave; gift: boolean; newStars: number } {
  if (!r.won) {
    return { save: { ...s, streak: 0, lost: { rival, times: s.lost.rival === rival ? s.lost.times + 1 : 1 } }, gift: false, newStars: 0 };
  }
  const before = s.stars[rival];
  const mark = before | 1 | (r.lostRounds ? 0 : 2) | (r.splashes ? 4 : 0);
  const stars = s.stars.map((m, i) => (i === rival ? mark : m));
  const streak = s.streak + 1;
  const fast = r.fast === null ? s.board.fast : Math.min(r.fast, s.board.fast ?? Infinity);
  return {
    save: { ...s, stars, streak, lost: { rival: -1, times: 0 }, board: { ...count(stars), streak: Math.max(streak, s.board.streak), fast } },
    gift: !(before & 1), newStars: bits(mark) - bits(before),
  };
}

export function hatsWon(s: CapySave): Hat[] {
  return HATS.filter((h) => h === 'none' || RIVALS.some((r, i) => s.stars[i] & 1 && 'hat' in r.gift && r.gift.hat === h));
}
export function coloursWon(s: CapySave): Colour[] {
  return COLOURS.filter((c) => c === 'blue' || c === 'red' || RIVALS.some((r, i) => s.stars[i] & 1 && 'colour' in r.gift && r.gift.colour === c));
}

/** Two saves of the same pupil (another device saved first): the best of both, so nothing won is lost. */
export function mergeSaves(mine: CapySave, kept: CapySave): CapySave {
  const stars = mine.stars.map((m, i) => m | kept.stars[i]);
  const fasts = [mine.board.fast, kept.board.fast].filter((f): f is number => f !== null);
  return {
    ...mine, stars, open: Math.max(mine.open, kept.open), openDay: mine.openDay > kept.openDay ? mine.openDay : kept.openDay, guided: mine.guided || kept.guided,
    board: { ...count(stars), streak: Math.max(mine.board.streak, kept.board.streak), fast: fasts.length ? Math.min(...fasts) : null },
  };
}
