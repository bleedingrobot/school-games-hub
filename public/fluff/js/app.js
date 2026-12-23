'use strict';
/**
 * Fists of Fluff: the map of Plushmore, the story, the workshop, the heroes, the toy album, the controls and the play loop.
 * Rules are in engine.js, levels in levels.js, drawing in render.js. The hub page says which levels are done (HUB progress);
 * stars, buttons, upgrades and heroes are in the pupil's own save, the localStorage key `fluff.save`.
 */
const $ = (id) => document.getElementById(id);
const sound = new Soundtrack(), art = {}, keys = new Set(), held = new Map(), stick = { x: 0, y: 0 };
const SUPER_SECONDS = 12, SUPER_AFTER = 6, RIBBON = 0.5;
const KEY = 'fluff.save';
const fresh = () => ({ stars: {}, ribbons: {}, buttons: 0, up: {}, heroes: ['bear'], hero: 'bear', told: {}, bestRun: 0, cheered: 0, starTotal: 0, times: {} });
const load = () => { try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return fresh(); } };
const save = load();
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* a private window: play on */ } };
const state = { mode: 'loading', level: 0, leftToday: HUB.alone ? null : 0, district: 0, game: null, n: 1, run: null, paused: false, settling: false };
if (HUB.alone) state.level = FO.LAST;
const debug = new URLSearchParams(location.search).has('debug') || sessionStorage.getItem('fluff-test') === '1';

// ---------------------------------------------------------------- pictures

const list = [];
for (const h of Object.keys(FO.heroes)) for (const p of ['idle', 'walk', 'punch', 'kick', 'grab', 'throw', 'hurt', 'repair']) list.push([`${h}-${p}`, 'heroes']);
for (const f of Object.keys(FO.foes)) list.push([f, 'foes'], [`${f}-strike`, 'foes']);
for (const p of ['box-shut', 'box-open', 'crate', 'chair', 'drum', 'stall', 'blocks', 'machine', 'train', 'ball', 'cage']) list.push([p, 'props']);
for (const [p] of FO.pals) list.push([`pal-${p}`, 'pals']);
for (const d of FO.districts) list.push([`bg-${d.id}`, 'scenes', d.id]);
const where = (key) => { const it = list.find((l) => l[0] === key); return it ? `art/${it[1]}/${it[2] || it[0]}.webp` : ''; };
const loading = {};
/** Loads a picture once; the game draws a simple toy until it is there. */
const want = (key) => (loading[key] ||= new Promise((done) => { const im = new Image(); im.onload = () => { art[key] = im; done(true); }; im.onerror = () => done(false); im.src = where(key); }));
/** An <img> that disappears if the picture isn't painted. */
const pic = (key, cls = '') => `<img class="${cls}" src="${where(key)}" alt="" onerror="this.style.visibility='hidden'" />`;
/** Everything one level needs. */
const forLevel = (level) => {
  const foes = new Set(level.groups.flat());
  for (const f of [...foes]) for (const [, who] of FO.foes[f].calls || []) who.forEach((w) => foes.add(w));
  return Promise.all([`bg-${FO.districts[level.district].id}`, ...[...foes].flatMap((f) => [f, `${f}-strike`]), ...list.filter(([k, dir]) => dir === 'props' || (dir === 'heroes' && k.startsWith(`${save.hero}-`))).map(([k]) => k), `pal-${level.pal[0]}`, 'pal-puppy'].map(want));
};

// ---------------------------------------------------------------- screens and cards

