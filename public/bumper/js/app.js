/**
 * Bumper Car Battle: the fairground (choosing a battle), drivers, the garage, the Bash-a-thon, the controls and the play loop.
 * Rules are in engine.js, battles and prices in data.js, drawing in draw.js. The hub page says which battles are done (HUB progress);
 * stars, coins and drivers are in the pupil's own save, the localStorage key `bumper.save`.
 */
import { BATTLES, BOSSES, COLOURS, DRIVERS, ENDLESS_FROM, FACES, KIND_LINE, LAST, POWERS, UPGRADES, WORLDS, upgradeMod } from './data.js';
import { createStage } from './draw.js';
import { Battle } from './engine.js';
import { createFx } from './fx.js';
import { HUB } from './hub.js';
import { STEP, clamp } from './sim.js';
import { Soundtrack } from './sound.js';

const $ = (id) => document.getElementById(id), KEY = 'bumper.save', SUPER_AFTER = 5, DAY_PRIZE = 60;
const sound = new Soundtrack(), art = {}, fx = createFx(), held = new Set(), stick = { id: null, x: 0, y: 0, on: false };
const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'boost', ShiftLeft: 'boost', ShiftRight: 'boost', Enter: 'boost' };
const fresh = () => ({ stars: {}, coins: 0, up: {}, cars: ['pup'], driver: 'pup', colour: COLOURS[0], tries: {}, times: {}, splashes: 0, bestBash: 0, longest: 0, starTotal: 0, bashDay: '', told: {} });
const load = () => { try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return fresh(); } };
const save = load();
if (!DRIVERS[save.driver]) save.driver = 'pup';
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* a private window: play on */ } HUB.send({ type: 'dirty' }); };
const state = { mode: 'loading', level: HUB.alone ? LAST : 0, leftToday: HUB.alone ? null : 0, B: null, n: 1, run: null, paused: false, time: 0 };
const debug = new URLSearchParams(location.search).has('debug') || sessionStorage.getItem('bumper-test') === '1';
const stage = createStage($('canvas'), art, fx);
fx.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------- pictures

const where = (key) => { const cut = key.indexOf('-'), kind = key.slice(0, cut), id = key.slice(cut + 1); return kind === 'floor' || kind === 'around' ? `art/rinks/${key}.webp` : `art/${kind}s/${id}.webp`; };
const loading = {};
const want = (key) => (loading[key] ||= new Promise((done) => { const im = new Image(); im.onload = () => { art[key] = im; done(true); }; im.onerror = () => done(false); im.src = where(key); }));
/** An <img>; a missing face becomes a little keyboard picture, anything else just isn't shown. */
const pic = (key, cls = '') => key.startsWith('head-') ? `<img class="${cls}" src="${where(key)}" alt="" onerror="this.outerHTML='<i class=\\'face ${cls}\\'>${FACES[key.slice(5)]}</i>'" />` : `<img class="${cls}" src="${where(key)}" alt="" onerror="this.style.visibility='hidden'" />`;
const picturesFor = (B) => Promise.all([`floor-${B.world + 1}`, `around-${B.world + 1}`, ...Object.keys(DRIVERS).map((h) => `head-${h}`), ...(B.boss ? [`head-${B.boss.head}`] : []), ...['glove', 'star', 'crown', 'post', 'rock'].map((k) => `item-${k}`)].map(want));

// ---------------------------------------------------------------- screens and cards

const letGo = () => { held.clear(); stick.on = false; stick.id = null; stick.x = stick.y = 0; drawStick(); $('boost').classList.remove('held'); };
const screen = (mode) => { state.mode = mode; $('map').hidden = mode !== 'map'; $('arena').hidden = mode !== 'play'; $('loading').hidden = mode !== 'loading'; letGo(); };
/** A card over the game. buttons: [words, what it does, look]; looks: 'go' (main), 'gold' (big, glowing), 'small'. */
function card(html, buttons, look = 'narrow') {
  letGo();
  const box = $('card'), row = document.createElement('div');
  box.className = look; box.innerHTML = html; box.scrollTop = 0; row.className = 'row';
  for (const [words, act, kind] of buttons) { const b = document.createElement('button'); b.className = kind || 'plain'; b.innerHTML = words; b.onclick = () => { sound.unlock(); sound.fx('tap'); act(b); }; row.append(b); }
  box.append(row); $('cover').hidden = false; state.paused = true;
  (row.querySelector('.gold') || row.querySelector('.go') || row.querySelector('button'))?.focus({ preventScroll: true });
}
const uncard = () => { $('cover').hidden = true; $('card').innerHTML = ''; state.paused = false; letGo(); };
const starRow = (bits, cls = '') => `<span class="stars ${cls}" aria-label="${[1, 2, 4].filter((b) => bits & b).length} stars">${[1, 2, 4].map((b) => `<i class="${bits & b ? 'on' : ''}">★</i>`).join('')}</span>`;
const starCount = () => Object.values(save.stars).reduce((n, b) => n + [1, 2, 4].filter((x) => b & x).length, 0);
const coin = '<i class="coin"></i>', today = () => new Date().toLocaleDateString('en-CA');
/** One maths question. False if one is already up. */
async function askMaths(kind) { if (state.asking) return false; state.asking = true; const right = await HUB.maths(kind); state.asking = false; letGo(); return right; }
const each = (name, act) => $('card').querySelectorAll(`[data-${name}]`).forEach((b) => (b.onclick = () => { sound.unlock(); act(b.dataset[name], b); }));

