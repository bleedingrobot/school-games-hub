/** Tiny Weather's page: the clock, the controls and the menus. The rules are world.js, the drawing is draw.js and art.js. */
import * as snd from './audio.js';
import { critter } from './art.js';
import { CRITTERS, DAYS, forever, powersOn } from './days.js';
import { draw, icon, portrait, setup, size, spotOf, view } from './draw.js';
import { burst, bolt, reset, step as fxStep, words } from './fx.js';
import { HUB } from './hub.js';
import { ORDER, VILLAGES } from './places.js';
import { save, store } from './save.js';
import { CLOUDS, FOREVER_AFTER, RAINS, beamsFor } from './things.js';
import { DT, bigDrink, comeBack, open, rainbow, sunsFor, tick, turn } from './world.js';

const $ = (id) => document.getElementById(id);
const touch = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
document.body.classList.toggle('touch', touch);
setup($('cv'));

const LAST = DAYS.length;
const POWER = { rain: ['Rain', '#2f86d6'], wind: ['Wind', '#23a08c'], frost: ['Snow', '#7a7fe0'], zap: ['Zap!', '#e0a100'] };
let w = null; // the village on now
let screen = 'map';
let day = 1; // 0 for a Forever Day
let placeAt = 0;
let progress = HUB.alone ? { level: LAST, leftToday: null } : { level: 0, leftToday: 0 };
let result = null, busy = false, tipFor = 0, ending = 0;
let used = {}; // maths moments used up in this go
const holds = new Set(); // what is over the game: a question, the hub's cards, a tab away
const hold = (why, on) => { if (on) holds.add(why); else holds.delete(why); snd.hush(holds.has('hub') || holds.has('away')); };

const show = (id, on) => { $(id).hidden = !on; };
const isOpen = (id) => id <= progress.level || (id === progress.level + 1 && id <= LAST && progress.leftToday !== 0);
const placeOf = (id) => Math.floor((id - 1) / 6);
const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;
const RAYS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4, q = (r, b) => `${(Math.cos(a + b) * r).toFixed(1)} ${(Math.sin(a + b) * r).toFixed(1)}`; return `M${q(7.6, -0.3)}L${q(11.6, 0)}L${q(7.6, 0.3)}z`; }).join('');
const suns = (n, cls = 'suns') => `<span class="${cls}" role="img" aria-label="${n} of 3 suns">${[1, 2, 3].map((k) => `<svg viewBox="-12 -12 24 24" class="${n >= k ? 'got' : ''}" style="animation-delay:${k * 0.25 - 0.1}s"><path d="${RAYS}"/><circle r="6.5"/></svg>`).join('')}</span>`;

// ---------------------------------------------------------------- cards over the game

function card(html, cls = '') {
  const c = $('card');
  c.className = cls;
  c.innerHTML = html;
  show('cover', true);
  c.scrollTop = 0;
  for (const p of c.querySelectorAll('canvas')) paintTile(p);
  (c.querySelector('[data-first]') || c.querySelector('button'))?.focus({ preventScroll: true });
}
const closeCard = () => { show('cover', false); $('card').innerHTML = ''; };
function paintTile(c) {
  c.width = 200; c.height = 180;
  const g = c.getContext('2d'), d = c.dataset;
  if (d.cloud) portrait(g, d.cloud, 100, 112, 1.75);
  else if (d.pal) critter(g, CRITTERS[d.pal - 1], 100, 160, 3.6);
}

// ---------------------------------------------------------------- choosing a forecast

