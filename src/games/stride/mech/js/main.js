/**
 * Iron Stride's screens (the hub's): the missions, Robot Rush, the workshop, the paints, lasers and hats and the Robot File, then the numbers in
 * the mech and the cards after it. The maths moments (one before each upgrade too) are asked of the hub from here (js/hub.js askHub): Overdrive, the emergency repair,
 * the gold star with double cogs, and each new paint, laser or hat.
 */
import * as A from './audio.js';
import { askHub, onHub, sendHub } from './hub.js';
import { HALF, PLACES, clamp, far, turnTo } from './land.js';
import { CALLS } from './lines.js';
import { KINDS, MISSIONS, ROBOTS, TRICKS } from './missions.js';
import { allStars, buy, finishMission, keepSave, missionState, nextMission, passed, placeOpen, save, starsOn } from './save.js';
import { LOOKS, MAX_LEVEL, PAINTS, UPGRADES, bonusFor, statsFor } from './shop.js';
import { Battle, STEP, middle } from './sim.js';
import { Stage } from './stage.js';

const $ = (id) => document.getElementById(id);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const art = import.meta.glob('../art/**/*.webp', { eager: true, query: '?url', import: 'default' });
const css = (n) => `#${n.toString(16).padStart(6, '0')}`;
const face = (key, hidden) => `<span class="face ${key} ${hidden ? 'hidden' : ''}">${art[`../art/faces/${key}.webp`] ? `<img src="${art[`../art/faces/${key}.webp`]}" alt="">` : ROBOTS[key]?.emoji ?? '👴'}</span>`;
const back = (n) => (art[`../art/places/${PLACES[n].id}.webp`] ? `style="background-image:linear-gradient(rgba(10,24,40,0) 35%,rgba(10,24,40,.78)),url('${art[`../art/places/${PLACES[n].id}.webp`]}')"` : `data-place="${n}"`);
const num = (n) => Math.round(n).toLocaleString('en-NZ');
const coin = (n) => `⚙️ ${num(n)}`;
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
/** The robot looked at in the Robot File. */
let shown = null;
/** The battle on now: { b, kind: 'mission' | 'rush', m, power: 'ready' | 'asking' | 'used', … }. Null in a menu. */
let now = null;
/** 0 to 1: the battle eases back in after a question. */
let easeIn = 1;
let party = 0;

// ---------------------------------------------------------------- waiting

const waiting = () => hubPause || document.hidden || (now && !$('card').hidden);
const settle = () => { A.sleep(hubPause || document.hidden || (now && now.b.phase === 'play' && !$('card').hidden)); if (waiting()) letGo(); };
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
/** The same call isn't said twice in a row for a while. */
let saidAt = {};
const callOnce = (key, gap = 20) => { const t = performance.now(); if (t - (saidAt[key] ?? -1e9) > gap * 1000) { saidAt[key] = t; call(key); } };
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
  A.playSong('menu');
  shut();
  go(next);
}
function go(next) {
  screen = next;
  backdrop();
  drawMenu();
}

const look = () => ({ paint: PAINTS.find((p) => p.id === save.paint).c, paintId: save.paint, laser: LOOKS.lasers.find((x) => x.id === save.laser).color, hat: save.hat });
/** Behind the menu: the pupil's mech out for a walk in this place, or close up in the workshop. */
let behind = '';
const showing = () => screen === 'workshop' || screen === 'looks' || screen === 'robots';
function backdrop(again) {
  const show = showing(), at = screen === 'rush' ? rushPlace : place, want = `${show}${at}`;
  if (again || behind !== want) {
    behind = want;
    const b = new Battle({ place: at, stats: statsFor(save.up), rush: true });
    b.waveT = Infinity;
    stage.setBattle(b, show ? 'show' : 'menu', 'day', look());
  }
  stage.showRobot(screen === 'robots' ? shown : null);
}

const LISTS = [['paints', 'paint'], ['lasers', 'laser'], ['hats', 'hat']];
const prizeReady = (x, kind) => !save[kind].includes(x.id) && allStars(save) >= x.stars;
const anyPrize = () => LISTS.some(([k]) => LOOKS[k].some((x) => prizeReady(x, k)));
const canUpgrade = () => UPGRADES.some((u) => save.up[u.k] < MAX_LEVEL && save.cogs >= u.cost[save.up[u.k]]);

function drawMenu() {
  const m = $('menu');
  m.hidden = false;
  m.className = showing() ? 'show' : '';
  m.replaceChildren(el(`<div class="bar">
      <h1>Iron Stride</h1><span class="pill" aria-label="${allStars(save)} of 60 stars">⭐ ${allStars(save)}/60</span><span class="pill cash">${coin(save.cogs)}</span><span class="gap"></span>
      <button type="button" class="round hub" aria-label="Back to the hub">⌂</button>
      <button type="button" class="round goals" aria-label="Goals and how to play">🏆</button>
      <button type="button" class="round snd ${soundOn ? '' : 'off'}" aria-label="Sound" aria-pressed="${soundOn}">${soundOn ? '🔊' : '🔇'}</button>
      <button type="button" class="round mus ${save.music ? '' : 'off'}" aria-label="Music" aria-pressed="${save.music}">🎵</button></div>`));
  const mid = el('<div class="mid"></div>');
  m.append(mid);
  ({ missions, rush, workshop, looks, robots })[screen](mid);
  m.append(el(`<div class="modes">${[['missions', '🗺️', 'Missions', ''], ['rush', '🌊', 'Robot Rush', ''], ['workshop', '🔧', 'Workshop', canUpgrade()], ['looks', '🎨', 'Paint Shop', anyPrize()], ['robots', '🤖', 'Robot File', '']]
    .map(([id, icon, name, dot]) => `<button type="button" class="btn ${id === screen ? 'on' : ''}" data-go="${id}"><i>${icon}</i><span>${name}</span>${dot ? '<em class="dot" aria-label="something new"></em>' : ''}</button>`).join('')}</div>`));
  on(m, '[data-go]', (b) => go(b.dataset.go));
  on(m, '.hub', () => sendHub({ type: 'home' }));
  on(m, '.goals', () => sendHub({ type: 'goals' }));
  on(m, '.snd', () => { setSound(!soundOn); sendHub({ type: 'sound', on: soundOn }); });
  on(m, '.mus', () => { save.music = !save.music; A.setMusic(save.music); keepSave(); drawMenu(); });
}

