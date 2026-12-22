/**
 * What a pupil has done, in one JSON text the hub keeps for them: stars on each shift, karts won, toppers bought, tips, the blocks
 * in My City, losses (they make a shift a little easier), bests, and today's count of new shifts. The hub's leaderboard
 * reads bestRush, longJump, delivered and firstDash (public.game_measures), so keep their names. The rules of what is open
 * live here too, with no page, so shared/pizza/pizza.test.ts can check them.
 */
import { SHIFTS } from './shifts.js';
import { keep, kept } from './hub.js';

/** The first few shifts are free; after that the hub says how many new ones a day (NEW_SHIFTS_A_DAY). */
export const FREE_SHIFTS = 3;

export const fresh = () => ({ stars: {}, karts: ['red'], kart: 'red', tops: ['none'], top: 'none', coins: 0, blocks: null, losses: {}, bestRush: 0, longJump: 0, delivered: 0, firstDash: 0, day: '', used: 0, music: true });

export function readSave(text) {
  const s = fresh();
  try {
    const o = JSON.parse(text ?? '');
    if (o && typeof o === 'object') for (const k of Object.keys(s)) if (k in o && (s[k] === null || (typeof o[k] === typeof s[k] && o[k] !== null))) s[k] = o[k];
  } catch { /* A new driver. */ }
  if (!Array.isArray(s.karts)) s.karts = ['red'];
  if (!Array.isArray(s.tops)) s.tops = ['none'];
  if (typeof s.blocks !== 'string') s.blocks = null;
  return s;
}

export const save = readSave(typeof localStorage === 'undefined' ? null : kept('save'));
export const keepSave = () => keep('save', JSON.stringify(save));

export const starsOn = (s, i) => s.stars[i] ?? [0, 0, 0];
export const beaten = (s, i) => starsOn(s, i)[0] === 1;
export const allStars = (s) => Object.values(s.stars).reduce((n, x) => n + x.reduce((a, b) => a + b, 0), 0);
export const usedToday = (s, today) => (s.day === today ? s.used : 0);

/** 'open', 'locked' (finish the one before) or 'tomorrow' (today's new shifts are used up). `allowed` null: no limit. */
export function shiftState(s, i, today, allowed) {
  if (beaten(s, i)) return 'open';
  if (i > 0 && !beaten(s, i - 1)) return 'locked';
  if (i >= FREE_SHIFTS && allowed !== null && usedToday(s, today) >= allowed) return 'tomorrow';
  return 'open';
}
/** An area opens with its first shift (Pizza Rush and My City use this). */
export const areaOpen = (s, a) => a === 0 || beaten(s, a * 4 - 1);

/** Shift i done: the first star, the second if its goal was met, and one of today's new shifts if it's the first time. */
export function winOver(s, i, goalMet, today) {
  const first = !beaten(s, i);
  const st = [...starsOn(s, i)];
  st[0] = 1;
  if (goalMet) st[1] = 1;
  s.stars[i] = st;
  if (first && i >= FREE_SHIFTS) {
    s.used = usedToday(s, today) + 1;
    s.day = today;
  }
  return first;
}
export const loseTo = (s, i) => { s.losses[i] = (s.losses[i] ?? 0) + 1; };
export const nextShift = (s) => SHIFTS.find((f) => !beaten(s, f.i)) ?? null;
