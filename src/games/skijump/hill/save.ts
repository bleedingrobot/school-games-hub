/**
 * What a pupil has done, in one JSON text the hub keeps for them. The hub's leaderboard reads `longest`, `endless` and
 * `perfect` (public.game_measures), so keep their names. The rules of what is open live here too, with no page, so
 * shared/skijump/skijump.test.ts can check a whole tour lasts as long as the plan says.
 */
import { keep, kept } from './hub';
import { HILLS } from './tour';

/** The first few hills are free; after that the hub says how many new ones a day (NEW_HILLS_A_DAY). */
export const FREE_HILLS = 3;

export type Stars = [line: number, goal: number, gold: number];
export interface Save {
  stars: Record<string, Stars>;
  skis: string[];
  ski: string;
  /** Goes in a row on each hill that missed the line: the wind helps a little more each time. */
  misses: Record<string, number>;
  /** Longest jump on each hill (metres, on your feet), and that jump's path for the ghost (ghost.ts). */
  best: Record<string, number>;
  ghosts: Record<string, string>;
  longest: number;
  endless: number;
  perfect: number;
  jumps: number;
  day: string;
  used: number;
  music: boolean;
}

export const fresh = (): Save => ({
  stars: {}, skis: ['red'], ski: 'red', misses: {}, best: {}, ghosts: {}, longest: 0, endless: 0, perfect: 0, jumps: 0, day: '', used: 0, music: true,
});

export function readSave(text: string | null): Save {
  const s = fresh();
  try {
    const o = JSON.parse(text ?? '') as Record<string, unknown> | null;
    if (o && typeof o === 'object') {
      const into = s as unknown as Record<string, unknown>;
      for (const k of Object.keys(s)) if (o[k] !== null && typeof o[k] === typeof into[k] && Array.isArray(o[k]) === Array.isArray(into[k])) into[k] = o[k];
    }
  } catch { /* A new jumper. */ }
  return s;
}

export const save = readSave(kept('save'));
export const keepSave = (): void => keep('save', JSON.stringify(save));

export const starsOn = (s: Save, i: number): Stars => s.stars[i] ?? [0, 0, 0];
export const cleared = (s: Save, i: number): boolean => starsOn(s, i)[0] === 1;
export const allStars = (s: Save): number => Object.values(s.stars).reduce((n, x) => n + x[0] + x[1] + x[2], 0);
export const usedToday = (s: Save, today: string): number => (s.day === today ? s.used : 0);

export type HillState = 'open' | 'locked' | 'tomorrow';
/** 'open', 'locked' (clear the one before) or 'tomorrow' (today's new hills are used up). `allowed` null: no limit. */
export function hillState(s: Save, i: number, today: string, allowed: number | null): HillState {
  if (cleared(s, i)) return 'open';
  if (i > 0 && !cleared(s, i - 1)) return 'locked';
  if (i >= FREE_HILLS && allowed !== null && usedToday(s, today) >= allowed) return 'tomorrow';
  return 'open';
}

/** The end of a go: the first star, the second if its goal was met (you still have to clear the hill), and today's count of new hills. */
export function endGo(s: Save, i: number, passed: boolean, goal: boolean, today: string): boolean {
  if (!passed) {
    if (!cleared(s, i)) s.misses[i] = (s.misses[i] ?? 0) + 1;
    if (goal && cleared(s, i)) s.stars[i] = [1, 1, starsOn(s, i)[2]];
    return false;
  }
  const first = !cleared(s, i);
  const [, had, gold] = starsOn(s, i);
  s.stars[i] = [1, goal || had ? 1 : 0, gold];
  delete s.misses[i];
  if (first && i >= FREE_HILLS) {
    s.used = usedToday(s, today) + 1;
    s.day = today;
  }
  return first;
}
export const nextHill = (s: Save) => HILLS.find((h) => !cleared(s, h.i)) ?? null;
