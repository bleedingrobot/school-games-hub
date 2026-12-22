/**
 * What a pupil has done, in one JSON text the hub keeps for them: stars on each cup race, shells and upgrades, boats and outfits won, bests, and
 * today's count of new races. The hub's leaderboard reads trial.0, jump, gathered and won (public.game_measures), so keep their names.
 * The rules of what is open live here too, with no page, so shared/waveriders/waveriders.test.ts can check the cup lasts as long as the
 * plan says.
 */
import { MAX_LEVEL, UPGRADES, noUpgrades } from './dock.js';
import { keep, kept } from './hub.js';
import { RACES } from './league.js';

/** The first few races are ready at once; after that the hub says how many new ones a day (NEW_RACES_A_DAY). */
export const FREE_RACES = 3;

export const fresh = () => ({ stars: {}, shells: 0, gathered: 0, up: noUpgrades(), boats: ['speedboat'], outfits: ['classic', 'ocean', 'lime'], boat: 'speedboat', color: 0, outfit: 'classic', losses: {}, heat: 0, won: 0, jump: 0, trial: {}, day: '', used: 0, music: true, view: 0 });

export function readSave(text) {
  const s = fresh();
  try {
    const o = JSON.parse(text ?? '');
    if (o && typeof o === 'object') for (const k of Object.keys(s)) if (k in o && o[k] !== null && typeof o[k] === typeof s[k] && Array.isArray(o[k]) === Array.isArray(s[k])) s[k] = o[k];
  } catch { /* A new captain. */ }
  s.up = { ...noUpgrades(), ...s.up };
  for (const k of Object.keys(s.up)) s.up[k] = Math.max(0, Math.min(MAX_LEVEL, Math.floor(Number(s.up[k]) || 0)));
  return s;
}

export const save = readSave(typeof localStorage === 'undefined' ? null : kept('save'));
export const keepSave = () => keep('save', JSON.stringify(save));

export const starsOn = (s, i) => s.stars[i] ?? [0, 0, 0];
export const passed = (s, i) => starsOn(s, i)[0] === 1;
export const allStars = (s) => Object.values(s.stars).reduce((n, x) => n + x.reduce((a, b) => a + b, 0), 0);
export const usedToday = (s, today) => (s.day === today ? s.used : 0);

/** 'open', 'locked' (pass the one before) or 'tomorrow' (today's new races are used up). `allowed` null: no limit. */
export function raceState(s, i, today, allowed) {
  if (passed(s, i)) return 'open';
  if (i > 0 && !passed(s, i - 1)) return 'locked';
  if (i >= FREE_RACES && allowed !== null && usedToday(s, today) >= allowed) return 'tomorrow';
  return 'open';
}
export const nextRace = (s) => RACES.find((e) => !passed(s, e.i)) ?? null;
/** Courses for Quick race and the time trial: each one the cup has reached (the first one always). */
export const openCourses = (s) => [...new Set(RACES.filter((e) => e.i === 0 || passed(s, e.i)).map((e) => e.course))].sort((a, b) => a - b);

/** Did this finish pass the race? Top three, or in front of the boss in a boss race. */
export const goodEnough = (e, place, bossPlace) => (e.boss ? place < bossPlace : place <= 3);

/** Win after win makes the rivals try harder (setup.js); anything else cools them down. */
export const MAX_HEAT = 8;

/** A cup race is over: stars, losses (they make it a little easier) and one of today's new races if it's the first pass. */
export function finishRace(s, i, place, bossPlace, today) {
  s.heat = Math.max(0, Math.min(MAX_HEAT, s.heat + (place === 1 ? 1 : -2)));
  const e = RACES[i];
  if (!goodEnough(e, place, bossPlace)) { s.losses[i] = (s.losses[i] ?? 0) + 1; return { pass: false, first: false }; }
  const first = !passed(s, i), st = [...starsOn(s, i)];
  st[0] = 1;
  if (place === 1) st[1] = 1; else s.losses[i] = (s.losses[i] ?? 0) + 0.5;
  s.stars[i] = st;
  if (first && i >= FREE_RACES) { s.used = usedToday(s, today) + 1; s.day = today; }
  return { pass: true, first };
}
/** Shells to spend; `gathered` is every shell ever, for the leaderboard. */
export function earn(s, n) { s.shells += n; s.gathered += n; }
export function buy(s, k) {
  const u = UPGRADES.find((x) => x.k === k), lvl = s.up[k];
  if (!u || lvl >= MAX_LEVEL || s.shells < u.cost[lvl]) return false;
  s.shells -= u.cost[lvl];
  s.up[k]++;
  return true;
}
