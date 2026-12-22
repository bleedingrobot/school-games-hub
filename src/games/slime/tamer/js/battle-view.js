// From Slime Tamer by ywchen0711 (MIT), with the hub's three gold offers (Wobble Power, Friend Treat, Rescue).
// The battle screen: the real slime models on a round stage, the command menu, and a replay of the round's events
// with lunges, hit flashes, floating numbers and spell bursts.
import * as THREE from 'three';
import { toon, outline } from '../slimes/toonkit.js';
import { makeScene, W } from './world.js';
import { Batch, THEMES, PROPS, GEO, wallCell, motes, water, hills, clouds, sunShadows } from './scenery.js';
import { getModel, releaseModel, portraitImg } from './slimes3d.js';
import { BY_ID, SKILLS, ITEMS, RANKS, FAMILY_INFO, ELEMENT_INFO, scoutChance } from './rules.js';
import { RANCH_MAX } from './state.js';
import * as B from './battle-core.js';
import { t, L } from './i18n.js';
import { el, btn, clear, bar, sleep, goldBtn } from './dom.js';

const EL_COLOR = { none: '#ffffff', fire: '#ff7a2a', frost: '#8ae0ff', wind: '#aaffc8', bolt: '#ffe84a', earth: '#c8965a', light: '#fff6b0', dark: '#8a4ad8', poison: '#a8e04a', heal: '#7affa8' };
const DISC = new THREE.CylinderGeometry(6.8, 7.1, 0.4, 48), FX = new THREE.SphereGeometry(1, 16, 12);

