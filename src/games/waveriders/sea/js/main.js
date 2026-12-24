/**
 * Wave Riders' screens (the hub's; the sea, sky, boats and music are Davi's Wave Riders): the Wave Cup, Quick race, Time trial, the dock and
 * the boats and outfits, then the numbers and buttons round a race and the cards after it. The maths moments (one before each upgrade too) are asked of the hub from
 * here (hub.js askHub): Super Boost, the dolphin tow, the gold star with double shells, and each new boat or outfit.
 */
import { BOATS, MAX_LEVEL, OUTFITS, TRIAL_BOAT, UPGRADES, boatById, outfitById, prizeFor, statsFor, trialStats } from './dock.js';
import { COURSES, courseFor } from './courses.js';
import { BOAT_CATALOG } from './game/Boats.js';
import { GameAudio, engineParamsFromBody } from './game/Audio.js';
import { askHub, onHub, sendHub } from './hub.js';
import { BOSS_TRICKS, CUPS, RACES, RIVALS, courseOf, courseTitle } from './league.js';
import { AIR_CALLS, CALLS, PLACE_CALLS } from './lines.js';
import { Race, gridOf, playerDrive } from './race.js';
import { allStars, buy, earn, finishRace, keepSave, nextRace, openCourses, passed, raceState, save, starsOn } from './save.js';
import { rivalFor, toughFor } from './setup.js';
import { Stage } from './stage.js';

const $ = (id) => document.getElementById(id);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const art = import.meta.glob('../art/**/*.webp', { eager: true, query: '?url', import: 'default' });
const pic = (id) => art[`../art/courses/${id}.webp`];
const css = (n) => `#${n.toString(16).padStart(6, '0')}`;
const face = (key, hidden) => (key === 'you' ? `<span class="face you" style="background:${css(outfitById(save.outfit).vest)}">${boatById(save.boat).emoji}</span>`
  : `<span class="face ${hidden ? 'hidden' : ''}" style="background-color:${css(RIVALS[key].outfit.vest)}">${art[`../art/faces/${key}.webp`] ? `<img src="${art[`../art/faces/${key}.webp`]}" alt="">` : ''}</span>`);
