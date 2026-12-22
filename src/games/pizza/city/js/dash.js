/**
 * One go in the city: the kart, the pizzas, the traffic, the rival and the clock. The kart's driving and its bumps come from
 * Trevor Banks's kart.js (circle against boxes); sliding, drift boosts, jumps, zoom strips, traffic and rivals are the hub's.
 * No page and no three.js: stage.js draws it and scripts/pizza-play.mjs plays it.
 *
 * Tells the page what happened through `on(type, data)`: pickup, deliver, coin, bump, boost, drift, jump, land, splash, tick,
 * rival, lastChance (the go is about to be lost; held until rescue() or letItEnd()), over.
 */
import { kartById } from './karts.js';
import { RUSH } from './shifts.js';
import { CELL, DIRS, HALF, LANE, N, RING, buildWorld, rng, roadAt, route } from './world.js';

const TOP = 17.5, BACK = 6, GO = 15, BRAKE = 30, ROLL = 6, TURN = 2.5;
export const RADIUS = 1.1;
/** How long each kind of boost lasts (seconds). */
export const BOOST = { strip: 1.1, small: 0.8, big: 1.6, turbo: 2.2 };
export const TURBOS = 3;
export const RESCUE_SECONDS = 20;

const worlds = new Map();
/** Areas are always the same, so each is built once. */
export const worldOf = (i) => { if (!worlds.has(i)) worlds.set(i, buildWorld(i)); return worlds.get(i); };
const turnTowards = (from, to, by) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return from + Math.max(-by, Math.min(by, d)); };

/** Boxes near a spot, found by square so a long list stays quick. */
class Near {
  constructor(list, size = 8) {
    this.size = size;
    this.cells = new Map();
    for (const s of list) for (let i = Math.floor((s.minX - 2) / size); i <= Math.floor((s.maxX + 2) / size); i++) for (let j = Math.floor((s.minZ - 2) / size); j <= Math.floor((s.maxZ + 2) / size); j++) {
      const k = i * 1000 + j;
      if (!this.cells.has(k)) this.cells.set(k, []);
      this.cells.get(k).push(s);
    }
  }
  at(x, z) { return this.cells.get(Math.floor(x / this.size) * 1000 + Math.floor(z / this.size)) ?? []; }
}

export class Dash {
  /** mode: 'shift', 'rush' or 'free' (just driving and building). `blocks`: the pupil's own blocks (blocks.js), in free driving. */
  constructor({ shift, kart = 'red', mode = 'shift', blocks = null, on = () => {} }) {
    this.shift = shift;
    this.mode = mode;
    this.on = on;
    this.blocks = blocks;
    this.world = worldOf(shift.area);
    this.area = this.world.area;
    this.near = (this.world.near ??= new Near(this.world.solids));
    this.r = rng(shift.seed ?? 5);
    this.stats = kartById(kart);
    this.time = 0;
    this.left = mode === 'shift' && shift.rival ? null : mode === 'free' ? null : shift.time;
    this.held = false;
    this.done = null;
    this.rescued = false;
    this.delivered = 0;
    this.tips = 0;
    this.coinsGot = 0;
    this.bumps = 0;
    this.drifts = 0;
    this.longest = 0;
    this.turbos = 0;
    this.lastDrop = 0;
    const s = this.world.shop.ring;
    this.kart = { x: s.x - 11, y: 0, z: s.z + 1.4 - LANE * 1.6, heading: Math.PI / 2, dir: Math.PI / 2, speed: 0, vy: 0, air: false, steer: 0, boost: 0, boostTop: 1, drift: 0, charge: 0, bumpWait: 0, slow: 0, from: null, slope: 0 };
    this.active = [];
    this.nextHouse = this.orderMaker(this.r);
    this.todo = [];
    if (mode === 'shift') for (let i = 0; i < shift.orders; i++) this.todo.push(this.nextHouse());
    this.coins = this.world.coins.map(([x, y, z]) => ({ x, y, z, gone: 0 }));
    this.cars = [];
    const n = mode === 'free' ? 0 : this.area.traffic; // no cars in My City: they would drive through what a pupil builds
    for (let i = 0; i < n; i++) this.addCar(i % 4 === 3 ? 'bus' : 'car');
    if (this.area.walker && mode !== 'free') this.addCar(this.area.walker);
    this.rival = shift.rival && mode === 'shift' ? this.makeRival(shift.rival.speed) : null;
    this.guide = [];
    this.guideWait = 0;
  }

