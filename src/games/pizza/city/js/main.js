/**
 * Block City Pizza Dash's screens (the hub's; the city, the kart and the blocks grew from Trevor Banks's): the shifts, Pizza
 * Rush, My City and the garage, then the clock, map, arrows and buttons of a go, and the cards round it. The four maths moments
 * are asked of the hub from here (js/hub.js askHub): three turbos, a second chance, the gold star and each new kart.
 */
import { AREAS } from './areas.js';
import { Blocks, MAX_BLOCKS, PALETTE, RAMP, starter } from './blocks.js';
import { Dash, RESCUE_SECONDS, TURBOS } from './dash.js';
import { askHub, onHub, sendHub, closed } from './hub.js';
import { KARTS, TOPPERS } from './karts.js';
import { kartBody, rivalBody } from './models.js';
import { allStars, areaOpen, beaten, keepSave, loseTo, nextShift, save, shiftState, starsOn, winOver } from './save.js';
import { GOAL_TEXT, SHIFTS, eased, rushShift } from './shifts.js';
import { Sound } from './sound.js';
import { Stage } from './stage.js';
import { DIRS, HALF } from './world.js';

const $ = (id) => document.getElementById(id);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const sound = new Sound();
sound.musicOn = save.music;
const stage = new Stage($('stage'));
const touch = stage.touch;
document.body.classList.toggle('touch', touch);

/** The painted area cards (docs/pizza-art/config.json), by area id. */
const ART = Object.fromEntries(Object.entries(import.meta.glob('../art/areas/*-800.webp', { eager: true, query: '?url', import: 'default' })).map(([p, url]) => [p.match(/(\w+)-800/)[1], url]));

let today = '';
/** New shifts allowed today (null: no limit). Without a hub, no limit. */
let allowed = null;
let hubPause = false;
let soundOn = true;
let screen = 'shifts';
let area = (nextShift(save) ?? SHIFTS[0]).area;
let rushArea = 0;
/** The go on now: { go, kind: 'shift' | 'rush' | 'city', shift, asked }. */
let now = null;
/** A maths question has been asked for and not answered yet. */
let asking = false;

// ---------------------------------------------------------------- waiting

const settle = () => {
  stage.paused = !!(hubPause || asking || document.hidden || (now && !$('card').hidden));
  sound.asleep = document.hidden;
  sound.music(now ? 0.17 : 0.3);
};
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (now?.kind === 'city') keepCity(); if (now && $('card').hidden) pauseCard(); } settle(); });

function card(html, wide = false) {
  const box = el(`<div class="box ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div>`);
  $('card').replaceChildren(box);
  $('card').hidden = false;
  settle();
  box.querySelector('.gold, .btn--main')?.focus({ preventScroll: true });
  return box;
}
function shut() { $('card').hidden = true; $('card').replaceChildren(); settle(); }
const on = (box, sel, fn) => box.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => { sound.unlock(); sound.click(); fn(b); }));

// Games Hub: the gold star question opens by itself about a second after its card shows, at most once every two minutes.
const AUTO_OFFER_GAP_MS = 120_000;
let lastAutoOffer = 0;
function autoOffer(stillThere, open) {
  setTimeout(() => {
    if (!stillThere() || Date.now() - lastAutoOffer < AUTO_OFFER_GAP_MS) return;
    lastAutoOffer = Date.now();
    open();
  }, 1000);
}

/** Asks for a maths moment; the city waits while the question is up. */
async function moment(kind) {
  if (asking) return false;
  asking = true;
  settle();
  const right = await askHub(kind);
  asking = false;
  settle();
  if (right) sound.good();
  return right;
}

// ---------------------------------------------------------------- the menu

function menu(next = screen) {
  screen = next;
  now = null;
  sound.engine(false);
  $('hud').hidden = true;
  shut();
  sendHub({ type: 'phase', playing: false });
  drawMenu();
}

function drawMenu() {
  const m = $('menu'), scroll = m.querySelector('.rack')?.scrollTop ?? 0;
  stage.play(null, screen === 'rush' ? rushArea : screen === 'city' ? 0 : area);
  settle();
  m.hidden = false;
  m.replaceChildren(el(`<div class="bar">
      <h1>Block City Pizza Dash</h1><span class="stars" aria-label="${allStars(save)} of 60 stars">⭐ ${allStars(save)}/60</span><span class="stars" aria-label="${save.coins} coins">🪙 ${save.coins}</span><span class="gap"></span>
      <button type="button" class="round hub" aria-label="Back to the hub">⌂</button>
      <button type="button" class="round goals" aria-label="Goals and how to play">🏆</button>
      <button type="button" class="round snd ${soundOn ? '' : 'off'}" aria-label="Sound" aria-pressed="${soundOn}">${soundOn ? '🔊' : '🔇'}</button>
      <button type="button" class="round mus ${save.music ? '' : 'off'}" aria-label="Music" aria-pressed="${save.music}">🎵</button></div>`));
  const mid = el('<div class="mid"></div>');
  m.append(mid);
  ({ shifts, rush, city, garage })[screen](mid);
  const ready = KARTS.some(kartReady);
  m.append(el(`<div class="modes">${[['shifts', '🍕 Shifts'], ['rush', '🔥 Pizza Rush'], ['city', '🧱 My City'], ['garage', `🏎️ Garage${ready ? ' ✨' : ''}`]]
    .map(([id, name]) => `<button type="button" class="btn ${id === screen ? 'on' : ''}" data-go="${id}">${name}</button>`).join('')}</div>`));
  const rack = m.querySelector('.rack');
  if (rack) rack.scrollTop = scroll;
  on(m, '[data-go]', (b) => { screen = b.dataset.go; drawMenu(); });
  on(m, '.hub', () => sendHub({ type: 'home' }));
  on(m, '.goals', () => sendHub({ type: 'goals' }));
  on(m, '.snd', () => { setSound(!soundOn); sendHub({ type: 'sound', on: soundOn }); });
  on(m, '.mus', () => { save.music = !save.music; sound.musicOn = save.music; keepSave(); settle(); drawMenu(); });
}

