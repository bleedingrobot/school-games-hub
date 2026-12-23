/**
 * School Games Hub: how Parkour Universe talks to the hub page around it (src/games/parkour/ParkourGame.tsx), by
 * postMessage on the same site. The hub page owns everything that counts (the maths questions, made and marked on the
 * server, and the pupil's save); the game only says what happened and gives what a right answer wins.
 *
 *   game -> hub  { parkour: 1, type: 'ready' }                    the game is up
 *                { parkour: 1, type: 'dirty' }                    its save (localStorage parkour.*) changed
 *                { parkour: 1, type: 'phase', playing }           a level is on (true) or the menu is up (false)
 *                { parkour: 1, type: 'ask', id, kind }            a maths moment the game waits on (boots, world, skin, bonus)
 *                { parkour: 1, type: 'home' } / { type: 'goals' } the menu's Hub and Goals buttons
 *   hub -> game  { parkour: 1, type: 'init', newLevels, today }   new levels allowed today (null = no limit) and today's NZ date
 *                { parkour: 1, type: 'answer', id, right }        the answer to an 'ask'
 *                { parkour: 1, type: 'pause', on }                a question or card is up: the game waits
 *
 * A plain script (the game itself is one classic script): it sets window.PKHub.
 */
(function () {
  'use strict';
  var HUB = window.parent !== window ? window.parent : null;
  var PREFIX = 'parkour.';
  var nextId = 1;
  var waiting = new Map();
  var handlers = {};

  function send(m) {
    if (!HUB) return;
    var msg = { parkour: 1 };
    for (var k in m) msg[k] = m[k];
    HUB.postMessage(msg, location.origin);
  }

  /** Ask the hub for a maths moment; resolves true if it was answered right. Without a hub (the game on its own), false. */
  function ask(kind) {
    if (!HUB) return Promise.resolve(false);
    var id = nextId++;
    return new Promise(function (resolve) {
      waiting.set(id, resolve);
      send({ type: 'ask', id: id, kind: kind });
    });
  }

  window.addEventListener('message', function (e) {
    var m = e.data;
    if (e.origin !== location.origin || e.source !== HUB || !m || m.parkour !== 1) return;
    if (m.type === 'init') {
      window.PKHub.newLevels = typeof m.newLevels === 'number' ? m.newLevels : null;
      window.PKHub.today = typeof m.today === 'string' ? m.today : null;
      if (handlers.init) handlers.init();
    } else if (m.type === 'answer' && typeof m.id === 'number') {
      var r = waiting.get(m.id);
      waiting.delete(m.id);
      window.PKHub.closed = m.closed === true; // "Not now": the gold button stays
      if (r) r(m.right === true);
    } else if (m.type === 'pause' && handlers.pause) handlers.pause(m.on === true);
  });

  // The save: tell the hub (soon after) when any of the game's keys change; it reads them itself.
  var dirtyTimer = 0;
  function dirty() {
    clearTimeout(dirtyTimer);
    dirtyTimer = setTimeout(function () { send({ type: 'dirty' }); }, 1200);
  }

  /** The game's own storage: localStorage keys under parkour. (the hub saves them for the pupil). */
  function getJSON(key) {
    try {
      var t = localStorage.getItem(PREFIX + key);
      return t ? JSON.parse(t) : undefined;
    } catch (e) {
      return undefined;
    }
  }
  function setJSON(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      dirty();
      return true;
    } catch (e) {
      return false;
    }
  }
  function remove(key) {
    try {
      localStorage.removeItem(PREFIX + key);
      dirty();
    } catch (e) { /* nothing kept anyway */ }
  }

  window.PKHub = {
    inHub: HUB !== null,
    /** New levels allowed today (null = no limit) and today's NZ date: set when the hub's 'init' arrives. */
    newLevels: null,
    today: null,
    send: send,
    ask: ask,
    on: function (h) { for (var k in h) handlers[k] = h[k]; },
    getJSON: getJSON,
    setJSON: setJSON,
    remove: remove,
  };
})();
