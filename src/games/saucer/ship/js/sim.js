/**
 * One flight, with no page and no drawing: the saucers, the beam, everything being lifted, dropped and landed on, the animals, the traffic, the
 * torches and a rival. Hover to Abduct's rules and feel (IsaacSuo, MIT: slow down and the beam comes on; heavy things fall if you fly off too soon; quick grabs
 * chain up to five times the points); the rivals, torches, golden ones, shopping lists, Sky Rush and Mega Beam are the hub's.
 * stage.js draws it; scripts/saucer-play.mjs plays it.
 */
import * as THREE from 'three';
import { BULK_TIERS, DROP_QUIPS, KINDS, LANDING_QUIPS } from './things.js';
import { HALF, ROAD_HALF, floorAt, layOut } from './places.js';
import { sizeOf } from './models.js';

export const STEP = 1 / 60;
export const HEIGHT = 11.5;
const DRAG = 1.4, ON = 2.2, OFF = 3.6, WARM = 0.25, BELLY = 1.15, GRAVITY = 24;
const LIFT = { light: 7.5, medium: 4.4, heavy: 2.6, huge: 1.5 };
/** How long a thing hangs on with the beam off. Light things never fall. */
const HANG = { light: Infinity, medium: 0.9, heavy: 0.35, huge: 0.15 };
const SPRING = { light: [16, 3], medium: [20, 6], heavy: [30, 10], huge: [40, 14] };
export const WEIGHT = { light: 0.05, medium: 0.25, heavy: 0.55, huge: 1 };
export const COMBO_TIME = 3.5, COMBO_MAX = 5;
const CAR_SPEED = 8;
/** Seconds of the Mega Beam and of a second chance. */
export const MEGA_TIME = 8, MORE_TIME = 15, RUSH_MORE = 20, RUSH_CLOCK = 45, RUSH_START = 35;
const RUSH_TIME = { light: 0.55, medium: 1.3, heavy: 3, huge: 5.5 };

const rand = (a, b) => a + (b - a) * Math.random();
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const UP = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3(), q1 = new THREE.Quaternion(), e1 = new THREE.Euler();

const saucer = (stats, x, z, o = {}) => ({ pos: new THREE.Vector3(x, HEIGHT, z), vel: new THREE.Vector3(), lean: { x: 0, y: 0 }, in: { x: 0, y: 0 }, speed: 0, stats, on: false, beam: 0, ready: false, jam: 0, safe: 0, seen: 0, score: 0, chain: 0, chainT: 0, haul: 0, most: 0, grabs: 0, drops: 0, got: {}, hop: 0, ...o });

export class Flight {
  /** `goal`: { type: 'score' | 'list' | 'rival' | 'rush' | 'show', … } (missions.js). `rival`: { key, trick, stats }. `auto`: it flies itself (behind the menu). `on(type, data)`: what happened. */
  constructor({ place, seed = 1, stats, goal, seconds = 60, torches = 0, rival = null, auto = false, on = () => {} }) {
    Object.assign(this, { n: place, goal, on, t: 0, rt: 0, left: goal.type === 'rush' ? RUSH_START : seconds, mega: 0, shake: 0, phase: 'ready', readyT: 3, count: 4, rescued: false, met: false, endT: 0, lastQuip: -9, quipRank: 0, best: null, bestPts: 0, auto });
    const lay = layOut(place, seed);
    Object.assign(this, { place: lay.place, road: lay.road, regions: lay.regions, inside: lay.inside });
    this.you = saucer(stats, 0, 30);
    this.saucers = [this.you];
    if (auto) { Object.assign(this.you, { skill: 0.9, plan: null, dwell: 0 }); this.phase = 'play'; }
    if (rival) { this.rival = saucer(rival.stats, 18, -10, { key: rival.key, trick: rival.trick, skill: rival.skill, plan: null, thinkT: 0, dwell: 0 }); this.saucers.push(this.rival); }
    this.props = lay.items.map((it) => this.prop(it));
    this.solids = this.props.filter((p) => !p.def.scenery);
    this.walkers = this.props.filter((p) => p.penHome);
    this.birds = this.props.filter((p) => p.flyHome);
    this.cars = this.props.filter((p) => p.lane !== null);
    this.active = [];
    this.torches = Array.from({ length: torches }, () => this.torch());
  }