const placeTabs = (at, open) => `<div class="places">${PLACES.map((p, i) => `<button type="button" class="place ${i === at ? 'on' : ''} ${open(i) ? '' : 'locked'}" data-place-tab="${i}" aria-label="${p.name}${open(i) ? '' : ', locked'}"><i>${open(i) ? p.emoji : '🔒'}</i><em>${p.name}</em></button>`).join('')}</div>`;
const WHY = { locked: '🔒', tomorrow: 'Tomorrow' };
function missions(mid) {
  mid.append(el(placeTabs(place, (i) => placeOpen(save, i))));
  const next = nextMission(save);
  mid.append(el(`<div class="levels">${MISSIONS.filter((m) => m.place === place).map((m) => {
    const state = missionState(save, m.i, today, allowed), isNext = m === next && state === 'open', st = starsOn(save, m.i);
    return `<button type="button" class="level ${state} ${isNext ? 'next' : ''} ${m.boss ? 'boss' : ''}" data-mission="${m.i}" ${back(m.place)}>
      <b class="num">${m.i + 1}</b>${m.boss ? face(m.boss, state === 'locked') : `<i class="type">${m.icon}</i>`}<span class="name">${m.name}</span>
      ${passed(save, m.i) ? `<span class="st" aria-label="${st.reduce((a, b) => a + b, 0)} of 3 stars">${st.map((s) => `<span class="${s ? 'got' : ''}">⭐</span>`).join('')}</span>` : `<span class="why">${isNext ? 'Play next!' : WHY[state] ?? ''}</span>`}</button>`;
  }).join('')}</div>`));
  if (!next) mid.append(el('<p class="note">Every robot boss is beaten! Now collect every star.</p>'));
  else if (missionState(save, next.i, today, allowed) === 'tomorrow' && next.place === place) mid.append(el('<p class="note">Your next mission opens tomorrow. Go for more stars, or try a Robot Rush!</p>'));
  on(mid, '[data-place-tab]', (b) => { place = Number(b.dataset.placeTab); go('missions'); });
  on(mid, '[data-mission]', (b) => missionCard(MISSIONS[Number(b.dataset.mission)]));
}

const lossesOn = (m) => (passed(save, m.i) ? 0 : save.losses[m.i] ?? 0);
const cogsIn = (n) => [0, 1, 2, 3, 4].filter((i) => save.found[`${n}-${i}`]);
const starList = (st) => `<ul class="stars3">${['Finish the mission', 'Finish with half your armour left', 'Gold star: answer right afterwards'].map((x, k) => `<li><span class="${st[k] ? 'got' : ''}">⭐</span>${x}</li>`).join('')}</ul>`;

function missionCard(m) {
  const state = missionState(save, m.i, today, allowed);
  if (state === 'locked') { on(card('<h2>Locked</h2><p class="say">Finish the mission before it to open this one.</p><button type="button" class="btn btn--main ok">OK</button>'), '.ok', shut); return; }
  const r = m.boss && ROBOTS[m.boss];
  const box = card(`<div class="banner" ${back(m.place)}><h2>${m.name}</h2><span>${PLACES[m.place].emoji} Mission ${m.i + 1} · 🟡 Golden cogs ${cogsIn(m.place).length}/5</span></div>
    <div class="row talk">${face(r ? m.boss : 'cog')}<p class="say">${r ? `<b>${r.name}</b> <span class="trick">${r.tricks.length > 1 && m.boss === 'warlord' ? 'Knows every trick!' : TRICKS[r.tricks[0]]}</span><br>` : ''}“${m.say}” <button type="button" class="hear" aria-label="Hear it">🔈</button></p></div>
    <ol class="todo">${m.steps.map((s) => `<li>${s.text}</li>`).join('')}</ol>
    ${starList(starsOn(save, m.i))}
    ${state === 'tomorrow' ? '<p class="note">This mission opens tomorrow.</p>' : ''}
    <div class="row"><button type="button" class="btn back">Back</button>${state === 'open' ? '<button type="button" class="btn btn--main go">Stride out!</button>' : ''}</div>`);
  const say = () => sendHub({ type: 'say', text: m.say });
  say();
  on(box, '.back', shut);
  on(box, '.hear', say);
  on(box, '.go', () => start('mission', m));
}

function rush(mid) {
  const { score, wave } = save.rush;
  const pane = el(`<div class="pane"><h2>Robot Rush</h2><p class="more">Wave after wave of robots, and a boss every fifth wave. How long can you last?</p>
    <div class="grounds">${PLACES.map((p, i) => `<button type="button" class="groundbtn ${i === rushPlace ? 'on' : ''} ${placeOpen(save, i) ? '' : 'locked'}" data-rush="${i}" ${placeOpen(save, i) ? '' : 'disabled'} ${back(i)}><span>${placeOpen(save, i) ? p.name : '🔒 Locked'}</span></button>`).join('')}</div>
    <p>Best score: <span class="big">${score ? num(score) : 'none yet'}</span>${wave ? ` · Highest wave: <span class="big">${wave}</span>` : ''}</p><button type="button" class="btn btn--main go">Stride out!</button></div>`);
  mid.append(pane);
  on(pane, '[data-rush]', (b) => { rushPlace = Number(b.dataset.rush); go('rush'); });
  on(pane, '.go', () => start('rush', { place: rushPlace, sky: Math.random() < 0.6 ? 'day' : 'dusk' }));
}

