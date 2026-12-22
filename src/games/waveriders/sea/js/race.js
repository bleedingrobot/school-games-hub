/**
 * One race: the grid, the countdown, laps and gates, ramps, shells, boost and the bosses' tricks, one fixed tick at a time. It only says
 * what happened (`on`); the screens, the picture and the maths moments are main.js's and stage.js's. With no page it still races on a
 * pretend sea, so scripts/waveriders-play.mjs can play every race. The boats' physics are Wave Riders' (game/BoatPhysics.js, Submarine.js).
 */
import * as THREE from 'three';
import { RAMP } from './courses.js';
import { hullFor } from './dock.js';
import { BoatPhysics } from './game/BoatPhysics.js';
import { SubPhysics } from './game/Submarine.js';

export const STEP = 1 / 60;
export const SUPER_TIME = 7;
export const TOW_TIME = 6;
/** How hard the boat follows the course by itself when nobody steers (a full turn is 1): enough for the bends, not for the corners. */
const HELP = 0.24;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const none = () => {};
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _n = new THREE.Vector3(), _v = new THREE.Vector3();

/** The sea with the course's ramps in it: a boat rides up one as if it were a very steep wave, and flies off the end. */
class RampSea {
  constructor(sea, ramps) {
    this.sea = sea; this.body = null; this.lastDhdt = 0;
    this.ramps = ramps.map((r) => ({ ...r, fx: Math.sin(r.heading), fz: Math.cos(r.heading), y: 0 }));
  }

  settle() { for (const r of this.ramps) r.y = this.sea.heightAt(r.x, r.z); }

  sample(x, z, out) {
    this.sea.sample(x, z, out);
    this.lastDhdt = this.sea.lastDhdt || 0;
    for (const r of this.ramps) {
      const dx = x - r.x, dz = z - r.z;
      if (dx > 20 || dx < -20 || dz > 20 || dz < -20) continue;
      const along = dx * r.fx + dz * r.fz, side = Math.abs(dx * r.fz - dz * r.fx);
      if (along < 0 || along > RAMP.length || side > RAMP.width / 2) continue;
      const slope = RAMP.height / RAMP.length, h = r.y + along * slope;
      if (h <= out.x) continue;
      out.set(h, slope * r.fx, slope * r.fz);
      this.lastDhdt = this.body ? slope * (this.body.velocity.x * r.fx + this.body.velocity.z * r.fz) : 0;
    }
    return out;
  }

  heightAt(x, z) { return this.sample(x, z, _v).x; }
  meanHeight(x, z) { return this.sea.meanHeight(x, z); }
}

export class Race {
  /**
   * roster: [{ key, name, boat, color, outfit, stats, skill, ease, boss, isPlayer }] in grid order (first is at the front).
   * trial: laps alone against the clock. attract: the menu's race, with nobody playing. tough: 0 to 1, how little rivals wait.
   */
  constructor({ course, laps, roster, sea, ground, trial = false, attract = false, on = none, tough = 0.5 }) {
    Object.assign(this, { course, laps, trial, attract, on, tough, ground });
    this.L = course.length;
    this.sea = new RampSea(sea, course.ramps);
    this.items = course.items.map((o) => ({ ...o, goneT: 0 }));
    this.barrels = [];
    this.boats = roster.map((o, slot) => this.enter(o, slot));
    this.player = this.boats.find((c) => c.isPlayer) ?? null;
    this.order = [...this.boats];
    this.finished = [];
    this.t = 0; this.rt = 0; this.lastPlace = 0; this.doneT = 0; this.introT = 0; this.countT = 3; this.itemT = 0;
    this.phase = attract ? 'race' : 'intro';
    if (attract) for (const c of this.boats) c.body.velocity.copy(c.body.forward).multiplyScalar(18);
  }