  prop(it) {
    const d = sizeOf(it.model), base = it.scale ?? 1;
    const p = {
      ...it, def: KINDS[it.kind], base, r: d.r * base, h: d.h * base, tall: d.h, home: { x: it.x, z: it.z, rot: it.rot }, pos: new THREE.Vector3(), quat: new THREE.Quaternion(), vel: new THREE.Vector3(), scale: base,
      state: 'idle', by: null, y0: 0, ox: 0, oz: 0, strain: 0, up: 0, axis: new THREE.Vector3(), angle: 0, spin: 0, phase: Math.random() * 6.28, quat0: new THREE.Quaternion(), turn: new THREE.Vector3(), bounces: 0, hit: false, sq: 0,
      settleT: 0, settleTo: new THREE.Quaternion(), penHome: it.pen ?? null, pen: it.pen ?? null, wait: rand(0, 3), tx: it.x, tz: it.z, walk: rand(0.6, 1.2) * (it.pen?.slow ?? 1), flyHome: it.fly ?? null, fly: it.fly ?? null, flyA: Math.random() * 6.28,
      lane: it.lane ?? null, s: it.s ?? 0, go: CAR_SPEED, stopT: 0, onRoad: (it.lane ?? null) !== null, fell: false, goneT: 0, tired: 0, dirty: true,
    };
    p.pos.set(it.x, this.floor(it.x, it.z), it.z);
    if (p.fly) p.pos.y += p.fly.h;
    p.quat.setFromAxisAngle(UP, it.rot);
    if (p.lane !== null) this.drive(p);
    return p;
  }
  torch() { return { x: 0, z: 0, r: 5.2, cx: rand(-34, 34), cz: rand(-34, 26), rx: rand(12, 30), rz: rand(12, 26), a: Math.random() * 6.28, w: rand(0.16, 0.26) * (Math.random() < 0.5 ? 1 : -1), on: 0 }; }
  floor(x, z) { return floorAt(this.place, x, z); }
  /** The beam's reach now. */
  reach(s = this.you) { return s.stats.beam * (s === this.you && this.mega > 0 ? 1.6 : 1); }
  get playing() { return this.phase === 'play'; }
  mult(s = this.you) { return Math.min(COMBO_MAX, 1 + Math.floor(s.chain / 2)); }

  // -------------------------------------------------------------- the clock and the goal
  step(dt, input = null) {
    this.t += dt;
    if (this.phase === 'ready') {
      this.readyT -= dt;
      const n = Math.ceil(this.readyT);
      if (n < this.count && n > 0) { this.count = n; this.on('count', n); }
      if (this.readyT <= 0) { this.phase = 'play'; this.on('go'); }
    } else if (this.phase === 'play') this.clock(dt);
    else if (this.phase === 'met') { this.endT += dt; if (this.endT > 1.6) this.finish(); }
    const { you } = this;
    if (input) { you.in.x = input.x; you.in.y = input.y; } else { you.in.x = 0; you.in.y = 0; }
    if (this.mega > 0) this.mega = Math.max(0, this.mega - dt);
    for (const s of this.saucers) {
      if (s !== you || this.auto) this.think(s, dt);
      this.fly(s, dt);
      this.beam(s, dt);
      if (s.chainT > 0 && (s.chainT -= dt) <= 0) s.chain = 0;
    }
    if (this.rival) this.bump();
    this.shine(dt);
    this.lifts(dt);
    this.walk(dt);
    this.traffic(dt);
    for (const p of this.solids) if (p.sq > 0) { p.sq = Math.max(0, p.sq - dt); p.dirty = true; }
    if (this.goal.type === 'rush' || this.auto) this.grow(dt);
    this.shake = Math.max(0, this.shake - dt * 1.4);
  }
  clock(dt) {
    this.rt += dt;
    const before = Math.ceil(this.left);
    this.left -= dt;
    if (Math.ceil(this.left) !== before && this.left <= 10 && this.left > 0) this.on('tick', before - 1);
    if (this.goal.type === 'rush' && this.torches.length < Math.min(5, Math.floor(this.rt / 40))) { this.torches.push(this.torch()); this.on('torch'); }
    if (this.left > 0) return;
    this.left = 0;
    this.phase = 'timeup';
    this.on('timeup', { pass: this.passed() });
  }
  passed() {
    const { goal, you } = this;
    if (goal.type === 'score') return you.score >= goal.target;
    if (goal.type === 'list') return this.needs().length === 0;
    if (goal.type === 'rival') return you.score > this.rival.score;
    return false;
  }
  /** What the shopping list still wants: [[kind, how many]]. */
  needs() { return this.goal.type === 'list' ? Object.entries(this.goal.list).map(([k, n]) => [k, n - (this.you.got[k] ?? 0)]).filter(([, n]) => n > 0) : []; }
  /** The second chance: more time on the clock. */
  more() { this.left += this.goal.type === 'rush' ? RUSH_MORE : MORE_TIME; this.rescued = true; this.phase = 'play'; }
  giveMega() { this.mega = MEGA_TIME; this.you.jam = 0; }
  finish() { if (this.phase === 'over') return; this.phase = 'over'; this.on('over', this.result()); }
  result() {
    const { goal, you } = this, pass = this.passed();
    const star = pass && (goal.type === 'score' ? you.score >= goal.star : goal.type === 'list' ? this.left >= goal.quick : you.score >= this.rival?.score + goal.by);
    return { pass, star: !!star, score: you.score, rival: this.rival?.score ?? 0, left: this.left, grabs: you.grabs, most: you.most, best: this.best, bestPts: this.bestPts, time: this.rt };
  }
  /** Points and calls belong to someone still flying. */
  say(text, mood = '', rank = 1) { if (this.t - this.lastQuip < 1.1 && rank < this.quipRank) return; this.lastQuip = this.t; this.quipRank = rank; this.on('say', { text, mood }); }