// ---------------------------------------------------------------- the fairground

const isOpen = (n) => n <= state.level || (n === state.level + 1 && n <= LAST && (state.leftToday === null || state.leftToday > 0));
let shown = 0;
function map(stay = false) {
  screen('map'); state.B = null; sound.music('menu');
  const next = Math.min(LAST, state.level + 1);
  $('fair').innerHTML = WORLDS.map((w, i) => {
    const known = i * 4 < next, beaten = state.level >= i * 4 + 4;
    const fights = BATTLES.slice(i * 4, i * 4 + 4).map((b) => {
      const done = b.n <= state.level, open = isOpen(b.n), later = b.n === state.level + 1 && !open;
      return `<button class="fight ${done ? 'done' : open ? 'next' : 'shut'}${b.kind === 'boss' ? ' boss' : ''}" data-n="${b.n}" ${open ? '' : 'disabled'}><span class="n">${done || open ? b.n : later ? '🌙' : '🔒'}</span><b>${done || open ? b.name : later ? 'Tomorrow' : '???'}</b>${done ? starRow(save.stars[b.n] || 1) : open ? '<small>Play!</small>' : ''}</button>`;
    }).join('');
    return `<article class="rink" data-world="${i}"><h2><span>${i + 1}</span>${known ? w.name : 'Coming up…'}</h2><div class="dish ${known ? '' : 'shut'} ${beaten ? 'happy' : ''}" style="--floor:url('${known ? where(`floor-${i + 1}`) : ''}');--tile:${w.tile[0]};--rim:${w.rim[0]};--rim2:${w.rim[1]}">${pic(`head-boss-${i + 1}`)}${beaten ? `<p>${BOSSES[i].name} is your friend!</p>` : ''}</div><div class="four">${fights}</div></article>`;
  }).join('') + '<button class="arrow l" aria-label="Back one rink">◀</button><button class="arrow r" aria-label="Next rink">▶</button>';
  const fair = $('fair'), cards = [...fair.querySelectorAll('.rink')];
  // The arrows sit outside the sliding part.
  $('map').querySelectorAll(':scope > .arrow').forEach((a) => a.remove());
  fair.querySelectorAll('.arrow').forEach((a) => { $('map').append(a); a.onclick = () => { sound.unlock(); sound.fx('tap'); slide(shown + (a.classList.contains('l') ? -1 : 1), true); }; });
  const slide = (i, smooth) => { const at = cards[clamp(i, 0, 7)]; fair.scrollTo({ left: at.offsetLeft - (fair.clientWidth - at.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'instant' }); };
  const seen = () => { const mid = fair.scrollLeft + fair.clientWidth / 2; shown = cards.reduce((best, c, i) => (Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(cards[best].offsetLeft + cards[best].offsetWidth / 2 - mid) ? i : best), 0); $('map').style.setProperty('--scene', `url('${where(`around-${shown + 1}`).replace('.webp', '-800.webp')}')`); $('map').querySelector('.arrow.l').hidden = shown === 0; $('map').querySelector('.arrow.r').hidden = shown === 7; };
  fair.onscroll = seen; slide(stay ? shown : (next - 1) >> 2, false); seen();
  fair.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => { sound.unlock(); sound.fx('tap'); ready(Number(b.dataset.n)); }));
  $('purse').innerHTML = `${coin}${save.coins}`; $('purse').setAttribute('aria-label', `${save.coins} coins`); drawSound();
  const left = state.leftToday, bash = state.level >= ENDLESS_FROM;
  $('today').textContent = state.level >= LAST ? 'You are the Bumper Champion! Can you get all 96 stars?' : left === null ? '' : left > 0 ? `${left} new ${left === 1 ? 'battle' : 'battles'} to open today` : `New battles tomorrow! Play any battle again${bash ? ', or try the Bash-a-thon' : ''}.`;
  $('today').hidden = !$('today').textContent;
  const car = Object.entries(DRIVERS).some(([k, d]) => !save.cars.includes(k) && state.level >= d.after), buy = Object.entries(UPGRADES).some(([k, u]) => (u.costs[save.up[k] || 0] ?? Infinity) <= save.coins);
  $('drivers').innerHTML = `${pic(`head-${save.driver}`)}<span>Drivers</span>${car ? '<em>!</em>' : ''}`;
  $('garage').innerHTML = `<i class="ico" aria-hidden="true">🔧</i><span>Garage</span>${buy ? '<em>!</em>' : ''}`;
  $('bash').innerHTML = `<i class="ico" aria-hidden="true">${bash ? '💥' : '🔒'}</i><span>Bash-a-thon<small>${!bash ? `After battle ${ENDLESS_FROM}` : save.bestBash ? `Best: ${save.bestBash}` : 'New!'}</small></span>`; $('bash').disabled = !bash;
  settle();
}
/** A battle won but never counted (the internet was away): tell the hub again. */
async function settle() {
  const n = state.level + 1; if (HUB.alone || state.settling || n > LAST || !save.stars[n]) return;
  state.settling = true; const r = await HUB.finish(n); state.settling = false;
  if (r && r.counted && state.mode === 'map' && $('cover').hidden) map();
}
HUB.on.progress = (m) => { const was = state.level, left = state.leftToday; state.level = m.level; state.leftToday = m.leftToday; if (state.mode === 'map' && $('cover').hidden && (was !== m.level || left !== m.leftToday)) map(); };
HUB.on.pause = (m) => { state.hubPause = m.on === true; sound.hush(state.hubPause); if (state.hubPause) letGo(); };
HUB.on.maths = (m) => { $('goals').innerHTML = `Goals<span class="dots" aria-hidden="true">${Array.from({ length: m.of }, (_, i) => `<i class="${i < m.done ? 'on' : ''}"></i>`).join('')}</span>`; $('goals').setAttribute('aria-label', `Goals. ${m.done} of ${m.of} maths questions done in this set`); };
HUB.on.sound = (m) => { sound.mute(m.on === true); drawSound(); };
const drawSound = () => { $('sound').textContent = sound.on ? '🔊' : '🔇'; $('sound').setAttribute('aria-label', sound.on ? 'Sound on' : 'Sound off'); };
const flipSound = () => { sound.unlock(); sound.mute(!sound.on); HUB.send({ type: 'sound', on: sound.on }); drawSound(); };

