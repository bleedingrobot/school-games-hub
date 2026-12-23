// School Games Hub: how the game talks to the hub page around it (src/games/merry/MerryGame.tsx), by postMessage on the
// same site. The hub page owns everything that counts (the maths questions, marked on the server, and the saves); the
// game only says what happened and gives what the hub grants.
//
//   game -> hub  { merry: 1, type: 'ready' }                       the game is up
//                { merry: 1, type: 'dirty' }                       its save (localStorage merry.*) changed
//                { merry: 1, type: 'big', stars, reason }          a big pawful of stars was just won (Double stars! offer)
//                { merry: 1, type: 'won' }                         a go just finished and its result card is up
//                { merry: 1, type: 'ask', id, kind }               a maths moment the game waits on (kind 'escape')
//   hub -> game  { merry: 1, type: 'answer', id, right }           the answer to an 'ask'
//                { merry: 1, type: 'grant', stars, reason }        stars won by a right answer
//                { merry: 1, type: 'tin', share, min, reason }     a right Treat tin answer: stars by how far to the next level
//                { merry: 1, type: 'pause', on }                   a question is up: the world waits
//                { merry: 1, type: 'sound', on }                   the hub's sound switch (all the game's sounds and music)
import { progress } from '../game/progress.js';
import { setMuted } from '../core/audio.js';

const HUB = window.parent !== window ? window.parent : null;
const FROM_HUB = Symbol('hub');
let nextId = 1;
const waiting = new Map();

function send(m) {
  if (HUB) HUB.postMessage({ merry: 1, ...m }, location.origin);
}

/** Ask the hub for a maths moment; true if it was answered right. Without a hub (the game on its own), always false. */
export function askHub(kind) {
  if (!HUB) return Promise.resolve(false);
  const id = nextId++;
  return new Promise((resolve) => {
    waiting.set(id, resolve);
    send({ type: 'ask', id, kind });
  });
}

/** True while the hub has a question up (the main loop holds the world still). */
export const hubPaused = () => paused;
let paused = false;

window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.source !== HUB || !e.data || e.data.merry !== 1) return;
  const m = e.data;
  if (m.type === 'answer') {
    waiting.get(m.id)?.(m.right === true);
    waiting.delete(m.id);
  } else if (m.type === 'grant' && Number.isFinite(m.stars) && m.stars > 0) {
    progress.award(Math.min(500, m.stars), String(m.reason ?? 'Maths!'), FROM_HUB);
  } else if (m.type === 'tin' && Number.isFinite(m.share) && Number.isFinite(m.min)) {
    progress.award(Math.max(m.min, Math.round(Math.max(0, progress.toNext) * m.share)), String(m.reason ?? 'Treat tin!'), FROM_HUB);
  } else if (m.type === 'pause') {
    paused = m.on === true;
  } else if (m.type === 'sound') {
    setMuted(m.on !== true);
  }
});

/** A puzzle or game just finished: a second later, if its card is still up, the hub may ask Double stars! by itself. */
export function finishedGo() {
  setTimeout(() => { if (!document.hidden && document.querySelector('.big-card:not(.hidden)')) send({ type: 'won' }); }, 1000);
}

// Big wins: the hub may offer Double stars! (it decides how often).
const award = progress.award.bind(progress);
progress.award = (amount, reason, from) => {
  award(amount, reason);
  if (from !== FROM_HUB && HUB && Number.isFinite(amount) && amount > 0) send({ type: 'big', stars: Math.round(amount), reason: String(reason ?? '') });
};

// The save: tell the hub when any merry.* key changes (it reads them itself, and saves them for this pupil).
let dirtyTimer = 0;
const dirty = () => {
  clearTimeout(dirtyTimer);
  dirtyTimer = setTimeout(() => send({ type: 'dirty' }), 1500);
};
const setItem = Storage.prototype.setItem, removeItem = Storage.prototype.removeItem;
Storage.prototype.setItem = function (k, v) {
  setItem.call(this, k, v);
  if (this === window.localStorage && String(k).startsWith('merry.')) dirty();
};
Storage.prototype.removeItem = function (k) {
  removeItem.call(this, k);
  if (this === window.localStorage && String(k).startsWith('merry.')) dirty();
};

export const hubReady = () => send({ type: 'ready' });

// The frame is up (the title screen comes next): the hub takes its cover away.
send({ type: 'ready' });
