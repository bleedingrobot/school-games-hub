/**
 * Saucer Snatch's screens (the hub's): the missions, Sky Rush, the workshop, the saucers and hats and the Space Zoo, then the numbers round a
 * flight and the cards after it. The maths moments (one before each upgrade too) are asked of the hub from here (js/hub.js askHub): the Mega Beam, extra time, the gold
 * star with double coins, and each new saucer, beam or hat.
 */
import * as A from './audio.js';
import { askHub, onHub, sendHub } from './hub.js';
import { CALLS } from './lines.js';
import { MISSIONS, RIVALS, TRICKS, goalOf, rivalOf, torchesFor } from './missions.js';
import { setBin } from './models.js';
import { HALF, PLACES, layOut } from './places.js';
import { allStars, buy, finishMission, keepSave, missionState, nextMission, passed, placeOpen, save, starsOn } from './save.js';
import { LOOKS, MAX_LEVEL, UPGRADES, coinsFor, extraTime, statsFor } from './shop.js';
import { Flight, MEGA_TIME, MORE_TIME, RUSH_MORE, STEP, COMBO_TIME } from './sim.js';
import { Stage } from './stage.js';
import { KINDS, ZOO } from './things.js';
import bin from '../models/models.bin?url';

const $ = (id) => document.getElementById(id);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const art = import.meta.glob('../art/**/*.webp', { eager: true, query: '?url', import: 'default' });
const css = (n) => `#${n.toString(16).padStart(6, '0')}`;
const face = (key, hidden) => `<span class="face ${key} ${hidden ? 'hidden' : ''}">${art[`../art/faces/${key}.webp`] ? `<img src="${art[`../art/faces/${key}.webp`]}" alt="">` : '🛸'}</span>`;
const back = (n) => (art[`../art/places/${PLACES[n].id}.webp`] ? `style="background-image:linear-gradient(rgba(20,16,60,0) 35%,rgba(20,16,60,.78)),url('${art[`../art/places/${PLACES[n].id}.webp`]}')"` : `data-place="${n}"`);
const num = (n) => Math.round(n).toLocaleString('en-NZ');
const coin = (n) => `🪙 ${num(n)}`;
const mins = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const touch = matchMedia('(pointer: coarse)').matches;
if (touch) document.body.classList.add('touch');

const stage = new Stage($('gl'));
stage.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
A.setMusic(save.music);

let today = '';
/** New missions allowed today (null: no limit). Without a hub, no limit. */
let allowed = null;
let hubPause = false;
let soundOn = true;
let screen = 'missions';
let place = (nextMission(save) ?? MISSIONS[0]).place;
let rushPlace = 0;
let zooPlace = 0;
/** The flight on now: { f, kind: 'mission' | 'rush', m, power: 'ready' | 'asking' | 'used', … }. Null in a menu. */
let now = null;
/** 0 to 1: the flight eases back in after a question. */
let easeIn = 1;
let party = 0;

// ---------------------------------------------------------------- waiting

const waiting = () => hubPause || document.hidden || (now && !$('card').hidden);
const settle = () => { A.sleep(hubPause || document.hidden || (now && now.f.phase !== 'over' && now.f.phase !== 'timeup' && !$('card').hidden)); if (waiting()) letGo(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseCard(); settle(); });

function card(html, cls = '') {
  const box = el(`<div class="box ${cls}" role="dialog" aria-modal="true">${html}</div>`);
  $('card').replaceChildren(box);
  $('card').hidden = false;
  settle();
  box.querySelector('.btn--main, .gold')?.focus({ preventScroll: true });
  return box;
}
function shut() { if (now && !$('card').hidden) easeIn = 0; $('card').hidden = true; $('card').replaceChildren(); settle(); }
const on = (box, sel, fn) => box.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => { A.initAudio(); A.sfx('ui'); fn(b); }));
const call = (key) => sendHub({ type: 'say', text: CALLS[key] });

/** An upgrade question is up (or on its way): no second one. */
let buying = false;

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
  A.setHum(0);
  A.playSong('menu');
  shut();
  go(next);
}
function go(next) {
  screen = next;
  backdrop();
  drawMenu();
}

const look = () => { const b = LOOKS.beams.find((x) => x.id === save.beam); return { ship: save.ship, beam: b.color, rainbow: b.id === 'rainbow', hat: save.hat }; };
/** Behind the menu: the pupil's saucer busy by itself over this place, or close up in the workshop. */
let behind = '';
function backdrop(again) {
  const show = screen === 'workshop' || screen === 'saucers', at = screen === 'rush' ? rushPlace : screen === 'zoo' ? zooPlace : place, want = `${show}${at}`;
  if (!again && behind === want) return;
  behind = want;
  stage.setFlight(new Flight({ place: at, seed: 90, stats: statsFor(save.up), goal: { type: 'show' }, seconds: Infinity, auto: !show }), show ? 'show' : 'menu', 'day', look());
}

const LISTS = [['ships', 'ship'], ['beams', 'beam'], ['hats', 'hat']];
const prizeReady = (x, kind) => !save[kind].includes(x.id) && allStars(save) >= x.stars;
const anyPrize = () => LISTS.some(([k]) => LOOKS[k].some((x) => prizeReady(x, k)));
const canUpgrade = () => UPGRADES.some((u) => save.up[u.k] < MAX_LEVEL && save.coins >= u.cost[save.up[u.k]]);

