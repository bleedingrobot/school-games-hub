// Menus: panels for the town buildings, slime details with a 3D stage, the fusion shrine, the slime book, the story.
// From Slime Tamer by ywchen0711 (MIT), changed for the hub.
import * as THREE from 'three';
import { el, btn, clear, bar, toast, goldBtn } from './dom.js';
import { t, L } from './i18n.js';
import { stepOf, stepState } from './road.js';
import { W, makeScene } from './world.js';
import { getModel, releaseModel, portraitImg } from './slimes3d.js';
import { BY_ID, SLIMES, SKILLS, ITEMS, RANKS, FAMILY_INFO, FAMILIES, ELEMENTS, ELEMENT_INFO, GATES, FUSE_LV, FUSION_ONLY, statsOf, skillsOf, levelCap, xpToNext, fusionChild, fusionPlus, inheritable, wildGates, specialFor, STATS } from './rules.js';
import * as S from './state.js';
import { TACTICS } from './battle-core.js';
import { STORY } from './story.js';

/** The painted places (../art/places/, docs/slime-art/config.json): the town and one for each gate. */
const PLACES = import.meta.glob('../art/places/*.webp', { eager: true, query: '?url', import: 'default' });
const placeUrl = (name, small) => (name && ((small && PLACES[`../art/places/${name}-800.webp`]) || PLACES[`../art/places/${name}.webp`])) || null;
export function placeArt(name, cls) {
  const url = placeUrl(name, true);
  if (!url) return null;
  const img = el('img', cls); img.src = url; img.alt = ''; img.draggable = false;
  return img;
}
/** How many extra plus stars a Perfect Fusion gives. */
export const PERFECT_PLUS = 2;

let current = null;
export function closePanel() {
  if (!current) return;
  const c = current; current = null;
  c.wrap.remove(); stopStage(); c.onClose && c.onClose();
}
const closeBtn = (fn) => { const b = btn('✕', 'x', fn); b.setAttribute('aria-label', t('back')); return b; };
export function openPanel(game, title, { cls = '', onClose } = {}) {
  closePanel();
  const wrap = el('div', 'panelwrap'), panel = el('div', 'panel ' + cls);
  const head = el('div', 'phead'); head.append(el('h2', '', title), closeBtn(() => { game.sfx('click'); closePanel(); }));
  const body = el('div', 'pbody');
  panel.append(head, body); wrap.appendChild(panel);
  wrap.addEventListener('click', (e) => { if (e.target === wrap) { game.sfx('click'); closePanel(); } });
  game.ui.appendChild(wrap);
  current = { wrap, panel, body, onClose };
  return current;
}
export const panelOpen = () => !!current;

// ---- a 3D stage inside an element ----
let stage = null, sR = null;
// the stage has its own small renderer (its canvas moves into whichever panel shows a slime)
function stageRenderer() {
  if (sR) return sR;
  sR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  sR.outputColorSpace = THREE.SRGBColorSpace;
  sR.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  sR.domElement.className = 'stagecv';
  return sR;
}
export function showStage(hole, sids, { bg = '#2a2f4a', spin = true } = {}) {
  stopStage();
  const R = stageRenderer();
  hole.style.background = `radial-gradient(circle at 50% 40%, ${bg}cc, ${bg})`;
  hole.appendChild(R.domElement);
  const scene = makeScene({ amb: 1.2, sun: 2.0 });
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 0.18, 40), new THREE.MeshToonMaterial({ color: '#ffffff', transparent: true, opacity: 0.25 }));
  ped.position.y = -0.09; scene.add(ped);
  const models = sids.map((sid, i) => {
    const m = getModel(sid, false);
    const n = sids.length; m.root.position.x = (i - (n - 1) / 2) * 2.3;
    scene.add(m.root); return m;
  });
  const box = new THREE.Box3(); box.setFromObject(scene); const ctr = new THREE.Vector3(), sz = new THREE.Vector3(); box.getCenter(ctr); box.getSize(sz);
  stage = W.stage = {
    el: hole, scene, camera, bg, models, ped,
    render() {
      if (!hole.isConnected) return;
      const w = Math.max(2, hole.clientWidth), h = Math.max(2, hole.clientHeight);
      if (R.domElement.width !== Math.floor(w * R.getPixelRatio()) || R.domElement.height !== Math.floor(h * R.getPixelRatio())) R.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      R.setClearColor(0x000000, 0); R.clear(); R.render(scene, camera);
    },
    update(dt, tt) {
      const asp = camera.aspect || 1, r = Math.max(sz.x / asp, sz.y, 1.2) * 0.62;
      const d = r / Math.tan((camera.fov * Math.PI) / 360) * 1.15;
      camera.position.set(ctr.x, ctr.y + d * 0.25, ctr.z + d); camera.lookAt(ctr.x, ctr.y * 0.9, ctr.z);
      models.forEach((m, i) => { if (spin) m.root.rotation.y = Math.sin(tt * 0.6 + i) * 0.9; m.update(tt + i, false); });
    },
  };
  return stage;
}
export function stopStage() {
  if (!stage) return;
  stage.models.forEach(releaseModel); stage.ped.geometry.dispose(); stage.ped.material.dispose();
  if (W.stage === stage) W.stage = null;
  stage = null;
}

