/**
 * Pom Patrol's screens (the hub's): the patrols, the Long Patrol, training, outfits and the Cat Book, then the numbers and buttons round a patrol
 * and the cards after it. The five maths moments are asked of the hub from here (js/hub.js askHub): the Big Howl, bonus bones halfway, saving the
 * den, the gold star with double treats, and each new hat or scarf.
 */
import * as A from './audio.js';
import { BOOK, CATS } from './cats.js';
import { askHub, onHub, sendHub } from './hub.js';
import { CALLS } from './lines.js';
import { LONG_SEEDS, PATROLS, PLACES, catsIn, longRound, patrolRounds, pomsFor } from './patrols.js';
import { AIMS, LEARN, POMS, POM_LIST, TOP_STEP } from './poms.js';
import { allStars, buy, finishPatrol, keepSave, nextPatrol, passed, patrolState, placeOpen, save, starsOn, wonSoFar } from './save.js';
import { MAX_LEVEL, TRAINING, WEAR, trainingFor, treatsFor } from './shop.js';
import { Patrol, STEP } from './sim.js';
import { Stage } from './stage.js';

const $ = (id) => document.getElementById(id);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const art = import.meta.glob('../art/**/*.webp', { eager: true, query: '?url', import: 'default' });
const face = (key) => `<span class="face">${art[`../art/faces/${key}.webp`] ? `<img src="${art[`../art/faces/${key}.webp`]}" alt="">` : `<img class="drawn" src="${pics[key === 'biscuit' ? 'barker' : key]}" alt="">`}</span>`;
const back = (n) => (art[`../art/places/${PLACES[n].id}.webp`] ? `style="background-image:linear-gradient(rgba(42,26,16,0) 40%,rgba(42,26,16,.8)),url('${art[`../art/places/${PLACES[n].id}.webp`]}')"` : `data-place="${n}"`);
const num = (n) => Math.round(n).toLocaleString('en-NZ');
const treat = (n) => `🍪 ${num(n)}`;
const bone = (n) => `🦴 ${num(n)}`;
const mins = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const touch = matchMedia('(pointer: coarse)').matches;
/** Bonus bones for a right answer halfway through. */
const bonusBones = (r) => 150 + 30 * r;
const LONG_BONES = 700;
const MOST = PATROLS.length * 3;

const stage = new Stage($('gl'));
stage.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
A.setMusic(save.music);
/** Little pictures of the Poms and cats, taken once. */
const pics = {};
for (const p of POM_LIST) pics[p.id] = stage.picture('pom', p.id);
for (const c of BOOK) pics[c] = stage.picture('cat', c);
const pic = (id, cls = '') => `<img class="pic ${cls}" src="${pics[id]}" alt="">`;

let today = '';
/** New patrols allowed today (null: no limit). Without a hub, no limit. */
let allowed = null;
let hubPause = false;
let soundOn = true;
let screen = 'patrols';
let place = (nextPatrol(save) ?? PATROLS[0]).place;
let longPlace = 0;
/** The patrol on now: { g (the Patrol), kind: 'patrol' | 'long', p, placing, chosen, asking, … }. Null in a menu. */
let now = null;
let speed = 1;
/** 0 to 1: the patrol eases back in after a question. */
let easeIn = 1;
let party = 0;

// ---------------------------------------------------------------- waiting

const waiting = () => hubPause || document.hidden || (now && !$('card').hidden);
const settle = () => A.sleep(hubPause || document.hidden || (now && now.g.phase !== 'over' && !$('card').hidden));
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseCard(); settle(); });

function card(html, cls = '') {
  const box = el(`<div class="box ${cls}" role="dialog" aria-modal="true">${html}</div>`);
  $('card').replaceChildren(box);
  $('card').hidden = false;
  settle();
  box.querySelector('.gold, .btn--main')?.focus({ preventScroll: true });
  return box;
}
function shut() { if (now && !$('card').hidden) easeIn = 0; $('card').hidden = true; $('card').replaceChildren(); settle(); }
const on = (box, sel, fn) => box.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => { A.initAudio(); A.sfx('ui'); fn(b); }));
const call = (key) => sendHub({ type: 'say', text: CALLS[key] });

/** Asks for a maths moment. */
async function moment(kind) {
  const right = await askHub(kind);
  if (right) A.sfx('buy');
  return right;
}

// ---------------------------------------------------------------- the menu

function menu(next = screen) {
  now = null; party = 0;
  $('hud').hidden = true;
  sendHub({ type: 'phase', playing: false });
  A.playSong('menu');
  shut();
  go(next);
}
function go(next) {
  screen = next;
  if (screen === 'outfits') stage.dress(save); else stage.rest();
  drawMenu();
}

const LISTS = [['hats', 'hat', 'Hats'], ['scarves', 'scarf', 'Scarves']];
const prizeReady = (x, kind) => !save[kind].includes(x.id) && allStars(save) >= x.stars;
const anyPrize = () => LISTS.some(([k]) => WEAR[k].some((x) => prizeReady(x, k)));
const canTrain = () => TRAINING.some((u) => save.up[u.k] < MAX_LEVEL && save.treats >= u.cost[save.up[u.k]]);