function drawMenu() {
  const m = $('menu');
  m.hidden = false;
  m.className = screen === 'workshop' || screen === 'saucers' ? 'show' : '';
  m.replaceChildren(el(`<div class="bar">
      <h1>Saucer Snatch</h1><span class="pill" aria-label="${allStars(save)} of 60 stars">⭐ ${allStars(save)}/60</span><span class="pill cash">${coin(save.coins)}</span><span class="gap"></span>
      <button type="button" class="round hub" aria-label="Back to the hub">⌂</button>
      <button type="button" class="round goals" aria-label="Goals and how to play">🏆</button>
      <button type="button" class="round snd ${soundOn ? '' : 'off'}" aria-label="Sound" aria-pressed="${soundOn}">${soundOn ? '🔊' : '🔇'}</button>
      <button type="button" class="round mus ${save.music ? '' : 'off'}" aria-label="Music" aria-pressed="${save.music}">🎵</button></div>`));
  const mid = el('<div class="mid"></div>');
  m.append(mid);
  ({ missions, rush, workshop, saucers, zoo })[screen](mid);
  m.append(el(`<div class="modes">${[['missions', '🛸', 'Missions', ''], ['rush', '⏱️', 'Sky Rush', ''], ['workshop', '🔧', 'Workshop', canUpgrade()], ['saucers', '🎩', 'Saucers', anyPrize()], ['zoo', '🐄', 'Space Zoo', '']]
    .map(([id, icon, name, dot]) => `<button type="button" class="btn ${id === screen ? 'on' : ''}" data-go="${id}"><i>${icon}</i><span>${name}</span>${dot ? '<em class="dot" aria-label="something new"></em>' : ''}</button>`).join('')}</div>`));
  on(m, '[data-go]', (b) => go(b.dataset.go));
  on(m, '.hub', () => sendHub({ type: 'home' }));
  on(m, '.goals', () => sendHub({ type: 'goals' }));
  on(m, '.snd', () => { setSound(!soundOn); sendHub({ type: 'sound', on: soundOn }); });
  on(m, '.mus', () => { save.music = !save.music; A.setMusic(save.music); keepSave(); drawMenu(); });
}

const placeTabs = (at, open) => `<div class="places">${PLACES.map((p, i) => `<button type="button" class="place ${i === at ? 'on' : ''} ${open(i) ? '' : 'locked'}" data-place-tab="${i}" aria-label="${p.name}${open(i) ? '' : ', locked'}"><i>${open(i) ? p.emoji : '🔒'}</i><em>${p.name}</em></button>`).join('')}</div>`;
const TYPE = { score: '🎯', list: '📋', rival: '⚔️' };
const WHY = { locked: '🔒', tomorrow: 'Tomorrow' };
function missions(mid) {
  mid.append(el(placeTabs(place, (i) => placeOpen(save, i))));
  const next = nextMission(save);
  mid.append(el(`<div class="levels">${MISSIONS.filter((m) => m.place === place).map((m) => {
    const state = missionState(save, m.i, today, allowed), isNext = m === next && state === 'open', st = starsOn(save, m.i);
    return `<button type="button" class="level ${state} ${isNext ? 'next' : ''} ${m.boss ? 'boss' : ''}" data-mission="${m.i}" ${back(m.place)}>
      <b class="num">${m.i + 1}</b>${m.boss ? face(m.boss, state === 'locked') : `<i class="type">${TYPE[m.type]}</i>`}<span class="name">${m.name}</span>
      ${passed(save, m.i) ? `<span class="st" aria-label="${st.reduce((a, b) => a + b, 0)} of 3 stars">${st.map((s) => `<span class="${s ? 'got' : ''}">⭐</span>`).join('')}</span>` : `<span class="why">${isNext ? 'Fly next!' : WHY[state] ?? ''}</span>`}</button>`;
  }).join('')}</div>`));
  if (!next) mid.append(el('<p class="note">Captain of the galaxy! Now collect every star.</p>'));
  else if (missionState(save, next.i, today, allowed) === 'tomorrow' && next.place === place) mid.append(el('<p class="note">Your next mission opens tomorrow. Go for more stars, or try a Sky Rush!</p>'));
  on(mid, '[data-place-tab]', (b) => { place = Number(b.dataset.placeTab); go('missions'); });
  on(mid, '[data-mission]', (b) => missionCard(MISSIONS[Number(b.dataset.mission)]));
}

const lossesOn = (m) => (passed(save, m.i) ? 0 : save.losses[m.i] ?? 0);
const wants = (list, got = {}) => Object.entries(list).map(([k, n]) => { const left = Math.max(0, n - (got[k] ?? 0)); return `<span class="want ${left ? '' : 'done'}" data-kind="${k}" aria-label="${left} ${KINDS[k].name}"><i>${KINDS[k].emoji}</i><b>${left || '✓'}</b></span>`; }).join('');
function starList(m, st, goal) {
  const t = m.type === 'score' ? [`Score ${num(goal.target)}`, `Score ${num(goal.star)}`] : m.type === 'list' ? ['Finish the list', `Finish with ${goal.quick} seconds left`] : [`Beat ${RIVALS[m.rival].name}`, `Win by ${num(goal.by)}`];
  return `<ul class="stars3">${[...t, 'Gold star: answer right afterwards'].map((x, k) => `<li><span class="${st[k] ? 'got' : ''}">⭐</span>${x}</li>`).join('')}</ul>`;
}

