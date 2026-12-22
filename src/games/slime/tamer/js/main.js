// Slime Tamer in the hub: title, story pages, town, gates, battles and the save. From Slime Tamer: The Wobble Gates by
// ywchen0711 (MIT). Changed for the hub: its maths moments (power, treat, rescue, fuse, chest), floors kept by the server
// (road.js), one save, our own cards in place of the browser's pop-ups. `?debug` (or window.__slimeDebug) gives window.GAME.
import { W, initWorld, setScreen, setSky } from './world.js';
import { t, L } from './i18n.js';
import { el, btn, clear, bar, toast, sleep, dialog } from './dom.js';
import * as A from './audio.js';
import { HUB } from './hub.js';
import { BY_ID, SLIMES, GATES, STARTERS, ITEMS, statsOf, gateOf, scoutChance } from './rules.js';
import { stepOf, lastStep, stepState, gatesCleared } from './road.js';
import * as S from './state.js';
import * as B from './battle-core.js';
import { BattleView } from './battle-view.js';
import { createTown, createTitle } from './town.js';
import { createDungeon } from './dungeon.js';
import { pumpPortraits, portraitImg, trimPools } from './slimes3d.js';
import * as UI from './ui.js';
import { STORY } from './story.js';
import '../css/style.css';

const G = {
  W, S, B, UI, HUB, rules: { BY_ID, SLIMES, GATES, STARTERS, statsOf, scoutChance }, step: { stepOf, lastStep, stepState },
  state: null, mode: 'boot', ui: null, canvas: null, screen: null, dungeon: null, cur: null, input: null,
  /** The hub's word on the road: the highest step finished, and the new ones left today (null: no limit). */
  road: { level: 0, left: 0 }, maths: { done: 0, of: 5 },
  sfx: (n) => A.sfx(n), music: (n) => A.music(n),
  setScreen(scene, camera, update) { setScreen(scene, camera, (dt, tt) => { update(dt, tt); pumpPortraits(8); }); },
  partyMons() { return S.partyMons(G.state); },
  cleared: () => gatesCleared(G.road.level),
  /** A card or a panel is over the floor: everybody waits. */
  blocked: () => UI.panelOpen() || !!G.ui.querySelector('.askwrap, .book'),
  confirm: (title, yes, text = '', no = t('cancel')) => (G.autoConfirm ? Promise.resolve(true) : dialog({ title, text, ok: yes, no }).then((v) => v === 'ok')),
  ask: (kind) => HUB.maths(kind),
};
G.bview = new BattleView(G);
if (new URLSearchParams(location.search).has('debug') || window.__slimeDebug || window.parent.__slimeDebug) window.GAME = G;

function boot() {
  G.canvas = document.getElementById('gl');
  G.ui = document.getElementById('ui');
  initWorld(G.canvas);
  addEventListener('pointerdown', () => A.unlock());
  addEventListener('keydown', () => A.unlock());
  addEventListener('contextmenu', (e) => e.preventDefault());
  HUB.on.pause = (m) => { W.paused = m.on === true; if (W.paused && G.dungeon) G.dungeon.clearInput(); };
  HUB.on.sound = (m) => { A.setMuted(!m.on); for (const b of document.querySelectorAll('.snd')) b.textContent = m.on ? '🔊' : '🔇'; };
  HUB.on.maths = (m) => { G.maths = { done: m.done, of: m.of }; const c = G.ui.querySelector('.b-goals .lb'); if (c) c.textContent = goalsLabel(); };
  HUB.on.progress = (m) => {
    const was = G.road.level + ':' + G.road.left;
    G.road = { level: m.level, left: m.leftToday };
    if (G.mode === 'town' && was !== m.level + ':' + m.leftToday) G.refreshTown();
  };
  if (HUB.alone) G.road = { level: Number(new URLSearchParams(location.search).get('level')) || 0, left: null };
  title();
  HUB.send({ type: 'ready' });
}
const goalsLabel = () => (G.maths.done ? `${t('b_goals')} ${G.maths.done}/${G.maths.of}` : t('b_goals'));