  /** Houses in a jumbled order, never the same one twice within three. */
  orderMaker(r) {
    const last = [], homes = this.world.houses, shop = this.world.shop;
    return () => {
      const free = homes.filter((h) => !last.includes(h.i) && route(shop.stop, h.stop).len > 30);
      const h = (free.length ? free : homes)[Math.floor(r() * (free.length || homes.length))];
      last.push(h.i);
      if (last.length > 3) last.shift();
      return h.i;
    };
  }

  over() { return this.done !== null; }

  // ---------------------------------------------------------------- traffic

  /** Cars keep to the inside roads (never the ring road), keep left, and turn at crossings by chance. */
  addCar(kind) {
    for (let tries = 0; tries < 40; tries++) {
      const across = this.r() < 0.5, k = 1 + Math.floor(this.r() * (N - 1)), m = 1 + Math.floor(this.r() * (N - 2));
      const dir = across ? (this.r() < 0.5 ? 1 : 3) : (this.r() < 0.5 ? 0 : 2);
      const [dx, dz] = DIRS[dir], to = across ? [dx > 0 ? m + 1 : m, k] : [k, dz > 0 ? m + 1 : m];
      const side = kind === 'dino' || kind === 'rover' ? 0.6 : LANE;
      const mid = across ? [roadAt(m) + CELL / 2, roadAt(k)] : [roadAt(k), roadAt(m) + CELL / 2];
      const c = { kind, x: mid[0] + dz * side, z: mid[1] - dx * side, dir, to, side, heading: Math.atan2(dx, dz), speed: 0, wait: 0, patience: 0, honk: 0,
        top: kind === 'car' ? 6 + this.r() * 2 : kind === 'bus' ? 5 : 2.2, size: kind === 'car' ? 1.5 : kind === 'bus' ? 1.9 : 2.3, colour: Math.floor(this.r() * 6), step: this.r() * 9 };
      if (this.cars.every((o) => Math.hypot(o.x - c.x, o.z - c.z) > 11) && Math.hypot(this.kart.x - c.x, this.kart.z - c.z) > 16) { this.aim(c); this.cars.push(c); return; }
    }
  }

  /** Picks the way on at the next crossing and the spot to turn at. */
  aim(c) {
    const [i, j] = c.to, choices = [0, 1, 2, 3].filter((d) => {
      if (d === (c.dir + 2) % 4) return false;
      const a = i + DIRS[d][0], b = j + DIRS[d][1];
      return a >= 1 && a <= N - 1 && b >= 1 && b <= N - 1;
    });
    c.then = choices[Math.floor(this.r() * choices.length)];
    const [fx, fz] = DIRS[c.dir], [gx, gz] = DIRS[c.then], bend = c.then !== c.dir;
    c.at = { x: roadAt(i) + fz * c.side + (bend ? gz * c.side : 0), z: roadAt(j) - fx * c.side - (bend ? gx * c.side : 0) };
  }

  moveCar(c, dt) {
    c.step += c.speed * dt;
    c.honk = Math.max(0, c.honk - dt);
    if (c.wait > 0) { c.wait -= dt; c.speed = 0; return; }
    const [fx, fz] = [Math.sin(c.heading), Math.cos(c.heading)];
    let blocked = false;
    for (const o of [this.kart, ...this.cars]) {
      if (o === c || (o === this.kart && o.y > 1.5)) continue;
      const dx = o.x - c.x, dz = o.z - c.z, ahead = dx * fx + dz * fz, aside = Math.abs(dx * fz - dz * fx);
      if (ahead > 0 && ahead < c.size + 4 && aside < 1.9) blocked = true;
    }
    if (blocked) { c.patience += dt; if (c.patience < 2.5) { c.speed = Math.max(0, c.speed - 18 * dt); return; } if (c.patience > 4) c.patience = 0; } else c.patience = 0;
    c.speed = Math.min(c.top, c.speed + 6 * dt);
    const dx = c.at.x - c.x, dz = c.at.z - c.z, d = Math.hypot(dx, dz), go = c.speed * dt;
    if (d <= go + 0.05) { c.x = c.at.x; c.z = c.at.z; c.to = [c.to[0] + DIRS[c.then][0], c.to[1] + DIRS[c.then][1]]; c.dir = c.then; this.aim(c); } else { c.x += (dx / d) * go; c.z += (dz / d) * go; }
    c.heading = turnTowards(c.heading, Math.atan2(c.at.x - c.x, c.at.z - c.z), 5 * dt);
  }

