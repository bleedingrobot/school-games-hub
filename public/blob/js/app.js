'use strict';
/**
 * Blob Knight: the way down (the map), the story, the campfire, heroes, badges, Deep Dive, the controls and the play loop.
 * Rules are in engine.js, floors and prices in data.js, drawing in render.js. The hub page says which floors are done (HUB
 * progress); stars, coins, weapons and heroes are in the pupil's own save, the localStorage key `blob.save`.
 */
const $ = (id) => document.getElementById(id);
const sound = new Soundtrack(), art = {}, held = new Map(), stick = { x: 0, y: 0 }, mouse = { on: false, x: 0, y: 0 };
const MEGA_SECONDS = 12, MEGA_AFTER = 5, CHEST = 1, DIVE_FROM = 6, DAY_PRIZE = 60;
const ACTS = ['attack', 'shoot', 'dash', 'hook', 'gadget', 'potion'];
const KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'attack', KeyJ: 'attack', KeyF: 'shoot', KeyK: 'shoot', ShiftLeft: 'dash', ShiftRight: 'dash', KeyL: 'dash', KeyE: 'hook', KeyU: 'hook', KeyQ: 'gadget', KeyI: 'gadget', KeyR: 'potion', KeyH: 'potion' };
const KEY = 'blob.save';
const fresh = () => ({ stars: {}, coins: 0, up: {}, own: ['sword', 'wave', 'bomb'], heroes: ['knight'], hero: 'knight', melee: 'sword', ranged: 'wave', gadget: 'bomb', worn: [], told: {}, falls: {}, times: {}, bestRun: 0, cheered: 0, starTotal: 0, deepest: 0, diveDay: '' });
const load = () => { try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return fresh(); } };
const save = load();
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* a private window: play on */ } HUB.send({ type: 'dirty' }); };
const state = { mode: 'loading', level: 0, leftToday: HUB.alone ? null : 0, game: null, n: 1, run: null, dive: null, paused: false };
if (HUB.alone) state.level = BK.LAST;
const debug = new URLSearchParams(location.search).has('debug') || sessionStorage.getItem('blob-test') === '1';

// ---------------------------------------------------------------- pictures

const where = (key) => { const cut = key.indexOf('-'), kind = key.slice(0, cut), id = key.slice(cut + 1); return `art/${{ hero: 'heroes', foe: 'foes', boss: 'foes', item: 'items', block: 'items', floor: 'floors', scene: 'floors' }[kind]}/${id}.webp`; };
const small = (key) => where(key).replace('.webp', '-800.webp');
const loading = {};
/** Loads a picture once; the game draws a simple shape until it is there. */
const want = (key) => (loading[key] ||= new Promise((done) => { const im = new Image(); im.onload = () => { art[key] = im; done(true); }; im.onerror = () => done(false); im.src = where(key); }));
/** An <img> that hides if the picture isn't there. */
const pic = (key, cls = '') => `<img class="${cls}" src="${where(key)}" alt="" onerror="this.style.visibility='hidden'" />`;
/** Everything one floor needs. */
function picturesFor(floor) {
  const d = BK.depths[floor.depth], foes = new Set([...d.who, 'gilded_mimic']);
  if (floor.mini) { foes.add(floor.mini); foes.add('swarm'); }
  if (floor.goal === 'boss') { const b = BK.bosses[floor.boss]; for (const [, o] of [...b.moves, ...b.more, ...(b.last || [])]) if (o.who) foes.add(o.who); if (b.moves.some(([m]) => m === 'wigglers')) foes.add('tentacle'); }
  for (const k of [...foes]) for (const more of [BK.foes[k].calls, BK.foes[k].splits]) if (more) foes.add(more);
  return Promise.all([`floor-${floor.depth + 1}`, `block-${d.block}`, `hero-${save.hero}`, ...[...foes].map((k) => `foe-${k}`), ...(floor.goal === 'boss' ? [`boss-${floor.boss + 1}`] : []), ...['coin', 'heart', 'crate', 'orbs', 'turret', 'bomb', save.melee, { bow: 'bow', lspear: 'lspear' }[save.ranged] || save.ranged].map((k) => `item-${k}`)].map(want));
}

// ---------------------------------------------------------------- screens and cards

const screen = (mode) => {
  state.mode = mode;
  for (const [id, on] of [['map', 'map'], ['arena', 'play'], ['story', 'story']]) $(id).hidden = on !== mode;
  $('loading').hidden = mode !== 'loading';
  letGo();
};
const letGo = () => { held.clear(); stick.x = stick.y = 0; document.querySelectorAll('.held').forEach((b) => b.classList.remove('held')); };
/** A card over the game. buttons: [words, what it does, look]; looks: 'go' (main), 'gold' (big, glowing), 'small'. */
function card(html, buttons, look = '') {
  letGo();
  const box = $('card');
  box.className = look; box.innerHTML = html; box.scrollTop = 0;
  const row = document.createElement('div'); row.className = 'row';
  for (const [words, act, kind] of buttons) { const b = document.createElement('button'); b.className = kind || 'plain'; b.innerHTML = words; b.onclick = () => { sound.unlock(); sound.fx('tap'); act(b); }; row.append(b); }
  box.append(row);
  $('cover').hidden = false; state.paused = true;
  (row.querySelector('.gold') || row.querySelector('.go') || row.querySelector('button'))?.focus({ preventScroll: true });
}
const uncard = () => { $('cover').hidden = true; $('card').innerHTML = ''; state.paused = false; letGo(); };
const starRow = (bits, cls = '') => `<span class="stars ${cls}">${[1, 2, 4].map((b) => `<i class="${bits & b ? 'on' : ''}">★</i>`).join('')}</span>`;
const starCount = () => Object.values(save.stars).reduce((n, b) => n + [1, 2, 4].filter((x) => b & x).length, 0);
/** One maths question. False if one is already up. */
async function askMaths(kind) { if (state.asking) return false; state.asking = true; const right = await HUB.maths(kind); state.asking = false; letGo(); return right; }
const coin = '<i class="coin"></i>';
/** Buying something that makes you stronger: one maths question first. Wrong or "Not now" spends nothing. */
async function buyUpgrade(can, take) {
  const shop = $('card').querySelector('.shop');
  if (state.asking || !can() || !(await askMaths('upgrade')) || !can()) return;
  take(); keep(); sound.fx('buy');
  if (shop.isConnected) camp();
}
const wearing = () => (state.level >= 16 ? 3 : 2);