function goMap(place) {
  screen = 'map'; w = null; result = null; ending = 0;
  letGo();
  closeCard();
  show('hud', false); show('map', true);
  snd.weather(null, 0, 0); snd.music('village');
  placeAt = place ?? placeOf(Math.min(LAST, progress.level + 1));
  drawMap();
}
function drawMap() {
  const V = VILLAGES[ORDER[placeAt]], { level, leftToday } = progress;
  $('map').style.backgroundImage = `linear-gradient(rgba(31,58,95,.28), rgba(31,58,95,.05) 40%, rgba(31,58,95,.35)), url(art/places/${ORDER[placeAt]}.webp), linear-gradient(${V.sky[0]}, ${V.sky[1]} 45%, ${V.ground[0]} 46%, ${V.ground[1]})`;
  $('placename').textContent = V.name;
  $('purse').textContent = `✨ ${save.beams}   ☀️ ${save.suns}/${LAST * 3}`;
  $('snd').textContent = snd.isOn() ? '🔊' : '🔇';
  document.querySelector('[data-act=prev]').disabled = placeAt === 0;
  document.querySelector('[data-act=next]').disabled = placeAt === ORDER.length - 1;
  $('days').innerHTML = [1, 2, 3, 4, 5, 6].map((n) => {
    const id = placeAt * 6 + n, can = isOpen(id), next = id === level + 1;
    return `<button class="day${can ? '' : ' shut'}${next && can ? ' next' : ''}" data-day="${id}" ${can ? '' : 'disabled'}>
      <span class="num">${can ? id : '🔒'}</span><b>${DAYS[id - 1].name}</b><span>${suns(save.days[id] || 0)}${save.album.includes(id) ? '<i class="found" title="Critter found">🐾</i>' : ''}</span>
      ${next ? `<small>${can ? 'New!' : 'Opens tomorrow'}</small>` : ''}</button>`;
  }).join('');
  $('today').textContent = level >= LAST ? 'Every forecast is done. How many suns can you get?'
    : leftToday === null ? 'New forecasts are open all day today!'
      : leftToday > 0 ? `${plural(leftToday, 'new forecast')} left today`
        : `Forecast ${level + 1} opens tomorrow. Go back for more suns${level >= FOREVER_AFTER ? ', or try a Forever Day!' : '!'}`;
  const fresh = CLOUDS.some((c) => !save.clouds.includes(c.id) && level >= c.after), rain = RAINS.some((r) => !save.rains.includes(r.id) && r.cost <= save.beams), go = level + 1;
  $('doors').innerHTML = `<button class="btn door" data-act="clouds">☁️ Clouds${fresh ? '<em>New!</em>' : ''}</button>
    <button class="btn door" data-act="rains">🌧️ Funny rain${rain ? '<em>New!</em>' : ''}</button>
    <button class="btn door" data-act="album">🐾 Critters<small>${save.critters} of ${LAST}</small></button>
    ${level >= FOREVER_AFTER ? `<button class="btn door" data-act="forever">🌞 Forever Day<small>${save.forever ? `Best: ${plural(save.forever, 'wish', 'wishes')}` : 'How long can you last?'}</small></button>` : `<button class="btn door" disabled>🔒 Forever Day<small>After forecast ${FOREVER_AFTER}</small></button>`}
    ${go <= LAST && isOpen(go) ? `<button class="btn door main" data-day="${go}">▶ Forecast ${go}</button>` : ''}`;
}

const pal = (id, found) => `<p class="pals${found ? '' : ' dark'}"><canvas data-pal="${id}"></canvas><span>${found ? `<b>${CRITTERS[id - 1].name}</b> lives here.` : 'A critter is hiding here.<br />Look for the twinkle!'}</span></p>`;
/** The card before a forecast. */
function brief(id) {
  day = id;
  const D = DAYS[id - 1];
  card(`<p class="kicker">${VILLAGES[D.village].name} · Forecast ${id}</p><h2>${D.name}</h2>${suns(save.days[id] || 0)}
    <p class="say">${D.tip}</p>${pal(id, save.album.includes(id))}
    <p class="keys">3 suns: no grumbles at all.${save.best[id] ? ` Your best: ${plural(save.best[id], 'wish', 'wishes')}.` : ''}</p>
    <div class="btns"><button class="btn" data-act="back">Back</button><button class="btn main" data-act="play" data-first>Float off!</button></div>`);
}
function briefForever() {
  card(`<p class="kicker">Goes on and on</p><h2>Forever Day</h2><p class="say">The sun never sets, and wishes come faster and faster. Keep the village happy for as long as you can!</p>
    <p class="say">${save.forever ? `Your best is <b>${plural(save.forever, 'wish', 'wishes')}</b>.` : 'How many wishes can you grant?'}</p>
    <div class="btns"><button class="btn" data-act="back">Back</button><button class="btn main" data-act="play" data-first>Float off!</button></div>`);
}

// ---------------------------------------------------------------- clouds, funny rain and critters