const areaTabs = (picked) => `<div class="cups">${AREAS.map((a, i) => {
  const open = areaOpen(save, i);
  return `<button type="button" class="cup ${i === picked ? 'on' : ''} ${open ? '' : 'locked'}" data-area="${i}" aria-label="${a.name}${open ? '' : ', locked'}"><i>${open ? a.emoji : '🔒'}</i><em>${a.name}</em></button>`;
}).join('')}</div>`;
const rivalPhoto = (s) => `<img src="${stage.photo(`rival${s.area}`, rivalBody(s.area), false)}" alt="">`;
const face = (s) => (s.boss ? rivalPhoto(s) : `<b class="emo">${s.emoji}</b>`);

function shifts(mid) {
  const next = nextShift(save);
  mid.append(el(areaTabs(area)));
  mid.append(el(`<div class="foes">${SHIFTS.filter((s) => s.area === area).map((s) => {
    const state = shiftState(save, s.i, today, allowed), isNext = s === next && state === 'open', st = starsOn(save, s.i);
    return `<button type="button" class="foe ${state} ${isNext ? 'next' : ''} ${s.boss ? 'boss' : ''}" data-shift="${s.i}">
      <span class="pic">${state === 'locked' ? '<b class="emo">🔒</b>' : face(s)}</span><span>${state === 'locked' ? '???' : s.name}</span>
      ${beaten(save, s.i) ? `<span class="st" aria-label="${st.reduce((a, b) => a + b, 0)} of 3 stars">${st.map((x) => `<span class="${x ? 'got' : ''}">⭐</span>`).join('')}</span>` : `<span class="why">${isNext ? 'Play next!' : state === 'tomorrow' ? 'Tomorrow' : state === 'locked' ? 'Locked' : ''}</span>`}</button>`;
  }).join('')}</div>`));
  if (!next) mid.append(el('<p class="note">You are the best pizza driver ever! Now collect every star.</p>'));
  else if (shiftState(save, next.i, today, allowed) === 'tomorrow' && next.area === area) mid.append(el('<p class="note">Your next shift opens tomorrow. Go for more stars, or try Pizza Rush!</p>'));
  on(mid, '[data-area]', (b) => { area = Number(b.dataset.area); drawMenu(); });
  on(mid, '[data-shift]', (b) => shiftCard(SHIFTS[Number(b.dataset.shift)]));
}

const winText = (s) => (s.boss ? `Deliver ${s.orders} pizzas before ${s.name}` : `Deliver ${s.orders} pizzas in time`) + (s.carry > 1 ? ` (carry ${s.carry} at once)` : '');
const starList = (s, st) => `<ul class="stars3">${[winText(s), GOAL_TEXT[s.goal[0]](s.goal[1]), 'Gold star: answer right after a win']
  .map((t, k) => `<li><span class="${st[k] ? 'got' : ''}">⭐</span>${t}</li>`).join('')}</ul>`;

function shiftCard(s) {
  const state = shiftState(save, s.i, today, allowed);
  if (state === 'locked') {
    const box = card(`<b class="emo">🔒</b><h2>Not yet!</h2><p class="say">Finish the shift before this one to open it.</p><button type="button" class="btn btn--main ok">OK</button>`);
    on(box, '.ok', shut);
    return;
  }
  const a = AREAS[s.area], art = ART[a.id];
  const box = card(`<div class="top" ${art ? `style="background-image:url(${art})"` : ''}><div class="face">${face(s)}</div></div>
    <h2>${s.name}</h2><p class="say">“${s.say}”</p>${starList(s, starsOn(save, s.i))}
    ${state === 'tomorrow' ? '<p class="note">You can play this shift tomorrow.</p>' : ''}
    <div class="row"><button type="button" class="btn back">Back</button><button type="button" class="btn hear" aria-label="Hear it">🔈</button>${state === 'open' ? '<button type="button" class="btn btn--main go">Drive!</button>' : ''}</div>`);
  sendHub({ type: 'say', text: s.say });
  on(box, '.back', shut);
  on(box, '.hear', () => sendHub({ type: 'say', text: s.say }));
  on(box, '.go', () => start('shift', s));
}

