/**
 * School Games Hub: how Clay Brigade talks to the hub page around it (src/games/clay/ClayGame.tsx), by postMessage on the
 * same site. The hub page owns everything that counts (the maths questions, made and marked on the server, and the
 * pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { clay: 1, type: 'ready' }                    the game is up
 *                { clay: 1, type: 'dirty' }                    its save (localStorage claybrigade.*) changed
 *                { clay: 1, type: 'phase', playing }           a run is on (true) or the title screen or a menu is up (false)
 *                { clay: 1, type: 'ask', id, kind }            a maths moment the march waits on (supply, rescue, strike, bonus, upgrade)
 *                { clay: 1, type: 'march' }                    a new march starts (the hub counts today's)
 *                { clay: 1, type: 'home' } / { type: 'goals' } the title screen's Hub and Goals buttons
 *   hub -> game  { clay: 1, type: 'answer', id, right }        the answer to an 'ask'
 *                { clay: 1, type: 'pause', on }                a question or card is up: the march waits
 *                { clay: 1, type: 'sound', on }                the hub's sound switch
 *                { clay: 1, type: 'marches', allowed, left }   marches a day and left today (null: no limit)
 *                { clay: 1, type: 'days', days, needs, builder } maths days so far, the days each Command Strike needs, and the
 *                                                              days Army Builder and its captains need
 */
'use strict';
const Hub = (() => {
  const PARENT = window.parent !== window ? window.parent : null;
  const PREFIX = 'claybrigade.';
  let nextId = 1;
  const waiting = new Map();
  const Hub = {
    inside: PARENT !== null,
    paused: false,
    quiet: false,
    /** A question the march is waiting on. */
    asking: false,
    days: 0,
    /** Maths days for each strike after the first (shared/clay/config.ts STRIKE_DAYS). */
    needs: [0, 3, 6, 10, 14],
    /** Maths days for Army Builder's captains, in order (shared/clay/config.ts CAPTAIN_DAYS). */
    builder: [2, 5, 8, 12],
    /** Marches left today (null: no limit) out of `allowed`; the hub counts them. */
    left: null,
    allowed: null,
    /** The game's own hooks: sound(on), days() and marches(). */
    on: {},
    send(m) {
      if (PARENT) PARENT.postMessage({ clay: 1, ...m }, location.origin);
    },
    /** Asks the hub for a maths moment; done(true) if it was answered right. Without a hub (the game on its own), false. */
    ask(kind, done) {
      if (!PARENT) return done(false);
      const id = nextId++;
      Hub.asking = true;
      waiting.set(id, done);
      Hub.send({ type: 'ask', id, kind });
    },
  };

  window.addEventListener('message', (e) => {
    const m = e.data;
    if (e.origin !== location.origin || e.source !== PARENT || !m || m.clay !== 1) return;
    if (m.type === 'answer' && waiting.has(m.id)) {
      const done = waiting.get(m.id);
      waiting.delete(m.id);
      Hub.asking = waiting.size > 0;
      done(m.right === true);
    } else if (m.type === 'pause') Hub.paused = m.on === true;
    else if (m.type === 'sound') {
      Hub.quiet = m.on !== true;
      Hub.on.sound?.();
    } else if (m.type === 'marches') {
      Hub.left = typeof m.left === 'number' ? m.left : null;
      Hub.allowed = typeof m.allowed === 'number' ? m.allowed : null;
      Hub.on.marches?.();
    } else if (m.type === 'days' && typeof m.days === 'number') {
      Hub.days = m.days;
      if (Array.isArray(m.needs)) Hub.needs = m.needs;
      if (Array.isArray(m.builder)) Hub.builder = m.builder;
      Hub.on.days?.();
    }
  });

  // The save: tell the hub (soon after) when any of the game's keys change; it reads them itself.
  let dirtyTimer = 0;
  const setItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    setItem.call(this, k, v);
    if (this !== window.localStorage || !String(k).startsWith(PREFIX)) return;
    clearTimeout(dirtyTimer);
    dirtyTimer = setTimeout(() => Hub.send({ type: 'dirty' }), 1200);
  };
  return Hub;
})();