  // ---------------------------------------------------------------- the rival

  makeRival(speed) {
    const next = this.orderMaker(rng((this.shift.seed ?? 1) + 5)), stops = [];
    for (let i = 0; i < this.shift.orders; i++) stops.push(next());
    const s = this.world.shop;
    return { x: s.stop.x - 9, z: s.stop.z + LANE * 0.8, y: 0, heading: Math.PI / 2, speed, stops, delivered: 0, has: false, way: null, step: 0, wait: 1.5, flat: 0 };
  }

  moveRival(v, dt) {
    if (v.flat > 0) { v.flat -= dt; return; }
    if (v.wait > 0) { v.wait -= dt; return; }
    const home = this.world.houses[v.stops[v.delivered]], goal = v.has ? home?.stop : this.world.shop.stop;
    if (!goal) return;
    if (!v.way) { v.way = route(v, goal, v.heading).pts; v.step = 1; }
    let go = v.speed * dt;
    while (go > 0 && v.step < v.way.length) {
      const p = v.way[v.step], dx = p.x - v.x, dz = p.z - v.z, d = Math.hypot(dx, dz);
      if (d <= go) { v.x = p.x; v.z = p.z; go -= d; v.step++; } else { v.x += (dx / d) * go; v.z += (dz / d) * go; v.heading = turnTowards(v.heading, Math.atan2(dx, dz), 7 * dt); go = 0; }
    }
    if (v.step >= v.way.length) {
      v.way = null;
      v.wait = 0.5;
      if (v.has) { v.has = false; v.delivered++; this.on('rival', { n: v.delivered, of: this.shift.orders }); if (v.delivered >= this.shift.orders) this.lose(); } else v.has = true;
    }
  }

  // ---------------------------------------------------------------- the kart

  /** The highest thing under a spot that a kart at height y is on or above: { h, slope, dir } (slope only on a ramp). */
  under(x, z, y) {
    let h = 0, slope = 0, dir = 0;
    for (const q of this.world.ramps) {
      if (x < q.minX || x > q.maxX || z < q.minZ || z > q.maxZ) continue;
      const [dx, dz] = DIRS[q.dir], t = ((x - q.x) * dx + (z - q.z) * dz) / q.len + 0.5, top = t * q.h;
      if (top <= y + 0.6 && top > h) { h = top; slope = q.h / q.len; dir = q.dir; }
    }
    for (const s of this.near.at(x, z)) if (s.h <= y + 0.45 && s.h > h && x > s.minX - 0.3 && x < s.maxX + 0.3 && z > s.minZ - 0.3 && z < s.maxZ + 0.3) { h = s.h; slope = 0; }
    if (this.blocks) { const b = this.blocks.under(x, z, y); if (b && b.h > h) ({ h, slope, dir } = b); }
    return { h, slope, dir };
  }

  /** Everything solid that touches the kart at its height, as boxes. */
  touching(k) {
    const out = [];
    const add = (s) => {
      if (k.x > s.minX - RADIUS && k.x < s.maxX + RADIUS && k.z > s.minZ - RADIUS && k.z < s.maxZ + RADIUS && k.y < s.h - 0.45 && k.y + 1.6 > s.y0) out.push(s);
    };
    this.near.at(k.x, k.z).forEach(add);
    for (const q of this.world.ramps) {
      if (k.x < q.minX - RADIUS || k.x > q.maxX + RADIUS || k.z < q.minZ - RADIUS || k.z > q.maxZ + RADIUS) continue;
      const x = Math.max(q.minX, Math.min(q.maxX, k.x)), z = Math.max(q.minZ, Math.min(q.maxZ, k.z)), [dx, dz] = DIRS[q.dir];
      if ((((x - q.x) * dx + (z - q.z) * dz) / q.len + 0.5) * q.h > k.y + 0.6) out.push({ ...q, h: q.h, y0: 0 });
    }
    if (this.blocks) this.blocks.near(k.x, k.z).forEach(add);
    return out;
  }

