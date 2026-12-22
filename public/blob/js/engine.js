'use strict';
/**
 * Blob Knight: the rules of one floor. No drawing, no page and no clock of its own, so the same code runs in the game and
 * in scripts/blob-playthrough.mjs. Call step(1/60, input) sixty times a second; what happens is told through `emit`.
 *
 *   input: { x, y (the stick, -1 to 1), attack, shoot, dash, hook, gadget, potion (held down or not), aim (an angle, or null) }
 *   emit:  sound (id) | wave (number) | knocked (why) | won () | call (words Bella says)
 */

const TAU = Math.PI * 2;
const between = (v, a, b) => (v < a ? a : v > b ? b : v);
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const toward = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
/** The shortest way round from one angle to another, -PI to PI. */
const turn = (from, to) => { let d = (to - from) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

class Arena {
  /**
   * floor: one of BK.floors, or a Deep Dive floor of the same shape. kit: { hero, melee, ranged, gadget, up, badges (boss
   * numbers worn), perks ({ id: how many }), can ({ ranged, hook, gadget }), ease (0 to 0.5, gentler after being knocked
   * out), wave (start again from here), hp, potions (Deep Dive carries them over), gem (already found) }.
   */
  constructor(floor, emit, kit, random = Math.random) {
    this.floor = floor; this.emit = emit || (() => {}); this.kit = kit; this.rnd = random;
    this.depth = BK.depths[floor.depth];
    this.time = 0; this.finished = false; this.foes = []; this.shots = []; this.zones = []; this.pools = []; this.rings = []; this.beams = [];
    this.loot = []; this.fx = []; this.lamps = []; this.helpers = []; this.shake = 0; this.stop = 0; this.words = ''; this.wordsFor = 0; this.queue = [];
    this.coins = 0; this.bopped = 0; this.run = 0; this.runFor = 0; this.best = 0; this.gem = kit.gem === true; this.gemHidden = !floor.dive && !this.gem;
    this.stats();
    const h = BK.heroes[kit.hero] || BK.heroes.knight;
    this.p = { x: BK.W / 2, y: floor.goal === 'boss' ? BK.H * 0.78 : BK.H * 0.6, r: 15, vx: 0, vy: 0, dir: -Math.PI / 2, hp: Math.min(this.s.hearts, kit.hp || this.s.hearts), max: this.s.hearts, swing: 0, swings: 0, swingAt: 0, shootAt: 0, dashAt: 0, dashing: 0, dashDir: 0, hookAt: 0, gadgetAt: 0, safe: 1.2, slow: 0, mega: 0, sipAt: 0, potions: kit.potions ?? 1 + (kit.up.potions || 0), feathers: this.mod.feather, hero: kit.hero, colour: h.colour, orb: 0 };
    this.layout();
    this.wave = 0; this.beginWave(kit.wave || 0);
    if (this.mod.cannon) this.helpers.push({ x: this.p.x + 46, y: this.p.y, for: 25, at: 0 });
  }

  /** Everything the pupil's upgrades, hero, badges and perks add up to. */
  stats() {
    const k = this.kit, h = BK.heroes[k.hero] || BK.heroes.knight, m = { thorns: 0, armour: 0, burn: 0, chill: 0, dash: 0, orbit: 0, hearts: 0, gadget: 0, quake: 0, power: 0, echo: 0, potion: 0, lucky: 0.06, zap: 0, cannon: 0, speed: 0, coins: 0, feather: 0, drink: 0, haste: 0, shots: 0 };
    const add = (mod, n = 1) => { for (const [id, v] of Object.entries(mod)) m[id] += v * n; };
    for (const b of k.badges || []) add(BK.bosses[b - 1].badge.mod);
    for (const [id, n] of Object.entries(k.perks || {})) add(BK.perks[id].mod, n);
    const up = k.up || {};
    this.mod = m;
    this.s = {
      hearts: Math.round(h.hearts + 12 * (up.hearts || 0) + m.hearts), power: h.power * (1 + 0.09 * (up.power || 0) + m.power), shots: (h.shots || 1) * (1 + m.shots),
      speed: 205 * h.speed * (1 + 0.04 * (up.speed || 0) + m.speed), dash: 1.15 * (1 - 0.06 * (up.speed || 0)) * (1 - Math.min(0.6, m.dash)),
      quick: (1 - (h.quick || 0)) * (1 - 0.12 * (up.hook || 0)), armour: 1 - Math.min(0.6, m.armour), coins: (1 + 0.15 * (up.lucky || 0)) * (1 + m.coins),
    };
    this.melee = BK.melee[k.melee] || BK.melee.sword; this.ranged = BK.ranged[k.ranged] || BK.ranged.wave; this.gadget = BK.gadgets[k.gadget] ? k.gadget : 'bomb';
    if (this.p) { const more = this.s.hearts - this.p.max; this.p.max = this.s.hearts; if (more > 0) this.p.hp += more; }
  }

  // -------------------------------------------------------------- the room

  /** Obstacles, crates and lamps: the same room every time for a floor, so a pupil can learn it. */
  layout() {
    let seed = this.floor.seed || this.floor.n * 7919 + 13;
    const r = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
    this.blocks = []; this.crates = [];
    const boss = this.floor.goal === 'boss', want = boss ? 2 : 3 + Math.floor(r() * 3), taken = [{ x: this.p.x, y: this.p.y, r: 95 }, { x: BK.W / 2, y: BK.H * 0.27, r: boss ? 110 : 40 }];
    const free = (x, y, room) => taken.every((t) => Math.hypot(t.x - x, t.y - y) > t.r + room);
    for (let tries = 0; this.blocks.length < want && tries < 60; tries++) {
      const w = 54 + r() * 34, x = BK.EDGE + 80 + r() * (BK.W - 2 * BK.EDGE - 160), y = BK.EDGE + 80 + r() * (BK.H - 2 * BK.EDGE - 160);
      if (!free(x, y, w * 0.75 + 32)) continue;
      this.blocks.push({ x, y, r: w / 2 }); taken.push({ x, y, r: w / 2 });
    }
    if (this.floor.goal === 'lamps') for (let i = 0; i < this.floor.lamps; i++) {
      const a = (i / this.floor.lamps) * TAU + 0.6;
      let x = BK.W / 2 + Math.cos(a) * 330, y = BK.H / 2 + Math.sin(a) * 195;
      for (let t = 0; t < 40 && !free(x, y, 34); t++) { x = between(x + (r() - 0.5) * 90, BK.EDGE + 40, BK.W - BK.EDGE - 40); y = between(y + (r() - 0.5) * 90, BK.EDGE + 40, BK.H - BK.EDGE - 40); }
      this.lamps.push({ x, y, lit: 0 }); taken.push({ x, y, r: 30 });
    }
    const crates = boss ? 3 : 5;
    for (let tries = 0; this.crates.length < crates && tries < 90; tries++) {
      const x = BK.EDGE + 26 + r() * (BK.W - 2 * BK.EDGE - 52), y = BK.EDGE + 26 + r() * (BK.H - 2 * BK.EDGE - 52);
      if (!free(x, y, 30)) continue;
      this.crates.push({ x, y, r: 17, crate: true }); taken.push({ x, y, r: 17 });
    }
    if (this.gemHidden && this.crates.length) this.crates[Math.floor(this.rnd() * this.crates.length)].gem = true;
    if (['ice', 'goo', 'ink', 'pads'].includes(this.depth.ground)) for (let i = 0, tries = 0; i < (boss ? 2 : 3) && tries < 60; tries++) {
      const x = BK.EDGE + 90 + r() * (BK.W - 2 * BK.EDGE - 180), y = BK.EDGE + 80 + r() * (BK.H - 2 * BK.EDGE - 160);
      if (!free(x, y, 62)) continue;
      this.pools.push({ x, y, r: 48 + r() * 16, kind: this.depth.ground, for: Infinity }); taken.push({ x, y, r: 52 }); i++;
    }
    this.groundAt = 4; this.gust = 0;
  }

  beginWave(n) {
    const f = this.floor;
    this.wave = n; this.waveTime = 0; this.moreAt = 0;
    if (n > 0) { this.emit('wave', n); this.drop('heart', this.p.x, this.p.y - 60); }
    const tag = f.waves.length;
    if (f.goal === 'boss') {
      if (n < 1) return this.wake(f.waves[0], 0.7);
      return this.enterBoss(f.boss);
    }
    if (f.goal === 'hold') { this.left = f.secs; return this.wake(f.waves[0], 0.6); }
    if (f.goal === 'lamps') return this.wake(f.waves[0], 0.6);
    if (f.goal === 'chase') { this.wake(f.waves[0], 0.6); this.chestsLeft = f.chests; return; }
    if (f.goal === 'mini' && n >= tag) { this.say(BK.foes[f.mini].name + '!'); this.emit('sound', 'boss'); return this.later(0.8, () => this.spawn(f.mini, BK.W / 2, BK.H * 0.25)); }
    this.wake(f.waves[n], 0.5);
  }

  enterBoss(i) {
    this.emit('sound', 'boss'); this.emit('call', 'Boss time!');
    const b = BK.bosses[i];
    this.say(b.name + '!', 2.2);
    this.later(1, () => {
      const hp = Math.round(b.hp * (this.floor.bossHp || 1) * (1 - (this.kit.ease || 0)));
      this.boss = { ...b, kind: `boss-${b.id}`, boss: true, max: hp, hp, x: BK.W / 2, y: BK.H * 0.25, home: { x: BK.W / 2, y: BK.H * 0.25 }, moves: [...b.moves], next: 0, rest: 1.4, phase: 1, act: null, born: 0.8, face: Math.PI / 2, kx: 0, ky: 0, flash: 0, bump: 0, dizzy: 0, slow: 0 };
      this.foes.push(this.boss); this.ringFx(this.boss.x, this.boss.y, 110, b.colour);
    });
  }

  /** Lets in about `points` worth of creatures, a few at a time. */
  wake(points, wait) {
    const who = this.depth.who, list = [];
    let left = points * (this.floor.crowd || 1);
    while (left > 0.2 && list.length < 26) {
      const pool = who.filter((k) => BK.foes[k].pts <= left + 0.6), kind = pool.length ? pool[Math.floor(this.rnd() * pool.length)] : who.find((k) => BK.foes[k].pts <= 1) || 'swarm';
      list.push(kind); left -= BK.foes[kind].pts;
    }
    // At most two healers or summoners at once, or a floor could go on for ever.
    for (const slow of ['heal', 'summon']) list.filter((k) => BK.foes[k].ai === slow).slice(2).forEach((k) => { list[list.indexOf(k)] = who.find((w) => !['heal', 'summon'].includes(BK.foes[w].ai)); });
    this.coming = (this.coming || 0) + list.length;
    list.forEach((k, i) => this.later(wait + Math.floor(i / 4) * 1.5 + (i % 4) * 0.12, () => { this.coming--; this.spawn(k, ...this.spot(210), this.rnd() < Math.min(0.2, (this.floor.n - 6) * 0.009)); }));
  }

  /** Somewhere clear, away from the pupil. */
  spot(away) {
    for (let i = 0; i < 40; i++) {
      const x = BK.EDGE + 30 + this.rnd() * (BK.W - 2 * BK.EDGE - 60), y = BK.EDGE + 30 + this.rnd() * (BK.H - 2 * BK.EDGE - 60);
      if (Math.hypot(x - this.p.x, y - this.p.y) > away && this.blocks.every((b) => Math.hypot(b.x - x, b.y - y) > b.r + 26)) return [x, y];
    }
    return [this.p.x < BK.W / 2 ? BK.W - 90 : 90, this.p.y < BK.H / 2 ? BK.H - 90 : 90];
  }

  spawn(kind, x, y, sparkly = false, called = false) {
    const t = BK.foes[kind], hp = Math.round(t.hp * BK.tough(this.floor.n) * (this.floor.tough || 1));
    const e = { ...t, kind, x, y, hp, max: hp, born: 0.65, face: 0, kx: 0, ky: 0, flash: 0, bump: 0, dizzy: 0, slow: 0, burn: 0, at: 0.6 + this.rnd() * 1.4, called, side: this.rnd() < 0.5 ? 1 : -1, wob: this.rnd() * 6 };
    if (sparkly && !t.mini) {
      const how = ['quick', 'tough', 'bubble'][Math.floor(this.rnd() * 3)];
      e.sparkly = how; e.name = `${BK.sparkly[how].name} ${t.name}`;
      if (how === 'quick') e.speed *= 1.4; if (how === 'tough') { e.max = e.hp = Math.round(hp * 1.9); e.r *= 1.2; } if (how === 'bubble') e.shell = Math.round(hp * 0.6);
    }
    this.foes.push(e); this.fx.push({ kind: 'puff', x, y, r: e.r * 1.6, for: 0.5, of: 0.5, colour: t.colour });
    return e;
  }

  later(secs, act) { this.queue.push({ at: this.time + secs, act }); }
  say(words, secs = 1.6) { this.words = words; this.wordsFor = secs; }
  ringFx(x, y, r, colour, secs = 0.45) { this.fx.push({ kind: 'ring', x, y, r, for: secs, of: secs, colour }); }
  spark(x, y, colour, n = 5, v = 150) { if (this.fx.length > 240) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = v * (0.4 + Math.random()); this.fx.push({ kind: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, for: 0.4, of: 0.4, colour, r: 3 + Math.random() * 3 }); } }
  float(x, y, words, colour, big = false) { this.fx.push({ kind: 'words', x, y, vy: -46, for: 0.8, of: 0.8, words, colour, big }); }

  // -------------------------------------------------------------- one step

  step(dt, input) {
    if (this.stop > 0) { this.stop -= dt; return; }
    this.time += dt; this.waveTime += dt;
    this.shake = Math.max(0, this.shake - dt); this.wordsFor -= dt;
    if (this.runFor > 0 && (this.runFor -= dt) <= 0) this.run = 0;
    for (const f of this.fx) { f.for -= dt; if (f.vx !== undefined) { f.x += f.vx * dt; f.vx *= 0.94; } if (f.vy !== undefined) { f.y += f.vy * dt; if (f.kind === 'spark') f.vy *= 0.94; } }
    this.fx = this.fx.filter((f) => f.for > 0);
    const due = this.queue.filter((q) => q.at <= this.time);
    if (due.length) { this.queue = this.queue.filter((q) => q.at > this.time); due.forEach((q) => q.act()); }
    if (this.p.hp > 0) this.player(dt, input);
    for (const e of [...this.foes]) if (!e.gone) this.creature(e, dt);
    this.foes = this.foes.filter((e) => !e.gone);
    this.push(); this.fly(dt); this.floorThings(dt); this.pick(dt);
    if (!this.finished && this.p.hp > 0) this.goals(dt);
  }

  goals(dt) {
    const f = this.floor, alive = this.foes.filter((e) => !e.called), clear = !alive.length && !this.coming && !this.queue.length;
    if (f.goal === 'boss') { if (this.wave === 0 && clear) this.beginWave(1); else if (this.wave === 1 && this.boss && this.boss.gone) this.win(); return; }
    if (f.goal === 'hold') {
      if (this.waveTime < 1) return;
      this.left -= dt;
      if (this.left <= 0) return this.win();
      if (this.moreAt < this.time && this.foes.length + (this.coming || 0) < 3 + f.n * 0.16) { this.moreAt = this.time + 2.4; this.wake(Math.max(2.5, f.waves[0] * 0.36), 0.2); }
      return;
    }
    if (f.goal === 'lamps') {
      for (const l of this.lamps) if (l.lit < 1) {
        if (far(l, this.p) < 66) { l.lit = Math.min(1, l.lit + dt / 4); if (l.lit >= 1) { this.emit('sound', 'lamp'); this.ringFx(l.x, l.y, 90, '#ffe07a'); this.spark(l.x, l.y, '#ffe07a', 12); const left = this.lamps.filter((o) => o.lit < 1).length; this.say(left ? `${left} to go!` : 'All lit!'); } } else l.lit = Math.max(0, l.lit - dt / 14);
      }
      if (this.lamps.every((l) => l.lit >= 1)) return this.win();
      if (clear) { this.wake(f.waves[1] * 0.75, 0.8); }
      return;
    }
    if (f.goal === 'chase') {
      if (this.waveTime > 1.4 && !this.foes.some((e) => e.kind === 'gilded_mimic') && (this.chestAt || 0) < this.time) {
        if (this.chestsLeft <= 0) return this.win();
        this.chestsLeft--; this.chestAt = this.time + 2.4;
        this.later(1.2, () => { const e = this.spawn('gilded_mimic', ...this.spot(260)); e.called = false; this.say('There it goes!', 1); });
      }
      if (this.moreAt < this.time && this.waveTime > 6 && this.foes.length < 3) { this.moreAt = this.time + 5; this.wake(f.waves[1] * 0.4, 0.3); }
      return;
    }
    if (clear && this.waveTime > 1) { if (this.wave < f.waves.length - 1 + (f.goal === 'mini' ? 1 : 0)) this.beginWave(this.wave + 1); else this.win(); }
  }

  /** What to do, for the top of the screen. */
  get goal() {
    const f = this.floor;
    if (this.finished) return 'Hooray!';
    if (f.goal === 'hold') return `Keep bopping! ${Math.ceil(Math.max(0, this.left))}`;
    if (f.goal === 'lamps') return `Stand by the lamps to light them: ${this.lamps.filter((l) => l.lit >= 1).length} of ${this.lamps.length}`;
    if (f.goal === 'chase') { return `Catch the runaway chests: ${this.caught || 0} of ${f.chests}`; }
    if (f.goal === 'boss' || (f.goal === 'mini' && this.wave >= f.waves.length)) return this.boss || f.goal === 'mini' ? 'Bop the gloom out!' : 'Someone big is coming…';
    return `Cheer everyone up: wave ${this.wave + 1} of ${f.waves.length + (f.goal === 'mini' ? 1 : 0)}`;
  }

  win() {
    this.finished = true; this.shots = this.shots.filter((s) => s.mine); this.zones = []; this.rings = []; this.beams = []; this.queue = [];
    for (const e of this.foes) this.float1(e);
    this.foes = []; this.p.safe = 99;
    for (const l of this.loot) l.pull = true;
    if (this.gemHidden && !this.gem) { const c = this.crates.find((q) => q.gem); if (c) c.hint = true; }
    this.emit('won');
  }

  // -------------------------------------------------------------- the pupil's blob

  player(dt, i) {
    const p = this.p, m = this.mod;
    for (const k of ['swingAt', 'shootAt', 'dashAt', 'hookAt', 'gadgetAt', 'safe', 'slow', 'sipAt', 'swing', 'hurt']) p[k] = Math.max(0, (p[k] || 0) - dt);
    if (p.mega > 0) { p.mega -= dt; if (p.mega <= 0) { p.r = 15; p.safe = Math.max(p.safe, 0.8); this.ringFx(p.x, p.y, 60, p.colour); } }
    let x = i.x, y = i.y; const d = Math.hypot(x, y);
    if (d > 1) { x /= d; y /= d; }
    const pool = this.pools.find((q) => far(q, p) < q.r && p.dashing <= 0);
    let speed = this.s.speed * (p.slow > 0 ? 0.6 : 1) * (p.mega > 0 ? 1.1 : 1);
    if (pool) { if (pool.kind === 'pads') speed *= 1.45; else if (pool.kind !== 'ice' && pool.kind !== 'fire' && p.mega <= 0) speed *= 0.62; if ((pool.kind === 'fire' || pool.kind === 'slime') && pool.for < pool.of - 0.5) this.hurt(5, pool, 'That puddle was HOT!'); }
    // On ice the blob slides: it takes a moment to turn or stop.
    const grip = pool && pool.kind === 'ice' ? 2.6 : 16, k = Math.min(1, dt * grip);
    p.vx += (x * speed - p.vx) * k; p.vy += (y * speed - p.vy) * k;
    if (this.gust > 0) { this.gust -= dt; p.x += Math.cos(this.gustDir) * 92 * dt; p.y += Math.sin(this.gustDir) * 92 * dt; }
    if (p.dashing > 0) { p.dashing -= dt; p.x += Math.cos(p.dashDir) * 640 * dt; p.y += Math.sin(p.dashDir) * 640 * dt; if (this.rnd() < 0.7) this.fx.push({ kind: 'ghost', x: p.x, y: p.y, r: p.r, for: 0.25, of: 0.25, colour: p.colour }); } else { p.x += p.vx * dt; p.y += p.vy * dt; }
    if (d > 0.2) { p.moveDir = Math.atan2(y, x); if (p.swing <= 0) p.dir = p.moveDir; }
    this.keepIn(p);
    if (i.dash && p.dashAt <= 0) this.dash(p.moveDir !== undefined && d > 0.2 ? p.moveDir : p.dir);
    if (i.attack && p.swingAt <= 0) this.swing(i.aim);
    if (i.shoot && p.shootAt <= 0 && this.kit.can.ranged) this.shoot(i.aim);
    if (i.hook && p.hookAt <= 0 && this.kit.can.hook) this.hook(i.aim);
    if (i.gadget && p.gadgetAt <= 0 && this.kit.can.gadget) this.useGadget(i.aim);
    if (i.potion && p.sipAt <= 0) this.sip();
    // Mega Blob squashes small foes just by bouncing into them; little stars and orbs circle round.
    if (p.mega > 0) for (const e of this.foes) if (!e.boss && far(e, p) < e.r + p.r + 6 && (e.squashed || 0) < this.time) { e.squashed = this.time + 0.4; this.bop(e, 14 * this.s.power, toward(p, e), 320); }
    p.orb += dt * 3.4;
    const orbs = m.orbit + (this.orbsFor > 0 ? 3 : 0);
    if (this.orbsFor > 0) this.orbsFor -= dt;
    this.orbs = [];
    for (let n = 0; n < orbs; n++) {
      const o = { x: p.x + Math.cos(p.orb + (n / orbs) * TAU) * (p.r + 46), y: p.y + Math.sin(p.orb + (n / orbs) * TAU) * (p.r + 46), r: 11 };
      this.orbs.push(o);
      for (const e of this.foes) if (far(o, e) < e.r + o.r && (e.orbed || 0) < this.time) { e.orbed = this.time + 0.45; this.bop(e, (this.orbsFor > 0 ? BK.ranged.orbs.dmg : 7) * this.s.power * this.s.shots, toward(p, e), 160, { quiet: true }); }
      this.shots = this.shots.filter((s) => s.mine || far(s, o) > s.r + o.r || (this.spark(s.x, s.y, '#fff', 3), false));
    }
  }

  dash(dir) { const p = this.p; p.dashing = 0.17; p.dashDir = dir; p.dashAt = this.s.dash; p.safe = Math.max(p.safe, 0.3); this.emit('sound', 'dash'); }

  /** Where to swing or shoot: the pointer if there is one, else the nearest foe in reach, else straight ahead. */
  aimAt(aim, reach, wide = Math.PI) {
    const p = this.p;
    if (aim !== null && aim !== undefined) return aim;
    let best = null, score = Infinity;
    for (const e of [...this.foes, ...(reach < 200 ? this.crates : [])]) {
      if (e.under || e.born > 0.3) continue;
      const d = far(p, e) - e.r, off = Math.abs(turn(p.dir, toward(p, e)));
      if (d > reach || off > wide) continue;
      const s = d + off * 38 + (e.crate ? 60 : 0);
      if (s < score) { score = s; best = e; }
    }
    return best ? toward(p, best) : p.dir;
  }

  swing(aim, again = false) {
    const p = this.p, w = this.melee, big = p.mega > 0 ? 1.7 : 1, reach = w.reach * big + (p.r - 15);
    if (!again) { p.dir = this.aimAt(aim, reach + 46); p.swingAt = w.gap / (1 + this.mod.haste); p.swings = p.lastSwing > this.time - 1.1 ? p.swings + 1 : 1; p.lastSwing = this.time; }
    const third = p.swings % 3 === 0, power = w.dmg * this.s.power * (p.mega > 0 ? 2 : 1) * (third ? 1.5 : 1);
    p.swing = Math.min(0.24, w.gap * 0.8); p.swingOf = p.swing; p.swingBig = third;
    this.fx.push({ kind: 'slash', x: p.x, y: p.y, dir: p.dir, arc: w.arc, r: reach + (third ? 10 : 0), for: 0.2, of: 0.2, colour: third ? '#ffe27a' : '#ffffff', back: p.swings % 2 === 0 });
    if (w.lunge && p.dashing <= 0) { p.dashing = 0.1; p.dashDir = p.dir; p.safe = Math.max(p.safe, 0.16); }
    let hit = 0;
    for (const e of [...this.foes]) if (this.reaches(p, e, reach + (third ? 10 : 0), w.arc)) {
      hit++;
      this.bop(e, power, w.arc > 3 ? toward(p, e) : p.dir, w.push * (third ? 1.6 : 1), { melee: true, daze: w.daze || (third ? 0.25 : 0), burn: third && this.mod.burn ? 3 : 0 });
    }
    for (const c of [...this.crates]) if (this.reaches(p, c, reach, w.arc)) { this.crack(c); hit++; }
    // A good swing bats shots back where they came from.
    for (const s of this.shots) if (!s.mine && !s.home && this.reaches(p, s, reach, w.arc)) { s.mine = true; s.vx = Math.cos(p.dir) * 420; s.vy = Math.sin(p.dir) * 420; s.dmg = power * 0.8; s.for = 1.2; s.hit = new Set(); this.emit('sound', 'ting'); this.spark(s.x, s.y, '#fff', 4); }
    if (third && this.mod.quake) { this.ringFx(p.x, p.y, 105, '#ffd27a'); this.shake = Math.max(this.shake, 0.12); for (const e of [...this.foes]) if (far(e, p) < 105 + e.r) this.bop(e, 6 * this.mod.quake * this.s.power, toward(p, e), 200, { quiet: true }); }
    if (w.wave) this.shots.push(this.mine(p.dir, { look: 'echo', speed: 420, r: 16, dmg: 6, pierce: 99, ttl: 0.55 }));
    this.emit('sound', hit ? (third || w.daze ? 'whack' : 'bop') : 'swish');
    if (hit) { const gain = Math.min(5, hit * (w.drink ? power * w.drink : 0) + hit * this.mod.drink * power); if (gain > 0) p.hp = Math.min(p.max, p.hp + gain); if (third) { this.stop = 0.045; this.shake = Math.max(this.shake, 0.1); } }
    if (!again && this.mod.echo && this.rnd() < this.mod.echo) this.later(0.12, () => this.p.hp > 0 && this.swing(p.dir, true));
  }
  reaches(p, e, reach, arc) { if (e.under) return false; const d = far(p, e); return d < reach + e.r && (arc > 3 || d < e.r + p.r + 4 || Math.abs(turn(p.dir, toward(p, e))) < arc + Math.asin(Math.min(1, e.r / Math.max(d, 1))) * 0.6); }

  /** A shot of the pupil's own. */
  mine(dir, s) { const p = this.p; return { mine: true, x: p.x + Math.cos(dir) * 20, y: p.y + Math.sin(dir) * 20, vx: Math.cos(dir) * s.speed, vy: Math.sin(dir) * s.speed, r: s.r * (p.mega > 0 ? 1.6 : 1), dmg: s.dmg * this.s.power * this.s.shots * (p.mega > 0 ? 2 : 1), look: s.look, for: s.ttl || 1.3, of: s.ttl || 1.3, pierce: s.pierce || 0, bounce: s.bounce || 0, back: s.back ? 0.42 : 0, boom: s.boom || 0, burn: s.burn || 0, zap: s.zap, whirl: s.whirl, hit: new Set() }; }
  shoot(aim) {
    const p = this.p, w = this.ranged;
    p.shootAt = w.gap / (1 + this.mod.haste);
    if (w.kind === 'wave') { this.rings.push({ mine: true, x: p.x, y: p.y, r: 20, max: 165, v: 420, dmg: w.dmg * this.s.power * this.s.shots * (p.mega > 0 ? 2 : 1), hit: new Set(), colour: '#8fe3ff' }); return this.emit('sound', 'wave'); }
    if (w.kind === 'orbs') { this.orbsFor = 5; return this.emit('sound', 'magic'); }
    p.dir = this.aimAt(aim, 470); p.swing = Math.max(p.swing, 0.12);
    if (w.kind === 'chain') {
      let from = p, power = w.dmg * this.s.power * this.s.shots * (p.mega > 0 ? 2 : 1); const done = new Set();
      for (let n = 0; n < 4; n++) {
        const e = this.foes.filter((q) => !done.has(q) && !q.under && far(from, q) < (n ? 170 : 330)).sort((a, b) => far(from, a) - far(from, b))[0];
        if (!e) break;
        done.add(e); this.fx.push({ kind: 'zap', x: from.x, y: from.y, x2: e.x, y2: e.y, for: 0.2, of: 0.2, colour: '#ffe85c' }); this.bop(e, power, toward(from, e), 60); power *= 0.85; from = { x: e.x, y: e.y };
      }
      return this.emit('sound', 'zap');
    }
    const n = w.n || 1;
    for (let q = 0; q < n; q++) this.shots.push(this.mine(p.dir + (n > 1 ? (q / (n - 1) - 0.5) * w.wide : 0), w));
    this.emit('sound', w.boom || w.whirl ? 'magic' : w.zap ? 'zap' : 'shoot');
  }

  /** The hook: pulls a small foe in, dizzy; or pulls the blob over to something big. */
  hook(aim) {
    const p = this.p, dir = this.aimAt(aim, 300);
    let best = null, near = 310;
    for (const e of [...this.foes, ...this.blocks]) { if (e.under) continue; const d = far(p, e), a = Math.abs(turn(dir, toward(p, e))); if (d < near && d > 30 && a < Math.max(0.16, Math.atan2(e.r + 14, d)) + (e.hp ? 0.15 : 0)) { near = d; best = e; } }
    p.dir = dir; p.hookAt = (best ? 3.4 : 0.8) * this.s.quick;
    this.fx.push({ kind: 'rope', x: p.x, y: p.y, x2: best ? best.x : p.x + Math.cos(dir) * 230, y2: best ? best.y : p.y + Math.sin(dir) * 230, for: 0.22, of: 0.22, colour: '#ffe9b0' });
    this.emit('sound', best ? 'hook' : 'swish');
    if (!best) return;
    if (best.hp && !best.boss && !best.mini && best.speed > 0 && best.r < 24) { const a = toward(best, p); best.x = p.x - Math.cos(a) * (p.r + best.r + 14); best.y = p.y - Math.sin(a) * (p.r + best.r + 14); this.keepIn(best); this.bop(best, 5 * this.s.power, a, 0, { daze: 1.1 }); } else {
      p.dashing = Math.max(0.05, (near - best.r - p.r - 8) / 640); p.dashDir = toward(p, best); p.safe = Math.max(p.safe, p.dashing + 0.12);
      if (best.hp) this.later(p.dashing, () => !best.gone && this.bop(best, 9 * this.s.power, p.dashDir, 60, { daze: best.boss ? 0 : 0.5 }));
    }
  }

  useGadget(aim) {
    const p = this.p, g = BK.gadgets[this.gadget];
    p.gadgetAt = g.wait * this.s.quick * (1 - this.mod.gadget);
    if (this.gadget === 'bomb') { const dir = this.aimAt(aim, 330), e = this.foes.filter((q) => !q.under).sort((a, b) => far(p, a) - far(p, b))[0], d = between(e ? far(p, e) : 130, 60, 230); this.zones.push({ mine: true, x: between(p.x + Math.cos(dir) * d, BK.EDGE, BK.W - BK.EDGE), y: between(p.y + Math.sin(dir) * d, BK.EDGE, BK.H - BK.EDGE), r: 98, for: 0.75, of: 0.75, dmg: 34 * this.s.power, look: 'bomb', from: { x: p.x, y: p.y } }); this.emit('sound', 'fuse'); }
    if (this.gadget === 'trap') { this.pools.push({ mine: true, x: p.x, y: p.y, r: 82, kind: 'honey', for: 7, of: 7 }); this.emit('sound', 'splat'); }
    if (this.gadget === 'turret') { this.helpers.push({ x: p.x, y: p.y, for: 9, at: 0 }); this.emit('sound', 'lamp'); }
  }

  sip() {
    const p = this.p;
    if (p.potions <= 0 || p.hp >= p.max - 1) return;
    p.potions--; p.sipAt = 0.6; this.heal(Math.round(38 * (1 + this.mod.potion)));
  }
  heal(n) { const p = this.p; p.hp = Math.min(p.max, p.hp + n); this.float(p.x, p.y - 26, `+${n}`, '#ff8fb0', true); this.spark(p.x, p.y, '#ff9dbb', 10, 90); this.emit('sound', 'sip'); }
  /** Maths moments: Mega Blob, Bubble up, Pop back. */
  megaBlob(secs) { const p = this.p; p.mega = secs; p.r = 25; p.safe = Math.max(p.safe, 1); this.ringFx(p.x, p.y, 150, '#ffd83d', 0.6); this.spark(p.x, p.y, '#ffd83d', 20, 240); this.emit('sound', 'mega'); this.say('MEGA BLOB!', 1.6); }
  bubbleUp() { this.heal(Math.round(this.p.max * 0.6)); this.p.safe = Math.max(this.p.safe, 2.5); }
  popBack() { const p = this.p; p.hp = p.max; p.safe = 3; p.vx = p.vy = 0; this.shots = this.shots.filter((s) => s.mine); this.zones = this.zones.filter((z) => z.mine); this.rings = []; this.beams = []; this.ringFx(p.x, p.y, 190, '#8fe3ff', 0.7); for (const e of this.foes) { const d = far(e, p); if (d < 190) { const a = toward(p, e); e.kx = Math.cos(a) * 420; e.ky = Math.sin(a) * 420; e.dizzy = Math.max(e.dizzy, e.boss ? 0.8 : 1.8); } } this.emit('sound', 'mega'); this.say('Pop! I’m back!', 1.6); }

  /** Something bumped the pupil's blob. */
  hurt(dmg, from, why) {
    const p = this.p;
    if (p.hp <= 0 || p.safe > 0 || p.dashing > 0 || this.finished) return false;
    const took = Math.max(1, Math.round(dmg * BK.hard(this.floor.n) * (this.floor.hard || 1) * this.s.armour * (1 - (this.kit.ease || 0)) * (p.mega > 0 ? 0.4 : 1)));
    p.hp -= took; p.safe = 0.85; p.hurt = 0.35; this.shake = Math.max(this.shake, 0.16);
    this.float(p.x, p.y - 24, `-${took}`, '#ff6f61'); this.spark(p.x, p.y, p.colour, 7);
    const a = toward(from, p); p.vx += Math.cos(a) * 260; p.vy += Math.sin(a) * 260;
    if (this.mod.thorns && from.hp && !from.gone) this.bop(from, this.mod.thorns * this.s.power, toward(p, from), 220, { quiet: true });
    if (p.hp <= 0) {
      if (p.feathers > 0) { p.feathers--; this.kit.usedFeather?.(); this.popBack(); this.say('Phoenix Feather!'); return true; }
      p.hp = 0; this.emit('sound', 'pop'); this.spark(p.x, p.y, p.colour, 26, 230); this.emit('knocked', why || (from.name ? `${from.name} got you that time.` : 'Watch out for the glowing spots on the floor.'));
    } else this.emit('sound', 'ouch');
    return true;
  }

  // -------------------------------------------------------------- bopping creatures

  /** One bop. Returns true if it landed. */
  bop(e, dmg, dir, push, o = {}) {
    if (e.gone || e.under || e.born > 0.3) return false;
    // A shield in front, or a boss standing guard: go round, or wait. Dizzy foes drop their guard.
    if ((e.front && e.dizzy <= 0 && Math.abs(turn(e.face, dir + Math.PI)) < e.front && !o.quiet) || e.guard > 0) {
      this.emit('sound', 'ting'); this.spark(e.x - Math.cos(dir) * e.r, e.y - Math.sin(dir) * e.r, '#dfe8ff', 4);
      if (e.guard <= 0 || !e.guard) { e.kx += Math.cos(dir) * push * 0.35; e.ky += Math.sin(dir) * push * 0.35; dmg *= 0.25; } else dmg *= 0.15;
    }
    const big = this.rnd() < this.mod.lucky && !o.quiet;
    if (big) dmg *= 2;
    if (e.dizzy > 0 && (e.boss || e.mini)) dmg *= 1.4;
    if (e.shell > 0) { e.shell -= dmg; if (e.shell > 0) dmg = 0; else { dmg = -e.shell; this.ringFx(e.x, e.y, e.r + 16, '#6fe3ff'); this.emit('sound', 'pop'); } }
    e.hp -= dmg; e.flash = 0.12; e.hitDir = dir;
    if (e.speed > 0) { const w = e.boss ? 0.06 : e.mini ? 0.14 : between(1.25 - e.r / 34, 0.3, 1); e.kx += Math.cos(dir) * push * w; e.ky += Math.sin(dir) * push * w; }
    if (o.daze && !e.boss) e.dizzy = Math.max(e.dizzy, e.mini ? o.daze * 0.3 : o.daze);
    if (o.burn) e.burn = Math.max(e.burn || 0, o.burn);
    if (dmg >= 1) this.float(e.x + (Math.random() - 0.5) * 14, e.y - e.r - 6, String(Math.round(dmg)), big ? '#ffd83d' : '#ffffff', big);
    this.spark(e.x, e.y, e.colour, big ? 9 : 4);
    if (!o.quiet) { this.run++; this.runFor = 3; this.best = Math.max(this.best, this.run); }
    if (this.mod.zap && !o.quiet && this.rnd() < this.mod.zap) { const q = this.foes.filter((f) => f !== e && !f.gone && far(f, e) < 150)[0]; if (q) { this.fx.push({ kind: 'zap', x: e.x, y: e.y, x2: q.x, y2: q.y, for: 0.2, of: 0.2, colour: '#ffe85c' }); this.bop(q, 9 * this.s.power, toward(e, q), 60, { quiet: true }); } }
    if (e.hp <= 0) this.cheer(e);
    return true;
  }

  /** The gloom is out: the creature floats home, happy, and leaves coins. */
  cheer(e) {
    if (e.gone) return;
    e.gone = true; this.bopped++;
    this.float1(e); this.emit('sound', e.boss ? 'win' : 'cheer');
    this.spark(e.x, e.y, '#6b5a86', 8, 130);
    if (e.kind === 'gilded_mimic') this.caught = (this.caught || 0) + 1;
    if (e.splits) for (const s of [-1, 1]) { const m = this.spawn(e.splits, e.x + s * 16, e.y, false, true); m.born = 0.35; }
    if (e.master) return;
    const n = e.boss ? 24 : e.mini ? 14 : e.kind === 'gilded_mimic' ? 12 : e.called ? (this.rnd() < 0.3 ? 1 : 0) : Math.max(1, Math.round(e.pts * (e.sparkly ? 2 : 1)));
    for (let i = 0; i < n; i++) this.drop('coin', e.x, e.y);
    if (!e.called && this.rnd() < (this.p.hp < this.p.max * 0.5 ? 0.12 : 0.04)) this.drop('heart', e.x, e.y);
    if (e.boss || e.mini) { this.shake = 0.4; this.stop = 0.12; this.shots = this.shots.filter((s) => s.mine); this.zones = this.zones.filter((z) => z.mine); this.rings = this.rings.filter((r) => r.mine); this.beams = []; for (const o of this.foes) if (o.called) this.cheer(o); }
  }
  float1(e) { this.fx.push({ kind: 'bubble', who: e.kind, x: e.x, y: e.y, r: e.r, vy: -58, for: 2.2, of: 2.2, colour: e.colour }); }
  drop(kind, x, y) { const a = this.rnd() * TAU, v = 60 + this.rnd() * 110; this.loot.push({ kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, for: 25 }); }

  crack(c) {
    if (c.gone) return;
    c.gone = true; this.crates = this.crates.filter((q) => q !== c);
    this.emit('sound', 'wood'); this.spark(c.x, c.y, '#b9793b', 10); this.run++; this.runFor = 3; this.best = Math.max(this.best, this.run);
    if (c.gem && !this.gem) { this.drop('gem', c.x, c.y); return; }
    if (this.rnd() < 0.3) this.drop('heart', c.x, c.y); else for (let i = 0; i < 3; i++) this.drop('coin', c.x, c.y);
  }

  // -------------------------------------------------------------- creatures

  creature(e, dt) {
    e.wob += dt; e.flash = Math.max(0, e.flash - dt); e.bump = Math.max(0, e.bump - dt); e.slow = Math.max(0, e.slow - dt); e.squash = Math.max(0, (e.squash || 0) - dt);
    if (e.born > 0) { e.born -= dt; return; }
    if (e.burn > 0) { e.burn -= dt; e.hp -= dt * 5 * this.s.power; if (Math.random() < 0.2) this.spark(e.x, e.y - e.r * 0.5, '#ff9a3c', 1, 60); if (e.hp <= 0) return this.cheer(e); }
    e.x += e.kx * dt; e.y += e.ky * dt; const f = Math.max(0, 1 - dt * 7); e.kx *= f; e.ky *= f;
    if (e.dizzy > 0) { e.dizzy -= dt; this.keepIn(e); return; }
    let sticky = 1;
    for (const q of this.pools) if (q.mine && far(q, e) < q.r + e.r * 0.4) sticky = e.boss ? 0.6 : 0.22;
    const speed = e.speed * sticky * (e.slow > 0 ? 0.55 : 1) * (e.rally > this.time ? 1.5 : 1);
    if (e.boss) this.bossThink(e, dt, speed); else this.foeThink(e, dt, speed);
    if (!e.gone) this.keepIn(e);
    // Bumping into the pupil.
    if (!e.gone && e.dmg && !e.under && e.bump <= 0 && far(e, this.p) < e.r + this.p.r - 2 && !['wiggle'].includes(e.ai)) { e.bump = 0.9; if (this.hurt(e.dmg * (e.rushing ? 1.15 : 0.8), e) && !e.boss && !e.mini) { const a = toward(this.p, e); e.kx += Math.cos(a) * 170; e.ky += Math.sin(a) * 170; } }
  }

  go(e, dir, speed, dt) { e.x += Math.cos(dir) * speed * dt; e.y += Math.sin(dir) * speed * dt; if (speed > 5) e.moving = this.time; }
  /** Walks to the pupil, round obstacles. */
  seek(e, speed, dt, to = this.p) {
    let dir = toward(e, to);
    for (const b of this.blocks) { const d = far(e, b); if (d < b.r + e.r + 26 && Math.abs(turn(dir, toward(e, b))) < 1) { dir = toward(e, b) + (turn(toward(e, b), dir) >= 0 ? 1 : -1) * 1.5; break; } }
    this.go(e, dir, speed, dt);
  }
  /** Keeps about `want` away, drifting sideways. */
  keepOff(e, want, speed, dt) { const d = far(e, this.p), a = toward(e, this.p); if (d < want - 30) this.go(e, a + Math.PI + e.side * 0.5, speed, dt); else if (d > want + 40) this.seek(e, speed, dt); else this.go(e, a + (Math.PI / 2) * e.side, speed * 0.5, dt); if (e.x < BK.EDGE + 40 || e.x > BK.W - BK.EDGE - 40 || e.y < BK.EDGE + 40 || e.y > BK.H - BK.EDGE - 40) { if (this.rnd() < dt * 2) e.side *= -1; } }
  /** A foe's shot. */
  throw(e, dir, s, dmg = e.dmg) { if (this.shots.length > 150) return; this.shots.push({ x: e.x + Math.cos(dir) * e.r, y: e.y + Math.sin(dir) * e.r, vx: Math.cos(dir) * s.speed, vy: Math.sin(dir) * s.speed, r: s.r || 8, dmg, look: s.look, for: s.ttl || 3.2, of: s.ttl || 3.2, slow: s.slow || 0, pool: s.pool, home: s.home || 0, bounce: s.bounce || 0, colour: e.colour, name: e.name }); }
  /** A glowing warning on the floor; what happens when its time is up is the warning's own. */
  zone(x, y, r, secs, dmg, o = {}) { this.zones.push({ x: between(x, BK.EDGE, BK.W - BK.EDGE), y: between(y, BK.EDGE, BK.H - BK.EDGE), r, for: secs, of: secs, dmg, look: 'bump', ...o }); }

  foeThink(e, dt, speed) {
    const p = this.p, d = far(e, p), a = toward(e, p);
    e.at -= dt;
    if (e.front) e.face += between(turn(e.face, a), -2 * dt, 2 * dt); else e.face = a;
    // Winding up: every move shows itself first (`tell` counts down, then `act` happens).
    if (e.tell > 0) { e.tell -= dt; if (e.tell <= 0) { const act = e.act; e.act = null; act(); } return; }
    if (e.rushing > 0) { e.rushing -= dt; this.go(e, e.rushDir, e.rush || 420, dt); if (e.rushing <= 0) e.at = 1.6 + this.rnd() * 1.4; if (e.x <= BK.EDGE + e.r + 1 || e.x >= BK.W - BK.EDGE - e.r - 1 || e.y <= BK.EDGE + e.r + 1 || e.y >= BK.H - BK.EDGE - e.r - 1) { e.rushing = 0; e.at = 1.8; e.dizzy = 0.9; } return; }
    const tell = (secs, act) => { e.tell = e.tellOf = secs; e.act = act; };
    const pitch = (gap) => { if (e.at <= 0 && d < 430) { e.at = gap * (0.85 + this.rnd() * 0.3); tell(0.4, () => { this.throw(e, toward(e, p), { ...e.shot, ttl: e.shot.pool ? 1.1 : 3 }); this.emit('sound', 'toss'); }); } };
    switch (e.ai) {
      case 'chase': this.seek(e, speed, dt); break;
      case 'swarm': this.go(e, a + Math.sin(e.wob * 3 + e.side) * 0.9, speed, dt); break;
      case 'slam':
        if (d < e.reach * 0.8 + p.r && e.at <= 0) { e.at = 1.7; this.zone(e.x, e.y, e.reach + 12, 0.75, e.dmg, { name: e.name }); tell(0.78, () => {}); } else this.seek(e, speed, dt);
        break;
      case 'shoot': this.keepOff(e, 215, speed, dt); pitch(e.shot.gap); break;
      case 'bomb': this.seek(e, speed, dt); if (d < e.r + p.r + 34) { this.zone(e.x, e.y, 84, 0.7, e.dmg, { name: e.name }); tell(0.7, () => { e.called = true; this.spark(e.x, e.y, '#ffb03c', 18, 220); this.ringFx(e.x, e.y, 84, '#ffb03c'); this.emit('sound', 'boom'); for (const o of [...this.foes]) if (o !== e && far(o, e) < 84 + o.r) this.bop(o, 22, toward(e, o), 260, { quiet: true }); this.cheer(e); }); } break;
      case 'charge':
        if (e.at <= 0 && d < 330) tell(0.6, () => { e.rushing = 0.6; e.rushDir = toward(e, p); this.emit('sound', 'rush'); }); else this.seek(e, speed * (e.at > 0 ? 0.75 : 1), dt);
        break;
      case 'blink':
        if (e.at <= 0) { e.at = 3.2 + this.rnd(); e.under = true; this.fx.push({ kind: 'puff', x: e.x, y: e.y, r: 24, for: 0.4, of: 0.4, colour: e.colour }); tell(0.6, () => { const q = this.rnd() * TAU; e.x = p.x + Math.cos(q) * 105; e.y = p.y + Math.sin(q) * 105; this.keepIn(e); e.under = false; e.bump = 0.4; this.fx.push({ kind: 'puff', x: e.x, y: e.y, r: 24, for: 0.4, of: 0.4, colour: e.colour }); this.emit('sound', 'blink'); }); } else this.seek(e, speed, dt);
        break;
      case 'summon':
        this.keepOff(e, 270, speed, dt);
        if (e.at <= 0) { const mine = this.foes.filter((o) => o.master === e).length; e.at = 4.6; if (mine < 3) tell(0.6, () => { for (let i = 0; i < (e.calls === 'swarm' ? 2 : 1); i++) { const q = this.rnd() * TAU, m = this.spawn(e.calls, e.x + Math.cos(q) * 40, e.y + Math.sin(q) * 40, false, true); m.master = e; } this.emit('sound', 'bell'); }); else if (e.shot) this.throw(e, a, e.shot); }
        break;
      case 'heal':
        this.keepOff(e, 250, speed, dt);
        if (e.at <= 0) { e.at = 3.6; let n = 0; for (const o of this.foes) if (o !== e && o.hp < o.max && far(o, e) < 190 && n < 3) { n++; const m = Math.min(o.max - o.hp, o.boss ? 0 : 14); o.hp += m; this.fx.push({ kind: 'zap', x: e.x, y: e.y, x2: o.x, y2: o.y, for: 0.35, of: 0.35, colour: '#8dffb0' }); } if (n) this.emit('sound', 'sip'); }
        break;
      case 'dig':
        if (e.under) { e.digging -= dt; this.go(e, a, 190, dt); if (this.rnd() < 0.3) this.spark(e.x, e.y, '#8a6140', 1, 50); if (e.digging <= 0 || d < 20) { this.zone(e.x, e.y, 44, 0.55, e.dmg, { name: e.name }); tell(0.56, () => { e.under = false; e.at = 3.4; e.bump = 0.3; this.spark(e.x, e.y, '#8a6140', 12); this.emit('sound', 'thud'); }); } } else { this.seek(e, speed, dt); if (e.at <= 0 && d > 60) { e.under = true; e.digging = 1.5; this.spark(e.x, e.y, '#8a6140', 10); } }
        break;
      case 'snipe':
        this.keepOff(e, 300, speed, dt);
        if (e.at <= 0 && d < 480) { e.at = 3.2; const aim = { x: e.x, y: e.y, follow: e, dir: a, len: 700, w: 5, for: 0.95, of: 0.95, sight: true, colour: '#ff7a3c' }; this.beams.push(aim); tell(0.95, () => { this.throw(e, aim.dir, { look: 'pea', speed: 620, r: 7 }); this.emit('sound', 'shoot'); }); }
        break;
      case 'orbit':
        this.go(e, a + (Math.PI / 2) * e.side + (d > 210 ? -0.7 * e.side : d < 150 ? 0.7 * e.side : 0), speed, dt); if (this.rnd() < dt * 0.3) e.side *= -1;
        if (e.at <= 0) { e.at = e.shot.gap; for (const w of [0, 0.2]) this.later(w, () => !e.gone && e.hp > 0 && this.throw(e, toward(e, p), e.shot)); this.emit('sound', 'toss'); }
        break;
      case 'pounce':
        if (e.at <= 0 && d < 330) { e.at = 3.4; e.under = true; this.fx.push({ kind: 'puff', x: e.x, y: e.y, r: 22, for: 0.4, of: 0.4, colour: e.colour }); tell(0.55, () => { const q = this.rnd() * TAU; e.x = p.x + Math.cos(q) * 120; e.y = p.y + Math.sin(q) * 120; this.keepIn(e); e.under = false; e.bump = 0.5; const dir = toward(e, p); this.beams.push({ x: e.x, y: e.y, dir, len: 230, w: 26, for: 0.55, of: 0.55, sight: true, colour: '#ff6b81' }); e.tell = e.tellOf = 0.55; e.act = () => { e.rush = 520; e.rushing = 0.4; e.rushDir = dir; e.bump = 0; this.emit('sound', 'rush'); }; }); } else this.go(e, a + (d < 170 ? 1.7 : 0.9) * e.side, speed, dt);
        break;
      case 'gaze':
        this.keepOff(e, 260, speed, dt);
        if (e.at <= 0 && d < 380) { e.at = 4.2; const b = { x: e.x, y: e.y, follow: e, dir: a, len: 430, w: 22, for: 1.3, of: 1.3, lock: 0.5, colour: '#d6a5ff', then: { for: 0.3, dmg: e.dmg, name: e.name } }; this.beams.push(b); tell(1.6, () => {}); }
        break;
      case 'rage': { const cross = e.hp < e.max * 0.34 ? 2 : e.hp < e.max * 0.67 ? 1 : 0; if (cross > (e.cross || 0)) { e.cross = cross; this.ringFx(e.x, e.y, 60, '#ff5a3c'); this.emit('sound', 'roar'); tell(0.7, () => {}); } else this.seek(e, speed * (1 + cross * 0.42), dt); break; }
      case 'hunt':
        if (e.at <= 0 && d < 380) { e.at = 3; const x = between(p.x + p.vx * 0.5, BK.EDGE + 20, BK.W - BK.EDGE - 20), y = between(p.y + p.vy * 0.5, BK.EDGE + 20, BK.H - BK.EDGE - 20); this.zone(x, y, 40, 0.75, 0, { mark: true }); tell(0.7, () => { e.rush = 560; e.rushDir = Math.atan2(y - e.y, x - e.x); e.rushing = Math.min(0.6, Math.hypot(x - e.x, y - e.y) / 560 + 0.08); this.emit('sound', 'rush'); }); } else this.go(e, a + (Math.PI / 2) * e.side * (d > 260 ? 0.4 : d < 170 ? 1.35 : 1), speed, dt);
        break;
      case 'rally': this.seek(e, speed, dt); if (e.at <= 0) { e.at = 6; tell(0.6, () => { this.ringFx(e.x, e.y, 230, '#ffd44d'); this.emit('sound', 'horn'); for (const o of this.foes) if (o !== e && far(o, e) < 230) o.rally = this.time + 3; }); } break;
      case 'wiggle': if (e.at <= 0 && d < 420) { e.at = 3; this.zone(p.x + (this.rnd() - 0.5) * 40, p.y + (this.rnd() - 0.5) * 40, 60, 0.95, e.dmg, { name: e.name, look: 'wiggle' }); tell(0.95, () => {}); } break;
      case 'burst': this.keepOff(e, 255, speed, dt); if (e.at <= 0) { e.at = e.shot.gap; tell(0.55, () => { for (let i = 0; i < 3; i++) this.later(i * 0.17, () => !e.gone && this.throw(e, Math.atan2(p.y + p.vy * 0.3 - e.y, p.x + p.vx * 0.3 - e.x), e.shot)); this.emit('sound', 'toss'); }); } break;
      case 'trail': this.seek(e, speed, dt); if (e.at <= 0) { e.at = 0.9; this.pools.push({ x: e.x, y: e.y, r: 28, kind: 'slime', for: 3.6, of: 3.6 }); } break;
      case 'hook': if (e.at <= 0 && d < 300 && d > 80) { e.at = 4; const dir = a; this.beams.push({ x: e.x, y: e.y, dir, len: 310, w: 26, for: 0.75, of: 0.75, sight: true, colour: '#e0a45c' }); tell(0.75, () => { this.fx.push({ kind: 'rope', x: e.x, y: e.y, x2: e.x + Math.cos(dir) * 310, y2: e.y + Math.sin(dir) * 310, for: 0.25, of: 0.25, colour: '#e0c39a' }); this.emit('sound', 'hook'); if (far(e, p) < 330 && Math.abs(turn(dir, toward(e, p))) * far(e, p) < 30 && p.safe <= 0 && p.dashing <= 0) { p.x = e.x + Math.cos(dir) * (e.r + p.r + 12); p.y = e.y + Math.sin(dir) * (e.r + p.r + 12); p.slow = 0.8; } }); } else this.seek(e, speed, dt); break;
      case 'gulp':
        this.seek(e, speed, dt);
        for (const s of this.shots) if (s.mine && !s.whirl && far(s, e) < e.r + 42) { s.for = 0; e.full = (e.full || 0) + 1; e.squash = 0.2; }
        if (e.full >= 4) { e.full = 0; this.say('Gulper spits them back!'); for (let i = -2; i <= 2; i++) this.throw(e, a + i * 0.2, { look: 'ball', speed: 260, r: 8 }); this.emit('sound', 'toss'); }
        break;
      case 'flee': { let dir = a + Math.PI + Math.sin(e.wob * 2.4) * 0.8; const mx = BK.W / 2 - e.x, my = BK.H / 2 - e.y; if (e.x < 130 || e.x > BK.W - 130 || e.y < 120 || e.y > BK.H - 120) dir = Math.atan2(my, mx) + e.side * 0.7; this.go(e, dir, d < 260 ? speed : speed * 0.45, dt); if (this.rnd() < 0.12) this.spark(e.x, e.y, '#ffd83d', 1, 50); if (this.rnd() < dt * 0.5) e.side *= -1; break; }
      // The four middle-sized bosses.
      case 'warden': this.keepOff(e, 220, speed, dt); e.guard = Math.max(0, (e.guard || 0) - dt); if (e.at <= 0) { e.at = e.shot.gap; e.n = (e.n || 0) + 1; if (e.n % 4 === 0) { e.guard = 1.8; this.say('Shield up! Wait for it…', 1.2); this.emit('sound', 'ting'); this.later(1.85, () => { if (!e.gone) e.dizzy = 1.5; }); } else tell(0.5, () => { for (let i = -2; i <= 2; i++) this.throw(e, toward(e, p) + i * 0.24, e.shot); this.emit('sound', 'toss'); }); } break;
      case 'paragon':
        if (e.at <= 0) { e.at = 2.6; let n = e.hp < e.max / 2 ? 3 : 2; const go = () => { const dir = toward(e, p); this.beams.push({ x: e.x, y: e.y, dir, len: 330, w: 34, for: 0.5, of: 0.5, sight: true, colour: '#ffd84d' }); tell(0.5, () => { e.rush = 640; e.rushing = 0.42; e.rushDir = dir; e.bump = 0; this.emit('sound', 'rush'); if (--n > 0) this.later(0.5, () => { if (!e.gone && e.dizzy <= 0) { e.rushing = 0; go(); } }); else this.later(0.5, () => { if (!e.gone) e.dizzy = 1.3; }); }); }; go(); } else this.go(e, a + (d < 130 ? 1.9 : 0.8) * e.side, speed, dt);
        break;
      case 'gobble': {
        const snack = this.foes.find((o) => o !== e && !o.mini && o.r < 15 && far(o, e) < e.r + o.r + 8);
        if (snack) { snack.gone = true; e.hp = Math.min(e.max, e.hp + 16); e.squash = 0.3; this.say('Gulp! He eats friends to feel better!', 1.4); this.emit('sound', 'sip'); }
        if (e.at <= 0) { e.at = 3; if (d < 150) { this.zone(e.x, e.y, 130, 0.85, e.dmg, { name: e.name }); tell(0.9, () => { this.later(0.05, () => { if (!e.gone) e.dizzy = 0.9; }); }); } else tell(0.6, () => { for (let i = 0; i < 2; i++) { const q = this.rnd() * TAU; this.spawn('swarm', e.x + Math.cos(q) * 70, e.y + Math.sin(q) * 70, false, true); } e.rush = 380; e.rushDir = toward(e, p); e.rushing = 0.7; }); } else this.seek(e, speed, dt);
        break;
      }
      case 'sing':
        this.keepOff(e, 210, speed, dt);
        if (e.at <= 0) { e.at = e.shot.gap; e.n = (e.n || 0) + 1; if (e.n % 3 === 0) { e.under = true; this.emit('sound', 'blink'); tell(0.9, () => { const [x, y] = this.spot(170); e.x = x; e.y = y; e.under = false; this.rings.push({ x, y, r: 20, max: 520, v: 190, dmg: e.dmg, colour: '#cdb3ff', name: e.name }); this.emit('sound', 'horn'); this.later(0.4, () => { if (!e.gone) e.dizzy = 1.1; }); }); } else tell(0.5, () => { for (let i = 0; i < 9; i++) this.throw(e, a + (i / 9) * TAU, e.shot); this.emit('sound', 'bell'); }); }
        break;
    }
  }

  // -------------------------------------------------------------- bosses

  bossThink(b, dt, speed) {
    const p = this.p, d = far(b, p), a = toward(b, p);
    b.face = a; b.guard = Math.max(0, (b.guard || 0) - dt);
    // Changing its mood: new moves join in.
    const frac = b.hp / b.max;
    if ((b.phase === 1 && frac < (b.at || 0.5)) || (b.phase === 2 && b.last && frac < 0.33)) {
      b.phase++; b.moves.push(...(b.phase === 2 ? b.more : b.last)); b.next = b.moves.length - (b.phase === 2 ? b.more : b.last).length;
      b.act = null; b.tell = 0; b.rushing = 0; b.rest = 1.3; b.under = false; b.guard = 1; this.beams = this.beams.filter((q) => q.mine); this.shake = 0.3; this.ringFx(b.x, b.y, 170, b.colour, 0.7); this.emit('sound', 'roar'); this.drop('heart', b.x, b.y); if (b.phase === 3) this.drop('heart', b.x, b.y); this.say(b.phase === 3 ? 'Nearly there!' : `${b.name} has new tricks!`, 1.8);
      const pushAway = toward(b, p); p.vx += Math.cos(pushAway) * 420; p.vy += Math.sin(pushAway) * 420;
      return;
    }
    if (b.tell > 0) { b.tell -= dt; if (b.follow) b.follow(dt); if (b.tell <= 0) { const act = b.act; b.act = null; b.follow = null; act?.(); } return; }
    if (b.rushing > 0) { b.rushing -= dt; this.go(b, b.rushDir, b.rushSpeed, dt); if (b.pool && (b.poolAt = (b.poolAt || 0) - dt) <= 0) { b.poolAt = 0.13; this.pools.push({ x: b.x, y: b.y, r: 32, kind: b.pool, for: 4, of: 4 }); } if (b.rushing <= 0) b.done?.(); return; }
    if (b.busy > 0) { b.busy -= dt; if (b.busy <= 0) b.done?.(); return; }
    b.rest -= dt * (b.phase > 1 ? 1.15 : 1);
    if (d > 150) this.seek(b, speed * (b.phase > 1 ? 1.2 : 1), dt); else if (d < 90) this.go(b, a + Math.PI, speed * 0.4, dt);
    if (b.rest <= 0 && p.hp > 0) {
      const [name, o] = b.moves[b.next % b.moves.length]; b.next++;
      b.rest = Math.max(1, 1.9 - this.floor.n * 0.012); b.done = null; b.pool = null;
      MOVES[name](this, b, o, p);
    }
  }
  /** After a big move the boss is dizzy: bops count for more. */
  tire(b, secs = 1.5) { b.done = null; if (!b.gone) { b.dizzy = secs; this.emit('sound', 'dizzy'); } }

  // -------------------------------------------------------------- shots, rings, warnings, puddles

  fly(dt) {
    const p = this.p;
    for (const s of this.shots) {
      s.for -= dt;
      if (s.home) { const a = Math.atan2(s.vy, s.vx), v = Math.hypot(s.vx, s.vy), t = a + between(turn(a, toward(s, p)), -s.home * dt, s.home * dt); s.vx = Math.cos(t) * v; s.vy = Math.sin(t) * v; }
      if (s.back > 0) { s.back -= dt; if (s.back <= 0) { s.home2 = true; s.hit.clear(); s.for = 2; } }
      if (s.home2) { const a = toward(s, p); s.vx = Math.cos(a) * 520; s.vy = Math.sin(a) * 520; if (far(s, p) < 24) { s.for = 0; p.shootAt = Math.min(p.shootAt, 0.12); } }
      if (s.whirl) { s.vx *= 0.985; s.vy *= 0.985; for (const e of this.foes) { const d = far(e, s); if (d < 170 && d > 14 && !e.boss && e.speed > 0) { const a = toward(e, s); e.x += Math.cos(a) * 125 * dt; e.y += Math.sin(a) * 125 * dt; } if (d < 48 + e.r && (e.whirled || 0) < this.time) { e.whirled = this.time + 0.35; this.bop(e, s.dmg, 0, 0, { quiet: true }); } } }
      s.x += s.vx * dt; s.y += s.vy * dt;
      const wallX = s.x < BK.EDGE - 8 || s.x > BK.W - BK.EDGE + 8, wallY = s.y < BK.EDGE - 8 || s.y > BK.H - BK.EDGE + 8, b = !s.whirl && !s.home2 && this.blocks.find((q) => far(q, s) < q.r + s.r * 0.4);
      if (wallX || wallY || b) {
        if (s.bounce > 0) { s.bounce--; if (b) { const n = toward(b, s), dot = s.vx * Math.cos(n) + s.vy * Math.sin(n); s.vx -= 2 * dot * Math.cos(n); s.vy -= 2 * dot * Math.sin(n); s.x = b.x + Math.cos(n) * (b.r + s.r); s.y = b.y + Math.sin(n) * (b.r + s.r); } else { if (wallX) { s.vx *= -1; s.x = between(s.x, BK.EDGE - 6, BK.W - BK.EDGE + 6); } if (wallY) { s.vy *= -1; s.y = between(s.y, BK.EDGE - 6, BK.H - BK.EDGE + 6); } } s.hit?.clear(); if (s.mine) this.emit('sound', 'ting'); } else if (!s.home2) { if (s.back > 0) s.back = 0.001; else { s.for = Math.min(s.for, 0); if (s.boom) this.burst(s); } }
      }
      if (s.for <= 0 && s.pool && !s.spent) { s.spent = true; this.pools.push({ x: s.x, y: s.y, r: 42, kind: s.pool, for: 4, of: 4 }); this.emit('sound', 'splat'); }
      if (s.for <= 0 && s.boom && !s.spent) this.burst(s);
      if (s.mine) {
        if (s.whirl) continue;
        for (const e of [...this.foes, ...this.crates]) {
          if (s.for <= 0 || e.under || e.gone || s.hit.has(e) || far(e, s) > e.r + s.r) continue;
          s.hit.add(e);
          if (e.crate) { this.crack(e); continue; }
          if (s.boom) { this.burst(s); break; }
          if (this.bop(e, s.dmg, Math.atan2(s.vy, s.vx), 130, { burn: s.burn })) { if (this.mod.chill) e.slow = 1.6; this.emit('sound', 'bop'); }
          if (s.zap) { const q = this.foes.filter((f) => f !== e && !f.gone && far(f, e) < 130)[0]; if (q) { this.fx.push({ kind: 'zap', x: e.x, y: e.y, x2: q.x, y2: q.y, for: 0.2, of: 0.2, colour: '#ffe85c' }); this.bop(q, s.dmg * 0.5, 0, 40, { quiet: true }); } }
          if (s.pierce > 0) s.pierce--; else if (!s.back && !s.home2) s.for = 0;
        }
      } else if (far(s, p) < s.r * 0.8 + p.r * 0.8 && s.for > 0 && this.hurt(s.dmg, s)) { s.for = 0; if (s.slow) p.slow = Math.max(p.slow, s.slow); }
    }
    this.shots = this.shots.filter((s) => s.for > 0);
    for (const r of this.rings) {
      r.r += r.v * dt;
      if (r.mine) { for (const e of [...this.foes, ...this.crates]) if (!r.hit.has(e) && !e.under && far(e, r) < r.r + e.r) { r.hit.add(e); if (e.crate) this.crack(e); else if (this.bop(e, r.dmg, toward(r, e), 260) && this.mod.chill) e.slow = 1.6; } } else if (Math.abs(far(p, r) - r.r) < 11 + p.r * 0.5) this.hurt(r.dmg, r, 'Dash right through the rings!');
    }
    this.rings = this.rings.filter((r) => r.r < r.max);
    for (const b of this.beams) {
      b.for -= dt;
      if (b.follow) { b.x = b.follow.x; b.y = b.follow.y; if (b.follow.gone || b.follow.dizzy > 0) b.for = -1; }
      if (!b.live && !b.spin && b.follow && b.for > (b.lock ?? 0.3)) b.dir += between(turn(b.dir, toward(b, p)), -2.6 * dt, 2.6 * dt);
      if (b.live) { if (b.spin) b.dir += b.spin * dt; const off = turn(b.dir, toward(b, p)), d = far(b, p); if (d < b.len && Math.abs(off) < 1.5 && Math.abs(Math.sin(off)) * d < b.w / 2 + p.r * 0.6) this.hurt(b.dmg, b, 'Keep out of the glowing beam!'); }
      if (b.for <= 0 && b.for > -1 && b.then && !(b.follow && b.follow.gone)) { Object.assign(b, { live: true, for: b.then.for, of: b.then.for, dmg: b.then.dmg, name: b.then.name, spin: b.then.spin, then: null }); this.emit('sound', 'beam'); }
    }
    this.beams = this.beams.filter((b) => b.for > 0);
  }
  /** A fireball lands: everyone near gets some. */
  burst(s) { s.spent = true; s.for = 0; this.ringFx(s.x, s.y, s.boom, '#ffa03c'); this.spark(s.x, s.y, '#ffb03c', 14, 220); this.emit('sound', 'boom'); for (const e of [...this.foes]) if (far(e, s) < s.boom + e.r) this.bop(e, s.dmg, toward(s, e), 220); for (const c of [...this.crates]) if (far(c, s) < s.boom + c.r) this.crack(c); }

  floorThings(dt) {
    const p = this.p;
    for (const z of this.zones) {
      z.for -= dt;
      if (z.for > 0) continue;
      if (z.mark) continue;
      if (z.mine) { this.ringFx(z.x, z.y, z.r, '#ffb03c'); this.spark(z.x, z.y, '#ffb03c', 22, 260); this.shake = Math.max(this.shake, 0.2); this.emit('sound', 'boom'); for (const e of [...this.foes]) if (far(e, z) < z.r + e.r) this.bop(e, z.dmg, toward(z, e), 340, { daze: 0.5 }); for (const c of [...this.crates]) if (far(c, z) < z.r + c.r) this.crack(c); continue; }
      const inside = z.w ? Math.abs(p.x - z.x) < z.w / 2 + p.r * 0.3 && Math.abs(p.y - z.y) < z.h / 2 + p.r * 0.3 : far(p, z) < z.r + p.r * 0.35;
      if (inside) this.hurt(z.dmg, z);
      this.fx.push({ kind: 'land', x: z.x, y: z.y, r: z.r, w: z.w, h: z.h, for: 0.28, of: 0.28, colour: z.colour || '#ff8a4c', look: z.look });
      if (z.pool) this.pools.push({ x: z.x, y: z.y, r: z.r * 0.8, kind: z.pool, for: 4, of: 4 });
      if (!z.hush) { this.emit('sound', z.look === 'bolt' ? 'zap' : 'thud'); this.shake = Math.max(this.shake, 0.08); }
    }
    this.zones = this.zones.filter((z) => z.for > 0);
    for (const q of this.pools) q.for -= dt;
    this.pools = this.pools.filter((q) => q.for > 0);
    for (const h of this.helpers) {
      h.for -= dt; h.at -= dt;
      const e = this.foes.filter((q) => !q.under && q.born <= 0.3 && far(q, h) < 340).sort((x, y) => far(x, h) - far(y, h))[0];
      if (e) h.dir = toward(h, e);
      if (e && h.at <= 0) { h.at = 0.5; const s = this.mine(h.dir, { look: 'ball', speed: 480, r: 8, dmg: 7 }); s.x = h.x; s.y = h.y; this.shots.push(s); this.emit('sound', 'shoot'); }
    }
    this.helpers = this.helpers.filter((h) => h.for > 0);
    // The floor's own tricks: steam vents that glow first, and gusts of wind.
    const g = this.depth.ground;
    if ((g === 'vents' || g === 'wind') && !this.finished && (this.groundAt -= dt) <= 0) {
      if (g === 'vents') { this.groundAt = 5; for (let i = 0; i < 2; i++) this.zone(p.x + (this.rnd() - 0.5) * 300, p.y + (this.rnd() - 0.5) * 240, 46, 1.4, 8, { look: 'vent', hush: true }); } else { this.groundAt = 7.5; this.gustDir = Math.round(this.rnd() * 3) * (Math.PI / 2); this.gust = 1.7; this.emit('sound', 'wind'); this.say('Whoosh! Hold on!', 1.1); }
    }
  }

  pick(dt) {
    const p = this.p;
    for (const l of this.loot) {
      l.for -= dt; l.x += l.vx * dt; l.y += l.vy * dt; l.vx *= 0.92; l.vy *= 0.92; l.age = (l.age || 0) + dt;
      l.x = between(l.x, BK.EDGE + 6, BK.W - BK.EDGE - 6); l.y = between(l.y, BK.EDGE + 6, BK.H - BK.EDGE - 6);
      const d = far(l, p);
      if (p.hp <= 0 || l.age < 0.25) continue;
      if (l.kind === 'heart' && p.hp >= p.max && !l.pull) continue;
      if (d < 105 || l.pull) { const a = toward(l, p), v = l.pull ? 620 : 330; l.x += Math.cos(a) * v * dt; l.y += Math.sin(a) * v * dt; }
      if (d < p.r + 16) {
        l.for = 0;
        if (l.kind === 'coin') { this.coins++; this.emit('sound', 'coin'); } else if (l.kind === 'heart') this.heal(14);
        else { this.gem = true; this.emit('sound', 'gem'); this.say('You found the hidden gem!', 1.8); this.ringFx(p.x, p.y, 90, '#7fe8ff'); }
      }
    }
    this.loot = this.loot.filter((l) => l.for > 0);
  }

  /** Nobody stands on anybody, or in a block, or outside the room. */
  push() {
    const all = this.foes;
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j];
      if (a.under || b.under) continue;
      const d = far(a, b) || 1, over = (a.r + b.r) * 0.9 - d;
      if (over <= 0) continue;
      const nx = (b.x - a.x) / d, ny = (b.y - a.y) / d, wa = a.speed && !a.boss ? (b.speed && !b.boss ? 0.5 : 1) : 0, wb = b.speed && !b.boss ? (a.speed && !a.boss ? 0.5 : 1) : 0;
      a.x -= nx * over * wa * 0.5; a.y -= ny * over * wa * 0.5; b.x += nx * over * wb * 0.5; b.y += ny * over * wb * 0.5;
    }
  }
  keepIn(o) {
    if (!(o.under && o.boss)) for (const b of [...this.blocks, ...(o === this.p ? this.crates : [])]) { const d = Math.hypot(o.x - b.x, o.y - b.y) || 1, over = b.r + o.r * 0.8 - d; if (over > 0) { if (o.boss && over > 6) this.crumble(b); else { o.x += ((o.x - b.x) / d) * over; o.y += ((o.y - b.y) / d) * over; } } }
    o.x = between(o.x, BK.EDGE + o.r, BK.W - BK.EDGE - o.r); o.y = between(o.y, BK.EDGE + o.r, BK.H - BK.EDGE - o.r);
  }
  /** A boss walks straight through an obstacle. */
  crumble(b) { this.blocks = this.blocks.filter((q) => q !== b); this.spark(b.x, b.y, '#b7a58c', 16, 200); this.emit('sound', 'wood'); }
}

