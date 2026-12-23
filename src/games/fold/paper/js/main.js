/** Fold's page: the clock, the controls and the menus. The rules are world.js, the drawing is draw.js. */
import { ANSWERS } from './answers.js';
import * as snd from './audio.js';
import { draw, handleAt, paper, pattern, setup, view } from './draw.js';
import { HUB } from './hub.js';
import { picture } from './pictures.js';
import { BOOKS, ROOMS } from './rooms.js';
import { save, store } from './save.js';
import { FRIENDS, INK, PAPERS, RUN_AFTER, clipsFor, hopTime, parOf } from './things.js';
import { DT, aim, ground, mirror, open, restore, snap, tick } from './world.js';

const $ = (id) => document.getElementById(id);
const touch = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
document.body.classList.toggle('touch', touch);
setup($('cv'));

const LAST = ROOMS.length;
let w = null; // the room on now
let screen = 'map';
let room = 1; // 0 while a Paper Chase is on
let run = null; // { doors, left, most, filled, past }
let bookAt = 0;
let progress = HUB.alone ? { level: LAST, leftToday: null } : { level: 0, leftToday: 0 };
let result = null;
let busy = false;
let hint = false, hopUsed = false, ending = 0, tipFor = 0, falls = 0;
let sparks = [];
const holds = new Set(); // what is over the game: a question, the hub's cards, a tab away
const hold = (why, on) => { if (on) holds.add(why); else holds.delete(why); snd.hush(holds.has('hub') || holds.has('away')); };

const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const show = (id, on) => { $(id).hidden = !on; };
const bitsOf = (id) => save.rooms[id] || 0;
const countStars = (m) => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
const isOpen = (id) => id <= progress.level || (id === progress.level + 1 && id <= LAST && progress.leftToday !== 0);
const bookOf = (id) => Math.floor((id - 1) / 6);
const moveGoal = (id) => parOf(ANSWERS[id - 1].par);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// ---------------------------------------------------------------- cards over the game

function card(html, cls = '') {
  const c = $('card');
  c.className = cls;
  c.innerHTML = html;
  show('cover', true);
  c.scrollTop = 0;
  (c.querySelector('[data-first]') || c.querySelector('button'))?.focus({ preventScroll: true });
}
const closeCard = () => { show('cover', false); $('card').innerHTML = ''; };

// ---------------------------------------------------------------- choosing a room

function goMap(book) {
  screen = 'map'; w = null; run = null; result = null;
  letGo();
  closeCard();
  show('hud', false); show('map', true);
  snd.music('book');
  bookAt = book ?? bookOf(Math.min(LAST, progress.level + 1));
  drawMap();
}

