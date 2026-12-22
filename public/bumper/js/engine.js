/**
 * One battle: the rink and its surprises, everyone in it, how it is won and lost. Pure (no page, no clock; dice come in as `rng`),
 * so the playtest robot and the real game run exactly the same thing. Things worth showing or hearing go into `events`.
 */
import { BATTLES, BOSSES, COLOURS, HEADS, POWERS, RIVAL_NAMES, WORLDS } from './data.js';
import { botInput, newAI } from './bots.js';
import { BOOST_CD, HIT, STEP, TAU, bump, clamp, drive, makeCar, post, radius, rim, wall, wrap } from './sim.js';

const BACK = 1.4, CREDIT = 3.4, GAP = 0.3, IDLE = { aim: null, thr: 0, boost: false };

/** n: 1 to 32, or 0 for the endless Bash-a-thon. opts: { mod, head, colour, help (0 to 3), rng, power, ring } */
export class Battle {
  constructor(n, opts = {}) {
    const b = n ? BATTLES[n - 1] : { n: 0, name: 'Bash-a-thon', kind: 'endless', bots: 3, skill: 0.12, bumps: 0, world: 0, rink: { r: 9.6 } };
    Object.assign(this, { n, def: b, kind: b.kind, goal: b.goal || 0, rng: opts.rng || Math.random, help: opts.help || 0, t: 0, over: null, events: [], cars: [], stars: [], boxes: [], rocks: [], soaps: [], balls: [], waves: [] });
    this.setRink(b.world, b.rink);
    this.crown = { x: 0, y: 0 }; this.crownBy = null; this.crownFree = 1.5; this.spin = 0; this.nextId = 0; this.score = { red: 0 };
    this.boxT = 5; this.starT = 0.5; this.rockT = 5; this.gustT = 4; this.gust = null; this.stage = 0; this.names = RIVAL_NAMES.slice().sort(() => this.rng() - 0.5); this.rescued = 0;
    this.skill = clamp(b.skill - this.help * 0.13, 0, 1); this.timeLeft = b.time ? b.time + this.help * 8 : 0;
    const me = (this.me = this.add('me', opts.head || 'pup', opts.colour || COLOURS[0], opts.mod));
    me.me = true; me.lives = (this.kind === 'boss' || this.kind === 'endless' ? 2 : 1) + (this.help >= 2 ? 1 : 0) + (this.kind === 'boss' && this.help ? 1 : 0); me.mod.mass *= 1 + this.help * 0.12; me.mod.hit *= 1 + this.help * 0.07;
    if (opts.mod?.ring) me.ring = 1;
    const heads = HEADS.filter((h) => h !== me.head).sort(() => this.rng() - 0.5), cols = COLOURS.filter((c) => c !== me.colour).sort(() => this.rng() - 0.5);
    this.heads = heads; this.cols = cols;
    if (this.kind === 'team') { me.team = 1; me.colour = '#ff3b3b'; }
    for (let i = 0; i < b.bots; i++) {
      const c = this.rival(i);
      if (this.kind === 'team') { c.team = i < (b.bots - 1) / 2 ? 1 : 2; c.colour = c.team === 1 ? '#ff7a6b' : '#3d6bff'; }
    }
    this.seats();
    if (this.kind === 'boss') this.addBoss(b.boss);
    if (opts.power) this.give(me, opts.power);
  }
  add(id, head, colour, mod) { const c = makeCar(id, 0, 0, 0, mod); c.head = head; c.colour = colour; this.cars.push(c); return c; }
  rival(i, skill = this.skill) {
    const id = `b${++this.nextId}`, c = this.add(id, this.heads[i % this.heads.length], this.cols[i % this.cols.length], { hit: clamp(0.72 + skill * 0.4 - this.help * 0.06, 0.5, 1.2), mass: 0.86 + skill * 0.3, speed: 0.86 + skill * 0.17 });
    c.name = this.names[(this.nextId - 1) % this.names.length]; c.ai = newAI(this.rng, clamp(skill + (this.rng() - 0.5) * 0.18, 0.02, 1)); return c;
  }
  addBoss(k) {
    const d = BOSSES[k], c = this.add('boss', `boss-${k + 1}`, d.colour, { edge: 1 });
    Object.assign(c, { name: d.name, boss: d, hearts: d.hearts, max: d.hearts, r: 1.35, x: 0, y: -this.R * 0.45, a: Math.PI / 2, st: 'rest', stT: 1.8, combo: 0, move: 0, dash: 11 + k * 0.5, tellK: 1.12 - k * 0.04 });
    this.boss = c;
  }
  seats() {
    const n = this.cars.length, at = Math.min(7, this.R * 0.68);
    const order = this.kind === 'team' ? this.cars.slice().sort((a, b) => a.team - b.team) : this.cars;
    order.forEach((c, i) => { const g = Math.PI / 2 + (TAU * i) / n; c.x = Math.cos(g) * at; c.y = Math.sin(g) * at; c.a = wrap(g + Math.PI); });
  }
  setRink(world, rink) {
    this.world = world; this.floor = WORLDS[world]; this.rink = rink; this.R = this.R0 = rink.r; this.warnTo = this.R; this.stage = 0; this.turn = rink.turn || 0; this.rinkT = 0;
    this.gapHalf = GAP; this.gapA = 0.3; this.portals = rink.portals ? [{ x: -rink.r * 0.62, y: 0 }, { x: rink.r * 0.62, y: 0 }] : []; this.rocks = []; this.gust = null; this.gustT = 4; this.rockT = 4;
  }
  ev(k, o = {}) { this.events.push({ k, ...o }); }
  gapNear(a) { let best = 0, bd = 9; for (let i = 0; i < this.rink.gaps; i++) { const g = this.gapA + (TAU * i) / this.rink.gaps, d = Math.abs(wrap(g - a)); if (d < bd) { bd = d; best = g; } } return wrap(best); }
  inGap(a) { return Math.abs(wrap(this.gapNear(a) - a)) < this.gapHalf; }
  /** Somewhere on the floor that nobody is standing on. */
  spot(far = 0.68, clear = 2.2) {
    let best = [0, 0], bd = -1;
    for (let i = 0; i < 10; i++) {
      const a = this.rng() * TAU, r = Math.sqrt(this.rng()) * this.R * far, x = Math.cos(a) * r, y = Math.sin(a) * r;
      let d = 99;
      for (const c of this.cars) if (!c.out) d = Math.min(d, Math.hypot(c.x - x, c.y - y));
      for (const p of this.rink.posts || []) if (Math.hypot(p[0] - x, p[1] - y) < 1.6) d = 0;
      if (d > clear) return [x, y];
      if (d > bd) { bd = d; best = [x, y]; }
    }
    return best;
  }
  give(c, kind) {
    const secs = POWERS[kind].secs * c.mod.last;
    if (kind === 'big') c.big = secs; else if (kind === 'glove') c.glove = secs; else if (kind === 'rocket') { c.rocket = secs; c.cd = 0; } else if (kind === 'bubble') c.ring = 1;
    else if (kind === 'soap') this.soaps.push({ x: c.x - Math.cos(c.a) * 1.6, y: c.y - Math.sin(c.a) * 1.6, by: c, t: 11 * c.mod.last, r: 1.35 });
    else for (const o of this.cars) if (o !== c && !o.out && !(c.team && o.team === c.team)) { if (o.boss) o.vx *= 0.3; else o.frozen = secs; }
    this.ev('power', { car: c, kind });
  }
  /** The maths moments. */
  superBumper() { const m = this.me; m.big = 10 * m.mod.last; m.rocket = 10 * m.mod.last; m.cd = 0; m.stun = 0; this.ev('super', { car: m }); }
  rescue() { const m = this.me; this.over = null; this.rescued++; m.lives = 1; this.put(m, 3.5); if (this.timeLeft !== 0 && this.timeLeft < 15) this.timeLeft = 20; if (this.kind === 'stars' || this.kind === 'crown') for (const c of this.cars) if (c !== m) { c.stars = Math.min(c.stars, this.goal - 3); c.crownT = Math.min(c.crownT || 0, this.goal - 6); } this.ev('back', { car: m }); }

