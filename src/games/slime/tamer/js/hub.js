/**
 * School Games Hub: how the game talks to the hub page around it (src/games/slime/SlimeGame.tsx), by postMessage on the
 * same site. The hub page owns everything that counts: the maths questions (made and marked on the server), which floors
 * are finished, and the pupil's save (localStorage keys starting `slime.`).
 *
 *   game -> hub  ready | dirty | home | goals | sound {on} | say {text} | ask {id, kind} | finish {id, level}
 *   hub -> game  pause {on} | sound {on} | maths {done, of} | answer {id, right} | progress {level, leftToday}
 *                | finished {id, ok, counted, level, leftToday, why}
 *
 * Opened on its own (no hub around it) every floor opens in order and every maths moment says yes, for trying things out.
 */
const parent = window.parent !== window ? window.parent : null;
const waiting = new Map();
let nextId = 1;
const send = (m) => { if (parent) parent.postMessage({ slime: 1, ...m }, location.origin); };
const request = (m) => new Promise((done) => {
  const id = nextId++;
  waiting.set(id, done);
  send({ ...m, id });
});
export const HUB = {
  alone: !parent,
  on: {},
  send,
  /** A maths moment: power, treat, rescue, fuse or chest. True when it was answered right. */
  maths: (kind) => (parent ? request({ type: 'ask', kind }) : Promise.resolve(true)),
  /** A step of the road is finished. Null when there is no hub. */
  finish: (level) => (parent ? request({ type: 'finish', level }) : Promise.resolve(null)),
};
window.addEventListener('message', (e) => {
  const m = e.data;
  if (e.origin !== location.origin || e.source !== parent || !m || m.slime !== 1) return;
  if (m.type === 'answer' || m.type === 'finished') {
    const done = waiting.get(m.id);
    waiting.delete(m.id);
    if (done) done(m.type === 'answer' ? m.right === true : m);
  } else if (HUB.on[m.type]) HUB.on[m.type](m);
});
