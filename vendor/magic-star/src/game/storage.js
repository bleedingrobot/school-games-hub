import { LEVELS } from './levels.js';

// Saves progress, best scores and settings in localStorage.
// Every read is wrapped so the game still works where storage is blocked (private mode, embedded iframes).
// Games Hub: the key starts with `magicstar.` so the hub keeps it for the pupil (src/hub.js).
const KEY = 'magicstar.save.v1';

const DEFAULTS = {
  unlocked: 1, // highest level the player may start
  best: {}, // { [levelId]: { score, stars } }
  character: 'explorer',
  heroes: ['explorer'], // Games Hub: heroes unlocked with a right maths answer
  muted: false,
  quality: 'high',
};

let cache = null;

export function loadProgress() {
  if (cache) return cache;
  let data = {};
  try {
    data = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
  } catch {
    data = {};
  }
  cache = { ...DEFAULTS, ...data, best: { ...(data.best || {}) }, heroes: Array.isArray(data.heroes) ? data.heroes : ['explorer'] };
  // Games Hub: a world after the last one finished is open, so a pupil who finished world 10 before there were more can
  // go on to 11.
  const finished = Math.max(0, ...Object.keys(cache.best).map(Number).filter(Number.isInteger));
  if (finished) cache.unlocked = Math.min(LEVELS.length, Math.max(cache.unlocked, finished + 1));
  return cache;
}

export function saveProgress(patch = {}) {
  cache = { ...loadProgress(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* storage unavailable: keep in memory only */
  }
  return cache;
}

export function recordLevelResult(levelId, score, stars, levelCount) {
  const p = loadProgress();
  const prev = p.best[levelId] || { score: 0, stars: 0 };
  const best = {
    ...p.best,
    [levelId]: { score: Math.max(prev.score, score), stars: Math.max(prev.stars, stars) },
  };
  const unlocked = Math.min(levelCount, Math.max(p.unlocked, levelId + 1));
  return saveProgress({ best, unlocked });
}

export function totalHighScore() {
  const p = loadProgress();
  return Object.values(p.best).reduce((sum, b) => sum + (b.score || 0), 0);
}

export function resetProgress() {
  const { muted, quality, character, heroes } = loadProgress();
  cache = { ...DEFAULTS, muted, quality, character, heroes }; // Games Hub: unlocked heroes are kept
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* ignore */
  }
  return cache;
}