// ---------------------------------------------------------------- drivers and the garage

function drivers() {
  const list = Object.entries(DRIVERS).map(([k, d]) => {
    const mine = save.cars.includes(k), on = save.driver === k, can = state.level >= d.after;
    return `<li class="${on ? 'on' : ''}">${pic(`head-${k}`, mine || can ? '' : 'dark')}<b>${mine || can ? d.name : '???'}</b><small>${mine || can ? d.line : `Win battle ${d.after}`}</small>${on ? '<b class="full">Driving</b>' : mine ? `<button class="plain" data-pick="${k}">Pick</button>` : can ? `<button class="gold" data-win="${k}">Unlock <small>Maths</small></button>` : '<b>🔒</b>'}</li>`;
  }).join('');
  const top = $('card').scrollTop, same = !$('cover').hidden;
  card(`<h2>Who is driving?</h2><div class="paints" role="group" aria-label="Car colour">${COLOURS.map((c, i) => `<button data-paint="${c}" class="${c === save.colour ? 'on' : ''}" style="background:${c}" aria-label="Colour ${i + 1}"></button>`).join('')}</div><ul class="squad">${list}</ul>`, [['Done', () => { uncard(); map(true); }, 'go']], 'wide');
  if (same) $('card').scrollTop = top;
  each('paint', (c) => { save.colour = c; keep(); sound.fx('tap'); drivers(); });
  each('pick', (k) => { save.driver = k; keep(); sound.fx('power'); drivers(); });
  each('win', async (k) => { if (state.asking) return; if (await askMaths('car')) { save.cars.push(k); save.driver = k; keep(); sound.fx('super'); } drivers(); });
}
const ICONS = { engine: '⚙️', bumper: '💥', weight: '🏋️', grip: '🛞', rocket: '🚀' };
function garage() {
  const rows = Object.entries(UPGRADES).map(([k, u]) => {
    const at = save.up[k] || 0, cost = u.costs[at];
    return `<li><img src="${where(`item-${k}`)}" alt="" onerror="this.outerHTML='<i class=ico>${ICONS[k]}</i>'" /><div><b>${u.name}</b><small>${u.each}</small><span class="pips">${u.costs.map((_, i) => `<i class="${i < at ? 'on' : ''}"></i>`).join('')}</span></div>${cost === undefined ? '<b class="full">Full!</b>' : `<button data-up="${k}" class="${cost <= save.coins ? 'go' : 'plain'}" ${cost <= save.coins ? '' : 'disabled'}>${coin}${cost}</button>`}</li>`;
  });
  card(`<h2>Garage</h2><p>${coin}<b>${save.coins}</b> coins. Make your car even better!</p><p class="tiny">Each upgrade: one maths question</p><ul class="shop">${rows.join('')}</ul>`, [['Done', () => { uncard(); map(true); }, 'go']], 'wide');
  each('up', async (k) => {
    const at = save.up[k] || 0, cost = UPGRADES[k].costs[at], shop = $('card').querySelector('.shop');
    // One maths question first. Wrong or "Not now" spends nothing.
    if (state.asking || !(cost <= save.coins) || !(await askMaths('upgrade')) || cost > save.coins || (save.up[k] || 0) !== at) return;
    save.coins -= cost; save.up[k] = at + 1; keep(); sound.fx('buy');
    if (shop.isConnected) garage();
  });
}

// ---------------------------------------------------------------- a battle