function rush(mid) {
  mid.append(el(areaTabs(rushArea)));
  const pane = el(`<div class="pane"><h2>Pizza Rush</h2><p>Every pizza adds seconds to the clock. How many can you deliver?</p>
    <p>Best: <span class="big">${save.bestRush}</span> pizzas</p>${save.longJump ? `<p class="more">Longest jump: ${save.longJump} m</p>` : ''}<button type="button" class="btn btn--main go">Drive!</button></div>`);
  mid.append(pane);
  on(mid, '[data-area]', (b) => { const i = Number(b.dataset.area); if (!areaOpen(save, i)) return; rushArea = i; drawMenu(); });
  on(pane, '.go', () => start('rush', rushShift(rushArea)));
}

function city(mid) {
  const n = save.blocks === null ? 0 : save.blocks.length / 6;
  const pane = el(`<div class="pane"><h2>My City</h2><p>No clock and no cars. Stack blocks, build ramps, then drive over them!</p>
    <p class="more">${n ? `You have placed ${n} of ${MAX_BLOCKS} blocks. They are all saved.` : 'A little stunt ramp is waiting for you.'}</p><button type="button" class="btn btn--main go">Let’s build!</button></div>`);
  mid.append(pane);
  on(pane, '.go', () => start('city', { ...rushShift(0), name: 'My City' }));
}

const kartReady = (k) => !save.karts.includes(k.id) && allStars(save) >= k.stars;
const bars = (k) => `<span class="bars">${[['Speed', (k.top - 0.94) / 0.22], ['Zip', (k.go - 0.9) / 0.32], ['Turning', (k.turn - 0.93) / 0.24]].map(([n, v]) => `<em>${n}<i><u style="width:${Math.round(Math.min(1, v) * 100)}%"></u></i></em>`).join('')}</span>`;

function garage(mid) {
  const rack = el('<div class="rack"></div>');
  for (const k of KARTS) {
    const mine = save.karts.includes(k.id), ready = kartReady(k), using = k.id === save.kart;
    const c = el(`<button type="button" class="bat ${using ? 'using' : ''} ${mine ? 'mine' : ready ? 'ready' : 'locked'}"><img src="${stage.photo(`kart-${k.id}`, kartBody(k))}" alt="">${k.name}${bars(k)}<span>${using ? 'Driving it' : mine ? 'Drive it' : ready ? 'Answer to win it!' : `Needs ${k.stars} ⭐`}</span></button>`);
    c.addEventListener('click', async () => {
      sound.unlock();
      if (ready && !(await moment('kart'))) return;
      if (ready && !save.karts.includes(k.id)) save.karts.push(k.id);
      if (!save.karts.includes(k.id)) return;
      save.kart = k.id;
      keepSave();
      if (screen === 'garage' && !now) drawMenu();
    });
    rack.append(c);
  }
  rack.append(el('<h2 class="wide">Helmet toppers</h2>'));
  for (const t of TOPPERS) {
    const mine = save.tops.includes(t.id), can = save.coins >= t.price, using = t.id === save.top;
    const helmet = [[0, -0.4, 0, 0.6, 0.6, 0.6, 0xffcc99], [0, 0, 0, 0.68, 0.22, 0.68, 0xffd600], [-0.15, -0.36, 0.31, 0.1, 0.12, 0.02, 0x222222], [0.15, -0.36, 0.31, 0.1, 0.12, 0.02, 0x222222]];
    const c = el(`<button type="button" class="bat ${using ? 'using' : ''} ${mine ? 'mine' : can ? 'can' : 'locked'}"><img src="${stage.photo(`top-${t.id}`, [...helmet, ...t.blocks.map(([x, y, z, ...r]) => [x, y + 0.1, z, ...r])], false)}" alt="">${t.name}<span>${using ? 'Wearing it' : mine ? 'Wear it' : `🪙 ${t.price}`}</span></button>`);
    on2(c, () => {
      if (!mine) { if (!can) return; save.coins -= t.price; save.tops.push(t.id); sound.good(); }
      save.top = t.id;
      keepSave();
      drawMenu();
    });
    rack.append(c);
  }
  mid.append(rack);
}
const on2 = (b, fn) => b.addEventListener('click', () => { sound.unlock(); sound.click(); fn(); });

// ---------------------------------------------------------------- a go

function start(kind, s) {
  shut();
  $('menu').hidden = true;
  $('hud').hidden = false;
  const shift = kind === 'shift' && !beaten(save, s.i) ? eased(s, save.losses[s.i] ?? 0) : s;
  const blocks = kind === 'city' ? new Blocks(save.blocks ?? starter()) : null;
  const go = new Dash({ shift, kart: save.kart, mode: kind === 'city' ? 'free' : kind, blocks, on: (t, d) => { if (now?.go === go) hear(t, d); } });
  now = { go, kind, shift: s, asked: kind === 'city', got: 0, ready: kind === 'city' ? 0 : 2.2, saidBest: false, goalSaid: false };
  go.waiting = now.ready > 0;
  sendHub({ type: 'phase', playing: true });
  stage.look = { kart: save.kart, top: save.top };
  stage.building = false;
  stage.play(go);
  build = { on: false, what: 0, rub: false };
  keys.clear();
  Object.assign(pad, { id: null, x: 0, y: 0 });
  pressed.drift = pressed.brake = false;
  makeMap();
  settle();
  $('hud').dataset.kind = kind;
  $('call').className = '';
  call(kind === 'city' ? 'My City!' : s.boss ? `Race ${s.name}!` : 'Ready…');
  drawScore();
  drawButtons();
  drawKit();
  const first = kind === 'shift' && s.i === 0 && !beaten(save, 0);
  hint(first ? (touch ? ['Slide your left thumb to steer', 'Your kart drives by itself. Follow the orange arrows!'] : ['Drive with the arrow keys', 'Follow the orange arrows to Tony’s Pizza!'])
    : kind === 'shift' && s.i === 2 && !beaten(save, 2) ? [touch ? 'Hold Drift while you turn' : 'Hold Space while you turn', 'Slide till the sparks go orange, then let go for a boost!'] : null, first ? 12 : 9);
}