  put(c, safe = 2) {
    const [x, y] = this.spot(0.45); Object.assign(c, { x, y, vx: 0, vy: 0, a: Math.atan2(-y, -x), out: false, outT: 0, safe, stun: 0, frozen: 0, cd: 0, hitBy: null, hitT: 99, dizzy: 0 });
    this.ev('land', { car: c });
  }
  fall(c) {
    if (c.ring) { // the rubber ring: straight back in
      c.ring = 0; const r = Math.hypot(c.x, c.y) || 1; c.vx = (-c.x / r) * 9; c.vy = (-c.y / r) * 9; c.x *= (this.R - 1.3) / r; c.y *= (this.R - 1.3) / r; c.safe = Math.max(c.safe, 1); this.ev('ring', { car: c }); return;
    }
    const by = c.boss && c.dizzy > 0 ? this.me : c.hitBy && c.hitT < CREDIT && c.hitBy !== c ? c.hitBy : null;
    c.out = true; c.outT = 0; c.falls++; c.big = c.glove = c.rocket = 0; if (by) by.kos++;
    if (this.crownBy === c) this.dropCrown();
    if (c.stars) c.stars = Math.max(0, c.stars - 2);
    this.ev('fall', { car: c, by });
    if (c.boss) { c.hearts--; this.ev('heart', { car: c }); return; }
    if (c.me) { if (this.kind === 'last' || this.kind === 'team' || this.kind === 'boss' || this.kind === 'endless') c.lives--; return; }
    if (this.kind === 'last' || this.kind === 'team' || c.minion) c.gone = true;
    if (this.kind === 'endless') { c.gone = true; if (by === this.me) { this.newRink(); } }
  }
  newRink() { // the Bash-a-thon changes rink every 12 splashes
    const w = Math.floor(this.me.kos / 12) % 8;
    if (w === this.world) return;
    const src = BATTLES[w * 4].rink; this.setRink(w, { ...src, r: Math.max(9.4, src.r), shrink: null }); this.ev('rink', { world: w });
    for (const c of this.cars) if (!c.out && Math.hypot(c.x, c.y) > this.R - 1) { const k = (this.R - 1.5) / Math.hypot(c.x, c.y); c.x *= k; c.y *= k; }
    this.me.safe = Math.max(this.me.safe, 1.5);
  }
  dropCrown() { if (this.crownBy) this.crownBy.crown = 0; this.crownBy = null; this.crown = { x: 0, y: 0 }; this.crownFree = 0.8; }