function backdrop(n) {
  const url = art[`../art/places/${PLACES[n].id}.webp`];
  $('back').dataset.place = n;
  $('back').style.backgroundImage = url ? `url('${url}')` : '';
}
function drawMenu() {
  const m = $('menu');
  m.hidden = false;
  m.className = screen;
  backdrop(screen === 'long' ? longPlace : place);
  m.replaceChildren(el(`<div class="bar">
      <h1>Pom Patrol</h1><span class="pill" aria-label="${allStars(save)} of ${MOST} stars">⭐ ${allStars(save)}/${MOST}</span><span class="pill" aria-label="${save.treats} treats">${treat(save.treats)}</span><span class="gap"></span>
      <button type="button" class="round hub" aria-label="Back to the hub">⌂</button>
      <button type="button" class="round goals" aria-label="Goals and how to play">🏆</button>
      <button type="button" class="round snd ${soundOn ? '' : 'off'}" aria-label="Sound" aria-pressed="${soundOn}">${soundOn ? '🔊' : '🔇'}</button>
      <button type="button" class="round mus ${save.music ? '' : 'off'}" aria-label="Music" aria-pressed="${save.music}" ${A.hasSongs ? '' : 'hidden'}>🎵</button></div>`));
  const mid = el('<div class="mid"></div>');
  m.append(mid);
  ({ patrols, long, training, outfits, book })[screen](mid);
  m.append(el(`<div class="modes">${[['patrols', '🗺️', 'Patrols', ''], ['long', '🌙', 'Long Patrol', ''], ['training', '🦴', 'Training', canTrain()], ['outfits', '🎩', 'Outfits', anyPrize()], ['book', '🐱', 'Cat Book', '']]
    .map(([id, icon, name, dot]) => `<button type="button" class="btn ${id === screen ? 'on' : ''}" data-go="${id}"><i>${icon}</i><span>${name}</span>${dot ? '<em class="dot" aria-label="something new"></em>' : ''}</button>`).join('')}</div>`));
  on(m, '[data-go]', (b) => go(b.dataset.go));
  on(m, '.hub', () => sendHub({ type: 'home' }));
  on(m, '.goals', () => sendHub({ type: 'goals' }));
  on(m, '.snd', () => { setSound(!soundOn); sendHub({ type: 'sound', on: soundOn }); });
  on(m, '.mus', () => { save.music = !save.music; A.setMusic(save.music); keepSave(); drawMenu(); });
}

const starRow = (st) => `<span class="st" aria-label="${st.reduce((a, b) => a + b, 0)} of 3 stars">${st.map((s) => `<span class="${s ? 'got' : ''}">⭐</span>`).join('')}</span>`;
const placeTabs = (at, open) => `<div class="places">${PLACES.map((p, i) => `<button type="button" class="place ${i === at ? 'on' : ''} ${open(i) ? '' : 'locked'}" data-place-tab="${i}" aria-label="${p.name}${open(i) ? '' : ', locked'}"><i>${open(i) ? p.emoji : '🔒'}</i><em>${p.name}</em></button>`).join('')}</div>`;
const WHY = { locked: '🔒', tomorrow: 'Tomorrow' };
/** Who a patrol is about: its boss, the cat met there first, or the Pom who joins for it. */
const starOf = (p) => (p.boss ? face(p.boss) : pic(p.meet ?? POM_LIST.find((x) => x.from === p.i)?.id ?? Object.keys(p.mix)[Object.keys(p.mix).length - 1]));
function patrols(mid) {
  mid.append(el(placeTabs(place, (i) => placeOpen(save, i))));
  const next = nextPatrol(save);
  mid.append(el(`<div class="levels">${PATROLS.filter((p) => p.place === place).map((p) => {
    const state = patrolState(save, p.i, today, allowed), isNext = p === next && state === 'open';
    return `<button type="button" class="level ${state} ${isNext ? 'next' : ''} ${p.boss ? 'boss' : ''}" data-patrol="${p.i}">
      <b class="num">${p.i + 1}</b>${starOf(p)}<span class="name">${p.name}</span>
      ${passed(save, p.i) ? starRow(starsOn(save, p.i)) : `<span class="why">${isNext ? 'Go next!' : WHY[state] ?? ''}</span>`}</button>`;
  }).join('')}</div>`));
  if (!next) mid.append(el('<p class="note">Top Den Ranger! Now collect every star.</p>'));
  else if (patrolState(save, next.i, today, allowed) === 'tomorrow' && next.place === place) mid.append(el('<p class="note">Your next patrol opens tomorrow. Go for more stars, or try a Long Patrol!</p>'));
  on(mid, '[data-place-tab]', (b) => { place = Number(b.dataset.placeTab); go('patrols'); });
  on(mid, '[data-patrol]', (b) => patrolCard(PATROLS[Number(b.dataset.patrol)]));
}

const lossesOn = (p) => (passed(save, p.i) ? 0 : save.losses[p.i] ?? 0);
const STARS = ['Keep the den safe', 'Keep most of your hearts', 'Gold star: answer right afterwards'];
const starList = (st) => `<ul class="stars3">${STARS.map((x, k) => `<li><span class="${st[k] ? 'got' : ''}">⭐</span>${x}</li>`).join('')}</ul>`;

function patrolCard(p) {
  const state = patrolState(save, p.i, today, allowed);
  if (state === 'locked') { on(card('<h2>Locked</h2><p class="say">Win the patrol before it to open this one.</p><button type="button" class="btn btn--main ok">OK</button>'), '.ok', shut); return; }
  const b = p.boss && CATS[p.boss], met = p.meet && !passed(save, p.i) && CATS[p.meet].say;
  const box = card(`<div class="banner" ${back(p.place)}><h2>${p.name}</h2><span>${PLACES[p.place].emoji} Patrol ${p.i + 1} · ${p.rounds} rounds</span></div>
    <div class="row talk">${face(p.boss ?? 'biscuit')}<p class="say">${b ? `<b>${b.name}</b> <span class="trick">${b.say}</span><br>` : ''}“${p.say}” <button type="button" class="hear" aria-label="Hear it">🔈</button></p></div>
    ${met ? `<div class="meet">${pic(p.meet)}<p><b>New: ${CATS[p.meet].name}</b><br>${met}</p></div>` : ''}
    ${starList(starsOn(save, p.i))}
    ${lossesOn(p) ? '<p class="note">It is a little easier this time.</p>' : ''}
    ${state === 'tomorrow' ? '<p class="note">This patrol opens tomorrow.</p>' : ''}
    <div class="row"><button type="button" class="btn back">Back</button>${state === 'open' ? '<button type="button" class="btn btn--main go">Go!</button>' : ''}</div>`);
  const say = () => sendHub({ type: 'say', text: p.say });
  say();
  on(box, '.back', shut);
  on(box, '.hear', say);
  on(box, '.go', () => start('patrol', p));
}

