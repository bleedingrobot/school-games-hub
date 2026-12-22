/**
 * What a pupil has done, in one JSON text the hub keeps for them: stars on each mission, cogs and parts, looks won, robots beaten, golden cogs
 * and bests, and today's count of new missions. The hub's leaderboard reads rush.score, rush.wave, beaten and found (public.game_measures), so
 * keep their names. The rules of what is open live here too, with no page, so shared/stride/stride.test.ts can check them.
 */
import { keep, kept } from './hub.js';
import { MISSIONS } from './missions.js';
import { MAX_LEVEL, UPGRADES, noUpgrades } from './shop.js';

/** The first few missions are ready at once; after that the hub says how many new ones a day (NEW_MISSIONS_A_DAY). */
export const FREE_MISSIONS = 3;

export const fresh = () => ({ stars: {}, cogs: 0, earned: 0, up: noUpgrades(), paints: ['blue'], lasers: ['mint'], hats: ['none'], paint: 'blue', laser: 'mint', hat: 'none', losses: {}, robots: {}, beaten: 0, found: {}, rush: { score: 0, wave: 0 }, day: '', used: 0, music: true, cockpit: false });

export function readSave(text) {
  const s = fresh();
  try {
    const o = JSON.parse(text ?? '');
    if (o && typeof o === 'object') for (const k of Object.keys(s)) if (k in o && o[k] !== null && typeof o[k] === typeof s[k] && Array.isArray(o[k]) === Array.isArray(s[k])) s[k] = o[k];
  } catch { /* A new pilot. */ }
  s.up = { ...noUpgrades(), ...s.up };
  for (const k of Object.keys(s.up)) s.up[k] = Math.max(0, Math.min(MAX_LEVEL, Math.floor(Number(s.up[k]) || 0)));
  s.rush = { score: Number(s.rush.score) || 0, wave: Number(s.rush.wave) || 0 };
  return s;
}

export const save = readSave(typeof localStorage === 'undefined' ? null : kept('save'));
export const keepSave = () => keep('save', JSON.stringify(save));

export const starsOn = (s, i) => s.stars[i] ?? [0, 0, 0];
export const passed = (s, i) => starsOn(s, i)[0] === 1;
export const allStars = (s) => Object.values(s.stars).reduce((n, x) => n + x.reduce((a, b) => a + b, 0), 0);
export const usedToday = (s, today) => (s.day === today ? s.used : 0);

/** 'open', 'locked' (pass the one before) or 'tomorrow' (today's new missions are used up). `allowed` null: no limit. */
export function missionState(s, i, today, allowed) {
  if (passed(s, i)) return 'open';
  if (i > 0 && !passed(s, i - 1)) return 'locked';
  if (i >= FREE_MISSIONS && allowed !== null && usedToday(s, today) >= allowed) return 'tomorrow';
  return 'open';
}
export const nextMission = (s) => MISSIONS.find((m) => !passed(s, m.i)) ?? null;
/** Places for a Robot Rush: each one the missions have reached (the valley always). */
export const placeOpen = (s, n) => n === 0 || passed(s, n * 4 - 1);

/** A mission is over: stars, losses (they make it a little easier) and one of today's new missions if it's the first pass. */
export function finishMission(s, i, pass, star, today) {
  if (!pass) { s.losses[i] = (s.losses[i] ?? 0) + 1; return { pass: false, first: false }; }
  const first = !passed(s, i), st = [...starsOn(s, i)];
  st[0] = 1;
  if (star) st[1] = 1;
  s.stars[i] = st;
  delete s.losses[i];
  if (first && i >= FREE_MISSIONS) { s.used = usedToday(s, today) + 1; s.day = today; }
  return { pass: true, first };
}
export function buy(s, k) {
  const u = UPGRADES.find((x) => x.k === k), lvl = s.up[k];
  if (!u || lvl >= MAX_LEVEL || s.cogs < u.cost[lvl]) return false;
  s.cogs -= u.cost[lvl];
  s.up[k]++;
  return true;
}