// ---- small pieces ----
export const rankBadge = (r) => el('span', 'rank r' + RANKS[r], String(r + 1));
export const famTag = (f) => { const e = el('span', 'famtag', FAMILY_INFO[f].icon + ' ' + L(FAMILY_INFO[f])); e.style.setProperty('--fc', FAMILY_INFO[f].color); return e; };
export function monCard(game, m, { onClick, sub, selected } = {}) {
  const sp = BY_ID.get(m.sid), st = statsOf(m);
  const c = el('button', 'mcard' + (selected ? ' sel' : '')); c.type = 'button';
  c.appendChild(portraitImg(m.sid));
  const info = el('div', 'info');
  const nm = el('div', 'nm'); nm.append(rankBadge(sp.rank), el('span', '', ' ' + L(sp)), m.plus ? el('span', 'plus', ' ★' + m.plus) : '');
  info.append(nm, el('div', 'lv', `Lv ${m.lv}${m.lv >= levelCap(m) ? ' · ' + t('max') : ''} ${FAMILY_INFO[sp.family].icon}`), bar(m.hp / st.hp, 'hp'));
  if (sub) info.appendChild(el('div', 'sub', sub));
  c.appendChild(info);
  if (onClick) c.addEventListener('click', () => { game.sfx('click'); onClick(m); });
  return c;
}
function statTable(st) {
  const tb = el('div', 'stats');
  for (const k of STATS) { const r = el('div', 'st'); r.append(el('span', 'k', t(k)), el('b', '', String(st[k]))); tb.appendChild(r); }
  return tb;
}
function skillList(ids) {
  const box = el('div', 'skills');
  for (const k of ids) {
    const s = SKILLS[k], c = el('div', 'skill el-' + (s.el || s.kind));
    c.append(el('b', '', L(s)), el('span', 'mpc', s.mp ? '💧' + s.mp : ''));
    box.appendChild(c);
  }
  return box;
}
function resRow(res) {
  const box = el('div', 'res');
  for (const e of ELEMENTS) {
    const v = res[e]; if (v === 1) continue;
    box.appendChild(el('span', v > 1 ? 'weak' : 'strong', `${L(ELEMENT_INFO[e])}: ${v > 1 ? t('weak') : t('strong')}`));
  }
  return box;
}

