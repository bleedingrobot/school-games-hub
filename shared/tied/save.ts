/**
 * A pupil's own save in Tied Together (docs/TIED-PLAN.md): levels open and finished, stars, golden beads, the rope chosen and the
 * best scores the boards read (`board`). It decides nothing that counts for points, achievements or quests.
 */
import { ROPES_N } from './duo';
import { BEADS, LEVELS, RUSH_ROOMS } from './levels';

/** Levels open on the first day, and how many more open each day once those are finished. */
export const OPEN_AT_START = 3;
export const NEW_LEVELS_A_DAY = 2;

/** Ropes by number: the stars each takes, its main colour and the stripes over it (a thin line down the middle for some). */
export const ROPES: readonly { name: string; stars: number; a: string; b: readonly string[]; dash: number; thin?: boolean }[] = [
  { name: 'Yellow rope', stars: 0, a: '#ffc93c', b: ['#e79a12'], dash: 5 },
  { name: 'Candy cane', stars: 3, a: '#ffffff', b: ['#e8342f'], dash: 6 },
  { name: 'Mint twist', stars: 8, a: '#d9fff0', b: ['#22a878'], dash: 5 },
  { name: 'Bumblebee', stars: 14, a: '#ffd21f', b: ['#2a2118'], dash: 7 },
  { name: 'Blueberry', stars: 20, a: '#5b6cf0', b: ['#c8d0ff'], dash: 4 },
  { name: 'Watermelon', stars: 28, a: '#ff5d7a', b: ['#2fa84f', '#eaffdf'], dash: 6 },
  { name: 'Daisy chain', stars: 36, a: '#3f9b46', b: ['#ffffff', '#ffd23f'], dash: 5 },
  { name: 'Tiger tail', stars: 46, a: '#ff8a1f', b: ['#241408'], dash: 4 },
  { name: 'Fairy lights', stars: 56, a: '#1f3b2c', b: ['#ff5d5d', '#ffe14a', '#58c7ff'], dash: 4 },
  { name: 'Rainbow', stars: 66, a: '#e8342f', b: ['#ff9d1f', '#ffe14a', '#3fbf57', '#2f8fe8', '#8a4fd8'], dash: 5 },
  { name: 'Galaxy', stars: 76, a: '#2a1b5e', b: ['#b58cff', '#ffffff'], dash: 3, thin: true },
  { name: 'Golden rope', stars: 86, a: '#f5b400', b: ['#fff3b8'], dash: 3, thin: true },
].slice(0, ROPES_N);

export interface TiedSave {
  /** For each level: 1 finished, 2 all its golden beads, 4 inside the time, added up. */
  stars: number[];
  /** The most golden beads got in one go at each level. */
  beads: number[];
  /** Levels open so far, and the day (NZ) the newest opened. */
  open: number;
  openDay: string;
  rope: number;
  /** Has been through the guide. */
  guided: boolean;
  /** What the leaderboard reads. Keep these names. `first`: tenths of a second for level 1, 0 for none yet. */
  board: { stars: number; beads: number; rush: number; first: number; levels: number };
}

const bits = (n: number) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
const count = (stars: readonly number[], beads: readonly number[]) => ({
  levels: stars.filter((m) => m & 1).length, stars: stars.reduce((n, m) => n + bits(m), 0), beads: beads.reduce((n, b) => n + b, 0),
});
export const starsOf = (mark: number): [boolean, boolean, boolean] => [!!(mark & 1), !!(mark & 2), !!(mark & 4)];

export const newSave = (): TiedSave => ({
  stars: LEVELS.map(() => 0), beads: LEVELS.map(() => 0), open: OPEN_AT_START, openDay: '', rope: 0, guided: false, board: { levels: 0, stars: 0, beads: 0, rush: 0, first: 0 },
});

const whole = (v: unknown, lo: number, hi: number, or: number) => (Number.isInteger(v) ? Math.max(lo, Math.min(hi, v as number)) : or);
/** Quicker than anyone could be isn't kept. */
const FIRST = [80, 9000] as const;