  // -------------------------------------------------------------- flying
  fly(s, dt) {
    const k = Math.min(1, dt * 8), still = this.phase === 'ready' || this.phase === 'over' || this.phase === 'timeup';
    let { x, y } = s.in;
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    if (m < 0.12 || still || s.jam > 1.4) x = y = 0;
    s.lean.x += (x - s.lean.x) * k; s.lean.y += (y - s.lean.y) * k;
    const push = s.stats.push * dt;
    s.vel.x += s.lean.x * push; s.vel.z -= s.lean.y * push;
    const l = Math.hypot(x, y), drag = DRAG + (l < 0.1 ? s.stats.brake : 0);
    s.vel.multiplyScalar(Math.exp(-drag * dt));
    if (l < 0.1) { const v = s.vel.length(); if (v > 0) s.vel.multiplyScalar(Math.max(0, v - 1.4 * dt) / v); }
    for (const a of ['x', 'z']) { const over = Math.abs(s.pos[a]) - (HALF - 4); if (over > 0) s.vel[a] -= Math.sign(s.pos[a]) * over * 12 * dt; }
    s.pos.addScaledVector(s.vel, dt);
    s.speed = s.vel.length();
    if (s.jam > 0) { s.jam -= dt; if (s.jam <= 0) s.safe = 1.6; } else if (s.safe > 0) s.safe -= dt;
    s.hop = Math.max(0, s.hop - dt * 2.5);
  }
  beam(s, dt) {
    const mega = s === this.you && this.mega > 0, can = this.playing || this.phase === 'met';
    const was = s.ready;
    s.on = can && s.jam <= 0 && (mega || s.speed < (s.on ? OFF : ON)) && ((s === this.you && !this.auto) || s.dwell > 0);
    s.beam = clamp(s.beam + (s.on ? dt / WARM : -dt / 0.12), 0, 1);
    s.ready = s.on && s.beam >= 1;
    if (s.ready && !was) s.haul = 0;
    if (!s.ready || this.phase === 'ready') return;
    const r = this.reach(s), r2 = r * r;
    for (const p of this.props) {
      if (p.state !== 'idle') continue;
      const dx = p.pos.x - s.pos.x, dz = p.pos.z - s.pos.z;
      if (dx * dx + dz * dz < r2) this.lift(p, s);
    }
  }
  /** Torches: get caught in one and the beam goes out for a moment. */
  shine(dt) {
    const { you } = this;
    let lit = false;
    for (const l of this.torches) {
      l.a += l.w * dt;
      l.x = clamp(l.cx + Math.cos(l.a) * l.rx, -HALF, HALF); l.z = clamp(l.cz + Math.sin(l.a) * l.rz, -HALF, HALF);
      l.on = Math.hypot(l.x - you.pos.x, l.z - you.pos.z) < l.r ? 1 : 0;
      if (l.on) lit = true;
    }
    if (!lit || this.phase !== 'play' || this.mega > 0 || you.jam > 0 || you.safe > 0) { you.seen = Math.max(0, you.seen - dt * 2); return; }
    you.seen += dt;
    if (you.seen < 0.7) return;
    you.seen = 0;
    this.stun(you, 1.8);
    this.say('SPOTTED! BEAM JAMMED!', 'sad', 3);
    this.on('caught');
  }
  stun(s, secs) { s.jam = secs; s.chain = 0; s.chainT = 0; for (const p of this.active) if (p.state === 'lift' && p.by === s) this.drop(p, true); }
  /** Two saucers meet: both bounce, and the faster one shakes the other's loot loose. */
  bump() {
    const { you, rival } = this, dx = rival.pos.x - you.pos.x, dz = rival.pos.z - you.pos.z, d = Math.hypot(dx, dz) || 1;
    if (d > 5.8) return;
    const nx = dx / d, nz = dz / d, mine = you.vel.x * nx + you.vel.z * nz, its = -(rival.vel.x * nx + rival.vel.z * nz);
    if (mine + its < 1) { const gap = (5.8 - d) * 3; rival.vel.x += nx * gap * 0.3; rival.vel.z += nz * gap * 0.3; return; }
    const hit = mine + its;
    you.vel.x -= nx * hit * 0.8; you.vel.z -= nz * hit * 0.8; rival.vel.x += nx * hit * 1.1; rival.vel.z += nz * hit * 1.1;
    this.shake = Math.min(1, this.shake + 0.35);
    if (mine > 6 && mine >= its && rival.jam <= 0 && rival.safe <= 0) { this.stun(rival, 2.4); rival.plan = null; rival.dwell = 0; this.on('bump', { won: true }); }
    else if (its > 6 && (rival.trick === 'bump' || rival.trick === 'all') && you.jam <= 0 && you.safe <= 0 && this.mega <= 0) { this.stun(you, 1); this.on('bump', { won: false }); } else this.on('bump', {});
  }