function workshop(mid) {
  const list = el('<div class="ups"></div>');
  for (const u of UPGRADES) {
    const lvl = save.up[u.k], full = lvl >= MAX_LEVEL, price = u.cost[lvl];
    list.append(el(`<div class="up"><b>${u.emoji} ${u.name}</b><span class="pips" aria-label="Level ${lvl} of ${MAX_LEVEL}">${Array.from({ length: MAX_LEVEL }, (_, k) => `<s class="${k < lvl ? 'on' : ''}"></s>`).join('')}</span>
      <i>${full ? 'As good as it gets' : u.fx}</i><button type="button" class="btn buy" data-up="${u.k}" ${full || save.cogs < price ? 'disabled' : ''}>${full ? 'Full' : coin(price)}</button></div>`));
  }
  const side = el('<div class="side"><h2>Workshop</h2><p class="more">Win cogs from robots, then make your mech better.</p><p class="askline">Each upgrade: one maths question</p></div>');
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
    if (buy(save, u)) { keepSave(); backdrop(true); { const { you } = stage.battle; stage.sparkle(middle(you), 30); } }
    if (!now) drawMenu();
  });
}

function looks(mid) {
  const tag = (x, kind, using) => (using ? 'Yours now' : save[kind].includes(x.id) ? 'Use it' : prizeReady(x, kind) ? 'Answer to win it!' : `${x.stars} ⭐`);
  const cls = (x, kind) => (save[kind].includes(x.id) ? 'mine' : prizeReady(x, kind) ? 'ready' : 'locked');
  const pic = (x, kind) => (kind === 'lasers' ? `<s class="${x.id}" style="--c:${css(x.color)}"></s>` : kind === 'paints' ? `<i class="paint" style="background:linear-gradient(135deg,${x.c[0]} 55%,${x.c[1]} 55% 80%,${x.c[2]} 80%)"></i>` : `<i>${x.emoji}</i>`);
  mid.append(el(`<div class="side">${LISTS.map(([kind, one]) => `<h2>${{ paints: 'Paints', lasers: 'Lasers', hats: 'Hats' }[kind]}</h2><div class="looks">${LOOKS[kind].map((x) => `<button type="button" class="look ${cls(x, kind)} ${save[one] === x.id ? 'on' : ''}" data-kind="${kind}" data-one="${one}" data-id="${x.id}">${pic(x, kind)}<b>${x.name}</b><span class="tag">${tag(x, kind, save[one] === x.id)}</span></button>`).join('')}</div>`).join('')}</div>`));
  on(mid, '[data-id]', async (b) => {
    const { kind, one, id } = b.dataset, x = LOOKS[kind].find((v) => v.id === id), ready = prizeReady(x, kind);
    if (ready && !(await moment('unlock'))) return;
    if (ready) save[kind].push(id);
    if (!save[kind].includes(id)) return;
    save[one] = id;
    keepSave();
    if (screen !== 'looks' || now) return;
    const at = document.querySelector('.side')?.scrollTop ?? 0;
    backdrop(true);
    if (ready) { party = 2; A.sfx('win'); }
    drawMenu();
    document.querySelector('.side').scrollTop = at;
  });
}

function robots(mid) {
  const met = KINDS.filter((k) => save.robots[k]), R = shown && ROBOTS[shown];
  const gold = PLACES.map((p, i) => `<span>${p.emoji} ${cogsIn(i).length}/5</span>`).join('');
  mid.append(el(`<div class="side"><h2>Robot File: ${met.length} of ${KINDS.length}</h2><p class="about">${R ? `<b>${R.name}</b> ${R.about}${R.tricks ? ` ${R.tricks.length > 3 ? 'Knows every trick!' : R.tricks.map((k) => `${TRICKS[k]}.`).join(' ')}` : ''}` : 'Beat a robot to fill in its page. Tap one for a closer look.'}</p>
    <div class="filegrid">${KINDS.map((k) => { const n = save.robots[k] ?? 0; return `<button type="button" class="pet ${n ? '' : 'new'} ${shown === k ? 'on' : ''}" data-robot="${k}" ${n ? '' : 'disabled'}>${ROBOTS[k].boss ? face(k, !n) : `<i>${ROBOTS[k].emoji}</i>`}<b>${n ? ROBOTS[k].name : '???'}</b><span>${n ? `× ${num(n)}` : ''}</span></button>`; }).join('')}</div>
    <h2>Golden cogs</h2><p class="about golds">🟡 Five are hidden in every place. ${gold}</p></div>`));
  on(mid, '[data-robot]', (b) => { const at = document.querySelector('.side').scrollTop; shown = shown === b.dataset.robot ? null : b.dataset.robot; go('robots'); document.querySelector('.side').scrollTop = at; });
}

// ---------------------------------------------------------------- in the mech