function clouds() {
  card(`<h2>Clouds</h2><p class="kicker">Who looks after the village?</p><div class="grid">${CLOUDS.map((c) => {
    const mine = save.clouds.includes(c.id), ready = !c.after || progress.level >= c.after;
    return `<div class="tile${save.cloud === c.id ? ' on' : ''}${mine || ready ? '' : ' shut'}"><canvas data-cloud="${c.id}"></canvas><b>${mine || ready ? c.name : '???'}</b>
      ${save.cloud === c.id ? '<em>Floating</em>' : mine ? `<button class="btn" data-pick="${c.id}">Choose</button>` : ready ? `<button class="maths small" data-get="${c.id}"><b>Get this cloud!</b><span>Maths</span></button>` : `<em>After forecast ${c.after}</em>`}</div>`;
  }).join('')}</div><div class="btns"><button class="btn main" data-act="back">Done</button></div>`, 'wide');
}
async function getCloud(id) {
  const C = CLOUDS.find((x) => x.id === id);
  if (busy || !C || save.clouds.includes(id) || progress.level < C.after) return;
  if (await maths('friend')) {
    save.clouds.push(id); save.cloud = id; store();
    snd.sfx('fanfare'); snd.say('A new cloud!');
  }
  clouds();
}
const DROPS = { water: '💧', petals: '🌸', hearts: '💗', beans: '🫘', stars: '⭐', fish: '🐟', ducks: '🦆' };
function rains() {
  card(`<h2>Funny rain</h2><p class="kicker">✨ ${save.beams} sunbeams</p><div class="grid">${RAINS.map((r) => {
    const mine = save.rains.includes(r.id);
    return `<div class="tile${save.rain === r.id ? ' on' : ''}"><span style="font-size:52px;line-height:1.3" aria-hidden="true">${DROPS[r.id]}</span><b>${r.name}</b>
      ${save.rain === r.id ? '<em>Falling</em>' : mine ? `<button class="btn" data-rain="${r.id}">Use it</button>` : `<button class="btn" data-buy="${r.id}" ${save.beams < r.cost ? 'disabled' : ''}>✨ ${r.cost}</button>`}</div>`;
  }).join('')}</div><div class="btns"><button class="btn main" data-act="back">Done</button></div>`, 'wide');
}
function album() {
  card(`<h2>Critters</h2><p class="kicker">One hides in every forecast. Look for a twinkle, then try your weather on it.</p><div class="grid small">${CRITTERS.map((c) => {
    const got = save.album.includes(c.id);
    return `<div class="tile${got ? '' : ' shut'}"><canvas data-pal="${c.id}"></canvas><b>${got ? c.name : '???'}</b><em>Forecast ${c.id}</em></div>`;
  }).join('')}</div><div class="btns"><button class="btn main" data-act="back">Done</button></div>`, 'wide');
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

function play() {
  closeCard();
  result = null; screen = 'play'; ending = 0; used = {};
  let D = DAYS[day - 1];
  if (!day) {
    const n = Math.max(FOREVER_AFTER, progress.level), many = Math.min(ORDER.length, Math.floor(n / 6) + 1);
    D = forever(ORDER[Math.floor(Math.random() * many)], powersOn(Math.min(LAST, n + 1)));
  }
  size();
  w = open(D, view.g);
  reset(w);
  show('map', false); show('hud', true);
  letGo(); pickPower(D.powers[0]);
  $('where').textContent = day ? `${day}. ${D.name}` : 'Forever Day';
  $('pad').innerHTML = D.powers.map((k, i) => `<button data-power="${k}" style="--c:${POWER[k][1]}" aria-label="${POWER[k][0]}"><kbd>${i + 1}</kbd><canvas width="100" height="100"></canvas>${POWER[k][0]}</button>`).join('');
  for (const b of $('pad').children) { icon(b.querySelector('canvas').getContext('2d'), b.dataset.power, 50, 50, 4, null); padButton(b); }
  pickPower(D.powers[0]);
  drawHud();
  snd.music(D.grumbo || !day ? 'storm' : 'village');
  tip(day ? D.tip : 'Keep everyone happy for as long as you can!', save.days[day] ? 5 : 11);
}
const tip = (text, secs) => { $('tip').textContent = text; tipFor = secs; };
const PARTY = ['#ff5f8a', '#ffc933', '#5fc27a', '#4fa8e8'];
const GOOD = '#1c7a3c', BAD = '#c22f24';

function onEvent(ev) {
  const p = ev.p, G = w.g;
  if (ev.e === 'wish') snd.sfx('wish');
  else if (ev.e === 'happy') {
    words(w, p.x, p.y - 96, p.K.yay, GOOD); burst(p.x, p.y - 30, ev.gold ? ['#ffc933', '#ffe680', '#fff'] : PARTY, ev.gold ? 34 : 18, true);
    if (ev.gold) words(w, p.x, p.y - 122, 'Golden wish!', '#a86400', 0.9);
    snd.sfx(ev.gold ? 'gold' : ev.quick ? 'quick' : 'happy');
    if (w.row > 0 && w.row % 10 === 0) { words(w, G.W / 2, G.H * 0.4, `${w.row} in a row!`, GOOD, 1.7); snd.say('What a cloud! Ten in a row!'); }
  } else if (ev.e === 'cross') { words(w, p.x, p.y - 96, p.K.boo || 'Humph!', BAD); snd.sfx('cross'); } else if (ev.e === 'zap') { bolt(ev.x, ev.y); snd.sfx('zap'); } else if (ev.e === 'grumbo') { tip('Here comes Grumbo! Get close and blow him off the edge.', 5); snd.sfx('grumbo'); snd.say('Here comes Grumbo!'); } else if (ev.e === 'shoo') { words(w, G.W / 2, G.H * 0.4, 'Bye bye, Grumbo!', GOOD, 1.5); snd.sfx('shoo'); snd.say('Bye bye, Grumbo!'); } else if (ev.e === 'rush') { words(w, G.W / 2, G.H * 0.4, 'Rush hour!', '#a86400', 1.8); snd.sfx('rush'); snd.say('Rush hour! Everybody wants something!'); } else if (ev.e === 'critter') {
    const C = CRITTERS[ev.s.who - 1], fresh = !save.album.includes(C.id);
    words(w, ev.s.x, ev.s.y - 60, fresh ? `You found ${C.name}!` : `Hello again, ${C.name}!`, INKY, 1.1); burst(ev.s.x, ev.s.y - 20, ['#ffc933', '#fff'], 26); snd.sfx('critter');
    if (fresh) { w.fresh = true; save.album.push(C.id); store(); snd.say('You found a hidden critter!'); }
  } else if (ev.e === 'over') ending = w.over === 'done' ? 1.1 : 0.9;
  else snd.sfx(ev.e);
}
const INKY = '#1f3a5f';

/** The go is over: the day is done, or everybody went inside (one right answer brings them out again, once). */
function ended() {
  letGo(); snd.weather(null, 0, 0);
  if (w.over === 'inside' && !used.again) {
    card(`<h2>Everybody went inside!</h2><p class="say">${day ? 'The village is too grumpy to stay out.' : `You granted ${plural(w.happy, 'wish', 'wishes')}.`} One right answer brings them back out.</p>
      <button class="maths huge" data-act="again" data-first><b>🌤️ One more chance!</b><span>Maths</span></button><button class="tiny" data-act="noagain">No thanks</button>`);
    return;
  }
  finished();
}
function finished() {
  const won = day > 0 && w.over === 'done', id = day, got = won ? sunsFor(w.grumps) : 0, best = !day && w.happy > save.forever;
  save.wishes += w.happy;
  save.row = Math.max(save.row, w.bestRow);
  if (!day) save.forever = Math.max(save.forever, w.happy);
  if (won) { save.days[id] = Math.max(save.days[id] || 0, got); save.best[id] = Math.max(save.best[id] || 0, w.happy); }
  const beams = beamsFor(w.happy, got, w.gold, w.fresh);
  save.beams += beams;
  store();
  const facts = [`💛 ${plural(w.happy, 'happy wish', 'happy wishes')}`, day ? `💢 ${plural(w.grumps, 'grumble')}` : '', w.gold ? `🌟 ${plural(w.gold, 'golden wish', 'golden wishes')}` : ''].filter(Boolean);
  const list = `<ul class="goals">${facts.map((f) => `<li>${f}</li>`).join('')}</ul>`;
  result = { beams, doubled: false, asked: beams === 0, id: won ? id : 0, won, html: won
    ? `<p class="kicker">Forecast ${id} · ${w.day.name}</p><h2>${got === 3 ? 'A perfect day!' : 'What a lovely day!'}</h2>${suns(got, 'bigsuns')}<br />${list}<br />${w.secret.done ? pal(id, true) : pal(id, save.album.includes(id))}`
    : day ? `<p class="kicker">Forecast ${id} · ${w.day.name}</p><h2>Too many grumbles</h2><p class="say">Watch the rings round the wishes. Red ones first!</p>${list}`
      : `<p class="kicker">Forever Day · ${w.V.name}</p><h2>${plural(w.happy, 'wish', 'wishes')}!</h2><p class="say">${best ? 'Your best day ever!' : `Your best is ${plural(save.forever, 'wish', 'wishes')}.`}</p><p class="say">Most in a row with no grumbles: ${w.bestRow}</p>` };
  if (won || !day) { snd.sfx('fanfare'); snd.say(won ? (id === LAST && progress.level < LAST ? 'You looked after every village! Amazing!' : got === 3 ? 'A perfect day!' : 'What a lovely day!') : 'What a day! Time for a nap.'); } else { snd.sfx('out'); snd.say('Everybody went inside. Try again!'); }
  drawResult();
  if (won) tellHub(id);
}
/** The server counts a finished forecast; one sent too soon after the last is sent again. */
async function tellHub(id, tries = 0) {
  const r = await HUB.finish(id);
  if (!r) return;
  progress = { level: r.level, leftToday: r.leftToday, known: true };
  if (r.why === 'soon' && r.level < id && tries < 5) { setTimeout(() => tellHub(id, tries + 1), 4000); return; }
  if (result?.id === id && result.asked) drawResult();
  else if (screen === 'map' && $('cover').hidden) drawMap();
}
function drawResult() {
  if (screen !== 'play' || !result || busy) return;
  const r = result, next = r.id + 1, can = r.id > 0 && next <= LAST && isOpen(next);
  card(`${r.html}<p class="purse">✨ ${r.doubled ? `${r.beams} × 2 = ${r.beams * 2}` : `+${r.beams}`}</p>
    ${!r.asked ? '<button class="maths huge" data-act="double" data-first><b>✨ Double sunbeams!</b><span>Maths</span></button><button class="tiny" data-act="nodouble">No thanks</button>'
    : `<div class="btns"><button class="btn" data-act="map">Forecasts</button><button class="btn${can ? '' : ' main'}" data-act="replay" ${can ? '' : 'data-first'}>Play again</button>${can ? `<button class="btn main" data-day="${next}" data-first>Forecast ${next} ▶</button>` : ''}</div>`}`);
}

// ---------------------------------------------------------------- the words over the village

const shown = {};
const put = (id, html) => { if (shown[id] !== html) { shown[id] = html; $(id).innerHTML = html; } };
const FACE = (m) => (m > 75 ? '😄' : m > 45 ? '🙂' : m > 25 ? '😟' : '😡');
function drawHud() {
  put('count', `💛 ${w.happy}${day ? ` &nbsp;🕒 ${Math.max(0, Math.ceil(w.day.len - w.t))}` : ''}`);
  const m = $('mood');
  m.firstElementChild.style.width = `${w.mood}%`; m.classList.toggle('low', w.mood < 30);
  const f = `${FACE(w.mood)} ${w.row >= 3 ? `${w.row} in a row` : 'Village mood'}`; if (shown.mood !== f) { shown.mood = f; m.lastElementChild.textContent = f; }
  for (const [id, on, name, em] of [['drink', w.full, 'Big drink!', '💧'], ['rainbow', w.bow, 'Rainbow!', '🌈']]) {
    const b = $(`m-${id}`), run = on > 0 && used[id];
    // Used up: it goes quiet but keeps its place, so nothing jumps about.
    b.style.visibility = used[id] && !run ? 'hidden' : ''; b.disabled = !!used[id]; b.classList.toggle('running', !!run);
    put(`m-${id}`, run ? `<b>${em} ${Math.ceil(on)}</b>` : `<b>${em} ${name}</b><span>Maths</span>`);
  }
}

// ---------------------------------------------------------------- the controls

const keys = new Set(), down = []; // the weather held now, newest last: { from, k }
let drag = null, picked = 'rain', mouse = false;
const playing = () => screen === 'play' && w && !w.over && $('cover').hidden && !holds.size;
function press(k, from) { if (!playing() || !w.day.powers.includes(k) || down.some((d) => d.from === from)) return; down.push({ k, from }); pickPower(k); held(); }
function release(from) { const i = down.findIndex((d) => d.from === from); if (i >= 0) down.splice(i, 1); held(); }
function held() { const k = down.at(-1)?.k ?? null; if (w) w.held = k; for (const b of $('pad').children) b.classList.toggle('down', b.dataset.power === k); }
function letGo() { keys.clear(); down.length = 0; drag = null; if (w) { w.held = null; w.want = [w.cl.x, w.cl.y]; } held(); }
function pickPower(k) { picked = k; for (const b of $('pad').children) b.classList.toggle('pick', b.dataset.power === k); }
function padButton(b) {
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); snd.wake(); press(b.dataset.power, `p${e.pointerId}`); try { b.setPointerCapture(e.pointerId); } catch { /* a made-up tap */ } });
  for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, (e) => release(`p${e.pointerId}`));
}

