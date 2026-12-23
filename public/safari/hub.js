// Games Hub bridge (not in the original Snap Safari; copied from public/cranky/hub.js as a plain script). Inside the hub's
// page (an iframe) the pupil's save comes from the hub (kept on the school's server, so a shared iPad never mixes two
// pupils' stars), every change goes back to it, and the maths moments ask the hub for a question (the hub's server makes
// and marks it). Messages go to and come from the same origin only. Opened on its own, the game plays as the original
// did, on this browser's storage, and every maths moment simply says yes.

const HUB = {
  on: window.parent !== window,
  data: {},
  asks: new Map(),
  n: 0,
  saveT: 0,
  muted: false,
  onMute: null,
  newAnimals: null, // new animals allowed today (null: no limit), from the school's server
  today: null,
};

function hubSend(type, d) {
  if (!HUB.on) return;
  try {
    window.parent.postMessage(Object.assign({ sf: type }, d || {}), location.origin);
  } catch (e) {
    // The hub went away: nothing to do.
  }
}

/** A maths moment: resolves true after a right answer, false after a wrong one or "Not now". On its own: always true. */
function hubAsk(what, extra) {
  return new Promise((res) => {
    if (!HUB.on) { res(true); return; }
    const id = ++HUB.n;
    HUB.asks.set(id, res);
    hubSend("ask", Object.assign({ id, what }, extra || {}));
  });
}

/** Reads one saved value (text), from the hub's save or, on its own, this browser. */
function hubLoad(key) {
  if (HUB.on) return typeof HUB.data[key] === "string" ? HUB.data[key] : null;
  try { return window.localStorage.getItem(key); } catch (e) { return null; }
}

function hubFlush(now) {
  clearTimeout(HUB.saveT);
  HUB.saveT = 0;
  hubSend("save", { data: Object.assign({}, HUB.data), now: !!now });
}

/** Keeps one value; the hub gets it a moment later (now=true: straight away, e.g. a new star). */
function hubStore(key, value, now) {
  const text = String(value);
  if (!HUB.on) {
    try { window.localStorage.setItem(key, text); } catch (e) { /* private window: this visit only */ }
    return;
  }
  HUB.data[key] = text;
  if (now) hubFlush(true);
  else { clearTimeout(HUB.saveT); HUB.saveT = setTimeout(() => hubFlush(false), 1000); }
}

/** Runs start() once the hub has sent the save (straight away on its own). */
function hubReady(start) {
  if (!HUB.on) { start(); return; }
  let started = false;
  window.addEventListener("message", (e) => {
    if (e.origin !== location.origin || e.source !== window.parent || !e.data || typeof e.data.sf !== "string") return;
    const d = e.data;
    if (d.sf === "init" && !started) {
      started = true;
      HUB.data = d.data && typeof d.data === "object" ? Object.assign({}, d.data) : {};
      HUB.muted = !!d.mute;
      HUB.newAnimals = typeof d.newAnimals === "number" ? d.newAnimals : null;
      HUB.today = typeof d.today === "string" ? d.today : null;
      start();
    } else if (d.sf === "answer") {
      const r = HUB.asks.get(d.id);
      HUB.asks.delete(d.id);
      HUB.closed = d.closed === true; // "Not now": the gold button stays
      if (r) r(d.ok === true);
    } else if (d.sf === "mute") {
      HUB.muted = !!d.on;
      if (HUB.onMute) HUB.onMute(HUB.muted);
    }
  });
  window.addEventListener("pagehide", () => { if (HUB.saveT) hubFlush(true); });
  hubSend("hello");
}