function missionCard(m) {
  const state = missionState(save, m.i, today, allowed);
  if (state === 'locked') { on(card('<h2>Locked</h2><p class="say">Finish the mission before it to open this one.</p><button type="button" class="btn btn--main ok">OK</button>'), '.ok', shut); return; }
  const r = m.rival && RIVALS[m.rival], goal = goalOf(m, lossesOn(m));
  const box = card(`<div class="banner" ${back(m.place)}><h2>${m.name}</h2><span>${PLACES[m.place].emoji} Mission ${m.i + 1}${torchesFor(m, lossesOn(m)) ? ' · 🔦 Search lights' : ''}</span></div>
    <div class="row talk">${face(r ? m.rival : 'quack')}<p class="say">${r ? `<b>${r.name}</b> <span class="trick">${TRICKS[r.trick]}</span><br>` : ''}“${m.say}” <button type="button" class="hear" aria-label="Hear it">🔈</button></p></div>
    ${goal.list ? `<div class="wants">${wants(goal.list)}</div>` : ''}
    ${starList(m, starsOn(save, m.i), goal)}
    ${state === 'tomorrow' ? '<p class="note">This mission opens tomorrow.</p>' : ''}
    <div class="row"><button type="button" class="btn back">Back</button>${state === 'open' ? '<button type="button" class="btn btn--main go">Fly!</button>' : ''}</div>`);
  const say = () => sendHub({ type: 'say', text: m.say });
  say();
  on(box, '.back', shut);
  on(box, '.hear', say);
  on(box, '.go', () => start('mission', m));
}

function rush(mid) {
  const { score, time } = save.rush;
  const pane = el(`<div class="pane"><h2>Sky Rush</h2><p class="more">Every snatch adds time to the clock. How long can you keep flying?</p>
    <div class="grounds">${PLACES.map((p, i) => `<button type="button" class="groundbtn ${i === rushPlace ? 'on' : ''} ${placeOpen(save, i) ? '' : 'locked'}" data-rush="${i}" ${placeOpen(save, i) ? '' : 'disabled'} ${back(i)}><span>${placeOpen(save, i) ? p.name : '🔒 Locked'}</span></button>`).join('')}</div>
    <p>Best score: <span class="big">${score ? num(score) : 'none yet'}</span>${time ? ` · Longest flight: <span class="big">${mins(time)}</span>` : ''}</p><button type="button" class="btn btn--main go">Fly!</button></div>`);
  mid.append(pane);
  on(pane, '[data-rush]', (b) => { rushPlace = Number(b.dataset.rush); go('rush'); });
  on(pane, '.go', () => start('rush', { place: rushPlace, sky: ['day', 'dusk', 'night'][Math.floor(Math.random() * 3)] }));
}

function workshop(mid) {
  const list = el('<div class="ups"></div>');
  for (const u of UPGRADES) {
    const lvl = save.up[u.k], full = lvl >= MAX_LEVEL, price = u.cost[lvl];
    list.append(el(`<div class="up"><b>${u.emoji} ${u.name}</b><span class="pips" aria-label="Level ${lvl} of ${MAX_LEVEL}">${Array.from({ length: MAX_LEVEL }, (_, k) => `<s class="${k < lvl ? 'on' : ''}"></s>`).join('')}</span>
      <i>${full ? 'As good as it gets' : u.fx}</i><button type="button" class="btn buy" data-up="${u.k}" ${full || save.coins < price ? 'disabled' : ''}>${full ? 'Full' : coin(price)}</button></div>`));
  }
  const side = el('<div class="side"><h2>Workshop</h2><p class="more">Fly missions for space coins, then make your saucer better.</p><p class="askline">Each upgrade: one maths question</p></div>');
  side.append(list);
  mid.append(side);
  // Each upgrade: one maths question first. Right buys it; wrong or "Not now" spends nothing.
  on(mid, '[data-up]', async (b) => {
    const u = b.dataset.up;
    if (buying || !buy({ ...save, up: { ...save.up } }, u)) return; // already asking, full or not enough
    buying = true;
    const right = await moment('upgrade');
    buying = false;
    if (!right) return;
    if (buy(save, u)) { keepSave(); backdrop(true); stage.sparkle(stage.flight.you.pos, 24); }
    if (!now) drawMenu();
  });
}

const HULL_PIC = { classic: '🛸', donut: '🍩', burger: '🍔', teapot: '🫖', melon: '🍉', gold: '🏆' };
function saucers(mid) {
  const tag = (x, kind, using) => (using ? 'Yours now' : save[kind].includes(x.id) ? 'Use it' : prizeReady(x, kind) ? 'Answer to win it!' : `${x.stars} ⭐`);
  const cls = (x, kind) => (save[kind].includes(x.id) ? 'mine' : prizeReady(x, kind) ? 'ready' : 'locked');
  const pic = (x, kind) => (kind === 'beams' ? `<s class="${x.id}" style="--c:${css(x.color)}"></s>` : `<i>${x.emoji ?? HULL_PIC[x.id]}</i>`);
  mid.append(el(`<div class="side">${LISTS.map(([kind, one]) => `<h2>${{ ships: 'Saucers', beams: 'Beams', hats: "Captain Quack's hats" }[kind]}</h2><div class="looks">${LOOKS[kind].map((x) => `<button type="button" class="look ${cls(x, kind)} ${save[one] === x.id ? 'on' : ''}" data-kind="${kind}" data-one="${one}" data-id="${x.id}">${pic(x, kind)}<b>${x.name}</b><span class="tag">${tag(x, kind, save[one] === x.id)}</span></button>`).join('')}</div>`).join('')}</div>`));
  on(mid, '[data-id]', async (b) => {
    const { kind, one, id } = b.dataset, x = LOOKS[kind].find((v) => v.id === id), ready = prizeReady(x, kind);
    if (ready && !(await moment('unlock'))) return;
    if (ready) save[kind].push(id);
    if (!save[kind].includes(id)) return;
    save[one] = id;
    keepSave();
    if (screen !== 'saucers' || now) return;
    const at = document.querySelector('.side')?.scrollTop ?? 0;
    backdrop(true);
    if (ready) { party = 2; A.sfx('win'); }
    drawMenu();
    document.querySelector('.side').scrollTop = at;
  });
}