// ---- party and ranch ----
export function partyPanel(game) {
  const s = game.state;
  const P = openPanel(game, t('b_party'), { cls: 'wide' });
  const pr = el('div', 'grid party');
  S.partyMons(s).forEach((m) => pr.appendChild(monCard(game, m, { onClick: () => monDetail(game, m.uid), sub: t('t_' + m.tactic) })));
  P.body.appendChild(pr);
  P.body.appendChild(el('h3', '', `${t('b_ranch')} (${S.ranchMons(s).length})`));
  const rl = el('div', 'grid');
  const ranch = S.ranchMons(s).sort((a, b) => b.lv - a.lv);
  if (!ranch.length) rl.appendChild(el('p', 'hint', t('ranchEmpty')));
  ranch.forEach((m) => rl.appendChild(monCard(game, m, { onClick: () => monDetail(game, m.uid) })));
  P.body.appendChild(rl);
}
/** Something about the slimes changed: the town shows it, and the save keeps it. */
function saved(game) { if (game.mode === 'town') game.refreshTown(); else game.autosave(); }
export function monDetail(game, uid, back = () => partyPanel(game)) {
  const s = game.state, m = s.mons[uid]; if (!m) return back();
  const sp = BY_ID.get(m.sid), st = statsOf(m);
  const P = openPanel(game, L(sp), { cls: 'wide detail', onClose: null });
  const top = el('div', 'dtop');
  const hole = el('div', 'hole');
  const side = el('div', 'dside');
  const nm = el('div', 'bigname'); nm.append(rankBadge(sp.rank), el('span', '', ' ' + L(sp)), m.plus ? el('span', 'plus', ' ★' + m.plus) : '');
  side.append(nm, famTag(sp.family), el('div', 'lvline', m.lv >= levelCap(m) ? `Lv ${m.lv} · ${t('max')}` : `Lv ${m.lv} · ${t('toNext')} ${xpToNext(m.lv) - m.xp} XP`));
  side.append(el('div', 'hpline', `💪 ${t('power', S.strength(m))}`));
  side.appendChild(statTable(st));
  top.append(hole, side);
  P.body.appendChild(top);
  P.body.appendChild(el('p', 'about', sp.about));
  P.body.appendChild(el('h3', '', t('skills'))); P.body.appendChild(skillList(skillsOf(m)));
  P.body.appendChild(resRow(sp.res));
  const tac = el('div', 'row');
  tac.appendChild(el('span', 'lbl', t('tactic') + ':'));
  for (const k of TACTICS) tac.appendChild(btn(t('t_' + k), 'small' + (m.tactic === k ? ' on' : ''), () => { m.tactic = k; game.sfx('click'); monDetail(game, uid, back); }));
  P.body.appendChild(tac);
  const act = el('div', 'row actions');
  if (game.mode === 'town') {
    // Each upgrade is one maths question: wrong or closed spends nothing, and the button can be tapped again.
    const jelly = btn(t('starJelly', S.starPrice(m)), '', async () => {
      const can = () => m.plus < 99 && s.gold >= S.starPrice(m);
      if (game.asking) return;
      if (!can()) { game.sfx('fail'); toast(t('noGold')); return; }
      game.asking = true;
      const right = await game.ask('upgrade');
      game.asking = false;
      if (!right || !S.starJelly(s, uid)) return;
      game.sfx('levelup'); saved(game); monDetail(game, uid, back); toast(t('starDone', L(sp)));
    });
    P.body.appendChild(el('p', 'hint', t('upgradeMaths')));
    act.appendChild(jelly);
  }
  const inParty = s.party.includes(uid);
  if (game.mode !== 'town') { /* the team changes at home only */ } else if (inParty) { const b2 = btn(t('toRanch'), '', () => { S.removeFromParty(s, uid); saved(game); back(); }); b2.disabled = s.party.length <= 1; act.appendChild(b2); }
  else {
    act.appendChild(btn(t('toParty'), 'primary', () => {
      if (s.party.length < S.PARTY_MAX) { s.party.push(uid); saved(game); back(); return; }
      // full: pick who goes back to the ranch
      clear(act); act.appendChild(el('span', 'lbl', t('partyFull')));
      S.partyMons(s).forEach((pm, i) => act.appendChild(btn('⇄ ' + L(BY_ID.get(pm.sid)), 'small', () => { S.swapIntoParty(s, uid, i); saved(game); back(); })));
    }));
  }
  const rel = btn(t('releaseIt'), 'danger', async () => { if (await game.confirm(t('releaseQ', L(sp)), t('releaseIt'))) { S.release(s, uid); saved(game); back(); } });
  if (inParty && s.party.length <= 1) rel.disabled = true;
  if (game.mode === 'town') act.append(rel);
  act.append(btn(t('back'), 'ghost', () => back()));
  P.body.appendChild(act);
  showStage(hole, [m.sid]);
}