  // -------------------------------------------------------------- the rival
  /** The best spots to stop at for saucer `s`: [{ x, z, worth }], best first. `want(p)`: what each thing is worth to it. */
  spots(s, want, count = 6) {
    const r = this.reach(s) * 0.9, list = [], cells = new Map(), key = (x, z) => `${Math.floor(x / r)},${Math.floor(z / r)}`;
    const about = [];
    for (const p of this.solids) { if (p.state !== 'idle') continue; const v = want(p); if (v <= 0) continue; about.push([p, v]); const k = key(p.pos.x, p.pos.z); (cells.get(k) ?? cells.set(k, []).get(k)).push([p, v]); }
    for (const [p] of about) {
      const cx = Math.floor(p.pos.x / r), cz = Math.floor(p.pos.z / r);
      let sum = 0, slow = 0;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [o, v] of cells.get(`${cx + i},${cz + j}`) ?? []) if (Math.hypot(o.pos.x - p.pos.x, o.pos.z - p.pos.z) < r) { sum += v; slow = Math.max(slow, 10 / (LIFT[o.def.cls] * (o.def.mul ?? 1) * s.stats.lift)); }
      const far = Math.hypot(p.pos.x - s.pos.x, p.pos.z - s.pos.z);
      list.push({ x: p.pos.x, z: p.pos.z, worth: sum / (1.6 + far / (s.stats.push / DRAG) + slow), p, slow });
    }
    return list.sort((a, b) => b.worth - a.worth).slice(0, count);
  }
  think(s, dt) {
    s.in.x = s.in.y = 0;
    if (this.phase !== 'play' || s.jam > 0) return;
    if (!s.plan) {
      const { you } = this, near = s.trick === 'sneak' || s.trick === 'all';
      const best = this.spots(s, (p) => (p.kind === 'golden' ? 0 : p.def.value) * (near && Math.hypot(p.pos.x - you.pos.x, p.pos.z - you.pos.z) < 14 ? 1.7 : 1) * (p.def.cls === 'huge' ? 0.5 : 1), 8);
      if (!best.length) return;
      s.plan = best[Math.min(best.length - 1, Math.floor(Math.random() ** 1.5 * (1 - s.skill) * 9))];
      s.plan.wait = 0; s.dwell = 0;
    }
    const { plan } = s, dx = plan.x - s.pos.x, dz = plan.z - s.pos.z, d = Math.hypot(dx, dz);
    if (s.dwell > 0) {
      s.dwell -= dt;
      if (s.dwell <= 0 || (s.ready && plan.wait > 0.6 && !this.active.some((p) => p.by === s && p.state === 'lift'))) { s.dwell = 0; s.plan = null; }
      plan.wait += dt;
      return;
    }
    if (d < 1.6 && s.speed < 3) { s.dwell = Math.min(8.5, plan.slow + 1.6); return; }
    const aim = d > s.speed * 0.42 + 0.8;
    if (aim) { s.in.x = dx / d; s.in.y = -dz / d; }
    if ((plan.wait += dt) > 9) s.plan = null;
  }

  // -------------------------------------------------------------- up, down and splat
  lift(p, s) {
    Object.assign(p, { state: 'lift', by: s, y0: p.pos.y, ox: p.pos.x - s.pos.x, oz: p.pos.z - s.pos.z, strain: 0, up: LIFT[p.def.cls] * (p.def.mul ?? 1) * rand(0.9, 1.1), angle: 0, onRoad: false, pen: null, fly: null });
    p.vel.set(0, 0, 0);
    p.axis.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize();
    p.spin = p.def.cls === 'light' ? rand(2, 4.5) : p.def.cls === 'medium' ? rand(0.8, 1.8) : 0;
    p.quat0.copy(p.quat);
    this.active.push(p);
    if (p.kind === 'golden' && s === this.you) this.on('golden');
  }
  lifts(dt) {
    let w = 0;
    for (const p of [...this.active]) {
      if (p.state === 'lift') this.rise(p, dt); else if (p.state === 'fall') this.fall(p, dt); else if (p.state === 'settle') this.settle(p, dt);
      if (p.state === 'lift' || p.state === 'fall' || p.state === 'settle') this.active[w++] = p;
    }
    this.active.length = w;
  }
  rise(p, dt) {
    const s = p.by, { cls } = p.def, on = s.ready, mega = s === this.you && this.mega > 0;
    if (on) p.strain = Math.max(0, p.strain - dt * 2);
    else if (cls !== 'light' && (p.strain += dt) >= HANG[cls] * s.stats.grip) { this.drop(p); return; }
    const top = s.pos.y - BELLY;
    if (on || cls === 'light') p.pos.y += p.up * s.stats.lift * (mega ? 2.5 : 1) * dt;
    const u = clamp((p.pos.y - p.y0) / Math.max(0.01, top - p.y0), 0, 1);
    // A spring towards a spiral into the middle of the beam: the lag is what makes things sway.
    const inward = (1 - u) ** 0.7, c = Math.cos(u * 2.4), sn = Math.sin(u * 2.4), tx = s.pos.x + (p.ox * c - p.oz * sn) * inward, tz = s.pos.z + (p.ox * sn + p.oz * c) * inward, [K, D] = SPRING[cls];
    p.vel.x += (K * (tx - p.pos.x) - D * p.vel.x) * dt; p.vel.z += (K * (tz - p.pos.z) - D * p.vel.z) * dt;
    p.pos.x += p.vel.x * dt; p.pos.z += p.vel.z * dt;
    // Things shrink near the hatch, so even a barn fits.
    p.scale = p.base * clamp((top + 0.2 - p.pos.y) / p.tall, 0.1, 1) * (u > 0.92 ? 1 - ((u - 0.92) / 0.08) * 0.75 : 1);
    const wob = cls === 'huge' ? 0.035 : cls === 'heavy' ? 0.06 : 0.1;
    e1.set(clamp((tz - p.pos.z) * 0.07, -0.6, 0.6) + Math.sin(this.t * 2.3 + p.phase) * wob, 0, clamp(-(tx - p.pos.x) * 0.07, -0.6, 0.6) + Math.sin(this.t * 1.9 + p.phase * 2) * wob);
    p.quat.setFromEuler(e1);
    if (p.spin) { p.angle += p.spin * dt; p.quat.multiply(q1.setFromAxisAngle(p.axis, p.angle)); }
    p.quat.multiply(p.quat0);
    p.dirty = true;
    if (u >= 1) this.grab(p, s);
  }
  drop(p, all = false) {
    const s = p.by, k = { light: 4, medium: 3, heavy: 1.5, huge: 0.7 }[p.def.cls];
    p.state = 'fall'; p.bounces = 2; p.hit = false;
    p.vel.set(s.vel.x * 0.7 + p.vel.x * 0.3, 1.2, s.vel.z * 0.7 + p.vel.z * 0.3);
    p.turn.set(rand(-k, k), rand(-k, k), rand(-k, k));
    if (s !== this.you) return;
    s.drops++;
    if (all) return;
    s.chain = 0; s.chainT = 0;
    this.say(pick(DROP_QUIPS), 'sad', 2);
    this.on('drop');
  }
  fall(p, dt) {
    p.vel.y -= GRAVITY * dt;
    p.pos.addScaledVector(p.vel, dt);
    p.scale += (p.base - p.scale) * Math.min(1, dt * 7);
    p.quat.premultiply(q1.setFromEuler(e1.set(p.turn.x * dt, p.turn.y * dt, p.turn.z * dt)));
    p.dirty = true;
    if (!p.hit && p.vel.y < 0) for (const v of this.solids) {
      if (v === p || v.state !== 'idle') continue;
      const d = Math.hypot(v.pos.x - p.pos.x, v.pos.z - p.pos.z);
      if (d > (v.r + p.r) * 0.72 || p.pos.y > v.pos.y + v.h || p.pos.y < v.pos.y - 0.5) continue;
      this.land(p, v, d);
      break;
    }
    const lim = HALF - 1;
    p.pos.x = clamp(p.pos.x, -lim, lim); p.pos.z = clamp(p.pos.z, -lim, lim);
    const ground = this.floor(p.pos.x, p.pos.z);
    if (p.pos.y > ground) return;
    p.pos.y = ground;
    const fast = -p.vel.y, w = WEIGHT[p.def.cls];
    if (fast > 4) { this.shake = Math.min(1, this.shake + Math.min(0.6, 0.08 + w * 0.4)); this.on('thud', { w, p, wet: !!this.place.sea && ground <= -0.5 }); }
    if (p.bounces > 0 && fast > 5) { p.bounces--; p.vel.set(p.vel.x * 0.6, fast * 0.3, p.vel.z * 0.6); p.turn.multiplyScalar(0.5); return; }
    p.state = 'settle'; p.settleT = 0; p.scale = p.base;
    e1.setFromQuaternion(p.quat, 'YXZ');
    // Upright-ish, but never quite straight again.
    p.settleTo.setFromEuler(e1.set(rand(-0.07, 0.07), e1.y, rand(-0.07, 0.07), 'YXZ'));
  }
  settle(p, dt) {
    p.settleT += dt / 0.22;
    p.quat.slerp(p.settleTo, Math.min(1, p.settleT));
    p.dirty = true;
    if (p.settleT < 1) return;
    p.state = 'idle'; p.fell = true; p.by = null; p.home.rot = e1.setFromQuaternion(p.quat, 'YXZ').y;
    // Animals shake it off and wander on from where they landed.
    if (p.penHome) { p.pen = { x: clamp(p.pos.x, -60, 60), z: clamp(p.pos.z, -60, 60), hw: 6, hd: 6, slow: p.penHome.slow }; p.wait = 1.2; p.tx = p.pos.x; p.tz = p.pos.z; }
  }
  land(p, v, d) {
    p.hit = true;
    const nx = d > 0.01 ? (p.pos.x - v.pos.x) / d : 1, nz = d > 0.01 ? (p.pos.z - v.pos.z) / d : 0, push = 4 + (v.r + p.r) * 0.9;
    p.vel.set(p.vel.x + nx * push, Math.abs(p.vel.y) * 0.3, p.vel.z + nz * push);
    v.sq = 0.7;
    if (v.lane !== null) v.stopT = 2.5;
    this.shake = Math.min(1, this.shake + 0.2 + WEIGHT[p.def.cls] * 0.3);
    this.on('thud', { w: WEIGHT[p.def.cls], p, v });
    if (this.phase === 'play' && p.by === this.you) this.say(pick(LANDING_QUIPS)(p.def.name.toUpperCase(), v.def.name.toUpperCase()), 'small', 2);
  }
  grab(p, s) {
    p.state = 'gone'; p.scale = 0; p.dirty = true; p.goneT = 0;
    const mine = s === this.you, { def } = p;
    if (this.phase !== 'play' && this.phase !== 'met') return;
    if (def.scenery) { s.score += def.value; if (mine) this.on('nibble'); return; }
    s.chain++; s.chainT = COMBO_TIME; s.grabs++; s.haul++; s.most = Math.max(s.most, s.haul); s.hop = 1;
    s.got[p.kind] = (s.got[p.kind] ?? 0) + 1;
    const mult = this.mult(s), pts = def.value * mult;
    s.score += pts;
    if (!mine) { this.on('stolen', { p, pts }); return; }
    if (pts > this.bestPts) { this.bestPts = pts; this.best = p.kind; }
    if (this.goal.type === 'rush') { const more = RUSH_TIME[p.kind === 'golden' ? 'huge' : def.cls] * Math.max(0.2, 1 - this.rt / 260); this.left = Math.min(RUSH_CLOCK, this.left + more); }
    if (def.value >= 800) this.shake = Math.min(1, this.shake + clamp(0.2 + def.value / 4500, 0.2, 0.7));
    this.on('grab', { p, pts, mult });
    const tier = BULK_TIERS.find(([n]) => n === s.haul);
    if (tier) { s.score += tier[1]; this.say(tier[2], 'big', 3); this.on('bulk', { n: tier[0], pts: tier[1] }); } else if (def.quips.length && (def.value >= 300 || Math.random() < 0.3)) this.say(pick(def.quips), def.value >= 800 ? 'big' : 'small', def.value >= 800 ? 2 : 1);
    if (this.phase !== 'play') return;
    if (this.goal.type === 'list' && this.goal.list[p.kind]) this.on('listed', { kind: p.kind, left: Math.max(0, this.goal.list[p.kind] - s.got[p.kind]) });
    if (!this.met && this.goal.type !== 'rival' && this.passed()) { this.met = true; this.on('met'); if (this.goal.type === 'list') { this.phase = 'met'; this.endT = 0; } }
  }
  /** In Sky Rush things grow back once the saucer has gone. */
  grow(dt) {
    const { you } = this;
    for (const p of this.solids) {
      if (p.state === 'grow') { p.scale = Math.min(p.base, p.scale + dt * 2.5 * p.base); p.dirty = true; if (p.scale >= p.base) p.state = 'idle'; continue; }
      if (p.state !== 'gone' || p.def.cls === 'huge' || (p.goneT += dt) < 13) continue;
      if (Math.hypot(p.home.x - you.pos.x, p.home.z - you.pos.z) < 26 && p.lane === null) continue;
      Object.assign(p, { state: 'grow', scale: 0.02, pen: p.penHome, fly: p.flyHome, fell: false, by: null, tired: 0, tx: p.home.x, tz: p.home.z, onRoad: p.lane !== null });
      p.pos.set(p.home.x, this.floor(p.home.x, p.home.z), p.home.z);
      p.quat.setFromAxisAngle(UP, p.home.rot);
    }
  }

  // -------------------------------------------------------------- the animals, birds, boats and cars
  walk(dt) {
    const { you, t } = this;
    for (const p of this.walkers) {
      if (p.state !== 'idle' || !p.pen) continue;
      let speed = p.walk;
      if (p.flees) {
        // The golden one runs from a saucer, but gets tired.
        const ax = p.pos.x - you.pos.x, az = p.pos.z - you.pos.z, d = Math.hypot(ax, az);
        if (d < 15 && this.phase === 'play') { p.tired = Math.min(5, p.tired + dt); const k = 9 / (d || 1); p.tx = clamp(p.pos.x + ax * k, -62, 62); p.tz = clamp(p.pos.z + az * k, this.place.sea ? -8 : -62, 62); p.wait = 0; speed = 5.6 - p.tired * 0.85; } else p.tired = Math.max(0, p.tired - dt * 0.5);
      }
      const dx = p.tx - p.pos.x, dz = p.tz - p.pos.z, d = Math.hypot(dx, dz);
      if (p.wait > 0) {
        p.wait -= dt;
        if (p.wait <= 0) { p.tx = p.pen.x + rand(-p.pen.hw, p.pen.hw); p.tz = p.pen.z + rand(-p.pen.hd, p.pen.hd); }
        if (p.afloat) this.bob(p);
        continue;
      }
      if (d < 0.25) { p.wait = rand(0.8, 4); continue; }
      p.pos.x += (dx / d) * speed * dt; p.pos.z += (dz / d) * speed * dt;
      const off = Math.atan2(dx, dz) - p.home.rot;
      p.home.rot += Math.atan2(Math.sin(off), Math.cos(off)) * Math.min(1, dt * (p.afloat ? 1 : 5));
      if (p.afloat) { this.bob(p); continue; }
      const w = t * (5 + speed * 5) + p.phase; // A toy-box waddle.
      p.pos.y = this.floor(p.pos.x, p.pos.z) + Math.abs(Math.sin(w)) * 0.1;
      p.quat.setFromEuler(e1.set(0, p.home.rot, Math.sin(w) * 0.09, 'XYZ'));
      p.dirty = true;
    }
    for (const p of this.birds) {
      if (p.state !== 'idle' || !p.fly) continue;
      p.flyA += p.fly.w * dt;
      p.pos.set(p.fly.x + Math.cos(p.flyA) * p.fly.r, p.fly.h + Math.sin(p.flyA * 2.3) * 0.5, p.fly.z + Math.sin(p.flyA) * p.fly.r);
      p.quat.setFromEuler(e1.set(0.1, -p.flyA + Math.PI, 0.35, 'XYZ'));
      p.dirty = true;
    }
  }
  bob(p) { p.pos.y = this.floor(p.pos.x, p.pos.z) - 0.1 + Math.sin(this.t * 1.3 + p.phase) * 0.12; p.quat.setFromEuler(e1.set(Math.sin(this.t * 1.1 + p.phase) * 0.05, p.home.rot, Math.sin(this.t * 0.9 + p.phase) * 0.07, 'XYZ')); p.dirty = true; }
  drive(p) {
    const dir = p.lane ? -1 : 1, a = this.road.at(dir > 0 ? p.s : this.road.length - p.s), hx = a.tx * dir, hz = a.tz * dir;
    const x = a.x + hz * ROAD_HALF * 0.48, z = a.z - hx * ROAD_HALF * 0.48; // On the left: this is New Zealand.
    p.pos.set(x, this.floor(x, z) + 0.09, z);
    p.quat.setFromAxisAngle(UP, Math.atan2(hx, hz));
    p.hx = hx; p.hz = hz; p.dirty = true;
  }
  traffic(dt) {
    if (!this.road) return;
    const L = this.road.length, cars = this.cars.filter((c) => c.onRoad && (c.state === 'idle' || c.state === 'grow'));
    const blocks = this.solids.filter((p) => p.h > 0.5 && ((p.fell && p.state === 'idle') || p.state === 'settle' || ((p.state === 'lift' || p.state === 'fall') && p.pos.y < 3.4 && p.def.cls !== 'light')));
    for (const lane of [0, 1]) {
      const row = cars.filter((c) => c.lane === lane).sort((a, b) => a.s - b.s);
      row.forEach((c, i) => {
        let limit = CAR_SPEED;
        if (row.length > 1) { const n = row[(i + 1) % row.length]; limit = Math.min(limit, CAR_SPEED * clamp((((n.s - c.s + L) % L) - c.r - n.r - 3) / 9, 0, 1)); }
        if (c.stopT > 0) { c.stopT -= dt; limit = 0; }
        for (const o of blocks) {
          const ox = o.pos.x - c.pos.x, oz = o.pos.z - c.pos.z, ahead = ox * c.hx + oz * c.hz;
          if (o === c || ahead < 0 || ahead > 16 + c.r + o.r || Math.abs(ox * c.hz - oz * c.hx) > 1.6 + o.r) continue;
          limit = Math.min(limit, CAR_SPEED * clamp((ahead - c.r - o.r - 3) / 9, 0, 1));
        }
        c.go += clamp(limit - c.go, -(c.go > limit ? 22 : 5) * dt, 5 * dt);
        c.s = (c.s + c.go * dt) % L;
      });
    }
    for (const c of cars) this.drive(c);
  }
}