const zooOf = PLACES.map((_, n) => { const has = new Set([1, 2, 3].flatMap((s) => layOut(n, s).items.map((i) => i.kind))); return ZOO.filter((k) => has.has(k)); });
const zooCount = () => ZOO.filter((k) => save.zoo[k]).length;
function zoo(mid) {
  mid.append(el(placeTabs(zooPlace, () => true)));
  mid.append(el(`<div class="pane zoo"><h2>Space Zoo: ${zooCount()} of ${ZOO.length}</h2><p class="more">Everything comes for tea, then gets beamed home safe.</p>
    <div class="zoogrid">${zooOf[zooPlace].map((k) => { const n = save.zoo[k] ?? 0; return `<div class="pet ${n ? '' : 'new'}"><i>${KINDS[k].emoji}</i><b>${n ? KINDS[k].name : '???'}</b><span>${n ? `× ${num(n)}` : ''}</span></div>`; }).join('')}</div></div>`));
  on(mid, '[data-place-tab]', (b) => { zooPlace = Number(b.dataset.placeTab); go('zoo'); });
}

// ---------------------------------------------------------------- a flight

function start(kind, m) {
  behind = '';
  $('card').hidden = true;
  $('card').replaceChildren();
  $('menu').hidden = true;
  $('hud').hidden = false;
  const isRush = kind === 'rush', losses = isRush ? 0 : lossesOn(m);
  const f = new Flight({
    place: m.place, seed: isRush ? 50 + Math.floor(Math.random() * 40) : m.seed, stats: statsFor(save.up), goal: isRush ? { type: 'rush' } : goalOf(m, losses), seconds: isRush ? 0 : m.seconds + extraTime(save.up),
    torches: isRush ? 0 : torchesFor(m, losses), rival: isRush ? null : rivalOf(m, losses), on: (t, d) => { if (now?.f === f) hear(t, d); },
  });
  now = { f, kind, m, power: 'ready', lesson: !isRush && m.i === 0 && !passed(save, 0) ? 0 : -1, asked: false };
  easeIn = 1; party = 0;
  stage.setFlight(f, 'fly', m.sky, look());
  A.playSong(m.boss ? 'boss' : m.sky === 'day' ? 'day' : 'night');
  sendHub({ type: 'phase', playing: true });
  hudKey = ''; level0 = null;
  $('pops').replaceChildren();
  $('banner').className = ''; $('count').className = ''; $('hint').textContent = '';
  $('goal').className = f.goal.type;
  $('goal').innerHTML = { score: '<div class="bar2"><i></i><s></s></div><p></p>', list: '<div class="wants"></div>', rival: `<div class="duel">${face('quack')}<b class="a"></b><span>v</span><b class="z"></b>${m.boss ? face(m.boss) : ''}</div>`, rush: '<p></p>' }[f.goal.type];
  drawPower();
  settle();
}

function banner(text, mood = '') {
  const b = $('banner');
  b.className = '';
  b.textContent = text;
  void b.offsetWidth; // So the same call-out can pop again.
  b.className = `on ${mood}`;
}
/** Points floating up from the saucer. */
function float(text, cls, at) {
  const p = stage.see(at), box = $('pops');
  while (box.children.length > 7) box.firstChild.remove();
  const d = el(`<div class="${cls}">${text}</div>`);
  d.style.left = `${p.x}px`; d.style.top = `${p.y}px`;
  d.addEventListener('animationend', () => d.remove());
  box.append(d);
}
const LESSONS = [touch ? 'Slide your finger to fly' : 'Fly with the arrow keys', touch ? 'Let go to stop. Your beam switches on by itself!' : 'Let go of the keys to stop. Your beam switches on by itself!', 'Big things are slow. Stay still until they are in!', 'Snatch fast to build a combo!'];

