/* =========================================================================
   storage.js — settings and personal bests.

   Every access is wrapped: a private window, a browser set to block site
   data, or a cleared profile all throw or come back empty, and none of that
   should stop the game from running.

   Games Hub: settings (speed, offset, volumes) stay on this device. The
   pupil's progress (best scores, stars, what's bought, what's worn) goes to
   the hub, which keeps it on the school's server (js/hub.js), so a shared
   iPad never shows another pupil's scores. Played on its own, progress is
   kept in this browser as before.
   ========================================================================= */

import { HUB, changed } from './hub.js';

const KEY = 'pulsegrid.v1';
const PROGRESS_KEY = 'pulsegrid.progress.v1';

export const DEFAULT_SETTINGS = {
  speed: 3,        // 1..12, higher = notes fall faster (Games Hub: slower to start)
  offset: 0,       // milliseconds; negative if the player hits late
  music: 70,       // 0..100
  sfx: 45,         // 0..100
  noFail: false,
  autoplay: false,
  fx: true,
};

function read(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function write(key, state) {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

const state = read(KEY) || {};

export const settings = { ...DEFAULT_SETTINGS, ...(state.settings || {}) };
// Guard against a hand-edited or older payload.
settings.speed = clampInt(settings.speed, 1, 12, DEFAULT_SETTINGS.speed);
settings.offset = clampInt(settings.offset, -200, 200, 0);
settings.music = clampInt(settings.music, 0, 100, DEFAULT_SETTINGS.music);
settings.sfx = clampInt(settings.sfx, 0, 100, DEFAULT_SETTINGS.sfx);
// Autoplay isn't kept: it would play the songs for a pupil.
settings.autoplay = false;

function clampInt(v, lo, hi, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(hi, Math.max(lo, Math.round(n)));
}

export function saveSettings() {
  write(KEY, { settings: { ...settings, autoplay: false } });
}

/* ---------------------------------------------------------------- progress */

/** The pupil's progress: best scores by "song:difficulty", stars to spend, what's bought and worn. */
export const progress = { scores: {}, stars: 0, owned: [], theme: 'sunny', skin: 'bars', played: 0, diff: null, day: { date: '', n: 0 } };

/** Reads the progress from the hub's save (or this browser's, played on its own). Call once at boot. */
export function loadProgress() {
  const src = HUB.on ? HUB.data : read(PROGRESS_KEY);
  if (!src || typeof src !== 'object') return;
  if (src.scores && typeof src.scores === 'object') progress.scores = src.scores;
  progress.stars = clampInt(src.stars, 0, 99999, 0);
  if (Array.isArray(src.owned)) progress.owned = src.owned.filter((x) => typeof x === 'string').slice(0, 60);
  if (typeof src.theme === 'string') progress.theme = src.theme;
  if (typeof src.skin === 'string') progress.skin = src.skin;
  progress.played = clampInt(src.played, 0, 1e7, 0);
  if (typeof src.diff === 'string') progress.diff = src.diff;
  if (src.day && typeof src.day.date === 'string') progress.day = { date: src.day.date, n: clampInt(src.day.n, 0, 1e6, 0) };
}

/** Keeps the progress; now=true sends it to the school's server straight away (after a reward). */
export function saveProgress(now = false) {
  const copy = JSON.parse(JSON.stringify(progress));
  if (HUB.on) changed(copy, now);
  else write(PROGRESS_KEY, copy);
}

/** Games Hub (James, 21 Dec 2026): songs a pupil may start each NZ day (the school's server sends the allowance, 20 on a
 *  Double Turns Day, null on an Unlimited today day). Played on its own there is no limit. */
const today = () => (HUB.on && HUB.today) || new Date().toISOString().slice(0, 10);
export const songsToday = () => (progress.day.date === today() ? progress.day.n : 0);
export const songsLeft = () => (HUB.on && typeof HUB.turns === 'number' ? Math.max(0, HUB.turns - songsToday()) : Infinity);
export function countSong() {
  progress.day = { date: today(), n: songsToday() + 1 };
}

function key(songId, difficulty) {
  return `${songId}:${difficulty}`;
}

export function bestFor(songId, difficulty) {
  return progress.scores[key(songId, difficulty)] || null;
}

/**
 * Store a result if it beats the stored one.
 * @returns {boolean} true when this run set a new record
 */
export function recordResult(result) {
  if (result.how !== 'finished') return false;
  const k = key(result.songId, result.difficulty);
  const prev = progress.scores[k];
  const better = !prev || result.score > prev.score;
  if (better) {
    progress.scores[k] = {
      score: result.score,
      accuracy: Math.round(result.accuracy * 100) / 100,
      grade: result.grade.letter,
      maxCombo: result.maxCombo,
      fullCombo: result.fullCombo,
      allPerfect: result.allPerfect,
      at: Date.now(),
    };
  }
  return better;
}
