/**
 * What a pupil has done, in one JSON text the hub keeps for them: stars on each race, sparks and upgrades, craft and paints won, the tracks
 * they drew, bests, and today's count of new races. The hub's leaderboard reads trial.0, won, loops and earned
 * (public.game_measures), so keep their names. The rules of what is open live here too, with no page.
 */
import { PIECE_INFO, RACES, WORLD_INFO } from './cups.js';
import { MAX_ITEMS, PIECES } from './geom.js';
import { MAX_LEVEL, UPGRADES, noUpgrades } from './hangar.js';
import { keep, kept } from './hub.js';

/** The first few races are ready at once; after that the hub says how many new ones a day (NEW_RACES_A_DAY). */
export const FREE_RACES = 3;
/** Tracks of their own a pupil can keep. */
export const MAX_TRACKS = 6;

export const fresh = () => ({ stars: {}, sparks: 0, earned: 0, up: noUpgrades(), craft: 'aurora', crafts: ['aurora', 'bulwark'], paint: 'orange', paints: ['orange', 'aqua', 'lime'], losses: {}, heat: 0, won: 0, loops: 0, trial: {}, tracks: [], drawn: {}, made: 0, day: '', used: 0, music: true, seen: [] });

const okLine = (t) => t && Array.isArray(t.pts) && t.pts.length >= 30 && t.pts.length <= 240 && t.pts.every((n) => Number.isFinite(n)) && Array.isArray(t.items);
const okItems = (items) => items.filter((i) => i && PIECES.includes(i.k) && Number.isFinite(i.t)).slice(0, MAX_ITEMS).map((i) => ({ k: i.k, t: i.t }));
export function readSave(text) {
  const s = fresh();
  try {
    const o = JSON.parse(text ?? '');
    if (o && typeof o === 'object') for (const k of Object.keys(s)) if (k in o && o[k] !== null && typeof o[k] === typeof s[k] && Array.isArray(o[k]) === Array.isArray(s[k])) s[k] = o[k];
  } catch { /* A new pilot. */ }
  s.up = { ...noUpgrades(), ...s.up };
  for (const k of Object.keys(s.up)) s.up[k] = Math.max(0, Math.min(MAX_LEVEL, Math.floor(Number(s.up[k]) || 0)));
  s.tracks = s.tracks.filter((t) => okLine(t) && typeof t.name === 'string').slice(0, MAX_TRACKS).map((t) => ({ id: Number(t.id) || 1, name: t.name.slice(0, 30), pts: t.pts, items: okItems(t.items), world: t.world in WORLD_INFO ? t.world : 'cloud', best: Number(t.best) || 0 }));
  s.drawn = Object.fromEntries(Object.entries(s.drawn).filter(([, t]) => okLine(t)).map(([i, t]) => [i, { pts: t.pts, items: okItems(t.items) }]));
  return s;
}

export const save = readSave(typeof localStorage === 'undefined' ? null : kept('save'));
export const keepSave = () => keep('save', JSON.stringify(save));

export const starsOn = (s, i) => s.stars[i] ?? [0, 0, 0];
export const passed = (s, i) => i < 0 || starsOn(s, i)[0] === 1;
export const allStars = (s) => Object.values(s.stars).reduce((n, x) => n + x.reduce((a, b) => a + b, 0), 0);
export const usedToday = (s, today) => (s.day === today ? s.used : 0);
export const openPieces = (s) => PIECES.filter((k) => passed(s, PIECE_INFO[k].after));
export const openWorlds = (s) => Object.keys(WORLD_INFO).filter((k) => passed(s, WORLD_INFO[k].after));

/** The cup tracks a pupil has raced, and the first: time trials are on these. */
export const openTracks = (s) => RACES.filter((e) => e.track !== null && (e.i === 0 || passed(s, e.i))).map((e) => e.track);

/** 'open', 'locked' (pass the one before) or 'tomorrow' (today's new races are used up). `allowed` null: no limit. */
export function raceState(s, i, today, allowed) {
  if (passed(s, i)) return 'open';
  if (!passed(s, i - 1)) return 'locked';
  return i >= FREE_RACES && allowed !== null && usedToday(s, today) >= allowed ? 'tomorrow' : 'open';
}
export const nextRace = (s) => RACES.find((e) => !passed(s, e.i)) ?? null;

/** Did this finish pass the race? Top three, or in front of the champion. */
export const goodEnough = (e, place, championPlace) => (e.champion ? place < championPlace : place <= 3);
export const MAX_HEAT = 8;

/** A cup race is over: stars, losses (they make it a little easier) and one of today's new races if it's the first pass. */
export function finishRace(s, i, place, championPlace, today) {
  s.heat = Math.max(0, Math.min(MAX_HEAT, s.heat + (place === 1 ? 1 : -2)));
  if (!goodEnough(RACES[i], place, championPlace)) { s.losses[i] = (s.losses[i] ?? 0) + 1; return { pass: false, first: false }; }
  const first = !passed(s, i), st = [...starsOn(s, i)];
  st[0] = 1;
  if (place === 1) st[1] = 1; else s.losses[i] = (s.losses[i] ?? 0) + 0.5;
  s.stars[i] = st;
  if (first && i >= FREE_RACES) { s.used = usedToday(s, today) + 1; s.day = today; }
  return { pass: true, first };
}
export function buy(s, k) {
  const u = UPGRADES.find((x) => x.k === k), lvl = s.up[k];
  if (!u || lvl >= MAX_LEVEL || s.sparks < u.cost[lvl]) return false;
  s.sparks -= u.cost[lvl];
  s.up[k]++;
  return true;
}
