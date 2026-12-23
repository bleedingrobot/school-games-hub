/** Ember Rescue's page: the clock, the controls and the menus. The rules are flight.js, the drawing is draw/scene.js. */
import { HELIS, LANDS, MISSIONS, SHIFT_AFTER, TUNE, UPGRADES, goalMet, goalText } from './config.js';
import { Flight } from './flight.js';
import { Scene } from './draw/scene.js';
import { FACE } from './draw/models.js';
import { HUB } from './hub.js';
import { save, store } from './save.js';
import * as snd from './audio.js';

const $ = (id) => document.getElementById(id);
const touch = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
document.body.classList.toggle('touch', touch);
const scene = new Scene($('cv'));

let f = null; // the flight on now
let screen = 'map';
let held = 0; // how many things are over the game (a question, the hub's cards, a tab away)
const holds = new Set();
let progress = HUB.alone ? { level: 20, leftToday: null } : { level: 0, leftToday: 0 };
let landAt = 0;
let mission = 1, storm = false;
let busy = false;
const hold = (why, on) => { if (on) holds.add(why); else holds.delete(why); held = holds.size; snd.hush(['hub', 'away'].some((w) => holds.has(w))); };

const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const show = (id, on) => { $(id).hidden = !on; };
const starsOf = (id) => save.missions[id] || 0;
const countStars = (m) => (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
const isOpen = (id) => id <= progress.level || (id === progress.level + 1 && progress.leftToday !== 0);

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

// ---------------------------------------------------------------- the map

function goMap(land) {
  screen = 'map';
  f = null;
  closeCard();
  show('hud', false); show('map', true);
  snd.rotor(-1); snd.music('base');
  landAt = land ?? Math.min(LANDS.length - 1, Math.floor(Math.min(19, progress.level) / 4));
  drawMap();
}

function drawMap() {
  const L = LANDS[landAt];
  $('map').className = `land-${L.id}`;
  $('map').style.backgroundImage = `linear-gradient(rgba(20,12,44,.42), rgba(20,12,44,.12) 40%, rgba(20,12,44,.6)), url(art/lands/${L.id}.webp)`;
  $('landname').innerHTML = `${L.emoji} ${L.name}`;
  $('purse').textContent = `🪙 ${save.coins}   ⭐ ${save.stars}/60`;
  drawSound();
  document.querySelector('[data-act=prev]').disabled = landAt === 0;
  document.querySelector('[data-act=next]').disabled = landAt === LANDS.length - 1;
  const box = $('missions');
  box.innerHTML = '';
  MISSIONS.forEach((m, i) => {
    if (m.land !== landAt) return;
    const id = i + 1, st = starsOf(id), open = isOpen(id), next = id === progress.level + 1;
    const tomorrow = next && !open;
    box.append(el(`<button class="mission${m.big ? ' big' : ''}${open ? '' : ' shut'}${next && open ? ' next' : ''}" data-mission="${id}" ${open ? '' : 'disabled'}>
      <span class="num">${open ? id : '🔒'}</span><b>${m.name}</b>
      <span class="stars" aria-label="${countStars(st)} of 3 stars">${[1, 2, 4].map((b) => `<i class="${st & b ? 'got' : ''}">★</i>`).join('')}${save.storm[id] ? '<i class="bolt" title="Won in a storm">⚡</i>' : ''}</span>
      ${tomorrow ? '<small>Opens tomorrow</small>' : next && open ? '<small>New!</small>' : ''}</button>`));
  });
  $('today').textContent = progress.level >= 20 ? 'Every mission is done. How many stars can you get?'
    : progress.leftToday === null ? 'New missions are open all day today!'
      : progress.leftToday > 0 ? `${progress.leftToday} new mission${progress.leftToday === 1 ? '' : 's'} left today`
        : `Mission ${progress.level + 1} opens tomorrow. Go back for more stars${progress.level >= SHIFT_AFTER ? ', or fly the Long Shift' : ''}!`;
  const doors = $('doors');
  doors.innerHTML = '';
  const fresh = HELIS.some((h) => !save.helis.includes(h.id) && progress.level >= h.after);
  doors.append(el(`<button class="btn door" data-act="hangar">🚁 Hangar${fresh ? '<em>New!</em>' : ''}</button>`));
  doors.append(progress.level >= SHIFT_AFTER
    ? el(`<button class="btn door" data-act="shift">🌙 Long Shift${save.long ? `<small>Best: ${save.long} jobs</small>` : '<small>How long can you last?</small>'}</button>`)
    : el(`<button class="btn door" disabled>🔒 Long Shift<small>After mission ${SHIFT_AFTER}</small></button>`));
  const go = Math.min(20, progress.level + 1);
  if (isOpen(go) && progress.level < 20) doors.append(el(`<button class="btn door main" data-mission="${go}" data-first>▶ Mission ${go}</button>`));
}

const drawSound = () => { $('snd').textContent = snd.isOn() ? '🔊' : '🔇'; };

/** The card before a flight: what to do, the three stars, which helicopter. */
function brief(id) {
  mission = id; storm = false;
  const m = MISSIONS[id - 1], st = starsOf(id);
  card(`<p class="kicker">Mission ${id} · ${LANDS[m.land].name}</p><h2>${m.name}</h2><p class="say">${m.brief}</p>
    <ul class="goals"><li class="${st & 1 ? 'got' : ''}"><i>★</i> Finish the mission</li><li class="${st & 2 ? 'got' : ''}"><i>★</i> Bump into 1 thing at most</li><li class="${st & 4 ? 'got' : ''}"><i>★</i> ${goalText(m.goal)}</li></ul>
    <div class="btns"><button class="btn" data-act="map">Back</button><button class="btn" data-act="hangar">🚁 ${HELIS.find((h) => h.id === save.heli).name}</button>
    ${st === 7 ? `<button class="btn storm" data-act="stormfly">⚡ In a storm${save.storm[id] ? ' ✓' : ''}</button>` : ''}
    <button class="btn main" data-act="fly" data-first>Take off!</button></div>`);
}
function briefShift() {
  mission = 0; storm = false;
  card(`<p class="kicker">Goes on and on</p><h2>The Long Shift</h2><p class="say">Job after job, and each one a bit harder. Every sixth job is a landing pad: more fuel, a heart back and a new land.</p>
    <p class="say">${save.long ? `Your best is <b>${save.long} jobs</b>.` : 'How many jobs can you do?'}</p>
    <div class="btns"><button class="btn" data-act="map">Back</button><button class="btn" data-act="hangar">🚁 ${HELIS.find((h) => h.id === save.heli).name}</button><button class="btn main" data-act="fly" data-first>Take off!</button></div>`);
}

// ---------------------------------------------------------------- the hangar

let hangarBack = null;
function hangar() {
  const lines = HELIS.map((h) => {
    const mine = save.helis.includes(h.id), ready = progress.level >= h.after;
    const hex = (c) => `#${c.toString(16).padStart(6, '0')}`;
    return `<div class="heli${save.heli === h.id ? ' on' : ''}${mine || ready ? '' : ' shut'}">
      <svg viewBox="0 0 90 60" aria-hidden="true"><path d="M44 27 L84 20 L84 26 L48 38z" fill="${hex(h.body)}"/><path d="M78 8 l8 0 2 18 -7 3z" fill="${hex(h.tail)}"/><ellipse cx="33" cy="33" rx="23" ry="16" fill="${hex(h.body)}"/><path d="M11 36 h45 a23 16 0 0 1 -4 6 H15 a23 16 0 0 1 -4 -6z" fill="${hex(h.stripe)}"/><path d="M12 28 q6 -11 20 -11 l0 14 h-22z" fill="#bff0ff"/><path d="M31 9 h6 v9 h-6z" fill="#2b2735"/><path d="M2 9 h64" stroke="#2b2735" stroke-width="4" stroke-linecap="round"/><path d="M14 55 h40 M22 48 l-2 7 M45 48 l2 7" stroke="#2b2735" stroke-width="3" stroke-linecap="round"/></svg>
      <b>${h.name}</b><span>${h.perk}</span>
      ${save.heli === h.id ? '<em>Flying</em>' : mine ? `<button class="btn" data-heli="${h.id}">Fly it</button>` : ready ? `<button class="maths small" data-get="${h.id}"><b>Get it!</b><span>Maths</span></button>` : `<em>After mission ${h.after}</em>`}</div>`;
  }).join('');
  const ups = UPGRADES.map((u) => {
    const lv = save.up[u.id], cost = u.costs[lv];
    return `<div class="up"><i>${u.emoji}</i><div><b>${u.name}</b><span>${u.what}</span><span class="pips">${u.costs.map((_, i) => `<i class="${i < lv ? 'got' : ''}"></i>`).join('')}</span></div>
      ${cost ? `<button class="btn" data-buy="${u.id}" ${save.coins < cost ? 'disabled' : ''}>🪙 ${cost}</button>` : '<em>Full</em>'}</div>`;
  }).join('');
  card(`<h2>Hangar</h2><p class="kicker">🪙 ${save.coins} coins</p><div class="helis">${lines}</div><p class="kicker">Each upgrade: one maths question</p><div class="ups">${ups}</div><div class="btns"><button class="btn main" data-act="hangarback">Done</button></div>`, 'wide');
}

async function getHeli(id) {
  const h = HELIS.find((x) => x.id === id);
  if (busy || !h || save.helis.includes(id) || progress.level < h.after) return;
  if (await maths('heli')) {
    save.helis.push(id); save.heli = id; store();
    snd.sfx('fanfare'); snd.say('A new helicopter!');
  }
  hangar();
}

/** An upgrade: one maths question first. Wrong or "Not now" spends nothing. */
async function buyUpgrade(id) {
  const u = UPGRADES.find((x) => x.id === id), at = save.up[id], cost = u.costs[at];
  if (busy || !cost || save.coins < cost) return;
  if (!(await maths('upgrade')) || save.up[id] !== at || save.coins < cost) return;
  save.coins -= cost; save.up[id] += 1; store(); snd.sfx('buy');
  if ($('card').querySelector('.ups')) { const y = $('card').scrollTop; hangar(); $('card').scrollTop = y; }
}

/** A maths moment: the hub asks the question; true when the answer was right. */
async function maths(kind) {
  if (busy) return false;
  busy = true;
  hold('maths', true);
  const right = await HUB.maths(kind);
  hold('maths', false);
  busy = false;
  keys.clear(); acting = false; turbo = false; stick.x = stick.y = 0; lastT = performance.now();
  return right;
}

// ---------------------------------------------------------------- flying

function takeOff() {
  closeCard();
  screen = 'fly';
  show('map', false); show('hud', true);
  $('pops').innerHTML = '';
  f = new Flight({ mission, heli: save.heli, up: save.up, ease: mission ? save.lost[mission] || 0 : 0, storm, seed: 1 + Math.floor(Math.random() * 9999), say: onSay });
  scene.begin(f, save.heli);
  over = null; warned = 0; seenTip = '';
  keys.clear(); acting = false; turbo = false; stick.x = stick.y = 0;
  $('wash').className = '';
  drawHud(true);
  snd.music(mission && (MISSIONS[mission - 1].big || storm) ? 'danger' : 'fly');
  snd.say('Rescue helicopter, ready for take-off!');
  save.flown += 1;
}

let over = null, warned = 0, seenTip = '';

function pop(text, cls = '') {
  const p = el(`<div class="pop ${cls}">${text}</div>`);
  $('pops').append(p);
  while ($('pops').children.length > 3) $('pops').firstChild.remove();
  setTimeout(() => p.remove(), 1500);
}
const BUMPS = { spire: 'Bonk! Mind the rocks', birds: 'Sorry, birds!', smoke: 'Too much smoke!', wire: 'Watch the wires!', arch: 'Bonk! Go under it', bolt: 'Zapped!', bomb: 'Hot rock!', snow: 'The snow caught you!' };

function onSay(type, d) {
  if (f) scene.on(type, d, f);
  if (type === 'win') {
    pop(`${d.label} <b>+${d.got}</b>${d.combo > 1 ? ` <em>×${d.combo}</em>` : ''}`, 'good');
    snd.sfx(d.label === 'Rescued!' ? 'saved' : d.label === 'Hoop!' ? 'hoop' : 'win');
  } else if (type === 'splash') snd.sfx(d.kind === 'water' ? 'splash' : 'thud');
  else if (type === 'miss') pop(d.kind === 'water' ? 'Splash! Missed it' : 'Missed the target', 'bad');
  else if (type === 'missed') { pop(d.kind === 'ring' ? 'Missed that hoop' : 'Flew past! It’s coming round again', 'bad'); snd.sfx('missed'); }
  else if (type === 'bump') { pop(BUMPS[d.why] || 'Bonk!', 'bad'); snd.sfx('bump'); wash('hurt'); }
  else if (type === 'scooped') { snd.sfx('scooped'); if (d.full) pop('Bucket full!', 'cool'); }
  else if (type === 'dry') { snd.sfx('dry'); pop('No water! Scoop some up', 'bad'); }
  else if (type === 'drum') { snd.sfx('drum'); pop('More fuel!', 'cool'); }
  else if (type === 'arch') { snd.sfx('near'); pop('Under the arch! +5 🪙', 'cool'); }
  else if (type === 'gust') { snd.sfx('gust'); pop(d.push > 0 ? 'Big wind! 💨' : '💨 Big wind!', 'cool'); }
  else if (type === 'landed' && d.refuel) pop('Fuel and a heart back!', 'cool');
  else if (type === 'blaze') pop(`${d.hp} more bucket${d.hp === 1 ? '' : 's'}!`, 'cool');
  else snd.sfx(type);
}
const wash = (c) => { const w = $('wash'); w.className = ''; void w.offsetWidth; w.className = c; };

/** The flight ended: offer Back in the air once, then the results. */
async function ended() {
  snd.rotor(-1);
  if (f.over === 'lost' && !f.reviveUsed) {
    snd.sfx('lost');
    card(`<h2>${f.why === 'fuel' ? 'Out of fuel!' : 'Time for a repair!'}</h2><p class="say">${f.shift ? `You have done ${f.done} jobs.` : 'You were doing so well.'} One right answer and you can carry on from here.</p>
      <button class="maths huge" data-act="revive" data-first><b>★ Back in the air!</b><span>Maths</span></button><button class="tiny" data-act="nothanks">No thanks</button>`);
    return;
  }
  results();
}

let result = null;
async function results() {
  const won = f.over === 'won';
  result = { coins: f.coins + (won ? 15 + f.done * 2 : f.shift ? f.done * 3 : 0), doubled: false };
  save.saved += f.saved;
  let html = '';
  if (f.shift) {
    const best = f.done > save.long;
    save.long = Math.max(save.long, f.done);
    snd.sfx('fanfare');
    html = `<p class="kicker">The Long Shift</p><h2>${f.done} job${f.done === 1 ? '' : 's'} done!</h2><p class="say">${best ? 'Your best shift yet!' : `Your best is ${save.long}.`} ${f.saved ? `You helped ${f.saved} ${f.saved === 1 ? 'of them' : 'people and animals'}.` : ''}</p>`;
  } else if (won) {
    const m = MISSIONS[mission - 1], had = starsOf(mission);
    const got = 1 | (f.bumps <= 1 ? 2 : 0) | (goalMet(m.goal, f) ? 4 : 0);
    const fresh = countStars(had | got) - countStars(had);
    result.coins += fresh * 15;
    save.missions[mission] = had | got;
    if (storm) save.storm[mission] = 1;
    delete save.lost[mission];
    const ms = Math.round(f.time * 1000), quick = !save.times[mission] || ms < save.times[mission];
    if (quick) save.times[mission] = ms;
    snd.sfx('fanfare'); snd.say(mission === 20 && progress.level < 20 ? 'You cooled the volcano!' : 'Mission complete!');
    html = `<p class="kicker">Mission ${mission}${storm ? ' in a storm' : ''}</p><h2>Mission complete!</h2>
      <div class="bigstars">${[1, 2, 4].map((b, i) => `<i class="${got & b ? 'got' : ''}" style="animation-delay:${0.15 + i * 0.25}s">★</i>`).join('')}</div>
      <ul class="goals"><li class="${got & 2 ? 'got' : ''}"><i>★</i> Bumped into ${f.bumps} thing${f.bumps === 1 ? '' : 's'}</li><li class="${got & 4 ? 'got' : ''}"><i>★</i> ${goalText(m.goal)}</li></ul>
      <p class="say">Time: ${clock(f.time)}${quick ? ' <b>Your quickest!</b>' : ''} · Score: ${f.score}</p>`;
  } else {
    save.lost[mission] = Math.min(9, (save.lost[mission] || 0) + 1);
    snd.say('Good try!');
    html = `<p class="kicker">Mission ${mission}</p><h2>Good try!</h2><p class="say">You did ${f.done} of ${f.total}. The way will be a little clearer next time.</p>`;
  }
  save.coins += result.coins;
  store();
  result.html = html; result.won = won;
  drawResult();
  if (won && !f.shift) {
    const r = await HUB.finish(mission);
    if (r) { progress = { level: r.level, leftToday: r.leftToday }; if (result) drawResult(true); }
  }
}
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function drawResult(again = false) {
  if (screen !== 'fly' || !result || busy) return;
  const next = mission + 1;
  const offer = result.coins > 0 && !result.doubled && !result.asked;
  const canNext = !f.shift && result.won && next <= 20 && isOpen(next);
  if (again && offer) return; // the offer is showing: the buttons come after it
  card(`${result.html}<p class="purse">🪙 ${result.doubled ? `${result.coins} × 2 = ${result.coins * 2}` : `+${result.coins}`}</p>
    ${offer ? `<button class="maths huge" data-act="double" data-first><b>🪙 Double coins!</b><span>Maths</span></button><button class="tiny" data-act="nodouble">No thanks</button>`
    : `<div class="btns"><button class="btn" data-act="map">Map</button><button class="btn" data-act="hangar">🚁 Hangar</button><button class="btn${canNext ? '' : ' main'}" data-act="again" ${canNext ? '' : 'data-first'}>Fly again</button>${canNext ? `<button class="btn main" data-mission="${next}" data-first>Mission ${next} ▶</button>` : ''}</div>`}`);
}

// ---------------------------------------------------------------- the hud

const last = {};
const put = (id, key, v, how) => { if (last[id + key] !== v) { last[id + key] = v; how($(id), v); } };
const text = (n, v) => { n.innerHTML = v; };
const JOB = { fire: '🔥', drop: '📦', rings: '⭕', land: '🅷', blaze: '🔥' };

function drawHud(fresh) {
  if (fresh) for (const k in last) delete last[k];
  put('hearts', '', `${f.hearts}/${f.maxHearts}`, (n) => { n.innerHTML = '<i class="on">♥</i>'.repeat(Math.max(0, f.hearts)) + '<i>♥</i>'.repeat(Math.max(0, f.maxHearts - f.hearts)); });
  put('fuel', 'w', Math.round(f.fuel), (n, v) => { n.firstElementChild.style.width = `${v}%`; n.classList.toggle('low', v < 30); });
  put('coins', '', f.coins, (n, v) => text(n, `🪙 ${v}`));
  put('combo', '', f.combo, (n, v) => { text(n, v > 1 ? `Combo ×${v}` : ''); });
  const jobs = f.shift ? `<span class="job on">🌙 ${f.done} done</span>` : f.m.jobs.map((j, i) => {
    const all = j.kind === 'blaze' ? j.hp : j.n || 1;
    const t = f.target();
    const left = i < f.jobAt ? 0 : i > f.jobAt ? all : j.kind === 'blaze' ? (t && t.hp) || all : f.jobLeft;
    const icon = j.kind === 'winch' ? FACE[j.who[0]] : JOB[j.kind];
    return `<span class="job${i === f.jobAt ? ' on' : ''}${left ? '' : ' done'}">${icon} ${left ? `${all - left}/${all}` : '✓'}</span>`;
  }).join('');
  put('jobs', '', jobs, text);
  if (f.chase !== null) { show('chase', f.job?.kind === 'rings'); put('chase', '', Math.round(f.chase / 3), (n, v) => { n.lastElementChild.style.width = `${Math.min(100, v * 1.4)}%`; n.classList.toggle('near', v < 26); }); } else show('chase', false);
  const tip = f.tip();
  let words = tip.text;
  if (tip.go) words += touch ? '' : ' Press Space';
  put('tip', '', words, text); put('tip', 'go', tip.go, (n, v) => n.classList.toggle('go', v));
  const water = f.needsWater;
  put('act', '', f.job?.kind === 'winch' ? 'Winch' : water ? `Drop<small>${'💧'.repeat(f.water) || 'empty'}</small>` : f.job?.kind === 'drop' ? 'Drop<small>📦</small>' : '', text);
  put('act', 'go', tip.go, (n, v) => n.classList.toggle('go', v));
  put('act', 'off', f.job && ['winch', 'fire', 'blaze', 'drop'].includes(f.job.kind), (n, v) => n.classList.toggle('off', !v));
  put('m-hero', '', f.heroUsed ? (f.hero > 0 ? Math.ceil(f.hero) : 'gone') : 'ready', (n, v) => { n.hidden = v === 'gone'; n.disabled = v !== 'ready'; n.classList.toggle('running', typeof v === 'number'); n.innerHTML = v === 'ready' ? `<b>★ Hero Time!</b><span>Maths${touch ? '' : ' (H)'}</span>` : `<b>★ ${v}</b>`; });
  put('m-fuel', '', !f.fuelUsed && f.fuel < 40, (n, v) => { n.hidden = !v; });
  if (f.fuel < 25 && f.time - warned > 6) { warned = f.time; snd.sfx('low'); if (!f.lowSaid) { f.lowSaid = true; snd.say('Low fuel! Catch a red drum.'); } }
  // What is ahead, and how far.
  const t = f.target(), m = $('mark');
  const dz = t ? t.z - f.z : 0;
  const p = t && dz > 45 && t.kind !== 'ring' ? scene.place(t.x, t.kind === 'winch' ? 330 : 170, t.z) : null;
  m.style.opacity = p ? 1 : 0;
  if (p) {
    m.style.transform = `translate(${Math.max(40, Math.min(innerWidth - 40, p.x))}px, ${Math.max(90, p.y - 26)}px)`;
    put('mark', '', `${t.kind === 'winch' ? FACE[t.who] : JOB[t.kind]}|${Math.round(dz / 10) * 10} m`, (n, v) => { const [a, b] = v.split('|'); n.firstElementChild.textContent = a; n.lastElementChild.textContent = b; });
  }
}

// ---------------------------------------------------------------- the controls

const keys = new Set();
const stick = { x: 0, y: 0, id: null };
let acting = false, turbo = false;
const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'act', ShiftLeft: 'fast', ShiftRight: 'fast' };
window.addEventListener('keydown', (e) => {
  snd.wake();
  if (screen !== 'fly' || !$('cover').hidden || held) { if (e.code === 'Escape' && $('cover').hidden === false && $('card').querySelector('[data-act=resume]')) act('resume'); return; }
  const k = KEY[e.code];
  if (k) { keys.add(k); e.preventDefault(); } else if (e.code === 'KeyH') act('hero'); else if (e.code === 'KeyP' || e.code === 'Escape') act('pause');
});
window.addEventListener('keyup', (e) => { const k = KEY[e.code]; if (k) keys.delete(k); });
window.addEventListener('blur', () => { keys.clear(); acting = turbo = false; });