function start(kind, m) {
  behind = '';
  $('card').hidden = true;
  $('card').replaceChildren();
  $('menu').hidden = true;
  $('hud').hidden = false;
  const isRush = kind === 'rush';
  let b = null; // The first step is heard while it is being made.
  b = new Battle({ place: m.place, stats: statsFor(save.up), mission: isRush ? null : m, rush: isRush, losses: isRush ? 0 : lossesOn(m), found: cogsIn(m.place), on: (t, d) => { if (b && now?.b === b) hear(t, d); } });
  now = { b, kind, m, power: 'ready', lesson: !isRush && m.i === 0 && !passed(save, 0) ? 0 : -1, turned: 0, walked: 0, zaps: 0, asked: false };
  easeIn = 1; party = 0; said = 0; saidAt = {};
  b.you.cockpit = save.cockpit;
  stage.setBattle(b, 'play', m.sky, look());
  A.playSong(m.boss ? 'boss' : m.sky === 'dusk' || m.place === 4 ? 'night' : 'day');
  sendHub({ type: 'phase', playing: true });
  hudKey = '';
  $('pops').replaceChildren();
  $('banner').className = ''; $('hint').textContent = ''; $('hurt').className = '';
  banner(isRush ? 'ROBOT RUSH!' : b.goal.text, 'good');
  call('go');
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
/** Words floating up from a place in the world. */
function float(text, cls, at) {
  const p = stage.see(at), box = $('pops');
  if (!p.front) return;
  while (box.children.length > 7) box.firstChild.remove();
  const d = el(`<div class="${cls}">${text}</div>`);
  d.style.left = `${p.x}px`; d.style.top = `${p.y}px`;
  d.addEventListener('animationend', () => d.remove());
  box.append(d);
}
const LESSONS = [touch ? 'Slide your left thumb to walk' : 'Walk with W A S D or the arrow keys', touch ? 'Slide your right thumb to look round' : 'Turn with ← and →, or click and move the mouse', touch ? 'Hold 💥 to fire your laser' : 'Hold Space to fire your laser', touch ? 'Hold 🚀 to lock on, let go to fire' : 'Hold F to lock on, let go to fire rockets', 'Coloured lights fill you up: green is armour'];
const near = (p, k = 150) => clamp(1.15 - far(p, now.b.you) / k, 0.08, 1);
let said = 0;

function hear(type, d) {
  stage.hear(type, d);
  const { b } = now;
  if (type === 'foot') A.foot(d.you ? 0.16 : 0.6, d.you ? 1 : near(d, 110));
  else if (type === 'laser') { A.sfx('laser'); now.zaps++; }
  else if (type === 'hit') A.sfx('hit');
  else if (type === 'shot') { if (near(d.e) > 0.3) A.sfx('shot'); }
  else if (type === 'kill') { float(`+${d.value} ⚙️`, '', middle(d.e)); if (d.e.kind === 'golden') { banner('GOLDIE! +150 COGS!', 'good'); call('goldie'); party = 1; } }
  else if (type === 'boom') A.boom(d.size, near(d, 220));
  else if (type === 'spot') { float('!', 'spot', { x: d.x, y: d.y + d.mid * 2, z: d.z }); if (near(d) > 0.3) A.sfx('spot'); }
  else if (type === 'ouch') { A.sfx('ouch'); hurtFrom(d.from); if (b.you.armor > 0 && b.you.armor < b.you.max * 0.3) callOnce('low', 25); }
  else if (type === 'hot') { banner('TOO HOT!', 'sad'); callOnce('hot', 12); A.sfx('hot'); }
  else if (type === 'locked') { A.sfx('locked'); callOnce('locked', 15); }
  else if (type === 'empty') { A.sfx('empty'); banner('NO ROCKETS LEFT!', 'sad'); }
  else if (type === 'pickup') { A.sfx('pickup'); banner({ armor: 'ARMOUR UP!', ammo: 'MORE ROCKETS!', cool: 'COOLED DOWN!' }[d.kind], 'good'); }
  else if (type === 'core') A.sfx('core');
  else if (type === 'goldcog') { A.sfx('gold'); party = 1; const at = now.m.place; save.found[`${at}-${d.i}`] = 1; b.cogs += 50; keepSave(); banner(`GOLDEN COG! ${cogsIn(at).length} OF 5`, 'good'); call('gold'); }
  else if (type === 'bubble') { banner('BUBBLE! USE ROCKETS!', 'sad'); A.sfx('warn'); }
  else if (type === 'pop') { banner('POP!', 'good'); A.sfx('pop'); }
  else if (type === 'call') { banner('HERE COME THE BUZZERS!', 'sad'); A.sfx('warn'); }
  else if (type === 'warn') { banner(d.k === 'stomp' ? 'STOMP! GET BACK!' : 'CHARGE! STEP ASIDE!', 'sad'); A.sfx('warn'); }
  else if (type === 'step') { if (d.n) { const { text } = d.goal; banner(text, 'good'); const t = performance.now(); if (t - said > 1500) { sendHub({ type: 'say', text }); said = t; } if (d.goal.t === 'boss') A.sfx('boss'); } }
  else if (type === 'stepdone') A.sfx('step');
  else if (type === 'wave') { banner(d.boss ? `WAVE ${d.n}: ${ROBOTS[d.boss].name}!` : `WAVE ${d.n}!`, d.boss ? 'sad' : 'good'); A.sfx(d.boss ? 'boss' : 'warn'); if (d.boss) A.playSong('boss'); else A.playSong('day'); }
  else if (type === 'wave-done') { A.sfx('step'); banner(`WAVE CLEAR! +${d.pts}`, 'good'); callOnce('wave', 40); }
  else if (type === 'win') { banner('MISSION COMPLETE!', 'good'); A.sfx('win'); party = 2.4; }
  else if (type === 'down') { const at = now; A.sfx('lose'); setTimeout(() => downCard(at), 1100); }
  else if (type === 'over') setTimeout(() => { if (now?.b === b) result(d); }, 0);
  else if (['rocket', 'bounce', 'aim', 'stomp'].includes(type)) A.sfx(type);
  else if (type === 'overdrive') A.sfx('power');
}
/** A red arc on the side the hit came from. */
function hurtFrom(e) {
  const h = $('hurt'), { you } = now.b;
  h.className = '';
  void h.offsetWidth;
  h.className = 'on';
  h.style.rotate = `${e ? -turnTo(you.look, Math.atan2(e.x - you.x, e.z - you.z)) : Math.PI}rad`;
}

/** Knocked out: one emergency repair. `at`: the battle it happened in (the pupil may have left it). */
function downCard(at) {
  if (now !== at) return;
  const { b } = now;
  if (b.repaired) { b.finish(false); return; }
  if (!$('card').hidden || hubPause) { setTimeout(() => downCard(at), 400); return; }
  const box = card('<h2>Your mech needs a repair!</h2><p class="say">Get it going again and carry on from right here.</p><button type="button" class="gold yes">🔧 Emergency repair!<small>1 maths question</small></button><button type="button" class="btn btn--small no">No thanks</button>');
  const done = (right) => {
    if (now !== at) return;
    shut();
    if (right) { b.repair(); stage.sparkle(middle(b.you), 40, '#5dff8a'); banner('GOOD AS NEW!', 'good'); call('repair'); } else b.finish(false);
  };
  on(box, '.no', () => done(false));
  on(box, '.yes', async (x) => { x.disabled = true; done(await moment('rescue')); });
}

function drawPower() {
  const p = $('powerBtn'), { b, power } = now, going = b.you.over > 0;
  p.hidden = !(going || (power === 'ready' && b.phase === 'play' && b.t > 12 && now.lesson < 0));
  const text = going ? `OVERDRIVE! <span>${Math.ceil(b.you.over)}</span>` : `⚡ Overdrive!<small>1 maths question${touch ? '' : ' · press Q'}</small>`;
  if (p.dataset.text !== text) { p.dataset.text = text; p.innerHTML = text; }
  p.className = going ? 'gold going' : 'gold';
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
  if (right && now.b.phase === 'play') { now.b.overdrive(); banner('OVERDRIVE! IT NEVER GETS HOT!', 'good'); call('overdrive'); }
  drawPower();
}

// ---------------------------------------------------------------- afterwards

function result(r) {
  const { kind, m } = now, isRush = kind === 'rush', again = !isRush && passed(save, m.i);
  sendHub({ type: 'finish' });
  $('powerBtn').hidden = true; $('arrow').hidden = true; $('lock').hidden = true;
  A.playSong('menu');
  now.fresh = Object.keys(r.kills).filter((k) => !save.robots[k]);
  for (const [k, n] of Object.entries(r.kills)) save.robots[k] = (save.robots[k] ?? 0) + n;
  save.beaten += r.beaten;
  now.out = isRush ? { pass: r.wave > 1 } : finishMission(save, m.i, r.pass, r.star, today);
  now.r = r;
  now.cogs = r.cogs + (isRush ? 20 * r.wave : bonusFor(again ? 'again' : 'first', r.pass, m.i));
  save.cogs += now.cogs; save.earned += now.cogs;
  if (isRush) {
    now.best = r.score > save.rush.score;
    save.rush = { score: Math.max(save.rush.score, r.score), wave: Math.max(save.rush.wave, r.wave) };
  }
  keepSave();
  if (now.out.pass) party = 2.5; else A.sfx('lose');
  call(isRush ? (now.best ? 'best' : 'lost') : !r.pass ? 'lost' : now.out.first && m.i === MISSIONS.length - 1 ? 'champion' : m.boss ? 'boss' : 'won');
  resultCard();
}

function resultCard() {
  const { kind, m, r, out, cogs, best, fresh, asked, doubled } = now, isRush = kind === 'rush', st = isRush ? null : starsOn(save, m.i);
  const offer = out.pass && !asked, gold = offer && st && !st[2], next = nextMission(save), nextState = next ? missionState(save, next.i, today, allowed) : null, onward = !isRush && out.pass && !offer;
  const title = isRush ? (best ? 'New best Robot Rush!' : `You reached wave ${r.wave}!`) : !r.pass ? 'So close!' : m.boss ? `You beat ${ROBOTS[m.boss].name}!` : 'Mission complete!';
  const box = card(`<h2 class="${out.pass ? 'won' : ''}">${m.boss && r.pass ? '🏆 ' : ''}${title}</h2>
    ${m.boss ? `<div class="row boss">${face(m.boss)}</div>` : ''}${isRush ? `<p class="big">${num(r.score)}</p>` : ''}
    <p class="facts"><span>🤖 ${r.beaten} beaten</span>${isRush ? `<span>🌊 Wave ${r.wave}</span>` : ''}${r.golden.length ? `<span class="fresh">🟡 ${r.golden.length} golden cog${r.golden.length > 1 ? 's' : ''}!</span>` : ''}${fresh.length ? `<span class="fresh">New in the Robot File: ${fresh.slice(0, 5).map((k) => ROBOTS[k].emoji).join(' ')}</span>` : ''}</p>
    <p class="cashline">${doubled ? '2 × ' : ''}<b>${coin(doubled ? cogs / 2 : cogs)}</b></p>
    ${st && r.pass ? starList(st) : ''}
    ${isRush && !best && save.rush.score ? `<p class="say">Your best is ${num(save.rush.score)}.</p>` : ''}
    ${!isRush && !r.pass ? `<p class="say">${save.losses[m.i] >= 1 ? 'It will be a little easier next time. ' : ''}${canUpgrade() ? 'You have enough cogs for an upgrade!' : 'You can do it!'}</p>` : ''}
    ${offer ? `<button type="button" class="gold star">${gold ? '⭐ Gold star and double cogs!' : '⚙️ Double your cogs!'}<small>1 maths question</small></button><button type="button" class="btn btn--small skip">Skip</button>` : ''}
    ${!offer && anyPrize() ? '<button type="button" class="gold prize">🎁 New prize ready!<small>See it in the Paint Shop</small></button>' : ''}
    ${onward && nextState === 'tomorrow' ? '<p class="note">Your next mission opens tomorrow. Go for more stars, or try a Robot Rush!</p>' : ''}
    ${onward && !next && m.i === MISSIONS.length - 1 ? '<p class="note">You are the greatest mech pilot of all!</p>' : ''}
    ${offer ? '' : `<div class="row"><button type="button" class="btn menu">Menu</button>${canUpgrade() ? '<button type="button" class="btn fix">🔧 Workshop</button>' : ''}<button type="button" class="btn ${onward && nextState === 'open' ? '' : 'btn--main'} again">${out.pass ? 'Play again' : 'Try again!'}</button>${onward && nextState === 'open' ? '<button type="button" class="btn btn--main next">Next mission!</button>' : ''}</div>`}`, 'wide');
  on(box, '.menu', () => { if (!isRush && out.pass && next && nextState !== 'locked') place = next.place; menu(isRush ? 'rush' : 'missions'); });
  on(box, '.fix', () => menu('workshop'));
  on(box, '.prize', () => menu('looks'));
  on(box, '.again', () => start(kind, m));
  on(box, '.next', () => { place = next.place; menu('missions'); missionCard(next); });
  on(box, '.skip', () => { now.asked = true; resultCard(); });
  on(box, '.star', async (x) => {
    x.disabled = true;
    const at = now, right = await moment('star');
    at.asked = true;
    if (right) {
      if (st) { const s = [...starsOn(save, m.i)]; s[2] = 1; save.stars[m.i] = s; }
      save.cogs += at.cogs; save.earned += at.cogs; at.cogs *= 2; at.doubled = true;
      keepSave(); party = 2;
    }
    if (now === at) resultCard();
  });
}

const VIEW = () => (save.cockpit ? '👁️ View: from the cockpit' : '👁️ View: behind the mech');
function setCockpit(v) { save.cockpit = v; now.b.you.cockpit = v; keepSave(); }
function pauseCard() {
  if (!now || !$('card').hidden || now.b.phase !== 'play') return;
  const box = card(`<h2>Paused</h2><button type="button" class="btn btn--main go">Keep going</button>
    <button type="button" class="btn view">${VIEW()}</button>
    ${touch ? '' : '<p class="keys"><b>W A S D</b> walk · <b>← →</b> turn · <b>mouse</b> aim · <b>Space</b> laser · <b>F</b> rockets · <b>V</b> view</p>'}
    <div class="row"><button type="button" class="btn again">Start again</button><button type="button" class="btn menu">Menu</button></div>`);
  const { kind, m } = now;
  on(box, '.go', shut);
  on(box, '.view', (b) => { setCockpit(!save.cockpit); b.textContent = VIEW(); });
  on(box, '.again', () => start(kind, m));
  on(box, '.menu', () => menu(kind === 'rush' ? 'rush' : 'missions'));
}

// ---------------------------------------------------------------- the numbers in the mech

let hudKey = '', mapT = 0;
const bar = (sel, share) => { document.querySelector(sel).style.width = `${clamp(share, 0, 1) * 100}%`; };
function drawHud(dt) {
  const { b, lesson } = now, { you, goal, lock } = b, boss = b.boss?.alive ? b.boss : null, tgt = b.target?.alive ? b.target : null, held = goal?.t === 'hold';
  const count = b.phase === 'win' ? '' : b.rush ? `⭐ ${num(b.score)}` : !goal ? '' : held ? `${Math.max(0, Math.ceil(goal.secs - b.held))}` : b.need > 1 ? `${b.done}/${b.need}` : '';
  const key = `${goal?.text}|${count}|${you.rockets}|${lesson}|${held && b.inside}`;
  if (key !== hudKey) {
    hudKey = key;
    $('goal').firstElementChild.innerHTML = `${goal?.text ?? ''}${count ? ` <b>${count}</b>` : ''}`;
    $('rocketBtn').lastElementChild.textContent = you.rockets;
    $('rocketBtn').classList.toggle('none', !you.rockets);
    $('hint').textContent = b.phase === 'play' ? held && !b.inside ? 'Get inside the ring!' : LESSONS[lesson] ?? '' : '';
  }
  bar('.armor i', you.armor / you.max); bar('.heat i', you.over > 0 ? 1 : you.heat / 100);
  document.querySelector('.armor').classList.toggle('low', you.armor < you.max * 0.3);
  document.querySelector('.heat').classList.toggle('jam', you.jam > 0); document.querySelector('.heat').classList.toggle('over', you.over > 0);
  const wide = $('goal').lastElementChild; wide.hidden = !boss && !held; wide.classList.toggle('hold', held);
  if (!wide.hidden) wide.firstElementChild.style.width = `${100 * (boss ? Math.max(0, boss.hp / boss.max) : b.held / goal.secs)}%`;
  teach(b, lesson, dt);
  $('cross').className = you.jam > 0 ? 'jam' : tgt ? 'on' : '';
  $('cross').hidden = b.phase !== 'play';
  const e = lock.foe?.alive ? lock.foe : null, box = $('lock');
  box.hidden = !e || b.phase !== 'play';
  if (e) { const p = stage.see(middle(e)); box.style.transform = `translate(${p.x}px,${p.y}px)`; box.className = lock.on ? 'on' : ''; box.lastElementChild.textContent = lock.on ? 'LOCKED' : ''; if (!p.front) box.hidden = true; }
  drawPower();
  if ((mapT -= dt) <= 0) { mapT = 0.1; drawMap(); }
  pointer();
}
function teach(b, lesson, dt) {
  if (lesson < 0) return;
  const { you } = b;
  now.walked += you.speed * dt; now.turned += Math.abs(turnTo(now.last ?? you.look, you.look)); now.last = you.look;
  if (lesson === 0 && now.walked > 22) { now.lesson = 1; now.turned = 0; }
  else if (lesson === 1 && now.turned > 0.7) { now.lesson = 2; now.zaps = 0; }
  else if (lesson === 2 && now.zaps > 5) { now.lesson = 3; now.had = you.rockets; }
  else if (lesson === 3) { if (you.rockets < now.had) { now.lesson = 4; now.had = b.t; } }
  else if (lesson === 4 && b.t - now.had > 6) now.lesson = -1;
}
const DOTS = { armor: '#5dff8a', ammo: '#ffb43a', cool: '#5ad0ff' };
/** The radar: the way the pupil looks is up. */
function drawMap() {
  const g = $('map').getContext('2d'), { b } = now, { you } = b, R = 90, K = 80 / 150, c = Math.cos(you.look), s = Math.sin(you.look);
  const at = (p) => { const dx = p.x - you.x, dz = p.z - you.z; return [-(dx * c - dz * s) * K, -(dx * s + dz * c) * K]; };
  const dot = (p, r, col, edge) => { let [x, y] = at(p); const l = Math.hypot(x, y); if (l > 80) { if (!edge) return; x *= 80 / l; y *= 80 / l; } g.fillStyle = col; g.beginPath(); g.arc(R + x, R + y, r, 0, 7); g.fill(); };
  g.clearRect(0, 0, 180, 180);
  g.save(); g.beginPath(); g.arc(R, R, 86, 0, 7); g.fillStyle = 'rgba(10,30,48,.72)'; g.fill(); g.clip();
  g.strokeStyle = 'rgba(160,210,240,.25)'; g.lineWidth = 2; for (const r of [28, 56]) { g.beginPath(); g.arc(R, R, r, 0, 7); g.stroke(); }
  g.fillStyle = 'rgba(180,215,240,.2)'; g.beginPath(); g.moveTo(R, R); g.arc(R, R, 86, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5); g.fill();
  g.fillStyle = 'rgba(200,220,235,.45)';
  for (const q of b.land.boxes) { const p = [[q.x0, q.z0], [q.x1, q.z0], [q.x1, q.z1], [q.x0, q.z1]].map(([x, z]) => at({ x, z })); if (Math.abs(p[0][0]) + Math.abs(p[0][1]) > 190) continue; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](R + x, R + y)); g.fill(); }
  g.restore();
  g.strokeStyle = 'rgba(160,200,230,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(R, R, 86, 0, 7); g.stroke();
  for (const p of b.pickups) if (p.wait <= 0) dot(p, 4, DOTS[p.kind]);
  for (const p of b.golden) if (!p.gone) dot(p, 5, '#ffd84a');
  for (const e of b.cores) dot(e, 7, '#d8a8ff', true);
  if (!b.rush && b.at && ['go', 'hold'].includes(b.goal.t)) dot(b.at, 9, '#ffe45a', true);
  for (const e of b.foes) dot(e, e.big ? 9 : 6, e.kind === 'golden' ? '#ffd84a' : e.tag || b.rush ? '#ff4a3a' : '#ff9a7a', e.tag || b.rush);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(R, R - 10); g.lineTo(R + 7, R + 8); g.lineTo(R, R + 4); g.lineTo(R - 7, R + 8); g.fill();
}
/** An arrow to what to do next: over it when it is in sight, at the edge of the screen when it isn't. */
function pointer() {
  const a = $('arrow'), { b } = now, { you } = b, m = b.phase === 'play' ? b.marker() : null, D = m && m !== you ? far(m, you) : 0;
  a.hidden = !m || m === you || (b.goal?.t === 'hold' && b.inside) || D < 16;
  if (a.hidden) return;
  const w = innerWidth, h = innerHeight, y = m.mid ? m.y + m.mid * 2.1 + 2 : (m.y ?? b.land.ground(m.x, m.z)) + 11, p = stage.see({ x: m.x, y, z: m.z }), turn = turnTo(you.look, Math.atan2(m.x - you.x, m.z - you.z));
  const here = p.front && p.x > 60 && p.x < w - 60 && p.y > 110 && p.y < h - 90 && Math.abs(turn) < 1.2;
  if (m.T && D < 90 && p.front && Math.abs(turn) < 0.6) { a.hidden = true; return; } // Close enough to see.
  a.className = here ? 'here' : '';
  a.lastElementChild.textContent = `${Math.round(D)} m`;
  if (here) { a.style.transform = `translate(${p.x}px,${p.y - 40}px)`; a.firstElementChild.style.transform = ''; return; }
  const ang = -Math.PI / 2 - turn, k = Math.min((w / 2 - 70) / Math.abs(Math.cos(ang) || 1e-6), (h / 2 - 130) / Math.abs(Math.sin(ang) || 1e-6), Math.min(w, h) * 0.42);
  a.style.transform = `translate(${w / 2 + Math.cos(ang) * k}px,${h / 2 + Math.sin(ang) * k}px)`;
  a.firstElementChild.style.transform = `rotate(${ang}rad)`;
}

