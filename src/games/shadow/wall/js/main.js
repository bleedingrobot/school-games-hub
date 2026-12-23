/** Shadow Shift's page: the clock, the controls and the menus. The rules are world.js, the drawing is draw.js. */
import { ANSWERS } from './answers.js';
import * as snd from './audio.js';
import { X, draw, handleAt, paper, setup, view } from './draw.js';
import { HUB } from './hub.js';
import { NIGHTS, ROOMS } from './rooms.js';
import { save, store } from './save.js';
import { SHAPES } from './shapes.js';
import { CANDLE, FRIENDS, LAMPS, RUN_AFTER, beamsFor, lightOf, moonTime, parOf } from './things.js';
import { DT, aim, ground, mirror, open, tick } from './world.js';

const $ = (id) => document.getElementById(id);
const touch = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
document.body.classList.toggle('touch', touch);
setup($('cv'));

const LAST = ROOMS.length;
let w = null; // the room on now
let screen = 'map';
let room = 1; // 0 while a Candle Run is on
let run = null; // { doors, left, most, relit, past }
let nightAt = 0;
let progress = HUB.alone ? { level: LAST, leftToday: null } : { level: 0, leftToday: 0 };
let result = null;
let busy = false;
let hint = false, moonUsed = false, ending = 0, tipFor = 0, falls = 0;
let sparks = [];
const holds = new Set(); // what is over the game: a question, the hub's cards, a tab away
const hold = (why, on) => { if (on) holds.add(why); else holds.delete(why); snd.hush(holds.has('hub') || holds.has('away')); };

const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const show = (id, on) => { $(id).hidden = !on; };
const bitsOf = (id) => save.rooms[id] || 0;
const countStars = (m) => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
const isOpen = (id) => id <= progress.level || (id === progress.level + 1 && id <= LAST && progress.leftToday !== 0);
const nightOf = (id) => Math.floor((id - 1) / 6);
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

function goMap(night) {
  screen = 'map'; w = null; run = null; result = null;
  letGo();
  closeCard();
  show('hud', false); show('map', true);
  snd.slide(0, 0); snd.music('night');
  nightAt = night ?? nightOf(Math.min(LAST, progress.level + 1));
  drawMap();
}

const starsText = (id) => {
  const b = bitsOf(id), C = ROOMS[id - 1].chalk;
  return `<span class="stars" aria-label="${countStars(b)} of 3 stars">${[1, 2, 4].map((k) => `<i class="${b & k ? 'got' : ''}">★</i>`).join('')}${C && save.chalk.includes(id) ? '<i class="art" title="Drawing found">🎨</i>' : ''}</span>`;
};
function drawMap() {
  const N = NIGHTS[nightAt];
  $('map').style.backgroundImage = `linear-gradient(rgba(36,16,47,.5), rgba(36,16,47,.2) 40%, rgba(36,16,47,.7)), url(art/walls/${N.id}.webp)`;
  $('nightname').textContent = `Night ${nightAt + 1}: ${N.name}`;
  $('purse').textContent = `🌙 ${save.beams}   ⭐ ${save.stars}/${LAST * 3}`;
  $('snd').textContent = snd.isOn() ? '🔊' : '🔇';
  document.querySelector('[data-act=prev]').disabled = nightAt === 0;
  document.querySelector('[data-act=next]').disabled = nightAt === NIGHTS.length - 1;
  const { level, leftToday } = progress;
  $('rooms').innerHTML = [1, 2, 3, 4, 5, 6].map((n) => {
    const id = nightAt * 6 + n, can = isOpen(id), next = id === level + 1;
    return `<button class="room${can ? '' : ' shut'}${next && can ? ' next' : ''}" data-room="${id}" ${can ? '' : 'disabled'}>
      <span class="num">${can ? id : '🔒'}</span><b>${ROOMS[id - 1].name}</b>${starsText(id)}
      ${next ? `<small>${can ? 'New!' : 'Opens tomorrow'}</small>` : ''}</button>`;
  }).join('');
  $('today').textContent = level >= LAST ? 'Every room is done. How many stars can you get?'
    : leftToday === null ? 'New rooms are open all day today!'
      : leftToday > 0 ? `${plural(leftToday, 'new room')} left today`
        : `Room ${level + 1} opens tomorrow. Go back for more stars, or try Candle Run!`;
  const fresh = FRIENDS.some((f) => !save.friends.includes(f.id) && level >= f.after);
  const lamp = LAMPS.some((l) => !save.lamps.includes(l.id) && l.cost <= save.beams);
  const go = Math.min(LAST, level + 1);
  $('doors').innerHTML = `<button class="btn door" data-act="friends">🧍 Friends${fresh ? '<em>New!</em>' : ''}</button>
    <button class="btn door" data-act="lamps">🏮 Lamps${lamp ? '<em>New!</em>' : ''}</button>
    <button class="btn door" data-act="chalk">🎨 Drawings<small>${save.drawings} of ${ROOMS.filter((r) => r.chalk).length}</small></button>
    ${level >= RUN_AFTER ? `<button class="btn door" data-act="run">🕯️ Candle Run<small>${save.candle ? `Best: ${plural(save.candle, 'door')}` : 'How far can you get?'}</small></button>` : `<button class="btn door" disabled>🔒 Candle Run<small>After room ${RUN_AFTER}</small></button>`}
    ${level < LAST && isOpen(go) ? `<button class="btn door main" data-room="${go}">▶ Room ${go}</button>` : ''}`;
}

