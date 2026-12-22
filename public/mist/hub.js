/* Games Hub bridge (not in the original Marble Mist). Inside the hub's page (an iframe) the pupil's save comes
   from the hub (kept on the school's server, so a shared iPad never mixes two pupils' marbles), every change goes back
   to it, the maths moments ask the hub for a question (the hub's server makes and marks it), and a finished race is told
   to the hub (the server counts it). Messages go to and come from the same origin only. Opened on its own, the game plays
   as the original did, on this browser's storage, and every maths moment says yes. */
(function (root) {
  'use strict';
  const HUB = {
    on: root.parent !== root,
    data: {},
    asks: new Map(),
    n: 0,
    saveT: 0,
    muted: false,
    onMute: null,
    // New courses allowed today (null = no limit) and today's NZ date, from the school's server. On its own: two a day.
    newLevels: 2,
    today: null,
  };

  function send(type, d) {
    if (!HUB.on) return;
    try { root.parent.postMessage(Object.assign({ mst: type }, d || {}), location.origin); } catch (e) { /* the hub went away */ }
  }

  /* A maths moment: resolves true after a right answer, false after a wrong one or "Not now". On its own: always true. */
  HUB.ask = function (what, name) {
    return new Promise(function (res) {
      if (!HUB.on) { res(true); return; }
      const id = ++HUB.n;
      HUB.asks.set(id, res);
      send('ask', { id: id, what: what, name: name || null });
    });
  };

  /* A race is on (the hub hides its bar) or over. */
  HUB.phase = function (playing) { send('phase', { playing: !!playing }); };

  /* A race was finished (the server counts it, at most one every few seconds). */
  HUB.finish = function () { send('finish'); };

  function flush(now) {
    clearTimeout(HUB.saveT);
    HUB.saveT = 0;
    send('save', { data: Object.assign({}, HUB.data), now: !!now });
  }

  /* Reads one saved value (text), from the hub's save or, on its own, this browser. */
  HUB.load = function (key) {
    if (HUB.on) return typeof HUB.data[key] === 'string' ? HUB.data[key] : null;
    try { return root.localStorage.getItem('marbleMist.' + key); } catch (e) { return null; }
  };

  /* Keeps one value; the hub gets it a moment later (now=true: straight away, e.g. a finished race). */
  HUB.store = function (key, value, now) {
    const text = String(value);
    if (!HUB.on) {
      try { root.localStorage.setItem('marbleMist.' + key, text); } catch (e) { /* private window: this visit only */ }
      return;
    }
    HUB.data[key] = text;
    if (now) flush(true);
    else { clearTimeout(HUB.saveT); HUB.saveT = setTimeout(function () { flush(false); }, 1000); }
  };

  /* Runs start() once the hub has sent the save (straight away on its own). */
  HUB.ready = function (start) {
    if (!HUB.on) { start(); return; }
    let started = false;
    root.addEventListener('message', function (e) {
      if (e.origin !== location.origin || e.source !== root.parent || !e.data || typeof e.data.mst !== 'string') return;
      const d = e.data;
      if (d.mst === 'init' && !started) {
        started = true;
        HUB.data = d.data && typeof d.data === 'object' ? Object.assign({}, d.data) : {};
        HUB.muted = !!d.mute;
        HUB.newLevels = typeof d.newLevels === 'number' ? d.newLevels : null;
        HUB.today = typeof d.today === 'string' ? d.today : null;
        start();
      } else if (d.mst === 'answer') {
        const r = HUB.asks.get(d.id);
        HUB.asks.delete(d.id);
        if (r) r(d.ok === true);
      } else if (d.mst === 'mute') {
        HUB.muted = !!d.on;
        if (HUB.onMute) HUB.onMute(HUB.muted);
      }
    });
    root.addEventListener('pagehide', function () { if (HUB.saveT) flush(true); });
    send('hello');
  };

  if (HUB.on) document.documentElement.classList.add('in-hub');
  root.HUB = HUB;
})(window);