// ---- shop ----
export function shopPanel(game) {
  const s = game.state;
  const P = openPanel(game, t('b_shop'));
  P.body.appendChild(el('p', 'npc', t('shopText')));
  const goldLine = el('p', 'gold', `🪙 ${s.gold}`);
  P.body.appendChild(goldLine);
  for (const [k, it] of Object.entries(ITEMS)) {
    const r = el('div', 'shoprow');
    const info = el('div', 'si'); info.append(el('b', '', L(it)), el('span', 'have', ` · ${t('have')} ${s.items[k] || 0}`), el('div', 'ab', it.about));
    const bb = el('div', 'sb');
    for (const n of [1, 5]) bb.appendChild(btn(`${t('buy')} ${n}: ${it.price * n} 🪙`, 'small', () => { if (S.buy(s, k, n)) { game.sfx('chest'); game.coins(); shopPanel(game); } else { game.sfx('fail'); toast(t('noGold')); } }));
    r.append(info, bb); P.body.appendChild(r);
  }
}
// ---- the gates ----
/** Every gate with a button for each floor a pupil has reached (and its guardian, once they have met it). */
export function gatePanel(game) {
  const P = openPanel(game, t('gateHall'), { cls: 'wide' });
  const { level, left } = game.road, cleared = game.cleared();
  P.body.appendChild(el('p', 'hint days', left === null ? t('newFloorsAny') : left > 0 ? '⭐ ' + t('newFloors', left) : t('noNew')));
  const list = el('div', 'gates');
  let here = null;
  for (const g of GATES) {
    if (g.post && !cleared.includes(9)) continue;
    const state = stepState(stepOf(g.id, 0), game.road), open = state === 'open', done = cleared.includes(g.id);
    const c = el('div', 'gate' + (open ? '' : ' locked') + (done ? ' done' : ''));
    c.style.setProperty('--g1', g.sky[0]); c.style.setProperty('--g2', g.sky[1]);
    const url = placeUrl('g' + g.id, true);
    if (url) c.style.backgroundImage = `url(${url})`;
    const info = el('div', 'gi');
    info.append(el('b', '', `${g.id}. ${L(g)}`), el('span', 'meta', state === 'locked' ? t('lockedNote') : state === 'tomorrow' ? t('tomorrow') : t('recLv', g.lv + 2)));
    if (done) info.appendChild(el('span', 'badge', '✦ ' + t('cleared')));
    c.appendChild(info);
    const row = el('div', 'floors');
    if (state !== 'locked') for (let f = 0; f <= g.floors; f++) {
      const guardian = f === g.floors, step = stepOf(g.id, f), st = stepState(step, game.road);
      if (guardian && !done && !(st === 'open' && game.state.guardian[g.id])) continue;
      if (st === 'locked') continue;
      const fresh = step === level + 1;
      const b2 = btn(guardian ? '👑 ' + t('bossFloor') : (step <= level ? '⭐ ' : '') + t('floor', f + 1), 'small floor' + (fresh && st === 'open' ? ' primary' : ''), () => { closePanel(); game.enterGate(g.id, f); });
      b2.disabled = st !== 'open'; b2.dataset.gate = g.id; b2.dataset.floor = f;
      if (st === 'tomorrow') b2.textContent = `${t('floor', f + 1)}: ${t('tomorrow').toLowerCase()}`;
      if (fresh) here = c;
      row.appendChild(b2);
    }
    if (row.children.length) c.appendChild(row);
    list.appendChild(c);
  }
  P.body.appendChild(list);
  (here || list.lastElementChild)?.scrollIntoView({ block: 'center' });
}