  /** One sixtieth of a second. */
  step(inp = IDLE) {
    const dt = STEP; if (this.over) return;
    this.t += dt; this.rinkT += dt; this.surprises(dt);
    for (const c of this.cars) {
      if (c.out) { c.outT += dt; if (!c.gone && c.outT > BACK && !(c.me && c.lives < 0) && !(c.boss && c.hearts <= 0)) this.put(c, c.boss ? 1.4 : 2); if (c.boss && !c.out) { c.st = 'rest'; c.stT = 1; } continue; }
      let i = c.me ? inp : c.boss ? this.bossTurn(c, dt) : botInput(c, this, dt);
      const f = c.boss ? { drag: 1.6, accel: 18 } : this.floor;
      if (drive(c, i, dt, f)) this.ev('boost', { car: c });
      this.keepIn(c, dt);
    }
    for (let i = 0; i < this.cars.length; i++) for (let j = i + 1; j < this.cars.length; j++) {
      const a = this.cars[i], b = this.cars[j]; if (a.out || b.out) continue;
      const friends = !!(a.team && a.team === b.team);
      if (bump(a, b, friends)) this.hit(a, b, HIT.speed, friends);
    }
    this.things(dt); this.judge(dt);
  }
  hit(a, b, speed, friends) {
    if (!friends) { if (HIT.a > 0.8 || b.hitT > 0.5) { b.hitBy = a; b.hitT = 0; } if (HIT.b > 0.8 || a.hitT > 0.5) { a.hitBy = b; a.hitT = 0; } }
    if (speed > 2) this.ev('hit', { x: a.x + HIT.nx * radius(a), y: a.y + HIT.ny * radius(a), nx: HIT.nx, ny: HIT.ny, power: speed, a, b, me: a.me || b.me });
    if (this.crownBy && speed > 5 && (a === this.crownBy || b === this.crownBy)) { const to = a === this.crownBy ? b : a; if ((to === a ? HIT.a : HIT.b) > 3) { this.crownBy.crown = 0; this.crownBy = to; to.crown = 1; this.ev('crown', { car: to }); } }
  }
  keepIn(c, dt) {
    const g = this.rink;
    for (const p of g.posts || []) { const v = post(c, p); if (v > 0.5) this.ev('post', { x: p[0], y: p[1], p, car: c, power: v }); }
    if (c.warp <= 0 && !c.boss) this.portals.forEach((p, i) => { if (c.warp <= 0 && Math.hypot(c.x - p.x, c.y - p.y) < 0.75) { const q = this.portals[1 - i]; this.ev('warp', { from: p, to: q, car: c }); c.x = q.x; c.y = q.y; c.warp = 1.3; } });
    if (this.turn) { const s = Math.sin(this.turn * dt), k = Math.cos(this.turn * dt), x = c.x; c.x = x * k - c.y * s; c.y = x * s + c.y * k; c.a = wrap(c.a + this.turn * dt); }
    if (this.gust && this.gust.warn <= 0 && !c.boss) { const f = 8.5 / Math.sqrt(c.mod.mass) * dt; c.vx += Math.cos(this.gust.a) * f; c.vy += Math.sin(this.gust.a) * f; }
    const r = Math.hypot(c.x, c.y);
    if (g.gaps && r < this.R + 0.4 && !(this.inGap(Math.atan2(c.y, c.x)) && !(c.boss && !c.dizzy) && !(c.safe > 0))) { const v = wall(c, this.R, 0.95); if (v > 1.5) this.ev('jelly', { car: c, a: Math.atan2(c.y, c.x), power: v }); return; }
    if (!g.gaps) rim(c, this.R, dt);
    if (r > this.R) { if (c.safe > 0 || (c.boss && !(c.dizzy > 0))) { c.x *= (this.R - 0.1) / r; c.y *= (this.R - 0.1) / r; c.vx *= 0.3; c.vy *= 0.3; } else this.fall(c); }
  }

