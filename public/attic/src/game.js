// Rules + state for Magic Attic: Hidden Objects. Emits events, never draws.
// Games Hub changes (marked HUB): the save key starts attic- (the hub keeps it), a clock of 7 seconds a thing to find, a
// smaller miss penalty and a Relaxed mode with no clock at all (tap the clock), for younger pupils. P.relaxed is the pupil's
// choice; G.relaxed is this level's, on only after a right maths answer at the level's start (James, 20 Dec 2026).
import { generateScene } from './data.js';
import { HUB } from './hub.js';

const KEY = 'attic-save-v1';   // HUB: the hub keeps keys that start attic-
export const BOOST_COST = 60, TIME_COST = 80, TIME_ADD = 30, FREEZE_TIME = 15, MISS_PENALTY = 2;   // HUB: was 3
/** HUB: seconds on the clock for each thing on the list (James, 20 Dec 2026: 7 seconds an object). */
export const SECONDS_PER_ITEM = 7;
export let P = null;   // profile (saved)
let store = typeof localStorage !== 'undefined' ? localStorage : null;
/** HUB (James, 21 Dec 2026): new rooms a NZ day; replays of rooms already cleared are free. The school's server sends today's
 *  allowance (doubled on a Double Turns Day, null on an Unlimited today day) and today's date; the count is kept in the save (P.day). */
const today = () => (HUB.on && HUB.today ? HUB.today : new Date().toISOString().slice(0, 10));
export const newADay = () => (HUB.on && typeof HUB.newRooms === 'number' ? HUB.newRooms : null);
export const newLeft = () => (newADay() === null ? Infinity : Math.max(0, newADay() - (P.day && P.day.date === today() ? P.day.n : 0)));
/** A room not cleared yet is one at the pupil's level or beyond; it can't be started once today's new rooms are used up. */
export const roomBlocked = (L) => L >= P.level && newLeft() <= 0;
export const setStore = s => { if (s) store = s; };   // portal.store: CrazyGames Data module or localStorage
export let G = null;   // current level
const subs = [];
export const on = f => subs.push(f);
const emit = (type, d = {}) => { for (const f of subs) f(type, d); };

const fresh = () => ({ v: 1, level: 1, coins: 0, boost: { hint: 3, freeze: 2, time: 2 }, muted: false, relaxed: false, stars: {}, mice: [], day: { date: '', n: 0 } });
export function loadProfile() {
  try {
    const d = JSON.parse(store.getItem(KEY) || 'null');
    if (d && d.v === 1) {   // merge over defaults so a damaged save can't crash the game
      const f = fresh();
      P = { ...f, ...d, boost: { ...f.boost, ...(d.boost && typeof d.boost === 'object' ? d.boost : {}) } };
      P.level = Math.floor(Number(P.level));
      if (!(P.level >= 1 && P.level <= 1e5)) P.level = 1;
      if (typeof P.coins !== 'number' || !isFinite(P.coins) || P.coins < 0) P.coins = 0;
      for (const k of Object.keys(f.boost)) { const n = Math.floor(Number(P.boost[k])); P.boost[k] = n >= 0 && n < 1e6 ? n : f.boost[k]; }
      P.muted = P.muted === true;
      P.relaxed = P.relaxed === true;
      if (!P.stars || typeof P.stars !== 'object') P.stars = {};
      if (!Array.isArray(P.mice)) P.mice = [];
      if (!(P.day && typeof P.day.date === 'string' && Number.isFinite(P.day.n))) P.day = { date: '', n: 0 };
      return;
    }
  } catch (e) {}
  P = fresh();
}
export function saveProfile() { try { store.setItem(KEY, JSON.stringify(P)); } catch (e) {} }

// Scene size for new levels, in scene units: set by the renderer to fit the current screen.
let dims = { w: 700, h: 880 };
export const setDims = d => { dims = { w: Math.round(d.w), h: Math.round(d.h) }; };
export function startLevel(L = P.level) {
  const sc = generateScene(L, dims.w, dims.h);
  sc.time = sc.targets.length * SECONDS_PER_ITEM;   // HUB: 7 seconds a thing to find
  G = {
    level: L, ...sc, timeLeft: sc.time, started: false, found: new Set(), combo: 0, lastFind: -99,
    freeze: 0, misses: 0, coinsEarned: 0, mouseFound: false, state: 'play', taps: 0, relaxed: false,
  };
  G.byId = new Map(sc.items.map(it => [it.id, it]));
  emit('start', { level: L });
}

export const remaining = () => G.targets.filter(id => !G.found.has(id));

// Is (x, y) inside item `it` (in its own rotated frame)? minR: smallest half-width of the tap box (small items on phones).
function hits(it, x, y, pad = 1, minR = 0) {
  const dx = x - it.x, dy = y - it.y, c = Math.cos(-it.rot), s = Math.sin(-it.rot);
  const lx = dx * c - dy * s, ly = dx * s + dy * c, r = Math.max(it.size * 0.42 * pad, minR);
  return Math.abs(lx) < r && Math.abs(ly) < r;
}