function long(mid) {
  const { rounds, sent } = save.long;
  const pane = el(`<div class="pane"><h2>Long Patrol</h2><p class="more">The cats never stop coming! How many rounds can you guard the den?</p>
    <div class="grounds">${PLACES.map((p, i) => `<button type="button" class="groundbtn ${i === longPlace ? 'on' : ''} ${placeOpen(save, i) ? '' : 'locked'}" data-long="${i}" ${placeOpen(save, i) ? '' : 'disabled'} ${back(i)}><span>${placeOpen(save, i) ? p.name : '🔒 Locked'}</span></button>`).join('')}</div>
    <p>Best: <span class="big">${rounds ? `${rounds} rounds` : 'none yet'}</span>${sent ? ` · Most cats sent home: <span class="big">${num(sent)}</span>` : ''}</p><button type="button" class="btn btn--main go">Go!</button></div>`);
  mid.append(pane);
  on(pane, '[data-long]', (b) => { longPlace = Number(b.dataset.long); go('long'); });
  on(pane, '.go', () => start('long', { place: longPlace, seed: LONG_SEEDS[longPlace], bones: LONG_BONES }));
}

let asking = false;
function training(mid) {
  const list = el('<div class="ups"></div>');
  for (const u of TRAINING) {
    const lvl = save.up[u.k], full = lvl >= MAX_LEVEL, price = u.cost[lvl];
    list.append(el(`<div class="up"><i class="pict">${u.emoji}</i><b>${u.name}</b><span class="pips" aria-label="Level ${lvl} of ${MAX_LEVEL}">${Array.from({ length: MAX_LEVEL }, (_, k) => `<s class="${k < lvl ? 'on' : ''}"></s>`).join('')}</span>
      <em>${full ? 'As good as it gets' : u.fx}</em><button type="button" class="btn buy" data-up="${u.k}" ${full || save.treats < price ? 'disabled' : ''}>${full ? 'Full' : treat(price)}</button></div>`));
  }
  const pane = el('<div class="pane"><h2>Training</h2><p class="more">Win patrols for treats, then train the whole pack. It lasts for good!</p><p class="more">Each upgrade: one maths question</p></div>');
  pane.append(list);
  mid.append(pane);
  // Each upgrade is one maths question: wrong or closed spends nothing, and the button can be tapped again.
  on(mid, '[data-up]', async (b) => {
    if (asking) return;
    asking = true;
    const right = await moment('upgrade');
    asking = false;
    if (!right || !buy(save, b.dataset.up)) return; // buy() checks the treats again
    keepSave();
    if (screen === 'training' && !now) drawMenu();
  });
}

const css = (n) => `#${n.toString(16).padStart(6, '0')}`;
function outfits(mid) {
  const tag = (x, kind, using) => (using ? 'On now' : save[kind].includes(x.id) ? 'Wear it' : prizeReady(x, kind) ? 'Win it!' : `${x.stars} ⭐`);
  const cls = (x, kind) => (save[kind].includes(x.id) ? 'mine' : prizeReady(x, kind) ? 'ready' : 'locked');
  const icon = (x, kind) => (kind === 'scarves' ? `<s class="s-${x.id}" style="--c:${css(x.color)}"></s>` : `<i>${x.emoji}</i>`);
  mid.append(el(`<div class="wardrobe">${LISTS.map(([kind, one, title]) => `<h2>${title}</h2><div class="looks">${WEAR[kind].map((x) => `<button type="button" class="look ${cls(x, kind)} ${save[one] === x.id ? 'on' : ''}" data-kind="${kind}" data-one="${one}" data-id="${x.id}">${icon(x, kind)}<b>${x.name}</b><span class="tag">${tag(x, kind, save[one] === x.id)}</span></button>`).join('')}</div>`).join('')}</div>`));
  on(mid, '[data-id]', async (b) => {
    const { kind, one, id } = b.dataset, x = WEAR[kind].find((v) => v.id === id), ready = prizeReady(x, kind);
    if (ready && !(await moment('unlock'))) return;
    if (ready) save[kind].push(id);
    if (!save[kind].includes(id)) return;
    save[one] = id;
    keepSave();
    if (screen !== 'outfits' || now) return;
    const at = document.querySelector('.wardrobe')?.scrollTop ?? 0;
    stage.dress(save);
    if (ready) A.sfx('win');
    drawMenu();
    document.querySelector('.wardrobe').scrollTop = at;
  });
}

function book(mid) {
  mid.append(el(`<div class="pane"><h2>Cat Book: ${BOOK.filter((k) => save.book[k]).length} of ${BOOK.length}</h2><p class="more">Every cat you have sent home for its tea.</p>
    <div class="cats">${BOOK.map((k) => { const n = save.book[k] ?? 0; return `<div class="cat ${n ? '' : 'new'}">${pic(k)}<b>${n ? CATS[k].name : '???'}</b><span>${n ? `× ${num(n)}` : ''}</span></div>`; }).join('')}</div></div>`));
}

// ---------------------------------------------------------------- a patrol