// ---- the save ----
let dirty = 0;
function readSave() { try { const x = localStorage.getItem(S.SAVE_KEY); return x ? S.deserialize(x) : null; } catch { return null; } }
G.autosave = () => {
  if (!G.state) return;
  try { localStorage.setItem(S.SAVE_KEY, S.serialize(G.state)); } catch { /* A private window: nothing to keep. */ }
  clearTimeout(dirty);
  dirty = setTimeout(() => HUB.send({ type: 'dirty' }), 400);
};

function leaveScreen() {
  UI.closePanel();
  if (G.screen && G.screen.dispose) G.screen.dispose();
  G.screen = null;
  if (G.dungeon) { G.dungeon.dispose(); G.dungeon = null; }
  clear(G.ui);
}
const icon = (sign, label, fn, cls = '') => { const b = btn(sign, 'icon ' + cls, fn); b.setAttribute('aria-label', label); b.title = label; return b; };
function topbar(extra = [], hub = true) {
  const top = el('div', 'topbar'), tools = el('div', 'tools');
  tools.append(...extra, icon(A.isMuted() ? '🔇' : '🔊', t('sound'), () => HUB.alone ? HUB.on.sound({ on: A.isMuted() }) : HUB.send({ type: 'sound', on: A.isMuted() }), 'snd'));
  if (hub) tools.append(icon('⌂', t('home'), () => { G.autosave(); HUB.send({ type: 'home' }); }));
  top.appendChild(tools);
  return top;
}

// ---- title ----
function title() {
  if (G.mode === 'title') { clear(G.ui); } else {
    leaveScreen(); G.mode = 'title';
    setSky('#9fe0ff', '#fff4d8');
    const sc = G.screen = createTitle(['cute_001_dewdrop', 'cute_003_puddi', 'cute_008_twinkle', 'cute_004_cottontail', 'spooky_002', 'spooky_004', 'spooky_012']);
    G.setScreen(sc.scene, sc.camera, sc.update);
    G.music('title');
  }
  const box = el('div', 'title');
  const logo = el('div', 'logo'); logo.append(el('h1', '', t('title')), el('div', 'sub', t('subtitle')));
  const save = readSave();
  const go = btn(t(save ? 'carryOn' : 'play'), 'primary big', () => {
    G.sfx('click');
    if (save) { G.state = save; town(); } else G.book(STORY.intro.pages, chooseStarter, STORY.intro.title, 'town');
  });
  const foot = el('div', 'tfoot'); foot.append(go, el('div', 'credit', 'Based on Slime Tamer: The Wobble Gates by ywchen0711 (MIT)'));
  box.append(logo, foot);
  G.ui.append(topbar(), box);
}
// ---- book pages, each read aloud by the hub in Bella's voice ----
G.book = function (pages, done, ttl, picture) {
  UI.closePanel();
  let i = 0;
  const wrap = el('div', 'book'), page = el('div', 'page'), art = UI.placeArt(picture, 'bpic');
  const text = el('div', 'btext'), foot = el('div', 'bfoot'), num = el('span', 'pn');
  const say = () => HUB.send({ type: 'say', text: pages[i] });
  const end = () => { HUB.send({ type: 'say', text: '' }); wrap.remove(); if (done) done(); };
  const next = btn(t('next'), 'primary', () => { G.sfx('click'); i++; if (i >= pages.length) end(); else show(); });
  foot.append(btn(t('skip'), 'ghost small', () => { G.sfx('click'); end(); }), icon('🔈', t('hear'), say, 'say'), num, next);
  if (art) page.appendChild(art);
  if (ttl) page.appendChild(el('div', 'bhead', ttl));
  page.append(text, foot); wrap.appendChild(page); G.ui.appendChild(wrap);
  const show = () => { text.textContent = pages[i]; num.textContent = pages.length > 1 ? `${i + 1} / ${pages.length}` : ''; next.textContent = i === pages.length - 1 ? t('ok') : t('next'); text.scrollTop = 0; next.focus(); if (!A.isMuted()) say(); };
  show();
};
function chooseStarter() {
  clear(G.ui); G.ui.appendChild(topbar());
  const wrap = el('div', 'starter'), row = el('div', 'starters');
  wrap.append(el('h2', '', t('chooseStarter')), el('p', 'hint', t('starterNote')));
  for (const sid of STARTERS) {
    const sp = BY_ID.get(sid), c = el('div', 'scard');
    c.append(portraitImg(sid, 'pic big'), el('b', '', L(sp)), UI.famTag(sp.family), el('p', 'about', sp.about),
      btn(t('choose'), 'primary', () => { G.sfx('join'); startGame(sid); }));
    row.appendChild(c);
  }
  wrap.appendChild(row); G.ui.appendChild(wrap);
}
function startGame(sid) { G.state = S.newGame(sid); town(); }
G.newGameQuick = (sid = STARTERS[0]) => startGame(sid);