function hear(type, d) {
  const { f, kind } = now;
  if (type === 'count') { A.sfx('count'); pop(String(d)); }
  else if (type === 'go') { A.sfx('go'); pop('GO!'); call('go'); if (tilt.on) level0 = null; }
  else if (type === 'tick') { A.sfx('tick'); $('clock').classList.add('low'); }
  else if (type === 'say') banner(d.text, d.mood);
  else if (type === 'nibble') A.sfx('nibble');
  else if (type === 'grab') {
    A.grab(d.p.def.value, d.mult);
    float(`+${num(d.pts)}`, d.pts >= 800 ? 'big' : '', f.you.pos);
    stage.sparkle(f.you.pos, d.pts >= 800 ? 22 : 7, d.p.kind === 'golden' ? '#ffd84a' : undefined);
    if (now.lesson === 1) now.lesson = 2; else if (now.lesson === 2 && (d.p.def.cls !== 'light' || f.you.grabs > 8)) now.lesson = 3; else if (now.lesson === 3 && d.mult > 2) now.lesson = -1;
    if (d.p.kind === 'golden') { call('golden'); party = Math.max(party, 0.8); }
  } else if (type === 'stolen') { float(`+${num(d.pts)}`, 'theirs', f.rival.pos); }
  else if (type === 'bulk') { A.sfx('bulk'); float(`+${num(d.pts)}`, 'big', f.you.pos); }
  else if (type === 'drop') A.sfx('drop');
  else if (type === 'thud') { A.thud(d.w); const { p } = d; if (d.wet) stage.puff(p.pos.x, p.pos.y, p.pos.z, 12, '#d8f6ff', 1.2); else stage.puff(p.pos.x, p.pos.y, p.pos.z, 5 + Math.round(d.w * 14), f.place.snow ? '#ffffff' : '#f0dcb0', 1 + d.w); }
  else if (type === 'caught') { A.sfx('zap'); call('caught'); }
  else if (type === 'bump') { A.sfx('bump'); if (d.won) { banner('BUMP! THEY DROPPED IT!', 'good'); call('bump'); } else if (d.won === false) banner('OOF! BUMPED!', 'sad'); }
  else if (type === 'torch') banner('SEARCH LIGHT! KEEP OUT OF IT!', 'sad');
  else if (type === 'met') { A.sfx('met'); party = 1.2; if (kind === 'mission' && f.goal.type === 'score') { banner('TARGET REACHED! KEEP GOING!', 'good'); call('met'); } else { banner('LIST COMPLETE!', 'good'); call('list'); } }
  else if (type === 'timeup') { const at = now; setTimeout(() => timeUp(at), 700); A.setHum(0); banner("TIME'S UP!", d.pass ? 'good' : ''); }
  else if (type === 'over') setTimeout(() => { if (now?.f === f) result(d); }, 0);
}
function pop(text) { const c = $('count'); c.className = ''; c.textContent = text; void c.offsetWidth; c.className = text === 'GO!' ? 'on go' : 'on'; }

/** The clock ran out: a second chance if there's something still to win. `at`: the flight it happened in (the pupil may have left it). */
function timeUp(at) {
  if (now !== at) return;
  const { f, kind, m } = now;
  if (f.passed() || f.rescued) { f.finish(); return; }
  if (!$('card').hidden || hubPause) { setTimeout(() => timeUp(at), 400); return; }
  const more = kind === 'rush' ? RUSH_MORE : MORE_TIME, { goal, you } = f;
  const short = goal.type === 'score' ? `You need ${num(goal.target - you.score)} more.` : goal.type === 'list' ? `Still on the list: <span class="wants">${wants(Object.fromEntries(f.needs()))}</span>` : goal.type === 'rival' ? `${RIVALS[m.rival].name} is ${num(f.rival.score - you.score)} ahead.` : 'Keep your Sky Rush going?';
  const box = card(`<h2>Time's up!</h2><div class="say">${short}</div><button type="button" class="gold yes">⏱️ ${more} more seconds!<small>1 maths question</small></button><button type="button" class="btn btn--small no">No thanks</button>`);
  const done = (right) => {
    if (now !== at) return;
    shut();
    if (right) { f.more(); $('clock').classList.remove('low'); banner(`+${more} SECONDS!`, 'good'); call('more'); } else f.finish();
  };
  on(box, '.no', () => done(false));
  on(box, '.yes', async (b) => { b.disabled = true; done(await moment('rescue')); });
}

function drawPower() {
  const b = $('powerBtn'), { f, power } = now, going = f.mega > 0;
  b.hidden = !(going || (power === 'ready' && f.phase === 'play' && f.rt > 8));
  const text = going ? `MEGA BEAM! <span>${Math.ceil(f.mega)}</span>` : `🔦 Mega Beam!<small>1 maths question${touch ? '' : ' · press Q'}</small>`;
  if (b.dataset.text !== text) { b.dataset.text = text; b.innerHTML = text; }
  b.className = going ? 'gold going' : 'gold';
}
async function wantPower() {
  if (!now || now.power !== 'ready' || waiting() || $('powerBtn').hidden) return;
  const at = now;
  now.power = 'asking';
  drawPower();
  const right = await moment('power');
  if (now !== at) return;
  now.power = 'used';
  easeIn = 0;
  if (right && now.f.phase === 'play') { now.f.giveMega(); banner('MEGA BEAM! FLY OVER EVERYTHING!', 'good'); A.sfx('power'); call('mega'); }
  drawPower();
}

// ---------------------------------------------------------------- after a flight

function result(r) {
  const { f, kind, m } = now;
  sendHub({ type: 'finish' });
  $('powerBtn').hidden = true; $('arrow').hidden = true;
  A.setHum(0);
  A.playSong('menu');
  const again = kind === 'mission' && passed(save, m.i), isRush = kind === 'rush';
  now.fresh = Object.keys(f.you.got).filter((k) => !save.zoo[k]);
  for (const [k, n] of Object.entries(f.you.got)) save.zoo[k] = (save.zoo[k] ?? 0) + n;
  save.snatched += r.grabs; save.most = Math.max(save.most, r.most);
  now.out = isRush ? { pass: r.grabs > 0 } : finishMission(save, m.i, r.pass, r.star, today);
  now.r = r;
  now.coins = coinsFor(r.score, isRush ? 'rush' : again ? 'again' : 'first', r.pass);
  save.coins += now.coins; save.earned += now.coins;
  if (isRush) {
    now.best = r.score > save.rush.score;
    save.rush = { score: Math.max(save.rush.score, r.score), time: Math.max(save.rush.time, Math.round(r.time)) };
  }
  keepSave();
  if (now.out.pass) { A.sfx('win'); party = 2.5; } else A.sfx('lose');
  call(isRush ? (now.best ? 'best' : 'won') : !r.pass ? 'lost' : now.out.first && m.i === MISSIONS.length - 1 ? 'champion' : m.boss ? 'beat' : 'won');
  resultCard();
}