const starsText = (id) => {
  const b = bitsOf(id), C = ROOMS[id - 1].pic;
  return `<span class="stars" aria-label="${countStars(b)} of 3 stars">${[1, 2, 4].map((k) => `<i class="${b & k ? 'got' : ''}">★</i>`).join('')}${C && save.pics.includes(id) ? '<i class="art" title="Picture made whole">🎨</i>' : ''}</span>`;
};
function drawMap() {
  const N = BOOKS[bookAt];
  $('map').style.backgroundImage = `linear-gradient(rgba(6,34,42,.5), rgba(6,34,42,.15) 40%, rgba(6,34,42,.65)), url(art/desks/${N.id}.webp)`;
  $('bookname').textContent = `Book ${bookAt + 1}: ${N.name}`;
  $('purse').textContent = `📎 ${save.clips}   ⭐ ${save.stars}/${LAST * 3}`;
  $('snd').textContent = snd.isOn() ? '🔊' : '🔇';
  document.querySelector('[data-act=prev]').disabled = bookAt === 0;
  document.querySelector('[data-act=next]').disabled = bookAt === BOOKS.length - 1;
  const { level, leftToday } = progress;
  $('rooms').innerHTML = [1, 2, 3, 4, 5, 6].map((n) => {
    const id = bookAt * 6 + n, can = isOpen(id), next = id === level + 1;
    return `<button class="room${can ? '' : ' shut'}${next && can ? ' next' : ''}" data-room="${id}" ${can ? '' : 'disabled'}>
      <span class="num">${can ? id : '🔒'}</span><b>${ROOMS[id - 1].name}</b>${starsText(id)}
      ${next ? `<small>${can ? 'New!' : 'Opens tomorrow'}</small>` : ''}</button>`;
  }).join('');
  $('today').textContent = level >= LAST ? 'Every room is done. How many stars can you get?'
    : leftToday === null ? 'New rooms are open all day today!'
      : leftToday > 0 ? `${plural(leftToday, 'new room')} left today`
        : `Room ${level + 1} opens tomorrow. Go back for more stars, or try Paper Chase!`;
  const fresh = FRIENDS.some((f) => !save.friends.includes(f.id) && level >= f.after);
  const sheet = PAPERS.some((l) => !save.papers.includes(l.id) && l.cost <= save.clips);
  const go = Math.min(LAST, level + 1);
  $('doors').innerHTML = `<button class="btn door" data-act="friends">🦊 Friends${fresh ? '<em>New!</em>' : ''}</button>
    <button class="btn door" data-act="papers">🎁 Papers${sheet ? '<em>New!</em>' : ''}</button>
    <button class="btn door" data-act="pics">🎨 Pictures<small>${save.pictures} of ${ROOMS.filter((r) => r.pic).length}</small></button>
    ${level >= RUN_AFTER ? `<button class="btn door" data-act="run">🖋️ Paper Chase<small>${save.chase ? `Best: ${plural(save.chase, 'door')}` : 'How far can you get?'}</small></button>` : `<button class="btn door" disabled>🔒 Paper Chase<small>After room ${RUN_AFTER}</small></button>`}
    ${level < LAST && isOpen(go) ? `<button class="btn door main" data-room="${go}">▶ Room ${go}</button>` : ''}`;
}

