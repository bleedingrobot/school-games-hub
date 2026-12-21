'use strict';
/**
 * Fists of Fluff: one level as it is played, 60 steps a second, with no drawing in it (the playthrough bot in
 * scripts/fluff-playthrough.mjs runs this same file). Grown from the original's Belt (Lumi Pakkanen, MIT). Added for the hub:
 * heroes and workshop upgrades, the Fluff Spin, Super Fluff, falling blocks, the train, rolling balls, wind, moving floors,
 * snowball throwers, tin toys, boss moves, helpers for bosses, the toy box at the end of every level, stars.
 *
 * emit(name, data): 'sound' id · 'call' words · 'knocked' · 'gate' (a stretch is finished) · 'box' (the lock is off: the level is won)
 */
(function (root) {
  const F = typeof FO !== 'undefined' ? FO : require('./levels.js');
  const sign = (n) => Math.sign(n) || 1;
  const WORDS = ['BOP!', 'BOING!', 'FLOOF!', 'POMF!', 'BIFF!', 'WHUMP!'];

  class Belt {
    /** o: { hero, up: {upgrade: level}, wave, gold (golden button already found), random } */
    constructor(level, emit, o = {}) {
      this.level = level;
      this.emit = emit;
      this.rnd = o.random || Math.random;
      this.hero = F.heroes[o.hero] ? o.hero : 'bear';
      const h = F.heroes[this.hero], up = o.up || {};
      this.up = up;
      this.wave = o.wave || 0;
      this.stats = { bop: h.bop * (1 + 0.1 * (up.paws || 0)), speed: h.speed * (1 + 0.05 * (up.boots || 0)), spin: h.spin * (1 + 0.2 * (up.spin || 0)), lucky: 1 + 0.15 * (up.lucky || 0) };
      const max = h.stuffing + 12 * (up.stuffing || 0);
      this.p = {
        x: [330, 830, 1520][this.wave], y: 585, face: 1, hp: max, max, thread: level.spools + (up.thread || 0), cd: 0, inv: 1, pose: 'idle', poseTime: 0,
        chain: 0, chainTime: 0, walk: false, club: 0, spin: 0, meter: 0, superTime: 0, dash: 0,
      };
      this.buttons = 0;
      this.gold = !!o.gold;
      this.friend = { x: this.p.x - 85, y: 575, hp: 100, max: 100, inv: 0 };
      this.enemies = []; this.drops = []; this.fx = []; this.hoops = []; this.shots = []; this.blocks = []; this.balls = [];
      this.time = 0; this.shake = 0; this.hitstop = 0; this.camera = this.p.x; this.hits = 0; this.best = 0; this.comboTime = 0;
      this.holding = null; this.finished = false; this.buffered = null; this.notice = ''; this.noticeTime = 0; this.popped = 0;
      this.train = null; this.nextTrain = 7; this.nextBlock = 4; this.nextBall = 3; this.wind = 0;
      const goldAt = F.goldAt(level);
      this.props = F.things(level).map((t, i) => ({ ...t, hp: 24, max: 24, gold: i === goldAt }));
      if (level.goal === 'free') for (const [x, y] of [[640, 560], [1330, 600]]) this.props.push({ type: 'cage', x, y, hp: 40, max: 40 });
      if (level.goal === 'machine') this.props.push({ type: 'machine', x: 1930, y: 560, hp: 190, max: 190 });
      this.box = { type: 'box', x: 2090, y: 588, hp: 45, max: 45 };
      this.props.push(this.box);
      // Coming back part way along: what was behind you is already done.
      if (this.wave > 0) this.props = this.props.filter((t) => t.x > this.p.x - 60 || t.type === 'box');
      this.spawnWave();
      this.updateGoal();
    }

    has(thing) { return this.level.also.includes(thing); }
    limit() { return this.active ? F.GATES[this.wave] : F.WORLD - 20; }
    edge() { return Math.max(28, this.camera - 900); }
    message(s, t = 2) { this.notice = s; this.noticeTime = t; }
    sound(s) { this.emit('sound', s); }
    left(type) { return this.props.filter((t) => t.type === type && t.hp > 0).length; }

    // ---------------------------------------------------------------- who turns up

    spawn(type, x, y) {
      const f = F.foes[type], tough = f.boss ? 1.15 : F.tough(this.level.n);
      const e = {
        ...f, type, x: F.clamp(x, 30, F.WORLD - 30), y: F.clamp(y, F.TOP + 5, F.LOW), hp: Math.round(f.hp * tough), power: f.power * F.strong(this.level.n),
        face: -1, cd: 0.9 + this.rnd() * 0.8, windUp: 0, stun: 0.25, slide: 0, flight: 0, step: this.rnd() * 5, happy: 0, move: 0, called: 0, swing: 0, leap: 0, charge: 0,
      };
      e.max = e.hp;
      this.enemies.push(e);
      return e;
    }
    spawnWave() {
      this.active = true;
      this.level.groups[this.wave].forEach((t, i) => this.spawn(t, Math.min(this.p.x + 400 + i * 110, F.GATES[this.wave] - 20), 548 + ((i * 47) % 95)));
      this.more = F.helpers(this.level, this.wave);
      const boss = this.enemies.find((e) => e.boss);
      if (boss) {
        this.message(`${boss.name}!`, 2.6);
        this.emit('call', 'Boss time!');
      }
    }
    foesLeft() { return this.enemies.some((e) => e.hp > 0); }
    /** The next lot come in from both ends once there are only one or two left (bosses call their own helpers). */
    reinforce() {
      if (!this.more.length || this.enemies.filter((e) => e.hp > 0).length > (this.level.n > 12 ? 1 : 0)) return;
      const lo = Math.max(this.gateLeft() + 40, this.p.x - 520), hi = Math.min(this.limit() - 10, this.p.x + 560);
      this.more.shift().forEach((t, i) => { const e = this.spawn(t, i % 2 ? lo : hi, 535 + ((i * 53 + this.more.length * 31) % 115)); e.cd += 0.4; });
      this.message('More grumpy toys!', 1.4); this.sound('whistle');
    }
    /** What still has to be done before the toy box will open, in words (or null). */
    blockedBy() {
      if (this.left('cage')) return `Free the puppies first: ${this.left('cage')} to go`;
      if (this.left('machine')) return 'Bop the Fluff Machine to bits first';
      return null;
    }
    updateGoal() {
      const pal = this.level.pal[1];
      if (this.active) this.goal = this.level.goal === 'friend' ? `Cheer up the grumpy toys and keep ${pal} safe` : 'Cheer up the grumpy toys';
      else if (this.wave < 2) this.goal = 'Keep going →';
      else this.goal = this.blockedBy() || `Bop the lock off the toy box to rescue ${this.level.goal === 'friend' ? 'one more toy' : pal} →`;
    }

    // ---------------------------------------------------------------- bits and bobs

    burst(x, y, n = 10, kind = 'fluff', dir = 0) {
      for (let i = 0; i < n && this.fx.length < 160; i++)
        this.fx.push({ x, y, vx: dir * 75 + (this.rnd() - 0.5) * 220, vy: -50 - this.rnd() * 150, life: 0.45 + this.rnd() * 0.65, kind, r: 3 + this.rnd() * 5, hue: Math.floor(this.rnd() * 5) });
    }
    word(x, y, text, big = false) { this.fx.push({ x, y, vx: 0, vy: -70, life: 0.6, kind: 'word', text, big, r: 0, tilt: (this.rnd() - 0.5) * 0.4 }); }
    drop(x, y, type) { this.drops.push({ x: F.clamp(x, 40, F.WORLD - 40), y: F.clamp(y, F.TOP + 5, F.LOW), type, age: 0 }); }
    pose(name, t) { this.p.pose = name; this.p.poseTime = t; }
    queueAction(action) { this.buffered = { action, until: this.time + 0.18 }; }
    fill(n) {
      const p = this.p, was = p.meter;
      p.meter = Math.min(100, p.meter + n * this.stats.spin);
      if (was < 100 && p.meter >= 100) { this.sound('full'); this.message('Fluff Spin is ready!', 1.4); }
    }

    // ---------------------------------------------------------------- maths rewards (app.js calls these after a right answer)

    superFluff(seconds) { this.p.superTime = seconds; this.p.meter = 100; this.burst(this.p.x, this.p.y - 90, 26, 'star'); this.word(this.p.x, this.p.y - 210, 'SUPER FLUFF!', true); this.sound('super'); }
    patchUp() { const p = this.p; p.hp = Math.min(p.max, p.hp + p.max / 2); this.burst(p.x, p.y - 90, 16, 'heart'); this.sound('repair'); }
    standUp() {
      const p = this.p;
      p.hp = p.max; p.inv = 2.5; p.cd = 0; p.pose = 'idle'; this.friend.hp = this.friend.max; this.friend.inv = 2; this.finished = false;
      for (const e of this.enemies) if (e.hp > 0 && !e.boss) { e.stun = 1; e.slide = sign(e.x - p.x) * 420; }
      this.burst(p.x, p.y - 90, 30, 'star'); this.sound('super');
    }

    // ---------------------------------------------------------------- Bear's moves

    attack(a) {
      const p = this.p;
      if (p.cd > 0 || this.finished) return;
      if (a === 'repair') {
        if (!p.thread || p.hp >= p.max) { this.message(!p.thread ? 'No thread left' : 'Your seams are fine', 1); p.cd = 0.35; return; }
        p.thread--; p.hp = Math.min(p.max, p.hp + 40); p.cd = 0.6; p.inv = 0.9; this.pose('repair', 0.58); this.sound('repair'); this.burst(p.x, p.y - 90, 6, 'heart');
        return;
      }
      if (a === 'dodge') { p.inv = Math.max(p.inv, 0.48); p.dash = 0.26; p.cd = 0.5; this.pose('walk', 0.3); this.sound('swish'); return; }
      if (a === 'spin') {
        if (p.meter < 100) { this.message('Bop more toys to fill the Fluff Spin', 1); p.cd = 0.2; return; }
        if (this.holding) this.toss();
        p.meter = 0; p.spin = 0.7; p.spun = new Set(); p.inv = Math.max(p.inv, 0.9); p.cd = 0.7; this.sound('spin'); this.word(p.x, p.y - 200, 'WHEEE!', true);
        return;
      }
      if (this.holding) return this.toss();
      const near = this.enemies.filter((e) => e.hp > 0 && !e.leap && Math.abs(e.y - p.y) < 54).sort((m, n) => Math.abs(m.x - p.x) - Math.abs(n.x - p.x));
      if (near[0] && Math.abs(near[0].x - p.x) < 70) p.face = sign(near[0].x - p.x);
      const forward = (e, range) => Math.abs(e.y - p.y) < 56 && (e.x - p.x) * p.face >= -20 && (e.x - p.x) * p.face < range;
      if (a === 'grab') {
        const tool = this.drops.find((d) => d.type === 'club' && Math.abs(d.x - p.x) < 95 && Math.abs(d.y - p.y) < 54);
        if (tool) { p.club = 5; this.drops.splice(this.drops.indexOf(tool), 1); this.message('Pillow! 5 big swings', 1.4); this.sound('pickup'); p.cd = 0.25; return; }
        this.pose('grab', 0.28); p.cd = 0.3;
        const e = near.find((n) => forward(n, 108));
        if (!e) return this.sound('swish');
        if (e.boss) return this.message('Much too big to pick up!', 1.2);
        if (e.heavy && e.hp > e.max * 0.6 && e.stun < 0.16) return this.message('Too heavy! Bop it a bit first', 1.2);
        this.holding = e; e.windUp = 0; this.grabTime = 1.7; this.sound('grab');
        return;
      }
      const kick = a === 'kick', club = p.club > 0 && !kick;
      p.chain = !kick && p.chainTime > 0 ? (p.chain + 1) % 3 : 0;
      p.chainTime = 0.65;
      const third = !kick && p.chain === 2;
      const amount = club ? 32 : kick ? 23 : third ? 29 : 17, reach = club ? 165 : kick ? 146 : 126;
      p.cd = kick ? 0.45 : third ? 0.37 : 0.25;
      this.pose(kick ? 'kick' : 'punch', p.cd * 0.86);
      if (club) p.club--;
      p.x = F.clamp(p.x + p.face * (kick ? 8 : 11), 28, this.limit());
      let hit = false;
      for (const e of near) if (forward(e, reach)) { this.bop(e, amount, p.face, kick || club || third ? 285 : 80, kick || club); hit = true; }
      for (const t of this.props) if (t.hp > 0 && forward(t, reach)) { this.breakThing(t, amount * this.strength()); hit = true; }
      for (const b of this.balls) if (!b.mine && forward(b, reach + 10)) { b.mine = true; b.vx = p.face * 720; b.hit = new Set(); hit = true; this.fill(4); }
      for (const s of this.shots) if (!s.mine && forward(s, reach + 10)) { s.mine = true; s.vx = p.face * 560; hit = true; this.word(s.x, s.y - 120, 'RETURN!'); this.fill(6); }
      if (hit) { this.hitstop = 0.045; this.shake = kick || third ? 7 : 4; this.sound(kick || third ? 'kick' : 'hit'); } else this.sound('swish');
    }
    strength() { return this.stats.bop * (this.p.superTime > 0 ? 2 : 1); }
    toss() {
      const p = this.p, e = this.holding;
      this.holding = null;
      e.x = F.clamp(p.x + p.face * 65, 26, this.limit()); e.y = p.y; e.flight = 0.58; e.wall = false; e.struck = new Set();
      this.bop(e, 30, p.face, 700, true);
      e.slide = p.face * 700; e.stun = 0.85; p.cd = 0.45; p.inv = Math.max(p.inv, 0.35); this.pose('throw', 0.42); this.sound('throw');
    }
    /** Bops a grumpy toy. `hard`: a kick, a pillow, a throw or a spin (tin toys shrug off half of a soft bop). */
    bop(e, amount, dir, force, hard = false, byBear = true) {
      if (e.hp <= 0 || e.shook > 0) return;
      const n = amount * (byBear ? this.strength() : 1) * (e.tin && !hard && !(e.dizzy > 0) ? 0.55 : 1) * (e.dizzy > 0 ? 1.35 : 1);
      e.hp = Math.max(0, e.hp - n);
      const braced = e.charge > 0 || (e.windUp > 0 && (e.boss || ((e.brace || e.sure) && force < 200)));
      if (!braced) e.windUp = 0;
      const weight = e.boss ? 0.3 : e.heavy ? 0.68 : 1;
      e.stun = braced || (e.boss && !(e.dizzy > 0)) ? 0 : (force > 200 ? 0.43 : 0.24) * weight;
      e.slide = dir * force * weight * (braced ? 0.12 : 1);
      if (!e.boss) e.cd = Math.max(e.cd, 0.3);
      e.flash = 0.12;
      // Nobody just stands there being bopped: after a few in a row a toy shakes it off and hops back, ready to have a go.
      e.poise = (e.poiseAt || 0) > this.time - 1.1 ? (e.poise || 0) + 1 : 1; e.poiseAt = this.time;
      if (!e.boss && e.hp > 0 && e.flight <= 0 && force < 600 && e.poise > (e.heavy ? 2 : 3)) { e.poise = 0; e.stun = 0.12; e.slide = dir * 480; e.cd = 0.1; e.shook = 0.35; e.sure = true; }
      if (byBear) { this.hits = this.comboTime > 0 ? this.hits + 1 : 1; this.best = Math.max(this.best, this.hits); this.comboTime = 1.5; this.fill(3.5); }
      this.burst(e.x, e.y - e.height * 0.58, amount > 20 ? 10 : 5, 'fluff', dir);
      if (amount > 20 || this.rnd() < 0.3) this.word(e.x, e.y - e.height - 8, WORDS[Math.floor(this.rnd() * WORDS.length)]);
      if (e.tin && !hard && !(e.dizzy > 0) && !this.toldTin) { this.toldTin = true; this.message('Tin is tough. Kick it or throw it!', 2.2); }
      if (!e.hp) this.cheerUp(e, dir);
    }
    /** The grumpy button pops off: the toy cheers up and skips away home. */
    cheerUp(e, dir) {
      if (this.holding === e) this.holding = null;
      e.happy = e.boss ? 2.2 : 1.35; e.windUp = 0; e.charge = 0; e.leap = 0; e.away = dir;
      this.popped++;
      this.fx.push({ x: e.x, y: e.y - e.height * 0.55, vx: dir * 190, vy: -330, life: 1.3, kind: 'grump', r: e.boss ? 17 : 11 });
      this.burst(e.x, e.y - e.height * 0.7, e.boss ? 24 : 7, 'heart');
      this.sound('squeak');
      for (let i = 0; i < (e.boss ? 14 : e.heavy ? 3 : 2); i++) this.drop(e.x + (this.rnd() - 0.5) * (e.boss ? 220 : 60), e.y + (this.rnd() - 0.5) * 30, 'button');
      if (e.boss || this.rnd() < 0.25) this.drop(e.x + 20, e.y, 'fluff');
      if (e.boss) {
        // The others were only there to help the boss: they cheer up too.
        for (const o of this.enemies) if (o !== e && o.hp > 0) { o.hp = 0; this.cheerUp(o, dir); }
        this.shots = []; this.hoops = [];
        this.message(`${e.name} cheered up!`, 3); this.sound('clear'); this.shake = 10;
      }
    }
    breakThing(t, n) {
      if (t.type === 'box') {
        if (this.active) return this.message('Cheer up the grumpy toys first', 1.2);
        const why = this.blockedBy();
        if (why) return this.message(why, 1.6);
        if (this.wave < 2) return;
      }
      if (t.type === 'machine' && this.active && this.foesLeft()) n *= 0.5;
      t.hp -= n; t.flash = 0.18; this.burst(t.x, t.y - 50, 7, t.type === 'cage' || t.type === 'box' ? 'confetti' : 'wood'); this.sound('wood');
      if (t.hp > 0) return;
      this.shake = 6; this.fill(3);
      if (t.type === 'cage') { t.free = 2.4; this.message(this.left('cage') ? 'Puppy freed! One to go' : 'Both puppies are free!', 2); this.sound('clear'); this.burst(t.x, t.y - 60, 14, 'heart'); }
      else if (t.type === 'machine') { this.message('The Fluff Machine is in bits!', 2.4); this.burst(t.x, t.y - 110, 50, 'fluff'); this.sound('collapse'); this.shake = 14; }
      else if (t.type === 'box') { this.finished = true; this.burst(t.x, t.y - 90, 60, 'confetti'); this.sound('win'); this.emit('box'); }
      else {
        if (t.gold && !this.gold) { this.gold = true; this.drop(t.x, t.y + 6, 'gold'); }
        this.drop(t.x - 24, t.y + 8, 'button'); this.drop(t.x + 26, t.y + 2, 'button');
        if (t.type === 'chair') this.drop(t.x, t.y + 10, 'club');
        else if (t.type === 'crate' || t.type === 'stall') this.drop(t.x, t.y + 14, 'thread');
        else this.drop(t.x, t.y + 14, 'fluff');
      }
      this.updateGoal();
    }

    /** Something bumps Bear (or the friend walking along). */
    hurt(who, n, dir, soft = false) {
      if (who.inv > 0 || this.finished) return false;
      who.hp = Math.max(0, who.hp - n);
      this.burst(who.x, who.y - 94, 9); this.sound('hurt');
      if (who === this.p) {
        who.inv = 0.85; who.cd = Math.max(who.cd, 0.2); this.pose('hurt', 0.26); who.x = F.clamp(who.x + dir * (soft ? 14 : 27), 28, this.limit());
        this.shake = 6; this.comboTime = 0; this.fill(7);
        if (this.holding) { this.holding.stun = 0.4; this.holding = null; }
      } else who.inv = 1.6;
      if (who.hp <= 0) { this.finished = true; this.pose('hurt', 9); this.emit('knocked', who === this.p ? 'Your stuffing needs a rest!' : `${this.level.pal[1]} got too frightened!`); }
      return true;
    }

    // ---------------------------------------------------------------- the grumpy toys

    updateEnemy(e, dt) {
      const p = this.p;
      e.step += dt; e.cd -= dt; e.stun -= dt; e.dizzy = Math.max(0, (e.dizzy || 0) - dt); e.flash = Math.max(0, (e.flash || 0) - dt); e.shook = Math.max(0, (e.shook || 0) - dt); e.swing = Math.max(0, e.swing - dt);
      if (e === this.holding) { e.x = p.x + p.face * 74; e.y = p.y; return; }
      if (Math.abs(e.slide) > 5) {
        e.x += e.slide * dt;
        e.slide *= Math.exp(-dt * (e.flight > 0 ? 1.9 : 7));
        if (e.flight > 0) this.tumble(e);
      }
      e.flight = Math.max(0, e.flight - dt);
      e.x = F.clamp(e.x, 25, this.limit());
      if (e.hp <= 0) { e.happy -= dt; if (e.happy < 0.9 && !e.boss) e.x += (e.away || 1) * 210 * dt; return; }
      if (e.leap > 0) return this.leaping(e, dt);
      if (e.charge > 0) return this.charging(e, dt);
      if (e.stun > 0 || e.flight > 0 || e.dizzy > 0) return;
      if (e.boss && e.called < e.calls.length && e.hp < e.max * e.calls[e.called][0]) {
        e.calls[e.called][1].forEach((t, i) => this.spawn(t, F.clamp(p.x + (i % 2 ? -330 : 330), 60, this.limit() - 20), p.y - 30 + i * 50));
        e.called++; this.message(`${e.name} calls for help!`, 2); this.sound('whistle');
      }
      const friend = this.level.goal === 'friend' && e.hunts && Math.abs(e.x - p.x) > 130 ? this.friend : null;
      const t = friend || p, dx = t.x - e.x, dy = t.y - e.y;
      if (e.windUp > 0) {
        e.windUp -= dt;
        if (e.windUp <= 0) this.strike(e, t);
        return;
      }
      e.face = sign(dx);
      const move = e.boss ? e.moves[e.move % e.moves.length] : e.throws ? 'snow' : 'bop';
      const far = move === 'hoop' || move === 'balls' || move === 'leap' ? 520 : move === 'charge' ? 900 : move === 'snow' ? e.reach : e.reach;
      const lane = move === 'hoop' || move === 'balls' || move === 'leap' ? 200 : 30;
      const winding = this.enemies.filter((o) => o !== e && o.hp > 0 && o.windUp > 0).length;
      if (Math.abs(dx) < far && Math.abs(dy) < lane && e.cd <= 0 && (e.boss || winding < (this.level.n < 4 ? 1 : this.level.n < 19 ? 2 : 3))) {
        if (move === 'rest') { e.move++; e.dizzy = 1.5; this.message(`${e.name} is puffed out. Now!`, 1.4); return; }
        e.now = move; e.windUp = e.maxWind = e.wind * (move === 'bop' ? 1 : 1.35) * (this.level.n < 4 ? 1.25 : 1); e.aim = { x: t.x, y: t.y };
        return;
      }
      // Getting there: throwers keep their distance, everybody else comes close; those waiting for a turn hang back a little.
      const want = e.throws ? 300 : e.reach * 0.68 + (winding >= 2 ? 60 : 0);
      const to = Math.abs(dx) > want + 10 ? sign(dx) : e.throws && Math.abs(dx) < 210 ? -sign(dx) : 0;
      e.x += to * e.speed * dt;
      e.y += sign(dy) * Math.min(Math.abs(dy), dt * (e.type === 'monkey' ? 109 : 67));
      if (e.weave && Math.abs(dx) > 145) e.y += Math.sin(e.step * 6) * 48 * dt;
      if (e.sway && e.cd > 0.3) e.x -= Math.sin(e.step * 5) * 45 * dt;
      // Nobody stands inside anybody else.
      for (const o of this.enemies) if (o !== e && o.hp > 0 && Math.abs(o.x - e.x) < 46 && Math.abs(o.y - e.y) < 20) { e.y += (e.y >= o.y ? 1 : -1) * 55 * dt; e.x += sign(e.x - o.x) * 40 * dt; }
      e.x = F.clamp(e.x, 25, this.limit());
      e.y = F.clamp(e.y, F.TOP, F.LOW + 2);
      e.walk = to !== 0 || Math.abs(dy) > 4;
    }
    strike(e, t) {
      e.swing = 0.3; e.move++; e.sure = false;
      e.cd = e.boss ? 0.55 + this.rnd() * 0.3 : Math.max(0.35, 0.8 - this.level.n * 0.012) + this.rnd() * 0.6;
      if (e.now === 'snow') { this.shots.push({ kind: 'snow', x: e.x + e.face * 40, y: e.y, vx: e.face * 330, life: 3, power: e.power }); return this.sound('swing'); }
      if (e.now === 'hoop') { this.hoops.push({ x: e.x, y: e.y, t: 0, tagged: false }); this.shake = 8; this.burst(e.x, e.y - 20, 16); return this.sound('thud'); }
      if (e.now === 'balls') { for (const k of [-1, 0, 1]) this.shots.push({ kind: 'ball', x: e.x + e.face * 50, y: F.clamp(e.y + k * 52, F.TOP + 6, F.LOW - 4), vx: e.face * 300, life: 4, power: e.power * 0.8 }); return this.sound('swing'); }
      if (e.now === 'leap') { e.leap = e.leapFor = 0.85; e.from = { x: e.x, y: e.y }; e.aim = { x: F.clamp(this.p.x, 60, this.limit() - 20), y: this.p.y }; return this.sound('spring'); }
      if (e.now === 'charge') { e.charge = 1.6; return this.sound('whistle'); }
      if (e.lunge) e.x = F.clamp(e.x + e.face * e.lunge, 25, this.limit());
      const reach = e.boss ? e.reach + 32 : 118;
      if (Math.abs(t.x - e.x) < reach && Math.abs(t.y - e.y) < 44 && (t.x - e.x) * e.face > -41) this.hurt(t, e.power, e.face);
      this.sound('swing');
    }
    leaping(e, dt) {
      e.leap -= dt;
      const k = 1 - Math.max(0, e.leap) / e.leapFor;
      e.x = e.from.x + (e.aim.x - e.from.x) * k; e.y = e.from.y + (e.aim.y - e.from.y) * k;
      if (e.leap > 0) return;
      e.leap = 0; this.shake = 10; this.sound('thud'); this.burst(e.x, e.y - 10, 18); e.dizzy = 0.9;
      if (Math.abs(this.p.x - e.x) < 105 && Math.abs(this.p.y - e.y) < 48) this.hurt(this.p, e.power * 1.2, sign(this.p.x - e.x));
    }
    charging(e, dt) {
      e.charge -= dt; e.x += e.face * 520 * dt;
      if (Math.abs(this.p.x - e.x) < 85 && Math.abs(this.p.y - e.y) < 42) this.hurt(this.p, e.power * 1.1, e.face);
      const end = e.x < this.gateLeft() + 40 || e.x > this.limit() - 20;
      if (end || e.charge <= 0) { e.x = F.clamp(e.x, this.gateLeft() + 40, this.limit() - 20); e.charge = 0; if (end) { e.dizzy = 2.2; this.shake = 12; this.sound('collapse'); this.message(`${e.name} is dizzy. Bop away!`, 1.8); } }
    }
    gateLeft() { return this.wave ? F.GATES[this.wave - 1] - 120 : 0; }
    /** A thrown toy bowls over whatever it meets. */
    tumble(e) {
      for (const t of this.props) if (t.hp > 0 && t.type !== 'box' && !e.struck.has(t) && Math.abs(t.x - e.x) < 78 && Math.abs(t.y - e.y) < 54) { e.struck.add(t); this.breakThing(t, 65); }
      for (const o of this.enemies) if (o !== e && o.hp > 0 && !e.struck.has(o) && Math.abs(o.x - e.x) < 74 && Math.abs(o.y - e.y) < 50) { e.struck.add(o); this.bop(o, 28, sign(e.slide), 300, true); }
      if (!e.wall && (e.x < 35 || e.x > this.limit() - 15)) { e.wall = true; const d = -sign(e.slide); this.bop(e, 18, d, 135, true); this.shake = 7; this.sound('wood'); }
    }

    // ---------------------------------------------------------------- the place itself

    hazards(dt) {
      const p = this.p, t = this.time, lo = this.gateLeft();
      const hitAll = (x, y, rx, ry, n, foes) => {
        if (Math.abs(p.x - x) < rx && Math.abs(p.y - y) < ry) this.hurt(p, n, sign(p.x - x));
        for (const e of this.enemies) if (e.hp > 0 && !e.leap && Math.abs(e.x - x) < rx && Math.abs(e.y - y) < ry && (e.bumpAt || 0) < t) { e.bumpAt = t + 1; this.bop(e, foes, sign(e.x - x), 260, true, false); }
      };
      if (this.has('blocks')) {
        this.nextBlock -= dt;
        if (this.nextBlock <= 0 && this.active) { this.nextBlock = 2.6 + this.rnd() * 1.6; this.blocks.push({ x: F.clamp(p.x + (this.rnd() - 0.5) * 260, lo + 40, this.limit() - 30), y: F.clamp(p.y + (this.rnd() - 0.5) * 70, F.TOP + 10, F.LOW), t: 1.25, hue: Math.floor(this.rnd() * 4) }); }
        for (const b of this.blocks) { b.t -= dt; if (b.t <= 0 && !b.down) { b.down = true; this.shake = Math.max(this.shake, 5); this.sound('thud'); this.burst(b.x, b.y - 10, 6, 'wood'); hitAll(b.x, b.y, 58, 32, 9, 30); } }
        this.blocks = this.blocks.filter((b) => b.t > -0.7);
      }
      if (this.has('train')) {
        if (!this.train) { this.nextTrain -= dt; if (this.nextTrain <= 0) { this.train = { y: 545 + Math.floor(this.rnd() * 3) * 45, warn: 1.9, x: Math.min(F.WORLD + 200, p.x + 1500) }; this.sound('bell'); this.message('Ding ding! Train coming!', 1.8); } }
        else if (this.train.warn > 0) this.train.warn -= dt;
        else { this.train.x -= 860 * dt; hitAll(this.train.x, this.train.y, 120, 25, 13, 45); if (this.train.x < p.x - 1300) { this.train = null; this.nextTrain = 7 + this.rnd() * 4; } }
      }
      if (this.has('balls')) {
        this.nextBall -= dt;
        if (this.nextBall <= 0) { this.nextBall = 3.4 + this.rnd() * 2; this.balls.push({ x: Math.min(F.WORLD + 60, p.x + 1100), y: 530 + this.rnd() * 115, vx: -250, spin: 0 }); }
        for (const b of this.balls) {
          b.x += b.vx * dt; b.spin += (b.vx * dt) / 34;
          if (!b.mine && Math.abs(p.x - b.x) < 42 && Math.abs(p.y - b.y) < 26 && this.hurt(p, 7, -1, true)) b.gone = true;
          if (b.mine) for (const e of this.enemies) if (e.hp > 0 && !b.hit.has(e) && Math.abs(e.x - b.x) < 60 && Math.abs(e.y - b.y) < 46) { b.hit.add(e); this.bop(e, 34, sign(b.vx), 420, true); this.sound('kick'); }
        }
        this.balls = this.balls.filter((b) => !b.gone && b.x > p.x - 1300 && b.x < p.x + 1500);
      }
      if (this.has('steam')) {
        const c = t % 4.5;
        for (const s of this.vents()) if (c > 3.65 && c < 3.95) hitAll(s.x, s.y, 60, 32, 10, 24);
      }
      if (this.has('belt')) for (const b of this.belts()) for (const w of [p, this.friend, ...this.enemies]) if (w.hp > 0 && w.y > b.y0 && w.y < b.y1 && !(w.leap > 0)) w.x = F.clamp(w.x + b.dir * 62 * dt, 28, this.limit());
      if (this.has('wind')) {
        const c = t % 9;
        this.wind = c > 6.4 ? Math.min(1, (c - 6.4) * 2) * Math.min(1, (9 - c) * 2) : 0;
        if (this.wind > 0) for (const w of [p, ...this.enemies]) if (w.hp > 0 && !(w.leap > 0) && !(w === p && p.dash > 0)) w.x = F.clamp(w.x - 105 * this.wind * dt, 28, this.limit());
      }
    }
    vents() { return [{ x: 560, y: 545 }, { x: 1120, y: 620 }, { x: 1720, y: 560 }]; }
    belts() { return [{ y0: 498, y1: 556, dir: -1 }, { y0: 612, y1: 670, dir: 1 }]; }

    // ---------------------------------------------------------------- one step

    step(dt, keys, stick) {
      if (this.finished) { this.shake = Math.max(0, this.shake - dt * 42); this.ageBits(dt); return; }
      if (this.hitstop > 0) { this.hitstop -= dt; return; }
      const p = this.p;
      this.time += dt; this.noticeTime -= dt; this.shake = Math.max(0, this.shake - dt * 42); this.comboTime -= dt;
      p.cd -= dt; p.inv -= dt; p.poseTime -= dt; p.chainTime -= dt; p.superTime = Math.max(0, p.superTime - dt); this.friend.inv -= dt;
      if (p.poseTime <= 0) p.pose = 'idle';
      let dx = Number(keys.has('right')) - Number(keys.has('left')), dy = Number(keys.has('down')) - Number(keys.has('up'));
      if (stick && (stick.x || stick.y)) { dx = stick.x; dy = stick.y; }
      p.walk = !!(dx || dy);
      if (Math.abs(dx) > 0.2) p.face = sign(dx);
      const speed = 255 * this.stats.speed * (this.holding ? 0.5 : 1) * (p.poseTime > 0 && p.pose !== 'walk' ? 0.34 : 1);
      if (p.dash > 0) { p.dash -= dt; p.x += p.face * 540 * dt; }
      p.x = F.clamp(p.x + dx * dt * speed * (dy ? 0.85 : 1), 28, this.limit());
      p.y = F.clamp(p.y + dy * dt * speed * 0.72, F.TOP, F.LOW);
      if (p.spin > 0) {
        p.spin -= dt;
        for (const e of this.enemies) if (e.hp > 0 && !p.spun.has(e) && Math.abs(e.x - p.x) < 215 && Math.abs(e.y - p.y) < 105) { p.spun.add(e); this.bop(e, 46, sign(e.x - p.x), 560, true); this.sound('kick'); }
        for (const t of this.props) if (t.hp > 0 && t.type !== 'box' && !p.spun.has(t) && Math.abs(t.x - p.x) < 170 && Math.abs(t.y - p.y) < 95) { p.spun.add(t); this.breakThing(t, 46); }
        this.shots = this.shots.filter((s) => s.mine || Math.abs(s.x - p.x) > 200);
      }
      if (this.holding) { this.grabTime -= dt; if (this.grabTime <= 0) this.toss(); }
      if (this.buffered && this.buffered.until < this.time) this.buffered = null;
      if (p.cd <= 0) {
        const action = (this.buffered && this.buffered.action) || F.actions.find((a) => a !== 'repair' && a !== 'spin' && keys.has(a));
        if (action) this.attack(action);
        this.buffered = null;
      }
      if (this.level.goal === 'friend') { const f = this.friend; f.x += (p.x - 88 * p.face - f.x) * Math.min(1, dt * 2.6); f.y += (p.y - 12 - f.y) * Math.min(1, dt * 2.6); }
      for (const e of [...this.enemies]) { this.updateEnemy(e, dt); if (this.finished) return; }
      this.enemies = this.enemies.filter((e) => e.hp > 0 || e.happy > 0);
      for (const t of this.props) { t.flash = Math.max(0, (t.flash || 0) - dt); if (t.free > 0) t.free -= dt; }
      for (const h of this.hoops) {
        h.t += dt;
        const r = h.t * 300, d = Math.hypot(p.x - h.x, (p.y - h.y) * 2.1);
        if (!h.tagged && Math.abs(d - r) < 15) { h.tagged = true; this.hurt(p, 9, sign(p.x - h.x)); }
      }
      this.hoops = this.hoops.filter((h) => h.t < 0.95);
      for (const s of this.shots) {
        s.x += s.vx * dt; s.life -= dt;
        if (!s.mine) { for (const w of this.level.goal === 'friend' ? [p, this.friend] : [p]) if (Math.abs(w.x - s.x) < 34 && Math.abs(w.y - s.y) < 26 && this.hurt(w, s.power, sign(s.vx), true)) s.life = 0; }
        else for (const e of this.enemies) if (e.hp > 0 && s.life > 0 && Math.abs(e.x - s.x) < 50 && Math.abs(e.y - s.y) < 40) { this.bop(e, 26, sign(s.vx), 280, true); s.life = 0; }
      }
      this.shots = this.shots.filter((s) => s.life > 0);
      this.hazards(dt);
      if (this.finished) return;
      this.collect(dt);
      this.ageBits(dt);
      this.camera += (p.x - this.camera) * Math.min(1, dt * 4);
      if (this.active) this.reinforce();
      if (this.active && !this.foesLeft()) {
        this.active = false; this.updateGoal(); this.sound('clear');
        if (this.wave < 2) this.message('Go! →', 1.6);
      }
      if (!this.active && this.wave < 2 && p.x >= F.GATES[this.wave] - 25) { this.wave++; this.emit('gate', this.wave); this.spawnWave(); this.updateGoal(); }
    }
    collect(dt) {
      const p = this.p;
      this.drops = this.drops.filter((d) => {
        d.age += dt;
        // Buttons hop over to Bear once they have landed.
        if ((d.type === 'button' || d.type === 'gold') && d.age > 0.45) { d.x += (p.x - d.x) * Math.min(1, dt * 6); d.y += (p.y - d.y) * Math.min(1, dt * 6); }
        if (d.type === 'club' || d.age < 0.3 || Math.abs(d.x - p.x) > 58 || Math.abs(d.y - p.y) > 42) return true;
        if (d.type === 'button') this.buttons += 1;
        else if (d.type === 'gold') { this.message('You found the golden button!', 2.4); this.burst(p.x, p.y - 120, 24, 'star'); this.sound('super'); return false; }
        else if (d.type === 'thread') { if (p.thread >= 6) return true; p.thread++; this.message('+1 spool of thread', 1); }
        else { if (p.hp >= p.max) return true; p.hp = Math.min(p.max, p.hp + 14); }
        this.sound('pickup');
        return false;
      });
    }
    ageBits(dt) { this.fx = this.fx.filter((f) => { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.kind === 'word' ? 60 : f.kind === 'heart' ? -30 : 260) * dt; return f.life > 0; }); }
  }
  root.Belt = Belt;
  if (typeof module !== 'undefined') module.exports = { Belt, FO: F };
})(typeof window !== 'undefined' ? window : globalThis);