const knob = $('stick');
function stickAt(e) {
  const r = knob.getBoundingClientRect(), R = r.width / 2;
  let x = (e.clientX - r.left - R) / (R * 0.72), y = -(e.clientY - r.top - R) / (R * 0.72);
  const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; }
  const soft = (v) => (Math.abs(v) < 0.12 ? 0 : v);
  stick.x = soft(x); stick.y = soft(y);
  knob.firstElementChild.style.transform = `translate(${x * R * 0.55}px, ${-y * R * 0.55}px)`;
}
knob.addEventListener('pointerdown', (e) => { e.preventDefault(); snd.wake(); stick.id = e.pointerId; knob.setPointerCapture(e.pointerId); stickAt(e); });
knob.addEventListener('pointermove', (e) => { if (e.pointerId === stick.id) stickAt(e); });
const letGo = (e) => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; knob.firstElementChild.style.transform = ''; };
knob.addEventListener('pointerup', letGo); knob.addEventListener('pointercancel', letGo);
const press = (b, set) => {
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); snd.wake(); set(true); b.classList.add('down'); try { b.setPointerCapture(e.pointerId); } catch { /* a made-up tap */ } });
  for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { set(false); b.classList.remove('down'); });
};
press($('act'), (v) => { acting = v; });
press($('turbo'), (v) => { turbo = v; });
document.addEventListener('contextmenu', (e) => e.preventDefault());

