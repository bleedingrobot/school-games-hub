/**
 * Overdrive Riot's screens (the hub's; the cars, tracks, weapons and songs are 0xInsiderhq's): the Riot League, Quick race, Time trial, the
 * garage and the cars and paints, then the numbers and buttons round a race and the cards after it. The maths moments (one before each upgrade too) are asked of the
 * hub from here (js/hub.js askHub): Overdrive, the Quick fix, the gold star with double prize money, and each new car or paint.
 */
import * as A from './audio.js';
import { CARS, COIN_CASH, KO_CASH, MAX_LEVEL, PAINTS, TRIAL_CAR, UPGRADES, paintById, prizeFor, statsFor } from './garage.js';
import { askHub, onHub, sendHub } from './hub.js';
import { BOSS_TRICKS, CUPS, RACES, RIVALS, trackDef, trackTitle } from './league.js';
import { CALLS, KO_CALLS, PLACE_CALLS } from './lines.js';
import { Race, STEP, gridOf, playerDrive } from './race.js';
import { allStars, buy, finishRace, keepSave, nextRace, openTracks, passed, raceState, save, starsOn } from './save.js';
import { hurtFor, rivalFor, toughFor } from './setup.js';
import { Stage } from './stage.js';
import { TRACKS } from './tracks.js';
import { MODELS } from './drive.js';

const $ = (id) => document.getElementById(id);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const art = import.meta.glob('../art/**/*.webp', { eager: true, query: '?url', import: 'default' });
const planetPic = (n) => art[`../art/planets/${['dust', 'neon', 'cryo', 'magma'][n]}.webp`];
const css = (n) => `#${n.toString(16).padStart(6, '0')}`;
const face = (key, hidden) => (key === 'you' ? `<span class="face you" style="background:${css(paintById(save.paint).color)}">🏎️</span>`
  : `<span class="face ${hidden ? 'hidden' : ''}" style="background-color:${css(RIVALS[key].color)}">${art[`../art/faces/${key}.webp`] ? `<img src="${art[`../art/faces/${key}.webp`]}" alt="">` : ''}</span>`);