  surprises(dt) {
    const g = this.rink, sh = g.shrink;
    if (sh) {
      const next = sh.from + this.stage * sh.every, to = Math.max(sh.min, this.R - sh.by);
      this.warnTo = this.rinkT > next - 2 && this.R > sh.min ? to : this.R;
      if (this.rinkT > next && this.R > sh.min) { this.stage++; this.ev('crumble', { from: this.R, to }); this.R = this.warnTo = to; }
    }
    if (g.gaps) { this.gapA += (g.gapSpin || 0) * dt; if (this.rinkT > 45 && this.kind === 'last') this.gapHalf = Math.min(TAU / g.gaps / 2 + 0.01, GAP + (this.rinkT - 45) * 0.012); }
    if (g.turnFlip && Math.floor(this.rinkT / g.turnFlip) !== Math.floor((this.rinkT - dt) / g.turnFlip)) { this.turn = -this.turn; this.ev('flip', { turn: this.turn }); }
    this.spin += this.turn * dt;
    if (g.rocks && (this.rockT -= dt) <= 0) { this.rockT = g.rocks * (0.8 + this.rng() * 0.4); const t = this.rng() < 0.4 && !this.me.out ? [this.me.x, this.me.y] : this.spot(0.8, 0); this.rock(t[0], t[1]); }
    if (g.gusts) {
      if (this.gust) { if (this.gust.warn > 0) { if ((this.gust.warn -= dt) <= 0) this.ev('gust', { a: this.gust.a }); } else if ((this.gust.t -= dt) <= 0) this.gust = null; }
      else if ((this.gustT -= dt) <= 0) { this.gustT = g.gusts; this.blow(1.8); }
    }
  }
  rock(x, y, warn = 1.5, r = 1.5) { this.rocks.push({ x, y, warn, max: warn, r }); this.ev('watch', { x, y }); }
  blow(t) { this.gust = { a: this.rng() * TAU, warn: 1.5, t }; this.ev('windy', { a: this.gust.a }); }