// ---- town ----
function town() {
  leaveScreen(); G.mode = 'town'; G.cur = null;
  S.healAll(G.state);   // coming home is a rest for everybody
  setSky('#a8e4ff', '#f4ffe8');
  townScreen();
  G.music('town');
  const hud = el('div', 'townhud');
  const top = topbar(); top.prepend(el('div', 'tinfo'));
  const menu = el('div', 'bmenu');
  const B2 = (k, sign, fn) => { const b = btn('', 'bld b-' + k, () => { G.sfx('click'); fn(); }); b.append(el('span', 'ic', sign), el('span', 'lb', k === 'goals' ? goalsLabel() : t('b_' + k))); return b; };
  menu.append(
    B2('gate', '🌀', () => UI.gatePanel(G)), B2('party', '🫧', () => UI.partyPanel(G)), B2('fuse', '✨', () => UI.fusePanel(G)),
    B2('shop', '🛒', () => UI.shopPanel(G)), B2('dex', '📖', () => UI.dexPanel(G)), B2('story', '📜', () => UI.storyBookPanel(G)),
    B2('goals', '🎯', () => HUB.send({ type: 'goals' })),
  );
  hud.append(top, el('div', 'tparty'), menu);
  G.ui.appendChild(hud);
  townHud();
  G.autosave();
}
function townScreen() {
  if (G.screen && G.screen.dispose) G.screen.dispose();
  const sc = G.screen = createTown(G.state, G.cleared().length);
  G.setScreen(sc.scene, sc.camera, sc.update);
}
function townHud() {
  const s = G.state, info = G.ui.querySelector('.tinfo'), party = G.ui.querySelector('.tparty');
  if (!info || !party) return;
  clear(info); clear(party);
  info.append(el('b', '', t('town')), el('span', 'chip', `🪙 ${s.gold}`), el('span', 'chip', '✦ ' + t('shards', Math.min(9, G.cleared().length))), el('span', 'chip', '📖 ' + t('ownedCount', Object.keys(s.owned).length)));
  S.partyMons(s).forEach((m) => party.appendChild(UI.monCard(G, m, { onClick: () => UI.monDetail(G, m.uid, () => UI.closePanel()) })));
}
G.town = town;
G.refreshTown = () => { if (G.mode === 'town') { townScreen(); townHud(); G.autosave(); } };
G.coins = () => { townHud(); G.autosave(); };

