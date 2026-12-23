'use strict';
/*
 * School Games Hub: how Wand Duel talks to the hub page around it (src/games/wand/WandGame.tsx), by
 * postMessage on the same site. The hub page owns everything that counts (the maths questions, made and marked on the
 * server, and the pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { wand: 1, type: 'ready' }                    the game is up
 *                { wand: 1, type: 'dirty' }                    its save (localStorage wand.*) changed
 *                { wand: 1, type: 'phase', playing }           a duel is on (true) or a menu is up (false)
 *                { wand: 1, type: 'ask', id, kind }            a maths moment the game waits on (boost, charm, wizard)
 *                { wand: 1, type: 'home' } / { type: 'goals' } the menu's Hub and Goals buttons
 *                { wand: 1, type: 'sound', on }                the game's own sound switch changed
 *   hub -> game  { wand: 1, type: 'init', newFloors, today }     new tower floors allowed today (null = no limit) and today's NZ date
 *                { wand: 1, type: 'answer', id, right }        the answer to an 'ask'
 *                { wand: 1, type: 'pause', on }                a card is up over the game: it pauses
 *                { wand: 1, type: 'sound', on }                the hub's sound switch
 */
(function () {
  const HUB = window.parent !== window ? window.parent : null;
  /** Every key the game keeps starts with this (the hub saves them for the pupil). */
  const SAVE_PREFIX = 'wandduel.';
  let nextId = 1;
  const waiting = new Map();
  const handlers = {};

  function send(m) {
    if (HUB) HUB.postMessage(Object.assign({ wand: 1 }, m), location.origin);
  }

  /** Ask the hub for a maths moment; resolves true if it was answered right, null if closed with "Not now". Without a hub (the game on its own), false. */
  function ask(kind) {
    if (!HUB) return Promise.resolve(false);
    const id = nextId++;
    return new Promise((resolve) => {
      waiting.set(id, resolve);
      send({ type: 'ask', id, kind });
    });
  }

  window.addEventListener('message', (e) => {
    const m = e.data;
    if (e.origin !== location.origin || e.source !== HUB || !m || m.wand !== 1) return;
    if (m.type === 'init') {
      api.newFloors = typeof m.newFloors === 'number' ? m.newFloors : null;
      api.today = typeof m.today === 'string' ? m.today : null;
      if (handlers.init) handlers.init();
    } else if (m.type === 'answer' && typeof m.id === 'number') {
      const done = waiting.get(m.id);
      waiting.delete(m.id);
      if (done) done(m.closed ? null : m.right === true); // null: "Not now"
    } else if (m.type === 'pause' && handlers.pause) handlers.pause(m.on === true);
    else if (m.type === 'sound' && handlers.sound) handlers.sound(m.on === true);
  });

  // The save: tell the hub (soon after) when any of the game's keys change; it reads them itself.
  let dirtyTimer = 0;
  const dirty = () => {
    window.clearTimeout(dirtyTimer);
    dirtyTimer = window.setTimeout(() => send({ type: 'dirty' }), 1200);
  };
  const setItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    setItem.call(this, k, v);
    if (this === window.localStorage && String(k).startsWith(SAVE_PREFIX)) dirty();
  };

  const api = {
    inHub: HUB !== null,
    /** New tower floors allowed today (null = no limit) and today's NZ date: set when the hub's 'init' arrives. */
    newFloors: null,
    today: null,
    send,
    ask,
    /** @param {{ pause?: (on: boolean) => void, sound?: (on: boolean) => void }} h */
    on(h) { Object.assign(handlers, h); },
  };
  window.wandHub = api;
})();
