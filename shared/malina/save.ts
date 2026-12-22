/**
 * A pupil's own save in Malina (docs/MALINA-PLAN.md): battles open and won, stars, golden berries, the tool in hand and the
 * best scores the boards read (`board`). It decides nothing that counts for points, achievements or quests.
 */
import { GOLDS, NIGHT_WAVES, TOOLS } from './config';
import { LEVELS } from './levels';

/** Battles open on the first day, and how many more open each day once those are won. */
export const OPEN_AT_START = 3;
export const NEW_LEVELS_A_DAY = 2;

export interface MalinaSave {
  /** For each battle: 1 won, 2 the bush well, 4 all its golden berries, added up. */
  stars: number[];
  /** The most golden berries in one go at each battle. */
  gold: number[];
  /** Times lost in a row at each battle: the nibblers get a little weaker. */
  lost: number[];
  open: number;
  /** The day (NZ) the newest battles opened. */
  openDay: string;
  tool: number;
  /** Has been through the guide. */
  guided: boolean;
  /** What the leaderboard reads. Keep these names. */
  board: { won: number; stars: number; gold: number; night: number };
}

const bits = (n: number) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
const count = (stars: readonly number[], gold: readonly number[]) => ({
  won: stars.filter((m) => m & 1).length, stars: stars.reduce((n, m) => n + bits(m), 0), gold: gold.reduce((n, b) => n + b, 0),
});
export const starsOf = (mark: number): [boolean, boolean, boolean] => [!!(mark & 1), !!(mark & 2), !!(mark & 4)];
const zeros = () => Array.from({ length: LEVELS }, () => 0);

export const newSave = (): MalinaSave => ({
  stars: zeros(), gold: zeros(), lost: zeros(), open: OPEN_AT_START, openDay: '', tool: 0, guided: false, board: { won: 0, stars: 0, gold: 0, night: 0 },
});

const whole = (v: unknown, lo: number, hi: number, or: number) => (Number.isInteger(v) ? Math.max(lo, Math.min(hi, v as number)) : or);

/** A save from the server made safe: anything missing or odd falls back to a new one's. */
export function readSave(raw: unknown): MalinaSave {
  const s = newSave();
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof MalinaSave, unknown>>;
  const list = (v: unknown, hi: number) => zeros().map((_, i) => whole(Array.isArray(v) ? v[i] : 0, 0, hi, 0));
  s.stars = list(r.stars, 7);
  s.gold = list(r.gold, GOLDS);
  s.lost = list(r.lost, 3);
  s.open = whole(r.open, OPEN_AT_START, LEVELS, OPEN_AT_START);
  if (typeof r.openDay === 'string') s.openDay = r.openDay.slice(0, 10);
  s.guided = r.guided === true;
  s.board = { ...count(s.stars, s.gold), night: whole((r.board as { night?: unknown } | undefined)?.night, 0, NIGHT_WAVES, 0) };
  const tool = whole(r.tool, 0, TOOLS.length - 1, 0);
  s.tool = TOOLS[tool].stars <= s.board.stars ? tool : 0;
  return s;
}

/** Opens the day's new battles once the open ones are won. */
export function openLevels(s: MalinaSave, day: { today: string; unlimited: boolean; double: boolean }): MalinaSave {
  const next = s.stars.findIndex((m) => !(m & 1));
  const done = next === -1 ? LEVELS : next;
  if (day.unlimited) return { ...s, open: Math.max(s.open, Math.min(LEVELS, done + 1)) };
  if (done < s.open || s.openDay === day.today) return s.openDay ? s : { ...s, openDay: day.today };
  return { ...s, open: Math.min(LEVELS, s.open + NEW_LEVELS_A_DAY * (day.double ? 2 : 1)), openDay: day.today };
}

/** Battle 1 to 30: open, or won before (with a friend who was further on). */
export const canPlay = (s: MalinaSave, lv: number) => !!s.stars[lv - 1] || (lv <= s.open && (lv === 1 || !!(s.stars[lv - 2] & 1)));
/** The next battle not won yet that is open, or 0. */
export const nextLevel = (s: MalinaSave) => {
  const i = s.stars.findIndex((m, n) => !(m & 1) && canPlay(s, n + 1));
  return i + 1;
};

export interface After { save: MalinaSave; newStars: number; tools: number[] }
/** After a battle: `mark` is its stars (0: lost). */
export function afterLevel(s: MalinaSave, lv: number, r: { mark: number; gold: number }): After {
  const was = s.stars[lv - 1];
  const at = (list: number[], v: (old: number) => number) => list.map((m, i) => (i === lv - 1 ? v(m) : m));
  if (!(r.mark & 1)) return { save: { ...s, lost: at(s.lost, (n) => Math.min(3, n + 1)) }, newStars: 0, tools: [] };
  const stars = at(s.stars, (m) => m | r.mark);
  const gold = at(s.gold, (b) => Math.max(b, Math.min(GOLDS, r.gold)));
  const board = { ...s.board, ...count(stars, gold) };
  return {
    save: { ...s, stars, gold, lost: at(s.lost, () => 0), board }, newStars: bits(was | r.mark) - bits(was),
    tools: TOOLS.flatMap((t, i) => (t.stars > s.board.stars && t.stars <= board.stars ? [i] : [])),
  };
}
export const afterNight = (s: MalinaSave, waves: number): MalinaSave => ({ ...s, board: { ...s.board, night: Math.max(s.board.night, waves) } });

/** Two saves of the same pupil (another device saved first): the best of both, so nothing won is lost. */
export function mergeSaves(mine: MalinaSave, kept: MalinaSave): MalinaSave {
  const stars = mine.stars.map((m, i) => m | kept.stars[i]);
  const gold = mine.gold.map((m, i) => Math.max(m, kept.gold[i]));
  return {
    ...mine, stars, gold, open: Math.max(mine.open, kept.open), openDay: mine.openDay > kept.openDay ? mine.openDay : kept.openDay, guided: mine.guided || kept.guided,
    board: { ...count(stars, gold), night: Math.max(mine.board.night, kept.board.night) },
  };
}