const MOVE = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
const WEATHER = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, KeyJ: 0, KeyK: 1, KeyL: 2, Semicolon: 3 };
window.addEventListener('keydown', (e) => {
  snd.wake();
  if (!playing()) { if (e.code === 'Escape' && $('card').querySelector('[data-act=resume]')) act('resume'); return; }
  const n = WEATHER[e.code];
  if (MOVE[e.code]) { e.preventDefault(); keys.add(MOVE[e.code]); } else if (n !== undefined || e.code === 'Space') { e.preventDefault(); if (!e.repeat) press(e.code === 'Space' ? picked : w.day.powers[n], e.code); } else if (e.code === 'KeyP' || e.code === 'Escape') act('pause');
});
window.addEventListener('keyup', (e) => { keys.delete(MOVE[e.code]); release(e.code); });
window.addEventListener('blur', letGo);

// A finger drags the cloud from wherever it touches. A mouse leads it about, and its button makes the weather picked last.
const cv = $('cv');
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); snd.wake();
  if (!playing()) return;
  if (e.pointerType === 'mouse') { press(picked, 'mouse'); return; }
  if (drag) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  w.want = [w.cl.x, w.cl.y];
  try { cv.setPointerCapture(e.pointerId); } catch { /* a made-up tap */ }
});
window.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse' && !mouse) { mouse = true; document.body.classList.add('mouse'); }
  if (!playing()) return;
  if (e.pointerType === 'mouse') { if (e.target === cv) w.want = spotOf(e.clientX, e.clientY); return; }
  if (drag?.id !== e.pointerId) return;
  const k = 1.35 / view.K;
  w.want[0] += (e.clientX - drag.x) * k; w.want[1] += (e.clientY - drag.y) * k;
  drag.x = e.clientX; drag.y = e.clientY;
});
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, (e) => { if (e.pointerType === 'mouse') release('mouse'); if (drag?.id === e.pointerId) drag = null; });
document.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('resize', () => { if (w) { size(); turn(w, view.g); reset(w); } });