/** Builds the country (a second or so, behind a picture), then the patrol starts. */
function start(kind, p) {
  $('menu').hidden = true;
  $('hud').hidden = true;
  backdrop(p.place);
  now = null;
  card(`<div class="getting">${pic('barker', 'hop')}<h2>${p.name ?? 'Long Patrol'}</h2><p class="say">Finding the road…</p></div>`, 'plain');
  sendHub({ type: 'phase', playing: true });
  setTimeout(() => requestAnimationFrame(() => begin(kind, p)), 60);
}
function begin(kind, p) {
  const isLong = kind === 'long', train = trainingFor(save.up), world = stage.setWorld(p.place, p.seed);
  const g = new Patrol({ world, rounds: isLong ? null : patrolRounds(p, lossesOn(p)), next: isLong ? (r) => longRound(r, p.seed) : null, train, bones: p.bones, seed: 1 + Math.floor(Math.random() * 1e6), on: (t, d) => { if (now?.g === g) hear(t, d); } });
  now = { g, kind, p, poms: pomsFor(wonSoFar(save), POM_LIST), placing: null, chosen: null, asking: false, lesson: !isLong && p.i === 0 && !passed(save, 0) ? 0 : -1, asked: false };
  easeIn = 1; party = 0; speed = 1; hudKey = ''; owed = 0;
  $('hud').hidden = false;
  $('pops').replaceChildren(); $('banner').className = ''; $('boss').hidden = true;
  drawSide(); drawFoot(true);
  stage.setGame(g, save);
  stage.fit(room());
  A.playSong(p.boss ? 'boss' : 'day');
  shut(); easeIn = 1;
  if (!isLong && p.i > 0 && POM_LIST.some((x) => x.from === p.i) && !passed(save, p.i)) banner(`${POMS[POM_LIST.find((x) => x.from === p.i).id].name.toUpperCase()} IS HERE!`, 'good');
}
/** How much of each side of the screen the buttons cover. */
function room() {
  const s = $('side').getBoundingClientRect(), tall = innerHeight > innerWidth;
  return { l: innerHeight < 480 ? 34 : 0, t: $('top').getBoundingClientRect().bottom, r: tall ? 0 : innerWidth - s.left, b: tall ? innerHeight - s.top + $('foot').offsetHeight : innerHeight < 480 ? 26 : 0 };
}

function banner(text, mood = '') {
  const b = $('banner');
  b.className = '';
  b.textContent = text;
  void b.offsetWidth; // So the same call-out can pop again.
  b.className = `on ${mood}`;
}
/** Bones floating up from where a cat was. */
function float(text, at, cls = '') {
  const p = stage.see(at), box = $('pops');
  while (box.children.length > 10) box.firstChild.remove();
  const d = el(`<div class="${cls}">${text}</div>`);
  d.style.left = `${p.x}px`; d.style.top = `${p.y}px`;
  d.addEventListener('animationend', () => d.remove());
  box.append(d);
}

function hear(type, d) {
  const { g, kind, p } = now;
  stage.hear(type, d);
  if (type === 'place') { A.sfx('place'); if (now.lesson === 0) now.lesson = 1; else if (now.lesson === 1) now.lesson = 2; }
  else if (type === 'learn') { A.sfx('learn'); if (now.lesson === 4) now.lesson = -1; }
  else if (type === 'sell') A.sfx('sell');
  else if (type === 'shot') A.sfx(d.kind);
  else if (type === 'hit') { if (d.kind === 'ball') A.sfx('bonk'); }
  else if (type === 'thump') A.sfx('thump');
  else if (type === 'popped') A.sfx('pop');
  else if (type === 'home') {
    save.book[d.id] = (save.book[d.id] ?? 0) + 1;
    float(`+${d.type.pay}`, d.pos, d.type.boss ? 'big' : '');
    A.sfx(d.type.boss ? 'boss' : 'home');
    if (d.type.boss) { banner(`${d.type.name.toUpperCase()} HAS RUN HOME!`, 'good'); party = 1.5; }
  } else if (type === 'round') {
    const boss = d.boss && CATS[d.boss];
    A.sfx(boss ? 'bossround' : 'round');
    banner(boss ? boss.name.toUpperCase() : g.last && g.rounds ? 'LAST ROUND!' : `ROUND ${d.r}`, boss ? 'sad' : '');
    if (d.r === 1) call('go'); else if (g.last && kind === 'patrol' && !boss) call('last');
    if (now.lesson === 2 || now.lesson === 1) now.lesson = 3;
    if (now.lesson === 3 && d.r === 2) now.lesson = 4;
  } else if (type === 'clear') { A.sfx('clear'); float(`+${d.pay} 🦴`, g.poms.find((x) => x.stats.bake) ?? stage.world.denPosition, 'big'); }
  else if (type === 'treat') setTimeout(() => treatCard(g), 900);
  else if (type === 'leak') { A.sfx('leak'); $('hearts').classList.remove('ouch'); void $('hearts').offsetWidth; $('hearts').classList.add('ouch'); if (!now.leaked) { now.leaked = true; call('leak'); } }
  else if (type === 'frozen') { A.sfx('freeze'); if (!now.froze) { now.froze = true; banner('TAP THE FROZEN POM!', 'sad'); call('frozen'); } }
  else if (type === 'thaw') A.sfx('pop');
  else if (type === 'howl') A.sfx('howl');
  else if (type === 'bone') A.sfx('bone');
  else if (type === 'boned') { if (d.n) { A.sfx('boned'); float(`+${d.n} 🦴`, d, 'big'); } }
  else if (type === 'vanish') banner('WHERE DID HE GO?', 'sad');
  else if (type === 'down') setTimeout(() => downCard(g), 500);
  else if (type === 'over') setTimeout(() => { if (now?.g === g) result(d); }, d.won ? 1400 : 0);
  if (['place', 'learn', 'sell', 'round', 'clear'].includes(type)) { drawSide(); drawFoot(true); }
  if (type === 'over' && d.won) { party = 2.5; banner(p.boss ? 'YOU DID IT!' : 'DEN SAFE!', 'good'); }
}

