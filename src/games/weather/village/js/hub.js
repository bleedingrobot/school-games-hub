/**
 * How Tiny Weather talks to the hub page around it (src/games/weather/WeatherGame.tsx), by postMessage on the same
 * site. The hub page owns everything that counts: the maths questions (made and marked on the server), which forecasts are
 * finished, and the pupil's save (localStorage keys starting `weather.`).
 *
 *   game -> hub  ready | dirty | home | goals | sound {on} | ask {id, kind} | finish {id, level}
 *   hub -> game  pause {on} | sound {on} | maths {done, of} | answer {id, right} | progress {level, leftToday} | finished {id, ok, counted, level, leftToday, why}
 *
 * Opened on its own (no hub around it) every forecast is open and every maths moment says yes, for trying things out.
 */
const parent = window.parent !== window ? window.parent : null;
const waiting = new Map();
const on = {};
let nextId = 1;
const send = (m) => parent && parent.postMessage({ weather: 1, ...m }, location.origin);
const ask = (m, alone) => {
  if (!parent) return Promise.resolve(alone);
  const id = nextId++;
  return new Promise((done) => {
    waiting.set(id, done);
    send({ ...m, id });
  });
};
window.addEventListener('message', (e) => {
  const m = e.data;
  if (e.origin !== location.origin || e.source !== parent || !m || m.weather !== 1) return;
  if (m.type === 'answer' || m.type === 'finished') {
    const done = waiting.get(m.id);
    waiting.delete(m.id);
    if (done) done(m.type === 'answer' ? m.right === true : m);
  } else if (on[m.type]) on[m.type](m);
});
export const HUB = {
  alone: !parent,
  on,
  send,
  maths: (kind) => ask({ type: 'ask', kind }, true),
  finish: (level) => ask({ type: 'finish', level }, null),
};