let auto = null; // the test pilot
const input = () => (auto ? auto(f) : {
  bx: Math.max(-1, Math.min(1, stick.x + (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0))),
  by: Math.max(-1, Math.min(1, stick.y + (keys.has('u') ? 1 : 0) - (keys.has('d') ? 1 : 0))),
  act: acting || keys.has('act'),
  fast: turbo || keys.has('fast'),
});

// ---------------------------------------------------------------- buttons

async function act(a) {
  if (busy) return;
  snd.sfx('click');
  if (a === 'home') HUB.send({ type: 'home' });
  else if (a === 'goals') HUB.send({ type: 'goals' });
  else if (a === 'sound') { snd.setOn(!snd.isOn()); drawSound(); HUB.send({ type: 'sound', on: snd.isOn() }); }
  else if (a === 'prev' || a === 'next') { landAt = Math.max(0, Math.min(4, landAt + (a === 'next' ? 1 : -1))); drawMap(); }
  else if (a === 'map') { result = null; goMap(mission ? MISSIONS[mission - 1].land : undefined); }
  else if (a === 'shift') briefShift();
  else if (a === 'fly' || a === 'again') { result = null; takeOff(); }
  else if (a === 'stormfly') { storm = true; takeOff(); }
  else if (a === 'hangar') { const from = $('card').querySelector('[data-act=fly]') ? (mission ? () => brief(mission) : briefShift) : result ? () => drawResult() : closeCard; if (!$('card').querySelector('.helis')) hangarBack = from; hangar(); }
  else if (a === 'hangarback') { if (screen === 'map') drawMap(); hangarBack?.(); }
  else if (a === 'pause' && screen === 'fly' && $('cover').hidden && !f.over) card(`<h2>Paused</h2><p class="say">${mission ? MISSIONS[mission - 1].brief : 'Keep doing jobs for as long as you can.'}</p><p class="keys">Fly: ${touch ? 'the round stick' : 'arrow keys or W A S D'}. ${touch ? 'Big button' : 'Space'}: winch or drop. ${touch ? 'Turbo button' : 'Shift'}: go faster, but it drinks fuel.</p><div class="btns"><button class="btn" data-act="map">Leave</button><button class="btn" data-act="again">Start again</button><button class="btn main" data-act="resume" data-first>Carry on</button></div>`);
  else if (a === 'resume') { closeCard(); lastT = performance.now(); }
  else if (a === 'hero' && f && !f.over && !f.heroUsed) { if (await maths('boost')) { f.heroTime(); snd.say('Hero Time!'); } else f.heroUsed = true; }
  else if (a === 'fuelup' && f && !f.over && !f.fuelUsed) { if (await maths('fuel')) f.refuel(); else f.fuelUsed = true; }
  else if (a === 'revive') { if (await maths('revive')) { closeCard(); over = null; f.revive(); snd.say('Back in the air!'); } else { f.reviveUsed = true; results(); } }
  else if (a === 'nothanks') { f.reviveUsed = true; results(); }
  else if (a === 'double') { const r = result; if (await maths('bonus')) { r.doubled = true; save.coins += r.coins; store(); snd.sfx('buy'); } r.asked = true; if (result === r) drawResult(); }
  else if (a === 'nodouble') { result.asked = true; drawResult(); }
}
document.addEventListener('click', (e) => {
  snd.wake();
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  if (b.dataset.act) act(b.dataset.act);
  else if (b.dataset.mission) { snd.sfx('click'); result = null; if (screen !== 'map') goMap(MISSIONS[b.dataset.mission - 1].land); brief(Number(b.dataset.mission)); }
  else if (b.dataset.heli) { save.heli = b.dataset.heli; store(); snd.sfx('buy'); hangar(); }
  else if (b.dataset.get) getHeli(b.dataset.get);
  else if (b.dataset.buy) buyUpgrade(b.dataset.buy);
});

