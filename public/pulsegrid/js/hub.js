/* =========================================================================
   hub.js — the Games Hub bridge (not in the original PULSEGRID).

   When Pulse Grid runs inside the hub's page (an iframe), the pupil's save
   (best scores, stars, what's bought) comes from the hub, which keeps it on
   the school's server so a shared iPad never mixes two pupils' games. Every
   change goes back to it, and the maths moments ask the hub for a question
   (the hub's server makes and marks it). Messages go to and come from the
   same origin only. Opened on its own, the game plays as the original did,
   on this browser's storage, and every maths moment simply says yes.
   ========================================================================= */

const H = {
  on: window.parent !== window,
  data: null,
  asks: new Map(),
  n: 0,
  saveT: 0,
  muted: false,
  start: null,
  onMute: null,
  config: {},
  turns: null, // songs allowed today (null = no limit)
  today: null, // today's NZ date from the school's server
};

function send(type, d) {
  if (!H.on) return;
  try { window.parent.postMessage(Object.assign({ pg: type }, d || {}), location.origin); } catch { /* nothing */ }
}

/** A maths moment: resolves true after a right answer, false after a wrong one, null after "Not now". */
export function ask(what, extra) {
  return new Promise((res) => {
    if (!H.on) { res(true); return; }
    const id = ++H.n;
    H.asks.set(id, res);
    send('ask', Object.assign({ id, what }, extra || {}));
  });
}

/** Sends the save to the hub; now=true straight away (a reward), else a moment after the last change. */
export function flush(now) {
  clearTimeout(H.saveT);
  H.saveT = 0;
  if (H.data) send('save', { data: H.data, now: !!now });
}

export function changed(data, now) {
  if (!H.on) return;
  H.data = data;
  if (now) { flush(true); return; }
  clearTimeout(H.saveT);
  H.saveT = setTimeout(() => flush(false), 1000);
}

/** Runs f once the hub has sent the save (straight away when played on its own). */
export function ready(f) {
  if (!H.on) { f(); return; }
  H.start = f;
  send('hello');
}

window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.source !== window.parent || !e.data || typeof e.data.pg !== 'string') return;
  const d = e.data;
  if (d.pg === 'init' && H.start) {
    H.data = d.data && typeof d.data === 'object' ? d.data : null;
    H.muted = !!d.mute;
    H.config = d.config && typeof d.config === 'object' ? d.config : {};
    // Games Hub: songs allowed today (null = no limit) and today's NZ date, from the school's server.
    H.turns = typeof d.turns === 'number' ? d.turns : null;
    H.today = typeof d.today === 'string' ? d.today : null;
    const f = H.start;
    H.start = null;
    f();
  } else if (d.pg === 'answer') {
    const r = H.asks.get(d.id);
    H.asks.delete(d.id);
    if (r) r(d.later === true ? null : d.ok === true);
  } else if (d.pg === 'mute') {
    H.muted = !!d.on;
    if (H.onMute) H.onMute(H.muted);
  }
});
window.addEventListener('pagehide', () => { if (H.saveT) flush(true); });

export const HUB = H;
