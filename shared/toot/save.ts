/**
 * A pupil's own save in Toot Together (docs/TOOT-PLAN.md): levels open and finished, stars, golden ducks, hats and the best
 * scores the boards read (`board`). It decides nothing that counts for points, achievements or quests.
 */
import { HATS_N } from './duo';
import { DUCKS, LEVELS } from './levels';

/** Levels open on the first day, and how many more open each day once those are finished. */
export const OPEN_AT_START = 3;
export const NEW_LEVELS_A_DAY = 2;

/** Hats by number (0 is none): the stars each one takes. Drawn by src/games/toot/scene/Hippo.tsx in the same order. */
export const HATS: readonly { name: string; stars: number }[] = [
  { name: 'No hat', stars: 0 }, { name: 'Party hat', stars: 3 }, { name: 'Cap', stars: 7 }, { name: 'Flower', stars: 12 }, { name: 'Propeller', stars: 17 }, { name: 'Sun hat', stars: 23 },
  { name: 'Chef hat', stars: 30 }, { name: 'Pirate hat', stars: 38 }, { name: 'Viking hat', stars: 47 }, { name: 'Wizard hat', stars: 57 }, { name: 'Golden crown', stars: 68 },
].slice(0, HATS_N);

export interface TootSave {
  /** For each level: 1 finished, 2 all its golden ducks, 4 inside the time, added up. */
  stars: number[];
  /** The most golden ducks got in one go at each level. */
  ducks: number[];
  /** Levels open so far, and the day (NZ) the newest opened. */
  open: number;
  openDay: string;
  hat: number;
  /** Has been through the guide. */
  guided: boolean;
  /** What the leaderboard reads. Keep these names. */
  board: { levels: number; stars: number; ducks: number; wild: number };
}

const bits = (n: number) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
const count = (stars: readonly number[], ducks: readonly number[]) => ({
  levels: stars.filter((m) => m & 1).length, stars: stars.reduce((n, m) => n + bits(m), 0), ducks: ducks.reduce((n, b) => n + b, 0),
});
export const starsOf = (mark: number): [boolean, boolean, boolean] => [!!(mark & 1), !!(mark & 2), !!(mark & 4)];

export const newSave = (): TootSave => ({
  stars: LEVELS.map(() => 0), ducks: LEVELS.map(() => 0), open: OPEN_AT_START, openDay: '', hat: 0, guided: false, board: { levels: 0, stars: 0, ducks: 0, wild: 0 },
});

const whole = (v: unknown, lo: number, hi: number, or: number) => (Number.isInteger(v) ? Math.max(lo, Math.min(hi, v as number)) : or);

/** A save from the server made safe: anything missing or odd falls back to a new one's. */
export function readSave(raw: unknown): TootSave {
  const s = newSave();
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof TootSave, unknown>>;
  const list = (v: unknown, hi: number) => LEVELS.map((_, i) => whole(Array.isArray(v) ? v[i] : 0, 0, hi, 0));
  s.stars = list(r.stars, 7);
  s.ducks = list(r.ducks, DUCKS);
  s.open = whole(r.open, OPEN_AT_START, LEVELS.length, OPEN_AT_START);
  if (typeof r.openDay === 'string') s.openDay = r.openDay.slice(0, 10);
  s.guided = r.guided === true;
  s.board = { ...count(s.stars, s.ducks), wild: whole((r.board as { wild?: unknown } | undefined)?.wild, 0, 20_000, 0) };
  const hat = whole(r.hat, 0, HATS.length - 1, 0);
  s.hat = HATS[hat].stars <= s.board.stars ? hat : 0;
  return s;
}

/** Opens the day's new levels once the open ones are finished. */
export function openLevels(s: TootSave, day: { today: string; unlimited: boolean; double: boolean }): TootSave {
  const next = s.stars.findIndex((m) => !(m & 1));
  const done = next === -1 ? LEVELS.length : next;
  if (day.unlimited) return { ...s, open: Math.max(s.open, Math.min(LEVELS.length, done + 1)) };
  if (done < s.open || s.openDay === day.today) return s.openDay ? s : { ...s, openDay: day.today };
  return { ...s, open: Math.min(LEVELS.length, s.open + NEW_LEVELS_A_DAY * (day.double ? 2 : 1)), openDay: day.today };
}

/** Level 1 to 24: open, or finished before (with a friend who was further on). */
export const canPlay = (s: TootSave, lv: number) => !!s.stars[lv - 1] || (lv <= s.open && (lv === 1 || !!(s.stars[lv - 2] & 1)));
/** The next level not finished yet that can be played, or 0. */
export const nextLevel = (s: TootSave) => s.stars.findIndex((m, i) => !(m & 1) && canPlay(s, i + 1)) + 1;

/** After a level is finished: what it was worth. */
export function afterLevel(s: TootSave, lv: number, r: { ducks: number; stars: number }): { save: TootSave; mark: number; newStars: number; hats: number[] } {
  const all = r.ducks >= DUCKS;
  const mark = 1 | (all ? 2 : 0) | (r.stars > (all ? 2 : 1) ? 4 : 0);
  const was = s.stars[lv - 1];
  const stars = s.stars.map((m, i) => (i === lv - 1 ? m | mark : m));
  const ducks = s.ducks.map((b, i) => (i === lv - 1 ? Math.max(b, r.ducks) : b));
  const board = { ...s.board, ...count(stars, ducks) };
  return {
    save: { ...s, stars, ducks, board }, mark, newStars: bits(was | mark) - bits(was),
    hats: HATS.flatMap((h, i) => (h.stars > s.board.stars && h.stars <= board.stars ? [i] : [])),
  };
}
export const afterWild = (s: TootSave, metres: number): TootSave => ({ ...s, board: { ...s.board, wild: Math.max(s.board.wild, metres) } });

/** Two saves of the same pupil (another device saved first): the best of both, so nothing won is lost. */
export function mergeSaves(mine: TootSave, kept: TootSave): TootSave {
  const stars = mine.stars.map((m, i) => m | kept.stars[i]);
  const ducks = mine.ducks.map((m, i) => Math.max(m, kept.ducks[i]));
  return {
    ...mine, stars, ducks, open: Math.max(mine.open, kept.open), openDay: mine.openDay > kept.openDay ? mine.openDay : kept.openDay, guided: mine.guided || kept.guided,
    board: { ...count(stars, ducks), wild: Math.max(mine.board.wild, kept.board.wild) },
  };
}