// ---------------------------------------------------------------- the hub

HUB.on.pause = (m) => { hold('hub', m.on === true); lastT = performance.now(); };
HUB.on.sound = (m) => { snd.setOn(m.on === true); drawSound(); };
HUB.on.maths = (m) => { $('goals').textContent = `Goals · maths ${m.done}/${m.of}`; };
HUB.on.progress = (m) => { const first = !progress.known; progress = { level: m.level, leftToday: m.leftToday, known: true }; if (screen === 'map') { if (first) landAt = Math.min(4, Math.floor(Math.min(19, m.level) / 4)); drawMap(); } };
document.addEventListener('visibilitychange', () => { hold('away', document.hidden); if (document.hidden && f && !f.over && $('cover').hidden) act('pause'); });

// ---------------------------------------------------------------- the clock

let lastT = performance.now(), left = 0;
const STEP = 1 / 60;
function tick(dt) {
  if (screen === 'fly' && f) {
    const still = held > 0 || !$('cover').hidden;
    if (!still) {
      left = Math.min(0.1, left + dt);
      while (left >= STEP) { f.step(STEP, input()); left -= STEP; }
      snd.rotor(f.over ? -1 : f.speed / 60);
      if (f.over && over === null) over = 1.5;
      if (over !== null && over > 0) { over -= dt; if (over <= 0) { over = 0; ended(); } }
    }
    if (!holds.has('hub') && !holds.has('maths')) scene.draw(f, still ? 0 : dt);
    drawHud();
  }
}
let stopped = false;
function frame(now) {
  if (!stopped) {
    const dt = Math.min(0.1, (now - lastT) / 1000);
    lastT = now;
    if (dt > 0 && document.visibilityState === 'visible' && screen === 'fly') scene.watch(dt * 1000);
    tick(dt);
  }
  requestAnimationFrame(frame);
}

if (/[?&]debug/.test(location.search) || sessionStorage.getItem('ember-test') === '1') {
  window.__ember = { get f() { return f; }, save, scene, brief, act, goMap, set auto(v) { auto = v; }, set stopped(v) { stopped = v; }, tick, setProgress(p) { progress = p; goMap(); }, begin(m) { mission = m; storm = false; takeOff(); } };
}
goMap();
show('loading', false);
HUB.send({ type: 'ready' });
requestAnimationFrame(frame);
void TUNE;
