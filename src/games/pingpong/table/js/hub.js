/**
 * School Games Hub: how the table talks to the hub page around it (src/games/pingpong/PingPongGame.tsx), by postMessage on the
 * same site. The hub page owns everything that counts (the maths questions, made and marked on the server, the count of
 * finished matches, and the pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { pingpong: 1, type: 'ready' }                the game is up
 *                { type: 'dirty' }                             its save (localStorage pingpong.*) changed
 *                { type: 'phase', playing }                    a match is on (true) or a menu is up (false)
 *                { type: 'ask', id, kind }                     a maths moment the game waits on (power, rescue, star, bat)
 *                { type: 'finish' }                            a match or a Hyper Rally ended
 *                { type: 'home' } / { type: 'goals' }          the menu's Hub and Goals buttons
 *                { type: 'say', text }                         a robot's hello, read aloud
 *                { type: 'sound', on }                         the menu's sound button
 *   hub -> game  { type: 'answer', id, right }                 the answer to an 'ask'
 *                { type: 'pause', on }                         a question or card is up: the game waits
 *                { type: 'sound', on }                         the hub's sound switch
 *                { type: 'today', today, newFoes }             the NZ date, and new players allowed today (null: no limit)
 */
const HUB = window.parent !== window ? window.parent : null;
/** Every key the game keeps starts with this (the hub saves them for the pupil). */
export const SAVE_PREFIX = 'pingpong.';

let nextId = 1;
const waiting = new Map();
const handlers = {};

export function sendHub(m) {
  if (HUB) HUB.postMessage({ pingpong: 1, ...m }, location.origin);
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

/** @param {{ pause?: (on: boolean) => void, sound?: (on: boolean) => void, today?: (today: string, newFoes: number | null) => void }} h */
export function onHub(h) {
  Object.assign(handlers, h);
}

window.addEventListener('message', (e) => {
  const m = e.data;
  if (e.origin !== location.origin || e.source !== HUB || !m || m.pingpong !== 1) return;
  if (m.type === 'answer' && typeof m.id === 'number') {
    waiting.get(m.id)?.(m.later === true ? null : m.right === true); // null: closed with Not now
    waiting.delete(m.id);
  } else if (m.type === 'pause') handlers.pause?.(m.on === true);
  else if (m.type === 'sound') handlers.sound?.(m.on === true);
  else if (m.type === 'today') handlers.today?.(String(m.today ?? ''), typeof m.newFoes === 'number' ? m.newFoes : null);
});

/** Keeps one of the game's keys and tells the hub, which reads them itself. */
let dirtyTimer = 0;
export function keep(key, value) {
  try { localStorage.setItem(SAVE_PREFIX + key, value); } catch { /* A private window: the hub has nothing to read. */ }
  clearTimeout(dirtyTimer);
  dirtyTimer = setTimeout(() => sendHub({ type: 'dirty' }), 600);
}
export const kept = (key) => { try { return localStorage.getItem(SAVE_PREFIX + key); } catch { return null; } };