export class BattleView {
  constructor(game) { this.game = game; this.fast = false; this.busy = false; }
  speed(ms) { return this.fast ? Math.min(ms, 25) : ms * (this.game.state.fast ? 0.4 : 0.85); }
  name(u) { const s = BY_ID.get(u.sid); return L(s) + (u.tag || ''); }
  // cfg: { battle, gate, boss, onFinish(b) -> Promise<summary> }
  start(cfg) {
    this.cfg = cfg; const b = this.b = cfg.battle;
    const g = cfg.gate;
    // same-species foes get A, B, C
    const cnt = {}; b.enemies.forEach((u) => { cnt[u.sid] = (cnt[u.sid] || 0) + 1; });
    const idx = {}; b.enemies.forEach((u) => { if (cnt[u.sid] > 1) { idx[u.sid] = (idx[u.sid] || 0) + 1; u.tag = ' ' + 'ABC'[idx[u.sid] - 1]; } });
    const scene = this.scene = makeScene({ amb: 1.15, sun: 2.1, hemi: ['#ffffff', g.wall, 0.35] });
    const disc = new THREE.Mesh(DISC, toon(g.floor)); disc.position.y = -0.2; outline(disc, 0.04); disc.receiveShadow = true; scene.add(disc);
    // the gate's own land behind the stage: its ground (or water), a few of its walls, its props, far hills, clouds
    // by day and its particles in the air
    const TH = THEMES[g.id] || THEMES[1];
    let seed = (g.id * 7919) >>> 0; const r = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const land = TH.water ? water(TH.water, 140) : new THREE.Mesh(new THREE.PlaneGeometry(140, 140), toon(TH.ground));
    land.rotation.x = -Math.PI / 2; land.position.y = TH.water ? -0.45 : -0.35; land.receiveShadow = true; scene.add(land);
    const BB = new Batch(scene), kinds = TH.out.flatMap(([k, n]) => Array(n).fill(k));
    for (let i = 0; i < 7; i++) {   // an arc of the gate's walls just behind the stage
      const a = Math.PI * (1.12 + i * 0.127), x = Math.cos(a) * 9.4, z = Math.sin(a) * 6.6 - 1.8;
      wallCell(BB, TH.wall, x, z, g, r, [false, false, true, false], TH);
    }
    for (let i = 0; i < 40; i++) {
      const a = Math.PI * (1.0 + r() * 1.0), d = 11 + r() * 12, x = Math.cos(a) * d * 1.3, z = Math.sin(a) * d - 2;
      const k = kinds[Math.floor(r() * kinds.length)];
      const extra = k === 'bush' && TH.bushColor ? [TH.bushColor] : k === 'rock' && TH.rockColor ? [TH.rockColor] : k === 'glowcrystal' && TH.crystalColor ? [TH.crystalColor] : [];
      PROPS[k](BB, x, z, 1.1 + r() * 0.8, r, ...extra);
      if (TH.water) BB.add(GEO.slab, TH.shore, [x, -0.45, z], [2.2, 0.3, 2], r() * 6, { ol: 0.02 });
      if (TH.tufts && r() < 0.6) PROPS.tufts(BB, x + 1, z + 0.5, 1, r, TH.tufts);
    }
    BB.build();
    const farHills = TH.hills ? hills(scene, TH.hills, r, { radius: 38, n: 9, y: -2.5 }) : null;
    const sky = TH.clouds ? clouds(scene, r, { n: 5, y: 9, spread: 30, z: -30 }) : null;
    const air = motes(scene, TH.motes, r, [12, 4, 8]);
    sunShadows(scene.userData.sun, 13)(0, -1);
    this.scenery = { land, BB, farHills, sky, air };
    this.own = [];
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    this.units = new Map();
    for (const u of [...b.allies, ...b.enemies]) {
      const s = getModel(u.sid, true);
      if (u.boss) s.root.scale.setScalar(1.65);
      scene.add(s.root);
      this.units.set(u.id, { u, s, home: new THREE.Vector3(), face: 0, off: new THREE.Vector3(), flash: 0, gone: false, sc: u.boss ? 1.65 : 1, squash: 1 });
      if (u.hp <= 0) { this.units.get(u.id).squash = 0.05; }
    }
    this.fx = [];
    this.tweens = [];
    this.layout();
    this.buildUI();
    this.game.setScreen(scene, this.camera, (dt, tt) => this.update(dt, tt));
    this.refresh();
    this.fit();
    const foes = b.enemies;
    this.say(cfg.boss ? t('bossAppear', this.name(foes.find((u) => u.boss) || foes[0])) : foes.length > 1 ? t('appearMany') : t('appear', this.name(foes[0])));
    this.menu();
  }
  layout() {
    const narrow = (W.canvas.clientWidth / Math.max(1, W.canvas.clientHeight)) < 0.95;
    this.narrow = narrow;
    const place = (arr, side) => arr.forEach((u, i) => {
      const o = this.units.get(u.id), n = arr.length, k = i - (n - 1) / 2;
      if (narrow) {
        if (side === 'E') { o.home.set(k * 2.15, 0, -2.4 + Math.abs(k) * 0.5); o.face = 0.0 - k * 0.15; }
        else { o.home.set(k * 2.15, 0, 2.4 - Math.abs(k) * 0.4); o.face = Math.PI - k * 0.25; }
      } else if (side === 'E') { o.home.set(3.6 + Math.abs(k) * 0.5, 0, k * 2.4 - 0.4); o.face = -Math.PI / 2 + 0.55; }
      else { o.home.set(-3.6 - Math.abs(k) * 0.5, 0, k * 2.4 + 0.2); o.face = Math.PI / 2 - 0.55; }
      o.s.root.position.copy(o.home); o.s.root.rotation.y = o.face;
    });
    place(this.b.allies, 'A'); place(this.b.enemies, 'E');
    if (narrow) { this.camera.position.set(0, 11, 15.5); this.camera.lookAt(0, -1.6, 2.6); this.camera.fov = 46; }
    else { this.camera.position.set(0, 4.8, 11.6); this.camera.lookAt(0, 0.6, -0.3); this.camera.fov = 38; }
    this.fit();
  }
  /** Moves the picture so the slimes stand in the clear part of the screen, not behind the buttons (short, wide screens). */
  fit() {
    const w = W.canvas.clientWidth || 1, h = W.canvas.clientHeight || 1, cam = this.camera;
    this.size = w + 'x' + h;
    cam.clearViewOffset(); cam.zoom = 1;
    if (!this.narrow && this.allyBar) {
      const top = 56, bottom = this.msg.getBoundingClientRect().top || h * 0.7;
      const right = h < 520 ? this.cmd.getBoundingClientRect().left || w : w;
      cam.zoom = Math.max(0.7, Math.min(1, (bottom - top) / (h * 0.42)));
      cam.setViewOffset(w, h, Math.max(0, w * 0.47 - right / 2), Math.max(0, h * 0.55 - (top + bottom) / 2), w, h);
    }
    cam.updateProjectionMatrix();
  }
  update(dt, time) {
    const narrow = (W.canvas.clientWidth / Math.max(1, W.canvas.clientHeight)) < 0.95;
    if (narrow !== this.narrow) this.layout();
    else if (this.size !== W.canvas.clientWidth + 'x' + W.canvas.clientHeight) this.fit();
    for (const tw of [...this.tweens]) {
      tw.t += dt; const k = Math.min(1, tw.t / tw.d); tw.f(k);
      if (k >= 1) { this.tweens.splice(this.tweens.indexOf(tw), 1); tw.done(); }
    }
    for (const o of this.units.values()) {
      const r = o.s.root;
      r.position.set(o.home.x + o.off.x, o.home.y + o.off.y, o.home.z + o.off.z);
      r.scale.set(o.sc, o.sc * o.squash, o.sc);
      o.flash = Math.max(0, o.flash - dt);
      r.visible = !o.gone && !(o.flash > 0 && Math.floor(o.flash * 30) % 2);
      if (o.u.hp > 0 && !o.u.status.sleep) o.s.update(time + o.u.i * 0.6, false);
      else if (o.u.status.sleep) o.s.update(time * 0.3, false);
    }
    for (const f of [...this.fx]) {
      f.t += dt; const k = f.t / f.d;
      f.m.scale.setScalar(f.s0 + (f.s1 - f.s0) * k); f.m.material.opacity = 0.75 * (1 - k); if (f.rise) f.m.position.y += dt * 2;
      if (k >= 1) { this.scene.remove(f.m); f.m.material.dispose(); this.fx.splice(this.fx.indexOf(f), 1); }
    }
    if (this.scenery) { const sc = this.scenery; if (sc.sky) sc.sky.update(dt); if (sc.air) sc.air.update(dt, time, 0, -2); }
    this.placeTags();
  }
  tween(d, f) { return new Promise((done) => { if (this.fast) { f(1); done(); return; } this.tweens.push({ t: 0, d: d * (this.game.state.fast ? 0.5 : 1), f, done }); }); }
  burst(id, color, { s0 = 0.3, s1 = 1.6, d = 0.45, rise = false, y = 0.7 } = {}) {
    const o = this.units.get(id); if (!o || this.fast) return;
    const m = new THREE.Mesh(FX, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75, depthWrite: false }));
    m.position.copy(o.home).add(new THREE.Vector3(0, y * o.sc, 0)); this.scene.add(m);
    this.fx.push({ m, t: 0, d, s0, s1, rise });
  }
  // ---- UI ----
  buildUI() {
    const root = this.root = el('div', 'battle'); root.id = 'battle';
    this.foeBar = el('div', 'foes'); this.tagLayer = el('div', 'tags');
    this.msg = el('div', 'msg');
    this.allyBar = el('div', 'allies');
    this.cmd = el('div', 'cmd');
    const bottom = el('div', 'bbottom'); bottom.append(this.msg, this.cmd, this.allyBar);
    root.append(this.tagLayer, this.foeBar, bottom);
    this.game.ui.appendChild(root);
    this.cards = new Map();
    for (const u of this.b.enemies) {
      const c = el('div', 'fcard' + (u.boss ? ' boss' : ''));
      const nm = el('div', 'nm'); nm.append(el('span', 'fam', FAMILY_INFO[BY_ID.get(u.sid).family].icon), el('span', '', this.name(u)), el('span', 'lv', ' Lv' + u.lv));
      c.append(nm, bar(1, 'hp'));
      this.foeBar.appendChild(c); this.cards.set(u.id, c);
    }
    for (const u of this.b.allies) {
      const c = el('div', 'acard');
      c.append(portraitImg(u.sid, 'pic'));
      const info = el('div', 'info');
      info.append(el('div', 'nm', this.name(u)), el('div', 'lv', 'Lv' + u.lv), bar(1, 'hp'), el('div', 'num hpn'), bar(1, 'mp'), el('div', 'num mpn'));
      c.appendChild(info); this.allyBar.appendChild(c); this.cards.set(u.id, c);
    }
  }
  placeTags() {
    if (!this.tagLayer) return;
    for (const tg of [...this.tagLayer.children]) {
      const o = this.units.get(tg.dataset.u); if (!o) continue;
      const v = o.home.clone().add(new THREE.Vector3(0, 1.4 * o.sc + (+tg.dataset.k) * 0.5, 0)).project(this.camera);
      const c = W.canvas.getBoundingClientRect();
      tg.style.left = ((v.x + 1) / 2 * c.width) + 'px'; tg.style.top = ((1 - v.y) / 2 * c.height) + 'px';
    }
  }
  float(id, text, cls) {
    const tg = el('div', 'float ' + (cls || ''), text); tg.dataset.u = id; tg.dataset.k = '0';
    this.tagLayer.appendChild(tg); this.placeTags();
    setTimeout(() => tg.remove(), this.fast ? 50 : 1100);
  }
  refresh() {
    for (const u of [...this.b.allies, ...this.b.enemies]) {
      const c = this.cards.get(u.id); if (!c) continue;
      c.classList.toggle('down', u.hp <= 0); c.classList.toggle('gone', !!u.gone);
      const bars = c.querySelectorAll('.bar i');
      bars[0].style.width = (u.hp / u.maxHp * 100) + '%';
      bars[0].parentNode.classList.toggle('low', u.hp < u.maxHp * 0.3);
      if (u.side === 'A') {
        bars[1].style.width = (u.maxMp ? u.mp / u.maxMp * 100 : 0) + '%';
        c.querySelector('.hpn').textContent = `❤️ ${u.hp}/${u.maxHp}`;
        c.querySelector('.mpn').textContent = `💧 ${u.mp}/${u.maxMp}`;
        c.classList.toggle('poison', u.status.poison > 0); c.classList.toggle('sleep', u.status.sleep > 0);
      } else c.classList.toggle('enraged', !!u.enraged);
    }
  }
  say(text) { this.msg.textContent = text; }
  // ---- commands ----
  menu() {
    if (this.b.over) return;
    clear(this.cmd); this.cmd.className = 'cmd main';
    const g = this.game;
    if (this.cfg.canPower() && !this.b.power) this.cmd.appendChild(goldBtn(t('power_btn'), t('power_note', B.POWER_ROUNDS), () => this.offer('power')));
    this.cmd.append(
      btn(t('fight'), 'c-fight', () => { g.sfx('click'); this.go(() => B.runRound(this.b)); }),
      btn(t('orders'), 'c-orders', () => { g.sfx('click'); this.orders({}, 0); }),
    );
    if (!this.cfg.boss) this.cmd.append(
      btn(t('scoutCmd'), 'c-scout', () => { g.sfx('click'); this.scoutPick(); }),
      btn(t('run'), 'c-run', () => { g.sfx('click'); this.go(() => B.flee(this.b)); }),
    );
    this.cmd.append(
      btn(t('tactics'), 'c-tac small', () => { g.sfx('click'); this.tactics(); }),
      btn(g.state.fast ? '⏩ ' + t('fast') : '▶ ' + t('slow'), 'c-tac small', (e) => { g.state.fast = !g.state.fast; g.sfx('click'); e.currentTarget.textContent = g.state.fast ? '⏩ ' + t('fast') : '▶ ' + t('slow'); }),
    );
  }
  /** A maths moment in a battle. Wrong, or no question to be had: the battle carries on just as it was. */
  async offer(kind) {
    if (this.busy) return;
    this.busy = true;
    const right = await this.game.ask(kind);
    this.busy = false;
    if (kind === 'power') this.cfg.usePower();
    if (kind === 'treat') this.b.treatAsked = true;
    if (!right) { if (kind === 'treat') this.scoutPick(); else if (kind === 'power') this.menu(); return false; }
    if (kind === 'power') {
      B.wobblePower(this.b); this.say(t('e_power')); this.game.sfx('levelup');
      for (const o of this.units.values()) if (o.u.side === 'A' && o.u.hp > 0) { this.burst(o.u.id, '#ffd84a', { s1: 2.2, d: 0.8, rise: true }); this.hop(o, 0.8); o.sc = 1.2; }
      this.menu(); this.say(t('e_power'));
    } else if (kind === 'treat') { B.friendTreat(this.b); this.game.sfx('join'); this.scoutPick(); this.say(t('e_treat')); }
    return true;
  }
  back(fn) { return btn(t('back'), 'small ghost', () => { this.game.sfx('click'); fn(); }); }
  tactics() {
    clear(this.cmd); this.cmd.className = 'cmd list';
    for (const u of B.alive(this.b.allies)) {
      const b2 = btn(`${this.name(u)}: ${t('t_' + u.tactic)}`, 'wide', () => {
        u.tactic = B.TACTICS[(B.TACTICS.indexOf(u.tactic) + 1) % B.TACTICS.length];
        const m = this.game.partyMons()[u.i]; if (m) m.tactic = u.tactic;
        b2.textContent = `${this.name(u)}: ${t('t_' + u.tactic)}`; this.game.sfx('click');
      });
      this.cmd.appendChild(b2);
    }
    this.cmd.appendChild(this.back(() => this.menu()));
  }
  scoutPick() {
    clear(this.cmd); this.cmd.className = 'cmd list';
    this.say(t('target'));
    if (!this.b.treat && !this.b.treatAsked) this.cmd.appendChild(goldBtn(t('treat_btn'), t('treat_note'), () => this.offer('treat')));
    for (const u of B.alive(this.b.enemies)) {
      const ch = scoutChance(B.alive(this.b.allies), u, B.lureOf(this.b));
      const b2 = btn(`${this.name(u)}: ${ch > 0 ? t('chance', Math.round(ch * 100)) : t('cantScout')}`, 'wide', () => { this.game.sfx('click'); this.go(() => B.scout(this.b, u.id)); });
      if (ch <= 0) b2.disabled = true;
      this.cmd.appendChild(b2);
    }
    this.cmd.appendChild(this.back(() => this.menu()));
  }
  orders(acc, k) {
    const al = B.alive(this.b.allies).filter((u) => !u.status.sleep);
    if (k >= al.length) { this.go(() => B.runRound(this.b, acc)); return; }
    const u = al[k];
    clear(this.cmd); this.cmd.className = 'cmd main';
    this.say(t('orderFor', this.name(u)));
    for (const o of this.units.values()) o.s.root.userData.sel = false;
    const next = (a) => { acc[u.id] = a; this.orders(acc, k + 1); };
    const prev = () => (k > 0 ? this.orders(acc, k - 1) : this.menu());
    this.cmd.append(
      btn(t('attack'), 'c-fight', () => this.pickTarget(this.b.enemies, (id) => next({ type: 'attack', target: id }), () => this.orders(acc, k))),
      btn(t('skill'), 'c-orders', () => this.skillMenu(u, next, () => this.orders(acc, k))),
      btn(t('defend'), 'c-run', () => next({ type: 'defend' })),
      btn(t('item'), 'c-scout', () => this.itemMenu(u, next, () => this.orders(acc, k))),
      this.back(prev),
    );
  }
  skillMenu(u, next, back) {
    clear(this.cmd); this.cmd.className = 'cmd list';
    if (!u.skills.length) this.say(t('noSkills'));
    for (const k of u.skills) {
      const s = SKILLS[k];
      const tgt = s.tgt === 'all' || s.tgt === 'allies' ? ` (${t('all')})` : s.tgt === 'self' ? ` (${t('self')})` : '';
      const b2 = btn(`${L(s)}${tgt}${s.mp ? ` 💧${s.mp}` : ''}`, 'wide el-' + (s.el || s.kind), () => {
        this.game.sfx('click');
        const off = ['phys', 'mag', 'drain', 'debuff', 'sleep', 'sap', 'pop'].includes(s.kind);
        if (s.tgt === 'one' || s.tgt === 'ally') {
          const pool = off ? this.b.enemies : this.b.allies;
          this.pickTarget(pool, (id) => next({ type: 'skill', skill: k, target: id }), () => this.skillMenu(u, next, back), s.kind === 'revive');
        } else next({ type: 'skill', skill: k, target: off ? B.alive(this.b.enemies)[0]?.id : u.id });
      });
      if (u.mp < s.mp) b2.disabled = true;
      this.cmd.appendChild(b2);
    }
    this.cmd.appendChild(this.back(back));
  }
  itemMenu(u, next, back) {
    clear(this.cmd); this.cmd.className = 'cmd list';
    const ks = Object.keys(ITEMS).filter((k) => k !== 'cookie' && this.b.items[k] > 0);
    if (!ks.length) this.say(t('noItems'));
    for (const k of ks) {
      this.cmd.appendChild(btn(`${L(ITEMS[k])} ×${this.b.items[k]}`, 'wide', () => {
        this.game.sfx('click');
        this.pickTarget(this.b.allies, (id) => next({ type: 'item', item: k, target: id }), () => this.itemMenu(u, next, back), k === 'candy');
      }));
    }
    this.cmd.appendChild(this.back(back));
  }
  pickTarget(pool, done, back, fallen = false) {
    clear(this.cmd); this.cmd.className = 'cmd list';
    this.say(t('target'));
    for (const u of pool) {
      if (u.gone || (fallen ? u.hp > 0 : u.hp <= 0)) continue;
      this.cmd.appendChild(btn(`${this.name(u)}${u.side === 'A' ? ` ❤️ ${u.hp}/${u.maxHp}` : ''}`, 'wide', () => { this.game.sfx('click'); done(u.id); }));
    }
    this.cmd.appendChild(this.back(back));
  }
  async go(fn) {
    if (this.busy) return;
    this.busy = true;
    clear(this.cmd); this.cmd.className = 'cmd busy';
    const ev = fn();
    await this.play(ev);
    this.refresh();
    this.busy = false;
    if ((this.b.over === 'lose' || this.b.over === 'timeout') && this.cfg.canRescue()) this.rescue();
    else if (this.b.over) await this.finish();
    else this.menu();
  }
  /** The team is worn out: one Rescue a trip. A right answer bounces everybody back up and the battle goes on. */
  rescue() {
    this.game.sfx('lose'); this.say(t('lose'));
    clear(this.cmd); this.cmd.className = 'cmd list';
    const box = el('div', 'result');
    const home = () => { this.cfg.useRescue(); this.finish(); };
    box.append(el('h3', '', t('lose')), goldBtn(t('rescue_btn'), t('rescue_note'), async () => {
      if (this.busy) return;
      this.busy = true;
      const right = await this.game.ask('rescue');
      this.busy = false;
      if (!right) { home(); return; }
      this.cfg.useRescue();
      B.rescueTeam(this.b);
      clear(this.cmd); this.cmd.className = 'cmd busy';
      this.game.sfx('join'); this.say(t('e_rescue'));
      const team = [...this.units.values()].filter((o) => o.u.side === 'A');
      team.forEach((o) => this.burst(o.u.id, EL_COLOR.heal, { s1: 2.4, d: 0.8, rise: true }));
      await Promise.all(team.map((o) => this.tween(0.5, (k) => { o.squash = 0.05 + 0.95 * k; o.off.y = Math.sin(k * Math.PI) * 0.8; })));
      this.refresh(); this.menu(); this.say(t('e_rescue'));
    }), btn(t('goHome'), 'small ghost', home));
    this.cmd.appendChild(box);
  }
  // ---- replay ----
  async play(events) {
    for (const e of events) {
      const o = e.u && this.units.get(e.u), nm = o ? this.name(o.u) : '';
      switch (e.t) {
        case 'act': {
          const a = this.units.get(e.u); if (!a) break;
          if (e.kind === 'defend') { this.say(t('e_defend', this.name(a.u))); this.game.sfx('buff'); await this.hop(a, 0.25); break; }
          if (e.kind === 'item') { this.say(t('e_item', this.name(a.u), L(ITEMS[e.item]))); this.game.sfx('click'); await this.hop(a, 0.3); break; }
          if (e.kind === 'attack') { this.say(t('e_attack', this.name(a.u))); await this.lunge(a, this.units.get(e.target)); break; }
          const s = SKILLS[e.skill];
          this.say(t('e_skill', this.name(a.u), L(s)));
          if (s.kind === 'phys' || s.kind === 'pop' || s.kind === 'drain') await this.lunge(a, this.units.get(e.targets[0]));
          else { this.game.sfx(s.kind === 'heal' || s.kind === 'revive' || s.kind === 'cure' ? 'heal' : s.kind === 'buff' ? 'buff' : s.kind === 'debuff' || s.kind === 'sleep' ? 'debuff' : 'magic'); await this.hop(a, 0.35);
            for (const id of e.targets) this.burst(id, EL_COLOR[s.el] || (s.kind === 'heal' || s.kind === 'revive' ? EL_COLOR.heal : '#ffffff'), { rise: s.kind === 'heal' });
            await sleep(this.speed(250)); }
          break;
        }
        case 'dmg': {
          o.flash = 0.35; this.refresh();
          this.float(e.u, String(e.amt), (e.u[0] === 'A' ? 'hurt' : 'dmg') + (e.crit ? ' crit' : '') + (e.eff === 'weak' ? ' weak' : ''));
          if (e.poison) this.say(t('e_poisonDmg', nm, e.amt));
          else if (e.recoil) this.say(t('e_recoil', nm, e.amt));
          else this.say((e.crit ? t('e_crit') + ' ' : '') + t('e_dmg', nm, e.amt) + (e.eff === 'weak' ? ' ' + t('e_weak') : e.eff === 'resist' ? ' ' + t('e_resist') : ''));
          this.game.sfx(e.crit ? 'crit' : 'hit');
          await this.shake(o);
          await sleep(this.speed(200));
          break;
        }
        case 'miss': this.say(t('e_miss')); this.float(e.u, t('e_miss'), 'miss'); this.game.sfx('miss'); await sleep(this.speed(380)); break;
        case 'heal': this.refresh(); this.float(e.u, '+' + e.amt, 'heal'); this.say(t('e_heal', nm, e.amt)); this.burst(e.u, EL_COLOR.heal, { rise: true }); await sleep(this.speed(420)); break;
        case 'mp': this.refresh(); this.float(e.u, '+' + e.amt + ' 💧', 'mpf'); this.say(t('e_mp', nm, e.amt)); await sleep(this.speed(380)); break;
        case 'revive': o.gone = false; await this.tween(0.4, (k) => { o.squash = 0.05 + 0.95 * k; }); this.refresh(); this.say(t('e_revive', nm)); this.game.sfx('heal'); await sleep(this.speed(300)); break;
        case 'faint': this.say(t('e_faint', nm)); this.game.sfx('faint'); await this.tween(0.45, (k) => { o.squash = Math.max(0.05, 1 - k); }); this.refresh(); await sleep(this.speed(200)); break;
        case 'buff': this.say(t(e.amt > 0 ? 'e_up' : 'e_down', nm, t(e.stat))); this.float(e.u, (e.amt > 0 ? '▲' : '▼') + t(e.stat), e.amt > 0 ? 'up' : 'down'); await sleep(this.speed(420)); break;
        case 'status':
          if (e.st === 'poison') this.say(t(e.on ? 'e_poison' : 'e_poisonOff', nm));
          else if (e.st === 'sleep') { this.say(t('e_sleep', nm)); this.float(e.u, 'Zzz', 'zz'); }
          else this.say(t('e_cure', nm));
          this.refresh(); await sleep(this.speed(420)); break;
        case 'sleeping': this.say(t('e_sleeping', nm)); this.float(e.u, 'Zzz', 'zz'); await sleep(this.speed(420)); break;
        case 'wake': this.say(t('e_wake', nm)); this.refresh(); await sleep(this.speed(300)); break;
        case 'nomp': this.say(t('e_nomp')); await sleep(this.speed(350)); break;
        case 'scoutshow': {
          this.say(t('e_scoutShow', this.name(this.units.get(e.target).u)));
          this.game.sfx('scout');
          await Promise.all(e.units.map((id, i) => sleep(this.speed(i * 120)).then(() => this.hop(this.units.get(id), 0.5))));
          await sleep(this.speed(350));
          break;
        }
        case 'scout':
          if (e.ok) {
            this.say(t('e_scoutOk', nm)); this.game.sfx('join');
            this.float(e.u, '♥', 'heart');
            await this.hop(o, 0.6); await this.hop(o, 0.6);
            await this.tween(0.4, (k) => { o.squash = 1 - k * 0.95; o.off.y = k * 2; });
            o.gone = true; this.refresh();
          } else { this.say(t('e_scoutNo', nm)); this.game.sfx('fail'); await this.shake(o, 0.3); }
          await sleep(this.speed(500));
          break;
        case 'enrage': this.say(t('e_enrage', nm)); this.float(e.u, '💢', 'anger'); this.refresh(); await sleep(this.speed(500)); break;
        case 'run': this.say(t(e.ok ? 'e_runOk' : 'e_runNo')); this.game.sfx(e.ok ? 'boing' : 'fail'); await sleep(this.speed(600)); break;
        case 'powerOff': for (const x of this.units.values()) if (x.u.side === 'A') x.sc = 1; this.say(t('e_powerOff')); await sleep(this.speed(400)); break;
        case 'end': break;
      }
    }
  }
  hop(o, h = 0.4) { if (!o) return Promise.resolve(); this.game.sfx('boing'); return this.tween(0.32, (k) => { o.off.y = Math.sin(k * Math.PI) * h; }); }
  async lunge(a, d) {
    if (!a) return;
    this.game.sfx('boing');
    const to = d ? d.home.clone().sub(a.home).multiplyScalar(0.62) : new THREE.Vector3();
    await this.tween(0.22, (k) => { a.off.set(to.x * k, Math.sin(k * Math.PI) * 0.8, to.z * k); });
    this.tween(0.25, (k) => { a.off.set(to.x * (1 - k), 0, to.z * (1 - k)); });
  }
  shake(o, d = 0.25) { if (!o) return Promise.resolve(); return this.tween(d, (k) => { o.off.x = Math.sin(k * 40) * 0.15 * (1 - k); if (k >= 1) o.off.set(0, 0, 0); }); }
  async finish() {
    const b = this.b;
    const sum = await this.cfg.onFinish(b);
    clear(this.cmd); this.cmd.className = 'cmd list';
    const box = el('div', 'result');
    if (b.over === 'win') {
      this.game.sfx('win'); this.game.music('win');
      for (const o of this.units.values()) if (o.u.side === 'A' && o.u.hp > 0) this.hop(o, 0.5);
      box.appendChild(el('h3', '', t('win')));
      box.appendChild(el('p', '', t('gainXp', sum.xp, sum.gold)));
      for (const up of sum.ups) {
        const m = this.game.state.mons[up.uid]; if (!m) continue;
        box.appendChild(el('p', 'up', t('levelUp', L(BY_ID.get(m.sid)), up.to)));
        for (const k of up.learned) box.appendChild(el('p', 'learn', t('learned', L(BY_ID.get(m.sid)), L(SKILLS[k]))));
      }
      if (sum.ups.length) this.game.sfx('levelup');
      for (const m of sum.joined) box.appendChild(el('p', 'join', t('joined', L(BY_ID.get(m.sid))) + (this.game.state.party.includes(m.uid) ? '' : ' ' + t('toRanchNote'))));
      if (sum.full) box.appendChild(el('p', 'join', t('ranchFull', RANCH_MAX)));
    } else if (b.over === 'lose' || b.over === 'timeout') {
      this.game.sfx('lose');
      box.appendChild(el('h3', '', t('lose'))); box.appendChild(el('p', '', t('loseText', sum.lost ?? 0)));
    } else box.appendChild(el('h3', '', t('e_runOk')));
    box.appendChild(btn(t('continueBtn'), 'primary big', () => { this.game.sfx('click'); this.close(); this.cfg.onDone && this.cfg.onDone(b, sum); }));
    this.cmd.appendChild(box);
  }
  close() {
    for (const o of this.units.values()) { o.s.root.scale.set(1, 1, 1); releaseModel(o.s); }
    for (const f of this.fx) { f.m.material.dispose(); }
    this.own.forEach((x) => x.dispose());
    if (this.scenery) {
      const sc = this.scenery; sc.BB.dispose(); if (sc.farHills) sc.farHills.dispose(); if (sc.sky) sc.sky.dispose(); if (sc.air) sc.air.dispose();
      if (sc.land.userData.dispose) sc.land.userData.dispose(); else sc.land.geometry.dispose();
      this.scenery = null;
    }
    this.units.clear(); this.fx = []; this.tweens = [];
    this.root.remove();
    this.tagLayer = null;
  }
}
export { RANKS, ELEMENT_INFO };