/** The card before a room: the three stars. */
function brief(id) {
  room = id; run = null;
  const R = ROOMS[id - 1], b = bitsOf(id);
  const li = (k, words) => `<li class="${b & k ? 'got' : ''}"><i>★</i> ${words}</li>`;
  card(`<p class="kicker">Book ${bookOf(id) + 1} · Room ${id}</p><h2>${R.name}</h2>
    <ul class="goals">${li(1, 'Get to the red door')}${li(2, 'Catch the hidden star')}${li(4, `Use ${moveGoal(id)} folds or fewer`)}</ul>
    ${R.pic ? `<p class="say">🎨 ${save.pics.includes(id) ? `You made the ${R.pic.name.toLowerCase()} whole!` : 'There is a picture cut in half here. Fold it back together!'}</p>` : ''}
    ${save.times[id] ? `<p class="keys">Your quickest: ${clock(save.times[id] / 1000)}</p>` : ''}
    <div class="btns"><button class="btn" data-act="back">Back</button><button class="btn main" data-act="play" data-first>Start!</button></div>`);
}
const clock = (s) => (s < 60 ? `${s.toFixed(1)} seconds` : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`);

function briefRun() {
  card(`<p class="kicker">Goes on and on</p><h2>Paper Chase</h2><p class="say">Your ink is running out! Every door gives you more, and so does every star.</p>
    <p class="say">${save.chase ? `Your best is <b>${plural(save.chase, 'door')}</b>.` : 'How many doors can you reach?'}</p>
    <div class="btns"><button class="btn" data-act="back">Back</button><button class="btn main" data-act="startrun" data-first>Go!</button></div>`);
}

// ---------------------------------------------------------------- friends, papers and pictures

const inkOf = (canvas, F) => {
  canvas.width = 180; canvas.height = 176;
  const c = canvas.getContext('2d');
  c.translate(92, 160); c.scale(3.2, -3.2);
  paper(c, F);
};
function friends() {
  card(`<h2>Origami friends</h2><p class="kicker">Who walks on the paper?</p><div class="grid">${FRIENDS.map((f) => {
    const mine = save.friends.includes(f.id), ready = !f.after || progress.level >= f.after;
    return `<div class="tile${save.friend === f.id ? ' on' : ''}${mine || ready ? '' : ' shut'}"><canvas data-friend="${f.id}"></canvas><b>${mine || ready ? f.name : '???'}</b>
      ${save.friend === f.id ? '<em>Playing</em>' : mine ? `<button class="btn" data-pick="${f.id}">Choose</button>` : ready ? `<button class="maths small" data-get="${f.id}"><b>Get ${f.name}!</b><span>Maths</span></button>` : `<em>After room ${f.after}</em>`}</div>`;
  }).join('')}</div><div class="btns"><button class="btn main" data-act="back">Done</button></div>`, 'wide');
  for (const c of $('card').querySelectorAll('canvas')) inkOf(c, FRIENDS.find((f) => f.id === c.dataset.friend));
}
async function getFriend(id) {
  const F = FRIENDS.find((x) => x.id === id);
  if (busy || !F || save.friends.includes(id) || progress.level < F.after) return;
  if (await maths('friend')) {
    save.friends.push(id); save.friend = id; store();
    snd.sfx('fanfare'); snd.say('A new origami friend!');
  }
  friends();
}
function papers() {
  card(`<h2>Papers</h2><p class="kicker">📎 ${save.clips} paperclips</p><div class="grid">${PAPERS.map((l) => {
    const mine = save.papers.includes(l.id);
    return `<div class="tile${save.paper === l.id ? ' on' : ''}"><canvas class="swatch" data-sheet="${l.id}" width="240" height="120"></canvas><b>${l.name}</b>
      ${save.paper === l.id ? '<em>In use</em>' : mine ? `<button class="btn" data-paper="${l.id}">Use it</button>` : `<button class="btn" data-buy="${l.id}" ${save.clips < l.cost ? 'disabled' : ''}>📎 ${l.cost}</button>`}</div>`;
  }).join('')}</div><div class="btns"><button class="btn main" data-act="back">Done</button></div>`, 'wide');
  for (const c of $('card').querySelectorAll('canvas')) { const P = PAPERS.find((l) => l.id === c.dataset.sheet); pattern(c.getContext('2d'), P.back ? P : { id: 'own', back: '#ffd84d', mark: '#f2c232' }, 240, 120); }
}
function album() {
  card(`<h2>Split pictures</h2><p class="kicker">Each one is cut in half: part on the front, part on the back. Fold them together!</p><div class="grid">${ROOMS.map((R, i) => (R.pic ? `<div class="tile pic${save.pics.includes(i + 1) ? ' got' : ''}"><canvas data-kind="${R.pic.kind}" width="200" height="176"></canvas><b>${save.pics.includes(i + 1) ? R.pic.name : 'Not whole yet'}</b><em>Room ${i + 1}</em></div>` : '')).join('')}</div><div class="btns"><button class="btn main" data-act="back">Done</button></div>`, 'wide');
  for (const c of $('card').querySelectorAll('canvas')) { const x = c.getContext('2d'); x.translate(100, 88); x.scale(1.8, -1.8); picture(x, c.dataset.kind); }
}

// ---------------------------------------------------------------- maths moments

/** The hub asks the question; true when the answer was right. */
async function maths(kind) {
  if (busy) return false;
  busy = true;
  hold('maths', true);
  const right = await HUB.maths(kind);
  hold('maths', false);
  busy = false;
  letGo(); lastT = performance.now();
  return right;
}

// ---------------------------------------------------------------- playing

function enter(R, id) {
  w = open(R); w.room = id;
  hint = false; ending = 0; falls = 0; sparks = [];
  hot = null; keyMove = false;
  $('where').textContent = run ? plural(run.doors, 'door') : `${id}. ${R.name}`;
  drawHud();
}
function begin() {
  closeCard();
  result = null; screen = 'play';
  show('map', false); show('hud', true); show('ink', !!run);
  document.body.classList.toggle('run', !!run);
  $('pops').innerHTML = '';
  hopUsed = false;
  letGo();
  snd.music(run ? 'run' : 'book');
}
function play() {
  run = null;
  begin();
  enter(ROOMS[room - 1], room);
  tip(ROOMS[room - 1].hint, bitsOf(room) ? 6 : 14);
}
function startRun() {
  room = 0;
  run = { doors: 0, left: INK.start, filled: false, past: [] };
  begin();
  tip('Get to as many doors as you can!', 5);
  snd.say('Off we go!');
  nextDoor();
}
/** Any finished room, either way round, but not one of the last few. */
function nextDoor() {
  const all = ROOMS.map((_, i) => i + 1).filter((id) => id <= Math.max(RUN_AFTER, progress.level));
  const pool = all.filter((id) => !run.past.includes(id)), id = pool[Math.floor(Math.random() * pool.length)];
  run.past = [id, ...run.past].slice(0, Math.min(8, all.length - 1));
  enter(Math.random() < 0.5 ? ROOMS[id - 1] : mirror(ROOMS[id - 1]), id);
}

function tip(text, secs) { $('tip').textContent = text; tipFor = secs; }
function pop(text, cls = '') {
  const p = el(`<div class="pop ${cls}">${text}</div>`);
  $('pops').append(p);
  while ($('pops').children.length > 2) $('pops').firstChild.remove();
  setTimeout(() => p.remove(), 1600);
}
function burst(x, y, colours, n = 22) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 60 + Math.random() * 190; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 90, t: 0.6 + Math.random() * 0.6, c: colours[i % colours.length] }); }
}
const PARTY = ['#ffc21f', '#ff5d4f', '#2fbf6a', '#4f97d9'];

function onEvent(ev) {
  const R = w.R;
  if (ev.e === 'star') { snd.sfx('star'); snd.say('You found the star!'); burst(...ev.at, PARTY); if (run) { run.left = Math.min(INK.most, run.left + INK.star); pop(`+${INK.star} seconds`, 'good'); } else pop('You found the star!', 'good'); }
  else if (ev.e === 'key') { snd.sfx('key'); snd.say('You found the key!'); pop('The door is open!', 'good'); burst(...ev.at, PARTY); }
  else if (ev.e === 'whole') {
    if (save.pics.includes(w.room)) return;
    save.pics.push(w.room); save.clips += 10; store();
    snd.sfx('whole'); snd.say('The picture is whole!'); pop(`${R.pic.name}! +10 📎`, 'good');
    burst(...R.pic.at, PARTY, 50);
  } else if (ev.e === 'lost') {
    falls++;
    snd.sfx('lost'); burst(ev.x, Math.max(10, ev.y + 16), ['#fffdf5', '#ffd84d'], 14);
    pop({ fell: 'Off the page! Back to the start', pins: 'Ouch! Mind the pins', bug: 'Nip! Mind the bug', squash: 'Squashed! Back to the start' }[ev.why], 'bad');
    if (!run && falls % 3 === 0) tip(R.hint, 9);
  } else if (ev.e === 'reset') tip('The paper opened out flat again.', 4);
  else if (ev.e === 'stuck') { snd.sfx('stuck'); if (ev.two && tipFor <= 0) tip('The two folds bumped. Open one out a little.', 4); }
  else if (ev.e === 'won') {
    snd.sfx('won'); burst(ev.at[0], ev.at[1] + 24, PARTY, 40); ending = run ? 0.7 : 1.1;
    if (!run) snd.say(w.room === LAST && progress.level < LAST ? 'You opened the golden door!' : 'Through the door!');
  } else snd.sfx(ev.e);
}

function finished() {
  if (run) {
    run.doors++;
    const more = Math.max(INK.doorLeast, INK.door - INK.doorDrop * run.doors);
    run.left = Math.min(INK.most, run.left + more);
    pop(`Door ${run.doors}! +${Math.round(more)} seconds`, 'good');
    nextDoor();
    return;
  }
  const id = room, had = bitsOf(id);
  const got = 1 | (w.star ? 2 : 0) | (w.moves <= moveGoal(id) ? 4 : 0);
  const ms = Math.round(w.t * 1000), quick = !save.times[id] || ms < save.times[id];
  save.rooms[id] = had | got;
  if (quick) save.times[id] = ms;
  save.moves[id] = Math.min(save.moves[id] || 999, Math.max(1, w.moves));
  save.walked += 1;
  const clips = clipsFor(got, got & ~had);
  save.clips += clips;
  store();
  const li = (k, words) => `<li class="${got & k ? 'got' : ''}"><i>★</i> ${words}</li>`;
  result = { clips, doubled: false, asked: false, id, html: `<p class="kicker">Room ${id} · ${ROOMS[id - 1].name}</p><h2>${id === LAST ? 'The golden door is open!' : 'Through the door!'}</h2>
    <div class="bigstars">${[1, 2, 4].map((b, i) => `<i class="${got & b ? 'got' : ''}" style="animation-delay:${0.15 + i * 0.25}s">★</i>`).join('')}</div>
    <ul class="goals">${li(2, w.star ? 'You caught the hidden star' : 'The hidden star is still there')}${li(4, `You used ${plural(w.moves, 'fold')} (${moveGoal(id)} for a star)`)}</ul>
    <p class="say">Time: ${clock(w.t)}${quick ? ' <b>Your quickest!</b>' : ''}</p>` };
  snd.sfx('fanfare');
  drawResult();
  tellHub(id);
}
/** The server counts a finished room; one sent too soon after the last is sent again. */
async function tellHub(id, tries = 0) {
  const r = await HUB.finish(id);
  if (!r) return;
  progress = { level: r.level, leftToday: r.leftToday, known: true };
  if (r.why === 'soon' && r.level < id && tries < 3) { setTimeout(() => tellHub(id, tries + 1), 4000); return; }
  if (result?.id === id && result.asked) drawResult();
  else if (screen === 'map') drawMap();
}
function endRun() {
  const best = run.doors > save.chase;
  save.chase = Math.max(save.chase, run.doors);
  const clips = run.doors * 4;
  save.clips += clips;
  store();
  snd.sfx('out'); snd.say('Out of ink. What a chase!');
  result = { clips, doubled: false, asked: false, id: 0, html: `<p class="kicker">Paper Chase</p><h2>${plural(run.doors, 'door')}!</h2><p class="say">${best ? 'Your best run yet!' : `Your best is ${plural(save.chase, 'door')}.`}</p>` };
  drawResult();
}
function drawResult() {
  if (screen !== 'play' || !result || busy) return;
  const r = result, next = r.id + 1, canNext = r.id > 0 && next <= LAST && isOpen(next);
  card(`${r.html}<p class="purse">📎 ${r.doubled ? `${r.clips} × 2 = ${r.clips * 2}` : `+${r.clips}`}</p>
    ${r.clips > 0 && !r.asked ? '<button class="maths huge" data-act="double" data-first><b>📎 Double paperclips!</b><span>Maths</span></button><button class="tiny" data-act="nodouble">No thanks</button>'
    : `<div class="btns"><button class="btn" data-act="map">Rooms</button><button class="btn${canNext ? '' : ' main'}" data-act="again" ${canNext ? '' : 'data-first'}>Play again</button>${canNext ? `<button class="btn main" data-room="${next}" data-first>Room ${next} ▶</button>` : ''}</div>`}`);
}

// ---------------------------------------------------------------- the words over the wall

const shown = {};
const put = (id, html) => { if (shown[id] !== html) { shown[id] = html; $(id).innerHTML = html; } };
function drawHud() {
  const goal = run ? 0 : moveGoal(w.room);
  put('count', run ? '' : `<span class="${w.star ? 'got' : ''}">★</span> · <span class="${w.moves > goal ? 'over' : ''}">Folds ${w.moves}/${goal}</span>`);
  $('m-hint').hidden = !!run || hint;
  const m = $('m-hop'), on = w.hop > 0;
  m.hidden = hopUsed && !on; m.disabled = on; m.classList.toggle('running', on);
  put('m-hop', on ? `<b>🦘 ${Math.ceil(w.hop)}</b>` : '<b>🦘 Big Hop</b><span>Maths</span>');
  if (run) {
    const c = $('ink'), s = Math.max(0, run.left);
    c.firstElementChild.style.width = `${Math.min(100, (s / INK.start) * 100)}%`;
    c.lastElementChild.textContent = `🖋️ ${Math.ceil(s)}`;
    c.classList.toggle('low', s < 10);
  }
}

// ---------------------------------------------------------------- the controls

const keys = new Set(), pads = new Set(), drags = new Map();
let hot = null, keyMove = false; // the corner the keys pull, and whether they are moving it now
function letGo() { keys.clear(); pads.clear(); drags.clear(); if (w) w.input.dir = 0; for (const b of document.querySelectorAll('.down')) b.classList.remove('down'); }
const playing = () => screen === 'play' && w && $('cover').hidden && !holds.size;
const jump = () => { if (playing()) w.input.jump = 0.14; };

const KEY = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', Space: 'jump', KeyA: 'a', KeyD: 'd', KeyW: 'w', KeyS: 's' };
window.addEventListener('keydown', (e) => {
  snd.wake();
  if (!playing()) { if (e.code === 'Escape' && $('card').querySelector('[data-act=resume]')) act('resume'); return; }
  const k = KEY[e.code];
  if (k) { e.preventDefault(); if (k === 'jump') { if (!e.repeat) jump(); } else keys.add(k); }
  else if ((e.code === 'KeyQ' || e.code === 'Tab') && w.folds.length > 1) { e.preventDefault(); hot = ((hot ?? 0) + 1) % w.folds.length; }
  else if (e.code === 'KeyP' || e.code === 'Escape') act('pause');
});
window.addEventListener('keyup', (e) => { keys.delete(KEY[e.code]); });
window.addEventListener('blur', letGo);

function moveByKeys() {
  const dx = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0), dy = (keys.has('s') ? 1 : 0) - (keys.has('w') ? 1 : 0);
  if (!dx && !dy) { keyMove = false; return; }
  const h = w.folds[hot ?? 0];
  if (!h) return;
  hot ??= 0;
  const sp = 320 * DT;
  if (!keyMove) { h.want = [...h.at]; keyMove = true; w.moves++; }
  aim(w, h, h.want[0] + dx * sp, h.want[1] - dy * sp);
}

const cv = $('cv');
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); snd.wake();
  if (!playing()) return;
  const taken = new Set([...drags.values()].map((d) => d.h));
  let best = null, far = 1e9;
  for (const h of w.folds) { if (taken.has(h)) continue; const q = handleAt(h), d = Math.hypot(q[0] - e.clientX, q[1] - e.clientY); if (d < far) { far = d; best = h; } }
  if (!best) return;
  hot = w.folds.indexOf(best);
  drags.set(e.pointerId, { h: best, w, x: e.clientX, y: e.clientY, at: [...best.at], counted: false });
  try { cv.setPointerCapture(e.pointerId); } catch { /* a made-up tap */ }
});
cv.addEventListener('pointermove', (e) => {
  const d = drags.get(e.pointerId);
  if (!d || d.w !== w || !playing()) return;
  const dx = e.clientX - d.x, dy = e.clientY - d.y, K = view.K;
  if (!d.counted) { if (Math.hypot(dx, dy) < 5) return; d.counted = true; w.moves++; }
  aim(w, d.h, d.at[0] + dx / K, d.at[1] - dy / K);
});
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, (e) => drags.delete(e.pointerId));

const press = (id, down, up) => {
  const b = $(id);
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); snd.wake(); down(); b.classList.add('down'); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => { up(); b.classList.remove('down'); });
};
press('b-left', () => pads.add('left'), () => pads.delete('left'));
press('b-right', () => pads.add('right'), () => pads.delete('right'));
press('b-jump', jump, () => {});
document.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------------------------------------------------------------- buttons

async function act(a) {
  if (busy) return;
  snd.sfx('click');
  if (a === 'home') HUB.send({ type: 'home' });
  else if (a === 'goals') HUB.send({ type: 'goals' });
  else if (a === 'sound') { snd.setOn(!snd.isOn()); drawMap(); HUB.send({ type: 'sound', on: snd.isOn() }); }
  else if (a === 'prev' || a === 'next') { bookAt = Math.max(0, Math.min(BOOKS.length - 1, bookAt + (a === 'next' ? 1 : -1))); drawMap(); }
  else if (a === 'back') { closeCard(); drawMap(); }
  else if (a === 'map') goMap(room ? bookOf(room) : undefined);
  else if (a === 'friends') friends();
  else if (a === 'papers') papers();
  else if (a === 'pics') album();
  else if (a === 'run') briefRun();
  else if (a === 'startrun') startRun();
  else if (a === 'play') play();
  else if (a === 'again') { if (room) play(); else startRun(); }
  else if (a === 'pause' && playing() && !w.won) card(`<h2>Paused</h2><p class="say">${run ? 'Your ink waits for you.' : w.R.hint}</p>
    <p class="keys">${touch ? 'Use the buttons to walk and jump. Drag anywhere on the paper to pull the corner.' : `Arrow keys walk and jump. Drag the corner with the mouse, or use W, A, S and D.${w.folds.length > 1 ? ' Q picks the other corner.' : ''}`}</p>
    <div class="btns"><button class="btn" data-act="map">Leave</button><button class="btn" data-act="again">Start again</button><button class="btn main" data-act="resume" data-first>Carry on</button></div>`);
  else if (a === 'resume') { closeCard(); lastT = performance.now(); }
  else if (a === 'hint' && playing() && !run) { if (await maths('hint')) { hint = true; snd.say('A bright idea!'); tip('Pull the corners to the yellow rings, in order.', 8); } }
  else if (a === 'hop' && playing() && !hopUsed) { if (await maths('hop')) { w.hop = hopTime; snd.sfx('hop'); snd.say('Big Hop!'); } hopUsed = true; }
  else if (a === 'refill') { run.filled = true; if (await maths('ink')) { closeCard(); run.left = INK.refill; snd.say('Full of ink again!'); } else endRun(); }
  else if (a === 'norefill') { run.filled = true; endRun(); }
  else if (a === 'double') { const r = result; if (await maths('bonus')) { r.doubled = true; save.clips += r.clips; store(); snd.sfx('buy'); } r.asked = true; if (result === r) drawResult(); }
  else if (a === 'nodouble') { result.asked = true; drawResult(); }
}
document.addEventListener('click', (e) => {
  snd.wake();
  const b = e.target.closest('button');
  if (!b || b.disabled || busy) return;
  const d = b.dataset, L = PAPERS.find((l) => l.id === d.buy);
  if (d.act) act(d.act);
  else if (d.room) { snd.sfx('click'); const id = Number(d.room); if (screen !== 'map') goMap(bookOf(id)); brief(id); }
  else if (d.pick) { save.friend = d.pick; store(); snd.sfx('buy'); friends(); }
  else if (d.get) getFriend(d.get);
  else if (d.paper) { save.paper = d.paper; store(); snd.sfx('buy'); papers(); }
  else if (L && save.clips >= L.cost && !save.papers.includes(L.id)) { save.clips -= L.cost; save.papers.push(L.id); save.paper = L.id; store(); snd.sfx('buy'); papers(); }
});

// ---------------------------------------------------------------- the hub

HUB.on.pause = (m) => { hold('hub', m.on === true); lastT = performance.now(); };
HUB.on.sound = (m) => { snd.setOn(m.on === true); if (screen === 'map') drawMap(); };
HUB.on.maths = (m) => { $('goals').textContent = `Goals ${m.done}/${m.of}`; };
HUB.on.progress = (m) => {
  const first = !progress.known;
  progress = { level: m.level, leftToday: m.leftToday, known: true };
  if (screen !== 'map') return;
  if (first) bookAt = bookOf(Math.min(LAST, m.level + 1));
  drawMap();
};
document.addEventListener('visibilitychange', () => { if (document.hidden) act('pause'); hold('away', document.hidden); });

// ---------------------------------------------------------------- the clock

let lastT = performance.now(), left = 0, now = 0, stopped = false, stepT = 0;
function step() {
  const p = w.p;
  if (ending > 0) { ending -= DT; if (ending <= 0) finished(); return; }
  if (keys.size || keyMove) moveByKeys();
  w.input.dir = (keys.has('right') || pads.has('right') ? 1 : 0) - (keys.has('left') || pads.has('left') ? 1 : 0);
  const was = w.folds.map((f) => f.at);
  tick(w);
  snd.rustle(Math.max(...w.folds.map((f, i) => Math.hypot(f.at[0] - was[i][0], f.at[1] - was[i][1]))));
  if (w.input.dir && p.air === 0 && (stepT += DT) > 0.2) { stepT = 0; snd.sfx('step'); }
  for (const ev of w.events.splice(0)) onEvent(ev);
  if (run) {
    run.left -= DT;
    if (run.left <= 0 && ending <= 0) {
      letGo();
      if (run.filled) endRun();
      else card(`<h2>The ink is running out!</h2><p class="say">You reached ${plural(run.doors, 'door')}. One right answer fills it up.</p><button class="maths huge" data-act="refill" data-first><b>🖋️ Fill it up!</b><span>Maths</span></button><button class="tiny" data-act="norefill">No thanks</button>`);
    }
  }
}
function advance(dt) {
  now += dt;
  const live = playing();
  if (live) {
    if (tipFor > 0 && (tipFor -= dt) <= 0) $('tip').textContent = '';
    left = Math.min(0.1, left + dt);
    while (left >= DT && playing()) { step(); left -= DT; }
  }
  for (const s of sparks) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy -= 420 * dt; }
  sparks = sparks.filter((s) => s.t > 0);
}
function render() {
  draw(w, { book: bookOf(w.room), paper: save.paper, friend: save.friend, now, hint, hot: hot ?? undefined, held: drags.size > 0 || keyMove, sparks });
  drawHud();
}
function frame(time) {
  if (!stopped) {
    const dt = Math.min(0.1, Math.max(0, (time - lastT) / 1000));
    lastT = time;
    if (screen === 'play' && w) { advance(dt); if (w && screen === 'play') render(); }
  }
  requestAnimationFrame(frame);
}

if (/[?&]debug/.test(location.search) || sessionStorage.getItem('fold-test') === '1') {
  window.__fold = { view, get w() { return w; }, get run() { return run; }, get progress() { return progress; }, ANSWERS, ROOMS, save, aim, g: ground, act, brief, step, render, advance, open, restore, snap, set stopped(v) { stopped = v; }, set moves(v) { w.moves = v; }, enter };
}
goMap();
document.fonts?.load('800 20px Grandstander').catch(() => {});
show('loading', false);
HUB.send({ type: 'ready' });
requestAnimationFrame(frame);
