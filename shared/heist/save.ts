/**
 * A pupil's own save in Carrot Heist (docs/HEIST-PLAN.md): gardens open and finished, stars, hats, misses in a row (each gives a
 * little more time) and the best scores the boards read (`board`). It decides nothing that counts for points, achievements or quests.
 */
import { HATS_N } from './duo';
import { LEVELS, RAID_MOST } from './levels';

/** Gardens open on the first day, and how many more open each day once those are finished. */
export const OPEN_AT_START = 3;
export const NEW_LEVELS_A_DAY = 2;
/** The most misses in a row that still make a garden easier (duo.ts). */
const MOST_MISSES = 6;

/** Hats by number (0 is none): the stars each one takes. Drawn by src/games/heist/draw.ts in the same order. */
export const HATS: readonly { name: string; stars: number }[] = [
  { name: 'No hat', stars: 0 }, { name: 'Straw hat', stars: 3 }, { name: 'Daisy crown', stars: 8 }, { name: 'Bandana', stars: 14 }, { name: 'Bobble hat', stars: 20 }, { name: 'Flower pot', stars: 28 },
  { name: 'Acorn cap', stars: 36 }, { name: 'Top hat', stars: 46 }, { name: 'Wizard hat', stars: 58 }, { name: 'Carrot hat', stars: 70 }, { name: 'Golden crown', stars: 84 },
].slice(0, HATS_N);

export interface HeistSave {
  /** For each garden: 1 hamper filled, 2 giant golden carrot home, 4 with time to spare, added up. */
  stars: number[];
  /** Misses in a row at each garden. */
  miss: number[];
  /** Gardens open so far, and the day (NZ) the newest opened. */
  open: number;
  openDay: string;
  hat: number;
  /** Has been through the guide. */
  guided: boolean;
  /** What the leaderboard reads. Keep these names. */
  board: { levels: number; stars: number; golds: number; raid: number };
}

const bits = (n: number) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
const count = (stars: readonly number[]) => ({ levels: stars.filter((m) => m & 1).length, stars: stars.reduce((n, m) => n + bits(m), 0), golds: stars.filter((m) => m & 2).length });
export const starsOf = (mark: number): [boolean, boolean, boolean] => [!!(mark & 1), !!(mark & 2), !!(mark & 4)];

export const newSave = (): HeistSave => ({
  stars: LEVELS.map(() => 0), miss: LEVELS.map(() => 0), open: OPEN_AT_START, openDay: '', hat: 0, guided: false, board: { levels: 0, stars: 0, golds: 0, raid: 0 },
});

const whole = (v: unknown, lo: number, hi: number, or: number) => (Number.isInteger(v) ? Math.max(lo, Math.min(hi, v as number)) : or);

/** A save from the server made safe: anything missing or odd falls back to a new one's. */
export function readSave(raw: unknown): HeistSave {
  const s = newSave();
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof HeistSave, unknown>>;
  const list = (v: unknown, hi: number) => LEVELS.map((_, i) => whole(Array.isArray(v) ? v[i] : 0, 0, hi, 0));
  s.stars = list(r.stars, 7);
  s.miss = list(r.miss, MOST_MISSES);
  s.open = whole(r.open, OPEN_AT_START, LEVELS.length, OPEN_AT_START);
  if (typeof r.openDay === 'string') s.openDay = r.openDay.slice(0, 10);
  s.guided = r.guided === true;
  s.board = { ...count(s.stars), raid: whole((r.board as { raid?: unknown } | undefined)?.raid, 0, RAID_MOST, 0) };
  const hat = whole(r.hat, 0, HATS.length - 1, 0);
  s.hat = HATS[hat].stars <= s.board.stars ? hat : 0;
  return s;
}

/** Opens the day's new gardens once the open ones are finished. */
export function openLevels(s: HeistSave, day: { today: string; unlimited: boolean; double: boolean }): HeistSave {
  const next = s.stars.findIndex((m) => !(m & 1));
  const done = next === -1 ? LEVELS.length : next;
  if (day.unlimited) return { ...s, open: Math.max(s.open, Math.min(LEVELS.length, done + 1)) };
  if (done < s.open || s.openDay === day.today) return s.openDay ? s : { ...s, openDay: day.today };
  return { ...s, open: Math.min(LEVELS.length, s.open + NEW_LEVELS_A_DAY * (day.double ? 2 : 1)), openDay: day.today };
}

/** Garden 1 to 30: open, or finished before (with a friend who was further on). */
export const canPlay = (s: HeistSave, lv: number) => !!s.stars[lv - 1] || (lv <= s.open && (lv === 1 || !!(s.stars[lv - 2] & 1)));
/** The next garden not finished yet that can be played, or 0. */
export const nextLevel = (s: HeistSave) => s.stars.findIndex((m, i) => !(m & 1) && canPlay(s, i + 1)) + 1;

/** After a garden: what it was worth. `mark` 0 is a miss, which makes the next try longer. */
export function afterLevel(s: HeistSave, lv: number, mark: number): { save: HeistSave; newStars: number; hats: number[] } {
  const was = s.stars[lv - 1];
  const stars = s.stars.map((m, i) => (i === lv - 1 ? m | mark : m));
  const miss = s.miss.map((n, i) => (i !== lv - 1 ? n : mark & 1 ? 0 : Math.min(MOST_MISSES, n + 1)));
  const board = { ...s.board, ...count(stars) };
  return {
    save: { ...s, stars, miss, board }, newStars: bits(was | mark) - bits(was),
    hats: HATS.flatMap((h, i) => (h.stars > s.board.stars && h.stars <= board.stars ? [i] : [])),
  };
}
export const afterRaid = (s: HeistSave, hampers: number): HeistSave => ({ ...s, board: { ...s.board, raid: Math.max(s.board.raid, hampers) } });

/** Two saves of the same pupil (another device saved first): the best of both, so nothing won is lost. */
export function mergeSaves(mine: HeistSave, kept: HeistSave): HeistSave {
  const stars = mine.stars.map((m, i) => m | kept.stars[i]);
  return {
    ...mine, stars, open: Math.max(mine.open, kept.open), openDay: mine.openDay > kept.openDay ? mine.openDay : kept.openDay, guided: mine.guided || kept.guided,
    board: { ...count(stars), raid: Math.max(mine.board.raid, kept.board.raid) },
  };
}