// ---------------------------------------------------------------- buttons

async function act(a) {
  if (busy) return;
  snd.sfx('click');
  if (a === 'home') HUB.send({ type: 'home' });
  else if (a === 'goals') HUB.send({ type: 'goals' });
  else if (a === 'sound') { snd.setOn(!snd.isOn()); drawMap(); HUB.send({ type: 'sound', on: snd.isOn() }); }
  else if (a === 'prev' || a === 'next') { placeAt = Math.max(0, Math.min(ORDER.length - 1, placeAt + (a === 'next' ? 1 : -1))); drawMap(); }
  else if (a === 'back') { closeCard(); drawMap(); }
  else if (a === 'map') goMap(day ? placeOf(day) : undefined);
  else if (a === 'clouds') clouds();
  else if (a === 'rains') rains();
  else if (a === 'album') album();
  else if (a === 'forever') { day = 0; briefForever(); }
  else if (a === 'play' || a === 'replay') play();
  else if (a === 'pause' && playing()) {
    letGo();
    card(`<h2>Paused</h2><p class="say">${day ? w.day.tip : 'Keep everyone happy for as long as you can!'}</p>
    <p class="keys">${touch ? 'Drag anywhere to float. Hold a button to make weather. Sit over water to drink.' : 'Move the mouse to float and hold its button for weather. Or use the arrow keys, and hold 1, 2, 3 or 4. Sit over water to drink.'}</p>
    <div class="btns"><button class="btn" data-act="map">Leave</button><button class="btn" data-act="replay">Start again</button><button class="btn main" data-act="resume" data-first>Carry on</button></div>`);
  } else if (a === 'resume') { closeCard(); lastT = performance.now(); }
  else if (a === 'drink' && playing() && !used.drink) { const v = w; if (await maths('drink')) { bigDrink(v); snd.sfx('full'); snd.say('Big drink! You are full to the top.'); } used.drink = true; }
  else if (a === 'rainbow' && playing() && !used.rainbow) { const v = w; if (await maths('rainbow')) { rainbow(v); snd.sfx('rainbow'); snd.say('A rainbow! Everybody can wait a little longer.'); } used.rainbow = true; }
  else if (a === 'again') { used.again = true; if (await maths('again')) { closeCard(); comeBack(w); snd.sfx('rainbow'); snd.say('Everybody came back out!'); } else finished(); }
  else if (a === 'noagain') { used.again = true; finished(); }
  else if (a === 'double') { const r = result; if (await maths('bonus')) { r.doubled = true; save.beams += r.beams; store(); snd.sfx('buy'); } r.asked = true; if (result === r) drawResult(); }
  else if (a === 'nodouble') { result.asked = true; drawResult(); }
}
document.addEventListener('click', (e) => {
  snd.wake();
  const b = e.target.closest('button');
  if (!b || b.disabled || busy) return;
  const d = b.dataset, R = RAINS.find((r) => r.id === d.buy);
  if (d.act) act(d.act);
  else if (d.day) { snd.sfx('click'); const id = Number(d.day); if (screen !== 'map') goMap(placeOf(id)); brief(id); }
  else if (d.pick) { save.cloud = d.pick; store(); snd.sfx('buy'); clouds(); }
  else if (d.get) getCloud(d.get);
  else if (d.rain) { save.rain = d.rain; store(); snd.sfx('buy'); rains(); }
  else if (R && save.beams >= R.cost && !save.rains.includes(R.id)) { save.beams -= R.cost; save.rains.push(R.id); save.rain = R.id; store(); snd.sfx('buy'); rains(); }
});

