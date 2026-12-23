/**
 * School Games Hub: how the game talks to the hub page around it (src/games/siege/SiegeGame.tsx), by postMessage on the same
 * site. The hub page owns everything that counts (the maths questions, made and marked on the server, the count of finished
 * goes, and the pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { siege: 1, type: 'ready' }        the game is up
 *                { type: 'dirty' }                   its save (localStorage siege.*) changed
 *                { type: 'phase', playing }          a go is on (true) or a menu is up (false)
 *                { type: 'ask', id, kind }           a maths moment: boost, rescue, star, look or double
 *                { type: 'finish' }                  a go ended
 *                { type: 'home' } / { type: 'goals' }  the menu's Hub and Goals buttons
 *                { type: 'sound', on }               the sound button
 *   hub -> game  { type: 'answer', id, right }       the answer to an 'ask'
 *                { type: 'pause', on }               a question or a card is up: the game waits
 *                { type: 'sound', on }               the hub's sound switch
 *                { type: 'today', today, newBattles }   the NZ date and today's new battles (null: no limit)
 */
const HUB = window.parent !== window ? window.parent : null;
export const DEBUG = /[?&]debug\b/.test(location.search);
const PREFIX = 'siege.';
const waiting = new Map(), handlers = {};
let nextId = 1, dirtyTimer = 0;

export function sendHub(m) { if (HUB) HUB.postMessage({ siege: 1, ...m }, location.origin); }

/** A maths moment; true if it was answered right, null if closed with "Not now". On its own (no hub) the answer is no, or yes while testing with ?debug. */
export function askHub(kind) {
  if (!HUB) return Promise.resolve(DEBUG);
  const id = nextId++;
  return new Promise((resolve) => {
    waiting.set(id, resolve);
    sendHub({ type: 'ask', id, kind });
  });
}

export const onHub = (h) => Object.assign(handlers, h);

addEventListener('message', (e) => {
  const m = e.data;
  if (e.origin !== location.origin || !HUB || e.source !== HUB || !m || m.siege !== 1) return;
  if (m.type === 'answer') {
    waiting.get(m.id)?.(m.closed ? null : m.right === true); // null: "Not now"
    waiting.delete(m.id);
  } else if (m.type === 'pause') handlers.pause?.(m.on === true);
  else if (m.type === 'sound') handlers.sound?.(m.on === true);
  else if (m.type === 'today') handlers.today?.(String(m.today ?? ''), typeof m.newBattles === 'number' ? m.newBattles : null);
});

/** Keeps one of the game's keys and tells the hub, which reads them itself. */
export function keep(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* a private window */ }
  clearTimeout(dirtyTimer);
  dirtyTimer = setTimeout(() => sendHub({ type: 'dirty' }), 600);
}
export function kept(key, fallback) {
  try { return JSON.parse(localStorage.getItem(PREFIX + key)) ?? fallback; } catch { return fallback; }
}
