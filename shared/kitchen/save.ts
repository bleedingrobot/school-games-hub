/**
 * A pupil's own save in Kitchen Sync (docs/KITCHEN-PLAN.md): kitchens open, stars, hats and tools, and the best scores the boards
 * read (`board`). It decides nothing that counts for points, achievements or quests.
 */
import { LEVELS } from './levels';
import { HATS_N, TOOLS_N } from './state';

/** Kitchens open on the first day, and how many more open each day once those have a star. */
export const OPEN_AT_START = 3;
export const NEW_LEVELS_A_DAY = 2;

export interface Prize { name: string; stars: number; about: string }
/** Hats by number (0 is none): the stars each one takes. Drawn by src/games/kitchen/draw/chef.ts in the same order. */
export const HATS: readonly Prize[] = [
  { name: 'No hat', stars: 0 }, { name: 'Party hat', stars: 2 }, { name: 'Tall chef hat', stars: 8 }, { name: 'Bobble hat', stars: 16 }, { name: 'Sun hat', stars: 25 },
  { name: 'Pineapple', stars: 35 }, { name: 'Sushi', stars: 46 }, { name: 'Cupcake', stars: 58 }, { name: 'Crown', stars: 72 }, { name: 'Golden whisk', stars: 86 },
].slice(0, HATS_N).map((h) => ({ ...h, about: '' }));
/** Kitchen tools by number (state.ts TOOL): a chef brings one to each kitchen. */
export const TOOLS: readonly Prize[] = [
  { name: 'Nothing', stars: 0, about: 'Just you and your wits.' },
  { name: 'Quick shoes', stars: 5, about: 'You walk faster.' },
  { name: 'Sharp knife', stars: 12, about: 'You chop faster.' },
  { name: 'Extra plates', stars: 20, about: 'Two more plates on the stack.' },
  { name: 'Zest jar', stars: 30, about: 'Start with two zest.' },
  { name: 'Egg timer', stars: 42, about: 'Food takes longer to burn.' },
  { name: 'Kind clock', stars: 54, about: 'Orders wait longer.' },
].slice(0, TOOLS_N);

export interface KitchenSave {
  /** Stars won in each kitchen, 0 to 3. */
  stars: number[];
  /** Most points in each kitchen. */
  best: number[];
  /** Kitchens open so far, and the day (NZ) the newest opened. */
  open: number;
  openDay: string;
  hat: number;
  tool: number;
  /** Has been through the guide. */
  guided: boolean;
  /** What the leaderboard reads. Keep these names. `meals` is every meal ever served. */
  board: { levels: number; stars: number; rush: number; meals: number };
}

const count = (stars: readonly number[]) => ({ levels: stars.filter((n) => n > 0).length, stars: stars.reduce((a, b) => a + b, 0) });
export const newSave = (): KitchenSave => ({
  stars: LEVELS.map(() => 0), best: LEVELS.map(() => 0), open: OPEN_AT_START, openDay: '', hat: 0, tool: 0, guided: false, board: { levels: 0, stars: 0, rush: 0, meals: 0 },
});

const whole = (v: unknown, lo: number, hi: number, or: number) => (Number.isInteger(v) ? Math.max(lo, Math.min(hi, v as number)) : or);
/** A save from the server made safe: anything missing or odd falls back to a new one's. */
export function readSave(raw: unknown): KitchenSave {
  const s = newSave();
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof KitchenSave, unknown>>;
  const list = (v: unknown, hi: number) => LEVELS.map((_, i) => whole(Array.isArray(v) ? v[i] : 0, 0, hi, 0));
  s.stars = list(r.stars, 3);
  s.best = list(r.best, 100_000);
  s.open = whole(r.open, OPEN_AT_START, LEVELS.length, OPEN_AT_START);
  if (typeof r.openDay === 'string') s.openDay = r.openDay.slice(0, 10);
  s.guided = r.guided === true;
  const b = (r.board ?? {}) as { rush?: unknown; meals?: unknown };
  s.board = { ...count(s.stars), rush: whole(b.rush, 0, 1000, 0), meals: whole(b.meals, 0, 1_000_000, 0) };
  const won = (list2: readonly Prize[], v: unknown) => {
    const n = whole(v, 0, list2.length - 1, 0);
    return list2[n].stars <= s.board.stars ? n : 0;
  };
  s.hat = won(HATS, r.hat);
  s.tool = won(TOOLS, r.tool);
  return s;
}

/** Opens the day's new kitchens once every open one has a star. */
export function openLevels(s: KitchenSave, day: { today: string; unlimited: boolean; double: boolean }): KitchenSave {
  const next = s.stars.findIndex((n) => !n);
  const done = next === -1 ? LEVELS.length : next;
  if (day.unlimited) return { ...s, open: Math.max(s.open, Math.min(LEVELS.length, done + 1)) };
  if (done < s.open || s.openDay === day.today) return s.openDay ? s : { ...s, openDay: day.today };
  return { ...s, open: Math.min(LEVELS.length, s.open + NEW_LEVELS_A_DAY * (day.double ? 2 : 1)), openDay: day.today };
}
/** Kitchen 1 to 30: open, or won before (with a friend who was further on). */
export const canPlay = (s: KitchenSave, lv: number) => !!s.stars[lv - 1] || (lv <= s.open && (lv === 1 || !!s.stars[lv - 2]));
/** The next kitchen with no star yet that can be played, or 0. */
export const nextLevel = (s: KitchenSave) => s.stars.findIndex((n, i) => !n && canPlay(s, i + 1)) + 1;

export interface Won { save: KitchenSave; newStars: number; best: boolean; hats: number[]; tools: number[] }
/** After a go: what it was worth. */
export function afterGo(s: KitchenSave, lv: number, r: { stars: number; points: number; meals: number }): Won {
  const i = lv - 1;
  const stars = s.stars.map((n, k) => (k === i ? Math.max(n, r.stars) : n));
  const best = s.best.map((n, k) => (k === i ? Math.max(n, r.points) : n));
  const board = { ...s.board, ...count(stars), meals: s.board.meals + r.meals };
  const won = (list: readonly Prize[]) => list.flatMap((p, k) => (p.stars > s.board.stars && p.stars <= board.stars ? [k] : []));
  return { save: { ...s, stars, best, board }, newStars: board.stars - s.board.stars, best: r.points > s.best[i] && s.best[i] > 0, hats: won(HATS), tools: won(TOOLS) };
}
export const afterRush = (s: KitchenSave, meals: number): KitchenSave => ({ ...s, board: { ...s.board, rush: Math.max(s.board.rush, meals), meals: s.board.meals + meals } });

/** Two saves of the same pupil (another device saved first): the best of both, so nothing won is lost. */
export function mergeSaves(mine: KitchenSave, kept: KitchenSave): KitchenSave {
  const most = (a: number[], b: number[]) => a.map((n, i) => Math.max(n, b[i]));
  const stars = most(mine.stars, kept.stars);
  return {
    ...mine, stars, best: most(mine.best, kept.best), open: Math.max(mine.open, kept.open), openDay: mine.openDay > kept.openDay ? mine.openDay : kept.openDay,
    guided: mine.guided || kept.guided, board: { ...count(stars), rush: Math.max(mine.board.rush, kept.board.rush), meals: Math.max(mine.board.meals, kept.board.meals) },
  };
}