function call(text, mood = '') {
  const c = $('call');
  c.className = '';
  c.textContent = text;
  if (!text) return;
  void c.offsetWidth; // So the same call-out can pop again.
  c.className = `on ${mood}`;
}
let hintLeft = 0;
function hint(h, secs = 6) { $('hint').innerHTML = h ? `<b>${h[0]}</b>${h[1] ?? ''}` : ''; hintLeft = secs; }

function drawScore(pop = '') {
  const { go, kind, shift } = now, box = $('score');
  if (kind === 'city') { box.innerHTML = `<span>🧱 ${go.blocks.pieces.size}/${MAX_BLOCKS}</span>`; $('goal').textContent = ''; return; }
  const clock = go.left === null ? '' : `<b class="clock ${go.left <= 10 ? 'low' : ''}">${Math.ceil(go.left)}</b>`;
  const mine = `<span class="${pop === 'pizza' ? 'pop' : ''}">🍕 ${go.delivered}${kind === 'rush' ? '' : `/${shift.orders}`}</span>`;
  box.innerHTML = shift.boss ? `${mine}<span class="vs ${pop === 'rival' ? 'pop' : ''}">${rivalPhoto(shift)}${go.rival.delivered}/${shift.orders}</span><span>🪙 ${go.coinsGot + go.tips}</span>` : `${clock}${mine}<span>🪙 ${go.coinsGot + go.tips}</span>`;
  drawGoal();
}

function drawGoal() {
  const { go, kind, shift } = now, g = $('goal');
  g.className = '';
  if (kind !== 'shift') { g.textContent = save.bestRush ? `Best: ${save.bestRush}` : ''; return; }
  if (starsOn(save, shift.i)[1]) { g.textContent = ''; return; }
  const [what, n] = shift.goal, count = { coins: go.coinsGot, jump: Math.floor(go.longest), drift: go.drifts }[what];
  const met = count >= n, lost = (what === 'bumps' && go.bumps > n) || (what === 'left' && (go.left < n || go.rescued));
  g.className = met ? 'met' : lost ? 'lost' : '';
  g.textContent = met ? '⭐ Done! Now finish the shift' : `⭐ ${GOAL_TEXT[what](n)}${count !== undefined ? ` (${count}/${n})` : what === 'bumps' ? ` (${go.bumps} so far)` : ''}`;
  if (met && !now.goalSaid) { now.goalSaid = true; call('Star goal done!', 'good'); sound.good(); }
}

function drawButtons() {
  const { go, kind } = now;
  $('askTurbo').hidden = now.asked;
  const t = $('turboBtn');
  t.hidden = !go.turbos;
  t.querySelector('small').textContent = `×${go.turbos}`;
  $('driftBtn').hidden = !touch || build.on;
  $('brakeBtn').hidden = !touch || build.on;
  $('pad').hidden = !touch;
  $('map').hidden = kind === 'city' && build.on;
}

async function wantTurbo() {
  if (!now || now.asked || stage.paused || now.go.over() || now.go.held) return;
  const mine = now;
  now.asked = true;
  drawButtons();
  const right = await moment('turbo');
  if (now !== mine) return;
  if (right) { mine.go.giveTurbos(); call(`${TURBOS} turbos!`, 'good'); hint(touch ? ['Tap 🚀 to zoom!'] : ['Press T to zoom!'], 5); }
  drawButtons();
}
function useTurbo() { if (now && !stage.paused && now.go.useTurbo()) drawButtons(); }

function hear(type, d) {
  stage.hear(type, d);
  const { go, kind, shift } = now;
  if (type === 'coin') { sound.coin(d.n); drawScore(); } else if (type === 'bump') {
    sound.bump(d.hard);
    drawGoal();
    if (shift.goal?.[0] === 'bumps' && kind === 'shift') call('Bump!', 'bad');
  } else if (type === 'boost') sound.boost();
  else if (type === 'drift') { call(d.level === 2 ? 'Super drift!' : 'Drift boost!', 'good'); drawGoal(); } else if (type === 'jump') { if (d.up > 2) sound.jump(); } else if (type === 'land') {
    sound.land();
    if (d.len >= 6) call(`${Math.floor(d.len)} metre jump!`, d.len >= 14 ? 'good' : '');
    drawGoal();
  } else if (type === 'splash') { sound.splash(); call(AREAS[shift.area].id === 'dino' ? 'Muddy!' : 'Splash!'); } else if (type === 'pickup') {
    sound.pickup();
    call(d.n > 1 ? `${d.n} pizzas on board!` : 'Pizza on board!', 'good');
    if (kind === 'shift' && shift.i === 0 && !beaten(save, 0)) hint(go.delivered ? null : ['Follow the arrows to the house', 'Drive into its glowing ring!'], 5);
  } else if (type === 'deliver') {
    sound.deliver();
    call(kind === 'rush' ? `+${d.plus} seconds!` : go.toGo() ? (d.hot ? 'Hot and yummy!' : 'Delivered!') : 'All delivered!', 'good');
    if (kind === 'rush' && save.bestRush > 2 && !now.saidBest && d.n === save.bestRush + 1) { now.saidBest = true; setTimeout(() => { if (now?.go === go) call('New best!', 'good'); }, 900); }
    drawScore('pizza');
  } else if (type === 'rival') { sound.beep(true); if (d.n < d.of) call(d.n === d.of - 1 ? `${shift.name} has one left!` : `${shift.name} delivered one!`, 'bad'); drawScore('rival'); } else if (type === 'tick') sound.tick(d.left);
  else if (type === 'lastChance') lastChance();
  else if (type === 'over') { sound.engine(false); const mine = now; setTimeout(() => { if (now === mine) result(d.won); }, d.won ? 1300 : 300); }
}