// ---- fusion shrine ----
let busy = false;
export function fusePanel(game, pick = { a: null, b: null, inh: null }) {
  const s = game.state;
  const P = openPanel(game, t('b_fuse'), { cls: 'wide fuse' });
  P.body.appendChild(el('p', 'npc', t('fuseText')));
  const ok = Object.values(s.mons).filter((m) => m.lv >= FUSE_LV);
  if (ok.length < 2) { P.body.appendChild(el('p', 'hint warn', t('fuseNoPair'))); }
  const slots = el('div', 'fslots');
  const slot = (key, label) => {
    const box = el('div', 'fslot');
    box.appendChild(el('div', 'lbl', label));
    const m = s.mons[pick[key]];
    if (m) box.appendChild(monCard(game, m, { onClick: () => choose(key) }));
    else box.appendChild(btn('＋ ' + t('pickSlime'), 'pick', () => choose(key)));
    return box;
  };
  const choose = (key) => {
    const Q = openPanel(game, t('pickSlime'), { cls: 'wide' });
    const grid = el('div', 'grid');
    Object.values(s.mons).sort((a, b) => b.lv - a.lv).forEach((m) => {
      const other = key === 'a' ? pick.b : pick.a;
      if (m.uid === other) return;
      const c = monCard(game, m, { onClick: m.lv >= FUSE_LV ? () => { pick[key] = m.uid; pick.inh = null; fusePanel(game, pick); } : null, sub: m.lv < FUSE_LV ? t('fuseNeed', FUSE_LV) : '' });
      if (m.lv < FUSE_LV) c.classList.add('dim');
      grid.appendChild(c);
    });
    Q.body.appendChild(grid);
    Q.body.appendChild(btn(t('back'), 'ghost', () => fusePanel(game, pick)));
  };
  slots.append(slot('a', t('slimeN', 1)), el('div', 'plus-sign', '+'), slot('b', t('slimeN', 2)));
  P.body.appendChild(slots);
  const A = s.mons[pick.a], Bm = s.mons[pick.b];
  if (A && Bm) {
    const sure = () => game.confirm(t('fuseConfirm', L(BY_ID.get(A.sid)), L(BY_ID.get(Bm.sid)), L(BY_ID.get(fusionChild(A.sid, Bm.sid, A.plus + Bm.plus).id))), t('yes'));
    const res = fusionChild(A.sid, Bm.sid, A.plus + Bm.plus), sp = BY_ID.get(res.id);
    const prev = el('div', 'fprev');
    const hole = el('div', 'hole');
    const info = el('div', 'dside');
    const nm = el('div', 'bigname'); nm.append(rankBadge(sp.rank), el('span', '', ' ' + L(sp)), el('span', 'plus', ' ★' + fusionPlus(A, Bm)));
    info.append(el('div', 'lbl', t('newSlime')), nm, famTag(sp.family));
    if (res.special) info.appendChild(el('div', 'special', '★ ' + t('fuseSpecial')));
    info.appendChild(skillList(sp.skills));
    prev.append(hole, info);
    P.body.appendChild(prev);
    const offered = inheritable(A, Bm, res.id);
    if (pick.inh == null) pick.inh = offered.slice(0, 2);
    if (offered.length) {
      P.body.appendChild(el('h3', '', t('inherit')));
      const row = el('div', 'row wrap');
      for (const k of offered) {
        const on = pick.inh.includes(k);
        row.appendChild(btn((on ? '✔ ' : '') + L(SKILLS[k]), 'small skillpick' + (on ? ' on' : ''), () => {
          if (on) pick.inh = pick.inh.filter((x) => x !== k); else if (pick.inh.length < 2) pick.inh.push(k); else pick.inh = [pick.inh[1], k];
          fusePanel(game, pick);
        }));
      }
      P.body.appendChild(row);
    }
    // The gold button is a maths moment: a right answer adds plus stars. A wrong one still fuses, as the small button does.
    const fuseNow = async (perfect) => {
      if (busy || !await sure()) return;
      busy = true;
      const bonus = perfect && await game.ask('fuse') ? PERFECT_PLUS : 0;
      const out = S.doFuse(s, A.uid, Bm.uid, pick.inh, bonus);
      busy = false;
      game.sfx('fuse');
      game.autosave();
      fuseResult(game, out.child, bonus);
    };
    const go = btn(t('fuseGo'), 'small ghost', () => fuseNow(false));
    go.id = 'fuseGo';
    P.body.append(goldBtn(t('fuseGold'), t('fuseGoldNote', PERFECT_PLUS), () => fuseNow(true)), go);
    showStage(hole, [res.id], { bg: '#3a2a5a' });
  }
}
function fuseResult(game, child, bonus) {
  const sp = BY_ID.get(child.sid);
  const P = openPanel(game, t('b_fuse'), { cls: 'wide fuse' });
  const hole = el('div', 'hole big flash');
  P.body.append(hole, el('h3', 'center', t('fuseDone', L(sp))));
  const nm = el('div', 'bigname center'); nm.append(rankBadge(sp.rank), el('span', '', ' ' + L(sp)), el('span', 'plus', ' ★' + child.plus));
  if (bonus) P.body.append(el('p', 'special center', '✨ ' + t('perfect', bonus)));
  P.body.append(nm, skillList(skillsOf(child)));
  P.body.appendChild(btn(t('ok'), 'primary big', () => { game.refreshTown(); fusePanel(game); }));
  showStage(hole, [child.sid], { bg: '#4a2a6a' });
}