/** The card before a room: the three stars. */
function brief(id) {
  room = id; run = null;
  const R = ROOMS[id - 1], b = bitsOf(id);
  const li = (k, words) => `<li class="${b & k ? 'got' : ''}"><i>★</i> ${words}</li>`;
  card(`<p class="kicker">Night ${nightOf(id) + 1} · Room ${id}</p><h2>${R.name}</h2>
    <ul class="goals">${li(1, 'Get to the red door')}${li(2, 'Catch the hidden star')}${li(4, `Move the light ${moveGoal(id)} times or fewer`)}</ul>
    ${R.chalk ? `<p class="say">🎨 ${save.chalk.includes(id) ? `You found the ${R.chalk.name.toLowerCase()} drawing!` : 'There is a chalk drawing here. Make a shadow fit it!'}</p>` : ''}
    ${save.times[id] ? `<p class="keys">Your quickest: ${clock(save.times[id] / 1000)}</p>` : ''}
    <div class="btns"><button class="btn" data-act="back">Back</button><button class="btn main" data-act="play" data-first>Lights on!</button></div>`);
}
const clock = (s) => (s < 60 ? `${s.toFixed(1)} seconds` : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`);

function briefRun() {
  card(`<p class="kicker">Goes on and on</p><h2>Candle Run</h2><p class="say">Your candle is burning down! Every door gives you more time, and so does every star.</p>
    <p class="say">${save.candle ? `Your best is <b>${plural(save.candle, 'door')}</b>.` : 'How many doors can you reach?'}</p>
    <div class="btns"><button class="btn" data-act="back">Back</button><button class="btn main" data-act="startrun" data-first>Light it!</button></div>`);
}

// ---------------------------------------------------------------- friends, lamps and drawings

const inkOf = (canvas, F) => {
  canvas.width = 180; canvas.height = 176;
  const c = canvas.getContext('2d');
  c.translate(90, 164); c.scale(2.9, 2.9);
  paper(c, F);
};
function friends() {
  card(`<h2>Paper friends</h2><p class="kicker">Who walks on the shadows?</p><div class="grid">${FRIENDS.map((f) => {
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
    snd.sfx('fanfare'); snd.say('A new paper friend!');
  }
  friends();
}
function lamps() {
  card(`<h2>Lamps</h2><p class="kicker">🌙 ${save.beams} moonbeams</p><div class="grid">${LAMPS.map((l) => {
    const c = l.light ?? [lightOf('party', 0)[1], lightOf('party', 4)[1], lightOf('party', 8)[1], lightOf('party', 12)[1]];
    const mine = save.lamps.includes(l.id);
    return `<div class="tile${save.lamp === l.id ? ' on' : ''}"><div class="glow" style="background:radial-gradient(circle at 50% 100%, ${c[0]}, ${c[1]} 35%, ${c[2]} 72%, ${c[3]})"></div><b>${l.name}</b>
      ${save.lamp === l.id ? '<em>Shining</em>' : mine ? `<button class="btn" data-lamp="${l.id}">Use it</button>` : `<button class="btn" data-buy="${l.id}" ${save.beams < l.cost ? 'disabled' : ''}>🌙 ${l.cost}</button>`}</div>`;
  }).join('')}</div><div class="btns"><button class="btn main" data-act="back">Done</button></div>`, 'wide');
}
function album() {
  const tiles = ROOMS.map((R, i) => {
    if (!R.chalk) return '';
    const id = i + 1, got = save.chalk.includes(id), pts = SHAPES[R.toys[R.chalk.toy ?? 0].k];
    const us = pts.map((p) => p[0]), vs = pts.map((p) => p[1]), x0 = Math.min(...us) - 5, y1 = Math.max(...vs) + 5;
    return `<div class="tile chalk${got ? ' got' : ''}"><svg viewBox="${x0} ${-y1} ${Math.max(...us) - x0 + 5} ${y1 - Math.min(...vs) + 5}" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M${pts.map(([u, v]) => `${u} ${-v}`).join('L')}z"/></svg><b>${got ? R.chalk.name : 'Not found yet'}</b><em>Room ${id}</em></div>`;
  }).join('');
  card(`<h2>Chalk drawings</h2><p class="kicker">Make a shadow fit the chalk line and the drawing comes to life.</p><div class="grid">${tiles}</div><div class="btns"><button class="btn main" data-act="back">Done</button></div>`, 'wide');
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
  show('map', false); show('hud', true); show('candle', !!run);
  document.body.classList.toggle('run', !!run);
  $('pops').innerHTML = '';
  moonUsed = false;
  letGo();
  snd.music(run ? 'run' : 'night');
}
function play() {
  run = null;
  begin();
  enter(ROOMS[room - 1], room);
  tip(ROOMS[room - 1].hint, bitsOf(room) ? 6 : 14);
}
function startRun() {
  room = 0;
  run = { doors: 0, left: CANDLE.start, relit: false, past: [] };
  begin();
  tip('Get to as many doors as you can!', 5);
  snd.say('The candle is lit!');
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
const PARTY = ['#ffc21f', '#fff3e2', '#ff8a5a', '#8fd3dc'];

function onEvent(ev) {
  const p = w.p, R = w.R;
  if (ev.e === 'star') { snd.sfx('star'); snd.say('You found the star!'); burst(...R.star, PARTY); if (run) { run.left = Math.min(CANDLE.most, run.left + CANDLE.star); pop(`+${CANDLE.star} seconds`, 'good'); } else pop('You found the star!', 'good'); }
  else if (ev.e === 'key') { snd.sfx('key'); snd.say('You found the key!'); pop('The door is open!', 'good'); burst(...R.key, PARTY); }
  else if (ev.e === 'chalk') {
    if (save.chalk.includes(w.room)) return;
    save.chalk.push(w.room); save.beams += 10; store();
    snd.sfx('chalk'); snd.say('The drawing came to life!'); pop(`${R.chalk.name}! +10 🌙`, 'good');
    burst(R.chalk.lamp[0], 130, PARTY, 50);
  } else if (ev.e === 'lost') {
    falls++;
    snd.sfx('lost'); burst(ev.x, ev.y + 20, ['#fffaf0', '#e5d3cf'], 14);
    pop(R.wet && ev.y < 24 ? 'Splash! Paper hates water' : R.moths ? 'Nibble! Mind the moth' : 'Squashed! Back to the start', 'bad');
    if (!run && falls % 3 === 0) tip(R.hint, 9);
  } else if (ev.e === 'reset') tip('The lamp went back to where it began.', 4);
  else if (ev.e === 'won') {
    snd.sfx('won'); burst(p.x, p.y + 24, PARTY, 40); ending = run ? 0.7 : 1.1;
    if (!run) snd.say(w.room === LAST && progress.level < LAST ? 'You opened the moon door!' : 'Through the door!');
  } else snd.sfx(ev.e);
}

function finished() {
  if (run) {
    run.doors++;
    const more = Math.max(CANDLE.doorLeast, CANDLE.door - CANDLE.doorDrop * run.doors);
    run.left = Math.min(CANDLE.most, run.left + more);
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
  const beams = beamsFor(got, got & ~had);
  save.beams += beams;
  store();
  const li = (k, words) => `<li class="${got & k ? 'got' : ''}"><i>★</i> ${words}</li>`;
  result = { beams, doubled: false, asked: false, id, html: `<p class="kicker">Room ${id} · ${ROOMS[id - 1].name}</p><h2>${id === LAST ? 'The moon door is open!' : 'Through the door!'}</h2>
    <div class="bigstars">${[1, 2, 4].map((b, i) => `<i class="${got & b ? 'got' : ''}" style="animation-delay:${0.15 + i * 0.25}s">★</i>`).join('')}</div>
    <ul class="goals">${li(2, w.star ? 'You caught the hidden star' : 'The hidden star is still there')}${li(4, `You moved the light ${plural(w.moves, 'time')} (${moveGoal(id)} for a star)`)}</ul>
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
  const best = run.doors > save.candle;
  save.candle = Math.max(save.candle, run.doors);
  const beams = run.doors * 4;
  save.beams += beams;
  store();
  snd.sfx('out'); snd.say('The candle went out. What a run!');
  result = { beams, doubled: false, asked: false, id: 0, html: `<p class="kicker">Candle Run</p><h2>${plural(run.doors, 'door')}!</h2><p class="say">${best ? 'Your best run yet!' : `Your best is ${plural(save.candle, 'door')}.`}</p>` };
  drawResult();
}
function drawResult() {
  if (screen !== 'play' || !result || busy) return;
  const r = result, next = r.id + 1, canNext = r.id > 0 && next <= LAST && isOpen(next);
  card(`${r.html}<p class="purse">🌙 ${r.doubled ? `${r.beams} × 2 = ${r.beams * 2}` : `+${r.beams}`}</p>
    ${r.beams > 0 && !r.asked ? '<button class="maths huge" data-act="double" data-first><b>🌙 Double moonbeams!</b><span>Maths</span></button><button class="tiny" data-act="nodouble">No thanks</button>'
    : `<div class="btns"><button class="btn" data-act="map">Rooms</button><button class="btn${canNext ? '' : ' main'}" data-act="again" ${canNext ? '' : 'data-first'}>Play again</button>${canNext ? `<button class="btn main" data-room="${next}" data-first>Room ${next} ▶</button>` : ''}</div>`}`);
}

// ---------------------------------------------------------------- the words over the wall

const shown = {};
const put = (id, html) => { if (shown[id] !== html) { shown[id] = html; $(id).innerHTML = html; } };
function drawHud() {
  const goal = run ? 0 : moveGoal(w.room);
  put('count', run ? '' : `<span class="${w.star ? 'got' : ''}">★</span> · <span class="${w.moves > goal ? 'over' : ''}">Light moves ${w.moves}/${goal}</span>`);
  $('m-hint').hidden = !!run || hint;
  const m = $('m-moon'), on = w.moon > 0;
  m.hidden = moonUsed && !on; m.disabled = on; m.classList.toggle('running', on);
  put('m-moon', on ? `<b>🌙 ${Math.ceil(w.moon)}</b>` : '<b>🌙 Moon Jump</b><span>Maths</span>');
  if (run) {
    const c = $('candle'), s = Math.max(0, run.left);
    c.firstElementChild.style.width = `${Math.min(100, (s / CANDLE.start) * 100)}%`;
    c.lastElementChild.textContent = `🕯️ ${Math.ceil(s)}`;
    c.classList.toggle('low', s < 10);
  }
}

// ---------------------------------------------------------------- the controls

const keys = new Set(), pads = new Set(), drags = new Map();
let hot = null, keyMove = false; // the light the keys move, and whether they are moving it now
function letGo() { keys.clear(); pads.clear(); drags.clear(); if (w) w.input.dir = 0; for (const b of document.querySelectorAll('.down')) b.classList.remove('down'); }
const playing = () => screen === 'play' && w && $('cover').hidden && !holds.size;
const jump = () => { if (playing()) w.input.jump = 0.14; };

const KEY = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', Space: 'jump', KeyA: 'a', KeyD: 'd', KeyW: 'w', KeyS: 's' };
window.addEventListener('keydown', (e) => {
  snd.wake();
  if (!playing()) { if (e.code === 'Escape' && $('card').querySelector('[data-act=resume]')) act('resume'); return; }
  const k = KEY[e.code];
  if (k) { e.preventDefault(); if (k === 'jump') { if (!e.repeat) jump(); } else keys.add(k); }
  else if ((e.code === 'KeyQ' || e.code === 'Tab') && w.handles.length > 1) { e.preventDefault(); hot = ((hot ?? 0) + 1) % w.handles.length; }
  else if (e.code === 'KeyP' || e.code === 'Escape') act('pause');
});
window.addEventListener('keyup', (e) => { keys.delete(KEY[e.code]); });
window.addEventListener('blur', letGo);

function moveByKeys() {
  const dx = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0), dy = (keys.has('s') ? 1 : 0) - (keys.has('w') ? 1 : 0);
  if (!dx && !dy) { keyMove = false; return; }
  const h = w.handles[hot ?? 0];
  if (!h) return;
  hot ??= 0;
  const sp = 200 * DT, up = h.kind === 'torch' ? -1 : 1, x = h.want[0], z = h.want[1];
  aim(w, h, x + dx * sp, z + dy * sp * up);
  if (!keyMove && (h.want[0] !== x || h.want[1] !== z)) { keyMove = true; w.moves++; }
}

const cv = $('cv');
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); snd.wake();
  if (!playing()) return;
  const taken = new Set([...drags.values()].map((d) => d.h));
  let best = null, far = 1e9;
  for (const h of w.handles) { if (taken.has(h)) continue; const q = handleAt(h), d = Math.hypot(q[0] - e.clientX, q[1] - e.clientY); if (d < far) { far = d; best = h; } }
  if (!best) return;
  hot = w.handles.indexOf(best);
  drags.set(e.pointerId, { h: best, w, x: e.clientX, y: e.clientY, at: [...best.at], counted: false });
  try { cv.setPointerCapture(e.pointerId); } catch { /* a made-up tap */ }
});
cv.addEventListener('pointermove', (e) => {
  const d = drags.get(e.pointerId);
  if (!d || d.w !== w || !playing()) return;
  const dx = e.clientX - d.x, dy = e.clientY - d.y, K = view.K;
  if (!d.counted) { if (Math.hypot(dx, dy) < 5) return; d.counted = true; w.moves++; }
  aim(w, d.h, d.at[0] + dx / K, d.at[1] + (d.h.kind === 'torch' ? -dy / K : dy / (0.8 * K)));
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
  else if (a === 'prev' || a === 'next') { nightAt = Math.max(0, Math.min(NIGHTS.length - 1, nightAt + (a === 'next' ? 1 : -1))); drawMap(); }
  else if (a === 'back') { closeCard(); drawMap(); }
  else if (a === 'map') goMap(room ? nightOf(room) : undefined);
  else if (a === 'friends') friends();
  else if (a === 'lamps') lamps();
  else if (a === 'chalk') album();
  else if (a === 'run') briefRun();
  else if (a === 'startrun') startRun();
  else if (a === 'play') play();
  else if (a === 'again') { if (room) play(); else startRun(); }
  else if (a === 'pause' && playing() && !w.won) card(`<h2>Paused</h2><p class="say">${run ? 'Your candle waits for you.' : w.R.hint}</p>
    <p class="keys">${touch ? 'Use the buttons to walk and jump. Drag anywhere else to move the light.' : `Arrow keys walk and jump. Drag the light with the mouse, or use W, A, S and D.${w.handles.length > 1 ? ' Q picks the next one to move.' : ''}`}</p>
    <div class="btns"><button class="btn" data-act="map">Leave</button><button class="btn" data-act="again">Start again</button><button class="btn main" data-act="resume" data-first>Carry on</button></div>`);
  else if (a === 'resume') { closeCard(); lastT = performance.now(); }
  else if (a === 'hint' && playing() && !run) { if (await maths('hint')) { hint = true; snd.say('A bright idea!'); tip('Move the lights to the yellow rings, in order.', 8); } }
  else if (a === 'moon' && playing() && !moonUsed) { if (await maths('moon')) { w.moon = moonTime; snd.sfx('moon'); snd.say('Moon Jump!'); } moonUsed = true; }
  else if (a === 'relight') { run.relit = true; if (await maths('candle')) { closeCard(); run.left = CANDLE.relight; snd.say('The candle is lit!'); } else endRun(); }
  else if (a === 'norelight') { run.relit = true; endRun(); }
  else if (a === 'double') { const r = result; if (await maths('bonus')) { r.doubled = true; save.beams += r.beams; store(); snd.sfx('buy'); } r.asked = true; if (result === r) drawResult(); }
  else if (a === 'nodouble') { result.asked = true; drawResult(); }
}
document.addEventListener('click', (e) => {
  snd.wake();
  const b = e.target.closest('button');
  if (!b || b.disabled || busy) return;
  const d = b.dataset, L = LAMPS.find((l) => l.id === d.buy);
  if (d.act) act(d.act);
  else if (d.room) { snd.sfx('click'); const id = Number(d.room); if (screen !== 'map') goMap(nightOf(id)); brief(id); }
  else if (d.pick) { save.friend = d.pick; store(); snd.sfx('buy'); friends(); }
  else if (d.get) getFriend(d.get);
  else if (d.lamp) { save.lamp = d.lamp; store(); snd.sfx('buy'); lamps(); }
  else if (L && save.beams >= L.cost && !save.lamps.includes(L.id)) { save.beams -= L.cost; save.lamps.push(L.id); save.lamp = L.id; store(); snd.sfx('buy'); lamps(); }
});

// ---------------------------------------------------------------- the hub

HUB.on.pause = (m) => { hold('hub', m.on === true); lastT = performance.now(); };
HUB.on.sound = (m) => { snd.setOn(m.on === true); if (screen === 'map') drawMap(); };
HUB.on.maths = (m) => { $('goals').textContent = `Goals ${m.done}/${m.of}`; };
HUB.on.progress = (m) => {
  const first = !progress.known;
  progress = { level: m.level, leftToday: m.leftToday, known: true };
  if (screen !== 'map') return;
  if (first) nightAt = nightOf(Math.min(LAST, m.level + 1));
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
  const was = w.lamps.map((l) => [...l]);
  tick(w);
  const speed = Math.max(...w.lamps.map((l, i) => (w.R.swing ? 0 : Math.hypot(l[0] - was[i][0], l[1] - was[i][1]))));
  snd.slide(speed, 1 - (w.lamps[0][1] - 140) / 155);
  if (w.input.dir && p.air === 0 && (stepT += DT) > 0.2) { stepT = 0; snd.sfx('step'); }
  for (const ev of w.events.splice(0)) onEvent(ev);
  if (run) {
    run.left -= DT;
    if (run.left <= 0 && ending <= 0) {
      letGo(); snd.slide(0, 0);
      if (run.relit) endRun();
      else card(`<h2>The candle is going out!</h2><p class="say">You reached ${plural(run.doors, 'door')}. One right answer lights it again.</p><button class="maths huge" data-act="relight" data-first><b>🕯️ Light it again!</b><span>Maths</span></button><button class="tiny" data-act="norelight">No thanks</button>`);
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
  } else snd.slide(0, 0);
  for (const s of sparks) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy -= 420 * dt; }
  sparks = sparks.filter((s) => s.t > 0);
}
function render() {
  draw(w, { night: nightOf(w.room), lamp: save.lamp, friend: save.friend, now, hint, hot: hot ?? undefined, sparks });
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

if (/[?&]debug/.test(location.search) || sessionStorage.getItem('shadow-test') === '1') {
  window.__shadow = { get w() { return w; }, get run() { return run; }, get progress() { return progress; }, ANSWERS, ROOMS, save, aim, g: ground, act, brief, step, render, advance, X, set stopped(v) { stopped = v; }, set moves(v) { w.moves = v; }, enter };
}
goMap();
document.fonts?.load('800 20px Grandstander').catch(() => {});
show('loading', false);
HUB.send({ type: 'ready' });
requestAnimationFrame(frame);