/** A save from the server made safe: anything missing or odd falls back to a new one's. */
export function readSave(raw: unknown): TiedSave {
  const s = newSave();
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof TiedSave, unknown>>;
  const list = (v: unknown, hi: number) => LEVELS.map((_, i) => whole(Array.isArray(v) ? v[i] : 0, 0, hi, 0));
  s.stars = list(r.stars, 7);
  s.beads = list(r.beads, BEADS);
  s.open = whole(r.open, OPEN_AT_START, LEVELS.length, OPEN_AT_START);
  if (typeof r.openDay === 'string') s.openDay = r.openDay.slice(0, 10);
  s.guided = r.guided === true;
  const board = (r.board ?? {}) as { rush?: unknown; first?: unknown };
  const first = whole(board.first, 0, FIRST[1], 0);
  s.board = { ...count(s.stars, s.beads), rush: whole(board.rush, 0, RUSH_ROOMS, 0), first: first < FIRST[0] ? 0 : first };
  const rope = whole(r.rope, 0, ROPES.length - 1, 0);
  s.rope = ROPES[rope].stars <= s.board.stars ? rope : 0;
  return s;
}

/** Opens the day's new levels once the open ones are finished. */
export function openLevels(s: TiedSave, day: { today: string; unlimited: boolean; double: boolean }): TiedSave {
  const next = s.stars.findIndex((m) => !(m & 1));
  const done = next === -1 ? LEVELS.length : next;
  if (day.unlimited) return { ...s, open: Math.max(s.open, Math.min(LEVELS.length, done + 1)) };
  if (done < s.open || s.openDay === day.today) return s.openDay ? s : { ...s, openDay: day.today };
  return { ...s, open: Math.min(LEVELS.length, s.open + NEW_LEVELS_A_DAY * (day.double ? 2 : 1)), openDay: day.today };
}

/** Level 1 to 30: open, or finished before (with a friend who was further on). */
export const canPlay = (s: TiedSave, lv: number) => !!s.stars[lv - 1] || (lv <= s.open && (lv === 1 || !!(s.stars[lv - 2] & 1)));
/** The next level not finished yet that can be played, or 0. */
export const nextLevel = (s: TiedSave) => s.stars.findIndex((m, i) => !(m & 1) && canPlay(s, i + 1)) + 1;

const quicker = (a: number, b: number) => (a && b ? Math.min(a, b) : a || b);

/** After a level is finished: what it was worth. `tenths`: how long it took. */
export function afterLevel(s: TiedSave, lv: number, r: { beads: number; stars: number; tenths: number }): { save: TiedSave; mark: number; newStars: number; ropes: number[] } {
  const all = r.beads >= BEADS;
  const mark = 1 | (all ? 2 : 0) | (r.stars > (all ? 2 : 1) ? 4 : 0);
  const was = s.stars[lv - 1];
  const stars = s.stars.map((m, i) => (i === lv - 1 ? m | mark : m));
  const beads = s.beads.map((b, i) => (i === lv - 1 ? Math.max(b, r.beads) : b));
  const first = lv === 1 && r.tenths >= FIRST[0] && r.tenths <= FIRST[1] ? quicker(s.board.first, r.tenths) : s.board.first;
  const board = { ...s.board, ...count(stars, beads), first };
  return {
    save: { ...s, stars, beads, board }, mark, newStars: bits(was | mark) - bits(was),
    ropes: ROPES.flatMap((h, i) => (h.stars > s.board.stars && h.stars <= board.stars ? [i] : [])),
  };
}
export const afterRush = (s: TiedSave, rooms: number): TiedSave => ({ ...s, board: { ...s.board, rush: Math.max(s.board.rush, rooms) } });

/** Two saves of the same pupil (another device saved first): the best of both, so nothing won is lost. */
export function mergeSaves(mine: TiedSave, kept: TiedSave): TiedSave {
  const stars = mine.stars.map((m, i) => m | kept.stars[i]);
  const beads = mine.beads.map((m, i) => Math.max(m, kept.beads[i]));
  return {
    ...mine, stars, beads, open: Math.max(mine.open, kept.open), openDay: mine.openDay > kept.openDay ? mine.openDay : kept.openDay, guided: mine.guided || kept.guided,
    board: { ...count(stars, beads), rush: Math.max(mine.board.rush, kept.board.rush), first: quicker(mine.board.first, kept.board.first) },
  };
}