  enter(o, slot) {
    const { course } = this, hull = hullFor(o.boat, o.stats, course.sub);
    const body = course.sub ? new SubPhysics({ hull }) : new BoatPhysics(hull, this.sea);
    body.groundFn = this.ground ?? null;
    if (course.sub) body.ceilingFn = (x, z) => this.sea.heightAt(x, z);
    const c = {
      ...o, body, id: slot, base: hull.maxSpeed, push: hull.thrust, lane: [-0.45, 0.4, -0.1, 0.1][slot % 4], wob: slot * 1.7,
      lap: 0, nextGate: 0, side: 0, finished: false, finishT: 0, best: 0, lapAt: 0, tank: 0.3, boosting: false, turboT: 0, turboCD: 5 + slot, trickCD: 7 + slot * 2,
      superT: 0, towT: 0, slowT: 0, inkT: 0, airT: 0, airFrom: null, rollT: 0, rolled: false, jump: 0, shells: 0, lostT: 0, in: { steer: 0, brake: false, boost: false, dive: 0 },
    };
    // Two by two behind the start; the front row is nearest the line.
    const s = -6 - Math.floor(slot / 2) * 11 - (slot % 2) * 4, p = course.at(s), side = slot % 2 ? 6 : -6;
    c.s = s;
    c.prog = this.fromLine(s);
    this.place(c, p, side, course.sub ? -1.5 - slot : null);
    return c;
  }

  /** Metres past the first gate (which is the finish line), between minus half a lap and half a lap. */
  fromLine(s) { const d = ((s - this.course.gates[0].s) % this.L + this.L) % this.L; return d > this.L / 2 ? d - this.L : d; }

  place(c, p, side, y = null, speed = 0) {
    const x = p.x + Math.cos(p.heading) * side, z = p.z - Math.sin(p.heading) * side;
    c.body.setPose(x, y ?? (this.course.sub ? p.y : this.sea.heightAt(x, z) + 0.3), z, p.heading);
    c.body.velocity.set(Math.sin(p.heading) * speed, 0, Math.cos(p.heading) * speed);
    const g = this.course.gates[c.nextGate];
    c.side = this.sideOf(c.body.position, g);
  }

  sideOf(p, g) { return (p.x - g.x) * Math.sin(g.heading) + (p.z - g.z) * Math.cos(g.heading); }

  // ---------------------------------------------------------------- what a right answer gives
  giveSuper() { const p = this.player; p.superT = SUPER_TIME; p.tank = 1; }
  /** The dolphin tow: they pull the boat along the course, faster than anyone. */
  giveTow() { const p = this.player; p.towT = TOW_TIME; p.slowT = 0; p.tank = Math.max(p.tank, 0.7); if (this.away(p) > 30 || p.body.beachedTime > 0) this.putBack(p); }
  /** Would a tow help? Last, and a good way behind the boat in front. */
  get wantsTow() {
    const p = this.player;
    if (!p || this.trial || this.phase !== 'race' || this.rt < 14 || p.towT > 0) return false;
    const at = this.order.indexOf(p);
    return at === this.order.length - 1 && this.order[at - 1].prog - p.prog > 26;
  }

  // ---------------------------------------------------------------- one tick
  /** `drive(boat, dt)` fills in the player's controls (`boat.in`). */
  step(dt, drive) {
    const { boats, player } = this;
    this.t += dt;
    if (this.phase === 'intro') { this.introT += dt; if (this.introT >= 2.4) { this.phase = 'count'; this.on('count', { n: 3 }); } } else if (this.phase === 'count') {
      const prev = Math.ceil(this.countT);
      this.countT -= dt;
      const n = Math.ceil(this.countT);
      if (this.countT <= 0) { this.phase = 'race'; this.start = this.t; this.on('go', {}); } else if (n !== prev) this.on('count', { n });
    }
    const live = this.phase === 'race' || this.phase === 'done' || this.phase === 'over';
    this.rt = live ? this.t - (this.start ?? 0) : 0;
    this.sea.settle();
    for (const c of boats) {
      const mine = c.isPlayer && !c.finished && this.phase !== 'over' && drive;
      if (mine && c.towT <= 0) drive(c, dt); else this.pilot(c, dt);
      this.controls(c, dt, live, mine);
      this.sea.body = c.body;
      c.body.update(dt, null);
      this.onWater(c, dt, live);
    }
    this.sea.body = null;
    if (live) { this.bump(); this.goRound(dt); this.collect(dt); this.bosses(dt); this.roll(dt); }
    this.order = [...boats].sort((a, b) => (a.finished && b.finished ? a.finishT - b.finishT : a.finished ? -1 : b.finished ? 1 : b.prog - a.prog));
    this.keepClose();
    if (player && this.phase === 'race' && !this.trial) {
      const p = this.order.indexOf(player) + 1;
      if (p === 1 && this.lastPlace > 1 && this.rt > 4) this.on('lead', {});
      this.lastPlace = p;
    }
    // A pupil far behind isn't left alone at sea for ever.
    if (player && this.phase === 'race' && !this.trial && this.finished.length && this.rt > this.finished[0].finishT + 45) { this.phase = 'done'; this.on('late', {}); }
    if (this.phase === 'done' && ((this.doneT += dt) > 3.2)) { this.phase = 'over'; this.on('over', this.result()); }
  }