const clock = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`; };
const secs = (ms) => `${(ms / 1000).toFixed(2)} s`;
const ord = (n) => n + (['st', 'nd', 'rd'][n - 1] ?? 'th');
const shells = (n) => `🐚 ${Math.round(n).toLocaleString('en-NZ')}`;
const touch = matchMedia('(pointer: coarse)').matches;
if (touch) document.body.classList.add('touch');

const A = new GameAudio();
const stage = new Stage($('gl'));
stage.still = matchMedia('(prefers-reduced-motion: reduce)').matches;

let today = '';
/** New races allowed today (null: no limit). Without a hub, no limit. */
let allowed = null;
let hubPause = false;
let soundOn = true;
let screen = 'league';
let cup = (nextRace(save) ?? RACES[0]).cup;
let quickCourse = 0;
let level = 0;
let trialCourse = 0;
/** The race on now: { race, kind: 'league' | 'quick' | 'trial', e, power and tow: 'ready' | 'asking' | 'used', frames }. Null in a menu. */
let now = null;
/** 0 to 1: the race eases back in after a question. */
let easeIn = 1;
let fireworks = 0;
/** A course is being made: the cover is up and nothing moves. */
let making = null;

// ---------------------------------------------------------------- waiting

const waiting = () => !!making || hubPause || document.hidden || (now && now.race.phase !== 'over' && !$('card').hidden);
const settle = () => { if (waiting()) { A.suspend(); letGo(); } else A.resume(); };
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
const on = (box, sel, fn) => box.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => { A.unlock(); A.click(); fn(b); }));
const call = (key) => sendHub({ type: 'say', text: CALLS[key] });

/** An upgrade question is up (or on its way): no second one. */
let buying = false;

/** Asks for a maths moment. */
async function moment(kind) {
  const right = await askHub(kind);
  if (right) A.star();
  return right;
}

const breathe = () => new Promise((done) => { setTimeout(done, 40); });
/** Swaps the water under the game: the cover goes up if the course has to be made. False if something else was asked for meanwhile. */
async function sail(course, makeRace, view) {
  const mine = making = {};
  const slow = stage.course !== course || view === 'race';
  if (slow) { $('coverText').textContent = view === 'race' ? 'Off to sea…' : 'Filling the sea…'; $('cover').className = ''; await breathe(); }
  if (making !== mine) return false;
  const world = stage.load(course), race = makeRace({ course, sea: stage.sea, ground: world.heightAt });
  const ok = await stage.setRace(race, view);
  if (making !== mine || !ok) return false;
  // A few pictures under the cover, so the new sky, sea and boats are all there when it lifts.
  if (slow) for (let i = 0; i < 5; i++) { stage.step(1 / 60); stage.draw(1 / 60); if (i < 3) race.boats.forEach((c) => { c.body.position.y = course.sub ? c.body.position.y : race.sea.heightAt(c.body.position.x, c.body.position.z) + 0.3; }); await breathe(); }
  if (making !== mine) return false;
  making = null;
  $('cover').className = 'gone';
  settle();
  return true;
}

// ---------------------------------------------------------------- the menu

function menu(next = screen) {
  now = null;
  $('hud').hidden = true;
  $('ink').style.opacity = 0;
  fireworks = 0;
  sendHub({ type: 'phase', playing: false });
  A.setMusicMood('hub');
  shut();
  go(next);
}
function go(next) {
  screen = next;
  void backdrop();
  drawMenu();
}

const mine = () => ({ name: 'YOU', key: 'you', boat: save.boat, color: save.color, outfit: outfitById(save.outfit), stats: statsFor(save.boat, save.up, false), isPlayer: true });
/** Behind the menu: the pupil's boat, or the rivals racing by themselves, on a sunny course. */
let behind = '';
async function backdrop(again) {
  const show = screen === 'dock' || screen === 'boats', want = show ? 'show' : 'cup';
  if (!again && behind === want && stage.view !== 'race') return;
  behind = want;
  const was = stage.course, course = was && !was.sub && !was.wild && was.hour !== 'night' ? was : courseFor(0);
  await sail(course, (o) => {
    const race = show ? new Race({ ...o, laps: 1, trial: true, roster: [mine()] }) : new Race({ ...o, laps: 99, attract: true, roster: ['finn', 'pearl', 'barnacle', 'skip'].map((k, n) => rivalFor(k, RACES[0], 0, n)) });
    if (show) race.phase = 'show';
    return race;
  }, show ? 'show' : 'menu');
}

const prizeReady = (x, kind) => !save[kind].includes(x.id) && allStars(save) >= x.stars;
const canUpgrade = () => UPGRADES.some((u) => save.up[u.k] < MAX_LEVEL && save.shells >= u.cost[save.up[u.k]]);

function drawMenu() {
  const m = $('menu');
  m.hidden = false;
  m.className = screen === 'dock' || screen === 'boats' ? 'show' : '';
  m.replaceChildren(el(`<div class="bar">
      <h1>Wave Riders</h1><span class="pill" aria-label="${allStars(save)} of 60 stars">⭐ ${allStars(save)}/60</span><span class="pill" aria-label="${save.shells} shells">${shells(save.shells)}</span><span class="gap"></span>
      <button type="button" class="round hub" aria-label="Back to the hub">⌂</button>
      <button type="button" class="round goals" aria-label="Goals and how to play">🏆</button>
      <button type="button" class="round snd ${soundOn ? '' : 'off'}" aria-label="Sound" aria-pressed="${soundOn}">${soundOn ? '🔊' : '🔇'}</button>
      <button type="button" class="round mus ${save.music ? '' : 'off'}" aria-label="Music" aria-pressed="${save.music}">♫</button></div>`));
  const mid = el('<div class="mid"></div>');
  m.append(mid);
  ({ league, quick, trial, dock, boats })[screen](mid);
  const ready = BOATS.some((c) => prizeReady(c, 'boats')) || OUTFITS.some((p) => prizeReady(p, 'outfits'));
  m.append(el(`<div class="modes">${[['league', '🏆', 'Wave Cup', ''], ['quick', '⚡', 'Quick race', ''], ['trial', '⏱️', 'Time trial', ''], ['dock', '🔧', 'Dock', canUpgrade()], ['boats', '🚤', 'Boats', ready]]
    .map(([id, icon, name, dot]) => `<button type="button" class="btn ${id === screen ? 'on' : ''}" data-go="${id}"><i>${icon}</i><span>${name}</span>${dot ? '<em class="dot" aria-label="something new"></em>' : ''}</button>`).join('')}</div>`));
  on(m, '[data-go]', (b) => go(b.dataset.go));
  on(m, '.hub', () => sendHub({ type: 'home' }));
  on(m, '.goals', () => sendHub({ type: 'goals' }));
  on(m, '.snd', () => { setSound(!soundOn); sendHub({ type: 'sound', on: soundOn }); });
  on(m, '.mus', () => { save.music = !save.music; A.music(save.music); keepSave(); drawMenu(); });
}

const WHY = { locked: '🔒', tomorrow: 'Tomorrow' };
const back = (k) => (pic(COURSES[k].id) ? `style="background-image:linear-gradient(rgba(3,24,44,.05),rgba(3,24,44,.75)),url('${pic(COURSES[k].id)}')"` : '');

function league(mid) {
  mid.append(el(`<div class="cups">${CUPS.map((c, i) => {
    const locked = i > 0 && !passed(save, i * 4 - 1);
    return `<button type="button" class="cup ${i === cup ? 'on' : ''} ${locked ? 'locked' : ''}" data-cup="${i}" aria-label="${c.name}${locked ? ', locked' : ''}"><i>${locked ? '🔒' : c.emoji}</i><em>${c.name}</em></button>`;
  }).join('')}</div>`));
  const next = nextRace(save);
  mid.append(el(`<div class="races">${RACES.filter((e) => e.cup === cup).map((e) => {
    const state = raceState(save, e.i, today, allowed), isNext = e === next && state === 'open', st = starsOn(save, e.i);
    return `<button type="button" class="race ${state} ${isNext ? 'next' : ''} ${e.boss ? 'boss' : ''} ${e.hour ?? ''}" data-race="${e.i}" ${back(e.course)}>
      ${e.boss ? face(e.boss, state === 'locked') : `<b class="num">${e.i + 1}</b>`}<span class="name">${courseTitle(e)}</span>
      ${passed(save, e.i) ? `<span class="st" aria-label="${st.reduce((a, b) => a + b, 0)} of 3 stars">${st.map((s) => `<span class="${s ? 'got' : ''}">⭐</span>`).join('')}</span>` : `<span class="why">${isNext ? 'Race next!' : WHY[state] ?? ''}</span>`}</button>`;
  }).join('')}</div>`));
  if (!next) mid.append(el('<p class="note">Wave Cup champion! Now collect every star.</p>'));
  else if (raceState(save, next.i, today, allowed) === 'tomorrow' && next.cup === cup) mid.append(el('<p class="note">Your next race opens tomorrow. Go for more stars, or beat your best lap!</p>'));
  on(mid, '[data-cup]', (b) => { cup = Number(b.dataset.cup); go('league'); });
  on(mid, '[data-race]', (b) => raceCard(RACES[Number(b.dataset.race)]));
}

const starList = (e, st) => `<ul class="stars3">${[e.boss ? `Beat ${RIVALS[e.boss].name}` : 'Finish in the top 3', 'Win the race', 'Gold star: answer right after the race']
  .map((t, k) => `<li><span class="${st[k] ? 'got' : ''}">⭐</span>${t}</li>`).join('')}</ul>`;
const lapsOf = (n) => `${n} ${n === 1 ? 'big lap' : 'laps'}`;

function raceCard(e) {
  const state = raceState(save, e.i, today, allowed);
  if (state === 'locked') {
    const box = card(`<h2>Locked</h2><p class="say">${RACES[e.i - 1].boss ? `Beat ${RIVALS[RACES[e.i - 1].boss].name}` : `Come in the top 3 in race ${e.i}`} to open this one.</p><button type="button" class="btn btn--main ok">OK</button>`);
    on(box, '.ok', shut);
    return;
  }
  const boss = e.boss && RIVALS[e.boss];
  const box = card(`<div class="banner" ${back(e.course)}><h2>${courseTitle(e)}</h2><span>${CUPS[e.cup].emoji} Race ${e.i + 1} · ${lapsOf(e.laps)}</span></div>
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

