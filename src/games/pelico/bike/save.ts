/**
 * What a pupil has done, in one JSON text the hub keeps for them. The hub's leaderboard reads `rush`, `flips`, `fish` and
 * `best` (public.game_measures), so keep their names. The rules of what is open live here too, with no page, so
 * shared/pelico/pelico.test.ts can check a whole tour lasts as long as the plan says.
 */
import { keep, kept } from './hub';
import { STAGES } from './stages';

/** The first few stages are free; after that the hub says how many new ones a day (NEW_STAGES_A_DAY). */
export const FREE_STAGES = 4;
/** Ghosts are the biggest part of a save (MAX_STASH_BYTES), so only the newest few stages keep one: this many letters in all. */
const GHOST_ROOM = 24_000;

export type Stars = [nest: number, goal: number, gold: number];
export interface Save {
  stars: Record<string, Stars>;
  rides: string[];
  ride: string;
  /** Goes in a row on each stage that ran out of helmets: you start with an extra one each time, up to two. */
  misses: Record<string, number>;
  /** Quickest ride on each stage (seconds). */
  best: Record<string, number>;
  ghosts: Record<string, string>;
  ghostOrder: string[];
  /** Furthest Fish Rush (metres), and flips and fish altogether. */
  rush: number;
  flips: number;
  fish: number;
  goes: number;
  day: string;
  used: number;
  music: boolean;
}

export const fresh = (): Save => ({
  stars: {}, rides: ['sunny'], ride: 'sunny', misses: {}, best: {}, ghosts: {}, ghostOrder: [], rush: 0, flips: 0, fish: 0, goes: 0, day: '', used: 0, music: true,
});

export function readSave(text: string | null): Save {
  const s = fresh();
  try {
    const o = JSON.parse(text ?? '') as Record<string, unknown> | null;
    if (o && typeof o === 'object') {
      const into = s as unknown as Record<string, unknown>;
      for (const k of Object.keys(s)) if (o[k] !== null && typeof o[k] === typeof into[k] && Array.isArray(o[k]) === Array.isArray(into[k])) into[k] = o[k];
    }
  } catch { /* A new rider. */ }
  return s;
}

export const save = readSave(kept('save'));
export const keepSave = (): void => keep('save', JSON.stringify(save));

export const starsOn = (s: Save, i: number): Stars => s.stars[i] ?? [0, 0, 0];
export const cleared = (s: Save, i: number): boolean => starsOn(s, i)[0] === 1;
export const allStars = (s: Save): number => Object.values(s.stars).reduce((n, x) => n + x[0] + x[1] + x[2], 0);
export const usedToday = (s: Save, today: string): number => (s.day === today ? s.used : 0);

export type StageState = 'open' | 'locked' | 'tomorrow';
/** 'open', 'locked' (finish the one before) or 'tomorrow' (today's new stages are used up). `allowed` null: no limit. */
export function stageState(s: Save, i: number, today: string, allowed: number | null): StageState {
  if (cleared(s, i)) return 'open';
  if (i > 0 && !cleared(s, i - 1)) return 'locked';
  if (i >= FREE_STAGES && allowed !== null && usedToday(s, today) >= allowed) return 'tomorrow';
  return 'open';
}

/** The end of a go: the first star, the second if its goal was met, the best time and today's count of new stages. */
export function endGo(s: Save, i: number, won: boolean, goal: boolean, seconds: number, ghost: string, today: string): { first: boolean; record: boolean } {
  if (!won) {
    if (!cleared(s, i)) s.misses[i] = (s.misses[i] ?? 0) + 1;
    return { first: false, record: false };
  }
  const first = !cleared(s, i), [, had, gold] = starsOn(s, i), was = s.best[i];
  s.stars[i] = [1, goal || had ? 1 : 0, gold];
  delete s.misses[i];
  if (was === undefined || seconds < was) {
    s.best[i] = Math.round(seconds * 100) / 100;
    if (ghost) {
      s.ghosts[i] = ghost;
      s.ghostOrder = [...s.ghostOrder.filter((k) => k !== String(i)), String(i)];
      while (Object.values(s.ghosts).reduce((n, g) => n + g.length, 0) > GHOST_ROOM) delete s.ghosts[s.ghostOrder.shift()!];
    }
  }
  if (first && i >= FREE_STAGES) {
    s.used = usedToday(s, today) + 1;
    s.day = today;
  }
  return { first, record: was !== undefined && seconds < was };
}
export const nextStage = (s: Save) => STAGES.find((h) => !cleared(s, h.i)) ?? null;