const mods = () => { const m = upgradeMod(save.up), d = DRIVERS[save.driver].mod; for (const [k, v] of Object.entries(d)) m[k] = k === 'ring' ? v : (m[k] || 1) * v; return m; };
/** The card before a battle: what to do, and the lucky start. */
function ready(n) {
  if (!isOpen(n)) return;
  const b = BATTLES[n - 1], w = WORLDS[b.world], boss = b.kind === 'boss' ? BOSSES[b.boss] : null;
  state.n = n; warm(n);
  if (n === 1 && !save.stars[1]) return start(n); // the very first go: straight in
  const had = save.stars[n] || 0, third = b.kind === 'last' || b.kind === 'team' ? 'Never fall in' : 'Fall in once at most';
  const goals = `<ul class="how"><li class="${had & 1 ? 'on' : ''}">Win</li><li class="${had & 2 ? 'on' : ''}">${b.spare ? `Win with ${b.spare} seconds left` : `Splash ${b.bumps} ${b.bumps === 1 ? 'car' : 'cars'}`}</li><li class="${had & 4 ? 'on' : ''}">${third}</li></ul>`;
  const face = boss ? `<div class="vs">${pic(`head-${save.driver}`)}<b>VS</b>${pic(`head-boss-${b.boss + 1}`)}</div><p>“${boss.line}”</p>` : '';
  card(`${face}<h2>${b.name}</h2><p><b>${KIND_LINE[b.kind](b)}</b></p>${n % 4 === 1 || !had ? `<p class="news">${w.tip}</p>` : ''}${goals}`, [
    ['★ Lucky start! <small>One maths question to start with a power-up</small>', async (el) => { if (state.asking) return; el.disabled = true; const right = await askMaths('lucky'); uncard(); start(n, right ? 'yes' : ''); }, 'gold'],
    ['Start!', () => { uncard(); start(n); }, 'go'], ['Back', () => { uncard(); map(true); }, 'small'],
  ]);
}
const warm = (n) => { const w = n ? BATTLES[n - 1].world : 0; want(`floor-${w + 1}`); want(`around-${w + 1}`); };
async function start(n, lucky) {
  const kinds = ['big', 'glove', 'bubble', 'rocket'], power = lucky ? kinds[Math.floor(Math.random() * kinds.length)] : null;
  state.n = n; state.run = { superUsed: false, rescued: false, count: 3.2, over: 0, taught: n === 1 && !save.stars[1] ? 0 : 9, power, combo: 0, comboT: 0, mood: '' };
  fx.clear();
  state.B = new Battle(n, { mod: mods(), head: save.driver, colour: save.colour, help: n ? Math.min(3, save.tries[n] || 0) : 0 });
  screen('loading');
  await Promise.race([picturesFor(state.B), new Promise((r) => setTimeout(r, 6000))]);
  if (state.mode !== 'loading') return;
  screen('play'); stage.resize(); stage.look(state.B, true); hud(true); state.last = 0;
  sound.music(state.B.boss ? 'boss' : 'battle');
}
let noticeT = 0;
function say(words, secs = 1.6) { $('notice').textContent = words; $('notice').classList.add('on'); noticeT = secs; }