  things(dt) {
    const live = this.cars.filter((c) => !c.out);
    for (const k of this.rocks) if ((k.warn -= dt) <= 0) {
      k.done = true; this.ev('rock', { x: k.x, y: k.y, r: k.r });
      for (const c of live) { const dx = c.x - k.x, dy = c.y - k.y, d = Math.hypot(dx, dy); if (d < k.r + 0.4 && !c.boss && !(c.safe > 0)) { const a = d > 0.2 ? Math.atan2(dy, dx) : this.rng() * TAU; c.vx = Math.cos(a) * 8; c.vy = Math.sin(a) * 8; c.stun = 0.55; } }
    }
    this.rocks = this.rocks.filter((k) => !k.done);
    for (const s of this.soaps) { s.t -= dt; for (const c of live) if (c !== s.by && !c.boss && !(c.safe > 0) && !(s.by.team && s.by.team === c.team) && Math.hypot(c.x - s.x, c.y - s.y) < s.r && !c.soapT) { c.stun = 1; c.vx *= 1.5; c.vy *= 1.5; c.soapT = 1.6; if (c.hitT > 1) { c.hitBy = s.by; c.hitT = 0; } this.ev('slip', { car: c }); } }
    for (const c of live) if (c.soapT) c.soapT = Math.max(0, c.soapT - dt);
    this.soaps = this.soaps.filter((s) => s.t > 0);
    for (const b of this.balls) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.t += dt; if (Math.hypot(b.x, b.y) > this.R + 0.5) { b.done = true; continue; }
      for (const c of live) if (!c.boss && !(c.safe > 0) && Math.hypot(c.x - b.x, c.y - b.y) < radius(c) + 0.5) { const sp = Math.hypot(b.vx, b.vy); c.vx += (b.vx / sp) * 6.5 / c.mod.mass; c.vy += (b.vy / sp) * 6.5 / c.mod.mass; c.hitBy = this.boss; c.hitT = 0; b.done = true; this.ev('ball', { x: b.x, y: b.y, car: c }); break; }
    }
    this.balls = this.balls.filter((b) => !b.done);
    for (const w of this.waves) {
      w.r += w.v * dt; if (w.r > w.max) { w.done = true; continue; }
      for (const c of live) if (!c.boss && !w.hit.has(c) && !(c.safe > 0)) { const d = Math.hypot(c.x - w.x, c.y - w.y); if (Math.abs(d - w.r) < 0.55) { const a = Math.atan2(c.y - w.y, c.x - w.x); if (Math.abs(wrap(a - w.gap)) < w.half) continue; w.hit.add(c); c.vx += Math.cos(a) * w.push / c.mod.mass; c.vy += Math.sin(a) * w.push / c.mod.mass; c.hitBy = this.boss; c.hitT = 0; this.ev('waved', { car: c }); } }
    }
    this.waves = this.waves.filter((w) => !w.done);
    if ((this.boxT -= dt) <= 0) { this.boxT = 6.5 + this.rng() * 3; if (this.boxes.length < 2) { const [x, y] = this.spot(0.7); this.boxes.push({ x, y, t: 0 }); this.ev('box', { x, y }); } }
    const lim = this.R - 0.8, inside = (p) => Math.hypot(p.x, p.y) < lim;
    this.boxes = this.boxes.filter((b) => {
      b.t += dt; if (!inside(b)) return false;
      const c = live.find((q) => !q.boss && Math.hypot(q.x - b.x, q.y - b.y) < radius(q) + 0.6); if (!c) return true;
      const list = c.me ? (this.kind === 'boss' ? ['big', 'glove', 'bubble', 'rocket'] : ['big', 'glove', 'soap', 'bubble', 'rocket', 'freeze']) : ['big', 'soap', 'rocket'];
      this.give(c, list[Math.floor(this.rng() * list.length)]); return false;
    });
    if (this.kind === 'stars') {
      if ((this.starT -= dt) <= 0) { this.starT = 1.5; if (this.stars.length < 4) { const [x, y] = this.spot(0.78, 1.8); this.stars.push({ x, y, t: 0 }); } }
      this.stars = this.stars.filter((s) => { s.t += dt; if (!inside(s)) return false; const c = live.find((q) => Math.hypot(q.x - s.x, q.y - s.y) < radius(q) + 0.45); if (!c) return true; c.stars++; this.ev('star', { car: c, x: s.x, y: s.y }); return false; });
    }
    if (this.kind === 'crown') {
      if (this.crownFree > 0) this.crownFree -= dt;
      else if (!this.crownBy) { const c = live.find((q) => Math.hypot(q.x - this.crown.x, q.y - this.crown.y) < radius(q) + 0.5); if (c) { this.crownBy = c; c.crown = 1; this.ev('crown', { car: c }); } }
      if (this.crownBy) { const c = this.crownBy; c.crownT = (c.crownT || 0) + dt * (c.me ? 1 : 0.8); }
    }
  }

  bossTurn(c, dt) {
    const d = c.boss, m = this.me, i = { aim: null, thr: 0, boost: false }, tx = m.x - c.x, ty = m.y - c.y, dist = Math.hypot(tx, ty), slow = 1 + this.help * 0.12;
    c.stT -= dt; const angry = 1 - 0.14 * (c.max - c.hearts);
    if (c.dizzy > 0) { c.st = 'dizzy'; return i; }
    if (c.st === 'dizzy') { c.st = 'rest'; c.stT = 1; }
    if (c.st === 'rest') { // trundle after the player, not too close to the edge
      const near = Math.hypot(c.x, c.y) > this.R - 3; i.aim = near ? Math.atan2(-c.y, -c.x) : Math.atan2(ty, tx); i.thr = dist > 3 || near ? 0.32 : 0;
      if (c.stT <= 0 && !m.out) { const combo = d.combos[c.combo % d.combos.length]; c.now = combo[c.move]; c.st = 'ready'; c.stT = c.tell = { charge: 0.95, triple: 0.8, wave: 1, slam: 0.4, balls: 0.7, rocks: 0.7, gust: 0.7, call: 0.7 }[c.now] * slow * angry * c.tellK; c.left = c.now === 'triple' ? 3 : 1; c.aimAt = Math.atan2(ty, tx); this.ev('tell', { car: c, move: c.now }); }
    } else if (c.st === 'ready') {
      if (c.stT > 0.32) c.aimAt = Math.atan2(ty, tx);
      c.a = wrap(c.a + clamp(wrap(c.aimAt - c.a), -6 * dt, 6 * dt)); c.vx *= 0.9; c.vy *= 0.9;
      if (c.stT <= 0) this.bossDo(c);
    } else if (c.st === 'dash') {
      c.vx = Math.cos(c.a) * c.dash; c.vy = Math.sin(c.a) * c.dash; const r = Math.hypot(c.x, c.y);
      if (c.stT <= 0 || (r > this.R - 1.9 && c.x * c.vx + c.y * c.vy > 0)) { c.vx *= 0.15; c.vy *= 0.15; this.ev('skid', { car: c }); if (--c.left > 0) { c.st = 'ready'; c.stT = c.tell = 0.62 * slow * c.tellK; } else this.bossNext(c); }
    } else if (c.st === 'jump') {
      c.vx = c.vy = 0; const u = clamp(1 - c.stT / 1.05, 0, 1); c.lift = Math.sin(u * Math.PI); c.x += (c.to[0] - c.x) * Math.min(1, dt * 5); c.y += (c.to[1] - c.y) * Math.min(1, dt * 5);
      if (c.stT <= 0) { c.lift = 0; c.x = c.to[0]; c.y = c.to[1]; this.ev('slam', { x: c.x, y: c.y }); if (!m.out && !(m.safe > 0)) { const a = Math.atan2(m.y - c.y, m.x - c.x), q = Math.hypot(m.x - c.x, m.y - c.y); if (q < 3.3) { m.vx += Math.cos(a) * 10 / m.mod.mass; m.vy += Math.sin(a) * 10 / m.mod.mass; m.hitBy = c; m.hitT = 0; } } this.bossNext(c); }
    } else if (c.st === 'busy' && c.stT <= 0) this.bossNext(c);
    return i;
  }
  bossNext(c) {
    const combo = c.boss.combos[c.combo % c.boss.combos.length]; c.move++;
    if (c.move >= combo.length) { c.move = 0; c.combo++; c.dizzy = c.boss.dizzy + this.help * 0.4; c.st = 'dizzy'; this.ev('dizzy', { car: c }); } else { c.st = 'rest'; c.stT = 0.6; }
  }
  bossDo(c) {
    const m = this.me, k = c.now, busy = (t) => { c.st = 'busy'; c.stT = t; };
    this.ev('move', { car: c, move: k });
    if (k === 'charge' || k === 'triple') { c.st = 'dash'; c.stT = 1.1; }
    else if (k === 'wave') { this.waves.push({ x: c.x, y: c.y, r: 1.2, v: 6, max: this.R * 2, push: 7.5, hit: new Set(), gap: Math.atan2(m.y - c.y, m.x - c.x) + (this.rng() < 0.5 ? 1 : -1) * 0.75, half: 0.42 }); busy(1.5); }
    else if (k === 'slam') { const r = Math.hypot(m.x, m.y), s = Math.min(1, (this.R - 2.2) / (r || 1)); c.to = [m.x * s, m.y * s]; c.st = 'jump'; c.stT = 1.05; }
    else if (k === 'balls') { const a = Math.atan2(m.y - c.y, m.x - c.x), n = 3 + (c.max - c.hearts) * 2; for (let q = 0; q < n; q++) { const g = a + (q - (n - 1) / 2) * 0.42; this.balls.push({ x: c.x + Math.cos(g) * 1.6, y: c.y + Math.sin(g) * 1.6, vx: Math.cos(g) * 6, vy: Math.sin(g) * 6, t: 0 }); } busy(1.2); }
    else if (k === 'rocks') { this.rock(m.x, m.y, 1.4); for (let q = 0; q < 4; q++) { const [x, y] = this.spot(0.8, 0); this.rock(x, y, 1.6 + q * 0.25); } busy(2.6); }
    else if (k === 'gust') { this.blow(1.7); this.gust.a = Math.atan2(m.y - c.y, m.x - c.x); this.gustOnce = 1; busy(3.2); }
    else { const live = this.cars.filter((q) => q.minion && !q.out).length; for (let q = live; q < 2; q++) { const b = this.rival(q, this.skill * 0.6); b.minion = true; this.put(b, 1); } busy(1); }
  }

  judge(dt) {
    if (this.kind === 'boss' && !this.rink.gusts && this.gust) { if (this.gust.warn > 0) { if ((this.gust.warn -= dt) <= 0) this.ev('gust', { a: this.gust.a }); } else if ((this.gust.t -= dt) <= 0) this.gust = null; }
    const me = this.me, end = (won, why) => { if (!this.over) { this.over = { won, why }; this.ev(won ? 'win' : 'lose', { why }); } }, foes = this.cars.filter((c) => c !== me && !c.gone && !(me.team && c.team === me.team));
    if (this.timeLeft > 0) this.timeLeft = Math.max(0, this.timeLeft - dt);
    const timeUp = this.def.time && this.timeLeft <= 0;
    if (this.kind === 'boss') { if (this.boss.hearts <= 0 && this.boss.outT > 0.9) end(true, 'boss'); else if (me.lives < 0 && me.outT > 0.9) end(false, 'out'); return; }
    if (this.kind === 'ko') { if (me.kos >= this.goal) end(true, 'ko'); else if (timeUp) end(false, 'time'); return; }
    if (this.kind === 'stars') { const best = Math.max(0, ...foes.map((c) => c.stars)); if (me.stars >= this.goal) end(true, 'stars'); else if (best >= this.goal) end(false, 'stars'); else if (timeUp) end(me.stars >= best && me.stars > 0, 'time'); return; }
    if (this.kind === 'crown') { const best = Math.max(0, ...foes.map((c) => c.crownT || 0)), mine = me.crownT || 0; if (mine >= this.goal) end(true, 'crown'); else if (best >= this.goal) end(false, 'crown'); else if (timeUp) end(mine >= best && mine > 0, 'time'); return; }
    if (this.kind === 'endless') {
      this.cars = this.cars.filter((c) => !c.gone || c.outT < 1.6);
      const want = Math.min(8, 3 + Math.floor(this.t / 25)); this.moreT = (this.moreT || 0) - dt;
      if (foes.length < want && this.moreT <= 0) { this.moreT = 0.9; const c = this.rival(this.nextId, clamp(0.1 + this.t / 260, 0, 0.85)); this.put(c, 0.8); }
      if (me.lives < 0 && me.outT > 0.9) end(false, 'out');
      return;
    }
    if (!foes.some((c) => !c.out || c.outT < 0.7) && !(me.out && me.lives < 0 && this.kind === 'last')) end(true, 'last');
    else if (me.lives < 0 && me.outT > 0.9 && !(this.kind === 'team' && this.mates().length && this.watch)) end(false, 'out');
    else if (this.kind === 'team' && this.watch && me.lives < 0 && !this.mates().length) end(false, 'team');
  }
  mates() { return this.cars.filter((c) => c !== this.me && c.team === 1 && !c.gone); }
  /** Which stars were earned: 1 won, 2 enough splashes (or time to spare), 4 hardly ever fell in. */
  bits() { if (!this.over?.won) return 0; const b = this.def, m = this.me; return 1 | ((b.spare ? this.timeLeft >= b.spare : m.kos >= b.bumps) ? 2 : 0) | (m.falls <= this.maySlip() ? 4 : 0); }
  /** How many falls the third star allows: battles where everyone keeps coming back allow one. */
  maySlip() { return this.kind === 'last' || this.kind === 'team' ? 0 : 1; }
  cdFrac() { return 1 - clamp(this.me.cd / (BOOST_CD * this.me.mod.wait), 0, 1); }
}