const screen = (mode) => {
  state.mode = mode;
  for (const [id, on] of [['map', 'map'], ['arena', 'play'], ['story', 'story']]) $(id).hidden = on !== mode;
  $('loading').hidden = mode !== 'loading';
  letGo();
};
const letGo = () => { keys.clear(); held.clear(); stick.x = stick.y = 0; if (state.game) state.game.buffered = null; document.querySelectorAll('.held').forEach((b) => b.classList.remove('held')); };
/** A card over the game. buttons: [words, what it does, look]; looks: 'go' (main), 'gold' (big, glowing), 'small'. */
function card(html, buttons, look = '') {
  letGo();
  const box = $('card');
  box.className = look; box.innerHTML = html;
  const row = document.createElement('div'); row.className = 'row';
  for (const [words, act, kind] of buttons) { const b = document.createElement('button'); b.className = kind || 'plain'; b.innerHTML = words; b.onclick = () => { sound.unlock(); sound.fx('tap'); act(b); }; row.append(b); }
  box.append(row);
  $('cover').hidden = false; state.paused = true;
  (row.querySelector('.gold') || row.querySelector('.go') || row.querySelector('button'))?.focus({ preventScroll: true });
}
const uncard = () => { $('cover').hidden = true; $('card').innerHTML = ''; state.paused = false; letGo(); };
const starRow = (bits, cls = '') => `<span class="stars ${cls}">${[1, 2, 4].map((b) => `<i class="${bits & b ? 'on' : ''}">★</i>`).join('')}</span>`;
const starCount = () => Object.values(save.stars).reduce((n, b) => n + [1, 2, 4].filter((x) => b & x).length, 0);

// ---------------------------------------------------------------- the map

