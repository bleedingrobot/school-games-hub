// ---------- the hub around the game: how Bite talks to the page it sits in (src/games/bite/BiteGame.tsx) ----------
// By postMessage on the same site. The hub page owns everything that counts: the maths questions (made and marked on the
// server), the count of finished goes and the pupil's save. The game says what happened and gives what a right answer wins.
//
//   game -> hub  { bite: 1, type: 'ready' }              the game is up
//                { type: 'dirty' }                       its save (localStorage bite.*) changed
//                { type: 'phase', playing }              a go is on, or a menu or card is up
//                { type: 'ask', id, kind }               a maths moment: boost, rescue, star, look or double
//                { type: 'finish' }                      a go ended
//                { type: 'home' } / { type: 'goals' }    the menu's Hub and Goals buttons
//                { type: 'sound', on }                   the sound button
//   hub -> game  { type: 'answer', id, right }           the answer to an 'ask'
//                { type: 'pause', on }                   a question or a card is up: the game waits
//                { type: 'sound', on }                   the hub's sound switch
//                { type: 'today', today, newTrays }      the NZ date and today's new trays (null: no limit)
const hub = {
  page: window.parent !== window ? window.parent : null,
  paused: false,
  today: '',
  newTrays: null,
  seq: 1,
  waiting: new Map(),
};
const DEBUG = /[?&]debug\b/.test(location.search);
function hubSend(m) {
  if (hub.page) hub.page.postMessage({ bite: 1, ...m }, location.origin);
}
// a maths moment; true when it was answered right, null when closed with "Not now". On its own (no hub) the answer is no, or yes while testing with ?debug
function hubAsk(kind) {
  if (!hub.page) return Promise.resolve(DEBUG);
  const id = hub.seq++;
  return new Promise((done) => {
    hub.waiting.set(id, done);
    hubSend({ type: 'ask', id, kind });
  });
}
let dirtyT = 0;
function hubDirty() {
  if (!dirtyT)
    dirtyT = setTimeout(() => {
      dirtyT = 0;
      hubSend({ type: 'dirty' });
    }, 600);
}
addEventListener('message', (e) => {
  const m = e.data;
  if (e.origin !== location.origin || !hub.page || e.source !== hub.page || !m || m.bite !== 1) return;
  if (m.type === 'answer') {
    const done = hub.waiting.get(m.id);
    hub.waiting.delete(m.id);
    if (done) done(m.closed ? null : m.right === true); // null: "Not now"
  } else if (m.type === 'pause') hubPause(m.on === true);
  else if (m.type === 'sound') soundSet(m.on === true);
  else if (m.type === 'today') {
    hub.today = String(m.today || '');
    hub.newTrays = typeof m.newTrays === 'number' ? m.newTrays : null;
    renderRoad();
  }
});