  /** A knock off something at angle (nx, nz): a head-on one bounces the kart back, a scrape only slows it. */
  knock(k, nx, nz, soft = 1) {
    const vx = Math.sin(k.dir) * Math.sign(k.speed || 1), vz = Math.cos(k.dir) * Math.sign(k.speed || 1), into = Math.max(0, -(vx * nx + vz * nz)), was = Math.abs(k.speed);
    if (into > 0.62) k.speed *= -0.3 * soft;
    else { k.speed *= 1 - 0.5 * into; const along = Math.atan2(vx + nx * into, vz + nz * into); if (k.speed > 0) { k.heading = turnTowards(k.heading, along, 0.09); k.dir = turnTowards(k.dir, along, 0.3); } }
    if (into > 0.35) { k.boost = 0; k.charge = 0; k.drift = 0; }
    if (was * into > 4 && k.bumpWait <= 0) { k.bumpWait = 0.6; this.bumps++; this.on('bump', { hard: was * into > 11 }); }
  }

  drive(input, dt) {
    const k = this.kart, st = this.stats;
    k.bumpWait -= dt;
    k.boost = Math.max(0, k.boost - dt);
    k.slow = Math.max(0, k.slow - dt);
    const spot = k.air ? null : this.world.patches.find((p) => Math.hypot(p.x - k.x, p.z - k.z) < p.r);
    if (spot?.kind === 'puddle' && k.slow <= 0 && Math.abs(k.speed) > 6) { k.slow = 0.7; this.on('splash', { x: k.x, z: k.z }); }
    const icy = spot?.kind === 'ice';
    const top = TOP * st.top * (k.boost > 0 ? k.boostTop : 1) * (k.slow > 0 ? 0.6 : 1);
    // Gas, brake, rolling
    let s = k.speed;
    const gas = k.boost > 0 ? 1 : input.throttle;
    if (k.air) { /* nothing to push against: a jump keeps its speed */ } else if (gas > 0 && s < top) s = Math.min(top, s + (s < 0 ? BRAKE : GO * st.go * (k.boost > 0 ? 2.4 : 1)) * dt);
    else if (gas < 0) s -= (s > 0 ? BRAKE : GO * 0.7) * dt;
    else s = Math.abs(s) <= ROLL * dt ? 0 : s - Math.sign(s) * ROLL * dt;
    if (s > top && !k.air) s = Math.max(top, s - 16 * dt);
    k.speed = Math.max(-BACK, s);
    // Steering: the nose always goes the way you press, even going backwards, so nobody gets stuck on a wall.
    k.steer += (input.steer - k.steer) * Math.min(1, dt * 14);
    const quick = Math.min(1, Math.max(Math.abs(k.speed) / 6, input.throttle ? 0.35 : 0)), fast = 1 - 0.28 * Math.min(1, Math.abs(k.speed) / 27);
    const wants = input.drift && Math.abs(input.steer) > 0.3 && k.speed > 9 && !k.air;
    if (wants && !k.drift) { k.drift = Math.sign(input.steer); k.charge = 0; }
    if (k.drift && (!input.drift || k.speed < 7)) {
      const level = k.charge > 1.5 ? 2 : k.charge > 0.6 ? 1 : 0;
      if (level && k.speed >= 7) { this.boost(level === 2 ? 'big' : 'small'); this.drifts++; this.on('drift', { level, n: this.drifts }); }
      k.drift = 0;
      k.charge = 0;
    }
    if (k.drift) k.charge += dt * (0.55 + 0.75 * Math.max(0, input.steer * k.drift));
    const turn = k.drift ? k.drift * (0.8 + 0.6 * input.steer * k.drift) : k.steer;
    if (!k.air) k.heading += turn * TURN * st.turn * quick * fast * dt;
    else k.heading += k.steer * 1.1 * dt;
    // The kart goes where it was going until the tyres catch up: that is the slide.
    const grip = k.air ? 0 : (icy ? 1.5 : k.drift ? 3.4 : this.area.grip);
    let gap = (k.heading - k.dir) % (Math.PI * 2);
    if (gap > Math.PI) gap -= Math.PI * 2;
    if (gap < -Math.PI) gap += Math.PI * 2;
    k.dir += gap * Math.min(1, grip * dt);
    k.x += Math.sin(k.dir) * k.speed * dt;
    k.z += Math.cos(k.dir) * k.speed * dt;
    // Up and down
    const u = this.under(k.x, k.z, k.y);
    if (!k.air) {
      if (u.h >= k.y - 0.25) {
        const [dx, dz] = DIRS[u.dir];
        k.slope = u.slope ? u.slope * (dx * Math.sin(k.dir) + dz * Math.cos(k.dir)) : 0;
        k.y = u.h;
      } else {
        k.air = true;
        k.vy = Math.max(0, k.slope * k.speed);
        k.from = { x: k.x, z: k.z };
        k.slope = 0;
        this.on('jump', { up: k.vy });
      }
    } else {
      k.vy -= this.area.gravity * dt;
      k.y += k.vy * dt;
      if (k.y <= u.h && k.vy <= 0) {
        k.y = u.h;
        k.air = false;
        const len = Math.hypot(k.x - k.from.x, k.z - k.from.z);
        k.dir = turnTowards(k.dir, k.heading, 0.5);
        if (len > 3) { if (this.mode !== 'free') this.longest = Math.max(this.longest, len); this.on('land', { len, down: -k.vy }); }
      }
    }
    // Bumps
    for (const o of this.touching(k)) {
      const cx = Math.max(o.minX, Math.min(k.x, o.maxX)), cz = Math.max(o.minZ, Math.min(k.z, o.maxZ));
      let dx = k.x - cx, dz = k.z - cz, d = Math.hypot(dx, dz);
      if (d >= RADIUS) continue;
      let push = RADIUS - d;
      if (d < 1e-4) { // the middle is inside: out by the nearest side
        const out = [[k.x - o.minX, -1, 0], [o.maxX - k.x, 1, 0], [k.z - o.minZ, 0, -1], [o.maxZ - k.z, 0, 1]].sort((a, b) => a[0] - b[0])[0];
        [push, dx, dz] = [out[0] + RADIUS, out[1], out[2]];
        d = 1;
      }
      k.x += (dx / d) * push;
      k.z += (dz / d) * push;
      this.knock(k, dx / d, dz / d);
    }
    const edge = HALF - RADIUS - 0.1;
    if (Math.abs(k.x) > edge) { const n = -Math.sign(k.x); k.x = -n * edge; this.knock(k, n, 0); }
    if (Math.abs(k.z) > edge) { const n = -Math.sign(k.z); k.z = -n * edge; this.knock(k, 0, n); }
    for (const c of this.rival ? [...this.cars, { ...this.rival, size: 1.3, rival: true }] : this.cars) {
      const dx = k.x - c.x, dz = k.z - c.z, d = Math.hypot(dx, dz) || 0.01, room = c.size + RADIUS * 0.8;
      if (d >= room || k.y > 2) continue;
      k.x += (dx / d) * (room - d);
      k.z += (dz / d) * (room - d);
      if (!c.rival) { c.wait = Math.max(c.wait, 0.8); if (!c.honk) c.honk = 1.2; }
      this.knock(k, dx / d, dz / d, 0.8);
    }
    for (const p of this.world.pads) {
      if (k.y > 0.5 || k.boost > 0.6 || Math.abs(p.x - k.x) > 2.1 || Math.abs(p.z - k.z) > 2.1) continue;
      const [dx, dz] = DIRS[p.dir];
      if (dx * Math.sin(k.heading) + dz * Math.cos(k.heading) > 0.6) this.boost('strip');
    }
  }

