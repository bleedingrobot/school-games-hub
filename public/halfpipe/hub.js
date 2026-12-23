// Games Hub bridge (not in the original Skateboard Halfpipe). Inside the hub's page (an iframe) the pupil's save comes from
// the hub (kept on the school's server, so a shared iPad never mixes two pupils' best scores), every change goes back
// to it, and the maths moments ask the hub for a question (the hub's server makes and marks it). Messages go to and
// come from the same origin only. Opened on its own, the game plays as the original did, on this browser's storage.

const HUB = {
  on: window.parent !== window,
  data: {},
  asks: new Map(),
  n: 0,
  saveT: 0,
  muted: false,
  config: {},
  // Games Hub: sessions allowed today (null = no limit) and today's NZ date, from the school's server.
  turns: null,
  today: null,
  onMute: null,
};

const send = (type, d) => {
  if (!HUB.on) return;
  try {
    window.parent.postMessage(Object.assign({ hp: type }, d || {}), location.origin);
  } catch {
    // The hub went away: nothing to do.
  }
};

/** A maths moment: resolves true after a right answer, false after a wrong one or "Not now". On its own: always true. */
function ask(what, extra) {
  return new Promise((res) => {
    if (!HUB.on) {
      res(true);
      return;
    }
    const id = ++HUB.n;
    HUB.asks.set(id, res);
    send('ask', Object.assign({ id, what }, extra || {}));
  });
}

/** Reads one saved value (text), from the hub's save or, on its own, this browser. */
function load(key) {
  if (HUB.on) return typeof HUB.data[key] === 'string' ? HUB.data[key] : null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function flush(now) {
  clearTimeout(HUB.saveT);
  HUB.saveT = 0;
  send('save', { data: Object.assign({}, HUB.data), now: !!now });
}

/** Keeps one value; the hub gets it a moment later (now=true: straight away, e.g. a new best score). */
function store(key, value, now) {
  const text = String(value);
  if (!HUB.on) {
    try {
      window.localStorage.setItem(key, text);
    } catch {
      // Private window: it lives for this visit only.
    }
    return;
  }
  HUB.data[key] = text;
  if (now) flush(true);
  else {
    clearTimeout(HUB.saveT);
    HUB.saveT = setTimeout(() => flush(false), 1000);
  }
}

/** Runs start() once the hub has sent the save (straight away on its own). */
function ready(start) {
  if (!HUB.on) {
    start();
    return;
  }
  let started = false;
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== window.parent || !e.data || typeof e.data.hp !== 'string') return;
    const d = e.data;
    if (d.hp === 'init' && !started) {
      started = true;
      HUB.data = d.data && typeof d.data === 'object' ? Object.assign({}, d.data) : {};
      HUB.muted = !!d.mute;
      HUB.turns = typeof d.turns === 'number' ? d.turns : null;
      HUB.today = typeof d.today === 'string' ? d.today : null;
      HUB.config = d.config && typeof d.config === 'object' ? d.config : {};
      start();
    } else if (d.hp === 'answer') {
      const r = HUB.asks.get(d.id);
      HUB.asks.delete(d.id);
      HUB.closed = d.closed === true; // "Not now": the gold button stays
      if (r) r(d.ok === true);
    } else if (d.hp === 'mute') {
      HUB.muted = !!d.on;
      if (HUB.onMute) HUB.onMute(HUB.muted);
    }
  });
  window.addEventListener('pagehide', () => {
    if (HUB.saveT) flush(true);
  });
  send('hello');
}

// Skateboard Halfpipe reads and writes its best scores through this (a new best goes to the hub straight away).
window.HalfpipeStore = { get: load, set: (key, value) => store(key, value, true) };
// The game's hooks: the page (menu.js) fills them in before the game starts.
window.HalfpipeHooks = { menu: true };