// ---------------------------------------------------------------- keys, mouse, fingers and the hub

const keys = {}, thumb = { id: -1, x0: 0, y0: 0, x: 0, y: 0 }, held = { fire: new Set(), lock: new Set() }, aim = { x: 0, y: 0, ids: new Map() }, pad = {}, zone = $('stick'), sight = $('aim');
const lockedOn = () => document.pointerLockElement === sight;
function letGo() {
  for (const k of Object.keys(keys)) keys[k] = false;
  thumb.id = -1; thumb.x = thumb.y = 0; aim.x = aim.y = 0; aim.ids.clear(); held.fire.clear(); held.lock.clear();
  $('sbase').removeAttribute('style'); $('sknob').removeAttribute('style');
  if (now) now.b.wanted = false; // A half-made lock is dropped, not fired.
  if (lockedOn()) document.exitPointerLock();
}
/** What the pupil wants this step. */
function steer() {
  const k = (...c) => (c.some((x) => keys[x]) ? 1 : 0);
  pad.x = k('KeyD') - k('KeyA'); pad.y = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown'); pad.turn = k('ArrowRight') - k('ArrowLeft');
  if (thumb.id >= 0) { pad.x = thumb.x; pad.y = -thumb.y; }
  pad.lookX = aim.x; pad.lookY = aim.y; aim.x = aim.y = 0;
  pad.fire = !!k('Space') || held.fire.size > 0; pad.lock = !!k('KeyF') || held.lock.size > 0;
  return pad;
}
window.addEventListener('keydown', (ev) => {
  if (!now) return;
  if (ev.code === 'Escape' || ev.code === 'KeyP') { if (!ev.repeat) { if ($('card').querySelector('.view')) shut(); else pauseCard(); } return; }
  if (waiting() || now.b.phase === 'over') return;
  keys[ev.code] = true;
  if (ev.code.startsWith('Arrow') || ev.code === 'Space') ev.preventDefault();
  if (ev.repeat) return;
  if (ev.code === 'KeyQ') void wantPower();
  if (ev.code === 'KeyV') setCockpit(!save.cockpit);
});
window.addEventListener('keyup', (ev) => { keys[ev.code] = false; });
window.addEventListener('blur', letGo);
window.addEventListener('pointerdown', () => A.initAudio());
window.addEventListener('contextmenu', (ev) => ev.preventDefault());