function resultCard() {
  const { f, kind, m, r, out, coins, best, fresh, asked, doubled } = now, isRush = kind === 'rush', st = isRush ? null : starsOn(save, m.i);
  const offer = out.pass && !asked, gold = offer && st && !st[2], next = nextMission(save), nextState = next ? missionState(save, next.i, today, allowed) : null, onward = !isRush && out.pass && !offer;
  const title = isRush ? (best ? 'New best Sky Rush!' : 'Great flying!') : !r.pass ? 'So close!' : m.boss ? `You beat ${RIVALS[m.rival].name}!` : 'Mission complete!';
  const box = card(`<h2 class="${out.pass ? 'won' : ''}">${m.boss && r.pass ? '🏆 ' : ''}${title}</h2>
    ${m.boss ? `<div class="duel">${face('quack')}<b>${num(r.score)}</b><span>v</span><b>${num(r.rival)}</b>${face(m.boss)}</div>` : `<p class="big">${num(r.score)}</p>`}
    <p class="facts"><span>🛸 ${r.grabs} snatched</span>${isRush ? `<span>⏱️ ${mins(r.time)}</span>` : ''}${r.best ? `<span>Best: ${KINDS[r.best].emoji} +${num(r.bestPts)}</span>` : ''}${fresh.length ? `<span class="fresh">New in the zoo: ${fresh.slice(0, 5).map((k) => KINDS[k].emoji).join(' ')}${fresh.length > 5 ? ` +${fresh.length - 5}` : ''}</span>` : ''}</p>
    <p class="cashline">${doubled ? '2 × ' : ''}<b>${coin(doubled ? coins / 2 : coins)}</b></p>
    ${st && r.pass ? starList(m, st, { ...f.goal, ...(m.type === 'score' ? { target: goalOf(m).target } : {}) }) : ''}
    ${isRush && !best && save.rush.score ? `<p class="say">Your best is ${num(save.rush.score)}.</p>` : ''}
    ${!isRush && !r.pass ? `<p class="say">${save.losses[m.i] >= 1 ? 'It will be a little easier next time. ' : ''}${canUpgrade() ? 'You have enough coins for an upgrade!' : 'You can do it!'}</p>` : ''}
    ${offer ? `<button type="button" class="gold star">${gold ? '⭐ Gold star and double coins!' : '🪙 Double your coins!'}<small>1 maths question</small></button><button type="button" class="btn btn--small skip">Skip</button>` : ''}
    ${!offer && anyPrize() ? '<button type="button" class="gold prize">🎁 New prize ready!<small>See it in Saucers</small></button>' : ''}
    ${onward && nextState === 'tomorrow' ? '<p class="note">Your next mission opens tomorrow. Go for more stars, or try a Sky Rush!</p>' : ''}
    ${onward && !next && m.i === MISSIONS.length - 1 ? '<p class="note">You are the captain of the whole galaxy!</p>' : ''}
    ${offer ? '' : `<div class="row"><button type="button" class="btn menu">Menu</button>${canUpgrade() ? '<button type="button" class="btn fix">🔧 Workshop</button>' : ''}<button type="button" class="btn ${onward && nextState === 'open' ? '' : 'btn--main'} again">${out.pass ? 'Fly again' : 'Try again!'}</button>${onward && nextState === 'open' ? '<button type="button" class="btn btn--main next">Next mission!</button>' : ''}</div>`}`, 'wide');
  on(box, '.menu', () => { if (!isRush && out.pass && next && nextState !== 'locked') place = next.place; menu(isRush ? 'rush' : 'missions'); });
  on(box, '.fix', () => menu('workshop'));
  on(box, '.prize', () => menu('saucers'));
  on(box, '.again', () => start(kind, m));
  on(box, '.next', () => { place = next.place; menu('missions'); missionCard(next); });
  on(box, '.skip', () => { now.asked = true; resultCard(); });
  on(box, '.star', async (b) => {
    b.disabled = true;
    const at = now, right = await moment('star');
    at.asked = true;
    if (right) {
      if (st) { const s = [...starsOn(save, m.i)]; s[2] = 1; save.stars[m.i] = s; }
      save.coins += at.coins; save.earned += at.coins; at.coins *= 2; at.doubled = true;
      keepSave(); party = 2;
    }
    if (now === at) resultCard();
  });
}

function pauseCard() {
  if (!now || !$('card').hidden || now.f.phase === 'over' || now.f.phase === 'timeup') return;
  const box = card(`<h2>Paused</h2><button type="button" class="btn btn--main go">Keep flying</button>
    ${touch ? `<button type="button" class="btn tilt">📱 Tilt to fly: ${tilt.on ? 'on' : 'off'}</button>` : ''}
    <div class="row"><button type="button" class="btn again">Start again</button><button type="button" class="btn menu">Menu</button></div>`);
  const { kind, m } = now;
  on(box, '.go', shut);
  on(box, '.tilt', async (b) => { await setTilt(!tilt.on); b.textContent = `📱 Tilt to fly: ${tilt.on ? 'on' : 'off'}`; });
  on(box, '.again', () => start(kind, m));
  on(box, '.menu', () => menu(kind === 'rush' ? 'rush' : 'missions'));
}

// ---------------------------------------------------------------- the numbers round a flight

