/**
 * Hyperforge's screens (the hub's; drawing your own 3D track, the pilots and their craft are rickey1990's): the Star Cups, My tracks and the
 * drawing board, time trials, upgrades and craft, then the numbers and buttons round a race and the cards after it. The maths moments (one before each upgrade too) are
 * asked of the hub from here (js/hub.js askHub): Hyper boost, shields back, the gold star with double sparks, and each new craft or paint.
 */
import * as A from './audio.js';
import { CUPS, PIECE_INFO, PILOTS, RACES, TRICKS, WORLD_INFO, lapsFor, raceTitle } from './cups.js';
import { Board, miniMap } from './draw.js';
import { ideaFor, madeName, wishes } from './forge.js';
import { MAX_ITEMS, PIECES, build } from './geom.js';
import { CRAFT, MAX_LEVEL, PAINTS, SPARK, TRIAL, UPGRADES, paintById, prizeFor, statsFor } from './hangar.js';
import { askHub, onHub, sendHub } from './hub.js';
import { CALLS, PLACE_CALLS } from './lines.js';
import { MAX_TRACKS, allStars, buy, finishRace, keepSave, nextRace, openPieces, openTracks, openWorlds, passed, raceState, save, starsOn } from './save.js';
import { gridOf, hurtFor, rivalFor, toughFor } from './setup.js';
import { CELLS, Race, TICK, fly } from './sim.js';
import { Stage } from './stage.js';
import { TRACKS } from './tracks.js';

const $ = (id) => document.getElementById(id);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const art = import.meta.glob('../art/**/*.webp', { eager: true, query: '?url', import: 'default' });
const css = (n) => `#${n.toString(16).padStart(6, '0')}`;
const back = (w) => (art[`../art/worlds/${w}.webp`] ? `style="background-image:linear-gradient(rgba(6,12,36,.05),rgba(6,12,36,.75)),url('${art[`../art/worlds/${w}.webp`]}')"` : `data-world="${w}"`);
const face = (key, hidden) => (key === 'you' ? `<span class="face you" style="background:${css(paintById(save.paint).color)}">🚀</span>`
  : `<span class="face ${hidden ? 'hidden' : ''}" style="background-color:${css(PILOTS[key].color)}">${art[`../art/faces/${key}.webp`] ? `<img src="${art[`../art/faces/${key}.webp`]}" alt="">` : ''}</span>`);