// ---- the slime book ----
export function dexPanel(game, filter = 'all') {
  const s = game.state;
  const P = openPanel(game, t('dexTitle'), { cls: 'wide' });
  const nSeen = SLIMES.filter((x) => s.seen[x.id]).length, nOwn = SLIMES.filter((x) => s.owned[x.id]).length;
  P.body.appendChild(el('p', 'hint', `${t('owned')} ${nOwn}/200 · ${t('seen')} ${nSeen}/200`));
  const tabs = el('div', 'row');
  for (const f of ['all', 'cute', 'spooky']) tabs.appendChild(btn(t(f === 'all' ? 'filterAll' : f === 'cute' ? 'filterCute' : 'filterSpooky'), 'small' + (filter === f ? ' on' : ''), () => dexPanel(game, f)));
  P.body.appendChild(tabs);
  const grid = el('div', 'dex');
  for (const sp of SLIMES) {
    if (filter !== 'all' && sp.camp !== filter) continue;
    const seen = !!s.seen[sp.id], own = !!s.owned[sp.id];
    const c = el('button', 'dcell' + (own ? ' own' : seen ? ' seen' : ' unk')); c.type = 'button';
    c.appendChild(el('span', 'no', String(sp.no).padStart(3, '0')));
    if (seen) c.appendChild(portraitImg(sp.id)); else c.appendChild(el('span', 'q', '?'));
    c.appendChild(el('span', 'dn', seen ? L(sp) : t('unknown')));
    if (own) c.appendChild(el('span', 'star', '●'));
    c.addEventListener('click', () => { game.sfx('click'); dexDetail(game, sp.id, filter); });
    grid.appendChild(c);
  }
  P.body.appendChild(grid);
}
export function dexDetail(game, sid, filter) {
  const s = game.state, sp = BY_ID.get(sid), seen = !!s.seen[sid];
  const P = openPanel(game, `${sp.no}. ${seen ? L(sp) : t('unknown')}`, { cls: 'wide detail' });
  const top = el('div', 'dtop'); const hole = el('div', 'hole'); const side = el('div', 'dside');
  top.append(hole, side); P.body.appendChild(top);
  if (seen) {
    const nm = el('div', 'bigname'); nm.append(rankBadge(sp.rank), el('span', '', ' ' + L(sp)));
    side.append(nm, famTag(sp.family), el('div', 'lvline', `${t('camp_' + sp.camp)} · ${t('cap')} ${sp.cap}`));
    side.appendChild(statTable(statsOf({ sid, lv: 10, plus: 0 })));
    P.body.appendChild(el('p', 'about', sp.about));
    P.body.appendChild(el('h3', '', t('skills'))); P.body.appendChild(skillList(sp.skills));
    P.body.appendChild(resRow(sp.res));
  } else side.appendChild(el('p', 'hint', t('notSeen')));
  // where to find it (shown even when unseen, as a hint)
  const wg = wildGates(sid);
  const where = el('div', 'where');
  if (wg.length) where.appendChild(el('p', '', t('foundIn') + ' ' + wg.map((id) => t('wildGate', id, L(GATES[id - 1]))).join(' and ')));
  const sp2 = specialFor(sid);
  if (sp2) {
    const a = BY_ID.get(sp2.a), b = BY_ID.get(sp2.b);
    where.appendChild(el('p', 'special', `${t('recipe')}: ${s.seen[a.id] ? L(a) : t('unknown')} + ${s.seen[b.id] ? L(b) : t('unknown')}`));
    if (FUSION_ONLY.has(sid)) where.appendChild(el('p', 'muted', t('fusionOnly')));
  }
  P.body.appendChild(where);
  P.body.appendChild(btn(t('back'), 'ghost', () => dexPanel(game, filter)));
  if (seen) showStage(hole, [sid]);
  else hole.appendChild(el('div', 'q big', '?'));
}