  /** The controls into the boat: engine, boost, knocks and the tow. */
  controls(c, dt, live, mine) {
    const b = c.body, i = c.in;
    c.superT = Math.max(0, c.superT - dt); c.towT = Math.max(0, c.towT - dt); c.slowT = Math.max(0, c.slowT - dt); c.inkT = Math.max(0, c.inkT - dt); c.turboT = Math.max(0, c.turboT - dt);
    c.boosting = live && (c.superT > 0 || c.turboT > 0 || (i.boost && c.tank > 0 && !c.emptied));
    if (c.boosting && c.superT <= 0 && c.turboT <= 0) c.tank = Math.max(0, c.tank - dt / c.stats.tank);
    // An empty tank has to fill a little before it fires again, so holding the button doesn't stutter.
    if (c.tank <= 0) c.emptied = true; else if (!i.boost || c.tank > 0.2) c.emptied = false;
    const slow = c.slowT > 0 ? 0.55 + 0.4 * c.stats.tough : 1, extra = c.towT > 0 ? 1.45 : c.superT > 0 ? 1.12 : 1;
    b.hull.maxSpeed = c.base * (c.topMul ?? 1) * slow * extra;
    b.hull.thrust = c.push * (c.topMul ?? 1) * slow * extra * (c.boosting ? 1.5 : 1);
    b.throttle = !live ? 0 : i.brake ? -0.4 : c.finished && !this.attract ? 0.55 : 1;
    b.steer = live ? clamp(i.steer, -1, 1) : 0;
    b.boost = c.boosting ? 1 : 0;
    if (b.isSub) b.dive = live ? this.depth(c, mine ? i.dive : 0) : 0;
    // Off the plane in a knock: the speed goes at once, not slowly.
  }

  /** Up and down for a submarine: with nothing held it follows the hoops by itself. */
  depth(c, asked) {
    if (asked && c.towT <= 0) return asked;
    const b = c.body, want = this.course.at(c.s + 14 + b.speed * 0.9).y;
    return clamp((want - b.position.y) * 0.3 - b.velocity.y * 0.25, -1, 1);
  }

  /** Steers a boat round the course by itself: rivals, the tow, and everyone after the finish. */
  pilot(c, dt) {
    const b = c.body, g = this.course;
    c.wob += dt;
    const look = 16 + b.speed * 0.75, p = g.at(c.s + look);
    let lane = c.towT > 0 || c.isPlayer ? 0 : c.lane * 14 + Math.sin(c.wob * 0.5) * 3;
    // Over a ramp if one is coming up in line, and round the boat in front.
    for (const o of this.boats) {
      if (o === c) continue;
      _a.subVectors(o.body.position, b.position);
      const ahead = _a.dot(b.forward), side = _a.dot(b.right);
      if (ahead > 0 && ahead < 14 && Math.abs(side) < 4) lane += (side > 0 ? -1 : 1) * 5 * (1 - ahead / 14);
    }
    for (const k of this.barrels) {
      const dx = k.x - b.position.x, dz = k.z - b.position.z, ahead = dx * b.forward.x + dz * b.forward.z, side = dx * b.right.x + dz * b.right.z;
      if (ahead > 0 && ahead < 26 && Math.abs(side) < 4) lane += (side > 0 ? -1 : 1) * 6;
    }
    const x = p.x + Math.cos(p.heading) * lane, z = p.z - Math.sin(p.heading) * lane;
    const err = wrapA(Math.atan2(x - b.position.x, z - b.position.z) - b.heading);
    const wob = c.isPlayer ? 0 : Math.sin(c.wob * 1.9) * (1 - c.skill) * 0.4;
    // A bearing to the left (heading grows) is a negative steer.
    c.in.steer = -clamp((err * 2.6) / b.hull.maxYaw + wob, -1, 1);
    c.in.brake = false;
    c.in.boost = false;
  }

