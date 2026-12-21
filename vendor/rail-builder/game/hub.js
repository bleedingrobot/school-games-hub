/**
 * Games Hub bridge (school-games-hub, src/games/rails). When Rail Builder runs in the hub's full-window frame, the
 * pupil's save lives on the school's server: the hub sends it here at start (`init`) and every change goes back
 * (`save`), so a shared iPad never mixes two pupils' railways. The maths moments ask the hub (`ask`), which shows the
 * shared question pop-up and answers right or not (`answer`). Sounds are played by the hub (`sfx`). Same-origin
 * messages only, key `rb`.
 *
 * frame -> hub: hello, save {data, now}, ask {id, what, name}, sfx {name}
 * hub -> frame: init {data, mute, config}, answer {id, ok}, mute {on}
 *
 * Opened on its own (no parent page), it saves on the device and has no maths moments.
 */
export const HUB = {
  on: false,
  /** Every save key and its text (only `rail-builder:` keys). */
  data: {},
  config: { grantsADay: 8, grantGold: 300 },
  muted: false,
};

const pending = new Map();
let nextAsk = 1;

function send(kind, rest = {}) {
  window.parent.postMessage({ rb: kind, ...rest }, window.location.origin);
}

const LOCAL = 'rail-builder:save';

/** Waits for the hub's `init` (in the hub), or reads the device's save (opened on its own). */
export function startHub() {
  if (window.parent === window) {
    try {
      const text = localStorage.getItem(LOCAL);
      if (text) HUB.data[LOCAL] = text;
    } catch { /* no storage: a new railway every time */ }
    return Promise.resolve();
  }
  HUB.on = true;
  return new Promise((resolve) => {
    window.addEventListener('message', (e) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      const d = e.data;
      if (!d || typeof d.rb !== 'string') return;
      if (d.rb === 'init') {
        const data = d.data && typeof d.data === 'object' ? d.data : {};
        HUB.data = Object.fromEntries(Object.entries(data).filter(([k, v]) => k.startsWith('rail-builder:') && typeof v === 'string'));
        const c = d.config || {};
        if (typeof c.grantsADay === 'number') HUB.config.grantsADay = c.grantsADay;
        if (typeof c.grantGold === 'number') HUB.config.grantGold = c.grantGold;
        HUB.muted = d.mute === true;
        resolve();
      } else if (d.rb === 'answer' && typeof d.id === 'number') {
        pending.get(d.id)?.(d.ok === true);
        pending.delete(d.id);
      } else if (d.rb === 'mute') {
        HUB.muted = d.on === true;
      }
    });
    send('hello');
  });
}

/** Keeps the railway: sent to the hub (which saves it on the school's server), or kept on this device. */
export function hubSave(text, now = false) {
  HUB.data[LOCAL] = text;
  if (!HUB.on) {
    try { localStorage.setItem(LOCAL, text); } catch { /* full or blocked: carry on */ }
    return;
  }
  send('save', { data: HUB.data, now });
}

/** The saved railway's text, or null for a new one. */
export const savedText = () => HUB.data[LOCAL] ?? null;

/** Asks the hub for a maths question; true only on a right answer. Opened on its own, there are no moments. */
export function askHub(what, name = null) {
  if (!HUB.on) return Promise.resolve(false);
  const id = nextAsk++;
  return new Promise((resolve) => {
    pending.set(id, resolve);
    send('ask', { id, what, name });
  });
}

/** A sound, played by the hub (it owns the speakers and the sound switch). */
export function sfx(name) {
  if (HUB.on && !HUB.muted) send('sfx', { name });
}

/** Today's date in New Zealand, for the gold deliveries a day. */
export function nzDay(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' }).format(now);
}

/** iPads and phones draw at a lower resolution with smaller shadows, so school tablets keep up. */
export const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