/** Halfway: bonus bones for a right answer. */
function treatCard(g) {
  if (now?.g !== g || g.phase !== 'play') return;
  if (!$('card').hidden || hubPause) { setTimeout(() => treatCard(g), 500); return; }
  const n = bonusBones(g.round), box = card(`<div class="row talk">${face('biscuit')}<h2>Treat time, Rangers!</h2></div><button type="button" class="gold yes">🦴 +${n} bones!<small>1 maths question</small></button><button type="button" class="btn btn--small no">No thanks</button>`);
  call('treat');
  on(box, '.no', shut);
  on(box, '.yes', async (b) => { b.disabled = true; const right = await moment('treat'); if (now?.g !== g) return; shut(); if (right) { g.giveBones(n); banner(`+${n} BONES!`, 'good'); A.sfx('boned'); drawSide(); } });
}
/** No hearts left: one chance to save the den. */
function downCard(g) {
  if (now?.g !== g || g.phase !== 'down') return;
  if (g.rescued) { g.finish(false); return; }
  if (!$('card').hidden || hubPause) { setTimeout(() => downCard(g), 400); return; }
  call('down');
  const box = card(`<div class="row talk">${face('biscuit')}<h2>The den needs you!</h2></div><button type="button" class="gold yes">❤️ Save the den!<small>1 maths question</small></button><button type="button" class="btn btn--small no">No thanks</button>`);
  const done = (right) => {
    if (now?.g !== g) return;
    shut();
    if (right) { g.rescue(); banner('THE DEN IS SAVED!', 'good'); call('saved'); } else g.finish(false);
  };
  on(box, '.no', () => done(false));
  on(box, '.yes', async (b) => { b.disabled = true; done(await moment('rescue')); });
}
async function wantHowl() {
  if (!now || now.asking || waiting() || !now.g.howlReady) return;
  const at = now;
  at.asking = true;
  const right = await moment('power');
  if (now !== at) return;
  at.asking = false; easeIn = 0;
  at.g.giveHowl(right);
  if (right) { banner('THE BIG HOWL!', 'good'); call('howl'); }
}

// ---------------------------------------------------------------- the Poms down the side, and a chosen Pom

function putAway() { now.placing = null; stage.ghost(null); $('hud').classList.remove('placing'); drawSide(); }
function choose(p) { now.chosen = p; stage.select(p); if (p && now.placing) putAway(); drawSide(); }
function pick(id) {
  const { g } = now;
  if (now.placing === id) { putAway(); return; }
  if (g.bones < POMS[id].cost) { A.sfx('no'); hint(`You need ${POMS[id].cost - g.bones} more bones for ${POMS[id].name}.`); return; }
  choose(null);
  now.placing = id;
  $('hud').classList.add('placing');
  drawSide();
}
function drawSide() {
  const { g, chosen: c, placing, poms } = now, s = $('side');
  if (c && !g.poms.includes(c)) { choose(null); return; }
  s.className = c ? 'panel' : 'shop';
  if (!c) {
    // The buttons stay put (a finger may be dragging a Pom off one); only how they look changes.
    if (s.dataset.for !== String(g.id0 ??= Math.random())) {
      s.dataset.for = String(g.id0);
      s.innerHTML = poms.map((p) => `<button type="button" class="pom" data-pom="${p.id}" aria-label="${p.name}, ${p.cost} bones. ${p.say}">${pic(p.id)}<b>${p.name}</b><span>${bone(p.cost)}</span></button>`).join('');
      s.style.setProperty('--n', poms.length);
      s.querySelectorAll('[data-pom]').forEach((b) => {
        b.addEventListener('pointerdown', (ev) => { if (waiting()) return; A.initAudio(); if (now.placing !== b.dataset.pom) { pick(b.dataset.pom); drag.from = ev.pointerId; } else putAway(); ev.preventDefault(); });
        b.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { pick(b.dataset.pom); ev.preventDefault(); ev.stopPropagation(); } });
      });
    }
    s.querySelectorAll('[data-pom]').forEach((b) => { b.classList.toggle('on', placing === b.dataset.pom); b.classList.toggle('poor', g.bones < POMS[b.dataset.pom].cost); });
    return;
  }
  s.dataset.for = '';
  s.innerHTML = `<div class="head">${pic(c.id)}<div><b>${POMS[c.id].name}</b><span>${c.sent} sent home</span></div><button type="button" class="round x" aria-label="Close">✕</button></div>
    ${LEARN[c.id].map(([name], k) => {
      const { step, why, ok } = g.canLearn(c, k), pips = Array.from({ length: TOP_STEP }, (_, i) => `<s class="${i < c.steps[k] ? 'on' : ''}"></s>`).join('');
      return `<button type="button" class="step ${ok ? 'can' : ''}" data-step="${k}" ${ok ? '' : 'disabled'}><span class="pips">${pips}</span><b>${step ? step.name : name}</b><i>${step ? step.say : why === 'top' ? 'Learned it all!' : 'Only one path goes to the top'}</i>${step ? `<em>${bone(step.cost)}</em>` : ''}</button>`;
    }).join('')}
    <div class="row">${POMS[c.id].dmg ? `<button type="button" class="btn aim"><small>Goes for</small>${AIMS.find(([k]) => k === c.aim)[1]}</button>` : ''}<button type="button" class="btn sell"><small>Send back</small>+${g.sellFor(c)} 🦴</button></div>`;
  on(s, '.x', () => choose(null));
  on(s, '[data-step]', (b) => { if (!g.learn(c, Number(b.dataset.step))) A.sfx('no'); });
  on(s, '.aim', () => { const i = AIMS.findIndex(([k]) => k === c.aim); c.aim = AIMS[(i + 1) % AIMS.length][0]; drawSide(); });
  on(s, '.sell', () => { g.sell(c); choose(null); });
}
let hintT = 0;
function hint(text, secs = 2.6) { $('hint').textContent = text; $('hint').className = 'on'; hintT = secs; }
const WHYNOT = { road: 'Cats walk here. Go beside the road.', water: 'Too wet! Poms like dry grass.', bounds: 'That is outside the map.', den: 'Too close to the den.', tree: 'A tree is in the way.', rock: 'A rock is in the way.', ruin: 'Old stones are in the way.', steep: 'Too steep. Find flat grass.', pom: 'A Pom is already there.', bones: 'You need more bones.' };
const LESSONS = [() => `${touch ? 'Tap' : 'Click'} Barker, then ${touch ? 'tap' : 'click'} the grass beside the road.`, () => 'Good dog! Put one more by the road.', () => 'Ready? Press the green button!', () => 'Tap the lost bones you see for more bones!', () => 'Tap a Pom to teach it something new.'];

// ---------------------------------------------------------------- fingers, mouse and keys