const isOpen = (n) => n <= state.level || (n === state.level + 1 && n <= FO.LAST && (state.leftToday === null || state.leftToday > 0));
function map(to) {
  screen('map');
  state.game = null;
  sound.music('adventure');
  const next = Math.min(FO.LAST, state.level + 1);
  if (to === undefined) to = Math.floor((next - 1) / 6);
  state.district = to;
  const d = FO.districts[to];
  want(`bg-${d.id}`);
  $('scene').style.setProperty('--tint', d.colour);
  $('scene').style.backgroundImage = `url("${where(`bg-${d.id}`)}"), linear-gradient(${d.sky[1]}, ${d.sky[0]})`;
  $('place').innerHTML = `${d.name}<span>${FO.districts.map((o, i) => `<i class="${i === to ? 'on' : i * 6 < next ? 'was' : ''}"></i>`).join('')}</span>`;
  $('before').disabled = to === 0; $('after').disabled = to === 5;
  $('purse').innerHTML = `<i class="btn"></i>${save.buttons}`;
  $('purse').setAttribute('aria-label', `${save.buttons} buttons`);
  drawSound();
  const box = $('toys');
  box.innerHTML = '';
  for (const l of FO.levels.slice(to * 6, to * 6 + 6)) {
    const done = l.n <= state.level, open = isOpen(l.n), b = document.createElement('button');
    b.className = `toy ${done ? 'done' : open ? 'next' : 'shut'}${l.goal === 'boss' ? ' boss' : ''}`;
    const later = l.n === state.level + 1 && !open;
    b.innerHTML = `<span class="face">${done ? pic(`pal-${l.pal[0]}`) : l.goal === 'boss' && open ? pic(d.boss) : open ? pic('box-shut') : later ? '🌙' : '🔒'}${save.ribbons[l.n] ? '<em>🎀</em>' : ''}</span><b>${l.n}. ${done || open ? l.name : '???'}</b>${done ? starRow(save.stars[l.n] || 1) : `<small>${open ? (l.n === state.level + 1 ? 'Tap to play!' : '') : later ? 'Tomorrow' : ''}</small>`}`;
    b.disabled = !open;
    b.onclick = () => { sound.unlock(); sound.fx('tap'); start(l.n); };
    box.append(b);
  }
  const left = state.leftToday;
  $('today').textContent = state.level >= FO.LAST ? 'Everyone is home! Play any level again for more stars.' : left === null ? '' : left > 0 ? `${left} new ${left === 1 ? 'toy' : 'toys'} to rescue today` : 'More toys to rescue tomorrow! Play any level again for stars and buttons.';
  $('today').hidden = !$('today').textContent;
  $('heroes').innerHTML = `${pic(`${save.hero}-idle`)}<span>Heroes</span>`;
  const canBuy = Object.entries(FO.upgrades).some(([k, u]) => (u.costs[save.up[k] || 0] ?? Infinity) <= save.buttons);
  $('workshop').innerHTML = `<i class="ico">🧵</i><span>Workshop</span>${canBuy ? '<em>!</em>' : ''}`;
  $('album').innerHTML = `<i class="ico">🧸</i><span>Toys ${Math.min(state.level, FO.LAST)}/${FO.LAST}</span>`;
  settle();
}
/** A level won but never counted (the internet was away): tell the hub again. */
async function settle() {
  const n = state.level + 1;
  if (HUB.alone || state.settling || n > FO.LAST || !save.stars[n]) return;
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

// ---------------------------------------------------------------- workshop, heroes, album

function workshop() {
  const rows = Object.entries(FO.upgrades).map(([k, u]) => {
    const at = save.up[k] || 0, cost = u.costs[at];
    return `<li><i class="ico">${u.icon}</i><div><b>${u.name}</b><small>${u.each}</small><span class="pips">${u.costs.map((_, i) => `<i class="${i < at ? 'on' : ''}"></i>`).join('')}</span></div>${cost === undefined ? '<b class="full">Full!</b>' : `<button data-buy="${k}" class="${cost <= save.buttons ? 'go' : 'plain'}" ${cost <= save.buttons ? '' : 'disabled'}><i class="btn"></i>${cost}</button>`}</li>`;
  }).join('');
  card(`<h2>Stitches’ workshop</h2><p>You have <i class="btn"></i><b>${save.buttons}</b> buttons. Win more by bopping toys and opening boxes.</p><p class="tiny">Each upgrade: one maths question</p><ul class="shop">${rows}</ul>`, [['Back to the map', () => { uncard(); map(state.district); }, 'go']], 'wide');
  $('card').querySelectorAll('[data-buy]').forEach((b) => (b.onclick = async () => {
    const k = b.dataset.buy, at = save.up[k] || 0, cost = FO.upgrades[k].costs[at], shop = b.closest('.shop');
    if (state.asking || !(cost <= save.buttons)) return;
    // One maths question first. Wrong or "Not now" spends nothing.
    state.asking = true;
    const right = await HUB.maths('upgrade');
    state.asking = false; letGo();
    if (!right || cost > save.buttons || (save.up[k] || 0) !== at) return;
    save.buttons -= cost; save.up[k] = at + 1; keep(); sound.fx('super');
    if (shop.isConnected) workshop();
  }));
}
function heroes() {
  const cards = Object.entries(FO.heroes).map(([k, h]) => {
    const mine = save.heroes.includes(k), on = save.hero === k;
    const dots = (n) => '●'.repeat(Math.max(1, Math.min(5, Math.round(3 + (n - 1) * 9)))).padEnd(5, '○');
    return `<li class="${on ? 'on' : ''}">${pic(`${k}-idle`, mine ? '' : 'dark')}<b>${h.name}</b><small>${h.line}</small><small class="stat">Bop ${dots(h.bop)}<br>Speed ${dots(h.speed)}<br>Stuffing ${dots(h.stuffing / 108)}</small>${on ? '<b class="full">Playing</b>' : mine ? `<button class="plain" data-pick="${k}">Pick</button>` : `<button class="gold" data-win="${k}">Unlock <small>Maths</small></button>`}</li>`;
  }).join('');
  card(`<h2>Who is going?</h2><ul class="squad">${cards}</ul>`, [['Back to the map', () => { uncard(); map(state.district); }, 'go']], 'wide');
  $('card').querySelectorAll('[data-pick]').forEach((b) => (b.onclick = () => { save.hero = b.dataset.pick; keep(); sound.fx('squeak'); heroes(); }));
  $('card').querySelectorAll('[data-win]').forEach((b) => (b.onclick = async () => {
    if (state.asking) return;
    state.asking = true;
    const right = await HUB.maths('hero');
    state.asking = false;
    if (right) { save.heroes.push(b.dataset.win); save.hero = b.dataset.win; keep(); sound.fx('super'); }
    heroes();
  }));
}
function album() {
  const toys = FO.levels.map((l) => `<li class="${l.n <= state.level ? '' : 'dark'}">${l.n <= state.level ? pic(`pal-${l.pal[0]}`) : '<span class="q">?</span>'}<small>${l.n <= state.level ? l.pal[1] : '&nbsp;'}</small>${save.ribbons[l.n] ? '<em>🎀</em>' : ''}</li>`).join('');
  card(`<h2>Toys rescued: ${Math.min(FO.LAST, state.level)} of ${FO.LAST}</h2><p>${Object.keys(save.ribbons).length} gold ribbons, ${starCount()} of ${FO.LAST * 3} stars</p><ul class="toys">${toys}</ul>`, [['Back to the map', () => { uncard(); }, 'go']], 'wide');
}

// ---------------------------------------------------------------- the story

function story(panels, district, after) {
  screen('story');
  sound.music('adventure');
  let i = 0;
  const d = FO.districts[district];
  $('story-place').style.backgroundImage = `url("${where(`bg-${d.id}`)}"), linear-gradient(${d.sky[1]}, ${d.sky[0]})`;
  const names = { bear: 'Bear', cotton: 'Mr Cotton' };
  const show = () => {
    const [who, line] = panels[i], pal = who.startsWith('pal-') && FO.pals.find((p) => `pal-${p[0]}` === who);
    const im = $('story-who');
    im.style.visibility = ''; im.onerror = () => { im.style.visibility = 'hidden'; };
    im.src = where(who === 'bear' ? 'bear-idle' : who);
    im.classList.toggle('right', who !== 'bear'); im.style.animation = 'none'; void im.offsetWidth; im.style.animation = '';
    $('story-name').textContent = pal ? pal[1] : names[who] || FO.foes[who]?.name || who;
    $('story-line').textContent = line;
    $('story-next').textContent = i < panels.length - 1 ? 'Next' : 'Let’s go!';
    $('story-next').focus({ preventScroll: true });
  };
  $('story-next').onclick = () => { sound.unlock(); sound.fx('tap'); if (++i < panels.length) show(); else after(); };
  show();
}

// ---------------------------------------------------------------- a level

async function start(n) {
  if (!isOpen(n)) return;
  const level = FO.levels[n - 1];
  state.n = n;
  state.run = { wave: 0, gold: false, fell: false, usedSuper: false, usedPatch: false, usedStand: false, buttons: 0, best: 0, clock: 0 };
  const ready = forLevel(level);
  if (FO.story[n] && !save.told[n]) return story(FO.story[n], level.district, () => { save.told[n] = 1; keep(); begin(ready); });
  begin(ready);
}
async function begin(ready) {
  screen('loading');
  await Promise.race([ready, new Promise((r) => setTimeout(r, 6000))]);
  if (state.mode === 'loading') fight();
}
function fight() {
  const level = FO.levels[state.n - 1], r = state.run;
  state.game = new Belt(level, events, { hero: save.hero, up: save.up, wave: r.wave, gold: r.gold });
  state.game.buttons = r.buttons;
  screen('play');
  sound.music(level.goal === 'boss' && r.wave === 2 ? 'boss' : 'adventure');
  hud(); stage.paint(state.game);
}
function events(name, data) {
  const g = state.game, r = state.run, level = FO.levels[state.n - 1];
  if (name === 'sound') return sound.fx(data);
  if (name === 'call') return sound.say(data);
  if (name === 'gate') { r.wave = data; r.buttons = g.buttons; r.gold = g.gold; if (level.goal === 'boss' && data === 2) sound.music('boss'); return; }
  if (name === 'knocked') { r.fell = true; setTimeout(() => knocked(data), 750); }
  if (name === 'box') won();
}
/** Keeps what the hub's leaderboard ranks: the longest run of bops and all the toys cheered up. */
function tally(g) {
  state.run.best = Math.max(state.run.best, g.best);
  save.bestRun = Math.max(save.bestRun, g.best);
  save.cheered += g.popped - (g.counted || 0); g.counted = g.popped;
}
function knocked(why) {
  const r = state.run;
  if (state.mode !== 'play') return;
  tally(state.game); keep();
  const again = () => { uncard(); fight(); };
  const buttons = r.usedStand ? [['Try this bit again', again, 'go']] : [['★ Back on your paws! <small>Answer a maths question</small>', async (b) => {
    if (state.asking) return;
    state.asking = true; b.disabled = true;
    const right = await HUB.maths('revive');
    state.asking = false;
    if (state.mode !== 'play') return;
    r.usedStand = true;
    if (!right) return knocked('Not this time. You can still try this bit again.');
    uncard(); state.game.standUp();
  }, 'gold'], ['Try this bit again', again, 'small']];
  card(`<h2>Oof! Knocked down</h2><p>${why}</p>`, [...buttons, ['Map', () => { uncard(); map(state.district); }, 'small']], 'narrow');
}
async function won() {
  const g = state.game, r = state.run, n = state.n, level = FO.levels[n - 1], first = !save.stars[n];
  r.gold = g.gold; tally(g);
  const bits = 1 | (g.gold ? 2 : 0) | (r.fell ? 0 : 4), had = save.stars[n] || 0, more = [1, 2, 4].filter((b) => bits & b && !(had & b)).length;
  save.stars[n] = had | bits; save.starTotal = starCount();
  save.times[n] = Math.min(save.times[n] || Infinity, Math.round(r.clock * 1000));
  const found = Math.round((g.buttons + 15 + more * 8) * g.stats.lucky);
  save.buttons += found;
  keep();
  sound.music(null); sound.say(n === FO.LAST && first ? 'Everyone is home!' : 'Toy rescued!');
  const counted = HUB.finish(n);
  if (HUB.alone) state.level = Math.max(state.level, n);
  await new Promise((done) => setTimeout(done, 1900));
  if (state.game !== g) return;
  const toy = `<div class="hooray">${pic(`pal-${level.pal[0]}`)}</div>`;
  const show = (ribbon) => {
    const total = found + (ribbon ? Math.round(found * RIBBON) : 0);
    const next = async (go) => { await Promise.race([counted, new Promise((r2) => setTimeout(r2, 4000))]); uncard(); go(); };
    const after = () => (FO.after[n] && !save.told[`a${n}`] ? story(FO.after[n], level.district, () => { save.told[`a${n}`] = 1; keep(); n === FO.LAST ? party() : map(Math.min(5, Math.floor(n / 6))); }) : null);
    const plain = !FO.after[n] || save.told[`a${n}`];
    const row = [];
    if (plain && n < FO.LAST) row.push(['Next toy', () => next(() => (isOpen(n + 1) ? start(n + 1) : map(Math.floor(n / 6)))), 'go']);
    row.push([plain ? 'Map' : 'Next', () => next(() => after() ?? (plain && map(state.district))), plain && n < FO.LAST ? 'plain' : 'go']);
    if (plain) row.push(['Play again', () => next(() => start(n)), 'plain']);
    card(`${toy}<h2>${level.pal[1]} is safe!</h2>${starRow(bits, 'huge')}<ul class="how"><li class="on">Toy rescued</li><li class="${bits & 2 ? 'on' : ''}">Golden button found</li><li class="${bits & 4 ? 'on' : ''}">Never knocked down</li></ul><p><i class="btn"></i><b>+${total}</b> buttons ${ribbon ? '🎀 Gold ribbon!' : ''}</p><p class="tiny">Best run of bops: ${r.best}</p>`, row, 'narrow');
    if (r.best >= 25) sound.say('Great bopping!');
  };
  card(`${toy}<h2>You rescued ${level.pal[1]}!</h2><p>Win a gold ribbon for ${level.pal[1]} and <b>${Math.round(found * RIBBON)} more buttons</b>.</p>`, [['🎀 Gold ribbon! <small>Answer a maths question</small>', async (b) => {
    if (state.asking) return;
    state.asking = true; b.disabled = true;
    const right = await HUB.maths('bonus');
    state.asking = false;
    if (right) { save.ribbons[n] = 1; save.buttons += Math.round(found * RIBBON); keep(); sound.fx('win'); }
    show(right);
  }, 'gold'], ['No thanks', () => show(false), 'small']], 'narrow');
}
function party() {
  map(5);
  sound.fx('win');
  card(`<h2>Everyone is home!</h2><div class="crowd">${FO.pals.map((p) => pic(`pal-${p[0]}`)).join('')}</div><p>All ${FO.LAST} toys are safe, and Mr Cotton is coming to tea. Can you win every star and every gold ribbon?</p>`, [['Hooray!', () => { uncard(); map(5); }, 'go']], 'wide');
}
async function moment(kind) {
  const g = state.game, r = state.run;
  if (state.mode !== 'play' || state.asking || state.paused || !g || g.finished) return;
  if (kind === 'power' ? r.usedSuper || g.time < SUPER_AFTER : r.usedPatch || g.p.hp >= g.p.max * 0.5) return;
  state.asking = true;
  r[kind === 'power' ? 'usedSuper' : 'usedPatch'] = true;
  const right = await HUB.maths(kind);
  state.asking = false;
  if (state.game !== g || g.finished) return;
  if (!right) return g.message('Not this time. Keep bopping!', 1.8);
  if (kind === 'power') { g.superFluff(SUPER_SECONDS); sound.say('Super Fluff!'); } else g.patchUp();
}
function pause() {
  if (state.mode !== 'play' || state.paused || state.game.finished) return;
  const level = FO.levels[state.n - 1];
  card(`<h2>Paused</h2><p>${level.n}. ${level.name}</p><dl><dt>Bop</dt><dd>J or Z</dd><dt>Kick</dt><dd>K or X</dd><dt>Grab, then throw</dt><dd>L or C</dd><dt>Roll out of the way</dt><dd>Space</dd><dt>Fluff Spin, when it is full</dt><dd>U or V</dd><dt>Sew with a spool of thread</dt><dd>R</dd></dl>`,
    [['Keep playing', uncard, 'go'], [sound.on ? 'Sound on' : 'Sound off', () => { flipSound(); pauseAgain(); }, 'plain'], ['Start again', () => { uncard(); start(state.n); }, 'plain'], ['Map', () => { uncard(); map(state.district); }, 'plain']], 'narrow');
}
const pauseAgain = () => { uncard(); pause(); };

// ---------------------------------------------------------------- the first level shows you how

/** One thing to do at a time, following what the player does. Returns [words, the button to light up]. */
function coach(g) {
  if (state.n !== 1 || state.level >= 1 && !HUB.alone) return null;
  const touch = document.body.classList.contains('touch'), p = g.p, foe = g.enemies.find((e) => e.hp > 0), done = (state.coach ||= { bops: 0 });
  if (g.popped >= 2 && g.active && p.meter >= 100) return [touch ? 'Tap Spin for a Fluff Spin!' : 'Press U for a Fluff Spin!', 't-spin'];
  if (foe && Math.abs(foe.x - p.x) > 125) return [touch ? 'Slide your left thumb to walk to the grumpy toy' : 'Use the arrow keys to walk to the grumpy toy', 'stick'];
  if (foe && Math.abs(foe.y - p.y) > 45) return ['Line up with the toy: go up or down', 'stick'];
  if (foe && foe.windUp > 0) return [touch ? 'A red ! means a bop is coming. Tap Roll!' : 'A red ! means a bop is coming. Press Space to roll!', 't-roll'];
  if (foe) return [touch ? (done.bops > 5 ? 'Try Kick, or Grab and throw!' : 'Tap Bop! until the red button pops off') : done.bops > 5 ? 'Try K to kick, or L to grab and throw!' : 'Press J until the red button pops off', done.bops > 5 ? 't-kick' : 't-bop'];
  if (g.wave < 2) return ['Hooray! Bop things for buttons, then keep going →', 'stick'];
  return ['Bop the lock off the toy box to rescue Quackers!', 't-bop'];
}

// ---------------------------------------------------------------- what is on the screen while playing

function hud() {
  const g = state.game, p = g.p, r = state.run;
  const set = (id, words) => { if ($(id).textContent !== words) $(id).textContent = words; };
  set('who', FO.heroes[g.hero].name);
  set('extras', `${'🧵'.repeat(Math.max(0, p.thread))}${p.club ? `  Pillow ×${p.club}` : ''}${g.gold ? '  ⭐' : ''}  🔘 ${g.buttons}`);
  $('hp').style.width = `${(p.hp / p.max) * 100}%`;
  $('hp').className = p.hp < p.max * 0.3 ? 'low' : '';
  $('spin').style.width = `${p.meter}%`;
  document.body.classList.toggle('spin-ready', p.meter >= 100);
  set('spools', p.thread ? ` ×${p.thread}` : ' ×0');
  set('level-name', `${g.level.n}. ${g.level.name}`);
  const tip = coach(g);
  set('goal', tip ? tip[0] : g.goal);
  $('goal').classList.toggle('coach', !!tip);
  document.querySelectorAll('.lit').forEach((b) => b.classList.remove('lit'));
  if (tip) (tip[1] === 'stick' ? $('stick') : document.querySelector(`.${tip[1]}`))?.classList.add('lit');
  set('notice', g.noticeTime > 0 ? g.notice : '');
  set('combo', g.comboTime > 0 && g.hits > 2 ? `${g.hits} bops!` : '');
  $('super').hidden = r.usedSuper || g.time < SUPER_AFTER || g.finished || !g.active || (state.n === 1 && state.level < 1);
  $('patch').hidden = r.usedPatch || p.hp >= p.max * 0.5 || p.hp <= 0 || g.finished;
  const boss = g.enemies.find((e) => e.boss && e.hp > 0);
  $('boss').hidden = !boss;
  if (boss) { set('boss-name', boss.name); $('boss-hp').style.width = `${(boss.hp / boss.max) * 100}%`; }
}

// ---------------------------------------------------------------- controls

function press(id, act, down) {
  if (down) {
    if (state.mode === 'play' && !state.paused && !held.has(id) && FO.actions.includes(act)) { state.game.queueAction(act); if (state.coach && act === 'punch') state.coach.bops++; }
    held.set(id, act); keys.add(act);
  } else { const was = held.get(id); held.delete(id); if (![...held.values()].includes(was)) keys.delete(was); }
}
addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  sound.unlock();
  if (state.hubPause) return;
  document.body.classList.remove('touch');
  if (!$('cover').hidden) { if ((e.code === 'Escape' || e.code === 'KeyP') && state.mode === 'play' && !state.game.finished) { e.preventDefault(); $('card').querySelector('.row .go')?.click(); } return; }
  if (state.mode !== 'play') return;
  const act = FO.keys[e.code];
  if (act) { e.preventDefault(); if (!e.repeat) press(e.code, act, true); }
  else if (e.code === 'Digit1') moment('power');
  else if (e.code === 'Digit2') moment('heal');
  else if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); pause(); }
});
addEventListener('keyup', (e) => press(e.code, FO.keys[e.code], false));
document.querySelectorAll('[data-act]').forEach((b) => {
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); sound.unlock(); if (state.mode !== 'play' || state.paused) return; b.setPointerCapture(e.pointerId); press(`p${e.pointerId}`, b.dataset.act, true); b.classList.add('held'); });
  const up = (e) => { press(`p${e.pointerId}`, b.dataset.act, false); b.classList.remove('held'); };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, up);
});
// The stick: put a thumb down anywhere on the left half of the game and slide.
let thumb = null;
const arena = $('arena'), knob = $('stick').firstElementChild;
arena.addEventListener('pointerdown', (e) => {
  sound.unlock();
  if (e.pointerType !== 'mouse') document.body.classList.add('touch');
  if (thumb || e.pointerType === 'mouse' || e.target.closest('button') || e.clientX > innerWidth * 0.5 || state.paused) return;
  e.preventDefault();
  thumb = { id: e.pointerId, x: e.clientX, y: e.clientY };
  arena.setPointerCapture(e.pointerId);
  $('stick').style.cssText = `left:${e.clientX}px;top:${e.clientY}px;bottom:auto`; $('stick').classList.add('on');
});
arena.addEventListener('pointermove', (e) => {
  if (!thumb || e.pointerId !== thumb.id) return;
  const dx = e.clientX - thumb.x, dy = e.clientY - thumb.y, d = Math.hypot(dx, dy), k = Math.min(1, d / 46);
  stick.x = d < 9 ? 0 : (dx / d) * k; stick.y = d < 9 ? 0 : (dy / d) * k;
  knob.style.transform = `translate(${stick.x * 34}px, ${stick.y * 34}px)`;
});
const lift = (e) => { if (!thumb || e.pointerId !== thumb.id) return; thumb = null; stick.x = stick.y = 0; knob.style.transform = ''; $('stick').style.cssText = ''; $('stick').classList.remove('on'); };
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) arena.addEventListener(t, lift);
for (const t of ['contextmenu', 'dblclick', 'gesturestart']) addEventListener(t, (e) => e.preventDefault());