const coursePick = (at) => `<div class="courses">${COURSES.map((c, k) => {
  const open = openCourses(save).includes(k);
  return `<button type="button" class="course ${k === at ? 'on' : ''} ${open ? '' : 'locked'}" data-course="${k}" ${open ? '' : 'disabled'} ${back(k)}><span>${open ? c.name : '🔒 Locked'}</span></button>`;
}).join('')}</div>`;

const LEVELS = [{ name: 'Easy', i: 1 }, { name: 'Medium', i: 8 }, { name: 'Hard', i: 16 }];
function quick(mid) {
  const pane = el(`<div class="pane"><h2>Quick race</h2>${coursePick(quickCourse)}
    <div class="pick">${LEVELS.map((l, k) => `<button type="button" class="btn ${k === level ? 'on' : ''}" data-level="${k}">${l.name}</button>`).join('')}</div>
    <button type="button" class="btn btn--main go">Race!</button></div>`);
  mid.append(pane);
  on(pane, '[data-course]', (b) => { quickCourse = Number(b.dataset.course); drawMenu(); });
  on(pane, '[data-level]', (b) => { level = Number(b.dataset.level); drawMenu(); });
  on(pane, '.go', () => start('quick', quickRace()));
}
function quickRace() {
  const { i } = LEVELS[level], names = Object.keys(RIVALS).slice(0, 4 + Math.min(4, cupsDone())).sort(() => Math.random() - 0.5).slice(0, 3);
  return { course: quickCourse, rivals: names, laps: COURSES[quickCourse].laps, i, cup: Math.floor(i / 4), boss: null };
}
const cupsDone = () => CUPS.filter((_, k) => passed(save, k * 4 + 3)).length;

function trial(mid) {
  const best = save.trial[trialCourse], laps = COURSES[trialCourse].laps === 1 ? 1 : 2;
  const pane = el(`<div class="pane"><h2>Time trial</h2><p class="more">${laps === 1 ? 'One long lap' : 'Two laps'} alone, everyone in the same boat. How fast can you go?</p>${coursePick(trialCourse)}
    <p>Best lap: <span class="big">${best ? secs(best) : 'none yet'}</span></p><button type="button" class="btn btn--main go">Go!</button></div>`);
  mid.append(pane);
  on(pane, '[data-course]', (b) => { trialCourse = Number(b.dataset.course); drawMenu(); });
  on(pane, '.go', () => start('trial', { course: trialCourse, laps, rivals: [], i: 0, cup: 0, boss: null }));
}

function dock(mid) {
  const list = el('<div class="ups"></div>');
  for (const u of UPGRADES) {
    const lvl = save.up[u.k], full = lvl >= MAX_LEVEL, price = u.cost[lvl];
    list.append(el(`<div class="up"><b>${u.emoji} ${u.name}</b><span class="pips" aria-label="Level ${lvl} of ${MAX_LEVEL}">${Array.from({ length: MAX_LEVEL }, (_, k) => `<s class="${k < lvl ? 'on' : ''}"></s>`).join('')}</span>
      <i>${full ? 'As good as it gets' : u.fx}</i><button type="button" class="btn buy" data-up="${u.k}" ${full || save.shells < price ? 'disabled' : ''}>${full ? 'Full' : shells(price)}</button></div>`));
  }
  const side = el('<div class="side"><h2>Dock</h2><p class="more">Win races and scoop up shells, then spend them here. Every boat gets better.</p><p class="askline">Each upgrade: one maths question</p></div>');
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
    if (buy(save, u)) { keepSave(); const p = stage.race?.boats[0].body.position; if (p) stage.bang(p.x, p.y + 2, p.z, '#ffd84a', 5, 0.9); }
    if (!now) drawMenu();
  });
}

