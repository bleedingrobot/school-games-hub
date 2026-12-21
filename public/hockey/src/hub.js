// Games Hub bridge (not in the original Atelier Air Hockey). Inside the hub's page (an iframe) the pupil's save comes
// from the hub (kept on the school's server, so a shared iPad never mixes two pupils' records), every change goes back to
// it, and the maths moments ask the hub for a question (the hub's server makes and marks it). Messages go to and come
// from the same origin only. Opened on its own, the game plays as the original did, on this browser's storage.
//
// A classic script (the original's files are classic scripts too): it sets the globals HUB, HubStore and hubAsk, then
// loads the game's own scripts once the hub has sent the save, because the game reads its save as it starts.

var HUB = {
  on: window.parent !== window,
  data: {},
  asks: new Map(),
  n: 0,
  saveT: 0,
  muted: false,
  newTables: null,
  today: null,
  onMute: null,
};

(function () {
  var send = function (type, d) {
    if (!HUB.on) return;
    try {
      window.parent.postMessage(Object.assign({ ah: type }, d || {}), location.origin);
    } catch (e) {
      // The hub went away: nothing to do.
    }
  };

  var flush = function (now) {
    clearTimeout(HUB.saveT);
    HUB.saveT = 0;
    send('save', { data: Object.assign({}, HUB.data), now: !!now });
  };

  /** The game's storage: the hub's save inside the hub, this browser's storage on its own. Same shape as localStorage. */
  window.HubStore = {
    getItem: function (key) {
      if (HUB.on) return typeof HUB.data[key] === 'string' ? HUB.data[key] : null;
      try { return window.localStorage.getItem(key); } catch (e) { return null; }
    },
    setItem: function (key, value) {
      var text = String(value);
      if (!HUB.on) {
        try { window.localStorage.setItem(key, text); } catch (e) { /* private window: this visit only */ }
        return;
      }
      if (HUB.data[key] === text) return;
      HUB.data[key] = text;
      clearTimeout(HUB.saveT);
      HUB.saveT = setTimeout(function () { flush(false); }, 1000);
    },
    removeItem: function (key) {
      if (!HUB.on) {
        try { window.localStorage.removeItem(key); } catch (e) { /* nothing kept */ }
        return;
      }
      delete HUB.data[key];
      flush(true);
    },
  };

  /** Sends what's changed straight away (a match just ended). */
  window.hubFlush = function () { if (HUB.on) flush(true); };

  /** A maths moment: resolves true after a right answer, false after a wrong one or "Not now". On its own: always true. */
  window.hubAsk = function (what, extra) {
    return new Promise(function (res) {
      if (!HUB.on) { res(true); return; }
      var id = ++HUB.n;
      HUB.asks.set(id, res);
      send('ask', Object.assign({ id: id, what: what }, extra || {}));
    });
  };

  var SCRIPTS = ['themes.js', 'scoreboards.js', 'net-off.js', 'hub-glue.js', 'game.js', 'share.js', 'ui.js'];
  var started = false;
  var start = function () {
    if (started) return;
    started = true;
    SCRIPTS.forEach(function (name) {
      var s = document.createElement('script');
      s.src = './src/' + name;
      s.async = false; // in order, like the original's script tags
      document.body.appendChild(s);
    });
  };

  if (!HUB.on) {
    start();
    return;
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || e.source !== window.parent || !e.data || typeof e.data.ah !== 'string') return;
    var d = e.data;
    if (d.ah === 'init' && !started) {
      HUB.data = d.data && typeof d.data === 'object' ? Object.assign({}, d.data) : {};
      HUB.muted = !!d.mute;
      // Games Hub: new tables allowed today (null = no limit) and today's NZ date, from the school's server.
      HUB.newTables = typeof d.newTables === 'number' ? d.newTables : null;
      HUB.today = typeof d.today === 'string' ? d.today : null;
      start();
    } else if (d.ah === 'answer') {
      var r = HUB.asks.get(d.id);
      HUB.asks.delete(d.id);
      if (r) r(d.ok === true);
    } else if (d.ah === 'mute') {
      HUB.muted = !!d.on;
      if (HUB.onMute) HUB.onMute(HUB.muted);
    }
  });
  window.addEventListener('pagehide', function () { if (HUB.saveT) flush(true); });
  send('hello');
})();