// ---------------------------------------------------------------- the way down

const isOpen = (n) => n <= state.level || (n === state.level + 1 && n <= BK.LAST && (state.leftToday === null || state.leftToday > 0));
function map(stay = false) {
  screen('map');
  state.game = null; state.dive = null;
  sound.music('adventure');
  const next = Math.min(BK.LAST, state.level + 1), well = $('well'), was = well.scrollTop;
  well.innerHTML = BK.depths.map((d, i) => {
    const known = i * 2 < next, met = state.level >= i * 2 + 2, b = BK.bosses[i];
    const one = (n) => {
      const f = BK.floors[n - 1], done = n <= state.level, open = isOpen(n), later = n === state.level + 1 && !open, boss = f.goal === 'boss';
      const face = done && boss ? pic(`boss-${i + 1}`) : boss && open ? pic(`boss-${i + 1}`, 'cross') : done || open ? `<span class="n">${n}</span>` : later ? '🌙' : '🔒';
      return `<button class="floor ${done ? 'done' : open ? 'next' : 'shut'}${boss ? ' boss' : ''}" data-floor="${n}" ${open ? '' : 'disabled'}><span class="face">${face}</span><b>${done || open ? f.name : '???'}</b>${done ? starRow(save.stars[n] || 1) : `<small>${open ? 'Tap to play!' : later ? 'Tomorrow' : ''}</small>`}</button>`;
    };
    return `<article class="depth ${known ? '' : 'dim'}" style="--tint:${d.colour};--dark:${d.dark};${known ? `background-image:linear-gradient(#0000 40%, var(--dark)), url('${small(`floor-${i + 1}`)}')` : ''}"><h2><span>${i + 1}</span>${known ? d.name : 'Deeper down…'}</h2><div class="pair">${one(i * 2 + 1)}<i class="steps" aria-hidden="true"></i>${one(i * 2 + 2)}</div>${met ? `<p class="friend">${b.name} is your friend now</p>` : ''}</article>`;
  }).join('');
  well.querySelectorAll('[data-floor]').forEach((b) => (b.onclick = () => { sound.unlock(); sound.fx('tap'); start(Number(b.dataset.floor)); }));
  if (stay) well.scrollTop = was; else { const at = well.children[Math.floor((next - 1) / 2)]; well.scrollTop = at.offsetTop - well.offsetTop - (well.clientHeight - at.offsetHeight) / 2; }
  $('purse').innerHTML = `${coin}${save.coins}`; $('purse').setAttribute('aria-label', `${save.coins} coins`);
  drawSound();
  const left = state.leftToday;
  $('today').textContent = state.level >= BK.LAST ? 'All 16 worlds are happy again! How deep can you dive?' : left === null ? '' : left > 0 ? `${left} new ${left === 1 ? 'floor' : 'floors'} to open today` : `New floors tomorrow! ${state.level >= DIVE_FROM ? 'Try a Deep Dive, or play' : 'Play'} any floor again for stars and coins.`;
  $('today').hidden = !$('today').textContent;
  $('heroes').innerHTML = `${pic(`hero-${save.hero}`)}<span>Heroes</span>`;
  const canBuy = Object.entries(BK.upgrades).some(([k, u]) => (u.costs[save.up[k] || 0] ?? Infinity) <= save.coins) || [BK.melee, BK.ranged, BK.gadgets].some((t) => Object.entries(t).some(([k, w]) => !save.own.includes(k) && w.cost <= save.coins));
  $('camp').innerHTML = `<i class="ico">🔥</i><span>Campfire</span>${canBuy ? '<em>!</em>' : ''}`;
  const badges = Math.floor(state.level / 2);
  $('badges').innerHTML = `<i class="ico">🏅</i><span>Badges ${badges}/16</span>${badges && save.worn.length < Math.min(badges, wearing()) ? '<em>!</em>' : ''}`;
  const open = state.level >= DIVE_FROM;
  $('dive').innerHTML = `<i class="ico">${open ? '🌀' : '🔒'}</i><span>Deep Dive${open ? (save.deepest ? `<small>Best: ${save.deepest}</small>` : '<small>New!</small>') : `<small>After floor ${DIVE_FROM}</small>`}</span>`;
  $('dive').disabled = !open;
  settle();
}
/** A floor won but never counted (the internet was away): tell the hub again. */
async function settle() {
  const n = state.level + 1;
  if (HUB.alone || state.settling || n > BK.LAST || !save.stars[n]) return;
  state.settling = true;
  const r = await HUB.finish(n);
  state.settling = false;
  if (r && r.counted && state.mode === 'map' && $('cover').hidden) map();
}
HUB.on.progress = (m) => {
  const was = state.level, left = state.leftToday;
  state.level = m.level; state.leftToday = m.leftToday;
  if (state.mode === 'map' && $('cover').hidden && (was !== m.level || left !== m.leftToday)) map();
};
HUB.on.pause = (m) => { state.hubPause = m.on === true; sound.hush(state.hubPause); if (state.hubPause) letGo(); };
HUB.on.maths = (m) => { $('goals').innerHTML = `Goals<span class="dots" aria-hidden="true">${Array.from({ length: m.of }, (_, i) => `<i class="${i < m.done ? 'on' : ''}"></i>`).join('')}</span>`; $('goals').setAttribute('aria-label', `Goals. ${m.done} of ${m.of} maths questions done in this set`); };
HUB.on.sound = (m) => { sound.mute(m.on === true); drawSound(); };
const drawSound = () => { $('sound').textContent = sound.on ? '🔊' : '🔇'; $('sound').setAttribute('aria-label', sound.on ? 'Sound on' : 'Sound off'); };
const flipSound = () => { sound.unlock(); sound.mute(!sound.on); HUB.send({ type: 'sound', on: sound.on }); drawSound(); };

// ---------------------------------------------------------------- campfire, heroes, badges

const TABS = [['up', 'Upgrades'], ['melee', 'Swords'], ['ranged', 'Shooters'], ['gadget', 'Gadgets']];
function camp(tab = state.tab || 'up') {
  state.tab = tab;
  const top = $('card').scrollTop, same = !$('cover').hidden;
  const price = (cost, data) => `<button ${data} class="${cost <= save.coins ? 'go' : 'plain'}" ${cost <= save.coins ? '' : 'disabled'}>${coin}${cost}</button>`;
  const rows = tab === 'up' ? Object.entries(BK.upgrades).map(([k, u]) => {
    const at = save.up[k] || 0, cost = u.costs[at];
    return `<li>${pic(`item-${u.icon}`)}<div><b>${u.name}</b><small>${u.each}</small><span class="pips">${u.costs.map((_, i) => `<i class="${i < at ? 'on' : ''}"></i>`).join('')}</span></div>${cost === undefined ? '<b class="full">Full!</b>' : price(cost, `data-up="${k}"`)}</li>`;
  }) : Object.entries(BK[tab === 'gadget' ? 'gadgets' : tab]).map(([k, w]) => {
    const mine = save.own.includes(k), on = save[tab] === k;
    const bars = w.dmg ? `<span class="how-strong" aria-label="Strength ${w.dmg}, speed ${Math.round(10 / w.gap) / 10}"><i style="width:${Math.min(100, w.dmg * 3.4)}%"></i><i class="fast" style="width:${Math.min(100, 17 / w.gap)}%"></i></span>` : '';
    return `<li class="${on ? 'on' : ''}">${pic(`item-${k}`)}<div><b>${w.name}</b><small>${w.line}</small>${bars}</div>${on ? '<b class="full">Using</b>' : mine ? `<button class="plain" data-use="${k}">Use</button>` : price(w.cost, `data-buy="${k}"`)}</li>`;
  });
  const opens = tab === 'ranged' && state.level < 1 ? 'You can shoot from floor 2.' : tab === 'gadget' && state.level < 4 ? 'You can use gadgets from floor 5.' : tab === 'melee' || tab === 'ranged' ? '<span class="key"><i></i> strong <i class="fast"></i> fast</span>' : '';
  card(`<h2>Campfire</h2><p>${coin}<b>${save.coins}</b> coins</p><p class="tiny">Each upgrade: one maths question</p><div class="tabs">${TABS.map(([k, w]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${w}</button>`).join('')}</div>${opens ? `<p class="tiny">${opens}</p>` : ''}<ul class="shop">${rows.join('')}</ul>`, [['Back to the map', () => { uncard(); map(true); }, 'go']], 'wide');
  if (same) $('card').scrollTop = top;
  const each = (name, act) => $('card').querySelectorAll(`[data-${name}]`).forEach((b) => (b.onclick = () => { sound.unlock(); act(b.dataset[name]); }));
  each('tab', (k) => { sound.fx('tap'); $('card').scrollTop = 0; camp(k); });
  each('use', (k) => { save[tab] = k; keep(); sound.fx('tap'); camp(); });
  each('buy', (k) => { const w = BK[tab === 'gadget' ? 'gadgets' : tab][k]; buyUpgrade(() => w.cost <= save.coins && !save.own.includes(k), () => { save.coins -= w.cost; save.own.push(k); save[tab] = k; }); });
  each('up', (k) => { const at = save.up[k] || 0, cost = BK.upgrades[k].costs[at]; buyUpgrade(() => cost <= save.coins && (save.up[k] || 0) === at, () => { save.coins -= cost; save.up[k] = at + 1; }); });
}
function heroes() {
  const cards = Object.entries(BK.heroes).map(([k, h]) => {
    const mine = save.heroes.includes(k), on = save.hero === k;
    return `<li class="${on ? 'on' : ''}">${pic(`hero-${k}`, mine ? '' : 'dark')}<b>${h.name}</b><small>${h.line}</small>${on ? '<b class="full">Playing</b>' : mine ? `<button class="plain" data-pick="${k}">Pick</button>` : `<button class="gold" data-win="${k}">Unlock <small>Maths</small></button>`}</li>`;
  }).join('');
  card(`<h2>Who is going down?</h2><ul class="squad">${cards}</ul>`, [['Back to the map', () => { uncard(); map(true); }, 'go']], 'wide');
  $('card').querySelectorAll('[data-pick]').forEach((b) => (b.onclick = () => { save.hero = b.dataset.pick; keep(); sound.fx('cheer'); heroes(); }));
  $('card').querySelectorAll('[data-win]').forEach((b) => (b.onclick = async () => {
    if (state.asking) return;
    if (await askMaths('hero')) { save.heroes.push(b.dataset.win); save.hero = b.dataset.win; keep(); sound.fx('mega'); }
    heroes();
  }));
}
function badges() {
  const list = BK.bosses.map((b) => {
    const mine = state.level >= b.id * 2, on = save.worn.includes(b.id);
    return `<li class="${mine ? '' : 'dim'} ${on ? 'on' : ''}"><button data-wear="${b.id}" ${mine ? '' : 'disabled'} aria-pressed="${on}"><span class="ring">${mine ? pic(`boss-${b.id}`) : '?'}</span><b>${mine ? b.badge.name : `Floor ${b.id * 2}`}</b><small>${mine ? b.badge.does : 'Cheer up the boss to win it'}</small></button></li>`;
  }).join('');
  card(`<h2>Friendship badges</h2><p>Every boss you cheer up gives you a badge. Wear ${wearing()} at a time${wearing() < 3 ? ' (3 after floor 16)' : ''}: tap to put one on.</p><ul class="medals">${list}</ul>`, [['Back to the map', () => { uncard(); map(true); }, 'go']], 'wide');
  $('card').querySelectorAll('[data-wear]').forEach((b) => (b.onclick = () => {
    const id = Number(b.dataset.wear), top = $('card').scrollTop;
    if (save.worn.includes(id)) save.worn = save.worn.filter((w) => w !== id); else { save.worn.push(id); while (save.worn.length > wearing()) save.worn.shift(); }
    keep(); sound.unlock(); sound.fx('gem'); badges(); $('card').scrollTop = top;
  }));
}

// ---------------------------------------------------------------- the story

function story(panels, depth, after) {
  screen('story');
  let i = 0;
  $('story-place').style.backgroundImage = `url("${where(`floor-${depth + 1}`)}"), linear-gradient(${BK.depths[depth].colour}, ${BK.depths[depth].dark})`;
  const show = () => {
    const [who, line] = panels[i], me = who === 'hero', im = $('story-who');
    im.style.visibility = ''; im.onerror = () => { im.style.visibility = 'hidden'; };
    im.src = where(me ? `hero-${save.hero}` : `boss-${who}`);
    im.classList.toggle('right', !me); im.style.animation = 'none'; void im.offsetWidth; im.style.animation = '';
    $('story-name').textContent = me ? BK.heroes[save.hero].name : BK.bosses[who - 1].name;
    $('story-line').textContent = line;
    $('story-next').textContent = i < panels.length - 1 ? 'Next' : 'Let’s go!';
    $('story-next').focus({ preventScroll: true });
  };
  $('story-next').onclick = () => { sound.unlock(); sound.fx('tap'); if (++i < panels.length) show(); else after(); };
  show();
}

// ---------------------------------------------------------------- a floor

const can = (n) => ({ ranged: Math.max(n, state.level + 1) >= 2, hook: Math.max(n, state.level + 1) >= 3, gadget: Math.max(n, state.level + 1) >= 5 });
const kit = (more) => ({ hero: save.hero, melee: save.melee, ranged: save.ranged, gadget: save.gadget, up: save.up, badges: save.worn.filter((b) => state.level >= b * 2), ...more });
async function start(n) {
  if (!isOpen(n)) return;
  const floor = BK.floors[n - 1];
  state.n = n; state.dive = null;
  state.run = { wave: 0, gem: false, falls: 0, usedMega: false, usedBubble: false, usedPop: false, coins: 0, best: 0, clock: 0 };
  const ready = picturesFor(floor);
  if (BK.story[n] && !save.told[n]) return story(BK.story[n], floor.depth, () => { save.told[n] = 1; keep(); begin(ready); });
  begin(ready);
}
async function begin(ready) {
  screen('loading');
  await Promise.race([ready, new Promise((r) => setTimeout(r, 6000))]);
  if (state.mode === 'loading') fight();
}
function fight() {
  const r = state.run, dive = state.dive, floor = dive ? dive.floor : BK.floors[state.n - 1];
  state.game = new Arena(floor, events, dive ? kit({ can: can(BK.LAST), perks: dive.perks, hp: dive.hp, potions: dive.potions, usedFeather: () => { dive.perks = { ...dive.perks, feather: dive.perks.feather - 1 }; } }) : kit({ can: can(state.n), wave: r.wave, gem: r.gem, ease: easing(r.falls + Math.min(2, save.falls[state.n] || 0)) }));
  if (dive && dive.feathers !== undefined) state.game.p.feathers = dive.feathers;
  state.game.coins = r.coins;
  screen('play'); stage.jump(state.game);
  sound.music(floor.goal === 'boss' ? 'boss' : dive ? 'deep' : 'adventure');
  drawKeys(); hud(); stage.paint(state.game);
}
function events(name, data) {
  const g = state.game, r = state.run;
  if (name === 'sound') return sound.fx(data);
  if (name === 'call') return sound.say(data);
  if (name === 'wave') { r.wave = data; if (g) { r.coins = g.coins; r.gem = g.gem; } return; }
  if (name === 'knocked') { r.falls++; setTimeout(() => state.game === g && knocked(data), 850); }
  if (name === 'won') setTimeout(() => state.game === g && (state.dive ? deeper() : won()), 1700);
}
/** Keeps what the hub's leaderboard ranks: the longest run of bops and everyone cheered up. */
function tally(g) {
  state.run.best = Math.max(state.run.best, g.best);
  save.bestRun = Math.max(save.bestRun, g.best);
  save.cheered += g.bopped - (g.counted || 0); g.counted = g.bopped;
}
function knocked(why) {
  const r = state.run, dive = state.dive;
  if (state.mode !== 'play') return;
  tally(state.game); keep();
  const again = dive ? endDive : () => { save.falls[state.n] = Math.min(9, (save.falls[state.n] || 0) + 1); keep(); uncard(); fight(); };
  const words = dive ? 'Finish the dive' : 'Try this bit again';
  const buttons = r.usedPop ? [[words, again, 'go']] : [['★ Pop back! <small>Answer a maths question</small>', async (b) => {
    if (state.asking) return;
    b.disabled = true;
    const right = await askMaths('revive');
    if (state.mode !== 'play') return;
    r.usedPop = true;
    if (!right) return knocked(dive ? 'Not this time. What a dive, though!' : 'Not this time. You can still try this bit again.');
    uncard(); state.game.popBack();
  }, 'gold'], [words, again, 'small']];
  if (!dive) buttons.push(['Map', () => { save.falls[state.n] = Math.min(9, (save.falls[state.n] || 0) + 1); keep(); uncard(); map(); }, 'small']);
  card(`<h2>Pop! You burst</h2><p>${why}</p>${!dive && r.falls > 1 ? '<p class="tiny">It gets a little easier every time you try.</p>' : ''}`, buttons, 'narrow');
}
/** The golden chest at the end: one maths answer for double coins. */
const chest = (found, after) => ['<span class="chest-row"><i class="chest"></i>Open the golden chest!</span><small>One maths question for ' + found + ' more coins</small>', async (b) => {
  if (state.asking) return;
  b.disabled = true;
  const right = await askMaths('bonus');
  if (right) { save.coins += found * CHEST; keep(); sound.fx('win'); }
  after(right);
}, 'gold'];
async function won() {
  const g = state.game, r = state.run, n = state.n, floor = BK.floors[n - 1], first = !save.stars[n];
  tally(g);
  const bits = 1 | (g.gem ? 2 : 0) | (r.falls ? 0 : 4), had = save.stars[n] || 0, more = [1, 2, 4].filter((b) => bits & b && !(had & b)).length;
  save.stars[n] = had | bits; save.starTotal = starCount(); delete save.falls[n];
  save.times[n] = Math.min(save.times[n] || Infinity, Math.round(r.clock * 1000));
  const found = Math.round((g.coins + (first ? 24 + n : 10) + more * 8) * g.s.coins);
  save.coins += found;
  const boss = floor.goal === 'boss' ? BK.bosses[floor.boss] : null;
  if (boss && first && save.worn.length < wearing()) save.worn.push(boss.id);
  keep();
  sound.music(null); sound.fx('win'); sound.say(n === BK.LAST && first ? 'The gloom is gone!' : 'Hooray! Let’s go deeper!');
  const counted = HUB.finish(n);
  if (HUB.alone) state.level = Math.max(state.level, n);
  const top = `<div class="hooray${boss ? ' happy' : ''}">${pic(boss ? `boss-${boss.id}` : `hero-${save.hero}`)}</div>`;
  const show = (opened) => {
    const next = async (go) => { await Promise.race([counted, new Promise((q) => setTimeout(q, 4000))]); uncard(); go(); };
    const end = BK.after[n] && !save.told[`a${n}`];
    const row = [];
    if (end) row.push(['Next', () => next(() => story(BK.after[n], floor.depth, () => { save.told[`a${n}`] = 1; keep(); party(); })), 'go']);
    else { if (n < BK.LAST) row.push(['Next floor', () => next(() => (isOpen(n + 1) ? start(n + 1) : map())), 'go']); row.push(['Map', () => next(() => map()), n < BK.LAST ? 'plain' : 'go'], ['Play again', () => next(() => start(n)), 'plain']); }
    const badge = boss && first ? `<div class="won-badge"><span class="ring">${pic(`boss-${boss.id}`)}</span><p><b>${boss.badge.name}!</b><br>${boss.badge.does}</p></div>` : '';
    const news = first ? { 1: 'New: your horn! It splashes foes away.', 2: 'New: your hook! It pulls foes in.', 4: 'New: gadgets! Throw a Fizz Bomb.', 6: 'New: Deep Dive is open! Find it on the map.' }[n] : '';
    card(`${top}<h2>${boss ? `${boss.name} feels great!` : 'Everyone is happy!'}</h2>${starRow(bits, 'huge')}<ul class="how"><li class="on">Floor done</li><li class="${bits & 2 ? 'on' : ''}">Hidden gem found</li><li class="${bits & 4 ? 'on' : ''}">Never burst</li></ul>${badge}<p>${coin}<b>+${found + (opened ? found * CHEST : 0)}</b> coins${opened ? ' (doubled!)' : ''}</p>${news ? `<p class="news">${news}</p>` : ''}<p class="tiny">Longest run of bops: ${r.best}</p>`, row, 'narrow');
    if (r.best >= 60) sound.say('Great bopping!');
  };
  card(`${top}<h2>${boss ? 'You did it!' : 'Floor done!'}</h2><p>You found ${coin}<b>${found}</b> coins, and a golden chest!</p>`, [chest(found, show), ['No thanks', () => show(false), 'small']], 'narrow');
}
function party() {
  map();
  sound.fx('win');
  card(`<h2>Everyone is happy again!</h2><div class="crowd">${BK.bosses.map((b) => pic(`boss-${b.id}`)).join('')}</div><p>The gloom is gone from all 16 worlds, and you have 16 new friends. Can you win every star? And how deep can you dive?</p>`, [['Hooray!', () => { uncard(); map(); }, 'go']], 'wide');
}

// ---------------------------------------------------------------- Deep Dive

const today = () => new Date().toLocaleDateString('en-CA');
function diveCard() {
  const bonus = save.diveDay !== today();
  card(`<div class="hooray">${pic(`hero-${save.hero}`)}</div><h2>Deep Dive</h2><p>How deep can you go? You keep your hearts from floor to floor, and after each one you pick a power. A boss waits on every fifth floor!</p>${save.deepest ? `<p>Your best: <b>${save.deepest}</b> deep</p>` : ''}${bonus ? `<p class="news">First dive today: ${coin}${DAY_PRIZE} extra if you get 3 deep!</p>` : ''}`, [['Dive in!', dive, 'go'], ['Back to the map', () => { uncard(); map(true); }, 'small']], 'narrow');
}
function dive() {
  uncard();
  state.dive = { at: 1, perks: {}, hp: undefined, potions: undefined, coins: 0 };
  state.run = { wave: 0, falls: 0, usedMega: false, usedBubble: false, usedPop: false, coins: 0, best: 0, clock: 0 };
  sound.say('How deep can you go?');
  diveFloor();
}
function diveFloor() { const d = state.dive; d.floor = divePlan(d.at, state.level); state.run.wave = 0; begin(picturesFor(d.floor)); }
/** A dive floor is done: pick one of three powers, then on down. */
function deeper() {
  const d = state.dive, g = state.game;
  tally(g); state.run.coins = 0; d.coins += Math.round((g.coins + 4 + d.at) * g.s.coins); d.feathers = g.p.feathers;
  d.done = d.at; save.deepest = Math.max(save.deepest, d.at); keep();
  d.hp = Math.min(g.p.max, g.p.hp + g.p.max * 0.12); d.potions = g.p.potions; d.at++;
  if (d.done % 5 === 0) state.run.usedMega = state.run.usedBubble = false;
  const pool = Object.keys(BK.perks).filter((k) => (d.perks[k] || 0) < BK.perks[k].max), three = [];
  while (three.length < 3 && pool.length) three.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  if (!three.length) return void diveFloor();
  card(`<h2>${d.done} deep! Pick a power</h2><p class="tiny">Hearts: ${Math.ceil(d.hp)} of ${g.p.max}. ${d.at % 5 === 0 ? 'Next floor: a boss!' : ''}</p><ul class="perks">${three.map((k, i) => `<li><button data-perk="${k}">${pic(`item-${BK.perks[k].icon}`)}<b>${BK.perks[k].name}</b><small>${BK.perks[k].line}</small>${d.perks[k] ? `<em>×${d.perks[k] + 1}</em>` : ''}<kbd>${i + 1}</kbd></button></li>`).join('')}</ul>`, [['Stop here and keep my coins', endDive, 'small']], 'wide');
  $('card').querySelectorAll('[data-perk]').forEach((b) => (b.onclick = () => {
    const k = b.dataset.perk, p = BK.perks[k];
    d.perks = { ...d.perks, [k]: (d.perks[k] || 0) + 1 };
    if (p.mod.hearts) d.hp += p.mod.hearts; if (p.heal) d.hp += p.heal; if (p.potions) d.potions += p.potions; if (k === 'feather') d.feathers = (d.feathers || 0) + 1;
    sound.unlock(); sound.fx('gem'); uncard(); diveFloor();
  }));
  $('card').querySelector('[data-perk]').focus({ preventScroll: true });
}
function endDive() {
  const d = state.dive, deep = d.done || 0, g = state.game;
  if (g && g.p.hp <= 0) d.coins += Math.round(g.coins * g.s.coins);
  let found = d.coins; const prize = deep >= 3 && save.diveDay !== today();
  if (prize) { found += DAY_PRIZE; save.diveDay = today(); }
  save.coins += found; keep();
  sound.music(null); sound.fx('win');
  const show = (opened) => card(`<div class="hooray">${pic(`hero-${save.hero}`)}</div><h2>You dived ${deep} deep!</h2><p>${deep && deep >= save.deepest ? '<b>That is your best ever!</b>' : `Your best is ${save.deepest}.`}</p><p>${coin}<b>+${found + (opened ? found * CHEST : 0)}</b> coins${opened ? ' (doubled!)' : ''}${prize ? ', with today’s prize' : ''}</p>`, [['Dive again', dive, 'go'], ['Map', () => { uncard(); map(); }, 'plain']], 'narrow');
  if (found < 5) return show(false);
  card(`<div class="hooray">${pic(`hero-${save.hero}`)}</div><h2>${deep} deep!</h2><p>You found ${coin}<b>${found}</b> coins, and a golden chest!</p>`, [chest(found, show), ['No thanks', () => show(false), 'small']], 'narrow');
}

// ---------------------------------------------------------------- maths moments while playing

const megaReady = (g, r) => !r.usedMega && g.time > MEGA_AFTER && !g.finished && g.p.hp > 0 && g.foes.length > 0 && (state.dive || state.n > 1 || state.level >= 1);
const bubbleReady = (g, r) => !r.usedBubble && g.p.hp > 0 && g.p.hp < g.p.max * 0.45 && !g.finished;
async function moment(kind) {
  const g = state.game, r = state.run;
  if (state.mode !== 'play' || state.asking || state.paused || !g || !(kind === 'power' ? megaReady : bubbleReady)(g, r)) return;
  r[kind === 'power' ? 'usedMega' : 'usedBubble'] = true;
  const right = await askMaths(kind);
  if (state.game !== g || g.finished) return;
  g.p.safe = Math.max(g.p.safe, 1.2);
  if (!right) return g.say('Not this time. Keep bopping!', 1.8);
  if (kind === 'power') { g.megaBlob(MEGA_SECONDS); sound.say('Mega Blob!'); } else g.bubbleUp();
}
function pause() {
  if (state.mode !== 'play' || state.paused || state.game.finished || state.game.p.hp <= 0) return;
  const c = state.game.kit.can, keys = [['Move', 'Arrows or WASD'], ['Bop (hold it down)', 'Space or J'], ...(c.ranged ? [['Shoot', 'F or K']] : []), ['Dash', 'Shift or L'], ...(c.hook ? [['Hook', 'E or U']] : []), ...(c.gadget ? [['Gadget', 'Q or I']] : []), ['Drink juice', 'R or H'], ['Mouse', 'Click to bop, right click to shoot']];
  card(`<h2>Paused</h2><p>${state.game.floor.name}</p><dl>${keys.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`,
    [['Keep playing', uncard, 'go'], [sound.on ? 'Sound on' : 'Sound off', () => { flipSound(); uncard(); pause(); }, 'plain'], ...(state.dive ? [['Finish the dive', endDive, 'plain']] : [['Start again', () => { uncard(); start(state.n); }, 'plain'], ['Map', () => { uncard(); map(); }, 'plain']])], 'narrow');
}

// ---------------------------------------------------------------- the first floors show you how

/** One thing to do at a time, following what the player does. Returns [words, the button to light up]. */
function coach(g) {
  if (state.dive || (state.level >= state.n && !HUB.alone) || (HUB.alone && !state.teach) || g.finished) return null;
  const touch = document.body.classList.contains('touch'), did = (state.did ||= {}), p = g.p, foe = g.foes.find((e) => !e.under && e.born <= 0), near = foe && Math.hypot(foe.x - p.x, foe.y - p.y) < 110;
  if (state.n === 1) {
    if (!did.moved) { if (Math.hypot(p.vx, p.vy) > 60) did.moved = g.time; return [touch ? 'Slide your left thumb to move' : 'Move with the arrow keys or WASD', 'stick']; }
    if ((did.attack || 0) < 4 && foe) return near ? [touch ? 'Hold down Bop!' : 'Hold down Space to bop!', 't-bop'] : ['Go up to a grumpy creature', 'stick'];
    if (g.wave >= 1 && !did.dash && foe) return [touch ? 'Tap Dash to zip out of the way' : 'Press Shift to dash out of the way', 't-dash'];
    if (g.wave >= 2 && !g.gem && g.crates.length && !foe) return ['One of the crates hides a gem!', 't-bop'];
  }
  if (state.n === 2 && !did.shoot && foe) return [touch ? 'New! Tap Shoot to blow your horn' : 'New! Press F to blow your horn', 't-shoot'];
  if (state.n === 2 && g.zones.length + g.beams.length && !did.away) { did.away = 1; g.say('A glow on the floor? Get out!', 2); }
  if (state.n === 3 && (did.hook || 0) < 2 && foe) return [touch ? 'New! Tap Hook to pull one in' : 'New! Press E to hook one and pull it in', 't-hook'];
  if (state.n === 5 && !did.gadget && foe) return [touch ? 'New! Tap Bomb to throw a Fizz Bomb' : 'New! Press Q to throw a Fizz Bomb', 't-gadget'];
  if (p.hp < p.max * 0.4 && p.potions > 0 && !did.potion && state.n <= 6) return [touch ? 'Tap Juice to get hearts back' : 'Press R to drink juice and get hearts back', 't-potion'];
  return null;
}

// ---------------------------------------------------------------- what is on the screen while playing

function drawKeys() {
  const c = state.game.kit.can;
  $('keys').innerHTML = [['WASD', 'Move'], ['Space', 'Bop'], c.ranged && ['F', 'Shoot'], ['Shift', 'Dash'], c.hook && ['E', 'Hook'], c.gadget && ['Q', BK.gadgets[save.gadget].name], ['R', 'Juice']].filter(Boolean).map(([k, w]) => `<span><kbd>${k}</kbd> ${w}</span>`).join('');
  for (const [cls, on] of [['t-shoot', c.ranged], ['t-hook', c.hook], ['t-gadget', c.gadget]]) document.querySelector(`.${cls}`).hidden = !on;
  $('gadget-name').textContent = { bomb: 'Bomb', trap: 'Honey', turret: 'Helper' }[save.gadget];
}
function hud() {
  const g = state.game, p = g.p, r = state.run;
  const set = (id, words) => { if ($(id).textContent !== words) $(id).textContent = words; };
  $('hp').style.width = `${(p.hp / p.max) * 100}%`; $('hp').className = p.hp < p.max * 0.3 ? 'low' : '';
  set('hearts', `♥ ${Math.ceil(p.hp)}`);
  const extras = `${coin}${g.coins}<span>🧃 ${p.potions}</span>${g.gem ? '<span>💎</span>' : ''}${p.feathers ? `<span>🪶 ${p.feathers}</span>` : ''}${p.mega > 0 ? `<b>MEGA ${Math.ceil(p.mega)}</b>` : ''}`;
  if (state.extras !== extras) { state.extras = extras; $('extras').innerHTML = extras; }
  set('potions', ` ×${p.potions}`);
  set('level-name', state.dive ? `Deep Dive ${state.dive.at}` : `${state.n}. ${g.floor.name}`);
  const tip = coach(g);
  set('goal', tip ? tip[0] : g.goal);
  $('goal').classList.toggle('coach', !!tip);
  document.querySelectorAll('.lit').forEach((b) => b.classList.remove('lit'));
  if (tip) (tip[1] === 'stick' ? $('stick') : document.querySelector(`.${tip[1]}`))?.classList.add('lit');
  set('notice', g.wordsFor > 0 ? g.words : '');
  set('combo', g.runFor > 0 && g.run > 4 ? `${g.run} bops!` : '');
  $('super').hidden = !megaReady(g, r); $('patch').hidden = !bubbleReady(g, r);
  // How soon each button is ready again.
  for (const [cls, left, all] of [['t-shoot', p.shootAt, g.ranged.gap], ['t-dash', p.dashAt, g.s.dash], ['t-hook', p.hookAt, 3.4 * g.s.quick], ['t-gadget', p.gadgetAt, BK.gadgets[g.gadget].wait * g.s.quick]]) { const b = document.querySelector(`.${cls}`); b.style.setProperty('--wait', `${Math.min(1, left / all) * 360}deg`); }
  const boss = g.foes.find((e) => e.boss || e.mini);
  $('boss').hidden = !boss;
  if (boss) { set('boss-name', boss.dizzy > 0 ? `${boss.name} is dizzy! Bop away!` : boss.name); $('boss-hp').style.width = `${Math.max(0, boss.hp / boss.max) * 100}%`; }
}

// ---------------------------------------------------------------- controls

const down = (act) => [...held.values()].includes(act);
function press(id, act) { if (state.mode === 'play' && !state.paused && ACTS.includes(act) && !held.has(id)) { (state.did ||= {})[act] = (state.did[act] || 0) + 1; state.tapped = { ...state.tapped, [act]: 0.14 }; } held.set(id, act); }
/** What the player is asking for now. A quick tap counts even if it is over before the next step. */
function input() {
  const t = state.tapped || {}, i = { x: stick.x + (down('right') ? 1 : 0) - (down('left') ? 1 : 0), y: stick.y + (down('down') ? 1 : 0) - (down('up') ? 1 : 0), aim: null };
  for (const a of ACTS) i[a] = down(a) || t[a] > 0;
  for (const a of ACTS) if (t[a] > 0) t[a] -= 1 / 60;
  if (mouse.on && (held.get('mouse0') || held.get('mouse2'))) { const m = stage.toFloor(mouse.x, mouse.y), p = state.game.p; i.aim = Math.atan2(m.y - p.y, m.x - p.x); }
  return i;
}
addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  sound.unlock();
  if (state.hubPause) return;
  document.body.classList.remove('touch');
  if (!$('cover').hidden) {
    const perk = /^Digit([123])$/.exec(e.code); if (perk) $('card').querySelectorAll('[data-perk]')[perk[1] - 1]?.click();
    if ((e.code === 'Escape' || e.code === 'KeyP') && state.mode === 'play' && !state.game.finished && state.game.p.hp > 0) { e.preventDefault(); $('card').querySelector('.row .go')?.click(); }
    return;
  }
  if (state.mode !== 'play') return;
  const act = KEYS[e.code];
  if (act) { e.preventDefault(); if (!e.repeat) press(e.code, act); }
  else if (e.code === 'Digit1') moment('power');
  else if (e.code === 'Digit2') moment('heal');
  else if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); pause(); }
});
addEventListener('keyup', (e) => held.delete(e.code));
document.querySelectorAll('[data-act]').forEach((b) => {
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); sound.unlock(); if (state.mode !== 'play' || state.paused) return; b.setPointerCapture(e.pointerId); press(`p${e.pointerId}`, b.dataset.act); b.classList.add('held'); });
  const up = (e) => { held.delete(`p${e.pointerId}`); b.classList.remove('held'); };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, up);
});
// The stick: put a thumb down anywhere on the left half of the game and slide.
let thumb = null;
const arena = $('arena'), knob = $('stick').firstElementChild;
arena.addEventListener('pointerdown', (e) => {
  sound.unlock();
  if (e.pointerType === 'mouse') { if (!e.target.closest('button') && !state.paused && (e.button === 0 || e.button === 2)) { mouse.on = true; mouse.x = e.clientX; mouse.y = e.clientY; press(`mouse${e.button}`, e.button ? 'shoot' : 'attack'); } return; }
  document.body.classList.add('touch'); mouse.on = false;
  if (thumb || e.target.closest('button') || e.clientX > innerWidth * 0.5 || state.paused) return;
  e.preventDefault();
  thumb = { id: e.pointerId, x: e.clientX, y: e.clientY };
  arena.setPointerCapture(e.pointerId);
  $('stick').style.cssText = `left:${e.clientX}px;top:${e.clientY}px;bottom:auto`; $('stick').classList.add('on');
});
arena.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; return; }
  if (!thumb || e.pointerId !== thumb.id) return;
  const dx = e.clientX - thumb.x, dy = e.clientY - thumb.y, d = Math.hypot(dx, dy), k = Math.min(1, d / 44);
  stick.x = d < 8 ? 0 : (dx / d) * k; stick.y = d < 8 ? 0 : (dy / d) * k;
  knob.style.transform = `translate(${stick.x * 34}px, ${stick.y * 34}px)`;
});
const lift = (e) => { held.delete(`mouse${e.button}`); if (!thumb || e.pointerId !== thumb.id) return; thumb = null; stick.x = stick.y = 0; knob.style.transform = ''; $('stick').style.cssText = ''; $('stick').classList.remove('on'); };
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) arena.addEventListener(t, lift);
addEventListener('mouseup', (e) => held.delete(`mouse${e.button}`));
for (const t of ['contextmenu', 'dblclick', 'gesturestart']) addEventListener(t, (e) => e.preventDefault());

const tap = (id, act) => { $(id).onclick = () => { sound.unlock(); sound.fx('tap'); act(); }; };
tap('home', () => HUB.send({ type: 'home' })); tap('goals', () => HUB.send({ type: 'goals' })); $('sound').onclick = flipSound;
tap('heroes', heroes); tap('camp', () => camp()); tap('badges', badges); tap('dive', diveCard); tap('pause', pause);
$('super').onclick = () => moment('power'); $('patch').onclick = () => moment('heal');
addEventListener('blur', () => { if (!state.asking && !state.hubPause) letGo(); });
document.addEventListener('visibilitychange', () => { sound.hush(document.hidden); if (document.hidden) pause(); });

// ---------------------------------------------------------------- the loop

const stage = new Stage($('canvas'), art);
let last = 0, lag = 0, hudAt = 0;
function tick(ms) { for (lag += ms; lag >= 1000 / 60; lag -= 1000 / 60) { state.run.clock += 1 / 60; state.game.step(1 / 60, input()); if (state.mode !== 'play') { lag = 0; return; } } }
function frame(now) {
  const ms = Math.min(80, now - last);
  last = now;
  if (state.mode === 'play' && !state.hubPause && !state.paused && !state.asking && !state.still) {
    tick(ms);
    if (state.mode === 'play') { stage.paint(state.game, ms / 1000); hudAt += ms; if (hudAt > 60) { hudAt = 0; hud(); } }
  } else lag = 0;
  requestAnimationFrame(frame);
}
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
if (debug) window.__blob = { state, save, keep, BK, HUB, map, start, stage, hud, tick, story, party, dive, camp, badges, heroes, art, sound };
document.fonts?.load?.('700 30px Fredoka');
map();
HUB.send({ type: 'ready' });
requestAnimationFrame(frame);
