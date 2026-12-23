/** Echo Cave's page: the clock, the controls and the menus. The rules are world.js, the drawing is draw.js. */
import { ANSWERS } from './answers.js';
import * as snd from './audio.js';
import { CAVES, PLACES } from './caves.js';
import { bat, draw, easier, setup, view } from './draw.js';
import { HUB } from './hub.js';
import { PUP_CAVES, save, store } from './save.js';
import { FRIENDS, MOON, PUPS, RUN_AFTER, SQUEAKS, beamsFor, glowTime, goalOf, moonFor } from './things.js';
import { DT, HOLD, mirrored, open, ring, route, squeak, tick, turned } from './world.js';

const $ = (id) => document.getElementById(id);
const touch = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
document.body.classList.toggle('touch', touch);
setup($('cv'));

const LAST = CAVES.length;
let w = null; // the cave on now
let screen = 'map';
let cave = 1; // 0 while a Moon Run is on
let run = null; // { caves, left, relit, past }
let placeAt = 0;
let progress = HUB.alone ? { level: LAST, leftToday: null } : { level: 0, leftToday: 0 };
let result = null;
let busy = false;
let hint = false, trail = null, trailT = 0, glowUsed = false, ending = 0, tipFor = 0, walked = false;
let sparks = [];
const holds = new Set(); // what is over the game: a question, the hub's cards, a tab away
const hold = (why, on) => { if (on) holds.add(why); else holds.delete(why); snd.hush(holds.has('hub') || holds.has('away')); };

const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const show = (id, on) => { $(id).hidden = !on; };
const bitsOf = (id) => save.caves[id] || 0;
const countStars = (m) => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
const isOpen = (id) => id <= progress.level || (id === progress.level + 1 && id <= LAST && progress.leftToday !== 0);
const placeOf = (id) => Math.floor((id - 1) / 6);
const goal = (id) => goalOf(ANSWERS[id - 1]);
const pupOf = (id) => PUPS[PUP_CAVES.indexOf(id)];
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

// ---------------------------------------------------------------- choosing a cave

function goMap(place) {
  screen = 'map'; w = null; run = null; result = null;
  letGo();
  closeCard();
  show('hud', false); show('map', true);
  snd.music('cave');
  placeAt = place ?? placeOf(Math.min(LAST, progress.level + 1));
  drawMap();
}

const starsText = (id) => {
  const b = bitsOf(id), pup = PUP_CAVES.includes(id), home = save.pups.includes(id);
  return `<span class="stars" aria-label="${countStars(b)} of 3 stars">${[1, 2, 4].map((k) => `<i class="${b & k ? 'got' : ''}">★</i>`).join('')}${pup ? `<i class="pup${home ? ' home' : ''}" title="${home ? 'Pup found' : 'A lost pup is here'}">🐾</i>` : ''}</span>`;
};
function drawMap() {
  const P = PLACES[placeAt];
  $('map').style.backgroundImage = `linear-gradient(rgba(12,8,11,.55), rgba(12,8,11,.12) 40%, rgba(12,8,11,.7)), url(art/places/${P.id}.webp)`;
  $('placename').textContent = P.name;
  $('purse').textContent = `✨ ${save.flies}   ⭐ ${save.stars}/${LAST * 3}`;
  $('snd').textContent = snd.isOn() ? '🔊' : '🔇';
  document.querySelector('[data-act=prev]').disabled = placeAt === 0;
  document.querySelector('[data-act=next]').disabled = placeAt === PLACES.length - 1;
  const { level, leftToday } = progress;
  $('caves').innerHTML = [1, 2, 3, 4, 5, 6].map((n) => {
    const id = placeAt * 6 + n, can = isOpen(id), next = id === level + 1;
    return `<button class="cave${can ? '' : ' shut'}${next && can ? ' next' : ''}" data-cave="${id}" ${can ? '' : 'disabled'}>
      <span class="num">${can ? id : '🔒'}</span><b>${CAVES[id - 1].name}</b>${starsText(id)}
      ${next ? `<small>${can ? 'New!' : 'Opens tomorrow'}</small>` : ''}</button>`;
  }).join('');
  $('today').textContent = level >= LAST ? 'Every cave is done. How many stars can you get?'
    : leftToday === null ? 'New caves are open all day today!'
      : leftToday > 0 ? `${plural(leftToday, 'new cave')} left today`
        : `Cave ${level + 1} opens tomorrow. Go back for more stars${level >= RUN_AFTER ? ', or try Moon Run!' : '!'}`;
  const fresh = FRIENDS.some((f) => !save.friends.includes(f.id) && level >= f.after);
  const buy = SQUEAKS.some((l) => !save.squeaks.includes(l.id) && l.cost <= save.flies);
  const go = Math.min(LAST, level + 1);
  $('doors').innerHTML = `<button class="btn door" data-act="friends">🦇 Friends${fresh ? '<em>New!</em>' : ''}</button>
    <button class="btn door" data-act="squeaks">🎵 Squeaks${buy ? '<em>New!</em>' : ''}</button>
    <button class="btn door" data-act="pups">🐾 Lost pups<small>${save.found} of ${PUPS.length}</small></button>
    ${level >= RUN_AFTER ? `<button class="btn door" data-act="run">🌙 Moon Run<small>${save.moon ? `Best: ${plural(save.moon, 'cave')}` : 'How far can you get?'}</small></button>` : `<button class="btn door" disabled>🔒 Moon Run<small>After cave ${RUN_AFTER}</small></button>`}
    ${level < LAST && isOpen(go) ? `<button class="btn door main" data-cave="${go}">▶ Cave ${go}</button>` : ''}`;
}