/** What each finger is doing. `from`: a finger that came off a Pom's card (it drags the Pom straight onto the map). */
const drag = { from: -1, pts: new Map(), moved: 0, gap: 0 };
const lift = (ev) => (ev.pointerType === 'mouse' ? 0 : 46); // The Pom shows above the finger, not under it.
function show(x, y) {
  const { g, placing } = now, at = stage.ground(x, y);
  if (!at) return null;
  const s = g.near(placing, at.x, at.z);
  stage.ghost({ id: placing, x: s.x, z: s.z, ok: s.ok, r: POMS[placing].r * g.train.reach });
  return s;
}
function put(x, y) {
  const s = show(x, y), { g, placing } = now;
  if (!s) return;
  const { ok, reason } = g.place(placing, s.x, s.z);
  if (!ok) { A.sfx('no'); hint(WHYNOT[reason]); return; }
  putAway();
}
const over = (ev) => document.elementFromPoint(ev.clientX, ev.clientY)?.closest('#side, #top, #foot');
window.addEventListener('pointerdown', (ev) => {
  A.initAudio();
  if (!now || waiting() || ev.target !== $('gl')) return;
  if (ev.button === 2) { putAway(); return; }
  drag.pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY });
  if (drag.pts.size === 1) drag.moved = 0;
  if (now.placing && drag.pts.size === 1) show(ev.clientX, ev.clientY - (ev.pointerType === 'mouse' ? 0 : 0));
});
window.addEventListener('pointermove', (ev) => {
  if (!now || waiting()) return;
  if (ev.pointerId === drag.from) { if (now.placing && !over(ev)) show(ev.clientX, ev.clientY - lift(ev)); return; }
  const f = drag.pts.get(ev.pointerId);
  if (!f) { if (now.placing && ev.pointerType === 'mouse' && ev.target === $('gl')) show(ev.clientX, ev.clientY); return; }
  const dx = ev.clientX - f.x, dy = ev.clientY - f.y;
  f.x = ev.clientX; f.y = ev.clientY;
  drag.moved = Math.max(drag.moved, Math.hypot(f.x - f.x0, f.y - f.y0));
  if (drag.pts.size === 2) {
    const [a, b] = [...drag.pts.values()], gap = Math.hypot(a.x - b.x, a.y - b.y);
    if (drag.gap) stage.zoom(drag.gap / gap);
    drag.gap = gap; drag.moved = 99;
    stage.pan(dx / 2, dy / 2);
  } else if (now.placing) show(f.x, f.y - (drag.moved > 10 ? lift(ev) : 0));
  else if (drag.moved > 8) stage.pan(dx, dy);
});
function up(ev) {
  if (ev.pointerId === drag.from) { drag.from = -1; if (now?.placing && !waiting() && ev.type === 'pointerup' && !over(ev)) put(ev.clientX, ev.clientY - lift(ev)); return; }
  const f = drag.pts.get(ev.pointerId);
  if (!f) return;
  const alone = drag.pts.size === 1;
  drag.pts.delete(ev.pointerId); drag.gap = 0;
  if (!now || waiting() || !alone || ev.type !== 'pointerup') return;
  if (now.placing) { if (drag.moved < 99) put(f.x, f.y - (drag.moved > 10 ? lift(ev) : 0)); } else if (drag.moved <= 8) tap(f.x, f.y);
}
window.addEventListener('pointerup', up);
window.addEventListener('pointercancel', up);
/** A tap on the map: a lost bone, a frozen Pom, or a Pom to teach. */
function tap(x, y) {
  const { g } = now, reach = touch ? 52 : 40, near = (p, high) => { const s = stage.see(p, high); return Math.hypot(s.x - x, s.y - y); };
  const b = g.finds.find((o) => near(o, 1.9) < reach);
  if (b) { g.pickBone(b); return; }
  const [d, p] = g.poms.map((o) => [near(o, 2.4), o]).sort((a, c) => a[0] - c[0])[0] ?? [999, null];
  if (d > reach) { choose(null); return; }
  if (p.ice > 0) { g.thaw(p); return; }
  A.sfx('ui');
  choose(p);
}
$('gl').addEventListener('contextmenu', (ev) => ev.preventDefault());
$('gl').addEventListener('wheel', (ev) => { ev.preventDefault(); if (now) stage.zoom(Math.exp(ev.deltaY * 0.0012)); }, { passive: false });
const keys = {};
window.addEventListener('keydown', (ev) => {
  if (!now) return;
  if (ev.code === 'Escape' || ev.code === 'KeyP') { if (ev.repeat) return; if (now.placing) putAway(); else if (now.chosen) choose(null); else if ($('card').querySelector('.keep')) shut(); else pauseCard(); return; }
  if (waiting() || now.g.phase === 'over') return;
  keys[ev.code] = true;
  if (ev.code.startsWith('Arrow')) ev.preventDefault();
  if (ev.repeat) return;
  const n = Number(ev.key);
  if (n >= 1 && n <= now.poms.length) pick(now.poms[n - 1].id);
  else if (ev.code === 'KeyQ') void wantHowl();
  else if (ev.code === 'KeyF') faster();
  else if (ev.code === 'Space' && ev.target === document.body) { ev.preventDefault(); now.g.startRound(); }
});
window.addEventListener('keyup', (ev) => { keys[ev.code] = false; });
window.addEventListener('blur', () => { for (const k of Object.keys(keys)) keys[k] = false; drag.pts.clear(); });

function faster() { speed = (speed % 3) + 1; hudKey = ''; }
$('pauseBtn').addEventListener('click', () => pauseCard());
$('speedBtn').addEventListener('click', () => { A.sfx('ui'); faster(); });
$('howlBtn').addEventListener('click', () => void wantHowl());
$('goBtn').addEventListener('click', () => { A.initAudio(); if (now && !waiting() && !now.g.startRound()) A.sfx('no'); });

// ---------------------------------------------------------------- after a patrol