let hudKey = '', mapT = 0;
function drawHud(dt) {
  const { f, lesson } = now, { you, goal } = f, secs = Math.ceil(f.left);
  const key = `${secs}|${you.score}|${f.rival?.score}|${you.grabs}|${lesson}`;
  if (key !== hudKey) {
    hudKey = key;
    $('clock').innerHTML = `<b>${secs}</b><span>${num(you.score)}</span>`;
    $('clock').classList.toggle('low', secs <= 10);
    const g = $('goal');
    if (goal.type === 'score') {
      const met = you.score >= goal.target, full = met ? goal.star : goal.target;
      g.querySelector('.bar2 i').style.width = `${Math.min(100, (100 * you.score) / full)}%`;
      g.querySelector('.bar2').classList.toggle('met', met);
      g.querySelector('p').textContent = you.score >= goal.star ? '⭐⭐ Amazing!' : `${met ? '⭐⭐' : '🎯'} ${num(full)}`;
    } else if (goal.type === 'list') g.querySelector('.wants').innerHTML = wants(goal.list, you.got);
    else if (goal.type === 'rival') { g.querySelector('.a').textContent = num(you.score); g.querySelector('.z').textContent = num(f.rival.score); g.classList.toggle('ahead', you.score > f.rival.score); }
    else g.querySelector('p').textContent = save.rush.score ? (you.score > save.rush.score ? '🏆 New best!' : `🏆 Best ${num(save.rush.score)}`) : '⏱️ Snatch things for more time!';
    $('hint').textContent = f.phase === 'play' || f.phase === 'ready' ? LESSONS[lesson] ?? '' : '';
  }
  if (lesson === 0 && f.rt > 1.2 && (you.speed > 5 || you.grabs > 3)) now.lesson = 1;
  const mult = f.mult(), c = $('combo');
  c.hidden = mult < 2 || you.chainT <= 0;
  if (!c.hidden) { c.firstChild.textContent = `×${mult}`; c.lastChild.style.width = `${(100 * you.chainT) / COMBO_TIME}%`; }
  drawPower();
  if ((mapT -= dt) <= 0) { mapT = 0.12; drawMap(); }
  pointer();
}
/** What the pupil is after now: a listed thing, or the golden one. */
const target = (p) => p.state === 'idle' && (p.kind === 'golden' || (now.f.goal.type === 'list' && now.f.goal.list[p.kind] > (now.f.you.got[p.kind] ?? 0)));
function drawMap() {
  const g = $('map').getContext('2d'), { f } = now, at = (v) => 75 + (v / HALF) * 70, dotAt = (p, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(at(p.x), at(p.z), r, 0, 7); g.fill(); };
  g.clearRect(0, 0, 150, 150);
  for (const p of f.solids) if (p.state === 'idle' && p.def.value >= 400 && p.kind !== 'golden') dotAt(p.pos, p.def.cls === 'huge' ? 6 : 4, '#ffffff70');
  for (const l of f.torches) dotAt(l, 7, '#ffe07080');
  for (const p of f.solids) if (target(p)) dotAt(p.pos, p.kind === 'golden' ? 6 : 4, p.kind === 'golden' ? '#ffd84a' : '#7dffa0');
  if (f.rival) dotAt(f.rival.pos, 8, '#ff5a5a');
  dotAt(f.you.pos, 9, '#fff'); dotAt(f.you.pos, 6, '#36b8ff');
}
/** An arrow at the edge of the screen to the nearest thing on the list, when none is in sight. */
function pointer() {
  const a = $('arrow'), { f } = now, { you } = f;
  let best = null, far = 1e9;
  if (f.goal.type === 'list' && f.phase === 'play') for (const p of f.solids) if (p.kind !== 'golden' && target(p)) { const d = Math.hypot(p.pos.x - you.pos.x, p.pos.z - you.pos.z); if (d < far) { far = d; best = p; } }
  a.hidden = !best || far < 24;
  if (a.hidden) return;
  const w = innerWidth, h = innerHeight, ang = Math.atan2(best.pos.z - you.pos.z, best.pos.x - you.pos.x), k = Math.min((w / 2 - 54) / Math.abs(Math.cos(ang) || 1e-6), (h / 2 - 90) / Math.abs(Math.sin(ang) || 1e-6));
  a.style.transform = `translate(${w / 2 + Math.cos(ang) * k}px,${h / 2 + 20 + Math.sin(ang) * k}px)`;
  a.firstElementChild.style.transform = `rotate(${ang}rad)`;
  a.lastElementChild.textContent = KINDS[best.kind].emoji;
}

// ---------------------------------------------------------------- keys, fingers, tilting and the hub

const keys = {}, thumb = { id: -1, x0: 0, y0: 0, x: 0, y: 0 }, tilt = { on: false, x: 0, y: 0 };
/** How the pupil was holding the tablet when the flight began. */
let level0 = null;
function letGo() { for (const k of Object.keys(keys)) keys[k] = false; thumb.id = -1; thumb.x = thumb.y = 0; $('sbase').removeAttribute('style'); $('sknob').removeAttribute('style'); }
const stick = { x: 0, y: 0 };
function steer() {
  stick.x = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0); stick.y = (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0);
  if (thumb.id >= 0) { stick.x = thumb.x; stick.y = -thumb.y; } else if (!stick.x && !stick.y && tilt.on) { stick.x = tilt.x; stick.y = tilt.y; }
  return stick;
}
window.addEventListener('keydown', (ev) => {
  if (!now) return;
  if (ev.code === 'Escape' || ev.code === 'KeyP') { if (!ev.repeat) { if ($('card').querySelector('.go')) shut(); else pauseCard(); } return; }
  if (waiting() || now.f.phase === 'over') return;
  keys[ev.code] = true;
  if (ev.code.startsWith('Arrow') || ev.code === 'Space') ev.preventDefault();
  if (ev.code === 'KeyQ' && !ev.repeat) void wantPower();
});
window.addEventListener('keyup', (ev) => { keys[ev.code] = false; });
window.addEventListener('blur', letGo);
window.addEventListener('pointerdown', () => A.initAudio());