const CHEERS = ['', 'SPLASH!', 'DOUBLE SPLASH!', 'TRIPLE SPLASH!', 'MEGA SPLASH!', 'UNSTOPPABLE!'];
const MOVES = { charge: 'Look out!', triple: 'Look out!', wave: 'Find the gap!', slam: 'Jump away!', balls: 'Dodge!', rocks: 'Watch the floor!', gust: 'Hold on!', call: 'Helpers!' };
/** Turns what happened into sound, sparks and words. */
function happen(B) {
  const r = state.run;
  for (const e of B.events) {
    const c = e.car, v = c && (c.v ||= { sq: 0, sqa: 0, flash: 0, pop: 0 });
    switch (e.k) {
      case 'hit': {
        fx.sparks(e.x, e.y, e.nx, e.ny, e.power); for (const q of [e.a, e.b]) { q.v ||= { sq: 0, sqa: 0, flash: 0, pop: 0 }; q.v.sq = Math.min(1, e.power / 11); q.v.sqa = Math.atan2(e.ny, e.nx); if (e.power > 7) q.v.flash = 1; }
        if (e.power > 7) { if (e.me) { fx.bonk(e.x, e.y, e.power, e.power > 13 ? 'KABOOM!' : 'BONK!'); fx.shake(Math.min(0.8, e.power / 18)); state.freeze = e.power > 11 ? 0.07 : 0; if (e.power > 11) navigator.vibrate?.(30); } }
        if (e.me || e.power > 6) sound.fx(e.me && e.power > 11 ? 'bigbonk' : 'bonk', e.me ? e.power : e.power * 0.5); break;
      }
      case 'boost': fx.puff(c.x - Math.cos(c.a), c.y - Math.sin(c.a), 6, '#fff', 2.4); if (c.me) sound.fx('boost'); break;
      case 'fall': {
        const me = e.by === B.me; r.splash = [...(r.splash || []), { t: 0.5, x: c.x + c.vx * 0.35, y: c.y + c.vy * 0.35 }]; sound.fx('fall');
        if (c.me) { say(B.me.lives < 0 ? 'Splash!' : 'Back you go!', 1.2); fx.shake(0.5); }
        else if (me) { save.splashes++; r.combo = r.comboT > 0 ? r.combo + 1 : 1; r.comboT = 4; fx.popup(r.combo > 1 ? CHEERS[Math.min(5, r.combo)] : 'SPLASH!', c.x, c.y, '#ffe14a', 1 + r.combo * 0.12); sound.fx('ko'); if (r.combo === 2) sound.say('Double splash!'); else if (r.combo === 3) sound.say('Triple splash!'); else if (r.combo > 3) sound.say('Unstoppable!'); }
        else if (e.by && !c.boss) fx.popup('Splash!', c.x, c.y, '#fff', 0.6); break;
      }
      case 'heart': fx.confetti(c.x, c.y, 40); say(c.hearts > 0 ? `${c.name} got soaked!` : '', 1.6); break;
      case 'land': fx.ring(c.x, c.y, 0.3, 1.8, 0.5, '#fff', 4); v.pop = 1; break;
      case 'ring': fx.popup('SAVED!', c.x, c.y, '#8ee02a', 0.9); if (c.me) sound.fx('boing'); break;
      case 'crumble': sound.fx('crumble'); fx.shake(0.4); for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.283, q = e.to + Math.random() * (e.from - e.to); fx.debris(Math.cos(a) * q, Math.sin(a) * q, a, B.floor.tile[i & 1]); } break;
      case 'post': (B.pings ||= new Map()).set(e.p, 1); fx.ring(e.x, e.y, 0.5, 1.5, 0.35, '#fff', 4); if (c.me || e.power > 4) sound.fx('ping'); break;
      case 'jelly': B.wob = { a: e.a, k: 1 }; if (c.me || e.power > 5) sound.fx('boing'); break;
      case 'watch': if (!B.boss) sound.fx('warn'); break;
      case 'rock': sound.fx('rock'); fx.shake(0.35); fx.puff(e.x, e.y, 12, '#cbb6a8', 3.4); fx.ring(e.x, e.y, 0.4, 2.4, 0.5, '#ffb35c', 6); break;
      case 'slam': sound.fx('rock'); fx.shake(0.7); fx.ring(e.x, e.y, 0.6, 3.6, 0.5, '#fff', 8); fx.puff(e.x, e.y, 16, '#fff', 4); break;
      case 'windy': say('A gust is coming!', 1.3); sound.fx('warn'); break;
      case 'gust': sound.fx('wind'); break;
      case 'flip': say('Round the other way!', 1.2); break;
      case 'warp': fx.ring(e.from.x, e.from.y, 0.2, 1.6, 0.4, '#7df5ff', 5); fx.ring(e.to.x, e.to.y, 0.2, 1.8, 0.5, '#7df5ff', 5); if (c.me) sound.fx('warp'); break;
      case 'power': fx.confetti(c.x, c.y, 10, 4, 5); if (c.me) { say(POWERS[e.kind].name, 1.4); sound.fx('power'); if (e.kind === 'big') sound.say('Big car!'); } break;
      case 'super': fx.confetti(c.x, c.y, 50); say('SUPER BUMPER!', 1.8); sound.fx('super'); sound.say('Super bumper!'); v.pop = 1; break;
      case 'star': fx.popup('+1', e.x, e.y, '#ffe14a', 0.7); if (c.me) sound.fx('star'); break;
      case 'crown': say(c.me ? 'You have the crown!' : `${c.name} has the crown!`, 1.3); sound.fx(c.me ? 'power' : 'warn'); break;
      case 'slip': fx.popup('Slip!', c.x, c.y, '#c9f3ff', 0.7); break;
      case 'ball': case 'waved': fx.bonk(e.x ?? c.x, e.y ?? c.y, 7, 'BOP!'); sound.fx('bonk', 9); if (c.me) fx.shake(0.3); break;
      case 'tell': if (r.mood !== e.move || Math.random() < 0.4) say(MOVES[e.move], 0.8); r.mood = e.move; sound.fx('growl'); break;
      case 'dizzy': say('Dizzy! Boost!', 2); sound.fx('dizzy'); sound.say('Now! Boost!'); break;
      case 'rink': say(WORLDS[e.world].name, 2); want(`floor-${e.world + 1}`); want(`around-${e.world + 1}`); break;
      case 'win': case 'lose': r.over = e.k === 'win' ? 1.6 : 1; if (e.k === 'win') { fx.confetti(B.me.x, B.me.y, 90, 9, 12); sound.fx('win'); } else sound.fx('lose'); break;
    }
  }
  B.events.length = 0;
}
const rings = (n) => '🛟'.repeat(Math.max(0, Math.min(6, n)));
function hud(all) {
  const B = state.B, m = B.me, k = B.kind; if (!B) return;
  const lives = m.lives >= 0 && ['last', 'team', 'boss', 'endless'].includes(k) ? rings(m.lives) : '', left = Math.ceil(B.timeLeft), clock = left ? ` · ${left}s` : '', foes = B.cars.filter((c) => c !== m && !c.gone && !(m.team && c.team === m.team));
  const set = (id, words) => { if ($(id).dataset.w !== words) { $(id).dataset.w = words; $(id).textContent = words; } };
  set('lives', lives);
  set('power', m.big > 0 && m.rocket > 0 ? `Super ${Math.ceil(Math.max(m.big, m.rocket))}` : m.big > 0 ? `Big ${Math.ceil(m.big)}` : m.glove > 0 ? 'Glove ready!' : m.rocket > 0 ? `Rocket ${Math.ceil(m.rocket)}` : m.ring ? 'Ring on' : '');
  set('score', k === 'ko' ? `${m.kos} of ${B.goal}${clock}` : k === 'stars' ? `★ ${m.stars} of ${B.goal}${clock}` : k === 'crown' ? `👑 ${Math.floor(m.crownT || 0)} of ${B.goal}${clock}` : k === 'endless' ? `${m.kos} ${m.kos === 1 ? 'splash' : 'splashes'}` : k === 'boss' ? '' : `${foes.length} to go`);
  const top = foes.reduce((a, c) => Math.max(a, k === 'stars' ? c.stars : k === 'crown' ? c.crownT || 0 : 0), 0);
  set('aim', k === 'stars' || k === 'crown' ? (B.t < 5 ? KIND_LINE[k](B.def) : `Best rival: ${Math.floor(top)}`) : B.t < 5 && k !== 'endless' ? KIND_LINE[k](B.def) : k === 'endless' && save.bestBash ? `Your best: ${save.bestBash}` : '');
  $('boss').hidden = !B.boss; if (B.boss && (all || state.hearts !== B.boss.hearts)) { state.hearts = B.boss.hearts; $('boss').innerHTML = `${B.boss.name} ${Array.from({ length: B.boss.max }, (_, i) => `<i class="${i < B.boss.hearts ? '' : 'off'}">❤️</i>`).join('')}`; }
  $('super').hidden = !superReady(); $('boost').style.setProperty('--wait', String(1 - B.cdFrac()));
}
const superReady = () => { const B = state.B, r = state.run; return !!B && !r.superUsed && B.t > SUPER_AFTER && !B.over && !B.me.out && (state.n !== 1 || state.level > 0); };
async function superBumper() {
  const B = state.B; if (state.mode !== 'play' || state.asking || state.paused || !superReady()) return;
  state.run.superUsed = true; const right = await askMaths('super');
  if (state.B !== B || B.over) return;
  B.me.safe = Math.max(B.me.safe, 1); if (right) B.superBumper(); else say('Not this time. Keep bumping!', 1.8);
}

