// Games Hub bridge (not in the original CatDuck Pinball). Inside the hub's page (an iframe) the pupil's save comes from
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
  onLevels: null,
  levelAsks: new Map(),
};

const send = (type, d) => {
  if (!HUB.on) return;
  try {
    window.parent.postMessage(Object.assign({ cd: type }, d || {}), location.origin);
  } catch {
    // The hub went away: nothing to do.
  }
};

/** A maths moment: resolves true after a right answer, false after a wrong one, null after "Not now". On its own: always true. */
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

/** Games Hub: a level cleared. The hub's server keeps it: resolves {ok, levels, why}. On its own: always kept. */
export function sendLevel(table, level, score) {
  return new Promise((res) => {
    if (!HUB.on) {
      res({ ok: true, levels: null });
      return;
    }
    const id = ++HUB.n;
    HUB.levelAsks.set(id, res);
    send('level', { id, table, level, score });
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

/** Runs start() once the hub has sent the save (straight away on its own). */
export function ready(start) {
  if (!HUB.on) {
    start();
    return;
  }
  let started = false;
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== window.parent || !e.data || typeof e.data.cd !== 'string') return;
    const d = e.data;
    if (d.cd === 'init' && !started) {
      started = true;
      HUB.data = d.data && typeof d.data === 'object' ? Object.assign({}, d.data) : {};
      HUB.muted = !!d.mute;
      HUB.config = d.config && typeof d.config === 'object' ? d.config : {};
      start();
    } else if (d.cd === 'answer') {
      const r = HUB.asks.get(d.id);
      HUB.asks.delete(d.id);
      if (r) r(d.closed ? null : d.ok === true);
    } else if (d.cd === 'levelDone') {
      const r = HUB.levelAsks.get(d.id);
      HUB.levelAsks.delete(d.id);
      if (d.levels && typeof d.levels === 'object') HUB.config.levels = d.levels;
      if (r) r({ ok: d.ok === true, levels: HUB.config.levels, why: typeof d.why === 'string' ? d.why : '' });
    } else if (d.cd === 'levels') {
      if (d.levels && typeof d.levels === 'object') HUB.config.levels = d.levels;
      if (HUB.onLevels) HUB.onLevels(HUB.config.levels);
    } else if (d.cd === 'mute') {
      HUB.muted = !!d.on;
      if (HUB.onMute) HUB.onMute(HUB.muted);
    }
  });
  window.addEventListener('pagehide', () => {
    if (HUB.saveT) flush(true);
  });
  send('hello');
}