function lastChance() {
  const { go, kind, shift } = now, left = kind === 'shift' ? go.toGo() : 0;
  sound.engine(false);
  const box = card(shift.boss
    ? `<div class="face">${rivalPhoto(shift)}</div><h2>${shift.name} is about to win!</h2><p class="say">Pop a tyre and take back that last delivery?</p><button type="button" class="gold yes">Flat tyre!<small>1 maths question</small></button><button type="button" class="btn btn--small no">No thanks</button>`
    : `<h2>Time’s up!</h2><p class="say">${kind === 'rush' ? `${go.delivered} pizzas so far.` : `Only ${left} ${left === 1 ? 'pizza' : 'pizzas'} to go!`}</p><button type="button" class="gold yes">${RESCUE_SECONDS} more seconds!<small>1 maths question</small></button><button type="button" class="btn btn--small no">No thanks</button>`);
  on(box, '.no', () => { shut(); go.letItEnd(); });
  on(box, '.yes', async (b) => {
    b.disabled = true;
    const right = await moment('rescue');
    if (now?.go !== go) return;
    shut();
    if (right) { go.rescue(); drawScore(); call(shift.boss ? 'Pop! Flat tyre!' : `${RESCUE_SECONDS} more seconds!`, 'good'); } else go.letItEnd();
  });
}

/** What a finished go adds to the save, whatever happened. */
function bank() {
  const { go } = now;
  save.coins += go.coinsGot + go.tips;
  save.delivered += go.delivered;
  save.longJump = Math.max(save.longJump, Math.floor(go.longest));
}

function result(won) {
  const { go, kind, shift } = now;
  bank();
  hint(null);
  $('askTurbo').hidden = $('turboBtn').hidden = true;
  if (kind === 'rush') {
    const best = go.delivered > save.bestRush;
    if (best) save.bestRush = go.delivered;
    keepSave();
    sendHub({ type: 'finish' });
    (best ? () => sound.win() : () => sound.good())();
    const box = card(`<h2>${best ? 'New best!' : 'Great driving!'}</h2><div class="big">🍕 ${go.delivered}</div><p class="say">pizzas delivered${best ? '' : `. Your best is ${save.bestRush}`}</p><p class="tip">You earned 🪙 ${go.coinsGot + go.tips}</p>
      <div class="row"><button type="button" class="btn menu">Menu</button><button type="button" class="btn btn--main again">Again!</button></div>`);
    on(box, '.menu', () => menu());
    on(box, '.again', () => start('rush', shift));
    return;
  }
  const readyBefore = KARTS.filter(kartReady).length;
  if (won) {
    winOver(save, shift.i, go.goalMet(), today);
    const ms = Math.round(go.time * 1000);
    if (shift.i === 0 && (!save.firstDash || ms < save.firstDash)) { save.firstDash = ms; now.fastest = true; }
  } else loseTo(save, shift.i);
  keepSave();
  sendHub({ type: 'finish' });
  if (won) sound.win(); else sound.lose();
  resultCard(won, readyBefore);
}