  /** In the air and back: how long, how far, and what it is worth. */
  onWater(c, dt, live) {
    const b = c.body;
    if (b.isSub || !live) return;
    if (b.airborne) {
      if (!c.airFrom) c.airFrom = b.position.clone();
      c.airT += dt;
      if (c.airT > 0.35 && c.isPlayer && !c.flying) { c.flying = true; this.on('air', { start: true }); }
      return;
    }
    if (!c.airFrom) return;
    // A skip off a wave top isn't a landing yet: two wet points or more is.
    if (b.submersion < 0.3) return;
    const far = Math.hypot(b.position.x - c.airFrom.x, b.position.z - c.airFrom.z), time = c.airT;
    c.airFrom = null; c.airT = 0; c.flying = false; c.rolled = false;
    if (time > 0.45) {
      c.tank = Math.min(1, c.tank + time * 0.22);
      c.jump = Math.max(c.jump, far);
      if (c.isPlayer) this.on('land', { time, far });
    }
  }

  /** A trick in the air: a roll of the boat for more boost (only the picture turns; it always lands the right way up). */
  trick() {
    const c = this.player;
    if (!c || !c.airFrom || c.airT < 0.12 || c.rolled || c.body.isSub) return false;
    c.rolled = true; c.rollT = 0.62; c.tank = Math.min(1, c.tank + 0.3);
    this.on('trick', {});
    return true;
  }

  roll(dt) { for (const c of this.boats) c.rollT = Math.max(0, c.rollT - dt); }

  /** How far a boat is from the middle of the course. */
  away(c) { const p = this.course.at(c.s), q = c.body.position; return Math.hypot(q.x - p.x, q.z - p.z); }

  putBack(c, s = c.s) {
    c.s = s;
    this.place(c, this.course.at(s), 0, null, 12);
    c.prog = this.fromLine(s) + Math.round((c.prog - this.fromLine(s)) / this.L) * this.L;
    c.lostT = 0; c.airFrom = null; c.airT = 0;
    c.side = this.sideOf(c.body.position, this.course.gates[c.nextGate]);
  }

  /** Everyone along the course: gates, laps, and lost boats put back. */
  goRound(dt) {
    const { gates } = this.course, n = gates.length;
    for (const c of this.boats) {
      const b = c.body, q = b.position, s0 = c.s;
      for (let k = 0; k < 2; k++) { const p = this.course.at(c.s); c.s += clamp((q.x - p.x) * Math.sin(p.heading) + (q.z - p.z) * Math.cos(p.heading), -3, 3); }
      c.prog += c.s - s0;
      const g = gates[c.nextGate], side = this.sideOf(q, g);
      if (c.side < 0 && side >= 0) {
        const off = Math.hypot((q.x - g.x) * Math.cos(g.heading) - (q.z - g.z) * Math.sin(g.heading), this.course.sub ? q.y - g.y : 0);
        const clean = off <= g.width / 2 + 1.2;
        if (clean || off <= g.width * 1.25) this.through(c, g, clean);
      }
      c.side = this.sideOf(q, gates[c.nextGate]);
      if (c.finished) continue;
      // Rivals never get lost for long; a pupil who misses a gate altogether, runs aground or stops is lifted back.
      const past = this.fromLineOf(gates[c.nextGate].s, c.s);
      const lost = (past > 40 && past < this.L * 0.4) || this.away(c) > 120 || b.beachedTime > 0.8 || (this.rt > 4 && b.speed < 2 && !c.in.brake);
      c.lostT = lost ? c.lostT + dt : 0;
      if (c.lostT > (past > 40 || this.away(c) > 120 ? 0.3 : 1.8)) {
        this.putBack(c, past > 0 && past < this.L * 0.4 ? gates[c.nextGate].s - 28 : c.s);
        if (c.isPlayer) this.on('back', {});
      }
    }
    if (n === 0) throw new Error('no gates');
  }

  /** Metres from place a on to place b, between minus half a lap and half a lap. */
  fromLineOf(a, b) { const d = ((b - a) % this.L + this.L) % this.L; return d > this.L / 2 ? d - this.L : d; }

  through(c, g, clean) {
    c.nextGate = (g.index + 1) % this.course.gates.length;
    if (clean) c.tank = Math.min(1, c.tank + 0.1);
    if (c.isPlayer) this.on('gate', { clean, finish: g.index === 0 });
    if (g.index !== 0 || c.finished) return;
    if (!c.begun) { c.begun = true; c.lapAt = this.rt; return; }
    const time = c.lapLast = this.rt - c.lapAt;
    c.lapAt = this.rt; c.lap++;
    if (!c.best || time < c.best) c.best = time;
    if (c.lap >= this.laps && !this.attract) this.finish(c);
    else if (c.isPlayer) this.on('lap', { lap: c.lap, time, last: c.lap === this.laps - 1 });
  }