// A tap at scene coords. minR (scene units) widens the tap box of small items to a finger-sized minimum.
// Returns what happened.
export function tap(x, y, pad = 1, minR = 0) {
  if (G.state !== 'play') return null;
  G.started = true; G.taps++;
  const mouse = G.items.find(it => it.gold);
  const open = it => it.gold ? !G.mouseFound : it.target && !G.found.has(it.id);
  // a tap right on an item: the top-most one under the finger (the mouse peeks out, so it wins ties)
  let best = mouse && open(mouse) && hits(mouse, x, y, pad * 1.1) ? mouse : null;
  for (let k = G.items.length - 1; k >= 0 && !best; k--) {
    const it = G.items[k];
    if (it.target && open(it) && hits(it, x, y, pad)) best = it;
  }
  // near miss on a small item: the closest one whose finger-sized box holds the tap
  if (!best && minR > 0) {
    let bd = Infinity;
    for (const it of G.items) {
      if (!(it.target || it.gold) || !open(it) || !hits(it, x, y, pad, minR)) continue;
      const d = Math.hypot(it.x - x, it.y - y);
      if (d < bd) { bd = d; best = it; }
    }
  }
  if (best && best.gold) {
    G.mouseFound = true;
    if (!P.mice.includes(G.level)) { P.mice.push(G.level); G.mouseNew = true; }
    G.coinsEarned += 15;
    emit('mouse', { it: mouse, coins: 15 });
    return 'mouse';
  }
  if (!best) {
    G.misses++;
    const penalty = G.relaxed ? 0 : MISS_PENALTY;   // HUB: no clock in Relaxed mode
    G.timeLeft = Math.max(0, G.timeLeft - penalty);
    emit('miss', { x, y, penalty });
    if (G.timeLeft <= 0) { G.state = 'lose'; emit('lose'); }
    return 'miss';
  }
  G.found.add(best.id);
  const now = performance.now() / 1000;
  G.combo = now - G.lastFind < 4 ? G.combo + 1 : 1;
  G.lastFind = now;
  P.bestCombo = Math.max(P.bestCombo || 0, G.combo);   // HUB: leaderboard
  const coins = 1 + Math.min(G.combo, 5);
  G.coinsEarned += coins;
  emit('find', { it: best, combo: G.combo, coins, index: G.targets.indexOf(best.id) });
  if (G.found.size >= G.targets.length) win();
  return 'find';
}

function win() {
  G.state = 'win';
  const r = G.timeLeft / G.time;
  // HUB: in Relaxed mode stars come from careful tapping (few misses) instead of time left
  const stars = G.relaxed ? (G.misses <= 2 ? 3 : G.misses <= 6 ? 2 : 1) : r >= 0.5 ? 3 : r >= 0.25 ? 2 : 1;
  const coins = 10 + stars * 5 + G.coinsEarned;
  P.coins += coins;
  P.stars[G.level] = Math.max(P.stars[G.level] || 0, stars);
  if (G.level >= P.level) {
    P.day = { date: today(), n: (P.day && P.day.date === today() ? P.day.n : 0) + 1 };
    P.level = G.level + 1;
  }
  saveProfile();
  emit('win', { stars, coins, bonus: coins - G.coinsEarned, level: G.level, mouse: G.mouseFound, mouseMilestone: !!G.mouseNew && P.mice.length % 5 === 0 });
  G.coinsEarned = 0;
}

export function tick(dt) {
  if (G.state !== 'play' || !G.started || G.relaxed) return;   // HUB: Relaxed mode has no clock
  if (G.freeze > 0) { G.freeze = Math.max(0, G.freeze - dt); return; }
  const before = Math.ceil(G.timeLeft);
  G.timeLeft = Math.max(0, G.timeLeft - dt);
  if (Math.ceil(G.timeLeft) !== before && G.timeLeft <= 10) emit('tick', { left: Math.ceil(G.timeLeft) });
  if (G.timeLeft <= 0) { G.state = 'lose'; emit('lose'); }
}

export function useBoost(kind) {
  if (P.boost[kind] <= 0 || G.state !== 'play') return false;
  if (kind === 'hint') {
    const left = remaining();
    if (!left.length) return false;
    // hint the one that's hardest to spot: the smallest remaining
    const id = left.map(i => G.byId.get(i)).sort((a, b) => a.size - b.size)[0].id;
    emit('hint', { it: G.byId.get(id) });
  } else if (kind === 'freeze') {
    G.freeze = FREEZE_TIME; G.started = true;
    emit('freeze', { secs: FREEZE_TIME });
  } else if (kind === 'time') {
    G.timeLeft += TIME_ADD;
    emit('time', { add: TIME_ADD });
  }
  P.boost[kind]--;
  saveProfile();
  return true;
}
export function grantBoost(kind, n) { P.boost[kind] += n; saveProfile(); emit('boostGain', { kind, n }); }
export function buyBoost(kind) {
  const cost = kind === 'time' ? TIME_COST : BOOST_COST;
  if (P.coins < cost) return false;
  P.coins -= cost; grantBoost(kind, 1); return true;
}
/** HUB: Relaxed mode on or off (no clock, no miss penalty). */
export function setRelaxed(on) { P.relaxed = !!on; saveProfile(); }
/** HUB: this level's Relaxed mode (after a right maths answer), or the clock back on. */
export function relaxLevel(on) { G.relaxed = !!on; emit('relaxed', { on: G.relaxed }); }
/** HUB: the room bonus (a right maths answer on the win card) adds coins. */
export function addCoins(n) { P.coins += Math.max(0, Math.floor(n)); saveProfile(); }
/** HUB: the halfway question's reward with the clock on. */
export const HALF_TIME = 10, HALF_COINS = 10;
export function addTime(n) { G.timeLeft += n; emit('time', { add: n }); }
export function reviveTime() { G.timeLeft += TIME_ADD; G.state = 'play'; emit('time', { add: TIME_ADD }); }