function resultCard(won, readyBefore) {
  const { go, shift } = now, st = starsOn(save, shift.i), gold = won && !st[2] && !now.goldAsked, after = won && !gold;
  const next = nextShift(save), nextState = next ? shiftState(save, next.i, today, allowed) : null, newKart = KARTS.filter(kartReady).length > readyBefore;
  const title = won ? (shift.boss ? `You beat ${shift.name}!` : 'Shift done!') : shift.boss ? `${shift.name} wins this time` : 'Out of time';
  const time = `${go.time.toFixed(1)} seconds`;
  const box = card(`<div class="row"><div class="face">${won && shift.boss ? '<span class="cupwon">🏆</span>' : face(shift)}</div><div><h2>${title}</h2><div class="tip">${won ? `${time}${now.fastest ? ' (your fastest!)' : ''} · ` : ''}🪙 ${go.coinsGot + go.tips} earned</div></div></div>
    ${won ? starList(shift, st) : `<p class="say">${(save.losses[shift.i] ?? 0) >= 1 && !beaten(save, shift.i) ? (shift.boss ? `${shift.name} will be a bit slower next time.` : 'You get a bit more time next go.') : 'Good try! Slide round corners for a boost.'}</p>`}
    ${gold ? '<button type="button" class="gold star">Win the gold star!<small>1 maths question</small></button><button type="button" class="btn btn--small skip">Skip</button>' : ''}
    ${after && newKart ? '<button type="button" class="gold karts">🏎️ New kart ready!<small>See it in your garage</small></button>' : ''}
    ${after && nextState === 'tomorrow' ? '<p class="note">Your next shift opens tomorrow. Go for more stars, or try Pizza Rush!</p>' : ''}
    ${after && !next && shift.i === SHIFTS.length - 1 ? '<p class="note">You are the best pizza driver ever!</p>' : ''}
    ${gold ? '' : `<div class="row"><button type="button" class="btn menu">Menu</button><button type="button" class="btn ${after && nextState === 'open' ? '' : 'btn--main'} again">${won ? 'Drive again' : 'Try again!'}</button>${after && nextState === 'open' ? '<button type="button" class="btn btn--main next">Next shift!</button>' : ''}</div>`}`);
  on(box, '.menu', () => { if (won && next && nextState !== 'locked') area = next.area; menu('shifts'); });
  on(box, '.again', () => start('shift', shift));
  on(box, '.next', () => { area = next.area; menu('shifts'); shiftCard(next); });
  on(box, '.karts', () => menu('garage'));
  on(box, '.skip', () => { now.goldAsked = true; resultCard(won, readyBefore); });
  on(box, '.star', async (b) => {
    b.disabled = true;
    const mine = now;
    const right = await moment('star');
    if (!right && closed) { b.disabled = false; return; } // "Not now": the gold button stays
    mine.goldAsked = true;
    if (right) { const s = [...starsOn(save, shift.i)]; s[2] = 1; save.stars[shift.i] = s; keepSave(); }
    if (now === mine) resultCard(won, readyBefore);
  });
  if (gold) {
    const mine = now, star = box.querySelector('.star');
    autoOffer(() => now === mine && star.isConnected && !$('card').hidden && !star.disabled && !asking && !hubPause, () => star.click());
  }
}

function pauseCard() {
  if (!now || !$('card').hidden || now.go.held || now.go.over()) return;
  const { kind, shift } = now, isCity = kind === 'city';
  sound.engine(false);
  const box = card(`<h2>Paused</h2><button type="button" class="btn btn--main ok">Keep ${isCity ? 'building' : 'driving'}</button>
    <div class="row">${isCity ? '<button type="button" class="btn wipe">Clear my blocks</button>' : '<button type="button" class="btn again">Start again</button>'}<button type="button" class="btn menu">${isCity ? 'Menu' : 'Stop and go to the menu'}</button></div>
    ${touch ? '' : `<p class="tip">Arrow keys or WASD: drive. Space: drift. T: turbo.${isCity ? ' Click: build. Right click: rub out.' : ''}</p>`}`);
  on(box, '.ok', shut);
  on(box, '.again', () => start(kind, shift));
  on(box, '.menu', () => { if (isCity) keepCity(); else { bank(); keepSave(); } menu(); });
  on(box, '.wipe', () => {
    const b2 = card('<h2>Clear every block?</h2><p class="say">You can’t get them back.</p><div class="row"><button type="button" class="btn btn--main no">Keep them</button><button type="button" class="btn yes">Clear them</button></div>');
    on(b2, '.no', shut);
    on(b2, '.yes', () => { now.go.blocks.clear(); stage.drawBlocks(now.go.blocks); keepCity(); drawScore(); shut(); });
  });
}

// ---------------------------------------------------------------- building in My City

let build = { on: false, what: 0, rub: false };
const keepCity = () => { save.blocks = now.go.blocks.text(); keepSave(); };

function drawKit() {
  const k = $('kit');
  k.hidden = now.kind !== 'city';
  if (k.hidden) return;
  k.innerHTML = `<button type="button" class="btn mode">${build.on ? '🏎️ Drive' : '🧱 Build'}</button>${build.on ? `${PALETTE.map(([name, c], i) => `<button type="button" class="chip ${!build.rub && build.what === i ? 'on' : ''}" data-what="${i}" aria-label="${name}" style="background:#${c.toString(16).padStart(6, '0')}"></button>`).join('')}<button type="button" class="chip ${!build.rub && build.what === RAMP ? 'on' : ''}" data-what="${RAMP}" aria-label="Ramp">📐</button><button type="button" class="chip ${build.rub ? 'on' : ''}" data-rub aria-label="Rub out">🧽</button>` : ''}`;
  on(k, '.mode', () => setBuild(!build.on));
  on(k, '[data-what]', (b) => { build.what = Number(b.dataset.what); build.rub = false; drawKit(); });
  on(k, '[data-rub]', () => { build.rub = true; drawKit(); });
}
function setBuild(yes) {
  build.on = stage.building = yes;
  stage.showGhost(null);
  drawKit();
  drawButtons();
  hint(yes ? [touch ? 'Tap to put a block down' : 'Click to put a block down', touch ? 'Your left thumb moves the kart' : 'Right click rubs one out. The arrow keys move you.'] : ['Now drive over it!'], 5);
}
/** What a tap at a spot would do: { put } or { rub }. */
function aimAt(x, y, rub) {
  const { go } = now, { o, d } = stage.ray(x, y), hit = go.blocks.aim(o, d, go.world.solids);
  if (!hit) return null;
  if (rub) return hit.piece && { rub: hit.piece };
  if (!hit.cell) return null;
  let what = build.what;
  if (what === RAMP) { const k = go.kart, fx = Math.sin(k.heading), fz = Math.cos(k.heading); what += DIRS.reduce((best, [dx, dz], i) => (dx * fx + dz * fz > DIRS[best][0] * fx + DIRS[best][1] * fz ? i : best), 0); }
  const p = { x: hit.cell[0], y: hit.cell[1], z: hit.cell[2], what };
  return go.blocks.fits(p, go.world.solids, go.kart) && { put: p };
}
function tapAt(x, y, rub) {
  const { go } = now;
  if (!rub && go.blocks.pieces.size >= MAX_BLOCKS) { call('That is every block!'); return; }
  const a = aimAt(x, y, rub);
  if (!a) return;
  if (a.rub) { go.blocks.remove(a.rub); sound.remove(); } else { go.blocks.add(a.put); sound.place(); }
  stage.drawBlocks(go.blocks);
  drawScore();
  keepCity();
}