// ---- gates ----
/** Into a gate at a floor (from 0), or at its guardian (floor = the gate's floors) once a pupil has been there. */
G.enterGate = (id, floor = 0) => {
  if (stepState(stepOf(id, floor), G.road) !== 'open') return;
  G.cur = { gate: id, floor, visit: Math.floor(Math.random() * 1e6), rescued: false, powered: false };
  floorScreen();
};
const onBossFloor = () => G.cur.floor >= gateOf(G.cur.gate).floors;
const floorName = () => (onBossFloor() ? t('bossFloor') : t('floor', G.cur.floor + 1));
function floorScreen() {
  leaveScreen(); G.mode = 'dungeon';
  const g = gateOf(G.cur.gate), boss = onBossFloor();
  G.cur.powered = false;
  if (boss) G.state.guardian[g.id] = 1;
  setSky(g.sky[0], g.sky[1]);
  const d = G.dungeon = createDungeon(G, { gate: g, floor: G.cur.floor, seed: S.floorSeed(G.state, g.id, G.cur.floor, G.cur.visit), boss });
  G.setScreen(d.scene, d.camera, d.update);
  G.music(boss ? 'boss' : 'gate' + g.music);
  buildHud();
  toast(`${L(g)}: ${floorName()}`, 1800);
  if (G.state.battles === 0) setTimeout(() => { if (G.mode === 'dungeon') toast(t('help'), 6000); }, 1700);
}
function buildHud() {
  const g = gateOf(G.cur.gate), hud = el('div', 'dhud');
  const top = topbar([
    icon('🫧', t('b_party'), () => { G.sfx('click'); UI.fieldPanel(G); }),
    icon('🏘️', t('returnYes'), async () => { G.sfx('click'); if (await G.confirm(t('returnQ'), t('returnYes'), '', t('stay'))) town(); }),
  ]);
  top.prepend(el('div', 'where', `${L(g)}: ${floorName()}`));
  const mm = el('canvas', 'minimap'); mm.width = 150; mm.height = 150;
  hud.append(top, mm, el('div', 'dparty'));
  G.ui.appendChild(hud);
  G.refreshHud();
}
G.refreshHud = () => {
  const party = G.ui.querySelector('.dparty'); if (!party) return;
  clear(party);
  for (const m of S.partyMons(G.state)) {
    const st = statsOf(m), c = el('div', 'pmini' + (m.hp <= 0 ? ' down' : ''));
    c.append(portraitImg(m.sid, 'tiny'));
    const i = el('div', 'i'); i.append(el('span', 'lv', 'Lv' + m.lv), bar(m.hp / st.hp, 'hp'), bar(m.mp / Math.max(1, st.mp), 'mp'));
    c.appendChild(i); party.appendChild(c);
  }
};
let mmT = 0;
G.onFrame = (d) => {
  mmT++; if (mmT % 6) return;
  const c = G.ui.querySelector('.minimap'); if (!c) return;
  const x = c.getContext('2d'), F = d.F, k = c.width / F.w;
  x.clearRect(0, 0, c.width, c.height);
  x.fillStyle = 'rgba(20,16,40,0.55)'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = 'rgba(255,255,255,0.8)';
  for (let y = 0; y < F.h; y++) for (let i = 0; i < F.w; i++) if (F.grid[y * F.w + i] && d.seen[y * F.w + i]) x.fillRect(i * k, y * k, k + 0.5, k + 0.5);
  const dot = (px, pz, col, r = 2.5) => { x.fillStyle = col; x.beginPath(); x.arc((px / d.CELL + 0.5) * k, (pz / d.CELL + 0.5) * k, r, 0, 7); x.fill(); };
  if (d.stairsPos) { const [sx, sy] = d.cell(...d.stairsPos); if (d.seen[sy * F.w + sx]) dot(d.stairsPos[0], d.stairsPos[1], '#a070ff', 3.5); }
  if (d.boss) dot(d.boss.x, d.boss.z, '#ff4a7a', 4);
  for (const ch of d.chests) if (!ch.open) { const [cx, cy] = d.cell(ch.x, ch.z); if (d.seen[cy * F.w + cx]) dot(ch.x, ch.z, '#ffc83a', 2.5); }
  for (const w of d.wilds) if (Math.hypot(w.x - d.P.x, w.z - d.P.z) < 12) dot(w.x, w.z, '#ff7a5a', 2);
  dot(d.P.x, d.P.z, '#3ad0ff', 3.5);
};
const lootText = (l, n = 1) => (l.gold ? t('gotGold', l.gold * n) : t('gotItem', L(ITEMS[l.item]), l.n * n));
const lootName = (l, n) => (l.gold ? `${l.gold * n} 🪙` : `${L(ITEMS[l.item])} ×${l.n * n}`);
/** The golden chest (one a floor) and the guardian's treasure: a right answer doubles it. */
async function goldenLoot(loot, title) {
  const total = [loot.gold ? lootName({ gold: loot.gold }, 2) : '', loot.item ? lootName({ item: loot.item, n: loot.n }, 2) : ''].filter(Boolean).join(' + ');
  const want = await dialog({ title, text: t('goldChestText', total), gold: t('doubleIt'), ok: t('justOpen') });
  const times = want === 'gold' && await G.ask('chest') ? 2 : 1;
  S.takeLoot(G.state, loot, times);
  G.sfx(times === 2 ? 'win' : 'chest');
  toast('🎁 ' + (loot.gold ? lootText({ gold: loot.gold }, times) : lootText(loot, times)), 2600);
  G.autosave();
}
G.onChest = async (c) => {
  const loot = S.chestLoot(G.cur.gate, S.floorSeed(G.state, G.cur.gate, G.cur.floor, G.cur.visit) + c.i * 101);
  if (c.gold) { if (loot.gold) loot.gold = Math.round(loot.gold * 1.5); G.sfx('chest'); await goldenLoot(loot, '✨ ' + t('goldChest')); return; }
  S.takeLoot(G.state, loot); G.sfx('chest'); toast('🎁 ' + lootText(loot)); G.autosave();
};

