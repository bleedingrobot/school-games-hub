/**
 * School Games Hub: how the game talks to the hub page around it (src/games/toybox/ToyboxGame.tsx), by postMessage on the same
 * site. The hub page owns everything that counts (the maths questions, made and marked on the server, the count of finished
 * goes, and the pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { toybox: 1, type: 'ready' }        the game is up
 *                { type: 'dirty' }                   its save (localStorage toybox.*) changed
 *                { type: 'phase', playing }          a go is on (true) or a menu is up (false)
 *                { type: 'ask', id, kind }           a maths moment: boost, rescue, star, look or double
 *                { type: 'finish' }                  a go ended
 *                { type: 'home' } / { type: 'goals' }  the menu's Hub and Goals buttons
 *                { type: 'sound', on }               the sound button
 *   hub -> game  { type: 'answer', id, right }       the answer to an 'ask'
 *                { type: 'pause', on }               a question or a card is up: the game waits
 *                { type: 'sound', on }               the hub's sound switch
 *                { type: 'today', today, newJobs }   the NZ date and today's new jobs (null: no limit)
 */
const HUB = window.parent !== window ? window.parent : null;
export const DEBUG = /[?&]debug\b/.test(location.search);
const PREFIX = 'toybox.';
const waiting = new Map(), handlers = {};
let nextId = 1, dirtyTimer = 0;

export function sendHub(m) { if (HUB) HUB.postMessage({ toybox: 1, ...m }, location.origin); }

/** A maths moment; true if it was answered right. On its own (no hub) the answer is no, or yes while testing with ?debug. */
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
  if (e.origin !== location.origin || !HUB || e.source !== HUB || !m || m.toybox !== 1) return;
  if (m.type === 'answer') {
    waiting.get(m.id)?.(m.later === true ? null : m.right === true); // null: closed with Not now
    waiting.delete(m.id);
  } else if (m.type === 'pause') handlers.pause?.(m.on === true);
  else if (m.type === 'sound') handlers.sound?.(m.on === true);
  else if (m.type === 'today') handlers.today?.(String(m.today ?? ''), typeof m.newJobs === 'number' ? m.newJobs : null);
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