const bar = (name, v) => `<span class="st2">${name}<s><em style="width:${Math.round(Math.max(0.08, Math.min(1, v)) * 100)}%"></em></s></span>`;
function boats(mid) {
  const tag = (x, kind, using) => (using ? 'Yours now' : save[kind].includes(x.id) ? 'Use it' : prizeReady(x, kind) ? 'Answer to win it!' : `${x.stars} ⭐`);
  const cls = (x, kind) => (save[kind].includes(x.id) ? 'mine' : prizeReady(x, kind) ? 'ready' : 'locked');
  mid.append(el(`<div class="side"><h2>Boats</h2><div class="boatlist">${BOATS.map((c) => {
    const s = statsFor(c.id, save.up);
    return `<button type="button" class="boatbtn ${cls(c, 'boats')} ${c.id === save.boat ? 'on' : ''}" data-kind="boats" data-id="${c.id}"><b>${c.emoji} ${c.name}</b><i>${c.desc}</i>${bar('Speed', (s.top - 25) / 10)}${bar('Turns', (s.turn - 0.7) / 0.9)}${bar('Tough', s.tough)}<span class="tag">${tag(c, 'boats', c.id === save.boat)}</span></button>`;
  }).join('')}</div><h2>Colour</h2><div class="pick">${BOAT_CATALOG[save.boat].colors.map((c, k) => `<button type="button" class="dab ${k === save.color % BOAT_CATALOG[save.boat].colors.length ? 'on' : ''}" data-color="${k}" aria-label="Colour ${k + 1}" style="background:${css(c)}"></button>`).join('')}</div>
    <h2>Outfits</h2><div class="outfits">${OUTFITS.map((p) => `<button type="button" class="outfit ${cls(p, 'outfits')} ${p.id === save.outfit ? 'on' : ''}" data-kind="outfits" data-id="${p.id}" style="--v:${css(p.vest)};--h:${css(p.helmet)}"><s></s><b>${p.name}</b><span class="tag">${tag(p, 'outfits', p.id === save.outfit)}</span></button>`).join('')}</div></div>`));
  const redraw = () => { const at = document.querySelector('.side')?.scrollTop ?? 0; void backdrop(true); drawMenu(); document.querySelector('.side').scrollTop = at; };
  on(mid, '[data-color]', (b) => { save.color = Number(b.dataset.color); keepSave(); redraw(); });
  on(mid, '[data-id]', async (b) => {
    const { kind, id } = b.dataset, x = (kind === 'boats' ? BOATS : OUTFITS).find((v) => v.id === id);
    const ready = prizeReady(x, kind);
    if (ready && !(await moment('unlock'))) return;
    if (ready) save[kind].push(id);
    if (!save[kind].includes(id)) return;
    if (kind === 'boats') { if (save.boat !== id) save.color = 0; save.boat = id; } else save.outfit = id;
    keepSave();
    if (screen !== 'boats' || now) return;
    if (ready) fireworks = 2;
    redraw();
  });
}

// ---------------------------------------------------------------- a race