// ---------------------------------------------------------------- hands

const keys = new Set(), pressed = { drift: false, brake: false }, pad = { id: null, x: 0, y: 0 };
const has = (...k) => k.some((x) => keys.has(x));

stage.input = () => {
  let steer = (has('arrowleft', 'a') ? 1 : 0) - (has('arrowright', 'd') ? 1 : 0), throttle = has('arrowup', 'w') ? 1 : 0;
  if (has('arrowdown', 's')) throttle = -1;
  if (touch) {
    if (pad.id !== null) steer = -pad.x;
    if (!keys.size) throttle = build.on ? (Math.abs(pad.y) > 0.25 ? -Math.sign(pad.y) * 0.8 : 0) : pressed.brake ? -1 : 1;
    if (build.on && Math.abs(pad.x) < 0.2) steer = 0;
  }
  return { throttle, steer, drift: pressed.drift || has(' ', 'shift') };
};

window.addEventListener('keydown', (e) => {
  if (!now || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (!$('card').hidden) { if (k === 'escape' && $('card').querySelector('.ok')) shut(); return; }
  if (stage.paused) return;
  if (k === 'escape' || k === 'p') { pauseCard(); return; }
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  sound.unlock();
  if (e.repeat) return;
  keys.add(k);
  if (k === 't' || k === 'e' || k === 'enter') { if (now.go.turbos) useTurbo(); else if (k !== 'enter') void wantTurbo(); } else if (k === 'h') sound.horn();
  else if (k === 'b' && now.kind === 'city') setBuild(!build.on);
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => { keys.clear(); pressed.drift = pressed.brake = false; dropPad(); });

for (const [id, what] of [['driftBtn', 'drift'], ['brakeBtn', 'brake']]) {
  const b = $(id);
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); sound.unlock(); b.setPointerCapture(e.pointerId); pressed[what] = true; b.classList.add('down'); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { pressed[what] = false; b.classList.remove('down'); });
}
$('turboBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); useTurbo(); });
$('askTurbo').addEventListener('click', () => { sound.unlock(); $('askTurbo').blur(); void wantTurbo(); });
$('pauseBtn').addEventListener('click', () => { sound.unlock(); $('pauseBtn').blur(); pauseCard(); });

// The left half of the screen steers: the thumb's first spot is the middle. In build mode only the pad itself steers.
const knob = $('pad').firstElementChild;
function dropPad() { Object.assign(pad, { id: null, x: 0, y: 0 }); $('pad').classList.remove('held'); $('pad').style.cssText = ''; knob.style.transform = ''; }
const canvas = stage.canvas;
let tap = null;
canvas.addEventListener('pointerdown', (e) => {
  sound.unlock();
  if (!now || stage.paused) return;
  const home = $('pad').getBoundingClientRect(), r = home.width / 2;
  const onPad = Math.hypot(e.clientX - home.left - r, e.clientY - home.top - r) < r * 1.25;
  if (touch && pad.id === null && (onPad || (!build.on && e.clientX < window.innerWidth * 0.55))) {
    canvas.setPointerCapture(e.pointerId);
    pad.id = e.pointerId;
    pad.ox = build.on ? home.left + r : e.clientX;
    pad.oy = build.on ? home.top + r : e.clientY;
    $('pad').classList.add('held');
    if (!build.on) $('pad').style.cssText = `left:${pad.ox - r}px;top:${pad.oy - r}px;bottom:auto`;
    movePad(e);
  } else if (build.on) tap = { id: e.pointerId, x: e.clientX, y: e.clientY, rub: build.rub || e.button === 2 };
});
function movePad(e) {
  const reach = 52, x = e.clientX - pad.ox, y = e.clientY - pad.oy, cx = Math.max(-reach, Math.min(reach, x)), cy = Math.max(-reach, Math.min(reach, y));
  const dead = Math.max(0, Math.abs(cx) - 6) / (reach - 6);
  pad.x = Math.sign(cx) * dead ** 0.85;
  pad.y = cy / reach;
  knob.style.transform = `translate(${cx}px, ${build.on ? cy : 0}px)`;
}
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId === pad.id) movePad(e);
  else if (build.on && e.pointerType === 'mouse' && now && !stage.paused) { const a = aimAt(e.clientX, e.clientY, build.rub); stage.showGhost(a ? a.put ?? { ...a.rub } : null, !!a?.rub); }
});
canvas.addEventListener('pointerup', (e) => {
  if (e.pointerId === pad.id) dropPad();
  else if (tap && tap.id === e.pointerId) { if (build.on && now && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 14) tapAt(e.clientX, e.clientY, tap.rub); tap = null; }
});
canvas.addEventListener('pointercancel', (e) => { if (e.pointerId === pad.id) dropPad(); tap = null; });
window.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------------------------------------------------------------- the little map