  finish(c) {
    c.finished = true; c.finishT = this.rt; this.finished.push(c); c.superT = 0; c.towT = 0;
    if (c.isPlayer) { this.phase = 'done'; this.doneT = 0; }
    this.on('finish', { boat: c, place: this.finished.length, time: c.finishT });
  }

  result() {
    const order = [...this.finished, ...this.boats.filter((c) => !c.finished).sort((a, b) => b.prog - a.prog)];
    return { order, place: order.indexOf(this.player) + 1 };
  }

  /** Rivals wait a little when far ahead of the player and hurry when behind (`tough`); `ease` slows them. */
  keepClose() {
    const ref = this.player ? this.player.prog : this.order.reduce((s, c) => s + c.prog, 0) / this.boats.length;
    for (const c of this.boats) {
      if (c.isPlayer) { c.topMul = 1; continue; }
      const d = c.prog - ref;
      const wait = d > 260 ? 0.3 : d > 130 ? 0.2 : d > 50 ? 0.1 : d > 20 ? 0.04 : 0, hurry = d < -110 ? 0.12 : d < -30 ? 0.07 : 0;
      c.topMul = (!this.player ? 1 - clamp(d, -60, 60) * 0.0015 : 1 - wait * (1 - 0.6 * this.tough) + hurry * (0.4 + 0.9 * this.tough)) * (c.ease ?? 1);
    }
  }

  // ---------------------------------------------------------------- on the water
  collect(dt) {
    const c = this.player;
    for (const o of this.items) if (o.goneT > 0) o.goneT -= dt;
    if (!c || c.finished || (this.trial && !this.items.length)) return;
    const q = c.body.position, far = c.stats.reach + 0.6;
    for (const o of this.items) {
      if (o.goneT > 0) continue;
      const dx = o.x - q.x, dz = o.z - q.z, d = Math.hypot(dx, dz);
      if (d > far) continue;
      if (this.course.sub ? Math.abs(o.y - q.y) > far : o.up > 0 && this.sea.meanHeight(o.x, o.z) + o.up - q.y > 3.4) continue;
      o.goneT = 25;
      if (o.type === 'shell') { c.shells++; this.on('shell', { x: o.x, z: o.z }); } else { c.tank = Math.min(1, c.tank + 0.4); this.on('fuel', {}); }
    }
  }

  /** Something slowed a boat: `hard` 0 to 1. Super Boost and a tow go straight through. */
  knock(c, hard, what) {
    if (c.superT > 0 || c.towT > 0 || c.finished) return false;
    const keep = 1 - hard * (1 - c.stats.tough * 0.8);
    c.body.velocity.x *= keep; c.body.velocity.z *= keep;
    c.slowT = Math.max(c.slowT, 1.1 * hard * (1 - c.stats.tough * 0.5));
    if (c.isPlayer) this.on('knock', { what, hard });
    return true;
  }

  bosses(dt) {
    const p = this.player;
    for (const c of this.boats) {
      if (c.isPlayer || c.finished || !p || this.rt < 6) continue;
      const gap = c.prog - p.prog, near = c.body.position.distanceTo(p.body.position), has = (k) => c.boss === k || c.boss === 'all';
      // Every rival has a little boost now and then, more in later races.
      if ((c.turboCD -= dt) <= 0) { const zip = has('turbo'); c.turboCD = zip ? 6 : 11 - this.tough * 3 + (c.id % 3); if (gap < 90) { c.turboT = zip ? 2.4 : 1.1; if (near < 60) this.on('zip', { boat: c }); } }
      if ((c.trickCD -= dt) > 0) continue;
      if (has('barrels') && gap > 4 && gap < 110) {
        c.trickCD = 4.6;
        const b = c.body;
        this.barrels.push({ x: b.position.x - b.forward.x * 5, z: b.position.z - b.forward.z * 5, y: b.position.y, t: 26, by: c, spin: Math.random() * 6 });
        this.on('barrel', { boat: c });
      } else if (has('splash') && near < 15) {
        c.trickCD = 7;
        this.on('splash', { boat: c });
        for (const o of this.boats) {
          if (o === c) continue;
          _a.subVectors(o.body.position, c.body.position).setY(0);
          const d = _a.length();
          if (d > 19 || !this.knock(o, 0.32, 'splash')) continue;
          o.body.velocity.addScaledVector(_a.normalize(), 7).setY(3);
        }
      } else if (has('ink') && gap > 2 && gap < 60 && p.superT <= 0) { c.trickCD = 9; p.inkT = 2.8 * (1 - p.stats.tough * 0.4); this.on('ink', { boat: c }); } else c.trickCD = 0.6;
    }
    for (const k of this.barrels) {
      k.t -= dt;
      for (const c of this.boats) {
        const q = c.body.position;
        if (k.t <= 0 || (c === k.by && k.t > 24) || Math.hypot(q.x - k.x, q.z - k.z) > 2.9 || (this.course.sub ? Math.abs(q.y - k.y) > 3 : c.body.airborne && q.y - this.sea.heightAt(k.x, k.z) > 1.6)) continue;
        k.t = 0; k.hit = true;
        this.knock(c, 0.5, 'barrel');
        this.on('burst', { x: k.x, z: k.z, mine: c.isPlayer });
      }
    }
    if (this.barrels.some((k) => k.t <= 0)) this.barrels = this.barrels.filter((k) => k.t > 0);
  }