const tap = (id, act) => { $(id).onclick = () => { sound.unlock(); sound.fx('tap'); act(); }; };
tap('home', () => HUB.send({ type: 'home' })); tap('goals', () => HUB.send({ type: 'goals' })); $('sound').onclick = flipSound;
tap('before', () => map(Math.max(0, state.district - 1))); tap('after', () => map(Math.min(5, state.district + 1)));
tap('heroes', heroes); tap('workshop', workshop); tap('album', album); tap('pause', pause);
$('super').onclick = () => moment('power'); $('patch').onclick = () => moment('heal');
addEventListener('blur', () => { if (!state.asking && !state.hubPause) { letGo(); } });
document.addEventListener('visibilitychange', () => { sound.hush(document.hidden); if (document.hidden) pause(); });

// ---------------------------------------------------------------- the loop

const stage = new PuppetStage($('canvas'), art);
let last = 0, lag = 0, hudAt = 0;
function tick(ms) {
  for (lag += ms; lag >= 1000 / 60; lag -= 1000 / 60) { state.run.clock += 1 / 60; state.game.step(1 / 60, keys, stick); if (state.mode !== 'play') { lag = 0; return; } }
}
function frame(now) {
  const ms = Math.min(90, now - last);
  last = now;
  if (state.mode === 'play' && !state.hubPause && !state.paused && !state.asking && !state.still) {
    tick(ms);
    if (state.mode === 'play') { stage.paint(state.game); hudAt += ms; if (hudAt > 60) { hudAt = 0; hud(); } }
  } else lag = 0;
  requestAnimationFrame(frame);
}
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
if (debug) window.__fluff = { state, save, keep, FO, HUB, map, start, stage, hud, tick, story, won: () => { state.game.finished = true; won(); }, party };
want('box-shut');
document.fonts?.load?.('700 30px Fredoka');
if (HUB.alone) state.leftToday = null;
map();
HUB.send({ type: 'ready' });
requestAnimationFrame(frame);