let ground = null;
const hex = (c) => `#${c.toString(16).padStart(6, '0')}`;
function makeMap() {
  const w = now.go.world, n = 520, k = n / (HALF * 2), c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d');
  g.fillStyle = hex(w.area.road);
  g.fillRect(0, 0, n, n);
  for (const [x, , z, bw, , d, color] of w.boxes.filter((b) => b[3] * b[5] > 40 && b[3] < HALF && b[5] < HALF)) { g.fillStyle = hex(color); g.fillRect((x + HALF - bw / 2) * k, (z + HALF - d / 2) * k, bw * k, d * k); }
  ground = c;
}
/** The map turns with the kart, so up is always the way you are driving. Stops off the edge sit on the rim. */
function drawMap() {
  const cv = $('map'), g = cv.getContext('2d'), { go } = now, k = go.kart, n = cv.width, R = n / 2, zoom = n / 74;
  g.clearRect(0, 0, n, n);
  g.save();
  g.beginPath();
  g.arc(R, R, R - 4, 0, 7);
  g.clip();
  g.fillStyle = hex(go.area.outer);
  g.fillRect(0, 0, n, n);
  g.translate(R, R);
  g.rotate(Math.PI + k.heading);
  g.scale(zoom, zoom);
  g.translate(-k.x, -k.z);
  g.drawImage(ground, -HALF, -HALF, HALF * 2, HALF * 2);
  if (go.guide.length > 1) { g.strokeStyle = '#ff7a1a'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); go.guide.forEach((p, i) => (i ? g.lineTo(p.x, p.z) : g.moveTo(k.x, k.z))); g.stroke(); }
  g.fillStyle = '#fff';
  for (const c of go.cars) { g.beginPath(); g.arc(c.x, c.z, 1.1, 0, 7); g.fill(); }
  g.restore();
  const dot = (x, z, size, text, color) => {
    const dx = x - k.x, dz = z - k.z, s = Math.sin(k.heading), c = Math.cos(k.heading);
    let mx = (dz * s - dx * c) * zoom, my = -(dx * s + dz * c) * zoom;
    const d = Math.hypot(mx, my), most = R - 26;
    if (d > most) { mx *= most / d; my *= most / d; }
    g.beginPath();
    g.arc(R + mx, R + my, size, 0, 7);
    g.fillStyle = color;
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = '#fff';
    g.stroke();
    if (text) { g.font = `${size * 1.25}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, R + mx, R + my + 2); }
  };
  for (const s of go.goals()) dot(s.ring.x, s.ring.z, 21, s.color ? '🏠' : '🍕', s.color ? hex(s.color) : '#ffb300');
  if (go.rival) dot(go.rival.x, go.rival.z, 17, SHIFTS[now.shift.i].emoji, '#7a1fa2');
  g.beginPath();
  g.moveTo(R, R - 20); g.lineTo(R + 14, R + 15); g.lineTo(R, R + 7); g.lineTo(R - 14, R + 15);
  g.closePath();
  g.fillStyle = '#ff3b3b';
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = '#fff';
  g.stroke();
}

let slow = 0;
stage.onFrame = (dt, busy) => {
  if (!now) return;
  const { go } = now, k = go.kart;
  sound.engine(!busy && !go.over() && !go.held, Math.min(1.5, Math.abs(k.speed) / 18), !!k.drift, k.air);
  if (busy) return;
  if (now.ready > 0) { now.ready -= dt; if (now.ready <= 0.8 && go.waiting) { go.waiting = false; call('Go!', 'good'); sound.horn(); } }
  if (hintLeft > 0 && (hintLeft -= dt) <= 0) $('hint').innerHTML = '';
  if ((slow += dt) < 0.08) return;
  slow = 0;
  if (now.kind !== 'city' && !go.over() && Math.ceil(go.left ?? 0) !== now.shown) { now.shown = Math.ceil(go.left ?? 0); drawScore(); }
  if (!$('map').hidden) drawMap();
};

// ---------------------------------------------------------------- the hub

function setSound(yes) { soundOn = yes; sound.mute(!yes); if (!now && !$('menu').hidden) drawMenu(); }
onHub({
  pause: (p) => { hubPause = p; if (p) { keys.clear(); sound.engine(false); } settle(); },
  sound: (yes) => { if (yes !== soundOn) setSound(yes); },
  today: (d, n) => { today = d; allowed = n; if (!now && $('card').hidden) drawMenu(); },
});
window.addEventListener('pagehide', () => { if (now?.kind === 'city') keepCity(); });
if (new URLSearchParams(location.search).has('debug') || window.__bcpDebug) window.__bcp = { get now() { return now; }, stage, save, start, menu, SHIFTS, hear, result };

menu();
sendHub({ type: 'ready' });