/**
 * What bosses can do. Each shows itself first: `tell` seconds of warning (a glow, a line or a ring on the floor), then the
 * move. g: the floor, b: the boss, o: this boss's own numbers, p: the pupil's blob.
 */
const MOVES = (() => {
  const tell = (b, secs, act, follow) => { b.tell = b.tellOf = secs; b.act = act; b.follow = follow; };
  const rush = (g, b, p, n, speed, reach, pool, after) => {
    const dir = toward(b, p);
    g.beams.push({ x: b.x, y: b.y, dir, len: reach, w: b.r * 1.5, for: 0.75, of: 0.75, sight: true, colour: '#ffb25c' });
    tell(b, 0.75, () => { b.rushDir = dir; b.rushSpeed = speed; b.rushing = reach / speed; b.pool = pool; b.bump = 0; g.emit('sound', 'rush'); b.done = () => (n > 1 ? rush(g, b, p, n - 1, speed, reach, pool, after) : after()); });
  };
  return {
    fan(g, b, o, p) { tell(b, 0.55, () => { const a = toward(b, p); for (let i = 0; i < o.n; i++) g.throw(b, a + (o.n > 1 ? (i / (o.n - 1) - 0.5) * o.wide : 0), { look: b.look, speed: o.big ? 215 : 245, r: o.big ? 15 : 10, slow: o.slow }); g.emit('sound', 'toss'); if (b.phase > 1) g.later(0.45, () => { if (b.gone) return; const c = toward(b, p); for (let i = 0; i < o.n - 1; i++) g.throw(b, c + ((i + 0.5) / (o.n - 1) - 0.5) * o.wide, { look: b.look, speed: 215, r: 10 }); }); }); },
    ring(g, b, o) { tell(b, 0.7, () => { const s = g.rnd() * TAU; for (let i = 0; i < o.n; i++) g.throw(b, s + (i / o.n) * TAU, { look: b.look, speed: 175, r: 10 }); g.emit('sound', 'toss'); }); },
    spiral(g, b, o) { tell(b, 0.7, () => { const s = g.rnd() * TAU, way = g.rnd() < 0.5 ? 1 : -1; b.busy = 2.6; for (let i = 0; i < 20; i++) g.later(i * 0.12, () => { if (!b.gone && b.busy > 0) for (let k = 0; k < o.arms; k++) g.throw(b, s + way * i * 0.27 + (k / o.arms) * TAU, { look: b.look, speed: 170, r: 9 }); }); b.done = () => g.tire(b, 1.2); }); },
    charge(g, b, o, p) { rush(g, b, p, o.n, 560, 430, o.pool, () => g.tire(b, 1.5)); },
    dashes(g, b, o, p) { rush(g, b, p, o.n, 760, 330, null, () => g.tire(b, 1.6)); },
    cone(g, b, o, p) { const dir = toward(b, p); for (let i = 1; i <= 3; i++) g.zone(b.x + Math.cos(dir) * i * o.reach * 0.33, b.y + Math.sin(dir) * i * o.reach * 0.33, 34 + i * 12, 0.8, b.dmg, { hush: i > 1 }); tell(b, 0.85, () => { g.shake = 0.15; b.rest = 1.2; }); },
    breath(g, b, o, p) { let dir = toward(b, p); g.beams.push({ x: b.x, y: b.y, dir, len: 300, w: 120, for: 0.8, of: 0.8, sight: true, colour: '#ffb25c' }); tell(b, 0.8, () => { b.busy = 1.5; for (let i = 0; i < 14; i++) g.later(i * 0.1, () => { if (b.gone || b.busy <= 0) return; dir += between(turn(dir, toward(b, p)), -0.05, 0.05); g.throw(b, dir + Math.sin(i * 1.7) * o.wide * 0.5, { look: 'fire', speed: 270, r: 11, ttl: 1.4 }); }); g.emit('sound', 'roar'); b.done = () => g.tire(b, 1.3); }); },
    rain(g, b, o, p) { tell(b, 0.4, () => { for (let i = 0; i < o.n; i++) g.later(i * 0.17, () => { if (b.gone) return; const near = i % 2 === 0; g.zone(near ? p.x + p.vx * 0.3 : BK.EDGE + 40 + g.rnd() * (BK.W - 180), near ? p.y + p.vy * 0.3 : BK.EDGE + 40 + g.rnd() * (BK.H - 180), 50, 1, b.dmg, { look: 'rain', name: b.name }); }); b.busy = 0.8; }); },
    bolts(g, b, o, p) { tell(b, 0.4, () => { for (let i = 0; i < o.n; i++) g.later(i * 0.27, () => { if (!b.gone) g.zone(p.x + p.vx * 0.35, p.y + p.vy * 0.35, 40, 0.75, b.dmg, { look: 'bolt', colour: '#ffe34d' }); }); b.busy = o.n * 0.27; }); },
    lines(g, b, o, p) { const tall = g.rnd() < 0.5, all = tall ? BK.W : BK.H, wide = 58, from = (tall ? p.x : p.y) % (all / o.n); tell(b, 0.4, () => { for (let i = 0; i < o.n; i++) { const c = from + (i * all) / o.n; g.zones.push(tall ? { x: c, y: BK.H / 2, w: wide, h: BK.H, r: 0, for: 1.1, of: 1.1, dmg: b.dmg, look: 'bump', hush: i > 0 } : { x: BK.W / 2, y: c, w: BK.W, h: wide, r: 0, for: 1.1, of: 1.1, dmg: b.dmg, look: 'bump', hush: i > 0 }); } b.busy = 0.8; }); },
    cross(g, b, o, p) { tell(b, 0.4, () => { for (const [k, x, y] of [[0, p.x, p.y], [0.9, null, null]]) g.later(k, () => { if (b.gone) return; const cx = x ?? p.x, cy = y ?? p.y; g.zones.push({ x: cx, y: BK.H / 2, w: 66, h: BK.H, r: 0, for: 1.05, of: 1.05, dmg: b.dmg, look: 'bump' }, { x: BK.W / 2, y: cy, w: BK.W, h: 66, r: 0, for: 1.05, of: 1.05, dmg: b.dmg, look: 'bump', hush: true }); }); b.busy = 1.4; }); },
    /** Half the squares of the floor glow, then zap; the other half is safe. */
    checker(g, b, o) { const go = (odd, last) => { const w = (BK.W - 2 * BK.EDGE) / 6, h = (BK.H - 2 * BK.EDGE) / 4; let n = 0; for (let x = 0; x < 6; x++) for (let y = 0; y < 4; y++) if ((x + y) % 2 === odd) g.zones.push({ x: BK.EDGE + (x + 0.5) * w, y: BK.EDGE + (y + 0.5) * h, w: w - 8, h: h - 8, r: 0, for: 1.35, of: 1.35, dmg: b.dmg, look: 'tile', colour: b.colour, hush: n++ > 0 }); if (!last) g.later(1.45, () => !b.gone && go(1 - odd, true)); }; g.say('Find a dark square!', 1.2); tell(b, 0.3, () => { go(g.rnd() < 0.5 ? 0 : 1, !o.twice); b.busy = o.twice ? 2.9 : 1.4; b.done = () => g.tire(b, 1.1); }); },
    stomp(g, b, o) { tell(b, 0.7, () => { for (let i = 0; i < o.n; i++) g.later(i * 0.62, () => { if (b.gone) return; g.rings.push({ x: b.x, y: b.y, r: b.r, max: 620, v: 235, dmg: b.dmg, colour: b.colour, name: b.name }); g.shake = 0.16; g.emit('sound', 'thud'); }); b.busy = o.n * 0.62; b.done = () => g.tire(b, 1.1); }); },
    laser(g, b) { const way = g.rnd() < 0.5 ? 1 : -1, dir = toward(b, g.p) - way * 0.95; g.beams.push({ x: b.x, y: b.y, follow: b, spin: 0.0001, dir, len: 900, w: 24, for: 1, of: 1, sight: true, colour: b.colour, then: { for: 1.7, dmg: b.dmg, spin: way * 1.02, name: b.name } }); tell(b, 1, () => { b.busy = 1.8; b.done = () => g.tire(b, 1.4); }); },
    homing(g, b, o) { tell(b, 0.6, () => { for (let i = 0; i < o.n; i++) g.throw(b, g.rnd() * TAU, { look: o.look || b.look, speed: 128, r: 13, home: 1.5, ttl: 5.5 }); g.emit('sound', 'magic'); }); },
    summon(g, b, o) { if (g.foes.filter((e) => e.called).length > 5) return void (b.rest = 0.5); tell(b, 0.7, () => { for (let i = 0; i < o.n; i++) { const [x, y] = g.spot(150); g.spawn(o.who, x, y, false, true); } g.emit('sound', 'horn'); }); },
    clones(g, b, o) { if (g.foes.filter((e) => e.called).length > 3) return void (b.rest = 0.5); tell(b, 0.6, () => { for (let i = 0; i < o.n; i++) { const a = g.rnd() * TAU, e = g.spawn(o.who, b.x + Math.cos(a) * 80, b.y + Math.sin(a) * 80, false, true); e.looks = b.kind; e.fades = 9; g.keepIn(e); g.later(9, () => !e.gone && g.cheer(e)); } g.emit('sound', 'blink'); }); },
    blink(g, b, o, p) { b.under = true; g.emit('sound', 'blink'); g.fx.push({ kind: 'puff', x: b.x, y: b.y, r: b.r * 1.5, for: 0.5, of: 0.5, colour: b.colour }); tell(b, 0.7, () => { const a = g.rnd() * TAU; b.x = p.x + Math.cos(a) * 170; b.y = p.y + Math.sin(a) * 170; b.under = false; b.bump = 0.6; g.keepIn(b); g.fx.push({ kind: 'puff', x: b.x, y: b.y, r: b.r * 1.5, for: 0.5, of: 0.5, colour: b.colour }); b.rest = 0.45; }); },
    guard(g, b) { b.guard = 1.9; b.busy = 1.9; g.say('Shield up! Wait for it…', 1.2); g.emit('sound', 'ting'); b.done = () => g.tire(b, 1.6); },
    pull(g, b, o, p) { g.say('Run away!', 1); tell(b, 1.7, () => { g.zone(b.x, b.y, 150, 0.55, b.dmg); b.busy = 0.6; b.done = () => g.tire(b, 1.2); }, (dt) => { const d = far(b, p); if (d > 40) { const a = toward(p, b); p.x += Math.cos(a) * 112 * dt; p.y += Math.sin(a) * 112 * dt; } if (Math.random() < 0.4) { const a = Math.random() * TAU; g.fx.push({ kind: 'spark', x: b.x + Math.cos(a) * 210, y: b.y + Math.sin(a) * 210, vx: -Math.cos(a) * 380, vy: -Math.sin(a) * 380, for: 0.45, of: 0.45, r: 4, colour: b.colour }); } }); },
    gust(g, b, o, p) { tell(b, 0.5, () => { g.gustDir = toward(b, p); g.gust = 1.8; b.busy = 1.4; g.emit('sound', 'wind'); for (let i = 0; i < 6; i++) g.later(i * 0.2, () => !b.gone && g.throw(b, g.gustDir + (g.rnd() - 0.5) * 1.2, { look: 'feather', speed: 260, r: 9 })); }); },
    pools(g, b, o, p) { tell(b, 0.4, () => { for (let i = 0; i < o.n; i++) g.zone(p.x + (g.rnd() - 0.5) * 300 * (i ? 1 : 0.2), p.y + (g.rnd() - 0.5) * 240 * (i ? 1 : 0.2), 52, 0.95, b.dmg * 0.8, { pool: o.kind, hush: i > 0 }); b.busy = 0.6; }); },
    wigglers(g, b, o, p) { tell(b, 0.4, () => { for (let i = 0; i < o.n; i++) g.later(i * 0.3, () => !b.gone && g.zone(p.x + p.vx * 0.3, p.y + p.vy * 0.3, 56, 0.9, b.dmg, { look: 'wiggle', name: b.name })); b.busy = o.n * 0.3; }); },
    jump(g, b, o, p) { const hop = (n) => { const x = p.x + p.vx * 0.25, y = p.y + p.vy * 0.25; g.zone(x, y, 88, 0.85, b.dmg, { name: b.name }); b.jump = 0.85; const fx = b.x, fy = b.y; let t = 0; tell(b, 0.86, () => { b.jump = 0; g.shake = 0.22; g.rings.push({ x: b.x, y: b.y, r: 40, max: 260, v: 220, dmg: b.dmg * 0.8, colour: b.colour, name: b.name }); if (n > 1) { b.busy = 0.25; b.done = () => hop(n - 1); } else g.tire(b, 1.4); }, (dt) => { t = Math.min(1, t + dt / 0.86); b.x = fx + (x - fx) * t; b.y = fy + (y - fy) * t; b.lift = Math.sin(t * Math.PI) * 120; b.bump = 0.2; }); }; hop(o.n); },
    tongue(g, b, o, p) { const dir = toward(b, p); g.beams.push({ x: b.x, y: b.y, dir, len: 460, w: 34, for: 0.8, of: 0.8, sight: true, colour: '#ff8fa8' }); tell(b, 0.8, () => { g.fx.push({ kind: 'tongue', x: b.x, y: b.y, x2: b.x + Math.cos(dir) * 460, y2: b.y + Math.sin(dir) * 460, for: 0.4, of: 0.4, colour: '#ff7f9c' }); g.emit('sound', 'splat'); const d = far(b, p); if (d < 470 && Math.abs(turn(dir, toward(b, p))) * d < 30 && g.hurt(b.dmg, b, 'Slurp! Step out of the way of the tongue.')) { p.x = b.x + Math.cos(dir) * (b.r + 50); p.y = b.y + Math.sin(dir) * (b.r + 50); } b.busy = 0.5; b.done = () => g.tire(b, 1.2); }); },
    gears(g, b, o, p) { tell(b, 0.6, () => { const a = toward(b, p); for (let i = 0; i < o.n; i++) g.throw(b, a + (i - (o.n - 1) / 2) * 0.5, { look: 'biggear', speed: 200, r: 20, bounce: 3, ttl: 6 }); g.emit('sound', 'toss'); }); },
  };
})();