// ---------------------------------------------------------------- the end of a battle

function finished() {
  const B = state.B, r = state.run, n = state.n;
  save.longest = Math.max(save.longest, n ? 0 : Math.round(B.t)); keep();
  if (B.over.won) return won();
  const why = { out: 'You fell in the water!', time: 'Out of time!', stars: 'A rival got all the stars first!', crown: 'A rival wore the crown the longest!', team: 'The Blues won this one!' }[B.over.why];
  const again = () => { save.tries[n] = Math.min(9, (save.tries[n] || 0) + 1); keep(); uncard(); start(n); };
  const done = n ? again : bashEnd, words = n ? 'Try again' : 'Finish';
  const buttons = r.rescued ? [[words, done, 'go']] : [['🛟 Rubber ring! <small>One maths question to get back in</small>', async (b) => {
    if (state.asking) return; b.disabled = true; const right = await askMaths('rescue'); if (state.mode !== 'play') return;
    r.rescued = true; r.over = 0; if (!right) return finished(); uncard(); B.rescue(); say('You are back!', 1.6); sound.fx('super');
  }, 'gold'], [words, done, 'small']];
  if (n) buttons.push(['Rinks', () => { save.tries[n] = Math.min(9, (save.tries[n] || 0) + 1); keep(); uncard(); map(); }, 'small']);
  card(`<div class="hooray">${pic(B.boss ? `head-${B.boss.head}` : `head-${save.driver}`)}</div><h2>Splash!</h2><p>${why}</p>${n && save.tries[n] ? '<p class="tiny">It gets a little easier every time you try.</p>' : ''}`, buttons);
}
/** The golden chest at the end: one maths answer for double coins. */
const chest = (found, after) => [`<span class="chest-row"><i class="chest"></i>Double coins!</span><small>One maths question for ${found} more</small>`, async (b) => { if (state.asking) return; b.disabled = true; const right = await askMaths('prize'); if (right) { save.coins += found; keep(); sound.fx('win'); } after(right); }, 'gold'];
function won() {
  const B = state.B, n = state.n, b = B.def, boss = B.boss?.boss, bits = B.bits(), had = save.stars[n] || 0, first = !had, more = [1, 2, 4].filter((q) => bits & q && !(had & q)).length;
  save.stars[n] = had | bits; save.starTotal = starCount(); delete save.tries[n]; const ms = Math.round(B.t * 1000); save.times[n] = Math.min(save.times[n] || Infinity, ms);
  const found = 10 + B.me.kos * 3 + (first ? 14 + Math.round(n * 0.7) : 0) + more * 8; save.coins += found; keep(); sound.music(null);
  sound.say(n === LAST && first ? 'You are the Bumper Champion!' : boss ? 'What a splash!' : 'You win!');
  const counted = HUB.finish(n); if (HUB.alone) state.level = Math.max(state.level, n);
  const face = `<div class="hooray">${pic(`head-${save.driver}`)}</div>`;
  const show = (doubled) => {
    const next = async (go) => { await Promise.race([counted, new Promise((q) => setTimeout(q, 4000))]); uncard(); go(); };
    const unlocked = first ? Object.entries(DRIVERS).find(([, d]) => d.after === n) : null, rows = [];
    if (n === LAST && first) rows.push(['Hooray!', () => next(party), 'go']);
    else { if (n < LAST) rows.push(['Next battle', () => next(() => (isOpen(n + 1) ? ready(n + 1) : map())), 'go']); rows.push(['Rinks', () => next(() => map()), n < LAST ? 'plain' : 'go'], ['Play again', () => next(() => start(n)), 'plain']); }
    card(`${boss ? `<div class="hooray">${pic(`head-${B.boss.head}`)}</div>` : face}<h2>${boss ? `You beat ${boss.name}!` : 'You win!'}</h2>${boss ? `<p>“${boss.bye}”</p>` : ''}${starRow(bits, 'huge')}<ul class="how"><li class="on">Won</li><li class="${bits & 2 ? 'on' : ''}">${b.spare ? `${b.spare} seconds left` : `Splash ${b.bumps} ${b.bumps === 1 ? 'car' : 'cars'}`}</li><li class="${bits & 4 ? 'on' : ''}">${B.maySlip() ? 'Fell in once at most' : 'Never fell in'}</li></ul><p>${coin}<b>+${found * (doubled ? 2 : 1)}</b> coins${doubled ? ' (doubled!)' : ''}</p>${unlocked ? `<p class="news">New driver: ${unlocked[1].name}! Find them in Drivers.</p>` : ''}${first && n === ENDLESS_FROM ? '<p class="news">New: the Bash-a-thon is open!</p>' : ''}`, rows);
  };
  if (n === 1 && first) return show(false); // the first win stays simple
  card(`${face}<h2>You win!</h2><p>You found ${coin}<b>${found}</b> coins, and a golden chest!</p>`, [chest(found, show), ['No thanks', () => show(false), 'small']]);
}
function party() { map(); sound.fx('win'); card(`<div class="hooray">${pic('item-crown')}</div><h2>Bumper Champion!</h2><p>You beat all 8 bosses on all 8 rinks, and King Bump’s crown is yours. Can you win all 96 stars? And how long can you last in the Bash-a-thon?</p>`, [['Hooray!', () => { uncard(); map(); }, 'go']]); }
function bashCard() {
  const prize = save.bashDay !== today();
  card(`<div class="hooray">${pic(`head-${save.driver}`)}</div><h2>Bash-a-thon</h2><p>The rivals never stop coming! How many can you splash? The rink changes every 12.</p>${save.bestBash ? `<p>Your best: <b>${save.bestBash}</b></p>` : ''}${prize ? `<p class="news">First go today: ${coin}${DAY_PRIZE} extra for 5 splashes!</p>` : ''}`, [['Bash!', () => { uncard(); start(0); }, 'go'], ['Back', () => { uncard(); map(true); }, 'small']]);
}
function bashEnd() {
  const B = state.B, k = B.me.kos, best = k > save.bestBash, prize = k >= 5 && save.bashDay !== today(); let found = k * 4;
  if (prize) { found += DAY_PRIZE; save.bashDay = today(); }
  save.bestBash = Math.max(save.bestBash, k); save.longest = Math.max(save.longest, Math.round(B.t)); save.coins += found; keep(); sound.music(null); sound.fx('win');
  const face = `<div class="hooray">${pic(`head-${save.driver}`)}</div>`, title = `${k} ${k === 1 ? 'splash' : 'splashes'}!`;
  const show = (d) => card(`${face}<h2>${title}</h2><p>${best ? '<b>That is your best ever!</b>' : `Your best is ${save.bestBash}.`}</p><p>${coin}<b>+${found * (d ? 2 : 1)}</b> coins${d ? ' (doubled!)' : ''}${prize ? ', with today’s prize' : ''}</p>`, [['Bash again', () => { uncard(); start(0); }, 'go'], ['Rinks', () => { uncard(); map(); }, 'plain']]);
  if (found < 5) return show(false);
  card(`${face}<h2>${title}</h2><p>You found ${coin}<b>${found}</b> coins, and a golden chest!</p>`, [chest(found, show), ['No thanks', () => show(false), 'small']]);
}
function pause() {
  if (state.mode !== 'play' || state.paused || state.B.over || state.asking) return;
  card(`<h2>Paused</h2><p>${state.n ? KIND_LINE[state.B.kind](state.B.def) : 'Splash as many as you can!'}</p><p class="tiny">${document.body.classList.contains('touch') ? 'Slide your thumb on the left to drive. Tap Boost to ram!' : 'Drive with the arrow keys or WASD. Space bar: boost!'}</p>`, [['Keep playing', uncard, 'go'], ['Start again', () => { uncard(); start(state.n); }, 'plain'], [state.n ? 'Rinks' : 'Finish', () => { if (state.n) { uncard(); map(true); } else bashEnd(); }, 'plain']]);
}

