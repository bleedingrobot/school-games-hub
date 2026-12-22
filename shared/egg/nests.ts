/**
 * A pupil's own save in Egg Attack (docs/EGG-PLAN.md): the nests open and saved, their stars, the T-rexes in the family, the hat,
 * and the best scores the boards read (`board`). It decides nothing that counts for points, achievements or quests.
 */
import { HAPPY_STAR, HATS, NESTS, NEW_NESTS_A_DAY, OPEN_AT_START, REXES, SOFTEST, STARTERS, WATCH, type RexId } from './config';

export interface EggSave {
  /** For each nest: 1 saved, 2 the baby stayed happy, 4 its bonus, added up. */
  stars: number[];
  /** Tries lost at each nest since it was last saved: each one makes the next a little softer. */
  lost: number[];
  /** Nests open so far, and the day (NZ) the newest opened. */
  open: number;
  openDay: string;
  rex: RexId;
  hat: string;
  /** Has been through the guide. */
  guided: boolean;
  /** What the leaderboard reads (fast: First Egg's best time in seconds, 0 for none yet). Keep these names. */
  board: { nests: number; stars: number; watch: number; fast: number };
}
export interface NestResult { won: boolean; low: number; fed: number; shooed: number; downs: number; secs: number }
export interface NestWon { save: EggSave; mark: number; newStars: number; hats: string[]; rex: RexId | null }

const bits = (n: number) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
export const starsOf = (mark: number): [boolean, boolean, boolean] => [!!(mark & 1), !!(mark & 2), !!(mark & 4)];
const count = (stars: readonly number[]) => ({ nests: stars.filter((m) => m & 1).length, stars: stars.reduce((n, m) => n + bits(m), 0) });
export const MOST_WAVES = 200;

/** The T-rexes in the family: two to start with, and one more for each land whose last nest is saved. */
export const familyOf = (s: EggSave): RexId[] => REXES.filter((_, i) => i < STARTERS || !!(s.stars[(i - STARTERS) * 3 + 2] & 1)).map((r) => r.id);
/** The nest that a T-rex not in the family yet grows up in. */
export const homeOf = (id: RexId) => (REXES.findIndex((r) => r.id === id) - STARTERS) * 3 + 2;

export const newSave = (): EggSave => ({
  stars: NESTS.map(() => 0), lost: NESTS.map(() => 0), open: OPEN_AT_START, openDay: '', rex: 'rex', hat: 'none', guided: false, board: { nests: 0, stars: 0, watch: 0, fast: 0 },
});
const whole = (v: unknown, lo: number, hi: number, or: number) => (Number.isInteger(v) ? Math.max(lo, Math.min(hi, v as number)) : or);

/** A save from the server made safe: anything missing or odd falls back to a new one's. */
export function readSave(raw: unknown): EggSave {
  const s = newSave();
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof EggSave, unknown>>;
  const list = (v: unknown, hi: number) => NESTS.map((_, i) => whole(Array.isArray(v) ? v[i] : 0, 0, hi, 0));
  s.stars = list(r.stars, 7);
  s.lost = list(r.lost, SOFTEST);
  s.open = whole(r.open, OPEN_AT_START, NESTS.length, OPEN_AT_START);
  if (typeof r.openDay === 'string') s.openDay = r.openDay.slice(0, 10);
  s.guided = r.guided === true;
  const b = (r.board && typeof r.board === 'object' ? r.board : {}) as { watch?: unknown; fast?: unknown };
  s.board = { ...count(s.stars), watch: whole(b.watch, 0, MOST_WAVES, 0), fast: whole(b.fast, 0, 3600, 0) };
  if (familyOf(s).includes(r.rex as RexId)) s.rex = r.rex as RexId;
  if (HATS.some((h) => h.id === r.hat && h.stars <= s.board.stars)) s.hat = r.hat as string;
  return s;
}

/** Opens the day's new nest once the open ones are saved. */
export function openNests(s: EggSave, day: { today: string; unlimited: boolean; double: boolean }): EggSave {
  const next = s.stars.findIndex((m) => !(m & 1));
  const done = next === -1 ? NESTS.length : next;
  if (day.unlimited) return { ...s, open: Math.max(s.open, Math.min(NESTS.length, done + 1)) };
  if (done < s.open || s.openDay === day.today) return s.openDay ? s : { ...s, openDay: day.today };
  return { ...s, open: Math.min(NESTS.length, s.open + NEW_NESTS_A_DAY * (day.double ? 2 : 1)), openDay: day.today };
}
/** Open, or saved before (with a friend who was further on). -1 is the Egg Watch. */
export const canPlay = (s: EggSave, nest: number) => (nest < 0 ? s.board.nests >= WATCH.opensAfter : !!s.stars[nest] || (nest < s.open && (nest === 0 || !!(s.stars[nest - 1] & 1))));
/** The next nest not saved yet that can be played, or -1. */
export const nextNest = (s: EggSave) => s.stars.findIndex((m, i) => !(m & 1) && canPlay(s, i));
export const softOf = (s: EggSave, nest: number) => (nest < 0 ? 0 : s.lost[nest]);

/** After a go at a nest: what it was worth. */
export function afterNest(s: EggSave, nest: number, r: NestResult): NestWon {
  // A nest the computer mate saved while the pupil only watched: no stars, and nothing softer next time.
  if (r.won && r.fed === 0 && r.shooed === 0) return { save: s, mark: 0, newStars: 0, hats: [], rex: null };
  if (!r.won) return { save: { ...s, lost: s.lost.map((n, i) => (i === nest ? Math.min(SOFTEST, n + 1) : n)) }, mark: 0, newStars: 0, hats: [], rex: null };
  const n = NESTS[nest];
  const bonus = { quick: r.secs <= n.goal, fetch: r.fed >= n.goal, steady: r.downs === 0, shoo: r.shooed >= n.goal }[n.bonus];
  const mark = 1 | (r.low >= HAPPY_STAR ? 2 : 0) | (bonus ? 4 : 0);
  const was = s.stars[nest];
  const stars = s.stars.map((m, i) => (i === nest ? m | mark : m));
  const fast = nest === 0 && r.secs > 0 ? (s.board.fast ? Math.min(s.board.fast, r.secs) : r.secs) : s.board.fast;
  const save: EggSave = { ...s, stars, lost: s.lost.map((l, i) => (i === nest ? 0 : l)), board: { ...s.board, ...count(stars), fast } };
  const had = familyOf(s);
  return {
    save, mark, newStars: bits(was | mark) - bits(was), hats: HATS.filter((h) => h.stars > s.board.stars && h.stars <= save.board.stars).map((h) => h.id),
    rex: familyOf(save).find((id) => !had.includes(id)) ?? null,
  };
}
export const afterWatch = (s: EggSave, waves: number): EggSave => ({ ...s, board: { ...s.board, watch: Math.min(MOST_WAVES, Math.max(s.board.watch, waves)) } });

/** Two saves of the same pupil (another device saved first): the best of both, so nothing won is lost. */
export function mergeSaves(mine: EggSave, kept: EggSave): EggSave {
  const stars = mine.stars.map((m, i) => m | kept.stars[i]);
  const fast = mine.board.fast && kept.board.fast ? Math.min(mine.board.fast, kept.board.fast) : mine.board.fast || kept.board.fast;
  return {
    ...mine, stars, open: Math.max(mine.open, kept.open), openDay: mine.openDay > kept.openDay ? mine.openDay : kept.openDay, guided: mine.guided || kept.guided,
    board: { ...count(stars), watch: Math.max(mine.board.watch, kept.board.watch), fast },
  };
}
