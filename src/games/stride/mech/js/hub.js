/**
 * School Games Hub: how the game talks to the hub page around it (src/games/stride/StrideGame.tsx), by postMessage on the
 * same site. The hub page owns everything that counts (the maths questions, made and marked on the server, the count of
 * finished missions, and the pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { stride: 1, type: 'ready' }                the game is up
 *                { type: 'dirty' }                             its save (localStorage stride.*) changed
 *                { type: 'phase', playing }                    a mission is on (true) or a menu is up (false)
 *                { type: 'ask', id, kind }                     a maths moment the game waits on (power, rescue, star, unlock, upgrade)
 *                { type: 'finish' }                            a mission or a Robot Rush ended
 *                { type: 'home' } / { type: 'goals' }          the menu's Hub and Goals buttons
 *                { type: 'say', text }                         a rival's hello or a call, read aloud
 *                { type: 'sound', on }                         the menu's sound button
 *   hub -> game  { type: 'answer', id, right }                 the answer to an 'ask'
 *                { type: 'pause', on }                         a question or card is up: the game waits
 *                { type: 'sound', on }                         the hub's sound switch
 *                { type: 'today', today, newMissions }             the NZ date, and new missions allowed today (null: no limit)
 */
const HUB = typeof window !== 'undefined' && window.parent !== window ? window.parent : null;
/** Every key the game keeps starts with this (the hub saves them for the pupil). */
export const SAVE_PREFIX = 'stride.';

let nextId = 1;
const waiting = new Map();
const handlers = {};

export function sendHub(m) {
  if (HUB) HUB.postMessage({ stride: 1, ...m }, location.origin);
}

/** Ask the hub for a maths moment; resolves true if it was answered right. Without a hub (the game on its own), false. */
export function askHub(kind) {
  if (!HUB) return Promise.resolve(false);
  const id = nextId++;
  return new Promise((resolve) => {
    waiting.set(id, resolve);
    sendHub({ type: 'ask', id, kind });
  });
}

/** @param {{ pause?: (on: boolean) => void, sound?: (on: boolean) => void, today?: (today: string, newMissions: number | null) => void }} h */
export function onHub(h) {
  Object.assign(handlers, h);
}

if (HUB) window.addEventListener('message', (e) => {
  const m = e.data;
  if (e.origin !== location.origin || e.source !== HUB || !m || m.stride !== 1) return;
  if (m.type === 'answer' && typeof m.id === 'number') {
    waiting.get(m.id)?.(m.right === true);
    waiting.delete(m.id);
  } else if (m.type === 'pause') handlers.pause?.(m.on === true);
  else if (m.type === 'sound') handlers.sound?.(m.on === true);
  else if (m.type === 'today') handlers.today?.(String(m.today ?? ''), typeof m.newMissions === 'number' ? m.newMissions : null);
});

/** Keeps one of the game's keys and tells the hub, which reads them itself. */
let dirtyTimer = 0;
export function keep(key, value) {
  try { localStorage.setItem(SAVE_PREFIX + key, value); } catch { /* A private window: the hub has nothing to read. */ }
  clearTimeout(dirtyTimer);
  dirtyTimer = setTimeout(() => sendHub({ type: 'dirty' }), 600);
}
export const kept = (key) => { try { return localStorage.getItem(SAVE_PREFIX + key); } catch { return null; } };