// ---------------------------------------------------------------- controls

function input() {
  let x = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0), y = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0), thr = 1;
  if (!x && !y && stick.on) { x = stick.x; y = stick.y; thr = clamp(Math.hypot(x, y) * 1.25, 0, 1); if (thr < 0.15) x = y = 0; }
  return x || y ? { aim: Math.atan2(y, x), thr, boost: held.has('boost') } : { aim: null, thr: 0, boost: held.has('boost') };
}
function drawStick() { const s = $('stick'); if (stick.on) { s.style.left = `${stick.ox - s.offsetWidth / 2}px`; s.style.top = `${stick.oy - s.offsetHeight / 2}px`; s.style.bottom = 'auto'; } else { s.style.left = s.style.top = s.style.bottom = ''; } s.firstElementChild.style.transform = `translate(${stick.x * 44}px, ${stick.y * 44}px)`; }
const usesTouch = (on) => document.body.classList.toggle('touch', on);
usesTouch(matchMedia('(pointer: coarse)').matches);
$('canvas').addEventListener('pointerdown', (e) => {
  sound.unlock(); if (e.pointerType === 'mouse' && !document.body.classList.contains('touch')) return; usesTouch(true);
  if (stick.id === null) { Object.assign(stick, { id: e.pointerId, on: true, x: 0, y: 0, ox: clamp(e.clientX, 66, innerWidth - 66), oy: clamp(e.clientY, 66, innerHeight - 66) }); $('canvas').setPointerCapture(e.pointerId); drawStick(); }
});
$('canvas').addEventListener('pointermove', (e) => { if (e.pointerId !== stick.id) return; const x = (e.clientX - stick.ox) / 48, y = (e.clientY - stick.oy) / 48, k = Math.max(1, Math.hypot(x, y)); stick.x = x / k; stick.y = y / k; drawStick(); });
for (const t of ['pointerup', 'pointercancel']) $('canvas').addEventListener(t, (e) => { if (e.pointerId === stick.id) { stick.on = false; stick.id = null; stick.x = stick.y = 0; drawStick(); } });
$('boost').addEventListener('pointerdown', (e) => { e.preventDefault(); sound.unlock(); held.add('boost'); $('boost').classList.add('held'); });
for (const t of ['pointerup', 'pointercancel', 'pointerleave']) $('boost').addEventListener(t, () => { held.delete('boost'); $('boost').classList.remove('held'); });
addEventListener('keydown', (e) => {
  if (state.mode !== 'play' || state.hubPause) return;
  if (!$('cover').hidden) return;
  if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); return pause(); }
  if (e.code === 'Digit1' || e.code === 'Numpad1') return superBumper();
  const k = KEYS[e.code]; if (!k) return; e.preventDefault(); sound.unlock(); usesTouch(false); held.add(k);
});
addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k) held.delete(k); });
addEventListener('blur', () => { letGo(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); sound.hush(document.hidden); });
addEventListener('contextmenu', (e) => e.preventDefault());
$('home').onclick = () => { keep(); HUB.send({ type: 'home' }); }; $('goals').onclick = () => HUB.send({ type: 'goals' }); $('sound').onclick = flipSound; $('pause').onclick = pause; $('super').onclick = superBumper;
$('drivers').onclick = () => { sound.unlock(); sound.fx('tap'); drivers(); }; $('garage').onclick = () => { sound.unlock(); sound.fx('tap'); garage(); }; $('bash').onclick = () => { sound.unlock(); sound.fx('tap'); warm(0); bashCard(); };