const REACH = 58, zone = $('stick');
zone.addEventListener('pointerdown', (ev) => {
  if (thumb.id >= 0) return;
  Object.assign(thumb, { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, x: 0, y: 0 });
  Object.assign($('sbase').style, { display: 'block', left: `${ev.clientX}px`, top: `${ev.clientY}px` });
  zone.setPointerCapture(ev.pointerId);
  ev.preventDefault();
});
zone.addEventListener('pointermove', (ev) => {
  if (ev.pointerId !== thumb.id) return;
  let dx = ev.clientX - thumb.x0, dy = ev.clientY - thumb.y0;
  const l = Math.hypot(dx, dy);
  if (l > REACH) { // The stick follows a finger that slides too far, so turning back is quick.
    thumb.x0 += dx * (1 - REACH / l); thumb.y0 += dy * (1 - REACH / l); dx *= REACH / l; dy *= REACH / l;
    Object.assign($('sbase').style, { left: `${thumb.x0}px`, top: `${thumb.y0}px` });
  }
  thumb.x = dx / REACH; thumb.y = dy / REACH;
  $('sknob').style.transform = `translate(${dx}px,${dy}px)`;
});
for (const type of ['pointerup', 'pointercancel']) zone.addEventListener(type, (ev) => { if (ev.pointerId === thumb.id) { thumb.id = -1; $('sbase').removeAttribute('style'); $('sknob').removeAttribute('style'); } });

function tilted(ev) {
  if (ev.beta === null || ev.gamma === null) return;
  const turn = ((window.screen.orientation?.angle ?? window.orientation ?? 0) + 360) % 360;
  const [x, y] = turn === 90 ? [ev.beta, ev.gamma] : turn === 270 ? [-ev.beta, -ev.gamma] : turn === 180 ? [-ev.gamma, ev.beta] : [ev.gamma, -ev.beta];
  level0 ??= [x, y, turn];
  if (level0[2] !== turn) level0 = [x, y, turn];
  const f = (v) => (Math.abs(v) < 3.5 ? 0 : Math.max(-1, Math.min(1, (v - Math.sign(v) * 3.5) / 16)));
  tilt.x = f(x - level0[0]); tilt.y = f(y - level0[1]);
}
async function setTilt(want) {
  const D = window.DeviceOrientationEvent;
  if (want && D?.requestPermission) { try { if ((await D.requestPermission()) !== 'granted') want = false; } catch { want = false; } }
  if (!D) want = false;
  tilt.on = want; tilt.x = tilt.y = 0; level0 = null;
  window[want ? 'addEventListener' : 'removeEventListener']('deviceorientation', tilted);
}

function setSound(v) { soundOn = v; A.setMuted(!v); if (!$('menu').hidden) drawMenu(); }
/** A tap while the other thumb is steering never becomes a click (browsers only make one from a single finger), so a touch counts as it lifts. */
function press(b, fn) {
  b.addEventListener('pointerup', (ev) => { if (ev.pointerType !== 'mouse' && document.elementFromPoint(ev.clientX, ev.clientY)?.closest('button') === b) fn(); });
  b.addEventListener('click', fn); // The mouse and the keyboard; after a touch it finds the question or card already up.
}
press($('pauseBtn'), pauseCard);
press($('powerBtn'), () => void wantPower());
onHub({
  pause: (v) => { if (hubPause && !v) easeIn = 0; hubPause = v; settle(); },
  sound: (v) => setSound(v),
  today: (d, n) => { today = d; allowed = n; if (!$('menu').hidden) drawMenu(); },
});

// ---------------------------------------------------------------- the clock

let last = 0, owed = 0, odd = false;
/** Moves everything on by `ms` and draws (the tests call this themselves). */
function frame(ms, draw = true, input = null) {
  const f = stage.flight;
  if (!f || hubPause || document.hidden) return;
  const held = waiting(); // Behind a card only the confetti moves.
  if (held && !(now.f.phase === 'over' && party > 0)) return;
  let k = 1;
  if (easeIn < 1 && !held) { easeIn = Math.min(1, easeIn + ms / 1300); k = 0.15 + 0.85 * easeIn; }
  const dt = (Math.min(100, ms) / 1000) * k;
  owed += dt;
  let n = 0;
  while (owed >= STEP && n < 6) { if (!held) f.step(STEP, now ? input ?? steer() : null); owed -= STEP; n++; }
  if (n === 6) owed = 0;
  if (party > 0) { party -= dt; if (Math.random() < dt * 9) stage.party(12); }
  stage.step(n * STEP);
  if (now) { A.setHum(f.you.beam * (f.mega > 0 ? 1.6 : 1)); if (!held && !$('hud').hidden) drawHud(n * STEP); }
  if (draw) stage.draw();
}
function loop(t) {
  if (!debug?.stopped) requestAnimationFrame(loop);
  const ms = t - last;
  odd = !odd;
  if (!now && odd) return; // Behind the menu every second frame will do: easier on a Chromebook.
  last = t;
  if (now) stage.tune(ms);
  frame(ms);
}

const debug = window.__ssDebug || new URLSearchParams(location.search).has('debug') ? { stopped: false, stage, save, start, menu, go, frame, MISSIONS, MEGA_TIME, get now() { return now; } } : null;
if (debug) window.__ss = debug;
setBin(await (await fetch(bin)).arrayBuffer());
menu('missions');
sendHub({ type: 'ready' });
requestAnimationFrame(loop);