async function start(kind, e) {
  behind = '';
  $('card').hidden = true;
  $('card').replaceChildren();
  const losses = kind === 'league' && !passed(save, e.i) ? save.losses[e.i] ?? 0 : 0, isTrial = kind === 'trial', course = courseOf(e);
  const me = isTrial ? { ...mine(), boat: TRIAL_BOAT, color: save.boat === TRIAL_BOAT ? save.color : 0, stats: trialStats(course.sub) } : { ...mine(), stats: statsFor(save.boat, save.up, course.sub) };
  const roster = isTrial ? [me] : gridOf(e.rivals.map((k, n) => rivalFor(k, e, losses, n, kind === 'league' ? save.heat : 0, course.sub)), me);
  let race = null;
  now = null;
  sendHub({ type: 'phase', playing: true });
  const ok = await sail(course, (o) => (race = new Race({ ...o, laps: e.laps, trial: isTrial, roster, tough: toughFor(e.i, losses), on: (t, d) => { if (now?.race === race) hear(t, d); } })), 'race');
  if (!ok) return;
  now = { race, kind, e, power: isTrial ? 'used' : 'ready', tow: isTrial ? 'used' : 'ready', frames: [], best: save.trial[e.course] ?? 0, before: save.trial[e.course] ?? 0, lesson: kind === 'league' && e.i < 2 && !passed(save, e.i), run: 0, runT: 0, tricks: 0 };
  $('menu').hidden = true;
  $('hud').hidden = false;
  easeIn = 1; fireworks = 0;
  stage.cam.viewIndex = save.view;
  A.setMusicMood(course.wild ? 'storm' : 'race');
  mapPrep();
  hudKey = '';
  $('banner').className = ''; $('count').className = ''; $('hint').textContent = '';
  $('title').innerHTML = `<small>${kind === 'league' ? `Race ${e.i + 1}` : isTrial ? 'Time trial' : 'Quick race'}</small><b>${courseTitle(e)}</b>`;
  $('title').className = 'on';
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
const LESSONS = touch
  ? [['Slide your thumb to steer', 'Your boat goes by itself'], ['Go through the green gates', 'Each one fills your boost'], ['Hold 🚀 to boost', 'Zoom!'], ['Tap 🚀 in the air', 'You do a trick for more boost']]
  : [['Steer with ← and →', 'Your boat goes by itself'], ['Go through the green gates', 'Each one fills your boost'], ['Hold Space to boost', 'Zoom!'], ['Press Space in the air', 'You do a trick for more boost']];
const DIVE = touch ? ['Slide up to rise, down to dive', 'Go through the green hoops'] : ['↑ to rise, ↓ to dive', 'Go through the green hoops'];

function hear(type, d) {
  const { race, kind } = now;
  if (type === 'count') { $('title').className = ''; A.countdown(d.n); pop(String(d.n)); } else if (type === 'go') { A.countdown(0); pop('GO!'); call('go'); }
  else if (type === 'gate') { if (d.clean) A.gate(); else { A.wrongGate(); banner('Just missed!', race.course.sub ? 'Aim for the middle of the hoop' : 'Aim between the posts'); } }
  else if (type === 'shell') { now.run = now.runT > 0 ? now.run + 1 : 0; now.runT = 1.2; A.shell(now.run % 6); }
  else if (type === 'fuel') { A.whoosh(0.2); }
  else if (type === 'land') {
    if (d.far > save.jump) { save.jump = Math.round(d.far * 10) / 10; keepSave(); }
    if (d.time > 1.1) { banner(`${Math.round(d.far)} m jump!`, 'More boost!', 'good'); if (d.time > 1.5) call(AIR_CALLS[Math.floor(Math.random() * 3)]); }
  } else if (type === 'trick') { now.tricks++; A.whoosh(0.3); banner(['Barrel roll!', 'What a trick!', 'Wheee!'][now.tricks % 3], '', 'good'); }
  else if (type === 'knock') { A.thud(0.4 + d.hard * 0.6); if (!stage.still) stage.cam.impulse(0.6); banner(d.what === 'barrel' ? 'Bonk! A barrel!' : 'Splosh!', '', 'bad'); }
  else if (type === 'burst') { A.thud(0.5); stage.bang(d.x, stage.sea.heightAt(d.x, d.z) + 1, d.z, '#ff8a3a', 5, 0.8); }
  else if (type === 'splash') { const p = d.boat.body.position; A.splash(1); stage.bang(p.x, p.y + 0.5, p.z, '#bfeaff', 19, 1); }
  else if (type === 'ink') { A.squelch(); splat(); }
  else if (type === 'zip') A.whoosh(0.1);
  else if (type === 'bump') A.thud(d.hit * 0.5);
  else if (type === 'back') banner('Back you go!');
  else if (type === 'lead') { banner('In the lead!', '', 'good'); call('lead'); }
  else if (type === 'lap') lapDone(d);
  else if (type === 'finish') {
    if (!d.boat.isPlayer) return;
    drawPower();
    $('hint').textContent = '';
    if (kind === 'trial') { lapDone({ time: d.boat.lapLast }); banner('Finished!'); A.finish(1); return; }
    A.finish(d.place);
    banner(d.place === 1 ? 'WINNER!' : `${ord(d.place)} place`, clock(d.time), d.place === 1 ? 'good' : '');
    if (d.place === 1) fireworks = 3;
    call(PLACE_CALLS[d.place - 1]);
  } else if (type === 'late') banner('Time is up!'); else if (type === 'over') setTimeout(() => { if (now?.race === race) result(d); }, 0);
}
function pop(text) { const c = $('count'); c.className = ''; c.textContent = text; void c.offsetWidth; c.className = text === 'GO!' ? 'on go' : 'on'; }
/** Inky's ink: blots at the edges of the picture, with the middle always clear enough to steer. */
function splat() {
  const blots = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.28 + Math.random() * 0.4, r = 26 + Math.random() * 12, s = 9 + Math.random() * 11; return `radial-gradient(circle at ${50 + Math.cos(a) * r * 1.25}% ${50 + Math.sin(a) * r}%, #1b1038 ${s}vmin, #1b103800 ${s + 0.6}vmin)`; });
  $('ink').style.backgroundImage = blots.join(',');
}

function lapDone({ time, lap, last }) {
  const { race, kind, e } = now;
  if (kind !== 'trial') {
    A.star();
    if (last) { banner('Final lap!', '', 'good'); call('final'); } else banner(`Lap ${lap + 1} of ${race.laps}`);
    return;
  }
  const ms = Math.round(time * 1000), better = !now.best || ms < now.best;
  if (better) { now.best = ms; save.trial[e.course] = ms; keepSave(); }
  if (race.phase === 'race') {
    if (better) void stage.setGhost(now.frames);
    banner(better ? 'New best lap!' : secs(ms), better ? secs(ms) : `Best: ${secs(now.best)}`, better ? 'good' : '');
    A.star();
  }
  if (better) call('best');
  now.frames = [];
}

/** The one gold button: a tow when the boat is last and far behind, else a Super Boost. Each once a race. */
function drawPower() {
  const b = $('powerBtn'), { race, power, tow } = now, p = race.player, going = p.towT > 0 ? '🐬 Hold on!' : p.superT > 0 ? '⚡ SUPER BOOST!' : '';
  const offer = race.phase !== 'race' || now.asking ? '' : tow === 'ready' && race.wantsTow ? 'tow' : power === 'ready' && race.rt > 7 ? 'power' : '';
  now.offer = offer;
  b.hidden = !(going || offer);
  const small = `<small>1 maths question${touch ? '' : ' · press Q'}</small>`;
  const text = going || (offer === 'tow' ? `🐬 Dolphin tow!${small}` : `⚡ Super Boost!${small}`);
  if (b.dataset.text !== text) { b.dataset.text = text; b.innerHTML = text; }
  b.className = going ? 'gold going' : 'gold';
}
async function wantPower() {
  if (!now || !now.offer || waiting() || $('powerBtn').hidden) return;
  const mineNow = now, what = now.offer;
  now.asking = true;
  drawPower();
  const right = await moment(what === 'tow' ? 'rescue' : 'power');
  if (now !== mineNow) return;
  now.asking = false;
  now[what] = 'used';
  easeIn = 0;
  if (right && now.race.phase === 'race') {
    if (what === 'tow') { now.race.giveTow(); banner('Dolphin tow!', 'Hold on tight', 'good'); call('dolphins'); } else { now.race.giveSuper(); banner('SUPER BOOST!', 'Nothing can stop you', 'good'); call('boost'); }
    A.whoosh(1);
  }
  drawPower();
}

// ---------------------------------------------------------------- after a race