function result(r) {
  const { g, kind, p } = now, isLong = kind === 'long';
  sendHub({ type: 'finish' });
  if (now.placing) putAway();
  if (now.chosen) choose(null);
  const again = !isLong && passed(save, p.i), before = wonSoFar(save);
  save.sent += r.sent; save.poms += r.poms;
  now.out = isLong ? { won: r.rounds > 0 } : finishPatrol(save, p.i, r.won, r.hearts, today);
  now.r = r;
  now.treats = treatsFor({ kind: isLong ? 'long' : again ? 'again' : 'first', rounds: r.rounds, hearts: r.hearts, boss: !!p.boss, won: r.won });
  save.treats += now.treats; save.earned += now.treats;
  if (isLong) { now.best = r.rounds > save.long.rounds; save.long = { rounds: Math.max(save.long.rounds, r.rounds), sent: Math.max(save.long.sent, r.sent) }; }
  else if (r.won && p.i === 0) save.quick = save.quick ? Math.min(save.quick, Math.round(r.time)) : Math.round(r.time);
  now.joined = !isLong && wonSoFar(save) > before ? POM_LIST.find((x) => x.from === wonSoFar(save)) : null;
  keepSave();
  A.playSong('menu');
  A.sfx(now.out.won ? 'win' : 'lose');
  call(isLong ? (now.best ? 'best' : 'won') : !r.won ? 'lost' : now.out.first && p.i === PATROLS.length - 1 ? 'champion' : p.boss ? 'beat' : 'won');
  resultCard();
}

function resultCard() {
  const { g, kind, p, r, out, treats, best, asked, doubled, joined } = now, isLong = kind === 'long', st = isLong ? null : starsOn(save, p.i);
  const offer = out.won && !asked, gold = offer && st && !st[2], next = nextPatrol(save), nextState = next ? patrolState(save, next.i, today, allowed) : null, onward = !isLong && out.won && !offer;
  const title = isLong ? (best ? 'New best Long Patrol!' : 'What a patrol!') : !r.won ? 'So close!' : p.boss ? `${CATS[p.boss].name} has run home!` : 'The den is safe!';
  const box = card(`<h2 class="${out.won ? 'won' : ''}">${title}</h2>
    ${p.boss && r.won ? `<div class="row">${face('biscuit')}<b class="big">1 : 0</b>${face(p.boss)}</div>` : isLong ? `<p class="big">${r.rounds} rounds</p>` : ''}
    <p class="facts"><span>🐱 ${r.sent} sent home</span>${isLong ? `<span>⏱️ ${mins(r.time)}</span>` : `<span>❤️ ${g.hearts} of ${g.full}</span>`}</p>
    <p class="cashline">${doubled ? '2 × ' : ''}<b>${treat(doubled ? treats / 2 : treats)}</b></p>
    ${st && r.won ? starList(st) : ''}
    ${isLong && !best && save.long.rounds ? `<p class="say">Your best is ${save.long.rounds} rounds.</p>` : ''}
    ${!isLong && !r.won ? `<p class="say">You got to round ${g.round} of ${g.rounds.length}. It will be a little easier next time.${canTrain() ? ' And you can train the pack!' : ''}</p>` : ''}
    ${offer ? `<button type="button" class="gold star">${gold ? '⭐ Gold star and double treats!' : '🍪 Double your treats!'}<small>1 maths question</small></button><button type="button" class="btn btn--small skip">Skip</button>` : ''}
    ${!offer && joined ? `<div class="meet">${pic(joined.id)}<p><b>${joined.name} has joined the pack!</b><br>${joined.say}</p></div>` : ''}
    ${!offer && anyPrize() ? '<button type="button" class="gold prize">🎁 New prize ready!<small>See it in Outfits</small></button>' : ''}
    ${onward && nextState === 'tomorrow' ? '<p class="note">Your next patrol opens tomorrow. Go for more stars, or try a Long Patrol!</p>' : ''}
    ${onward && !next && p.i === PATROLS.length - 1 ? '<p class="note">You are the top Den Ranger!</p>' : ''}
    ${offer ? '' : `<div class="row"><button type="button" class="btn menu">Menu</button>${canTrain() ? '<button type="button" class="btn fix">🦴 Train</button>' : ''}<button type="button" class="btn ${onward && nextState === 'open' ? '' : 'btn--main'} again">${out.won ? 'Play again' : 'Try again!'}</button>${onward && nextState === 'open' ? '<button type="button" class="btn btn--main next">Next patrol!</button>' : ''}</div>`}`, 'wide');
  if (!offer && joined && !now.said) { now.said = true; call('join'); }
  on(box, '.menu', () => { if (!isLong && out.won && next && nextState !== 'locked') place = next.place; menu(isLong ? 'long' : 'patrols'); });
  on(box, '.fix', () => menu('training'));
  on(box, '.prize', () => menu('outfits'));
  on(box, '.again', () => start(kind, p));
  on(box, '.next', () => { place = next.place; menu('patrols'); patrolCard(next); });
  on(box, '.skip', () => { now.asked = true; resultCard(); });
  on(box, '.star', async (b) => {
    b.disabled = true;
    const at = now, right = await moment('star');
    at.asked = true;
    if (right) {
      if (st) { const s = [...starsOn(save, p.i)]; s[2] = 1; save.stars[p.i] = s; }
      save.treats += at.treats; save.earned += at.treats; at.treats *= 2; at.doubled = true;
      keepSave(); party = 2;
    }
    if (now === at) resultCard();
  });
}

function pauseCard() {
  if (!now || !$('card').hidden || now.g.phase === 'over' || now.g.phase === 'down') return;
  const { kind, p, g } = now, box = card(`<h2>Paused</h2><button type="button" class="btn btn--main keep">Keep going</button>
    <button type="button" class="btn auto">Rounds start: ${g.auto ? 'by themselves' : 'when I say'}</button>
    <div class="row"><button type="button" class="btn again">Start again</button><button type="button" class="btn menu">Menu</button></div>`);
  on(box, '.keep', shut);
  on(box, '.auto', (b) => { g.auto = !g.auto; b.textContent = `Rounds start: ${g.auto ? 'by themselves' : 'when I say'}`; });
  on(box, '.again', () => start(kind, p));
  on(box, '.menu', () => menu(kind === 'long' ? 'long' : 'patrols'));
}

// ---------------------------------------------------------------- the numbers round a patrol