// ---------------------------------------------------------------- the hub

HUB.on.pause = (m) => { hold('hub', m.on === true); lastT = performance.now(); };
HUB.on.sound = (m) => { snd.setOn(m.on === true); if (screen === 'map') drawMap(); };
HUB.on.maths = (m) => { $('goals').textContent = `Goals ${m.done}/${m.of}`; };
HUB.on.progress = (m) => {
  const first = !progress.known;
  progress = { level: m.level, leftToday: m.leftToday, known: true };
  if (screen !== 'map') return;
  if (first) placeAt = placeOf(Math.min(LAST, m.level + 1));
  drawMap();
};
document.addEventListener('visibilitychange', () => { if (document.hidden) act('pause'); hold('away', document.hidden); });

// ---------------------------------------------------------------- the clock

let lastT = performance.now(), left = 0, now = 0, stopped = false;
function step() {
  if (keys.size) {
    const dx = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), dy = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0), d = Math.hypot(dx, dy) || 1;
    w.want = [w.cl.x + (dx / d) * 45, w.cl.y + (dy / d) * 45]; keys.was = true;
  } else if (keys.was) { keys.was = false; w.want = [w.cl.x, w.cl.y]; }
  tick(w);
  fxStep(w, DT);
  snd.weather(w.over ? null : w.power, now, DT);
  for (const ev of w.events.splice(0)) onEvent(ev);
  if (ending > 0 && (ending -= DT) <= 0) ended();
}
function advance(dt) {
  now += dt;
  const going = () => screen === 'play' && w && $('cover').hidden && !holds.size;
  if (!going()) { snd.weather(null, 0, 0); return; }
  if (tipFor > 0 && (tipFor -= dt) <= 0) $('tip').textContent = '';
  left = Math.min(0.1, left + dt);
  while (left >= DT && going()) { step(); left -= DT; }
}
function render() { draw(w, { now, cloud: save.cloud, rain: save.rain }); drawHud(); }
function frame(time) {
  if (!stopped) {
    const dt = Math.min(0.1, Math.max(0, (time - lastT) / 1000));
    lastT = time;
    if (screen === 'play' && w) { advance(dt); if (w && screen === 'play') render(); }
  }
  requestAnimationFrame(frame);
}

if (/[?&]debug/.test(location.search) || sessionStorage.getItem('weather-test') === '1') {
  window.__weather = { get w() { return w; }, get progress() { return progress; }, set progress(v) { progress = v; }, get used() { return used; }, set day(v) { day = v; }, save, view, act, brief, play, goMap, step, render, advance, DAYS, set stopped(v) { stopped = v; } };
}
goMap();
document.fonts?.load('800 20px Baloo').catch(() => {});
show('loading', false);
HUB.send({ type: 'ready' });
requestAnimationFrame(frame);