// ---------------------------------------------------------------- the play loop

/** The very first battle teaches: drive, then bump, then boost. */
function teach(B, r, dt) {
  const touch = document.body.classList.contains('touch'), moving = Math.hypot(B.me.vx, B.me.vy) > 2; r.taughtT = (r.taughtT || 0) + dt;
  const lines = [touch ? 'Slide your thumb to drive!' : 'Arrow keys to drive!', 'Bump a car off the edge!', touch ? 'Get close, then tap Boost!' : 'Get close, then press Space to boost!'];
  if (r.taught < 3) { if ($('notice').textContent !== lines[r.taught]) say(lines[r.taught], 99); noticeT = 99; const done = r.taught === 0 ? moving && r.taughtT > 1.5 : r.taught === 1 ? r.taughtT > 3.5 : B.me.cd > 0 || r.taughtT > 9; if (done) { r.taught++; r.taughtT = 0; if (r.taught === 3) noticeT = 0; } }
}
function tick(dt) {
  const B = state.B, r = state.run; state.time += dt;
  for (const c of B.cars) if (c.v) { c.v.sq *= Math.exp(-9 * dt); c.v.flash = Math.max(0, c.v.flash - dt * 7); c.v.pop = Math.max(0, c.v.pop - dt * 3); }
  if (B.wob) B.wob.k *= Math.exp(-5 * dt); B.pings?.forEach((v, k) => B.pings.set(k, Math.max(0, v - dt * 4)));
  if (r.splash) r.splash = r.splash.filter((s) => { if ((s.t -= dt) > 0) return true; fx.splash(s.x, s.y, 1.2); sound.fx('splash'); return false; });
  if (noticeT > 0 && (noticeT -= dt) <= 0) $('notice').classList.remove('on');
  fx.update(dt); r.comboT -= dt;
  if (r.count > 0) {
    r.count -= dt; const now = Math.ceil(r.count), words = now > 0 && now <= 3 ? String(now) : now <= 0 ? 'GO!' : '';
    if ($('count').textContent !== words) { $('count').innerHTML = words ? `<b>${words}</b>` : ''; sound.fx(now > 0 ? 'tick' : 'go'); if (now <= 0) { setTimeout(() => ($('count').innerHTML = ''), 550); if (r.power) B.give(B.me, r.power); } }
    return;
  }
  if (B.over) { if (r.over > 0 && (r.over -= dt) <= 0) finished(); return; }
  if (state.freeze > 0) { state.freeze -= dt; return; }
  if (r.taught < 3) teach(B, r, dt);
  state.left = (state.left || 0) + dt; const inp = state.robot ? state.robot(B) : input(); while (state.left >= STEP) { B.step(inp); state.left -= STEP; }
  happen(B);
}
function frame(now) {
  requestAnimationFrame(frame);
  if (state.mode !== 'play' || !state.B) { state.last = now; return; }
  const gap = Math.min(0.05, (now - (state.last || now)) / 1000); state.last = now;
  if (!state.paused && !state.hubPause && !state.asking) { tick(gap); stage.speed(gap * 1000); } else if (state.B.over) fx.update(gap);
  if (!state.B) return;
  stage.look(state.B); stage.paint(state.B, state.time); hud();
}
if (debug) window.__bumper = { state, save, start, ready, map, tick, stage, hud, finished, Battle, keep, setLevel: (n) => { state.level = n; state.leftToday = null; map(); } };
document.fonts?.load('20px Bungee').catch(() => {});
map(); requestAnimationFrame(frame); HUB.send({ type: 'ready' });
