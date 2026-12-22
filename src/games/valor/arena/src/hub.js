/**
 * School Games Hub: how the battle talks to the hub page around it (src/games/valor/ValorGame.tsx), by postMessage on the
 * same site. The hub page owns everything that counts (the maths questions, made and marked on the server, the count of
 * finished battles, and the pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { valor: 1, type: 'ready' }              the game is up
 *                { type: 'dirty' }                        its save (localStorage valor.*) changed
 *                { type: 'phase', playing }               the hub's maths count stays out of the way (true) or shows (false)
 *                { type: 'ask', id, kind }                a maths moment (power, heal, revive, hero, bonus)
 *                { type: 'finish' }                       a battle ended
 *                { type: 'home' } / { type: 'goals' }     the Hub and Goals buttons
 *                { type: 'say', text }                    a line of lines.js, read aloud
 *                { type: 'sound', on }                    the sound button
 *   hub -> game  { type: 'answer', id, right }            the answer to an 'ask'
 *                { type: 'pause', on }                    a question or card is up: the game waits
 *                { type: 'sound', on }                    the hub's sound switch
 *                { type: 'today', today, newBosses }      the NZ date, and new bosses allowed today (null: no limit)
 */
const HUB = typeof window !== 'undefined' && window.parent !== window ? window.parent : null;
/** Every key the game keeps starts with this (the hub saves them for the pupil). */
export const SAVE_PREFIX = 'valor.';
const DIRTY_MS = 600;

let nextId = 1;
const waiting = new Map();
const handlers = {};

export function sendHub(m) {
  if (HUB) HUB.postMessage({ valor: 1, ...m }, location.origin);
}

/** Ask the hub for a maths moment; resolves true if it was answered right. On its own (no hub), true: for trying things out. */
export function askHub(kind) {
  if (!HUB) return Promise.resolve(true);
  const id = nextId++;
  return new Promise((resolve) => {
    waiting.set(id, resolve);
    sendHub({ type: 'ask', id, kind });
  });
}

export function onHub(h) {
  Object.assign(handlers, h);
}

if (HUB) window.addEventListener('message', (e) => {
  const m = e.data;
  if (e.origin !== location.origin || e.source !== HUB || !m || m.valor !== 1) return;
  if (m.type === 'answer' && typeof m.id === 'number') {
    waiting.get(m.id)?.(m.right === true);
    waiting.delete(m.id);
  } else if (m.type === 'pause') handlers.pause?.(m.on === true);
  else if (m.type === 'sound') handlers.sound?.(m.on === true);
  else if (m.type === 'today') handlers.today?.(String(m.today ?? ''), typeof m.newBosses === 'number' ? m.newBosses : null);
});

/** Keeps one of the game's keys and tells the hub, which reads them itself. */
let dirtyTimer = 0;
export function keep(key, value) {
  try { localStorage.setItem(SAVE_PREFIX + key, value); } catch { /* A private window: the hub has nothing to read. */ }
  clearTimeout(dirtyTimer);
  dirtyTimer = setTimeout(() => sendHub({ type: 'dirty' }), DIRTY_MS);
}
export const kept = (key) => { try { return localStorage.getItem(SAVE_PREFIX + key); } catch { return null; } };