// ---- the story book ----
export function storyBookPanel(game) {
  const cleared = game.cleared();
  const P = openPanel(game, t('storyBook'));
  const chapters = [{ title: STORY.intro.title, pages: STORY.intro.pages, open: true, art: 'town' }];
  for (let g = 1; g <= 8; g++) chapters.push({ title: t('chapter', g, L(GATES[g - 1])), pages: [STORY.gate[g]], open: cleared.includes(g), art: 'g' + g });
  chapters.push({ title: STORY.final.title, pages: [STORY.final.before, ...STORY.final.after], open: cleared.includes(9), art: 'g9' });
  if (cleared.includes(9)) chapters.push({ title: t('epilogue'), pages: [STORY.post], open: cleared.includes(10), art: 'g10' });
  for (const c of chapters) {
    const b2 = btn(c.title + (c.open ? '' : ' ' + t('chapterLocked')), 'wide', () => game.book(c.pages, () => storyBookPanel(game), c.title, c.art));
    b2.disabled = !c.open; P.body.appendChild(b2);
  }
}
// field menu inside a gate: party status, items on a slime, tactics
export function fieldPanel(game) {
  const s = game.state;
  const P = openPanel(game, t('b_party'), { cls: 'wide' });
  const grid = el('div', 'grid party');
  S.partyMons(s).forEach((m) => {
    const box = el('div', 'fieldmon');
    box.appendChild(monCard(game, m, { sub: `❤️ ${m.hp}/${statsOf(m).hp} · 💧 ${m.mp}/${statsOf(m).mp}`, onClick: () => monDetail(game, m.uid, () => fieldPanel(game)) }));
    const row = el('div', 'row wrap');
    for (const k of ['herb', 'bigherb', 'dewdrop', 'candy']) {
      if (!(s.items[k] > 0)) continue;
      const it = ITEMS[k], st = statsOf(m);
      const usable = it.kind === 'revive' ? m.hp <= 0 : it.kind === 'mp' ? m.mp < st.mp && m.hp > 0 : m.hp > 0 && m.hp < st.hp;
      const b2 = btn(`${L(it)} ×${s.items[k]}`, 'small', () => {
        if (it.kind === 'heal') m.hp = Math.min(st.hp, m.hp + it.amt);
        else if (it.kind === 'mp') m.mp = Math.min(st.mp, m.mp + it.amt);
        else m.hp = Math.floor(st.hp * it.amt);
        s.items[k]--; game.sfx('heal'); game.refreshHud(); game.autosave(); fieldPanel(game);
      });
      b2.disabled = !usable; row.appendChild(b2);
    }
    box.appendChild(row); grid.appendChild(box);
  });
  P.body.appendChild(grid);
  P.body.appendChild(el('p', 'hint', t('help')));
}