  boost(kind) {
    const fast = kind === 'small' ? 1.2 : kind === 'big' ? 1.3 : 1.5;
    this.kart.boostTop = this.kart.boost > 0 ? Math.max(this.kart.boostTop, fast) : fast;
    this.kart.boost = Math.max(this.kart.boost, BOOST[kind]);
    this.on('boost', { kind });
  }

  /** Uses one of the turbos won with a right answer. */
  useTurbo() {
    if (this.turbos <= 0 || this.over() || this.kart.boost > 1) return false;
    this.turbos--;
    this.boost('turbo');
    return true;
  }
  giveTurbos() { this.turbos = TURBOS; }

  // ---------------------------------------------------------------- pizzas and coins

  /** Where to go now: the houses waiting for the pizzas on board, or the shop. */
  goals() { return this.mode === 'free' ? [] : this.active.length ? this.active.map((i) => this.world.houses[i]) : [this.world.shop]; }
  toGo() { return this.mode === 'rush' ? Infinity : this.todo.length + this.active.length; }

  jobs() {
    const k = this.kart, shop = this.world.shop;
    if (k.y > 5) return;
    const room = this.shift.carry - this.active.length;
    if (room > 0 && (this.todo.length || this.mode === 'rush') && Math.hypot(shop.ring.x - k.x, shop.ring.z - k.z) < RING) {
      if (this.mode === 'rush') while (this.todo.length < room) { const h = this.nextHouse(); if (!this.active.includes(h) && !this.todo.includes(h)) this.todo.push(h); }
      this.active.push(...this.todo.splice(0, room));
      this.lastDrop = this.time;
      this.guideWait = 0;
      this.on('pickup', { n: this.active.length });
    }
    const i = this.active.findIndex((n) => { const { ring } = this.world.houses[n]; return Math.hypot(ring.x - k.x, ring.z - k.z) < RING; });
    if (i >= 0) {
      const [n] = this.active.splice(i, 1), house = this.world.houses[n];
      const tip = 5 + Math.max(0, Math.round(6 - (this.time - this.lastDrop) / 4)); // hotter pizzas, bigger tips
      this.lastDrop = this.time;
      this.delivered++;
      this.tips += tip;
      this.guideWait = 0;
      let plus = 0;
      if (this.mode === 'rush') { plus = Math.round(RUSH.add(this.delivered)); this.left += plus; }
      this.on('deliver', { house, tip, plus, n: this.delivered, hot: tip >= 9 });
      if (this.mode === 'shift' && !this.toGo()) this.finish(true);
    }
  }