const REACH = 58;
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
for (const type of ['pointerup', 'pointercancel']) zone.addEventListener(type, (ev) => { if (ev.pointerId === thumb.id) { thumb.id = -1; thumb.x = thumb.y = 0; $('sbase').removeAttribute('style'); $('sknob').removeAttribute('style'); } });

/** Sliding on the sight, or on a fire button while it is held, turns the view: one whole screen is about half a turn. */
const slide = (dx, dy, k = 3.3 / Math.max(520, Math.min(innerWidth, 1100))) => { aim.x += dx * k; aim.y += dy * k * 0.8; };
function slides(node, hold) {
  node.addEventListener('pointerdown', (ev) => {
    if (waiting()) return;
    ev.preventDefault();
    if (ev.pointerType === 'mouse') { (ev.button === 2 ? held.lock : held.fire).add(`m${ev.button}`); if (!lockedOn()) { try { void sight.requestPointerLock()?.catch?.(() => {}); } catch { /* Dragging aims instead. */ } } }
    hold?.add(ev.pointerId);
    aim.ids.set(ev.pointerId, [ev.clientX, ev.clientY]);
    try { node.setPointerCapture(ev.pointerId); } catch { /* Already gone. */ }
  });
  node.addEventListener('pointermove', (ev) => {
    if (lockedOn()) return;
    const p = aim.ids.get(ev.pointerId);
    if (!p) return;
    slide(ev.clientX - p[0], ev.clientY - p[1]);
    p[0] = ev.clientX; p[1] = ev.clientY;
  });
  for (const type of ['pointerup', 'pointercancel']) node.addEventListener(type, (ev) => { hold?.delete(ev.pointerId); aim.ids.delete(ev.pointerId); });
}
slides(sight); slides($('fireBtn'), held.fire); slides($('rocketBtn'), held.lock);
let caught = false, caughtAt = 0;
// With the mouse caught, its buttons and moves come here.
window.addEventListener('mousemove', (ev) => {
  if (!lockedOn() || waiting() || performance.now() - caughtAt < 120) return; // Some browsers send one wild jump as the mouse is caught.
  slide(clamp(ev.movementX, -90, 90), clamp(ev.movementY, -90, 90), 0.0024);
});
window.addEventListener('mousedown', (ev) => { if (lockedOn() && !waiting()) (ev.button === 2 ? held.lock : held.fire).add(`m${ev.button}`); });
window.addEventListener('mouseup', (ev) => { held.fire.delete(`m${ev.button}`); held.lock.delete(`m${ev.button}`); });
document.addEventListener('pointerlockchange', () => { const was = caught; caught = lockedOn(); caughtAt = performance.now(); if (was && !caught && !waiting()) pauseCard(); });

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
const stroll = { x: 0, y: 0.55, turn: 0 };
/** Moves everything on by `ms` and draws (the tests call this themselves). */
function frame(ms, draw = true, input = null) {
  const { battle: b, view } = stage;
  if (!b || hubPause || document.hidden) return;
  const still = waiting(); // Behind a card only the confetti moves.
  if (still && !(now.b.phase === 'over' && party > 0)) return;
  let k = 1;
  if (easeIn < 1 && !still) { easeIn = Math.min(1, easeIn + ms / 1300); k = 0.15 + 0.85 * easeIn; }
  const dt = (Math.min(100, ms) / 1000) * k;
  owed += dt;
  let n = 0;
  if (!now) stroll.turn = b.land.toRoad(b.you.x, b.you.z) > 60 || Math.max(Math.abs(b.you.x), Math.abs(b.you.z)) > HALF * 0.6 ? 0.35 : 0.06;
  while (owed >= STEP && n < 6) { if (!still) { const p = now ? input ?? steer() : view === 'menu' ? stroll : null; b.step(STEP, p); if (p) p.lookX = p.lookY = 0; } owed -= STEP; n++; }
  if (n === 6) owed = 0;
  if (party > 0) { party -= dt; if (Math.random() < dt * 9) stage.party(12); }
  stage.step(n * STEP);
  if (now && !still && !$('hud').hidden) drawHud(n * STEP);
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

const debug = window.__isDebug || new URLSearchParams(location.search).has('debug') ? { stopped: false, stage, save, start, menu, go, frame, MISSIONS, ROBOTS, KINDS, set shown(v) { shown = v; }, get now() { return now; } } : null;
if (debug) window.__is = debug;
menu('missions');
sendHub({ type: 'ready' });
requestAnimationFrame(loop);