function result({ order, place }) {
  const { race, kind, e } = now, me = race.player;
  sendHub({ type: 'finish' });
  $('powerBtn').hidden = true;
  A.setMusicMood('hub');
  if (kind === 'trial') { trialCard(); return; }
  const bossPlace = e.boss ? order.findIndex((c) => c.key === e.boss) + 1 : 0;
  const again = kind === 'league' && passed(save, e.i);
  const out = kind === 'league' ? finishRace(save, e.i, place, bossPlace, today) : { pass: place <= 3 };
  now.cash = prizeFor(place, e.cup, kind === 'quick' ? 'quick' : again ? 'again' : 'first') + me.shells;
  now.out = out; now.place = place; now.order = order;
  earn(save, now.cash);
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
  const news = onward && (BOATS.some((c) => prizeReady(c, 'boats')) || OUTFITS.some((p) => prizeReady(p, 'outfits')));
  const box = card(`<h2 class="${won ? 'won' : ''}">${e.boss && out.pass ? '🏆 ' : ''}${title}</h2>
    <ol class="order">${order.map((c, k) => `<li class="${c.isPlayer ? 'me' : ''}"><b>${ord(k + 1)}</b>${face(c.key)}<span>${c.isPlayer ? 'You' : c.name}</span><em>${c.finished ? clock(c.finishT) : ''}</em></li>`).join('')}</ol>
    <p class="cashline"><b>${now.doubled ? '2 × ' : ''}${shells(now.doubled ? cash / 2 : cash)}</b> shells${me.jump >= 12 ? ` · ${Math.round(me.jump)} m jump` : ''}${now.tricks ? ` · ${now.tricks} ${now.tricks === 1 ? 'trick' : 'tricks'}` : ''}</p>
    ${st && out.pass ? starList(e, st) : ''}
    ${!out.pass && kind === 'league' ? `<p class="say">${e.boss ? `Beat ${RIVALS[e.boss].name} to win the cup.` : 'Finish in the top 3 to open the next race.'} ${save.losses[e.i] >= 2 ? 'Your rivals will go a little easier next time.' : canUpgrade() ? 'Spend your shells at the dock first!' : 'You can do it!'}</p>` : ''}
    ${offer ? `<button type="button" class="gold star">${gold ? '⭐ Gold star and double shells!' : '🐚 Double your shells!'}<small>1 maths question</small></button><button type="button" class="btn btn--small skip">Skip</button>` : ''}
    ${news ? '<button type="button" class="gold prize">🎁 New prize ready!<small>See it in Boats</small></button>' : ''}
    ${onward && nextState === 'tomorrow' ? '<p class="note">Your next race opens tomorrow. Go for more stars, or beat your best lap!</p>' : ''}
    ${onward && !next && e.i === RACES.length - 1 ? '<p class="note">You are the Wave Cup champion!</p>' : ''}
    ${offer ? '' : `<div class="row"><button type="button" class="btn menu">Menu</button>${canUpgrade() ? '<button type="button" class="btn fix">🔧 Dock</button>' : ''}<button type="button" class="btn ${onward && nextState === 'open' ? '' : 'btn--main'} again">${out.pass ? 'Race again' : 'Try again!'}</button>${onward && nextState === 'open' ? '<button type="button" class="btn btn--main next">Next race!</button>' : ''}</div>`}`, 'wide');
  on(box, '.menu', () => { if (kind === 'league' && out.pass && next && nextState !== 'locked') cup = next.cup; menu(kind); });
  on(box, '.fix', () => menu('dock'));
  on(box, '.prize', () => menu('boats'));
  on(box, '.again', () => start(kind, kind === 'quick' ? quickRace() : e));
  on(box, '.next', () => { cup = next.cup; menu('league'); raceCard(next); });
  on(box, '.skip', () => { now.asked = true; resultCard(); });
  on(box, '.star', async (b) => {
    b.disabled = true;
    const mineNow = now, right = await moment('star');
    mineNow.asked = true;
    if (right) {
      if (st) { const s = [...starsOn(save, e.i)]; s[2] = 1; save.stars[e.i] = s; }
      earn(save, mineNow.cash); mineNow.cash *= 2; mineNow.doubled = true;
      keepSave(); fireworks = 2;
    }
    if (now === mineNow) resultCard();
  });
}

function trialCard() {
  const { best, before, e, race } = now, fresh = !before || best < before;
  earn(save, race.player.shells);
  keepSave();
  const box = card(`<h2 class="${fresh ? 'won' : ''}">${fresh ? 'New best lap!' : 'Good riding!'}</h2><p class="big">${secs(fresh ? best : Math.round(race.player.best * 1000))}</p>
    <p class="say">${fresh ? (before ? `${((before - best) / 1000).toFixed(2)} seconds faster than before!` : 'Now see if you can beat it.') : `Your best is ${secs(best)}.`}</p>
    <div class="row"><button type="button" class="btn menu">Menu</button><button type="button" class="btn btn--main again">Again!</button></div>`);
  if (fresh) fireworks = 2;
  on(box, '.menu', () => menu('trial'));
  on(box, '.again', () => start('trial', e));
}

const VIEW_NAMES = ['Behind the boat', 'Close up', 'From high up'];
function pauseCard() {
  if (!now || making || !$('card').hidden || !['intro', 'count', 'race'].includes(now.race.phase) || now.asking) return;
  const { kind, e } = now;
  const box = card(`<h2>Paused</h2><button type="button" class="btn btn--main go">Keep racing</button>
    <div class="row"><button type="button" class="btn cam">🎥 ${VIEW_NAMES[save.view]}</button></div>
    <div class="row"><button type="button" class="btn again">Start again</button><button type="button" class="btn quit">Leave the race</button></div>`);
  on(box, '.go', shut);
  on(box, '.cam', (b) => { save.view = (save.view + 1) % 3; stage.cam.viewIndex = save.view; keepSave(); b.textContent = `🎥 ${VIEW_NAMES[save.view]}`; });
  on(box, '.again', () => start(kind, e));
  on(box, '.quit', () => menu(kind));
}