const clock = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`; };
const secs = (ms) => `${(ms / 1000).toFixed(2)} s`;
const ord = (n) => n + (['st', 'nd', 'rd'][n - 1] ?? 'th');
const money = (n) => `$${Math.round(n).toLocaleString('en-NZ')}`;
const touch = matchMedia('(pointer: coarse)').matches;
if (touch) document.body.classList.add('touch');

const stage = new Stage($('gl'));
stage.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
stage.cam.fixed = save.cam === 'classic';
A.setMusic(save.music);

let today = '';
/** New races allowed today (null: no limit). Without a hub, no limit. */
let allowed = null;
let hubPause = false;
let soundOn = true;
let screen = 'league';
let cup = (nextRace(save) ?? RACES[0]).cup;
let quickTrack = 0;
let level = 0;
let trialTrack = 0;
/** The race on now: { race, kind: 'league' | 'quick' | 'trial', e, power: 'ready' | 'asking' | 'used', fixed, frames, ghost }. Null in a menu. */
let now = null;
/** 0 to 1: the race eases back in after a question. */
let easeIn = 1;
let fireworks = 0;

// ---------------------------------------------------------------- waiting

const waiting = () => hubPause || document.hidden || (now && now.race.phase !== 'over' && !$('card').hidden);
const settle = () => { A.sleep(waiting()); if (waiting()) letGo(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseCard(); settle(); });

function card(html, cls = '') {
  const box = el(`<div class="box ${cls}" role="dialog" aria-modal="true">${html}</div>`);
  $('card').replaceChildren(box);
  $('card').hidden = false;
  settle();
  box.querySelector('.btn--main, .gold')?.focus({ preventScroll: true });
  return box;
}
function shut() { if (now && !$('card').hidden && now.race.phase !== 'over') easeIn = 0; $('card').hidden = true; $('card').replaceChildren(); settle(); }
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
  now = null;
  $('hud').hidden = true;
  fireworks = 0;
  sendHub({ type: 'phase', playing: false });
  A.engineOff();
  A.playSong(4);
  shut();
  go(next);
}
function go(next) {
  screen = next;
  backdrop();
  drawMenu();
}

/** Behind the menu: the pupil's car on the start line, or the rivals racing on this cup's first track. */
let behind = '';
function backdrop(again) {
  const show = screen === 'garage' || screen === 'cars';
  const want = show ? 'show' : `cup${cup}`;
  if (!again && behind === want && stage.view !== 'race') return;
  behind = want;
  stage.clear();
  const e = RACES[cup * 4];
  const race = show
    ? new Race({ def: trackDef(RACES[0]), laps: 1, trial: true, scene: stage.scene, fx: stage.fx, roster: [mine()] })
    : new Race({ def: trackDef(e), laps: 99, attract: true, scene: stage.scene, fx: stage.fx, roster: ['viper', 'grimm', 'blaze', 'nova'].map((k, n) => rivalFor(k, e, 0, n)) });
  if (show) { race.phase = 'show'; race.player.place(race.T, Math.round(race.T.N * 0.3), 0); }
  stage.setRace(race, show ? 'show' : 'menu');
}
const mine = () => ({ name: 'YOU', key: 'you', model: save.car, color: paintById(save.paint).color, finish: paintById(save.paint).finish, stats: statsFor(save.car, save.up), isPlayer: true });

const prizeReady = (x, kind) => !save[kind].includes(x.id) && allStars(save) >= x.stars;
const canUpgrade = () => UPGRADES.some((u) => save.up[u.k] < MAX_LEVEL && save.money >= u.cost[save.up[u.k]]);

function drawMenu() {
  const m = $('menu');
  m.hidden = false;
  m.className = screen === 'garage' || screen === 'cars' ? 'show' : '';
  m.replaceChildren(el(`<div class="bar">
      <h1>Overdrive Riot</h1><span class="pill" aria-label="${allStars(save)} of 60 stars">⭐ ${allStars(save)}/60</span><span class="pill cash">${money(save.money)}</span><span class="gap"></span>
      <button type="button" class="round hub" aria-label="Back to the hub">⌂</button>
      <button type="button" class="round goals" aria-label="Goals and how to play">🏆</button>
      <button type="button" class="round snd ${soundOn ? '' : 'off'}" aria-label="Sound" aria-pressed="${soundOn}">${soundOn ? '🔊' : '🔇'}</button>
      <button type="button" class="round mus ${save.music ? '' : 'off'}" aria-label="Music" aria-pressed="${save.music}">🎵</button></div>`));
  const mid = el('<div class="mid"></div>');
  m.append(mid);
  ({ league, quick, trial, garage, cars })[screen](mid);
  const ready = CARS.some((c) => prizeReady(c, 'cars')) || PAINTS.some((p) => prizeReady(p, 'paints'));
  m.append(el(`<div class="modes">${[['league', '🏁', 'League', ''], ['quick', '⚡', 'Quick race', ''], ['trial', '⏱️', 'Time trial', ''], ['garage', '🔧', 'Garage', canUpgrade()], ['cars', '🏎️', 'Cars', ready]]
    .map(([id, icon, name, dot]) => `<button type="button" class="btn ${id === screen ? 'on' : ''}" data-go="${id}"><i>${icon}</i><span>${name}</span>${dot ? '<em class="dot" aria-label="something new"></em>' : ''}</button>`).join('')}</div>`));
  on(m, '[data-go]', (b) => go(b.dataset.go));
  on(m, '.hub', () => sendHub({ type: 'home' }));
  on(m, '.goals', () => sendHub({ type: 'goals' }));
  on(m, '.snd', () => { setSound(!soundOn); sendHub({ type: 'sound', on: soundOn }); });
  on(m, '.mus', () => { save.music = !save.music; A.setMusic(save.music); keepSave(); drawMenu(); });
}

const WHY = { locked: '🔒', tomorrow: 'Tomorrow' };
const back = (n) => (planetPic(n) ? `style="background-image:linear-gradient(rgba(12,6,10,.1),rgba(12,6,10,.78)),url('${planetPic(n)}')"` : `data-planet="${n}"`);

function league(mid) {
  mid.append(el(`<div class="cups">${CUPS.map((c, i) => {
    const locked = i > 0 && !passed(save, i * 4 - 1);
    return `<button type="button" class="cup ${i === cup ? 'on' : ''} ${locked ? 'locked' : ''}" data-cup="${i}" aria-label="${c.name}${locked ? ', locked' : ''}"><i>${locked ? '🔒' : c.emoji}</i><em>${c.name}</em></button>`;
  }).join('')}</div>`));
  const next = nextRace(save);
  mid.append(el(`<div class="races">${RACES.filter((e) => e.cup === cup).map((e) => {
    const state = raceState(save, e.i, today, allowed), isNext = e === next && state === 'open', st = starsOn(save, e.i);
    return `<button type="button" class="race ${state} ${isNext ? 'next' : ''} ${e.boss ? 'boss' : ''}" data-race="${e.i}" ${back(TRACKS[e.track].planet)}>
      ${e.boss ? face(e.boss, state === 'locked') : `<b class="num">${e.i + 1}</b>`}<span class="name">${trackTitle(e)}</span>
      ${passed(save, e.i) ? `<span class="st" aria-label="${st.reduce((a, b) => a + b, 0)} of 3 stars">${st.map((s) => `<span class="${s ? 'got' : ''}">⭐</span>`).join('')}</span>` : `<span class="why">${isNext ? 'Race next!' : WHY[state] ?? ''}</span>`}</button>`;
  }).join('')}</div>`));
  if (!next) mid.append(el('<p class="note">Riot League champion! Now collect every star.</p>'));
  else if (raceState(save, next.i, today, allowed) === 'tomorrow' && next.cup === cup) mid.append(el('<p class="note">Your next race opens tomorrow. Go for more stars, or beat your best lap!</p>'));
  on(mid, '[data-cup]', (b) => { cup = Number(b.dataset.cup); go('league'); });
  on(mid, '[data-race]', (b) => raceCard(RACES[Number(b.dataset.race)]));
}

const starList = (e, st) => `<ul class="stars3">${[e.boss ? `Beat ${RIVALS[e.boss].name}` : 'Finish in the top 3', 'Win the race', 'Gold star: answer right after the race']
  .map((t, k) => `<li><span class="${st[k] ? 'got' : ''}">⭐</span>${t}</li>`).join('')}</ul>`;

function raceCard(e) {
  const state = raceState(save, e.i, today, allowed);
  if (state === 'locked') {
    const box = card(`<h2>Locked</h2><p class="say">${RACES[e.i - 1].boss ? `Beat ${RIVALS[RACES[e.i - 1].boss].name}` : 'Finish in the top 3 of the race before'} to open this one.</p><button type="button" class="btn btn--main ok">OK</button>`);
    on(box, '.ok', shut);
    return;
  }
  const boss = e.boss && RIVALS[e.boss];
  const box = card(`<div class="banner" ${back(TRACKS[e.track].planet)}><h2>${trackTitle(e)}</h2><span>${CUPS[e.cup].emoji} Race ${e.i + 1} · ${e.laps} laps</span></div>
    ${boss ? `<div class="row boss">${face(e.boss)}<div><b>${boss.name}</b><span class="trick">${BOSS_TRICKS[boss.boss]}</span></div></div><p class="say">“${boss.say}” <button type="button" class="hear" aria-label="Hear it">🔈</button></p>`
    : `<div class="row faces">${e.rivals.map((k) => `<span>${face(k)}<small>${RIVALS[k].name}</small></span>`).join('')}</div>`}
    ${starList(e, starsOn(save, e.i))}
    ${state === 'tomorrow' ? '<p class="note">This race opens tomorrow.</p>' : ''}
    <div class="row"><button type="button" class="btn back">Back</button>${state === 'open' ? '<button type="button" class="btn btn--main go">Race!</button>' : ''}</div>`);
  if (boss) sendHub({ type: 'say', text: boss.say });
  on(box, '.back', shut);
  on(box, '.hear', () => sendHub({ type: 'say', text: boss.say }));
  on(box, '.go', () => start('league', e));
}

const trackPick = (at) => `<div class="tracks">${TRACKS.map((t, k) => {
  const open = openTracks(save).includes(k);
  return `<button type="button" class="track ${k === at ? 'on' : ''} ${open ? '' : 'locked'}" data-track="${k}" ${open ? '' : 'disabled'} ${back(t.planet)}><span>${open ? t.name : '🔒 Locked'}</span></button>`;
}).join('')}</div>`;

const LEVELS = [{ name: 'Easy', i: 1 }, { name: 'Medium', i: 8 }, { name: 'Hard', i: 16 }];
function quick(mid) {
  const pane = el(`<div class="pane"><h2>Quick race</h2>${trackPick(quickTrack)}
    <div class="pick">${LEVELS.map((l, k) => `<button type="button" class="btn ${k === level ? 'on' : ''}" data-level="${k}">${l.name}</button>`).join('')}</div>
    <button type="button" class="btn btn--main go">Race!</button></div>`);
  mid.append(pane);
  on(pane, '[data-track]', (b) => { quickTrack = Number(b.dataset.track); drawMenu(); });
  on(pane, '[data-level]', (b) => { level = Number(b.dataset.level); drawMenu(); });
  on(pane, '.go', () => start('quick', quickRace()));
}
function quickRace() {
  const { i } = LEVELS[level], names = Object.keys(RIVALS).slice(0, 4 + Math.min(4, cupsDone())).sort(() => Math.random() - 0.5).slice(0, 3);
  return { track: quickTrack, rivals: names, laps: RACES.find((e) => e.track === quickTrack).laps, i, cup: Math.floor(i / 4), boss: null };
}
const cupsDone = () => CUPS.filter((_, k) => passed(save, k * 4 + 3)).length;

function trial(mid) {
  const best = save.trial[trialTrack];
  const pane = el(`<div class="pane"><h2>Time trial</h2><p class="more">Three laps alone, everyone in the same car. How fast is your best lap?</p>${trackPick(trialTrack)}
    <p>Best lap: <span class="big">${best ? secs(best) : 'none yet'}</span></p><button type="button" class="btn btn--main go">Go!</button></div>`);
  mid.append(pane);
  on(pane, '[data-track]', (b) => { trialTrack = Number(b.dataset.track); drawMenu(); });
  on(pane, '.go', () => start('trial', { track: trialTrack, laps: 3, rivals: [], i: 0, cup: 0, boss: null }));
}

function garage(mid) {
  const list = el('<div class="ups"></div>');
  for (const u of UPGRADES) {
    const lvl = save.up[u.k], full = lvl >= MAX_LEVEL, price = u.cost[lvl];
    list.append(el(`<div class="up"><b>${u.emoji} ${u.name}</b><span class="pips" aria-label="Level ${lvl} of ${MAX_LEVEL}">${Array.from({ length: MAX_LEVEL }, (_, k) => `<s class="${k < lvl ? 'on' : ''}"></s>`).join('')}</span>
      <i>${full ? 'As good as it gets' : u.fx[lvl]}</i><button type="button" class="btn buy" data-up="${u.k}" ${full || save.money < price ? 'disabled' : ''}>${full ? 'Full' : money(price)}</button></div>`));
  }
  const side = el('<div class="side"><h2>Garage</h2><p class="more">Win races, knock out rivals and grab coins for prize money.</p><p class="askline">Each upgrade: one maths question</p></div>');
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
    if (buy(save, u)) { keepSave(); stage.pyroT = 0.6; }
    if (!now) drawMenu();
  });
}

const bar = (name, v) => `<span class="st2">${name}<s><em style="width:${Math.round(Math.max(0.08, Math.min(1, v)) * 100)}%"></em></s></span>`;
function cars(mid) {
  const tag = (x, kind, using) => (using ? 'Yours now' : save[kind].includes(x.id) ? 'Use it' : prizeReady(x, kind) ? 'Answer to win it!' : `${x.stars} ⭐`);
  const cls = (x, kind) => (save[kind].includes(x.id) ? 'mine' : prizeReady(x, kind) ? 'ready' : 'locked');
  mid.append(el(`<div class="side"><h2>Cars</h2><div class="carlist">${CARS.map((c) => {
    const m = MODELS[c.id];
    return `<button type="button" class="carbtn ${cls(c, 'cars')} ${c.id === save.car ? 'on' : ''}" data-kind="cars" data-id="${c.id}"><b>${c.name}</b><i>${c.desc}</i>${bar('Speed', (m.top - 25) / 10)}${bar('Armour', m.hp / 170)}<span class="tag">${tag(c, 'cars', c.id === save.car)}</span></button>`;
  }).join('')}</div><h2>Paint</h2><div class="paints">${PAINTS.map((p) => `<button type="button" class="paint ${cls(p, 'paints')} ${p.id === save.paint ? 'on' : ''} ${p.finish ?? ''}" data-kind="paints" data-id="${p.id}" style="--c:${css(p.color)}"><s></s><b>${p.name}</b><span class="tag">${tag(p, 'paints', p.id === save.paint)}</span></button>`).join('')}</div></div>`));
  on(mid, '[data-id]', async (b) => {
    const { kind, id } = b.dataset, x = (kind === 'cars' ? CARS : PAINTS).find((v) => v.id === id);
    const ready = prizeReady(x, kind);
    if (ready && !(await moment('unlock'))) return;
    if (ready) save[kind].push(id);
    if (!save[kind].includes(id)) return;
    save[kind === 'cars' ? 'car' : 'paint'] = id;
    keepSave();
    if (screen !== 'cars' || now) return;
    const at = document.querySelector('.side')?.scrollTop ?? 0;
    backdrop(true);
    if (ready) { fireworks = 2; A.sfx('go'); }
    drawMenu();
    document.querySelector('.side').scrollTop = at;
  });
}

// ---------------------------------------------------------------- a race

function start(kind, e) {
  behind = '';
  stage.clear();
  $('card').hidden = true;
  $('card').replaceChildren();
  $('menu').hidden = true;
  $('hud').hidden = false;
  const losses = kind === 'league' && !passed(save, e.i) ? save.losses[e.i] ?? 0 : 0, isTrial = kind === 'trial';
  const roster = isTrial ? [{ ...mine(), ...TRIAL_CAR }] : gridOf(e.rivals.map((k, n) => rivalFor(k, e, losses, n, kind === 'league' ? save.heat : 0)), mine());
  const race = new Race({ def: e.mirror || e.night ? trackDef(e) : TRACKS[e.track], laps: e.laps, trial: isTrial, scene: stage.scene, fx: stage.fx, roster,
    aggro: 0.4 + e.i * 0.03, hurt: hurtFor(e.i, losses), tough: toughFor(e.i, losses), on: (t, d) => { if (now?.race === race) hear(t, d); } });
  now = { race, kind, e, power: isTrial ? 'used' : 'ready', fixed: isTrial, frames: [], ghost: null, best: save.trial[e.track] ?? 0, before: save.trial[e.track] ?? 0, lesson: kind === 'league' && e.i < 2 && !passed(save, e.i) };
  easeIn = 1; fireworks = 0;
  stage.setRace(race, 'race');
  A.playSong(race.T.pl.song);
  A.engineOn();
  sendHub({ type: 'phase', playing: true });
  mapPrep();
  hudKey = '';
  $('feed').replaceChildren();
  $('banner').className = ''; $('count').className = ''; $('hint').textContent = '';
  $('title').innerHTML = `<small>${kind === 'league' ? `Race ${e.i + 1}` : isTrial ? 'Time trial' : 'Quick race'}</small><b>${trackTitle({ ...e })}</b>`;
  $('title').className = 'on';
  $('weapons').hidden = isTrial && !touch;
  document.body.classList.toggle('trial', isTrial);
  drawPower();
  settle();
}

function banner(text, sub = '', mood = '') {
  const b = $('banner');
  b.className = '';
  b.innerHTML = `<b>${text}</b>${sub ? `<i>${sub}</i>` : ''}`;
  void b.offsetWidth; // So the same call-out can pop again.
  b.className = `on ${mood}`;
}
function feed(text, color) {
  const d = el('<div></div>');
  d.textContent = text; d.style.color = color;
  $('feed').append(d);
  while ($('feed').children.length > 3) $('feed').firstChild.remove();
  setTimeout(() => d.remove(), 3200);
}
const LESSONS = touch
  ? [['Slide your thumb to steer', 'Your car drives by itself'], ['Tap 🚀 when a rival is in front', ''], ['Tap 🔥 on a straight', 'Nitro makes you zoom'], ['Tap 💣 when a rival is behind you', '']]
  : [['Steer with ← and →', 'Your car drives by itself'], ['Press Space when a rival is in front', ''], ['Press Shift on a straight', 'Nitro makes you zoom'], ['Press E when a rival is behind you', 'It drops a mine']];

function hear(type, d) {
  const { race, kind } = now;
  if (type === 'sfx') A.sfx(d.name, d.vol);
  else if (type === 'count') {
    $('title').className = '';
    race.T.setLights(d.lights); A.sfx('beep'); pop(String(d.n));
  } else if (type === 'go') { race.T.setLights(6); race.T.cheer = 1; stage.pyroT = 1.6; A.sfx('go'); pop('RIOT!'); call('go'); }
  else if (type === 'hurt') { const h = $('hurt'); h.className = ''; void h.offsetWidth; h.className = 'on'; }
  else if (type === 'armour') { A.sfx('pickup'); feed('Armour fixed!', '#7dffa6'); }
  else if (type === 'coin') { A.sfx('cash'); feed(`+${money(COIN_CASH)}`, '#ffd84a'); }
  else if (type === 'lead') { banner('In the lead!', '', 'good'); call('lead'); }
  else if (type === 'lap') lapDone(d);
  else if (type === 'out') knockedOut(d);
  else if (type === 'finish') {
    if (race.finished.length === 1) { race.T.cheer = 1; stage.pyroT = 1.4; }
    if (!d.car.isPlayer) return;
    A.engineOff();
    drawPower();
    $('hint').textContent = '';
    if (kind === 'trial') { lapDone({ time: d.car.lapLast, last: true }); banner('Finished!'); return; }
    banner(d.place === 1 ? 'WINNER!' : `${ord(d.place)} place`, clock(d.time), d.place === 1 ? 'good' : '');
    if (d.place === 1) fireworks = 3;
    call(PLACE_CALLS[d.place - 1]);
  } else if (type === 'late') { A.engineOff(); banner('Time is up!'); } else if (type === 'over') setTimeout(() => { if (now?.race === race) result(d); }, 0);
}
function pop(text) { const c = $('count'); c.className = ''; c.textContent = text; void c.offsetWidth; c.className = text === 'RIOT!' ? 'on go' : 'on'; }

function lapDone({ time, lap, last }) {
  const { race, kind, e } = now;
  A.sfx('lap');
  if (kind !== 'trial') {
    if (last) { banner('Final lap!', 'Weapons refilled', 'bad'); call('final'); } else banner(`Lap ${lap + 1} of ${race.laps}`, 'Weapons refilled');
    return;
  }
  const ms = Math.round(time * 1000), better = !now.best || ms < now.best;
  if (better) { now.best = ms; now.ghost = now.frames; save.trial[e.track] = ms; keepSave(); }
  if (race.phase === 'race') {
    if (better) stage.setGhost(now.ghost);
    banner(better ? 'New best lap!' : secs(ms), better ? secs(ms) : `Best: ${secs(now.best)}`, better ? 'good' : '');
  }
  if (better) call('best');
  now.frames = [];
}

function knockedOut({ car, by, kind: how }) {
  const { race } = now, color = by ? css(by.color) : '#fff';
  if (car.isPlayer) {
    banner(how === 'lava' ? 'Into the lava!' : 'Knocked out!', 'Back in a moment…', 'bad');
    if (how === 'lava') call('lava');
    if (!now.fixed && race.phase === 'race') { now.fixed = true; car.respawnT = 60; const at = now; setTimeout(() => quickFixCard(at), 750); }
    return;
  }
  if (by) feed(`${by.name === 'YOU' ? 'You' : by.name} got ${car.name}!`, color); else feed(`${car.name} ${how === 'lava' ? 'fell in the lava!' : 'crashed out!'}`, '#fff');
  if (by?.isPlayer) { banner(`Got ${car.name}!`, `+${money(KO_CASH)}`, 'good'); call(KO_CALLS[Math.floor(Math.random() * KO_CALLS.length)]); }
}

/** `mineNow`: the race it happened in (the pupil may have left it, or started again, before the card is up). */
function quickFixCard(mineNow) {
  if (now !== mineNow) return;
  const { race } = now, me = race.player;
  if (race.phase !== 'race') { me.respawnT = 0; return; }
  if (!$('card').hidden || hubPause) { setTimeout(() => quickFixCard(mineNow), 400); return; }
  const box = card('<h2>Knocked out!</h2><p class="say">Get back in the race with full armour, full weapons and a shield?</p><button type="button" class="gold yes">🔧 Quick fix!<small>1 maths question</small></button><button type="button" class="btn btn--small no">No thanks</button>');
  const done = (right) => {
    if (now !== mineNow) return;
    shut();
    if (right) { race.quickFix(); banner('Good as new!', '', 'good'); call('fixed'); } else me.respawnT = 0.2;
  };
  on(box, '.no', () => done(false));
  on(box, '.yes', async (b) => { b.disabled = true; done(await moment('rescue')); });
}

function drawPower() {
  const b = $('powerBtn'), { race, power } = now, p = race.player, going = p.overT > 0;
  b.hidden = !(going || (power === 'ready' && race.phase === 'race' && race.rt > 6 && p.alive));
  const text = going ? 'OVERDRIVE!' : `⚡ Overdrive!<small>1 maths question${touch ? '' : ' · press Q'}</small>`;
  if (b.innerHTML !== text) b.innerHTML = text;
  b.className = going ? 'gold going' : 'gold';
}
async function wantPower() {
  if (!now || now.power !== 'ready' || waiting() || $('powerBtn').hidden) return;
  const mineNow = now;
  now.power = 'asking';
  drawPower();
  const right = await moment('power');
  if (now !== mineNow) return;
  now.power = 'used';
  easeIn = 0;
  if (right && now.race.player.alive && now.race.phase === 'race') { now.race.giveOverdrive(); banner('OVERDRIVE!', 'Super fast, and nothing can stop you', 'good'); A.sfx('nitro'); call('overdrive'); }
  drawPower();
}

// ---------------------------------------------------------------- after a race

function result({ order, place }) {
  const { race, kind, e } = now, me = race.player;
  sendHub({ type: 'finish' });
  $('powerBtn').hidden = true;
  A.playSong(4);
  if (kind === 'trial') { trialCard(); return; }
  const bossPlace = e.boss ? order.findIndex((c) => c.key === e.boss) + 1 : 0;
  const again = kind === 'league' && passed(save, e.i);
  const out = kind === 'league' ? finishRace(save, e.i, place, bossPlace, today) : { pass: place <= 3 };
  now.cash = prizeFor(place, e.cup, kind === 'quick' ? 'quick' : again ? 'again' : 'first') + me.kills * KO_CASH + me.coins * COIN_CASH;
  now.out = out; now.place = place; now.order = order;
  save.money += now.cash; save.earned += now.cash; save.knocked += me.kills;
  if (place === 1) save.won++;
  keepSave();
  if (kind === 'league' && out.first && e.i === RACES.length - 1) { call('champion'); fireworks = 6; }
  resultCard();
}

function resultCard() {
  const { race, kind, e, out, place, order, cash } = now, me = race.player, st = kind === 'league' ? starsOn(save, e.i) : null;
  const offer = out.pass && !now.asked && (kind === 'league' || place === 1), gold = offer && st && !st[2];
  const next = nextRace(save), nextState = next ? raceState(save, next.i, today, allowed) : null, onward = kind === 'league' && out.pass && !offer;
  const won = (e.boss && out.pass) || place === 1;
  const title = e.boss && out.pass ? `${CUPS[e.cup].name} won!` : place === 1 ? 'You won!' : `${ord(place)} place`;
  const news = onward && (CARS.some((c) => prizeReady(c, 'cars')) || PAINTS.some((p) => prizeReady(p, 'paints')));
  const box = card(`<h2 class="${won ? 'won' : ''}">${e.boss && out.pass ? '🏆 ' : ''}${title}</h2>
    <ol class="order">${order.map((c, k) => `<li class="${c.isPlayer ? 'me' : ''}"><b>${ord(k + 1)}</b>${face(c.key)}<span>${c.isPlayer ? 'You' : c.name}</span><em>${c.finished ? clock(c.finishT) : ''}</em></li>`).join('')}</ol>
    <p class="cashline"><b>${now.doubled ? '2 × ' : ''}${money(now.doubled ? cash / 2 : cash)}</b> prize money${me.kills ? ` · ${me.kills} knocked out` : ''}${me.coins ? ` · ${me.coins} ${me.coins === 1 ? 'coin' : 'coins'}` : ''}</p>
    ${st && out.pass ? starList(e, st) : ''}
    ${!out.pass && kind === 'league' ? `<p class="say">${e.boss ? `Beat ${RIVALS[e.boss].name} to win the cup.` : 'Finish in the top 3 to open the next race.'} ${save.losses[e.i] >= 2 ? 'Your rivals will go a little easier next time.' : canUpgrade() ? 'Spend your prize money in the garage first!' : 'You can do it!'}</p>` : ''}
    ${offer ? `<button type="button" class="gold star">${gold ? '⭐ Gold star and double money!' : '💰 Double your money!'}<small>1 maths question</small></button><button type="button" class="btn btn--small skip">Skip</button>` : ''}
    ${news ? '<button type="button" class="gold prize">🎁 New prize ready!<small>See it in Cars</small></button>' : ''}
    ${onward && nextState === 'tomorrow' ? '<p class="note">Your next race opens tomorrow. Go for more stars, or beat your best lap!</p>' : ''}
    ${onward && !next && e.i === RACES.length - 1 ? '<p class="note">You are the Riot League champion!</p>' : ''}
    ${offer ? '' : `<div class="row"><button type="button" class="btn menu">Menu</button>${canUpgrade() ? '<button type="button" class="btn fix">🔧 Garage</button>' : ''}<button type="button" class="btn ${onward && nextState === 'open' ? '' : 'btn--main'} again">${out.pass ? 'Race again' : 'Try again!'}</button>${onward && nextState === 'open' ? '<button type="button" class="btn btn--main next">Next race!</button>' : ''}</div>`}`, 'wide');
  on(box, '.menu', () => { if (kind === 'league' && out.pass && next && nextState !== 'locked') cup = next.cup; menu(kind); });
  on(box, '.fix', () => menu('garage'));
  on(box, '.prize', () => menu('cars'));
  on(box, '.again', () => start(kind, kind === 'quick' ? quickRace() : e));
  on(box, '.next', () => { cup = next.cup; menu('league'); raceCard(next); });
  on(box, '.skip', () => { now.asked = true; resultCard(); });
  on(box, '.star', async (b) => {
    b.disabled = true;
    const mineNow = now, right = await moment('star');
    mineNow.asked = true;
    if (right) {
      if (st) { const s = [...starsOn(save, e.i)]; s[2] = 1; save.stars[e.i] = s; }
      save.money += mineNow.cash; save.earned += mineNow.cash; mineNow.cash *= 2; mineNow.doubled = true;
      keepSave(); fireworks = 2;
    }
    if (now === mineNow) resultCard();
  });
}

function trialCard() {
  const { best, before, e } = now, fresh = !before || best < before;
  const box = card(`<h2 class="${fresh ? 'won' : ''}">${fresh ? 'New best lap!' : 'Good driving!'}</h2><p class="big">${secs(fresh ? best : Math.round(now.race.player.best * 1000))}</p>
    <p class="say">${fresh ? (before ? `${((before - best) / 1000).toFixed(2)} seconds faster than before!` : 'Now see if you can beat it.') : `Your best is ${secs(best)}.`}</p>
    <div class="row"><button type="button" class="btn menu">Menu</button><button type="button" class="btn btn--main again">Again!</button></div>`);
  if (fresh) fireworks = 2;
  on(box, '.menu', () => menu('trial'));
  on(box, '.again', () => start('trial', e));
}

function pauseCard() {
  if (!now || !$('card').hidden || !['intro', 'count', 'race'].includes(now.race.phase) || now.power === 'asking') return;
  const { kind, e } = now;
  const box = card(`<h2>Paused</h2><button type="button" class="btn btn--main go">Keep racing</button>
    <div class="row"><button type="button" class="btn cam">🎥 ${save.cam === 'classic' ? 'Camera: from above' : 'Camera: behind the car'}</button></div>
    <div class="row"><button type="button" class="btn again">Start again</button><button type="button" class="btn quit">Leave the race</button></div>`);
  on(box, '.go', shut);
  on(box, '.cam', (b) => { save.cam = save.cam === 'classic' ? 'follow' : 'classic'; stage.cam.fixed = save.cam === 'classic'; stage.cam.snap = true; keepSave(); b.textContent = `🎥 ${save.cam === 'classic' ? 'Camera: from above' : 'Camera: behind the car'}`; });
  on(box, '.again', () => start(kind, e));
  on(box, '.quit', () => menu(kind));
}

// ---------------------------------------------------------------- the numbers round a race

let hudKey = '', MAP = null;
function drawHud() {
  const { race, kind } = now, p = race.player, place = race.order.indexOf(p) + 1, lap = Math.max(1, Math.min(race.laps, p.lap + 1));
  const t = race.phase === 'race' ? (kind === 'trial' ? race.rt - p.lapAt : race.rt) : p.finished ? p.finishT : 0;
  const key = [place, lap, Math.round(p.hp), p.ammo.fire, p.ammo.mine, p.ammo.nitro, Math.floor(t * 10), p.wrongT > 1].join('|');
  if (key !== hudKey) {
    hudKey = key;
    $('pos').innerHTML = kind === 'trial' ? `${t.toFixed(1)}<small> s</small>` : `${place}<sup>${ord(place).slice(1)}</sup><small>/${race.cars.length}</small>`;
    $('lap').textContent = kind === 'trial' ? `Lap ${lap} of ${race.laps}${now.best ? ` · Best ${secs(now.best)}` : ''}` : `Lap ${lap} of ${race.laps} · ${clock(t)}`;
    const f = Math.max(0, p.hp / p.maxHp);
    $('armour').firstElementChild.style.width = `${f * 100}%`;
    $('armour').classList.toggle('low', f < 0.35);
    for (const b of document.querySelectorAll('.tb')) { const n = p.ammo[b.dataset.b]; b.querySelector('b').textContent = n; b.classList.toggle('none', !n); }
  }
  const lesson = now.lesson && race.phase === 'race' ? LESSONS[Math.floor((race.rt - 1) / 5)] : null;
  const hint = p.wrongT > 1 ? '<b>Turn around!</b>' : lesson ? `<b>${lesson[0]}</b>${lesson[1]}` : '';
  if ($('hint').innerHTML !== hint) $('hint').innerHTML = hint;
  drawPower();
  drawMap();
}
function mapPrep() {
  const { T } = now.race, cs = Math.cos(Math.PI / 4), sn = Math.sin(Math.PI / 4), pts = [];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < T.N; i += 3) { const x = T.px[i] * cs - T.pz[i] * sn, y = T.px[i] * sn + T.pz[i] * cs; pts.push([x, y]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const sc = 118 / Math.max(x1 - x0, y1 - y0), ox = 80 - (x0 + x1) / 2 * sc, oy = 80 - (y0 + y1) / 2 * sc;
  MAP = { pts: pts.map(([x, y]) => [x * sc + ox, y * sc + oy]), f: (wx, wz) => [(wx * cs - wz * sn) * sc + ox, (wx * sn + wz * cs) * sc + oy] };
}
function drawMap() {
  const g = $('map').getContext('2d'), { race } = now;
  g.clearRect(0, 0, 160, 160);
  g.lineJoin = 'round'; g.beginPath(); MAP.pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 10; g.stroke(); g.strokeStyle = 'rgba(255,230,200,.9)'; g.lineWidth = 5; g.stroke();
  const s = MAP.f(race.T.px[0], race.T.pz[0]);
  g.fillStyle = '#fff'; g.fillRect(s[0] - 4, s[1] - 4, 8, 8);
  for (const c of [...race.cars.filter((x) => !x.isPlayer), race.player]) {
    if (!c.alive) continue;
    const [x, y] = MAP.f(c.pos.x, c.pos.z);
    g.beginPath(); g.arc(x, y, c.isPlayer ? 9 : 6, 0, 7); g.fillStyle = css(c.color); g.fill(); g.lineWidth = c.isPlayer ? 3.5 : 1.5; g.strokeStyle = c.isPlayer ? '#fff' : '#000'; g.stroke();
  }
}

// ---------------------------------------------------------------- keys, thumbs and the hub

const keys = {}, thumb = { id: -1, x0: 0, y0: 0, x: 0, y: 0 }, held = { fire: false, mine: false, nitro: false };
function letGo() { for (const k of Object.keys(keys)) keys[k] = false; for (const k of Object.keys(held)) held[k] = false; thumb.id = -1; $('sbase').removeAttribute('style'); $('sknob').removeAttribute('style'); document.querySelectorAll('.tb').forEach((b) => b.classList.remove('down')); }
const drive = (c, dt) => playerDrive(c, dt, {
  left: keys.ArrowLeft || keys.KeyA ? 1 : 0, right: keys.ArrowRight || keys.KeyD ? 1 : 0, brake: keys.ArrowDown || keys.KeyS,
  stick: thumb.id < 0 ? null : thumb, follow: !stage.cam.fixed,
  fire: keys.Space || keys.KeyJ || held.fire, mine: keys.KeyE || keys.KeyK || held.mine, nitro: keys.ShiftLeft || keys.ShiftRight || keys.KeyL || held.nitro,
}, now.race.T, stage.cam.yaw);

window.addEventListener('keydown', (ev) => {
  if (!now) return;
  if (ev.code === 'Escape' || ev.code === 'KeyP') { if (!ev.repeat) { if ($('card').querySelector('.go')) shut(); else pauseCard(); } return; }
  if (waiting() || now.race.phase === 'over') return;
  keys[ev.code] = true;
  if (ev.code.startsWith('Arrow') || ev.code === 'Space') ev.preventDefault();
  if (ev.code === 'KeyQ' && !ev.repeat) void wantPower();
});
window.addEventListener('keyup', (ev) => { keys[ev.code] = false; });
window.addEventListener('blur', letGo);
window.addEventListener('pointerdown', () => A.initAudio());

const REACH = 58;
const zone = $('stick');
zone.addEventListener('pointerdown', (ev) => {
  if (thumb.id >= 0 || ev.pointerType === 'mouse') return;
  Object.assign(thumb, { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, x: 0, y: 0 });
  Object.assign($('sbase').style, { left: `${ev.clientX}px`, top: `${ev.clientY}px`, bottom: 'auto' });
  zone.setPointerCapture(ev.pointerId);
  ev.preventDefault();
});
zone.addEventListener('pointermove', (ev) => {
  if (ev.pointerId !== thumb.id) return;
  let dx = ev.clientX - thumb.x0, dy = ev.clientY - thumb.y0;
  const l = Math.hypot(dx, dy);
  if (l > REACH) { dx *= REACH / l; dy *= REACH / l; }
  thumb.x = dx / REACH; thumb.y = dy / REACH;
  $('sknob').style.transform = `translate(${dx}px,${dy}px)`;
});
for (const type of ['pointerup', 'pointercancel']) zone.addEventListener(type, (ev) => { if (ev.pointerId === thumb.id) { thumb.id = -1; $('sbase').removeAttribute('style'); $('sknob').removeAttribute('style'); } });
for (const b of document.querySelectorAll('.tb')) {
  b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); b.classList.add('down'); held[b.dataset.b] = true; b.setPointerCapture(ev.pointerId); });
  for (const type of ['pointerup', 'pointercancel']) b.addEventListener(type, () => { b.classList.remove('down'); held[b.dataset.b] = false; });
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
function tick(dt) {
  const { race } = stage;
  race.step(dt, now ? drive : null);
  if (now?.kind === 'trial' && race.phase === 'race') {
    const p = race.player, lapT = race.rt - p.lapAt;
    while (now.frames.length <= lapT * 20) now.frames.push({ x: p.pos.x, y: p.y, z: p.pos.z, h: p.h });
    stage.poseGhost(lapT);
  }
  if (fireworks > 0 && race.player) { fireworks -= dt; if (Math.random() < dt * 3) { stage.firework(); A.sfx('boom', 0.3); } }
  stage.step(dt);
}
/** Moves everything on by `ms` and draws (the tests call this themselves). */
function frame(ms, draw = true) {
  if (!stage.race || waiting()) return;
  let k = 1;
  if (easeIn < 1) { easeIn = Math.min(1, easeIn + ms / 1300); k = 0.15 + 0.85 * easeIn; }
  owed += Math.min(100, ms) / 1000 * k;
  let n = 0;
  while (owed >= STEP && n < 6) { tick(STEP); owed -= STEP; n++; }
  if (n === 6) owed = 0;
  if (now && now.race.phase === 'race' && now.race.player.alive) A.engineSet(now.race.player.speed, now.race.player.in.thr, now.race.player.nitroT > 0 || now.race.player.overT > 0);
  if (now && !$('hud').hidden) drawHud();
  if (draw) stage.draw();
}
function loop(t) {
  if (!debug?.stopped) requestAnimationFrame(loop);
  const ms = t - last;
  odd = !odd;
  if (!now && odd) return; // The menu's race draws every second frame: easier on a Chromebook.
  last = t;
  if (now) stage.tune(ms);
  frame(ms);
}

const debug = window.__orDebug || new URLSearchParams(location.search).has('debug') ? { stopped: false, stage, save, start, menu, go, frame, RACES, drive, get now() { return now; } } : null;
if (debug) window.__or = debug;
menu('league');
sendHub({ type: 'ready' });
requestAnimationFrame(loop);