/** The card before a cave: the three stars. */
function brief(id) {
  cave = id; run = null;
  const b = bitsOf(id), pup = pupOf(id);
  const li = (k, words) => `<li class="${b & k ? 'got' : ''}"><i>★</i> ${words}</li>`;
  card(`<p class="kicker">${PLACES[placeOf(id)].name} · Cave ${id}</p><h2>${CAVES[id - 1].name}</h2>
    <ul class="goals">${li(1, 'Find the way out')}${li(2, 'Find the hidden gem')}${li(4, `Use ${plural(goal(id), 'squeak')} or fewer`)}</ul>
    ${pup ? `<p class="say">🐾 ${save.pups.includes(id) ? `You brought ${pup.name} home!` : 'A lost pup is asleep in here. Wake it and lead it out!'}</p>` : ''}
    ${save.times[id] ? `<p class="keys">Your quickest: ${clock(save.times[id] / 1000)}</p>` : ''}
    <div class="btns"><button class="btn" data-act="back">Back</button><button class="btn main" data-act="play" data-first>Go in!</button></div>`);
}
const clock = (s) => (s < 60 ? `${s.toFixed(1)} seconds` : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`);

function briefRun() {
  card(`<p class="kicker">Goes on and on</p><h2>Moon Run</h2><p class="say">Get out before the moon goes down! Every cave gives you more time, and so does every gem.</p>
    <p class="say">${save.moon ? `Your best is <b>${plural(save.moon, 'cave')}</b>.` : 'How many caves can you get through?'}</p>
    <div class="btns"><button class="btn" data-act="back">Back</button><button class="btn main" data-act="startrun" data-first>Go!</button></div>`);
}

// ---------------------------------------------------------------- friends, squeaks and lost pups

function portrait(canvas, F, asleep) {
  canvas.width = 180; canvas.height = 140;
  const c = canvas.getContext('2d');
  c.translate(90, 84); c.scale(3.2, 3.2);
  bat(c, F, { asleep });
}
function friends() {
  card(`<h2>Bat friends</h2><p class="kicker">Who goes into the cave?</p><div class="grid">${FRIENDS.map((f) => {
    const mine = save.friends.includes(f.id), ready = !f.after || progress.level >= f.after;
    return `<div class="tile${save.friend === f.id ? ' on' : ''}${mine || ready ? '' : ' shut'}"><canvas data-friend="${f.id}"></canvas><b>${mine || ready ? f.name : '???'}</b>
      ${save.friend === f.id ? '<em>Playing</em>' : mine ? `<button class="btn" data-pick="${f.id}">Choose</button>` : ready ? `<button class="maths small" data-get="${f.id}"><b>Get ${f.name}!</b><span>Maths</span></button>` : `<em>After cave ${f.after}</em>`}</div>`;
  }).join('')}</div><div class="btns"><button class="btn main" data-act="back" data-first>Done</button></div>`, 'wide');
  for (const c of $('card').querySelectorAll('canvas')) portrait(c, FRIENDS.find((f) => f.id === c.dataset.friend));
}
async function getFriend(id) {
  const F = FRIENDS.find((x) => x.id === id);
  if (busy || !F || save.friends.includes(id) || progress.level < F.after) return;
  if (await maths('friend')) {
    save.friends.push(id); save.friend = id; store();
    snd.sfx('fanfare'); snd.say('A new bat friend!');
  }
  friends();
}
function squeaks() {
  card(`<h2>Squeaks</h2><p class="kicker">✨ ${save.flies} fireflies</p><div class="grid">${SQUEAKS.map((l) => {
    const mine = save.squeaks.includes(l.id), c = (i) => l.ring[i % l.ring.length];
    return `<div class="tile dark${save.squeak === l.id ? ' on' : ''}"><button class="rings" data-hear="${l.id}" aria-label="Hear ${l.name}"><svg viewBox="-60 -40 120 80" aria-hidden="true">${[10, 21, 32].map((r, i) => `<circle r="${r}" stroke="${c(i)}" ${l.dots ? `stroke-dasharray="${l.dots}"` : ''}/>`).join('')}</svg></button><b>${l.name}</b>
      ${save.squeak === l.id ? '<em>Using it</em>' : mine ? `<button class="btn" data-squeak="${l.id}">Use it</button>` : `<button class="btn" data-buy="${l.id}" ${save.flies < l.cost ? 'disabled' : ''}>✨ ${l.cost}</button>`}</div>`;
  }).join('')}</div><p class="keys">Tap the rings to hear a squeak.</p><div class="btns"><button class="btn main" data-act="back" data-first>Done</button></div>`, 'wide');
}
function pups() {
  card(`<h2>Lost pups</h2><p class="kicker">Wake a pup with a squeak, then lead it to the moonlight.</p><div class="grid">${PUPS.map((P, i) => {
    const id = PUP_CAVES[i], got = save.pups.includes(id);
    return `<div class="tile${got ? '' : ' shut'}"><canvas data-pup="${i}"></canvas><b>${got ? P.name : 'Still lost'}</b><em>Cave ${id}</em></div>`;
  }).join('')}</div><div class="btns"><button class="btn main" data-act="back" data-first>Done</button></div>`, 'wide');
  for (const c of $('card').querySelectorAll('canvas')) portrait(c, PUPS[c.dataset.pup]);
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

/** On a wide screen the cave lies on its side, so it is as big as it can be. */
function enter(R, id) {
  w = open(view.wide ? turned(R) : R); w.cave = id;
  w.pup = pupOf(id);
  hint = false; trail = null; ending = 0; walked = false; sparks = [];
  letGo();
  $('where').textContent = run ? plural(run.caves, 'cave') : `${id}. ${CAVES[id - 1].name}`;
  drawHud();
}
function begin() {
  closeCard();
  result = null; screen = 'play';
  show('map', false); show('hud', true); show('moon', !!run);
  $('pops').innerHTML = '';
  glowUsed = false;
  document.activeElement?.blur();
  snd.music(run ? 'run' : 'cave');
}
function play() {
  run = null;
  begin();
  enter(CAVES[cave - 1], cave);
  tip(CAVES[cave - 1].hint, bitsOf(cave) ? 6 : 14);
}
function startRun() {
  cave = 0;
  run = { caves: 0, left: MOON.start, relit: false, past: [] };
  begin();
  tip('Find the way out of as many caves as you can!', 5);
  snd.say('The moon is up. Go!');
  nextCave();
}
/** Any finished cave, flipped any way, but not one of the last few. */
function nextCave() {
  const all = CAVES.map((_, i) => i + 1).filter((id) => id <= Math.max(RUN_AFTER, progress.level));
  const pool = all.filter((id) => !run.past.includes(id)), id = pool[Math.floor(Math.random() * pool.length)];
  run.past = [id, ...run.past].slice(0, Math.min(8, all.length - 1));
  let R = CAVES[id - 1];
  if (Math.random() < 0.5) R = mirrored(R);
  if (Math.random() < 0.5) R = mirrored(R, true);
  enter(R, id);
}

function tip(text, secs) { $('tip').textContent = text; tipFor = secs; }
function pop(text, cls = '') {
  const p = el(`<div class="pop ${cls}">${text}</div>`);
  $('pops').append(p);
  while ($('pops').children.length > 2) $('pops').firstChild.remove();
  setTimeout(() => p.remove(), 1600);
}
function burst(x, y, colours, n = 22) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 30 + Math.random() * 120; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.5 + Math.random() * 0.6, c: colours[i % colours.length] }); }
}
const PARTY = ['#ffd54a', '#fff6df', '#ff9ab8', '#8fe6e2'];
const heard = (far) => { const v = Math.max(0, 1 - far / 280); return v > 0.05 ? v : null; };

function onEvent(ev) {
  if (ev.e === 'squeak') snd.chirp(SQUEAKS.find((q) => q.id === save.squeak), ev.power);
  else if (ev.e === 'hum') snd.sfx('hum', ev.n);
  else if ('step snore drip'.includes(ev.e)) snd.sfx(ev.e, heard(ev.far));
  else if (ev.e === 'gem') {
    snd.sfx('gem'); snd.say('You found the gem!'); burst(ev.x, ev.y, ['#ff5d86', '#ffc0cf', '#fff6df']);
    if (run) { run.left = Math.min(MOON.most, run.left + MOON.gem); pop(`+${MOON.gem} seconds`, 'good'); } else pop('You found the gem!', 'good');
  } else if (ev.e === 'pup') { snd.sfx('pup'); burst(ev.x, ev.y, PARTY); if (!run) { snd.say('You found a lost pup!'); pop(`${w.pup.name} woke up!`, 'good'); tip(`${w.pup.name} will follow you. Find the way out!`, 6); } }
  else if (ev.e === 'door') { snd.sfx('door'); snd.say('The stone door is open!'); pop('The stone door is open!', 'good'); burst(ev.x, ev.y, PARTY, 34); }
  else if (ev.e === 'hug') {
    charge = null;
    snd.sfx('hug'); burst(ev.x, ev.y - 10, ['#ff9ab0', '#ffd0dc'], 14);
    pop('Grump hug! Back to the start', 'bad');
    if (!run && w.hugs % 3 === 0) tip(CAVES[w.cave - 1].hint, 9);
  } else if (ev.e === 'won') {
    letGo();
    snd.sfx('won'); burst(ev.x, ev.y, PARTY, 40); ring(w, ev.x, ev.y, 640, 'pip', true); ending = run ? 0.7 : 1.5;
    if (!run) snd.say(w.home && !save.pups.includes(w.cave) ? 'The pup is home!' : w.cave === LAST ? 'You reached the moonlight!' : 'You found the way out!');
  } else snd.sfx(ev.e);
}

function finished() {
  if (run) {
    const more = moonFor(ANSWERS[w.cave - 1], run.caves);
    run.caves++;
    run.left = Math.min(MOON.most, run.left + more);
    pop(`Cave ${run.caves}! +${more} seconds`, 'good');
    nextCave();
    return;
  }
  const id = cave, had = bitsOf(id);
  const got = 1 | (w.gem ? 2 : 0) | (w.squeaks <= goal(id) ? 4 : 0);
  const ms = Math.round(w.t * 1000), quick = !save.times[id] || ms < save.times[id];
  const pup = w.home && !save.pups.includes(id) ? w.pup : null;
  save.caves[id] = had | got;
  if (quick) save.times[id] = ms;
  save.fewest[id] = Math.min(save.fewest[id] || 999, w.squeaks + 1);
  save.hugs += w.hugs; save.walked += 1;
  if (pup) save.pups.push(id);
  const flies = beamsFor(got, got & ~had) + (pup ? 15 : 0);
  save.flies += flies;
  store();
  const li = (k, words) => `<li class="${got & k ? 'got' : ''}"><i>★</i> ${words}</li>`;
  result = { flies, doubled: false, asked: false, id, html: `<p class="kicker">Cave ${id} · ${CAVES[id - 1].name}</p><h2>${id === LAST ? 'You reached the moonlight!' : 'You found the way out!'}</h2>
    <div class="bigstars">${[1, 2, 4].map((b, i) => `<i class="${got & b ? 'got' : ''}" style="animation-delay:${0.15 + i * 0.25}s">★</i>`).join('')}</div>
    <ul class="goals">${li(2, w.gem ? 'You found the hidden gem' : 'The hidden gem is still in there')}${li(4, `You used ${plural(w.squeaks, 'squeak')} (${goal(id)} or fewer for a star)`)}</ul>
    ${pup ? `<p class="say">🐾 <b>${pup.name} is home!</b></p>` : ''}
    <p class="say">Time: ${clock(w.t)}${quick ? ' <b>Your quickest!</b>' : ''}</p>` };
  snd.sfx('fanfare');
  drawResult();
  tellHub(id);
}
/** The server counts a finished cave; one sent too soon after the last is sent again. */
async function tellHub(id, tries = 0) {
  const r = await HUB.finish(id);
  if (!r) return;
  progress = { level: r.level, leftToday: r.leftToday, known: true };
  if (r.why === 'soon' && r.level < id && tries < 3) { setTimeout(() => tellHub(id, tries + 1), 4000); return; }
  if (result?.id === id && result.asked) drawResult();
  else if (screen === 'map') drawMap();
}
function endRun() {
  const best = run.caves > save.moon;
  save.moon = Math.max(save.moon, run.caves);
  const flies = run.caves * 4;
  save.flies += flies;
  store();
  snd.sfx('out'); snd.say('The moon went down. What a run!');
  result = { flies, doubled: false, asked: false, id: 0, html: `<p class="kicker">Moon Run</p><h2>${plural(run.caves, 'cave')}!</h2><p class="say">${best ? 'Your best run yet!' : `Your best is ${plural(save.moon, 'cave')}.`}</p>` };
  drawResult();
}
function drawResult() {
  if (screen !== 'play' || !result || busy) return;
  const r = result, next = r.id + 1, canNext = r.id > 0 && next <= LAST && isOpen(next);
  card(`${r.html}<p class="purse">✨ ${r.doubled ? `${r.flies} × 2 = ${r.flies * 2}` : `+${r.flies}`}</p>
    ${r.flies > 0 && !r.asked ? '<button class="maths huge" data-act="double" data-first><b>✨ Double fireflies!</b><span>Maths</span></button><button class="tiny" data-act="nodouble">No thanks</button>'
    : `<div class="btns"><button class="btn" data-act="map">Caves</button><button class="btn${canNext ? '' : ' main'}" data-act="again" ${canNext ? '' : 'data-first'}>Play again</button>${canNext ? `<button class="btn main" data-cave="${next}" data-first>Cave ${next} ▶</button>` : ''}</div>`}`);
}

// ---------------------------------------------------------------- the words over the cave

const shown = {};
const put = (id, html) => { if (shown[id] !== html) { shown[id] = html; $(id).innerHTML = html; } };
function drawHud() {
  const most = goal(w.cave), pup = w.things.some((t) => t.k === 'p');
  put('count', run ? '' : `<span class="${w.gem ? 'got' : ''}">♦ Gem</span> · ${pup ? `<span class="${w.things.some((t) => t.st === 'follow') ? 'got' : ''}">🐾 Pup</span> · ` : ''}<span class="${w.squeaks > most ? 'over' : ''}">Squeaks ${w.squeaks}/${most}</span>`);
  $('m-hint').hidden = !!run || hint;
  const m = $('m-glow'), on = w.glow > 0;
  m.hidden = glowUsed && !on; m.disabled = on; m.classList.toggle('running', on);
  put('m-glow', on ? `<b>🫐 ${Math.ceil(w.glow)}</b>` : '<b>🫐 Glow Berry</b><span>Maths</span>');
  if (run) {
    const c = $('moon'), s = Math.max(0, run.left);
    c.firstElementChild.style.width = `${Math.min(100, (s / MOON.start) * 100)}%`;
    c.lastElementChild.textContent = `🌙 ${Math.ceil(s)}`;
    c.classList.toggle('low', s < 10);
  }
}

// ---------------------------------------------------------------- the controls: drag to walk, tap or hold to squeak

const keys = new Set();
let stick = null, charge = null; // stick: the finger that walks. charge: the finger (or 'key') that is squeaking, and for how long
const power = () => Math.max(0, Math.min(1, ((charge?.t ?? 0) - 0.14) / HOLD));
function letGo() { keys.clear(); stick = null; charge = null; if (w) w.input.x = w.input.y = 0; }
const playing = () => screen === 'play' && w && $('cover').hidden && !holds.size;
const free = () => playing() && !w.won && !(w.hugT > 0);
function letOut() { if (charge && free()) squeak(w, power()); charge = null; }

const KEY = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd' };
function steer() {
  if (stick || !w) return;
  w.input.x = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0); w.input.y = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0);
  if (keys.size) walked = true;
}
window.addEventListener('keydown', (e) => {
  snd.wake();
  if (!playing()) { if (e.code === 'Escape' && $('card').querySelector('[data-act=resume]')) act('resume'); return; }
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat && !charge && free()) charge = { id: 'key', t: 0 }; }
  else if (KEY[e.code]) { e.preventDefault(); if (!w.won) { keys.add(KEY[e.code]); steer(); } }
  else if (e.code === 'KeyP' || e.code === 'Escape') act('pause');
});
window.addEventListener('keyup', (e) => { if (e.code === 'Space' && charge?.id === 'key') letOut(); if (keys.delete(KEY[e.code])) steer(); });
window.addEventListener('blur', letGo);

const cv = $('cv');
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); snd.wake();
  if (!free()) return;
  try { cv.setPointerCapture(e.pointerId); } catch { /* a made-up tap */ }
  if (!stick) stick = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false };
  if (!charge) charge = { id: e.pointerId, t: 0 };
});
cv.addEventListener('pointermove', (e) => {
  if (!stick || e.pointerId !== stick.id || !playing() || w.won) return;
  let dx = e.clientX - stick.x, dy = e.clientY - stick.y;
  const d = Math.hypot(dx, dy);
  if (!stick.on) { if (d < 14) return; stick.on = true; walked = true; if (charge?.id === e.pointerId) charge = null; }
  if (d > 46) { stick.x += dx * (1 - 46 / d); stick.y += dy * (1 - 46 / d); dx *= 46 / d; dy *= 46 / d; } // the stick comes along
  w.input.x = dx / 30; w.input.y = dy / 30;
  const m = Math.hypot(w.input.x, w.input.y);
  if (m > 1) { w.input.x /= m; w.input.y /= m; }
});
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, (e) => {
  if (charge?.id === e.pointerId) { if (t === 'pointerup') letOut(); charge = null; }
  if (stick?.id === e.pointerId) { stick = null; if (w) { w.input.x = w.input.y = 0; steer(); } }
});
document.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------------------------------------------------------------- buttons

async function act(a) {
  if (busy) return;
  snd.sfx('click');
  if (a === 'home') HUB.send({ type: 'home' });
  else if (a === 'goals') HUB.send({ type: 'goals' });
  else if (a === 'sound') { snd.setOn(!snd.isOn()); drawMap(); HUB.send({ type: 'sound', on: snd.isOn() }); }
  else if (a === 'prev' || a === 'next') { placeAt = Math.max(0, Math.min(PLACES.length - 1, placeAt + (a === 'next' ? 1 : -1))); drawMap(); }
  else if (a === 'back') { closeCard(); drawMap(); }
  else if (a === 'map') goMap(cave ? placeOf(cave) : undefined);
  else if (a === 'friends') friends();
  else if (a === 'squeaks') squeaks();
  else if (a === 'pups') pups();
  else if (a === 'run') briefRun();
  else if (a === 'startrun') startRun();
  else if (a === 'play') play();
  else if (a === 'again') { if (cave) play(); else startRun(); }
  else if (a === 'pause' && playing() && !w.won) card(`<h2>Paused</h2><p class="say">${run ? 'The moon waits for you.' : CAVES[w.cave - 1].hint}</p>
    <p class="keys">${touch ? 'Drag to walk. Tap to squeak, or hold for a bigger squeak. You can use two fingers.' : 'Arrow keys walk. Press space to squeak, and hold it for a bigger squeak.'}</p>
    <div class="btns"><button class="btn" data-act="map">Leave</button><button class="btn" data-act="again">Start again</button><button class="btn main" data-act="resume" data-first>Carry on</button></div>`);
  else if (a === 'resume') { closeCard(); lastT = performance.now(); }
  else if (a === 'hint' && playing() && !run) { if (await maths('hint')) { hint = true; snd.say('Follow the fireflies!'); tip('Follow the fireflies!', 5); } }
  else if (a === 'glow' && playing() && !glowUsed) { if (await maths('glow')) { w.glow = glowTime; snd.sfx('glow'); snd.say('You are glowing!'); } glowUsed = true; }
  else if (a === 'relight') { run.relit = true; if (await maths('moon')) { closeCard(); run.left = MOON.relight; snd.say('The moon is back!'); } else endRun(); }
  else if (a === 'norelight') { run.relit = true; endRun(); }
  else if (a === 'double') { const r = result; if (await maths('bonus')) { r.doubled = true; save.flies += r.flies; store(); snd.sfx('buy'); } r.asked = true; if (result === r) drawResult(); }
  else if (a === 'nodouble') { result.asked = true; drawResult(); }
}
document.addEventListener('click', (e) => {
  snd.wake();
  const b = e.target.closest('button');
  if (!b || b.disabled || busy) return;
  const d = b.dataset, Q = SQUEAKS.find((q) => q.id === (d.buy ?? d.hear));
  if (d.act) act(d.act);
  else if (d.cave) { snd.sfx('click'); const id = Number(d.cave); if (screen !== 'map') goMap(placeOf(id)); brief(id); }
  else if (d.pick) { save.friend = d.pick; store(); snd.sfx('buy'); friends(); }
  else if (d.get) getFriend(d.get);
  else if (d.hear) snd.chirp(Q, 0.4);
  else if (d.squeak) { save.squeak = d.squeak; store(); squeaks(); snd.chirp(SQUEAKS.find((q) => q.id === d.squeak), 0.4); }
  else if (Q && save.flies >= Q.cost && !save.squeaks.includes(Q.id)) { save.flies -= Q.cost; save.squeaks.push(Q.id); save.squeak = Q.id; store(); snd.sfx('buy'); squeaks(); }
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

let lastT = performance.now(), left = 0, now = 0, stopped = false, slow = 0;
function step() {
  if (charge) charge.t += DT;
  tick(w);
  for (const ev of w.events.splice(0)) onEvent(ev);
  if (ending > 0) { if ((ending -= DT) <= 0) finished(); return; }
  if (hint && !w.won && (trailT -= DT) <= 0) { trailT = 0.25; trail = wayOn(); }
  if (run && !w.won && (run.left -= DT) <= 0) {
    letGo();
    if (run.relit) endRun();
    else card(`<h2>The moon is going down!</h2><p class="say">You got through ${plural(run.caves, 'cave')}. One right answer brings it back.</p><button class="maths huge" data-act="relight" data-first><b>🌙 Bring back the moon!</b><span>Maths</span></button><button class="tiny" data-act="norelight">No thanks</button>`);
  }
}
/** Where the fireflies go: to the way out, or to the next crystal while a stone door shuts it off. */
function wayOn() {
  const p = w.pip, out = w.things.find((t) => t.k === 'E'), to = (t) => route(w, p.x, p.y, t.x, t.y);
  const way = to(out);
  if (way.there) return way;
  const next = w.things.filter((t) => t.k === 'C').map(to).filter((r) => r.there).sort((a, b) => a.length - b.length);
  return next[0] ?? way;
}
function advance(dt) {
  now += dt;
  if (playing()) {
    if (tipFor > 0 && (tipFor -= dt) <= 0) $('tip').textContent = '';
    left = Math.min(0.1, left + dt);
    while (left >= DT && playing()) { step(); left -= DT; }
  }
  for (const s of sparks) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.97; s.vy *= 0.97; }
  sparks = sparks.filter((s) => s.t > 0);
}
function coach() {
  if (run || w.cave !== 1 || bitsOf(1) || w.won || w.hugT > 0) return '';
  return !w.squeaks ? (touch ? 'Tap to squeak!' : 'Press space!') : !walked ? (touch ? 'Drag to walk' : 'Arrow keys walk') : '';
}
function render() {
  draw(w, { place: placeOf(w.cave), squeak: save.squeak, friend: save.friend, now, trail: hint && !w.won ? trail : null, sparks, charge: charge && charge.t > 0.14 ? power() : null, coach: coach(), gone: w.won, stick: stick?.on ? stick : null });
  drawHud();
}
function frame(time) {
  if (!stopped) {
    const dt = Math.min(0.1, Math.max(0, (time - lastT) / 1000));
    lastT = time;
    if (screen === 'play' && w) { advance(dt); if (w && screen === 'play') render(); slow = Math.max(0, slow + (dt > 0.028 ? 1 : -0.5)); if (slow > 45) { slow = 0; easier(); } }
  }
  requestAnimationFrame(frame);
}

if (/[?&]debug/.test(location.search) || sessionStorage.getItem('echo-test') === '1') {
  window.__echo = { get w() { return w; }, get run() { return run; }, get progress() { return progress; }, set progress(v) { progress = v; }, ANSWERS, CAVES, save, act, brief, squeak, route, step, render, advance, view, set stopped(v) { stopped = v; }, enter };
}
goMap();
document.fonts?.load('800 20px Grandstander').catch(() => {});
show('loading', false);
HUB.send({ type: 'ready' });
requestAnimationFrame(frame);