let hudKey = '', footKey = '';
const nextCats = (g) => { if (g.last) return ''; const round = g.next(g.round + 1); return Object.entries(catsIn(round)).map(([k, n]) => `<span>${pic(k)}${CATS[k].boss ? '' : n}</span>`).join(''); };
function drawFoot(again) {
  const { g, lesson } = now, b = $('goBtn'), show = !g.going && !g.last && (g.phase === 'ready' || g.phase === 'play'), key = show ? `${g.round}|${lesson}` : '';
  if (!again && key === footKey) { if (show && g.rest > 0) { const s = b.querySelector('u'); if (s) s.style.width = `${(100 * g.rest) / 7}%`; } return; }
  footKey = key;
  b.hidden = !show || lesson === 0 || lesson === 1;
  if (show) b.innerHTML = `<b>${g.round ? 'Next round' : 'Start'} ▶</b><i>${nextCats(g)}</i>${g.auto && g.round ? '<u></u>' : ''}`;
  b.classList.toggle('beat', !g.round);
}
let sideBones = -1;
function drawHud(real) {
  const { g, lesson, poms } = now;
  const key = `${g.hearts}|${g.bones}|${g.round}|${speed}`;
  if (key !== hudKey) {
    hudKey = key;
    $('hearts').textContent = `❤️ ${g.hearts}`;
    $('bones').textContent = bone(g.bones);
    $('rounds').textContent = g.rounds ? `${Math.max(1, g.round)} / ${g.rounds.length}` : `Round ${Math.max(1, g.round)}`;
    $('speedBtn').textContent = `${speed}×`;
    // The cards change only when something can or can't be paid for now.
    const can = [...poms.map((p) => p.cost), ...(now.chosen ? [0, 1].map((k) => g.canLearn(now.chosen, k).step?.cost ?? 0) : [])].reduce((n, c, i) => n + (g.bones >= c ? 2 ** i : 0), 0);
    if (can !== sideBones) { sideBones = can; if (drag.from < 0) drawSide(); }
  }
  drawFoot();
  const boss = g.cats.find((c) => c.type.boss), bb = $('boss');
  bb.hidden = !boss;
  if (boss) { if (bb.dataset.id !== boss.id) { bb.dataset.id = boss.id; bb.innerHTML = `${face(boss.id)}<b>${boss.type.name}</b><s><i></i></s>`; } bb.querySelector('i').style.width = `${Math.max(0, (100 * boss.hp) / boss.max)}%`; }
  const going = g.howlT > 0, hb = $('howlBtn');
  $('howl').hidden = going || g.howlReady || g.round < 1;
  $('howl').firstElementChild.style.width = `${100 * g.howl}%`;
  hb.hidden = !(going || (g.howl >= 1 && g.going));
  const text = going ? `AROOO! <span>${Math.ceil(g.howlT)}</span>` : `🌕 Big Howl!<small>1 maths question${touch ? '' : ' · press Q'}</small>`;
  if (hb.dataset.text !== text) { hb.dataset.text = text; hb.innerHTML = text; hb.className = going ? 'gold going' : 'gold'; }
  if (hintT > 0) { if ((hintT -= real) <= 0) $('hint').className = ''; } else if (lesson >= 0 && !(lesson === 3 && !g.finds.length) && !(lesson === 4 && (now.chosen || g.bones < 90))) { const t = LESSONS[lesson](); if ($('hint').textContent !== t) $('hint').textContent = t; $('hint').className = 'on lesson'; } else if (now.placing && touch) { $('hint').textContent = 'Tap the grass by the road.'; $('hint').className = 'on'; } else $('hint').className = '';
}

function setSound(v) { soundOn = v; A.setMuted(!v); if (!$('menu').hidden) drawMenu(); }
onHub({
  pause: (v) => { if (hubPause && !v) easeIn = 0; hubPause = v; settle(); },
  sound: (v) => setSound(v),
  today: (d, n) => { today = d; allowed = n; if (!$('menu').hidden) drawMenu(); },
});
window.addEventListener('resize', () => { if (now) setTimeout(() => { if (now) stage.fit(room()); }, 60); });

// ---------------------------------------------------------------- the clock

let last = 0, owed = 0, odd = false;
/** Moves everything on by `ms` and draws (the tests call this themselves). */
function frame(ms, draw = true) {
  if (hubPause || document.hidden) return;
  const real = Math.min(100, ms) / 1000;
  if (!now) { if (draw) stage.frame(0, real); return; }
  const { g } = now, held = waiting();
  let k = speed;
  if (easeIn < 1 && !held) { easeIn = Math.min(1, easeIn + ms / 900); k *= 0.15 + 0.85 * easeIn; }
  let moved = 0;
  if (!held) { owed += real * k; while (owed >= STEP && moved < 14) { g.step(STEP); owed -= STEP; moved++; } if (moved === 14) owed = 0; }
  if (!held) { const s = 60 * 9 * real; if (keys.ArrowLeft || keys.KeyA) stage.pan(s, 0); if (keys.ArrowRight || keys.KeyD) stage.pan(-s, 0); if (keys.ArrowUp || keys.KeyW) stage.pan(0, s); if (keys.ArrowDown || keys.KeyS) stage.pan(0, -s); }
  if (party > 0) { party -= real; if (Math.random() < real * 7) stage.party(); }
  if (!now) return;
  if (!$('hud').hidden && !held) drawHud(real);
  if (draw && (!held || party > 0)) stage.frame(held ? real : moved * STEP, real);
}
function loop(t) {
  if (!debug?.stopped) requestAnimationFrame(loop);
  const ms = t - last;
  odd = !odd;
  if (!now && odd) return; // Behind the menu every second frame will do: easier on a Chromebook.
  last = t;
  frame(ms);
}

const debug = window.__pomDebug || new URLSearchParams(location.search).has('debug') ? { stopped: false, stage, save, start, begin, menu, go, frame, PATROLS, POMS, resultCard, get now() { return now; }, set speed(v) { speed = v; } } : null;
if (debug) window.__pom = debug;
menu('patrols');
sendHub({ type: 'ready' });
requestAnimationFrame(loop);