/** How much gentler bumps are after being knocked out this many times on a floor. */
const easing = (times) => Math.min(0.5, times * 0.13);

/** Deep Dive: floor number `d` (1 up) for a pupil who has finished `level` floors: worlds they know, tougher every time. */
function divePlan(d, level, random = Math.random) {
  const known = between(Math.ceil(level / 2), 1, 16), boss = d % 5 === 0, depth = Math.floor(random() * known), as = Math.min(40, 3 + d * 2);
  const base = { n: as, depth, dive: d, seed: 1 + Math.floor(random() * 1e6), tough: 1 + d * 0.03 + Math.max(0, d - 8) * 0.12, hard: 1 + d * 0.02 + Math.max(0, d - 6) * 0.08, name: `Dive ${d}` };
  if (boss) { const b = (d / 5 - 1) % known; return { ...base, depth: b, boss: b, goal: 'boss', bossHp: ((0.8 + d * 0.13) * 900) / BK.bosses[b].hp, waves: [1 + d * 0.15] }; }
  const goal = ['clear', 'clear', 'hold', 'lamps', 'chase'][Math.floor(random() * 5)], size = Math.min(17, 4 + d * 0.7);
  return { ...base, goal, secs: 25, lamps: 3, chests: 1, waves: goal === 'clear' ? [size, size * 1.15] : [size, size] };
}