const clock = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`; };
const secs = (ms) => `${(ms / 1000).toFixed(2)} s`;
const ord = (n) => n + (['st', 'nd', 'rd'][n - 1] ?? 'th');
const num = (n) => Math.round(n).toLocaleString('en-NZ');
const touch = matchMedia('(pointer: coarse)').matches;
if (touch) document.body.classList.add('touch');

const stage = new Stage($('gl'));
stage.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
A.setMusic(save.music);

let today = '';
/** New races allowed today (null: no limit). Without a hub, no limit. */
let allowed = null;
let hubPause = false;
let soundOn = true;
let screen = 'cups';
let cup = (nextRace(save) ?? RACES[0]).cup;
let level = 0;
let trialTrack = 0;
/** The race on now: { race, kind: 'cup' | 'own' | 'trial', e, own, power: 'ready' | 'asking' | 'used', fixed, frames }. Null in a menu. */
let now = null;
/** The drawing board when it is up: { board, e | null, id | null }. */
let forge = null;
/** 0 to 1: the race eases back in after a question. */
let easeIn = 1;
let fireworks = 0;
let tourEnd = null;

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
  now = null; forge = null; tourEnd = null;
  $('hud').hidden = true; $('forge').hidden = true;
  fireworks = 0;
  sendHub({ type: 'phase', playing: false });
  A.engineOff();
  A.playSong('forge');
  shut();
  go(next);
}
function go(next) {
  screen = next;
  backdrop();
  drawMenu();
}

/** Behind the menu: the pupil's craft in the hangar, or rivals racing on this cup's first track. */
let behind = '';
function backdrop(again) {
  const show = screen === 'ups' || screen === 'craft', want = show ? 'show' : `cup${cup}`;
  if (!again && behind === want && stage.view !== 'race' && stage.view !== 'tour') return;
  behind = want;
  stage.clear();
  if (show) {
    const race = new Race({ track: build(TRACKS[0]), laps: 1, trial: true, attract: true, roster: [mine()] });
    race.phase = 'show'; race.player.put(race.T, race.T.len * 0.3, 0);
    stage.setRace(race, 'show', 'cloud');
  } else {
    const e = RACES[cup * 4];
    stage.setRace(new Race({ track: build(TRACKS[e.track]), laps: 99, attract: true, roster: e.rivals.map((k, n) => rivalFor(k, e.i, 0, n, 0)) }), 'menu', CUPS[cup].world);
  }
}
const mine = () => ({ name: 'YOU', key: 'you', craft: save.craft, color: paintById(save.paint).color, finish: paintById(save.paint).finish, stats: statsFor(save.craft, save.up), isPlayer: true });

const LISTS = { crafts: { all: CRAFT, use: 'craft' }, paints: { all: PAINTS, use: 'paint' } };
const prizeReady = (x, kind) => !save[kind].includes(x.id) && allStars(save) >= x.stars;
const anyPrize = () => CRAFT.some((c) => prizeReady(c, 'crafts')) || PAINTS.some((p) => prizeReady(p, 'paints'));
const canUpgrade = () => UPGRADES.some((u) => save.up[u.k] < MAX_LEVEL && save.sparks >= u.cost[save.up[u.k]]);

function drawMenu() {
  const m = $('menu');
  m.hidden = false;
  m.className = screen === 'ups' || screen === 'craft' ? 'show' : '';
  m.replaceChildren(el(`<div class="bar">
      <h1>Hyperforge</h1><span class="pill" aria-label="${allStars(save)} of 60 stars">⭐ ${allStars(save)}/60</span><span class="pill cash" aria-label="${save.sparks} sparks">✨ ${num(save.sparks)}</span><span class="gap"></span>
      <button type="button" class="round hub" aria-label="Back to the hub">⌂</button>
      <button type="button" class="round goals" aria-label="Goals and how to play">🏆</button>
      <button type="button" class="round snd ${soundOn ? '' : 'off'}" aria-label="Sound" aria-pressed="${soundOn}">${soundOn ? '🔊' : '🔇'}</button>
      <button type="button" class="round mus ${save.music ? '' : 'off'}" aria-label="Music" aria-pressed="${save.music}">🎵</button></div>`));
  const mid = el('<div class="mid"></div>');
  m.append(mid);
  ({ cups, mine: myTracks, trial, ups, craft })[screen](mid);
  m.append(el(`<div class="modes">${[['cups', '🏁', 'Star Cups', ''], ['mine', '✏️', 'My tracks', !save.tracks.length && passed(save, 0)], ['trial', '⏱️', 'Time trial', ''], ['ups', '🔧', 'Upgrades', canUpgrade()], ['craft', '🚀', 'Craft', anyPrize()]]
    .map(([id, icon, name, dot]) => `<button type="button" class="btn ${id === screen ? 'on' : ''}" data-go="${id}"><i>${icon}</i><span>${name}</span>${dot ? '<em class="dot" aria-label="something new"></em>' : ''}</button>`).join('')}</div>`));
  on(m, '[data-go]', (b) => go(b.dataset.go));
  on(m, '.hub', () => sendHub({ type: 'home' }));
  on(m, '.goals', () => sendHub({ type: 'goals' }));
  on(m, '.snd', () => { setSound(!soundOn); sendHub({ type: 'sound', on: soundOn }); });
  on(m, '.mus', () => { save.music = !save.music; A.setMusic(save.music); keepSave(); drawMenu(); });
}

const WHY = { locked: '🔒', tomorrow: 'Tomorrow' };

function cups(mid) {
  mid.append(el(`<div class="cups">${CUPS.map((c, i) => {
    const locked = i > 0 && !passed(save, i * 4 - 1);
    return `<button type="button" class="cup ${i === cup ? 'on' : ''} ${locked ? 'locked' : ''}" data-cup="${i}" aria-label="${c.name}${locked ? ', locked' : ''}"><i>${locked ? '🔒' : c.emoji}</i><em>${c.name}</em></button>`;
  }).join('')}</div>`));
  const next = nextRace(save);
  mid.append(el(`<div class="races">${RACES.filter((e) => e.cup === cup).map((e) => {
    const state = raceState(save, e.i, today, allowed), isNext = e === next && state === 'open', st = starsOn(save, e.i);
    return `<button type="button" class="race ${state} ${isNext ? 'next' : ''} ${e.champion ? 'champ' : ''}" data-race="${e.i}" ${back(CUPS[cup].world)}>
      ${e.champion ? face(e.champion, state === 'locked') : `<b class="num">${e.i + 1}</b><canvas width="200" height="120" data-map="${e.track}"></canvas>`}<span class="name">${raceTitle(e)}</span>
      ${passed(save, e.i) ? `<span class="st" aria-label="${st.reduce((a, b) => a + b, 0)} of 3 stars">${st.map((s) => `<span class="${s ? 'got' : ''}">⭐</span>`).join('')}</span>` : `<span class="why">${isNext ? 'Race next!' : WHY[state] ?? ''}</span>`}</button>`;
  }).join('')}</div>`));
  drawMaps(mid);
  if (!next) mid.append(el('<p class="note">Star Forge champion! Now collect every star.</p>'));
  else if (raceState(save, next.i, today, allowed) === 'tomorrow' && next.cup === cup) mid.append(el('<p class="note">Your next race opens tomorrow. Draw your own tracks, or go for more stars!</p>'));
  on(mid, '[data-cup]', (b) => { cup = Number(b.dataset.cup); go('cups'); });
  on(mid, '[data-race]', (b) => raceCard(RACES[Number(b.dataset.race)]));
}
const drawMaps = (box) => box.querySelectorAll('[data-map]').forEach((c) => miniMap(c, TRACKS[Number(c.dataset.map)].pts));

const starList = (e, st) => `<ul class="stars3">${[e.champion ? `Beat ${PILOTS[e.champion].name}` : 'Finish in the top 3', 'Win the race', 'Gold star: answer right after the race']
  .map((t, k) => `<li><span class="${st[k] ? 'got' : ''}">⭐</span>${t}</li>`).join('')}</ul>`;

function raceCard(e) {
  const state = raceState(save, e.i, today, allowed);
  if (state === 'locked') {
    const last = RACES[e.i - 1], box = card(`<h2>Locked</h2><p class="say">${last.champion ? `Beat ${PILOTS[last.champion].name}` : 'Finish in the top 3 of the race before'} to open this one.</p><button type="button" class="btn btn--main ok">OK</button>`);
    on(box, '.ok', shut);
    return;
  }
  const p = e.champion && PILOTS[e.champion], drawn = p && save.drawn[e.i];
  const box = card(`<div class="banner" ${back(CUPS[e.cup].world)}><h2>${raceTitle(e)}</h2><span>${CUPS[e.cup].emoji} Race ${e.i + 1}</span></div>
    ${p ? `<div class="row champ">${face(e.champion)}<div><b>${p.name}</b><span class="trick">${TRICKS[p.trick]}</span></div></div><p class="say">“${p.say}” <button type="button" class="hear" aria-label="Hear it">🔈</button></p>`
    : `<div class="row faces">${e.rivals.map((k) => `<span>${face(k)}<small>${PILOTS[k].name}</small></span>`).join('')}</div>`}
    ${starList(e, starsOn(save, e.i))}
    ${state === 'tomorrow' ? '<p class="note">This race opens tomorrow.</p>' : ''}
    <div class="row"><button type="button" class="btn back">Back</button>${state !== 'open' ? '' : !p ? '<button type="button" class="btn btn--main go">Race!</button>'
    : `${drawn ? '<button type="button" class="btn redraw">✏️ Draw a new one</button><button type="button" class="btn btn--main go">Race my track!</button>' : '<button type="button" class="btn btn--main redraw">✏️ Draw the track!</button>'}`}</div>`);
  if (p) sendHub({ type: 'say', text: p.say });
  on(box, '.back', shut);
  on(box, '.hear', () => sendHub({ type: 'say', text: p.say }));
  on(box, '.redraw', () => drawTrack({ e, def: drawn }));
  on(box, '.go', () => start('cup', e, p ? { ...drawn, world: CUPS[e.cup].world } : null));
}

// ---------------------------------------------------------------- my tracks and the drawing board

const LEVELS = [{ name: 'Easy', i: 1 }, { name: 'Medium', i: 8 }, { name: 'Hard', i: 16 }];
function myTracks(mid) {
  const cards = save.tracks.map((t) => `<button type="button" class="track own" data-own="${t.id}" ${back(t.world)}><canvas width="200" height="120"></canvas><span>${t.name}</span><small>${t.best ? `⏱️ ${secs(t.best)}` : 'No best lap yet'}</small></button>`).join('');
  const full = save.tracks.length >= MAX_TRACKS;
  const pane = el(`<div class="pane"><h2>My tracks</h2>
    <div class="tracks mine3">${full ? '' : `<button type="button" class="track new"><i>✏️</i><span>Draw a new track</span></button>`}${cards}</div>
    ${full ? `<p class="note">You have ${MAX_TRACKS} tracks. Take one away to draw another.</p>` : ''}</div>`);
  mid.append(pane);
  pane.querySelectorAll('.own canvas').forEach((c, k) => miniMap(c, save.tracks[k].pts));
  on(pane, '.new', () => drawTrack({}));
  on(pane, '[data-own]', (b) => ownCard(save.tracks.find((t) => t.id === Number(b.dataset.own))));
}

function ownCard(t, fresh = false) {
  const T = build(t), full = T.len > 0 && `${num(T.len)} m long · ${lapsFor(T.len)} laps`;
  const box = card(`<div class="banner" ${back(t.world)}><h2><span class="nm">${t.name}</span> <button type="button" class="round dice" aria-label="Another name">🎲</button></h2><span>${WORLD_INFO[t.world].emoji} ${full}</span></div>
    <div class="pick">${LEVELS.map((l, k) => `<button type="button" class="btn ${k === level ? 'on' : ''}" data-level="${k}">${l.name}</button>`).join('')}</div>
    <div class="row"><button type="button" class="btn time">⏱️ Time trial</button><button type="button" class="btn btn--main go">Race!</button></div>
    <div class="row"><button type="button" class="btn edit">✏️ Change it</button><button type="button" class="btn bin">🗑️ Take away</button><button type="button" class="btn back">${fresh ? 'My tracks' : 'Back'}</button></div>`);
  on(box, '.dice', () => { t.name = madeName(); keepSave(); box.querySelector('.nm').textContent = t.name; });
  on(box, '[data-level]', (b) => { level = Number(b.dataset.level); box.querySelectorAll('[data-level]').forEach((x) => x.classList.toggle('on', x === b)); });
  on(box, '.go', () => start('own', ownRace(), t));
  on(box, '.time', () => start('trial', ownRace(), t));
  on(box, '.edit', () => drawTrack({ def: t, id: t.id }));
  on(box, '.back', () => menu('mine'));
  on(box, '.bin', () => {
    const sure = card(`<h2>Take away ${t.name}?</h2><p class="say">It will be gone for good.</p><div class="row"><button type="button" class="btn yes">Take it away</button><button type="button" class="btn btn--main no">Keep it</button></div>`);
    on(sure, '.no', () => ownCard(t));
    on(sure, '.yes', () => { save.tracks = save.tracks.filter((x) => x !== t); keepSave(); menu('mine'); });
  });
}
function ownRace() {
  const { i } = LEVELS[level];
  return { rivals: Object.keys(PILOTS).sort(() => Math.random() - 0.5).slice(0, 5), i, cup: Math.floor(i / 4), champion: null };
}

/** The board: e for a champion's track (with their wishes), id to change one of the pupil's own. */
function drawTrack({ e = null, def = null, id = null }) {
  shut(); now = null; tourEnd = null;
  $('menu').hidden = true;
  $('hud').hidden = true;
  A.engineOff();
  A.playSong('forge');
  sendHub({ type: 'phase', playing: false });
  const can = openPieces(save), worlds = openWorlds(save);
  let world = e ? CUPS[e.cup].world : def?.world ?? worlds.at(-1);
  const f = $('forge');
  f.hidden = false;
  f.replaceChildren(el(`<div class="desk">
    <div class="top"><button type="button" class="round leave" aria-label="Back">←</button><h2>${e ? `A track for ${PILOTS[e.champion].name}` : 'Draw your track'}</h2><span class="gap"></span>
      <button type="button" class="btn undo">↩️ Undo</button><button type="button" class="btn clear">🧽 Start again</button></div>
    <div class="paper"><canvas id="board" aria-label="Drawing board"></canvas><p id="tip" role="status"></p></div>
    <div class="tools">
      ${e ? `<ul class="wishes"></ul>` : ''}
      <button type="button" class="btn idea">💡 Give me an idea</button>
      <div class="pieces">${PIECES.map((k) => { const open = can.includes(k); return `<button type="button" class="piece ${open ? '' : 'locked'}" data-k="${k}" ${open ? '' : 'disabled'}><i>${open ? PIECE_INFO[k].emoji : '🔒'}</i><span>${open ? PIECE_INFO[k].name : `Race ${PIECE_INFO[k].after + 1}`}</span></button>`; }).join('')}</div>
      ${e ? '' : `<div class="worlds">${Object.entries(WORLD_INFO).map(([k, w]) => { const open = worlds.includes(k); return `<button type="button" class="world ${k === world ? 'on' : ''}" data-w="${k}" ${open ? '' : 'disabled'} aria-label="${w.name}${open ? '' : ', locked'}" title="${w.name}">${open ? w.emoji : '🔒'}</button>`; }).join('')}</div>`}
      <button type="button" class="btn btn--main done">🔨 Forge it!</button>
    </div></div>`));
  const tip = (t, bad) => { $('tip').textContent = t; $('tip').className = bad ? 'bad' : board?.items.length ? 'fades' : ''; if (!bad) { $('tip').style.animation = 'none'; void $('tip').offsetWidth; $('tip').style.animation = ''; } };
  const say = (T) => {
    const bad = board.items.some((o) => !o.ok);
    if (!T) tip(touch ? 'Draw one big loop with your finger' : 'Hold the mouse button and draw one big loop');
    else if (bad) tip('The grey piece needs more room: slide it along', true);
    else if (!board.items.length) tip('Great track! Tap a piece to add it');
    else tip('Slide a piece to move it. Tap it to take it off');
  };
  const board = new Board($('board'), def, world, {
    change: (T) => queueMicrotask(() => {
      if (forge?.board !== board) return;
      say(T);
      const w = e && T ? wishes(e.brief, T) : [], ok = !!T && w.every((x) => x.ok);
      if (e) f.querySelector('.wishes').innerHTML = `<li class="who">${PILOTS[e.champion].name} wants:</li>${(T ? w : wishes(e.brief, { items: [], cross: [] })).map((x) => `<li class="${x.ok ? 'ok' : ''}"><b>${x.ok ? '✅' : '⬜'}</b>${x.text}</li>`).join('')}`;
      f.querySelector('.done').disabled = !ok;
      f.querySelectorAll('.piece:not(.locked)').forEach((b) => { b.disabled = !T || board.items.length >= MAX_ITEMS; });
    }),
    dry: () => tip('Your pen has run out. Let go to join it up!', true), drawn: () => A.sfx('forge'), short: () => { A.initAudio(); tip('That was a bit small. Draw one big loop!', true); }, removed: () => A.sfx('ui'), nudge: () => tip('Tap Start again to draw a new line'),
  });
  forge = { board, e, id };
  on(f, '.leave', () => { if (e) { cup = e.cup; menu('cups'); } else menu('mine'); });
  on(f, '.undo', () => board.undo());
  on(f, '.clear', () => board.clear());
  on(f, '.idea', () => { board.use(ideaFor(e?.brief ?? null, can, world)); A.sfx('forge'); });
  on(f, '.piece', (b) => { if (board.add(b.dataset.k)) A.sfx('place'); });
  on(f, '[data-w]', (b) => { world = b.dataset.w; board.setWorld(world); f.querySelectorAll('.world').forEach((x) => x.classList.toggle('on', x === b)); });
  on(f, '.done', () => forged(board, e, id));
  if (!def) call('draw');
}
addEventListener('resize', () => forge?.board.size());

/** Forge it: keep the track, then fly over it. */
function forged(board, e, id) {
  const def = { pts: board.pts, items: board.items.filter((o) => o.ok).map((o) => ({ k: o.k, t: o.t })), world: board.world }, T = build(def);
  let own = null;
  if (e) save.drawn[e.i] = { pts: def.pts, items: def.items };
  else {
    own = save.tracks.find((t) => t.id === id);
    if (own) Object.assign(own, def, { best: 0 }); // Another track now, so another best lap.
    else { own = { id: Math.max(0, ...save.tracks.map((t) => t.id)) + 1, name: madeName(), ...def, best: 0 }; save.tracks.push(own); }
  }
  save.made++;
  keepSave();
  forge = null; behind = '';
  $('forge').hidden = true;
  $('forge').replaceChildren();
  stage.clear();
  stage.tourT = 9;
  stage.setRace(new Race({ track: T, laps: 1, attract: true, roster: [] }), 'tour', def.world);
  A.sfx('forge'); call('forged');
  const next = () => { tourEnd = null; if (e) start('cup', e, def); else ownCard(own, true); };
  tourEnd = { t: 7.5, next };
  const box = el(`<button type="button" class="btn btn--main skipTour">${e ? 'Race!' : 'OK'}</button>`);
  $('card').hidden = true;
  $('menu').hidden = false; $('menu').className = 'tour';
  $('menu').replaceChildren(el(`<h2 class="big">${e ? `A track for ${PILOTS[e.champion].name}` : own.name}</h2>`), box);
  box.addEventListener('click', () => { A.sfx('ui'); next(); });
}

// ---------------------------------------------------------------- time trial, upgrades, craft

function trial(mid) {
  const open = openTracks(save), best = save.trial[trialTrack];
  const pane = el(`<div class="pane"><h2>Time trial</h2><p class="more">Three laps alone, everyone in the same craft. How fast is your best lap?</p>
    <div class="tracks five">${TRACKS.map((t, k) => `<button type="button" class="track ${k === trialTrack ? 'on' : ''} ${open.includes(k) ? '' : 'locked'}" data-track="${k}" ${open.includes(k) ? '' : 'disabled'} ${back(t.world)}><span>${open.includes(k) ? t.name : '🔒'}</span></button>`).join('')}</div>
    <p>Best lap: <span class="big">${best ? secs(best) : 'none yet'}</span></p><button type="button" class="btn btn--main go">Go!</button></div>`);
  mid.append(pane);
  on(pane, '[data-track]', (b) => { trialTrack = Number(b.dataset.track); drawMenu(); });
  on(pane, '.go', () => start('trial', { track: trialTrack, rivals: [], i: 0, cup: 0, champion: null }));
}

function ups(mid) {
  const side = el('<div class="side"><h2>Upgrades</h2><p class="more">Every craft you own gets them. Sparks come from racing.</p><p class="askline">Each upgrade: one maths question</p></div>'), list = el('<div class="ups"></div>');
  for (const u of UPGRADES) {
    const lvl = save.up[u.k], full = lvl >= MAX_LEVEL, price = u.cost[lvl];
    list.append(el(`<div class="up"><b>${u.emoji} ${u.name}</b><span class="pips" aria-label="Level ${lvl} of ${MAX_LEVEL}">${Array.from({ length: MAX_LEVEL }, (_, k) => `<s class="${k < lvl ? 'on' : ''}"></s>`).join('')}</span>
      <i>${full ? 'As good as it gets' : u.fx}</i><button type="button" class="btn buy" data-up="${u.k}" ${full || save.sparks < price ? 'disabled' : ''}>${full ? 'Full' : `✨ ${num(price)}`}</button></div>`));
  }
  side.append(list);
  mid.append(side);
  // Each upgrade: one maths question first. Right buys it; wrong or "Not now" spends nothing.
  on(side, '[data-up]', async (b) => {
    const u = b.dataset.up;
    if (buying || !buy({ ...save, up: { ...save.up } }, u)) return; // already asking, full or not enough
    buying = true;
    const right = await moment('upgrade');
    buying = false;
    if (!right) return;
    if (buy(save, u)) keepSave();
    if (!now) drawMenu();
  });
}

const bars = (c) => { const s = statsFor(c.id, save.up); return [['Speed', (s.top - 80) / 32], ['Turning', (s.grip - 30) / 28], ['Shields', s.shield / 260], ['Boost', s.boost / 3.2]].map(([n, v]) => `<span class="st2">${n}<s><em style="width:${Math.round(Math.max(0.08, Math.min(1, v)) * 100)}%"></em></s></span>`).join(''); };
function craft(mid) {
  const stars = allStars(save), tag = (x, kind, use) => (save[kind].includes(x.id) ? (save[use] === x.id ? 'Yours now' : 'Tap to use') : stars >= x.stars ? '🎁 Win it!' : `⭐ ${x.stars}`);
  const state = (x, kind, use) => (save[kind].includes(x.id) ? `mine ${save[use] === x.id ? 'on' : ''}` : stars >= x.stars ? 'ready' : 'locked');
  const side = el(`<div class="side"><h2>Craft</h2><div class="carlist">${CRAFT.map((c) => `<button type="button" class="carbtn ${state(c, 'crafts', 'craft')}" data-crafts="${c.id}"><b>${c.name}</b><i>${c.desc}</i>${save.crafts.includes(c.id) ? bars(c) : ''}<span class="tag">${tag(c, 'crafts', 'craft')}</span></button>`).join('')}</div>
    <h2>Paint</h2><div class="paints">${PAINTS.map((p) => `<button type="button" class="paint ${p.finish ?? ''} ${state(p, 'paints', 'paint')}" data-paints="${p.id}" style="--c:${css(p.color)}"><s></s><b>${p.name}</b><span class="tag">${save.paints.includes(p.id) ? (save.paint === p.id ? '✓' : '') : stars >= p.stars ? '🎁' : `⭐ ${p.stars}`}</span></button>`).join('')}</div></div>`);
  mid.append(side);
  for (const kind of ['crafts', 'paints']) on(side, `[data-${kind}]`, async (b) => {
    const id = b.dataset[kind], { all, use } = LISTS[kind], x = all.find((y) => y.id === id), ready = prizeReady(x, kind);
    if (!save[kind].includes(id) && !ready) return;
    if (ready) { b.disabled = true; if (!(await moment('unlock'))) { b.disabled = false; return; } save[kind].push(id); }
    save[use] = id;
    keepSave();
    if (screen !== 'craft' || now) return;
    const at = document.querySelector('.side')?.scrollTop ?? 0;
    backdrop(true);
    if (ready) { fireworks = 2; A.sfx('go'); }
    drawMenu();
    document.querySelector('.side').scrollTop = at;
  });
}

// ---------------------------------------------------------------- a race

/** kind: 'cup', 'own' or 'trial'. own: the pupil's own drawing, when it's on one. */
function start(kind, e, own = null) {
  behind = ''; tourEnd = null; forge = null;
  stage.clear();
  $('card').hidden = true;
  $('card').replaceChildren();
  $('menu').hidden = true; $('forge').hidden = true;
  $('hud').hidden = false;
  const def = own ?? TRACKS[e.track], T = build(def), isTrial = kind === 'trial', losses = kind === 'cup' && !passed(save, e.i) ? save.losses[e.i] ?? 0 : 0;
  const roster = isTrial ? [{ ...mine(), ...TRIAL }] : gridOf(e.rivals.map((k, n) => rivalFor(k, e.i, losses, n, kind === 'cup' ? save.heat : 0, k === e.champion)), mine());
  const race = new Race({ track: T, laps: isTrial ? 3 : lapsFor(T.len), trial: isTrial, roster, hurt: hurtFor(e.i, losses), tough: toughFor(e.i, losses), on: (t, d) => { if (now?.race === race) hear(t, d); } });
  const best = isTrial ? (own ? own.best : save.trial[e.track]) ?? 0 : 0;
  now = { race, kind, e, own, power: isTrial ? 'used' : 'ready', fixed: isTrial, frames: [], best, before: best, lesson: kind === 'cup' && e.i < 2 && !passed(save, e.i) };
  easeIn = 1; fireworks = 0;
  stage.setRace(race, 'race', def.world);
  A.playSong('race');
  A.engineOn();
  sendHub({ type: 'phase', playing: true });
  mapPrep();
  hudKey = '';
  $('banner').className = ''; $('count').className = ''; $('hint').textContent = '';
  $('title').innerHTML = `<small>${kind === 'cup' ? `Race ${e.i + 1}` : isTrial ? 'Time trial' : 'My track'}</small><b>${own?.name ?? (kind === 'cup' ? (e.champion ? `You against ${PILOTS[e.champion].name}` : raceTitle(e)) : TRACKS[e.track].name)}</b>`;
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
  ? [['Slide your thumb to steer', 'Your craft flies by itself'], ['Fly over ⏩ to go faster', 'Collect the gold sparks too'], ['Tap 🔥 on a straight', 'You have 3 boosts'], ['Hold Drift and steer in a tight bend', 'It fills up your boosts']]
  : [['Steer with ← and →', 'Your craft flies by itself'], ['Fly over ⏩ to go faster', 'Collect the gold sparks too'], ['Press Space on a straight', 'You have 3 boosts'], ['Hold Shift and steer in a tight bend', 'It fills up your boosts']];

const close = (c) => { const p = now.race.player; return !c || c === p || Math.abs(c.dist - p.dist) < 60; };
function hear(type, d) {
  const { race, kind } = now, me = d.c?.isPlayer;
  if (type === 'count') { $('title').className = ''; A.sfx('beep'); pop(String(d.n)); }
  else if (type === 'go') { A.sfx('go'); pop('GO!'); call('go'); }
  else if (type === 'hurt') { const h = $('hurt'); h.className = ''; void h.offsetWidth; h.className = 'on'; }
  else if (type === 'spark') { A.sfx('spark'); if (me) stage.burst(d.c, 5, 0xffe88a, 0xffa010, 5); }
  else if (['boost', 'pad', 'ring', 'jump'].includes(type)) { if (me) A.sfx(type); }
  else if (type === 'land') { if (me && d.air > 0.3) { A.sfx('land'); race.shake += 0.15; stage.burst(d.c, 14, 0xffffff, 0x8ac8ff, 6); } }
  else if (type === 'wall') { if (me) { A.sfx('wall'); race.shake += 0.2; } if (close(d.c)) stage.burst(d.c, 12, 0xffe0a0, 0xff6a10, 9); }
  else if (type === 'bump') { if (d.p.isPlayer || d.q.isPlayer) { A.sfx('bump'); stage.burst(d.p, 8, 0xffffff, 0x5ac8ff, 8); } }
  else if (type === 'loop') { if (me) { save.loops++; keepSave(); } }
  else if (type === 'trick') { if (d.m) stage.trap(d.m); if (d.pulse && close(d.c)) { stage.fx.ring(d.c.m.root.position, 20, 0xff5ad8); A.sfx('trap'); } }
  else if (type === 'untrap') stage.untrap(d.m);
  else if (type === 'trap') { if (me) { A.sfx('trap'); banner({ bubble: 'Sticky bubble!', ice: 'Slippery ice!', pulse: 'Wobble wave!' }[d.kind], '', 'bad'); } }
  else if (type === 'lead') { banner('In the lead!', '', 'good'); call('lead'); }
  else if (type === 'lap') lapDone(d);
  else if (type === 'out') knockedOut(d);
  else if (type === 'finish') {
    if (!me) return;
    A.engineOff();
    drawPower();
    $('hint').textContent = '';
    if (kind === 'trial') { lapDone({ time: d.time, last: true }); banner('Finished!'); return; }
    banner(d.place === 1 ? 'YOU WIN!' : `${ord(d.place)} place`, clock(d.c.time), d.place === 1 ? 'good' : '');
    if (d.place === 1) fireworks = 3;
    call(PLACE_CALLS[d.place - 1] ?? 'later');
  } else if (type === 'late') { A.engineOff(); banner('Time is up!'); } else if (type === 'over') setTimeout(() => { if (now?.race === race) result(d); }, 0);
}
function pop(text) { const c = $('count'); c.className = ''; c.textContent = text; void c.offsetWidth; c.className = text === 'GO!' ? 'on go' : 'on'; }

function lapDone({ time, lap, last }) {
  const { race, kind, e, own } = now;
  A.sfx('lap');
  if (kind !== 'trial') {
    if (last) { banner('Final lap!', '+1 boost', 'bad'); call('final'); } else banner(`Lap ${lap + 1} of ${race.laps}`, '+1 boost');
    return;
  }
  const ms = Math.round(time * 1000), better = !now.best || ms < now.best;
  if (better) { now.best = ms; now.ghost = now.frames; if (own) own.best = ms; else save.trial[e.track] = ms; keepSave(); }
  if (race.phase === 'race') {
    if (better) stage.setGhost(now.ghost);
    banner(better ? 'New best lap!' : secs(ms), better ? secs(ms) : `Best: ${secs(now.best)}`, better ? 'good' : '');
  }
  if (better) call('best');
  now.frames = [];
}

function knockedOut({ c, fell }) {
  const { race } = now;
  if (close(c)) { stage.burst(c, 40, 0xffe8a8, 0xff6a2a, 16); A.sfx('out'); }
  if (!c.isPlayer) return;
  race.shake += 0.5;
  banner(fell ? 'Whoops!' : 'Shields gone!', 'Back in a moment…', 'bad');
  if (fell) call('fell');
  else if (!now.fixed && race.phase === 'race') { now.fixed = true; c.outT = 60; const at = now; setTimeout(() => rescueCard(at), 750); }
}

/** `at`: the race it happened in (the pupil may have left it, or started again, before the card is up). */
function rescueCard(at) {
  if (now !== at) return;
  const { race } = now, me = race.player;
  if (race.phase !== 'race') { me.outT = 0; return; }
  if (!$('card').hidden || hubPause) { setTimeout(() => rescueCard(at), 400); return; }
  const box = card('<h2>Shields gone!</h2><p class="say">Get back in the race with full shields and 3 boosts?</p><button type="button" class="gold yes">🛡️ Shields back!<small>1 maths question</small></button><button type="button" class="btn btn--small no">No thanks</button>');
  const done = (right) => {
    if (now !== at) return;
    shut();
    if (right) { race.rescue(); banner('Shields back!', '', 'good'); call('fixed'); } else me.outT = 0.2;
  };
  on(box, '.no', () => done(false));
  on(box, '.yes', async (b) => { b.disabled = true; done(await moment('rescue')); });
}

function drawPower() {
  const b = $('powerBtn'), { race, power } = now, p = race.player, going = p.hyperT > 0;
  b.hidden = !(going || (power === 'ready' && race.phase === 'race' && race.rt > 6 && !p.out));
  const text = going ? 'HYPER BOOST!' : `⚡ Hyper boost!<small>1 maths question${touch ? '' : ' · press Q'}</small>`;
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
  if (right && !now.race.player.out && now.race.phase === 'race') { now.race.hyper(); banner('HYPER BOOST!', 'Super fast, and nothing can stop you', 'good'); A.sfx('boost'); call('hyper'); }
  drawPower();
}

// ---------------------------------------------------------------- after a race

function result({ order, place }) {
  const { race, kind, e, own } = now, me = race.player;
  sendHub({ type: 'finish' });
  $('powerBtn').hidden = true;
  A.playSong('forge');
  if (kind === 'trial') { trialCard(); return; }
  const champ = e.champion ? order.findIndex((c) => c.key === e.champion) + 1 : 0, again = kind === 'cup' && passed(save, e.i);
  const out = kind === 'cup' ? finishRace(save, e.i, place, champ, today) : { pass: place <= 3 };
  now.sparks = prizeFor(place, e.cup, kind === 'own' ? 'own' : again ? 'again' : 'first') + me.sparks * SPARK;
  Object.assign(now, { out, place, order });
  save.sparks += now.sparks; save.earned += now.sparks;
  if (place === 1) save.won++;
  // A track that beat a champion is worth keeping.
  if (kind === 'cup' && e.champion && out.first && save.tracks.length < MAX_TRACKS) save.tracks.push({ id: Math.max(0, ...save.tracks.map((t) => t.id)) + 1, name: madeName(), pts: own.pts, items: own.items, world: own.world, best: 0 });
  keepSave();
  if (kind === 'cup' && out.first && e.i === RACES.length - 1) { call('champion'); fireworks = 6; }
  resultCard();
}

function resultCard() {
  const { race, kind, e, own, out, place, order, sparks } = now, me = race.player, st = kind === 'cup' ? starsOn(save, e.i) : null;
  const offer = out.pass && !now.asked && (kind === 'cup' || place === 1), gold = offer && st && !st[2];
  const next = nextRace(save), nextState = next ? raceState(save, next.i, today, allowed) : null, onward = kind === 'cup' && out.pass && !offer;
  const beat = e.champion && out.pass;
  const box = card(`<h2 class="${beat || place === 1 ? 'won' : ''}">${beat ? `🏆 ${CUPS[e.cup].name} won!` : place === 1 ? 'You won!' : `${ord(place)} place`}</h2>
    <ol class="order">${order.map((c, k) => `<li class="${c.isPlayer ? 'me' : ''}"><b>${ord(k + 1)}</b>${face(c.key)}<span>${c.isPlayer ? 'You' : c.name}</span><em>${c.finished ? clock(c.time) : ''}</em></li>`).join('')}</ol>
    <p class="cashline"><b>${now.doubled ? '2 × ' : ''}✨ ${num(now.doubled ? sparks / 2 : sparks)}</b> sparks · best lap ${me.best ? `${me.best.toFixed(1)} s` : 'none'}</p>
    ${st && out.pass ? starList(e, st) : ''}
    ${!out.pass && kind === 'cup' ? `<p class="say">${e.champion ? `Beat ${PILOTS[e.champion].name} to win the cup.` : 'Finish in the top 3 to open the next race.'} ${save.losses[e.i] >= 2 ? 'Your rivals will go a little easier next time.' : canUpgrade() ? 'Spend your sparks on upgrades first!' : 'You can do it!'}</p>` : ''}
    ${offer ? `<button type="button" class="gold star">${gold ? '⭐ Gold star and double sparks!' : '✨ Double your sparks!'}<small>1 maths question</small></button><button type="button" class="btn btn--small skip">Skip</button>` : ''}
    ${onward && anyPrize() ? '<button type="button" class="gold prize">🎁 New prize ready!<small>See it in Craft</small></button>' : ''}
    ${onward && nextState === 'tomorrow' ? '<p class="note">Your next race opens tomorrow. Draw your own tracks, or go for more stars!</p>' : ''}
    ${onward && !next && e.i === RACES.length - 1 ? '<p class="note">You are the champion of the Star Forge!</p>' : ''}
    ${offer ? '' : `<div class="row"><button type="button" class="btn menu">Menu</button>${canUpgrade() ? '<button type="button" class="btn fix">🔧 Upgrades</button>' : ''}<button type="button" class="btn ${onward && nextState === 'open' ? '' : 'btn--main'} again">${out.pass ? 'Race again' : 'Try again!'}</button>${onward && nextState === 'open' ? '<button type="button" class="btn btn--main next">Next race!</button>' : ''}</div>`}`, 'wide');
  on(box, '.menu', () => { if (kind === 'cup' && out.pass && next && nextState !== 'locked') cup = next.cup; menu(kind === 'own' ? 'mine' : 'cups'); });
  on(box, '.fix', () => menu('ups'));
  on(box, '.prize', () => menu('craft'));
  on(box, '.again', () => start(kind, kind === 'own' ? ownRace() : e, own));
  on(box, '.next', () => { cup = next.cup; menu('cups'); raceCard(next); });
  on(box, '.skip', () => { now.asked = true; resultCard(); });
  on(box, '.star', async (b) => {
    b.disabled = true;
    const at = now, right = await moment('star');
    at.asked = true;
    if (right) {
      if (st) { const s = [...starsOn(save, e.i)]; s[2] = 1; save.stars[e.i] = s; }
      save.sparks += at.sparks; save.earned += at.sparks; at.sparks *= 2; at.doubled = true;
      keepSave(); fireworks = 2;
    }
    if (now === at) resultCard();
  });
}

function trialCard() {
  const { best, before, e, own } = now, fresh = !before || best < before;
  const box = card(`<h2 class="${fresh ? 'won' : ''}">${fresh ? 'New best lap!' : 'Good flying!'}</h2><p class="big">${secs(fresh ? best : Math.round(now.race.player.best * 1000))}</p>
    <p class="say">${fresh ? (before ? `${((before - best) / 1000).toFixed(2)} seconds faster than before!` : 'Now see if you can beat it.') : `Your best is ${secs(best)}.`}</p>
    <div class="row"><button type="button" class="btn menu">Menu</button><button type="button" class="btn btn--main again">Again!</button></div>`);
  if (fresh) fireworks = 2;
  on(box, '.menu', () => menu(own ? 'mine' : 'trial'));
  on(box, '.again', () => start('trial', e, own));
}

function pauseCard() {
  if (!now || !$('card').hidden || !['intro', 'count', 'race'].includes(now.race.phase) || now.power === 'asking') return;
  const { kind, e, own } = now;
  const box = card(`<h2>Paused</h2><button type="button" class="btn btn--main go">Keep racing</button>
    <div class="row"><button type="button" class="btn again">Start again</button><button type="button" class="btn quit">Leave the race</button></div>`);
  on(box, '.go', shut);
  on(box, '.again', () => start(kind, e, own));
  on(box, '.quit', () => menu(own && kind !== 'cup' ? 'mine' : kind === 'trial' ? 'trial' : 'cups'));
}

// ---------------------------------------------------------------- the numbers round a race

let hudKey = '', MAP = null;
function drawHud() {
  const { race, kind } = now, p = race.player, place = race.order.indexOf(p) + 1, lap = Math.max(1, Math.min(race.laps, p.lap + 1));
  const t = race.phase === 'race' ? (kind === 'trial' ? race.rt - p.lapAt : race.rt) : p.finished ? p.time : 0, kmh = Math.round(p.v * 0.8) * 10;
  const key = [place, lap, Math.round(p.shield), Math.floor(p.energy * 20), Math.floor(t * 10), kmh, p.sparks, p.charging > 0].join('|');
  if (key !== hudKey) {
    hudKey = key;
    $('pos').innerHTML = kind === 'trial' ? `${t.toFixed(1)}<small> s</small>` : `${place}<sup>${ord(place).slice(String(place).length)}</sup><small>/${race.cars.length}</small>`;
    $('lap').textContent = kind === 'trial' ? `Lap ${lap} of ${race.laps}${now.best ? ` · Best ${secs(now.best)}` : ''}` : `Lap ${lap} of ${race.laps} · ${clock(t)}`;
    const f = Math.max(0, p.shield / p.maxShield);
    $('shield').firstElementChild.style.width = `${f * 100}%`;
    $('shield').classList.toggle('low', f < 0.35);
    $('cells').innerHTML = Array.from({ length: CELLS }, (_, k) => { const v = Math.max(0, Math.min(1, p.energy - k)); return `<s class="${v >= 1 ? 'full' : ''}"><em style="width:${Math.round(v * 100)}%"></em></s>`; }).join('');
    $('speed').innerHTML = `${kmh}<small> km/h</small>`;
    $('got').textContent = p.sparks ? `✨ ${p.sparks}` : '';
    document.querySelector('.tb[data-b=boost]').classList.toggle('none', p.energy < 1);
  }
  const lesson = now.lesson && race.phase === 'race' ? LESSONS[Math.floor((race.rt - 1) / 5)] : null, hint = lesson ? `<b>${lesson[0]}</b>${lesson[1]}` : '';
  if ($('hint').innerHTML !== hint) $('hint').innerHTML = hint;
  drawPower();
  drawMap();
}
function mapPrep() {
  const { T } = now.race;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const p of T.plan) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  const sc = Math.min(172 / (x1 - x0), 112 / (y1 - y0)), f = (p) => [100 + (p.x - (x0 + x1) / 2) * sc, 70 + (p.y - (y0 + y1) / 2) * sc];
  MAP = { f, pts: T.plan.filter((_, i) => i % 3 === 0).map(f) };
}
function drawMap() {
  const g = $('map').getContext('2d'), { race } = now, { T } = race;
  g.clearRect(0, 0, 200, 140);
  g.lineJoin = 'round'; g.beginPath(); MAP.pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.strokeStyle = 'rgba(0,10,40,.75)'; g.lineWidth = 11; g.stroke(); g.strokeStyle = 'rgba(225,240,255,.95)'; g.lineWidth = 5; g.stroke();
  const s = MAP.pts[0];
  g.fillStyle = '#3aff94'; g.fillRect(s[0] - 5, s[1] - 5, 10, 10);
  for (const c of [...race.cars.filter((x) => !x.isPlayer), race.player]) {
    const [x, y] = MAP.f(T.planAt(T.index(c.s)));
    g.beginPath(); g.arc(x, y, c.isPlayer ? 10 : 6.5, 0, 7); g.fillStyle = css(c.color); g.fill(); g.lineWidth = c.isPlayer ? 4 : 1.5; g.strokeStyle = c.isPlayer ? '#fff' : '#000'; g.stroke();
  }
}

// ---------------------------------------------------------------- keys, thumbs and the hub

const keys = {}, thumb = { id: -1, x0: 0, x: 0 }, held = { boost: false, drift: false };
function letGo() { for (const k of Object.keys(keys)) keys[k] = false; for (const k of Object.keys(held)) held[k] = false; thumb.id = -1; $('sbase').removeAttribute('style'); $('sknob').removeAttribute('style'); document.querySelectorAll('.tb').forEach((b) => b.classList.remove('down')); }
const drive = (c) => fly(c, now.race, {
  left: keys.ArrowLeft || keys.KeyA ? 1 : 0, right: keys.ArrowRight || keys.KeyD ? 1 : 0, stick: thumb.id < 0 ? null : thumb.x,
  boost: keys.Space || keys.ArrowUp || keys.KeyW || held.boost, drift: keys.ShiftLeft || keys.ShiftRight || keys.ArrowDown || keys.KeyS || held.drift,
});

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

const REACH = 56;
const zone = $('stick');
zone.addEventListener('pointerdown', (ev) => {
  if (thumb.id >= 0 || ev.pointerType === 'mouse') return;
  Object.assign(thumb, { id: ev.pointerId, x0: ev.clientX, x: 0 });
  Object.assign($('sbase').style, { left: `${ev.clientX}px`, top: `${ev.clientY}px`, bottom: 'auto' });
  zone.setPointerCapture(ev.pointerId);
  ev.preventDefault();
});
zone.addEventListener('pointermove', (ev) => {
  if (ev.pointerId !== thumb.id) return;
  const dx = Math.max(-REACH, Math.min(REACH, ev.clientX - thumb.x0));
  thumb.x = dx / REACH;
  $('sknob').style.transform = `translateX(${dx}px)`;
});
for (const type of ['pointerup', 'pointercancel']) zone.addEventListener(type, (ev) => { if (ev.pointerId === thumb.id) { thumb.id = -1; $('sbase').removeAttribute('style'); $('sknob').removeAttribute('style'); } });
for (const b of document.querySelectorAll('.tb')) {
  b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); b.classList.add('down'); held[b.dataset.b] = true; b.setPointerCapture(ev.pointerId); });
  for (const type of ['pointerup', 'pointercancel']) b.addEventListener(type, () => { b.classList.remove('down'); held[b.dataset.b] = false; });
}

function setSound(v) { soundOn = v; A.setMuted(!v); if (!$('menu').hidden && !tourEnd) drawMenu(); }
/** A tap while the other thumb is steering or boosting never becomes a click (browsers only make one from a single finger), so a touch counts as it lifts. */
function press(b, fn) {
  b.addEventListener('pointerup', (ev) => { if (ev.pointerType !== 'mouse' && document.elementFromPoint(ev.clientX, ev.clientY)?.closest('button') === b) fn(); });
  b.addEventListener('click', fn); // The mouse and the keyboard; after a touch it finds the question or card already up.
}
press($('pauseBtn'), pauseCard);
press($('powerBtn'), () => void wantPower());
onHub({
  pause: (v) => { if (hubPause && !v) easeIn = 0; hubPause = v; settle(); },
  sound: (v) => setSound(v),
  today: (d, n) => { today = d; allowed = n; if (!$('menu').hidden && !tourEnd) drawMenu(); },
});

// ---------------------------------------------------------------- the clock

let last = 0, odd = false;
function tick(dt) {
  const { race } = stage;
  // Small even steps, so a slow computer flies the same race.
  const n = Math.max(1, Math.ceil(dt / TICK - 0.01));
  for (let k = 0; k < n && race.phase !== 'show'; k++) race.step(dt / n, now ? drive : null);
  if (now?.kind === 'trial' && race.phase === 'race') {
    const p = race.player, lapT = race.rt - p.lapAt;
    if (p.lap >= 0) { while (now.frames.length <= lapT * 20) now.frames.push({ s: p.s, x: p.x, y: p.y }); stage.poseGhost(lapT); }
  }
  if (fireworks > 0 && race.player) { fireworks -= dt; if (Math.random() < dt * 3) { stage.firework(); A.sfx('pop'); } }
  stage.step(dt);
  if (tourEnd && (tourEnd.t -= dt) <= 0) tourEnd.next();
}
/** Moves everything on by `ms` and draws (the tests call this themselves). */
function frame(ms, draw = true) {
  if (!stage.race || waiting() || forge) return;
  let k = 1;
  if (easeIn < 1) { easeIn = Math.min(1, easeIn + ms / 1300); k = 0.15 + 0.85 * easeIn; }
  tick((Math.min(100, ms) / 1000) * k);
  if (now && now.race.phase === 'race' && !now.race.player.out) { const p = now.race.player; A.engineSet(p.v, p.boostT > 0 || p.hyperT > 0 || p.padT > 0); }
  if (now && !$('hud').hidden) drawHud();
  if (draw && stage.race) stage.draw();
}
function loop(t) {
  if (!debug?.stopped) requestAnimationFrame(loop);
  const ms = t - last;
  odd = !odd;
  if (!now && !tourEnd && odd) return; // The menu's race draws every second frame: easier on a Chromebook.
  last = t;
  if (now) stage.tune(ms);
  frame(ms);
}

const debug = window.__hfDebug || new URLSearchParams(location.search).has('debug') ? { stopped: false, stage, save, start, menu, go, frame, drawTrack, raceCard, RACES, TRACKS, get now() { return now; }, get forge() { return forge; } } : null;
if (debug) window.__hf = debug;
menu('cups');
sendHub({ type: 'ready' });
requestAnimationFrame(loop);
