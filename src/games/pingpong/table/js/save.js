/**
 * What a pupil has done, in one JSON text the hub keeps for them: stars on each tour player, bats won and the one in hand, losses
 * (they make a player a little easier), bests, matches won, and today's count of new players beaten. The hub's
 * leaderboard reads bestRally, fastest and won (public.game_measures), so keep their names. The rules of what is open live here
 * too, with no page, so shared/pingpong/pingpong.test.ts can check a whole tour lasts as long as the plan says.
 */
import { FOES } from './foes.js';
import { keep, kept } from './hub.js';

/** The first few players are free; after that the hub says how many new ones a day (NEW_FOES_A_DAY). */
export const FREE_FOES = 3;

export const fresh = () => ({ stars: {}, bats: ['red'], bat: 'red', losses: {}, bestRally: 0, longest: 0, fastest: 0, won: 0, day: '', used: 0, music: true });

export function readSave(text) {
  const s = fresh();
  try {
    const o = JSON.parse(text ?? '');
    if (o && typeof o === 'object') for (const k of Object.keys(s)) if (k in o && (s[k] === null || typeof o[k] === typeof s[k])) s[k] = o[k];
  } catch { /* A new player. */ }
  if (!Array.isArray(s.bats)) s.bats = ['red'];
  return s;
}

export const save = readSave(typeof localStorage === 'undefined' ? null : kept('save'));
export const keepSave = () => keep('save', JSON.stringify(save));

export const starsOn = (s, i) => s.stars[i] ?? [0, 0, 0];
export const beaten = (s, i) => starsOn(s, i)[0] === 1;
export const allStars = (s) => Object.values(s.stars).reduce((n, x) => n + x.reduce((a, b) => a + b, 0), 0);
export const usedToday = (s, today) => (s.day === today ? s.used : 0);

/** 'open', 'locked' (beat the one before) or 'tomorrow' (today's new players are used up). `allowed` null: no limit. */
export function foeState(s, i, today, allowed) {
  if (beaten(s, i)) return 'open';
  if (i > 0 && !beaten(s, i - 1)) return 'locked';
  if (i >= FREE_FOES && allowed !== null && usedToday(s, today) >= allowed) return 'tomorrow';
  return 'open';
}

/** A win over tour player i: the first star, the second if its goal was met, and one of today's new players if it's the first win. */
export function winOver(s, i, goalMet, today) {
  const first = !beaten(s, i);
  const st = [...starsOn(s, i)];
  st[0] = 1;
  if (goalMet) st[1] = 1;
  s.stars[i] = st;
  if (first && i >= FREE_FOES) {
    s.used = usedToday(s, today) + 1;
    s.day = today;
  }
  return first;
}
export const loseTo = (s, i) => { s.losses[i] = (s.losses[i] ?? 0) + 1; };
export const nextFoe = (s) => FOES.find((f) => !beaten(s, f.i)) ?? null;
