/**
 * School Games Hub: how Rugby Goal Kick talks to the hub page around it (src/games/rugby/RugbyGame.tsx), by postMessage
 * on the same site. The hub page owns everything that counts (the maths questions, made and marked on the server, and
 * the pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { rugby: 1, type: 'ready' }                    the game is up
 *                { rugby: 1, type: 'dirty' }                    its save (localStorage rgk.*) changed
 *                { rugby: 1, type: 'phase', playing }           a kick is on (true) or a menu is up (false)
 *                { rugby: 1, type: 'ask', id, kind }            a maths moment the game waits on (tip, retry, ball)
 *                { rugby: 1, type: 'home' } / { type: 'goals' } the title screen's Hub and Goals buttons
 *                { rugby: 1, type: 'sound', on }                the game's own mute changed
 *   hub -> game  { rugby: 1, type: 'turns', turns, today }      matches allowed today (null = no limit) and today's NZ date
 *                { rugby: 1, type: 'answer', id, right }        the answer to an 'ask'
 *                { rugby: 1, type: 'pause', on }                a question or card is up: the game waits
 *                { rugby: 1, type: 'sound', on }                the hub's sound switch
 */
const HUB = window.parent !== window ? window.parent : null;
/** Every key the game keeps starts with this (the hub saves them for the pupil). */
export const SAVE_PREFIX = 'rgk.';

let nextId = 1;
const waiting = new Map();
const handlers = {};

export const inHub = () => HUB !== null;

export function sendHub(m) {
  if (HUB) HUB.postMessage({ rugby: 1, ...m }, location.origin);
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

// Matches a day (James, 21 Dec 2026): the hub says how many a pupil may start today and today's NZ date; the game counts
// the starts in its own save (rgk.day), so the count follows the pupil. null = no limit (Unlimited today, or no hub).
let allowed = null;
let today = new Date().toISOString().slice(0, 10);
const DAY_KEY = SAVE_PREFIX + 'day';
function used() {
  try {
    const d = JSON.parse(window.localStorage.getItem(DAY_KEY) || 'null');
    return d && d.date === today && Number.isFinite(d.n) ? d.n : 0;
  } catch {
    return 0;
  }
}
/** Matches left today (Infinity when there's no limit). */
export const turnsLeft = () => (allowed === null ? Infinity : Math.max(0, allowed - used()));
export const turnsAllowed = () => allowed;
/** Uses one of today's matches; false (and nothing used) when none are left. */
export function takeTurn() {
  if (turnsLeft() <= 0) return false;
  if (allowed !== null) window.localStorage.setItem(DAY_KEY, JSON.stringify({ date: today, n: used() + 1 }));
  return true;
}

/** @param {{ pause?: (on: boolean) => void, turns?: () => void, sound?: (on: boolean) => void }} h */
export function onHub(h) {
  Object.assign(handlers, h);
}

window.addEventListener('message', (e) => {
  const m = e.data;
  if (e.origin !== location.origin || e.source !== HUB || !m || m.rugby !== 1) return;
  if (m.type === 'answer' && typeof m.id === 'number') {
    waiting.get(m.id)?.(m.right === true);
    waiting.delete(m.id);
  } else if (m.type === 'turns') {
    allowed = typeof m.turns === 'number' ? m.turns : null;
    if (typeof m.today === 'string') today = m.today;
    handlers.turns?.();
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