  /** Boat against boat (from Wave Riders' Game.js): each hull is two balls along its length; they push apart by weight and swap some speed. */
  bump() {
    const bs = this.boats;
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const A = bs[i].body, B = bs[j].body, ha = A.hull, hb = B.hull;
      const ra = Math.max(0.8, ha.width * 0.5), la = ha.length * 0.25, rb = Math.max(0.8, hb.width * 0.5), lb = hb.length * 0.25;
      if (A.position.distanceToSquared(B.position) > (la * 2 + lb * 2 + ra + rb) ** 2) continue;
      // Light and heavy boats bump more alike than they really would.
      const ma = Math.sqrt(ha.mass) * (bs[i].superT > 0 ? 4 : 1), mb = Math.sqrt(hb.mass) * (bs[j].superT > 0 ? 4 : 1), wa = mb / (ma + mb), wb = ma / (ma + mb);
      for (let sa = -1; sa <= 1; sa += 2) for (let sb = -1; sb <= 1; sb += 2) {
        _a.copy(A.position).addScaledVector(A.forward, sa * la);
        _b.copy(B.position).addScaledVector(B.forward, sb * lb);
        const d = _n.subVectors(_b, _a).length(), pen = ra + rb - d;
        if (pen <= 0 || d < 1e-4) continue;
        _n.divideScalar(d);
        A.position.addScaledVector(_n, -pen * wa * 0.5); B.position.addScaledVector(_n, pen * wb * 0.5);
        const vn = _v.subVectors(B.velocity, A.velocity).dot(_n);
        if (vn >= 0) continue;
        const jn = -1.35 * vn / (1 / ma + 1 / mb);
        A.velocity.addScaledVector(_n, -jn / ma); B.velocity.addScaledVector(_n, jn / mb);
        const hit = Math.min(1, -vn / 8);
        if (hit > 0.2 && (bs[i].isPlayer || bs[j].isPlayer)) this.on('bump', { hit });
      }
    }
  }
}

/**
 * The player's controls into the boat's: keys steer left and right (the boat goes by itself; down brakes, or dives and rises in the
 * submarine), the thumb stick the same. With no steering, the boat gently follows the course.
 */
export function playerDrive(c, dt, inp, race) {
  const b = c.body, { sub } = race.course;
  let steer = inp.right - inp.left, up = inp.up - inp.down;
  if (inp.stick) { const { x, y } = inp.stick; steer = Math.abs(x) > 0.14 ? clamp(x * 1.25, -1, 1) : 0; up = Math.abs(y) > 0.4 ? -y : 0; }
  const p = race.course.at(c.s + 14 + b.speed * 0.7), err = wrapA(Math.atan2(p.x - b.position.x, p.z - b.position.z) - b.heading);
  if (!steer && Math.abs(err) < 1.4) steer = -clamp(err * 1.6, -HELP, HELP);
  // Steering held too long would turn the boat right round: less of it the further round it is.
  const round = wrapA(b.heading - race.course.at(c.s).heading);
  if (steer * round < 0 && Math.abs(round) > 0.7) steer *= Math.max(0.12, 1 - (Math.abs(round) - 0.7) * 1.6);
  Object.assign(c.in, { steer, brake: !sub && up < -0.5, dive: sub ? up : 0, boost: !!inp.boost });
}

/** Where everyone starts in a cup race: rivals in front, the pupil at the back (there's more to overtake). */
export const gridOf = (rivals, player) => [...rivals, player];
