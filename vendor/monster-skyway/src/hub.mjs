/**
 * Games Hub: how Monster Skyway talks to the hub page around it (src/games/skyway/SkywayGame.tsx), by postMessage on the
 * same site. The hub page owns everything that counts (the maths questions, made and marked on the server, and the
 * pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { skyway: 1, type: 'ready' }                    the game is up
 *                { skyway: 1, type: 'dirty' }                    its save (localStorage monster-skyway.*) changed
 *                { skyway: 1, type: 'phase', playing }           a race is on (true) or a menu is up (false)
 *                { skyway: 1, type: 'ask', id, kind }            a maths moment the game waits on (turbo, bonus, truck)
 *                { skyway: 1, type: 'home' } / { type: 'goals' } the Hub and Goals buttons
 *                { skyway: 1, type: 'sound', on }                the game's own sound button
 *   hub -> game  { skyway: 1, type: 'answer', id, right }        the answer to an 'ask'
 *                { skyway: 1, type: 'pause', on }                a question or card is up: the game waits
 *                { skyway: 1, type: 'sound', on }                the hub's sound switch
 */
const HUB = window.parent !== window ? window.parent : null;
/** Every key the game keeps starts with this (the hub saves them for the pupil). */
export const SAVE_PREFIX = 'monster-skyway.';

let nextId = 1;
const waiting = new Map();
const handlers = {};

export const inHub = () => HUB !== null;

export function sendHub(m) {
  if (HUB) HUB.postMessage({ skyway: 1, ...m }, location.origin);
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

/** `pause(on)` and `sound(on)` from the hub. */
export function onHub(h) {
  Object.assign(handlers, h);
}

window.addEventListener('message', (e) => {
  const m = e.data;
  if (e.origin !== location.origin || e.source !== HUB || !m || m.skyway !== 1) return;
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
  if (this === window.localStorage && String(k).startsWith(SAVE_PREFIX) && !String(k).endsWith('.probe')) dirty();
};
Storage.prototype.removeItem = function (k) {
  removeItem.call(this, k);
  if (this === window.localStorage && String(k).startsWith(SAVE_PREFIX) && !String(k).endsWith('.probe')) dirty();
};