  pickCoins() {
    const k = this.kart;
    for (const c of this.coins) {
      if (c.gone) { if (this.mode !== 'shift' && this.time > c.gone + 25) c.gone = 0; continue; }
      if (Math.abs(c.x - k.x) < 1.9 && Math.abs(c.z - k.z) < 1.9 && c.y - k.y < 3 && c.y - k.y > -1) { c.gone = this.time + 0.001; this.coinsGot++; this.on('coin', { n: this.coinsGot, x: c.x, y: c.y, z: c.z }); }
    }
  }

  /** The road to the nearest stop, for the arrows on the ground. */
  findWay() {
    let best = null;
    for (const g of this.goals()) { const w = route(this.kart, g.stop, this.kart.heading); if (!best || w.len < best.len) best = { ...w, goal: g }; }
    this.guide = best?.pts ?? [];
    this.goal = best?.goal ?? null;
  }

  // ---------------------------------------------------------------- the clock and the end

  lose() {
    if (this.done !== null || this.held) return;
    if (!this.rescued) { this.held = true; this.on('lastChance', {}); return; }
    this.finish(false);
  }
  /** A right answer: more time, or the rival drops its last delivery and gets a flat tyre. */
  rescue() {
    this.rescued = true;
    this.held = false;
    if (this.rival) { this.rival.delivered--; this.rival.has = false; this.rival.way = null; this.rival.flat = 12; } else { this.left = RESCUE_SECONDS; }
  }
  letItEnd() { this.held = false; this.rescued = true; this.finish(false); }
  finish(won) {
    if (this.done !== null) return;
    this.done = won;
    this.on('over', { won });
  }

  /** Was the shift's own goal met? (Only looked at after a win.) */
  goalMet() {
    const [what, n] = this.shift.goal ?? [];
    return this.done === true && { left: () => this.left >= n && !this.rescued, coins: () => this.coinsGot >= n, bumps: () => this.bumps <= n, jump: () => this.longest >= n, drift: () => this.drifts >= n, lead: () => this.delivered - this.rival.delivered >= n }[what]?.() === true;
  }

  /** One small step (1/60 s) with { throttle, steer (left is plus), drift }. */
  step(input, dt = 1 / 60) {
    if (this.held || this.over()) return;
    this.time += dt;
    this.drive(input, dt);
    for (const c of this.cars) this.moveCar(c, dt);
    this.pickCoins();
    if (this.mode === 'free') return;
    this.jobs();
    if (this.over()) return;
    if (this.rival) this.moveRival(this.rival, dt);
    if ((this.guideWait -= dt) <= 0) { this.guideWait = 0.35; this.findWay(); }
    if (this.left !== null) {
      const was = Math.ceil(this.left);
      this.left = Math.max(0, this.left - dt);
      if (Math.ceil(this.left) < was && this.left <= 10) this.on('tick', { left: Math.ceil(this.left) });
      if (this.left <= 0) this.lose();
    }
  }
}