// ---------------------------------------------------------------- the numbers round a race

let hudKey = '', MAP = null;
function drawHud(dt) {
  const { race, kind } = now, p = race.player, place = race.order.indexOf(p) + 1, lap = Math.max(1, Math.min(race.laps, p.lap + 1));
  const t = race.phase === 'race' ? (kind === 'trial' ? (p.begun ? race.rt - p.lapAt : 0) : race.rt) : p.finished ? p.finishT : 0, air = !!p.flying && !p.rolled;
  const key = [place, lap, Math.round(p.tank * 50), p.shells, Math.floor(t * 10), p.boosting, air].join('|');
  now.runT -= dt;
  if (key !== hudKey) {
    hudKey = key;
    $('pos').innerHTML = kind === 'trial' ? `${t.toFixed(1)}<small> s</small>` : `${place}<sup>${ord(place).slice(1)}</sup><small>/${race.boats.length}</small>`;
    $('lap').textContent = kind === 'trial' ? `Lap ${lap} of ${race.laps}${now.best ? ` · Best ${secs(now.best)}` : ''}` : `Lap ${lap} of ${race.laps} · ${clock(t)}`;
    $('tank').firstElementChild.style.width = `${p.superT > 0 ? 100 : p.tank * 100}%`;
    $('tank').classList.toggle('on', p.boosting);
    $('shells').textContent = shells(p.shells);
    const b = $('boostBtn');
    b.classList.toggle('none', p.tank < 0.05 && !air);
    b.classList.toggle('air', air);
    b.querySelector('b').textContent = air ? 'Trick!' : 'Boost';
  }
  const lesson = race.phase !== 'race' ? null : race.course.sub && race.rt < 9 && now.e.i < 13 ? DIVE : now.lesson ? LESSONS[Math.floor((race.rt - 1) / 5)] : null;
  const hint = lesson && p.superT <= 0 ? `<b>${lesson[0]}</b>${lesson[1]}` : '';
  if (now.hint !== hint) { now.hint = hint; $('hint').innerHTML = hint; }
  $('ink').style.opacity = Math.min(1, p.inkT * 1.2);
  drawPower();
  drawMap();
}
/** The map is drawn the way the boat sets off: north is wherever the start line points, turned so left is left. */
function mapPrep() {
  const { course } = now.race, pts = [], n = 150;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < n; i++) { const p = course.at(i / n * course.length), x = -p.x, y = -p.z; pts.push([x, y]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const sc = 122 / Math.max(x1 - x0, y1 - y0), ox = 80 - (x0 + x1) / 2 * sc, oy = 80 - (y0 + y1) / 2 * sc;
  MAP = { pts: pts.map(([x, y]) => [x * sc + ox, y * sc + oy]), f: (x, z) => [-x * sc + ox, -z * sc + oy] };
}
function drawMap() {
  const g = $('map').getContext('2d'), { race } = now, p = race.player;
  g.clearRect(0, 0, 160, 160);
  g.lineJoin = 'round'; g.beginPath(); MAP.pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.strokeStyle = 'rgba(0,30,60,.75)'; g.lineWidth = 9; g.stroke(); g.strokeStyle = 'rgba(210,245,255,.95)'; g.lineWidth = 4.5; g.stroke();
  const gate = race.course.gates[p.nextGate], [gx, gy] = MAP.f(gate.x, gate.z);
  g.fillStyle = '#3aff62'; g.beginPath(); g.arc(gx, gy, 6, 0, 7); g.fill();
  for (const c of [...race.boats.filter((x) => !x.isPlayer), p]) {
    const [x, y] = MAP.f(c.body.position.x, c.body.position.z);
    g.beginPath(); g.arc(x, y, c.isPlayer ? 9 : 6, 0, 7); g.fillStyle = c.isPlayer ? '#ff7a1a' : css(c.outfit.vest); g.fill(); g.lineWidth = c.isPlayer ? 3.5 : 1.5; g.strokeStyle = c.isPlayer ? '#fff' : '#012'; g.stroke();
  }
}

// ---------------------------------------------------------------- keys, thumbs and the hub

const keys = {}, thumb = { id: -1, x0: 0, y0: 0, x: 0, y: 0 };
let held = false;
function letGo() { for (const k of Object.keys(keys)) keys[k] = false; held = false; thumb.id = -1; $('sbase').removeAttribute('style'); $('sknob').removeAttribute('style'); $('boostBtn').classList.remove('down'); }
const press = () => { if (!waiting() && now?.race.trick()) return; if (now?.race.phase === 'race' && now.race.player.tank > 0.05) A.whoosh(0.3); };
const drive = (c, dt) => playerDrive(c, dt, {
  left: keys.ArrowLeft || keys.KeyA ? 1 : 0, right: keys.ArrowRight || keys.KeyD ? 1 : 0, up: keys.ArrowUp || keys.KeyW ? 1 : 0, down: keys.ArrowDown || keys.KeyS ? 1 : 0,
  stick: thumb.id < 0 ? null : thumb, boost: keys.Space || keys.ShiftLeft || keys.ShiftRight || held,
}, now.race);

window.addEventListener('keydown', (ev) => {
  if (!now) return;
  if (ev.code === 'Escape' || ev.code === 'KeyP') { if (!ev.repeat) { if ($('card').querySelector('.go')) shut(); else pauseCard(); } return; }
  if (waiting() || now.race.phase === 'over') return;
  keys[ev.code] = true;
  if (ev.code.startsWith('Arrow') || ev.code === 'Space') ev.preventDefault();
  if (ev.repeat) return;
  if (ev.code === 'Space' || ev.code.startsWith('Shift')) press();
  if (ev.code === 'KeyQ') void wantPower();
});
window.addEventListener('keyup', (ev) => { keys[ev.code] = false; });
window.addEventListener('blur', letGo);
for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, () => { A.unlock(); if (waiting()) A.suspend(); });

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
$('boostBtn').addEventListener('pointerdown', (ev) => { ev.preventDefault(); $('boostBtn').classList.add('down'); held = true; $('boostBtn').setPointerCapture(ev.pointerId); press(); });
for (const type of ['pointerup', 'pointercancel']) $('boostBtn').addEventListener(type, () => { $('boostBtn').classList.remove('down'); held = false; });

