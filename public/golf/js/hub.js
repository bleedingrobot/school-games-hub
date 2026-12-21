// ---------- Games Hub bridge (not in the original Pocket Links) ----------
// When Mini Golf runs inside the hub's page (an iframe), the pupil's save comes from the hub (it keeps it on the school's
// server, so a shared iPad never mixes two pupils' records), every change goes back to it, the maths moments ask the hub
// for a question (the hub's server makes and marks it), and a finished round is told to the hub. Messages go to and come
// from the same origin only. Opened on its own, the game plays as the original did, with this browser's storage.

const on = window.parent !== window;
const asks = new Map();
let n = 0;
let saveT = 0;
let start = null;
let muteFn = null;

export const HUB = {
  on,
  /** The pupil's save: plain values only. */
  data: {},
  muted: false,
};

function send(type, d) {
  if (!on) return;
  try { window.parent.postMessage(Object.assign({ mg: type }, d || {}), location.origin); } catch { /* the hub is gone */ }
}

/** A maths moment: resolves true after a right answer, false after a wrong one or "Not now". Played on its own: always true. */
export function ask(what, extra) {
  return new Promise((res) => {
    if (!on) { res(true); return; }
    const id = ++n;
    asks.set(id, res);
    send('ask', Object.assign({ id, what }, extra || {}));
  });
}

/** The save goes to the hub a moment after it changes (now = true: straight away, for a finished round or a reward). */
export function changed(now) {
  if (!on) return;
  clearTimeout(saveT);
  const flush = () => { saveT = 0; send('save', { data: Object.assign({}, HUB.data), now: !!now }); };
  if (now) flush(); else saveT = setTimeout(flush, 1000);
}

/** All nine holes played (the hub's server counts it for quests and achievements). */
export function roundDone() { send('round'); }

export function onMute(f) { muteFn = f; }

/** The game starts once the hub has sent the save (on its own: straight away). */
export function ready(f) {
  if (!on) { f(); return; }
  start = f;
  send('hello');
}

window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.source !== window.parent || !e.data || typeof e.data.mg !== 'string') return;
  const d = e.data;
  if (d.mg === 'init' && start) {
    HUB.data = d.data && typeof d.data === 'object' ? Object.assign({}, d.data) : {};
    HUB.muted = !!d.mute;
    const f = start;
    start = null;
    f();
  } else if (d.mg === 'answer') {
    const r = asks.get(d.id);
    asks.delete(d.id);
    if (r) r(d.ok === true);
  } else if (d.mg === 'mute') {
    HUB.muted = !!d.on;
    if (muteFn) muteFn(HUB.muted);
  }
});

window.addEventListener('pagehide', () => { if (saveT) changed(true); });
