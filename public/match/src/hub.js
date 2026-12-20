// Games Hub bridge (not in the original Musical Match Saga). Inside the hub's page (an iframe) the pupil's save comes from
// the hub (kept on the school's server, so a shared iPad never mixes two pupils' best scores), every change goes back
// to it, and the maths moments ask the hub for a question (the hub's server makes and marks it). Messages go to and
// come from the same origin only. Opened on its own, the game plays as the original did, on this browser's storage.

export const HUB = {
  on: window.parent !== window,
  data: {},
  asks: new Map(),
  n: 0,
  saveT: 0,
  muted: false,
  config: {},
  onMute: null,
};

const send = (type, d) => {
  if (!HUB.on) return;
  try {
    window.parent.postMessage(Object.assign({ mm: type }, d || {}), location.origin);
  } catch {
    // The hub went away: nothing to do.
  }
};

/** A maths moment: resolves true after a right answer, false after a wrong one or "Not now". On its own: always true. */
export function ask(what, extra) {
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
export function load(key) {
  if (HUB.on) return typeof HUB.data[key] === 'string' ? HUB.data[key] : null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function flush(now) {
  clearTimeout(HUB.saveT);
  HUB.saveT = 0;
  send('save', { data: Object.assign({}, HUB.data), now: !!now });
}

/** Keeps one value; the hub gets it a moment later (now=true: straight away, e.g. a new best score). */
export function store(key, value, now) {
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

/** Forgets one saved value. */
export function forget(key) {
  if (!HUB.on) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Private window: nothing kept anyway.
    }
    return;
  }
  delete HUB.data[key];
  clearTimeout(HUB.saveT);
  HUB.saveT = setTimeout(() => flush(false), 1000);
}

/** Runs start() once the hub has sent the save (straight away on its own). */
export function ready(start) {
  if (!HUB.on) {
    start();
    return;
  }
  let started = false;
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== window.parent || !e.data || typeof e.data.mm !== 'string') return;
    const d = e.data;
    if (d.mm === 'init' && !started) {
      started = true;
      HUB.data = d.data && typeof d.data === 'object' ? Object.assign({}, d.data) : {};
      HUB.muted = !!d.mute;
      HUB.config = d.config && typeof d.config === 'object' ? d.config : {};
      // New levels allowed today (null = no limit) and today's NZ date, from the school's server.
      HUB.newLevels = typeof d.newLevels === 'number' ? d.newLevels : null;
      HUB.today = typeof d.today === 'string' ? d.today : null;
      start();
    } else if (d.mm === 'answer') {
      const r = HUB.asks.get(d.id);
      HUB.asks.delete(d.id);
      if (r) r(d.ok === true);
    } else if (d.mm === 'mute') {
      HUB.muted = !!d.on;
      if (HUB.onMute) HUB.onMute(HUB.muted);
    }
  });
  window.addEventListener('pagehide', () => {
    if (HUB.saveT) flush(true);
  });
  send('hello');
}