function setSound(v) { soundOn = v; A.mute(!v); if (!$('menu').hidden) drawMenu(); }
/** A tap while the other thumb is steering never becomes a click (browsers only make one from a single finger), so a touch counts as it lifts. */
function tap(b, fn) {
  b.addEventListener('pointerup', (ev) => { if (ev.pointerType !== 'mouse' && document.elementFromPoint(ev.clientX, ev.clientY)?.closest('button') === b) fn(); });
  b.addEventListener('click', fn); // The mouse and the keyboard; after a touch it finds the question or card already up.
}
tap($('pauseBtn'), pauseCard);
tap($('powerBtn'), () => void wantPower());
onHub({
  pause: (v) => { if (hubPause && !v) easeIn = 0; hubPause = v; settle(); },
  sound: (v) => setSound(v),
  today: (d, n) => { today = d; allowed = n; if (!$('menu').hidden) drawMenu(); },
});

// ---------------------------------------------------------------- the clock

let last = 0, odd = false;
/** Moves everything on by `ms` and draws (the tests call this themselves). `real`: how long the last picture took, to choose how much to draw. */
function frame(ms, draw = true, real = 0) {
  if (!stage.race || waiting()) return;
  let k = 1;
  if (easeIn < 1) { easeIn = Math.min(1, easeIn + ms / 1300); k = 0.15 + 0.85 * easeIn; }
  const dt = Math.min(100, ms) / 1000 * k, n = Math.max(1, Math.ceil(dt / 0.02)), { race } = stage;
  // The boats' own clock is each picture's, cut in pieces when pictures are slow, so nothing jitters against the sea.
  for (let i = 0; i < n; i++) race.step(dt / n, now ? drive : null);
  if (now?.kind === 'trial' && race.phase === 'race' && race.player.begun) {
    const { body } = race.player, lapT = race.rt - race.player.lapAt;
    while (now.frames.length <= lapT * 20) now.frames.push({ p: body.position.clone(), q: body.quaternion.clone() });
    stage.poseGhost(lapT);
  }
  if (fireworks > 0) { fireworks -= dt; if (Math.random() < dt * 3) { stage.firework(); A.boom(); } }
  stage.step(dt);
  if (now) {
    const { body } = race.player, w = stage.app.weather.state;
    A.setEngine(race.course.sub ? 'pontoon' : ['jetski', 'pontoon', 'sailboat'].includes(race.player.boat) ? race.player.boat : 'speedboat', engineParamsFromBody(body));
    A.rain(race.course.sub ? 0 : w.rain || 0);
    A.wind(race.course.sub ? 0 : Math.min(1, Math.max(0, (w.windSpeed - 4) / 25)));
    if (!$('hud').hidden) drawHud(dt);
  } else { A.setEngine('sailboat', { rpm: 0, load: 0, speed: 0 }); A.rain(0); A.wind(0); }
  if (draw) stage.draw(dt, real);
}
function loop(t) {
  if (!debug?.stopped) requestAnimationFrame(loop);
  odd = !odd;
  if (!now && odd) return; // The menu's sea draws every second picture: easier on a Chromebook.
  const ms = t - last;
  last = t;
  frame(ms, true, now && ms < 1500 ? ms : 0);
}

const debug = window.__wrDebug || new URLSearchParams(location.search).has('debug') ? { stopped: false, stage, save, start, menu, go, frame, RACES, drive, hear, get now() { return now; }, get making() { return making; } } : null;
if (debug) window.__wr = debug;

function sorry(e) {
  console.error(e);
  $('cover').className = 'bad';
  $('coverText').innerHTML = 'The sea can’t be drawn on this device.<br>Try closing other tabs, or use another computer or iPad.';
  const box = el('<p class="row"><button type="button" class="btn hub">Back to the hub</button><button type="button" class="btn btn--main re">Try again</button></p>');
  $('coverBar').replaceWith(box);
  on(box, '.hub', () => sendHub({ type: 'home' }));
  on(box, '.re', () => location.reload());
}
$('gl').addEventListener('webglcontextlost', (e) => { e.preventDefault(); sorry(new Error('The picture was lost')); });

sendHub({ type: 'ready' });
try {
  await stage.init((_, p) => { $('coverBar').firstElementChild.style.width = `${Math.round(p * 100)}%`; });
  stage.onSlap = (k) => A.splash(k);
  stage.onThunder = (d) => A.lightning(d);
  A.music(save.music);
  menu('league');
  requestAnimationFrame(loop);
} catch (e) { sorry(e); }
