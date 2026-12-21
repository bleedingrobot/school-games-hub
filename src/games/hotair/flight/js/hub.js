/**
 * School Games Hub: how Hot Air talks to the hub page around it (src/games/hotair/HotAirGame.tsx), by postMessage
 * on the same site. The hub page owns everything that counts (the maths questions, made and marked on the server, and
 * the pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { hotair: 1, type: 'ready' }                    the game is up
 *                { hotair: 1, type: 'dirty' }                    its save (localStorage hotair.*) changed
 *                { hotair: 1, type: 'run' }                      a new flight begins (the hub counts today's flights)
 *                { hotair: 1, type: 'phase', playing }           a flight is on (true) or a menu is up (false)
 *                { hotair: 1, type: 'ask', id, kind }            a maths moment the game waits on (weather, gas, colour, bonus)
 *                { hotair: 1, type: 'home' } / { type: 'goals' } the title screen's Hub and Goals buttons
 *                { hotair: 1, type: 'sound', on }                the game's own mute changed
 *   hub -> game  { hotair: 1, type: 'answer', id, right }        the answer to an 'ask'
 *                { hotair: 1, type: 'pause', on }                a question or card is up: the game waits
 *                { hotair: 1, type: 'sound', on }                the hub's sound switch
 */
const HUB = window.parent !== window ? window.parent : null;
/** Every key the game keeps starts with this (the hub saves them for the pupil). */
export const SAVE_PREFIX = 'hotair.';

let nextId = 1;
const waiting = new Map();
const handlers = {};

export const inHub = () => HUB !== null;

export function sendHub(m) {
  if (HUB) HUB.postMessage({ hotair: 1, ...m }, location.origin);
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

/** @param {{ pause?: (on: boolean) => void, sound?: (on: boolean) => void }} h */
export function onHub(h) {
  Object.assign(handlers, h);
}

window.addEventListener('message', (e) => {
  const m = e.data;
  if (e.origin !== location.origin || e.source !== HUB || !m || m.hotair !== 1) return;
  if (m.type === 'answer' && typeof m.id === 'number') {
    waiting.get(m.id)?.(m.right === true);
    waiting.delete(m.id);
  } else if (m.type === 'pause') handlers.pause?.(m.on === true);
  else if (m.type === 'sound') handlers.sound?.(m.on === true);
});

// The save: tell the hub (soon after) when any of the game's keys change; it reads them itself.
let dirtyTimer = 0;
const dirty = () => {
  window.clearTimeout(dirtyTimer);
  dirtyTimer = window.setTimeout(() => sendHub({ type: 'dirty' }), 1200);
};
const setItem = Storage.prototype.setItem;
const removeItem = Storage.prototype.removeItem;
Storage.prototype.setItem = function (k, v) {
  setItem.call(this, k, v);
  if (this === window.localStorage && String(k).startsWith(SAVE_PREFIX)) dirty();
};
Storage.prototype.removeItem = function (k) {
  removeItem.call(this, k);
  if (this === window.localStorage && String(k).startsWith(SAVE_PREFIX)) dirty();
};