/** Tells the hub a step is finished and waits for its word. True when the road is now at least that far. */
async function finishStep(step) {
  G.state.stumble = { step: 0, n: 0 };
  G.autosave();
  if (HUB.alone) { G.road.level = Math.max(G.road.level, step); return true; }
  const fresh = step > G.road.level;
  let r = await HUB.finish(step);
  if (r && r.why === 'soon' && fresh) { await sleep(8500); r = await HUB.finish(step); }   // two floors within seconds
  if (r && typeof r.level === 'number') G.road = { level: r.level, left: r.leftToday };
  return !fresh || G.road.level >= step;
}
const notSaved = () => dialog({ title: t('notSaved'), text: t('notSavedText'), ok: t('ok') });
G.onStairs = async () => {
  const g = gateOf(G.cur.gate), last = G.cur.floor === g.floors - 1;
  G.dungeon.active = false;
  G.sfx('stairs');
  if (!last) {   // the gate's last wild floor counts with its guardian
    const step = stepOf(g.id, G.cur.floor), fresh = step > G.road.level;
    if (!await finishStep(step)) { await notSaved(); town(); return; }
    if (fresh) toast(t('floorDone'), 1600);
    if (stepState(step + 1, G.road) !== 'open') { await dayDone(); return; }
    if (fresh) await sleep(G.bview.fast ? 10 : 700);
  }
  fade();
  await sleep(G.bview.fast ? 10 : 350);
  G.cur.floor++;
  floorScreen();
  G.autosave();
};
async function dayDone() { G.sfx('win'); await dialog({ title: '⭐ ' + t('dayDone'), text: t('dayDoneText'), ok: t('toTown') }); town(); }
function fade(cls = '') { const f = el('div', 'fade ' + cls); document.body.appendChild(f); setTimeout(() => f.remove(), 900); }
G.onTouchWild = (w) => {
  const seed = S.floorSeed(G.state, G.cur.gate, G.cur.floor, G.cur.visit) + w.id * 7919 + G.state.battles;
  startBattle(S.wildGroup(G.cur.gate, G.cur.floor, seed, w.sid).slice(0, Math.max(1, S.partyMons(G.state).length)), { wild: w });
};
G.onTouchBoss = () => {
  const go = () => startBattle(S.bossGroup(G.cur.gate), { boss: true });
  if (G.cur.gate === 9 && !G.cleared().includes(9)) G.book([STORY.final.before], go, STORY.final.title, 'g9');
  else go();
};
function startBattle(enemies, { wild = null, boss = false } = {}) {
  G.dungeon.active = false; G.input = null;
  G.mode = 'battle';
  document.getElementById('toast')?.classList.remove('show');
  G.sfx('encounter'); fade('flash');
  UI.closePanel();
  const hud = G.ui.querySelector('.dhud'); if (hud) hud.style.display = 'none';
  const g = gateOf(G.cur.gate), step = stepOf(g.id, G.cur.floor);
  for (const e of enemies) G.state.seen[e.sid] = 1;
  const b = B.createBattle({ allies: S.partyMons(G.state), enemies, seed: (Math.random() * 1e9) | 0, items: G.state.items, boss, soft: S.softness(G.state, step) });
  G.music(boss ? 'boss' : 'battle');
  G.bview.start({
    battle: b, gate: g, boss,
    canPower: () => !G.cur.powered, usePower: () => { G.cur.powered = true; },
    canRescue: () => !G.cur.rescued, useRescue: () => { G.cur.rescued = true; },
    onFinish: async (bb) => { const sum = S.applyBattle(G.state, bb); if (bb.over === 'lose' || bb.over === 'timeout') sum.lost = S.stumbled(G.state, step); G.autosave(); return sum; },
    onDone: (bb) => endBattle(bb, { wild, boss }),
  });
}
function endBattle(b, { wild, boss }) {
  const d = G.dungeon;
  if (b.over === 'lose' || b.over === 'timeout') { town(); return; }
  if (boss && b.over === 'win') { gateCleared(G.cur.gate); return; }
  G.mode = 'dungeon';
  const hud = G.ui.querySelector('.dhud'); if (hud) hud.style.display = '';
  if (wild) { if (b.over === 'win') d.removeWild(wild); else wild.cool = 3; }
  G.setScreen(d.scene, d.camera, d.update);
  G.music('gate' + gateOf(G.cur.gate).music);
  d.resume();
  G.refreshHud();
  trimPools(2);
}
async function gateCleared(id) {
  const g = gateOf(id), first = !G.cleared().includes(id);
  await goldenLoot(S.guardianLoot(id), '👑 ' + t('treasure'));
  if (!await finishStep(lastStep(id))) { await notSaved(); town(); return; }
  const after = async () => {
    town();
    toast('✦ ' + t('gateClear', L(g)) + (first && id <= 9 ? ' ' + t('shard') : ''), 3000);
    if (id === 9 && first) setTimeout(() => toast('🌀 ' + t('postUnlock'), 3500), 3200);
    if (first && G.road.left === 0 && G.road.level < lastStep(10)) { await sleep(1200); if (G.mode === 'town' && !G.blocked()) dialog({ title: '⭐ ' + t('dayDone'), text: t('dayDoneText'), ok: t('ok') }); }
  };
  if (!first) after();
  else if (id === 9) G.book(STORY.final.after, () => theEnd(after), STORY.final.title, 'g9');
  else if (id === 10) G.book([STORY.post], after, t('epilogue'), 'g10');
  else G.book([STORY.gate[id]], after, t('chapter', id, L(g)), 'g' + id);
}
function theEnd(done) {
  const wrap = el('div', 'theend');
  wrap.append(el('h1', '', t('theEnd')), el('p', '', `${t('title')}: ${t('subtitle')}`), btn(t('ok'), 'primary big', () => { wrap.remove(); done(); }));
  G.ui.appendChild(wrap);
  G.sfx('win');
}

boot();
