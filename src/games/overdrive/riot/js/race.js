/**
 * One race: the grid, the countdown, laps, bumps, knock-outs and pickups, one fixed tick at a time. It only says what happened (`on`);
 * the screens, camera and maths moments are main.js's. With no page and no `fx` it still races, so scripts/overdrive-play.mjs can
 * play every race. From Overdrive Riot by 0xInsiderhq (MIT), split from its main.js; Overdrive, the Quick fix, the time trial and easier
 * rivals are the hub's.
 */
import * as THREE from 'three';
import { Car, aiDrive, stepCar } from './drive.js';
import { Combat } from './fx.js';
import { layoutTrack } from './layout.js';

const V = THREE.Vector3;
export const STEP = 1 / 60;
export const OVERDRIVE_TIME = 8;
/** How hard the car follows the road by itself when nobody steers (a full turn is 1): enough for the bends, not for the corners. */
const HELP = 0.2;
export const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const rr = (a, b) => a + Math.random() * (b - a);
export const DUST = [0xc8905e, 0x6a6878, 0xf4f8ff, 0x4a3a34];
const none = () => {};
/** Stands in for the sparks and smoke when nobody is watching. */
export const NO_FX = { add: { spawn: none }, smoke: { spawn: none }, flash: none, ring: none, sparks: none, explode: none, update: none };

export class Race {
  /**
   * roster: [{ name, model, color, stats, skill, ease, isPlayer }] in grid order (first is at the front).
   * trial: laps alone against the clock. attract: the menu's race, with nobody playing. auto: the player's car drives itself.
   */
  constructor({ def, laps, roster, trial = false, attract = false, scene = new THREE.Scene(), fx = NO_FX, on = none, aggro = 1, hurt = 0.7, tough = 0.5 }) {
    Object.assign(this, { laps, trial, attract, scene, fx, on, aggro, hurt, tough });
    this.T = layoutTrack(def);
    this.combat = new Combat(scene, fx);
    this.cars = roster.map((o, id) => new Car({ ...o, id }));
    this.cars.forEach((c, slot) => {
      const g = this.T.gridSlot(slot);
      c.place(this.T, g.i, g.lat);
      c.refill();
      c.prog = c.idx >= this.T.N / 2 ? c.idx - this.T.N : c.idx; c.prevIdx = c.idx; c.lap = Math.floor(c.prog / this.T.N);
      Object.assign(c, { finished: false, kills: 0, coins: 0, best: 0, lapAt: 0 });
    });
    this.player = this.cars.find((c) => c.isPlayer) ?? null;
    if (!trial) this.combat.setupPickups(this.T);
    this.pickups = this.combat.pickups;
    this.order = [...this.cars];
    this.finished = [];
    this.t = 0; this.rt = 0; this.shake = 0; this.lastPos = 0; this.doneT = 0; this.introT = 0; this.countT = 3;
    this.phase = attract ? 'race' : 'intro';
    this.auto = false;
  }

  // ---------------------------------------------------------------- what the weapons call
  near(pos) { const ref = this.player ?? this.order[0]; return Math.hypot(pos.x - ref.pos.x, pos.z - ref.pos.z); }
  sfxAt(name, pos, vol = 1) { this.on('sfx', { name, vol: vol * Math.max(0, 1 - this.near(pos) / 75) ** 1.4 }); }
  shakeAt(pos, amt) { this.shake += amt * Math.max(0, 1 - this.near(pos) / 30); }

  damage(c, amt, by, kind) {
    if (!c.alive || c.inv > 0 || c.overT > 0 || (this.phase !== 'race' && this.phase !== 'done') || this.trial || c.finished) return;
    if (c.isPlayer) amt *= this.hurt;
    c.hp -= amt;
    if (by && by !== c) { c.lastBy = by; c.lastByT = this.t; }
    if (c.isPlayer) { this.shake += amt * 0.012; this.on('hurt', {}); }
    if (c.hp <= 0) this.knockOut(c, by, kind);
  }

  onPickup(c, type) {
    if (type === 'armor') { c.hp = Math.min(c.maxHp, c.hp + 35); if (c.isPlayer) this.on('armour', {}); } else { c.coins++; if (c.isPlayer) this.on('coin', {}); }
  }

  knockOut(c, by, kind) {
    const { T, fx } = this, N = T.N;
    c.alive = false; c.hp = 0; c.respawnT = 1.8; c.nitroT = 0; c.overT = 0; c.outKind = kind;
    // After a splash in the lava: back on the far side of the jump.
    const jump = kind === 'lava' ? T.gaps.find(([a, b]) => ((c.idx - a + N) % N) <= ((b - a + N) % N) + 3) : null;
    c.respawnIdx = jump ? (jump[1] + 18) % N : (c.idx - 3 + N) % N;
    const p = new V(c.pos.x, c.y + 0.8, c.pos.z);
    fx.explode(p, 1.5); this.sfxAt('boom', c.pos, 1); this.shakeAt(c.pos, 0.9);
    if (kind === 'lava') for (let k = 0; k < 20; k++) fx.add.spawn(p, new V(rr(-4, 4), rr(6, 14), rr(-4, 4)), rr(0.6, 1.2), 0.6, 0.2, 0xffd060, 0xff3a00, 1, 0, 0.5, 20, 2.5);
    const credit = by && by !== c ? by : (c.lastBy && this.t - c.lastByT < 3 ? c.lastBy : null);
    if (credit) credit.kills++;
    this.on('out', { car: c, by: credit, kind });
  }

  respawn(c) {
    c.place(this.T, c.respawnIdx, 0, 8);
    c.inv = 2.2;
    const p = new V(c.pos.x, c.y, c.pos.z);
    this.fx.ring(p, 4, 0x5ab8ff); this.fx.sparks(p.setY(c.y + 1), null, 16, 0xbfe8ff, 0x3a8aff, 6);
  }

  // ---------------------------------------------------------------- what a right answer gives
  giveOverdrive() { const p = this.player; p.overT = OVERDRIVE_TIME; p.hp = Math.max(p.hp, p.maxHp * 0.6); p.refill(); this.fx.ring(p.pos.clone().setY(p.y), 6, 0xffc83a); }
  /** The Quick fix: straight back, facing the right way, with full armour and weapons. */
  quickFix() { const p = this.player; if (p.alive) return; p.refill(); this.respawn(p); p.inv = 3.5; }

  // ---------------------------------------------------------------- one tick
  /** `drive(car, dt)` fills in the player's controls. */
  step(dt, drive) {
    const { T, cars, player } = this;
    this.t += dt;
    if (this.phase === 'intro') { this.introT += dt; if (this.introT >= 2.6) { this.phase = 'count'; this.on('count', { n: 3, lights: 1 }); } } else if (this.phase === 'count') {
      const prev = Math.ceil(this.countT);
      this.countT -= dt;
      const n = Math.ceil(this.countT);
      if (this.countT <= 0) { this.phase = 'race'; this.start = this.t; this.on('go', {}); } else if (n !== prev) this.on('count', { n, lights: 1 + (3 - n) * 2 });
    }
    const live = this.phase === 'race' || this.phase === 'done' || this.phase === 'over';
    this.rt = live ? this.t - (this.start ?? 0) : 0;
    for (const c of cars) {
      if (!c.alive) { if (live && (c.respawnT -= dt) <= 0) this.respawn(c); continue; }
      if (c.isPlayer && !this.auto && !c.finished && this.phase !== 'over' && drive) drive(c, dt); else aiDrive(c, T, cars, dt, this);
      if (!live) c.in.fire = c.in.mine = c.in.nitro = false;
      c.inv = Math.max(0, c.inv - dt); c.fireCD -= dt;
    }
    if (live) {
      for (const c of cars) if (c.alive) { this.act(c); stepCar(c, T, dt, this); }
      this.bump();
      this.countLaps(dt);
    }
    this.order = [...cars].sort((a, b) => (a.finished && b.finished ? a.finishT - b.finishT : a.finished ? -1 : b.finished ? 1 : b.prog - a.prog));
    this.keepClose();
    if (player && this.phase === 'race' && !this.trial) {
      const p = this.order.indexOf(player) + 1;
      if (p === 1 && this.lastPos > 1 && this.rt > 4) this.on('lead', {});
      this.lastPos = p;
    }
    this.combat.update(dt, this);
    // A pupil far behind isn't left driving alone for ever.
    if (player && this.phase === 'race' && !this.trial && this.finished.length && this.rt > this.finished[0].finishT + 50) { this.phase = 'done'; this.on('late', {}); }
    if (this.phase === 'done' && ((this.doneT += dt) > 3.4)) { this.phase = 'over'; this.on('over', this.result()); }
  }

  /** Rivals wait a little when far ahead of the player and hurry when behind (`tough`, 0 to 1: how little and how much); `ease` slows them. */
  keepClose() {
    const ref = this.player ? this.player.prog : this.order.reduce((s, c) => s + c.prog, 0) / this.cars.length;
    for (const c of this.cars) {
      if (c.isPlayer) { c.topMul = 1; continue; }
      const d = (c.prog - ref) / this.T.N;
      const wait = d > 0.3 ? 0.24 : d > 0.15 ? 0.15 : d > 0.05 ? 0.07 : 0, hurry = d < -0.12 ? 0.12 : d < -0.03 ? 0.07 : 0;
      c.topMul = (!this.player ? 1 : 1 - wait * (1 - 0.6 * this.tough) + hurry * (0.4 + 0.9 * this.tough)) * c.ease;
    }
  }

  act(c) {
    const i = c.in;
    if (i.fire && c.fireCD <= 0 && c.ammo.fire > 0) { this.combat.fire(c, this); c.ammo.fire--; c.fireCD = c.st.weapon >= 2 ? 0.5 : 0.24; }
    if (i.mine && !c.mineLatch && c.ammo.mine > 0 && this.combat.dropMine(c, this)) c.ammo.mine--;
    c.mineLatch = i.mine;
    if (i.nitro && !c.nitroLatch && c.ammo.nitro > 0 && c.nitroT <= 0) { c.nitroT = c.st.nitroTime ?? 1.3; c.ammo.nitro--; this.sfxAt('nitro', c.pos, c.isPlayer ? 1 : 0.5); }
    c.nitroLatch = i.nitro;
  }

  bump() {
    const cs = this.cars;
    for (let a = 0; a < cs.length; a++) for (let b = a + 1; b < cs.length; b++) {
      const P = cs[a], Q = cs[b];
      if (!P.alive || !Q.alive) continue;
      const dx = Q.pos.x - P.pos.x, dz = Q.pos.z - P.pos.z, d2 = dx * dx + dz * dz;
      if (d2 > 6.0 || Math.abs(P.y - Q.y) > 1.6) continue;
      const ma = P.mass * (P.overT > 0 ? 3 : 1), mb = Q.mass * (Q.overT > 0 ? 3 : 1);
      const d = Math.sqrt(d2) || 0.01, nx = dx / d, nz = dz / d, pen = 2.45 - d, wa = mb / (ma + mb), wb = ma / (ma + mb);
      P.pos.x -= nx * pen * wa; P.pos.z -= nz * pen * wa; Q.pos.x += nx * pen * wb; Q.pos.z += nz * pen * wb;
      const rv = (Q.vel.x - P.vel.x) * nx + (Q.vel.z - P.vel.z) * nz;
      if (rv >= 0) continue;
      const j = -1.3 * rv / (1 / ma + 1 / mb);
      P.vel.x -= nx * j / ma; P.vel.z -= nz * j / ma; Q.vel.x += nx * j / mb; Q.vel.z += nz * j / mb;
      if (-rv > 7) {
        const hit = (-rv - 7) * 0.5;
        this.damage(P, hit * mb / ma, Q, 'ram'); this.damage(Q, hit * ma / mb, P, 'ram');
        const mid = new V((P.pos.x + Q.pos.x) / 2, (P.y + Q.y) / 2 + 0.7, (P.pos.z + Q.pos.z) / 2);
        this.fx.sparks(mid, null, 12, 0xffe0a0, 0xff6a10, 8); this.sfxAt('hit', mid, 0.9);
        if (P.isPlayer || Q.isPlayer) this.shake += 0.2;
      }
    }
  }

  countLaps(dt) {
    const N = this.T.N, T = this.T;
    for (const c of this.cars) {
      let d = c.idx - c.prevIdx;
      if (d < -N / 2) d += N; else if (d > N / 2) d -= N;
      c.prog += d; c.prevIdx = c.idx;
      const lap = Math.floor(c.prog / N);
      if (lap > c.lap) {
        c.lap = lap;
        if (lap >= 1 && !c.finished) {
          const time = c.lapLast = this.rt - c.lapAt;
          c.lapAt = this.rt;
          if (!c.best || time < c.best) c.best = time;
          if (lap >= this.laps) this.finish(c);
          else { c.refill(); if (c.isPlayer) this.on('lap', { lap, time, last: lap === this.laps - 1, best: c.best === time }); }
        }
      }
      if (c.isPlayer && c.alive && this.phase === 'race') {
        const along = c.vel.x * T.tx[c.idx] + c.vel.z * T.tz[c.idx];
        c.wrongT = along < -3 ? (c.wrongT || 0) + dt : 0;
        // Stuck against a wall or going the wrong way for a while: lifted back onto the track.
        c.lostT = c.wrongT > 0 || (c.speed < 2 && this.rt > 3) ? (c.lostT || 0) + dt : 0;
        if (c.lostT > 3.5) { c.respawnIdx = c.idx; const { hp } = c; this.respawn(c); c.hp = hp; c.lostT = 0; }
      }
    }
  }

  finish(c) {
    c.finished = true; c.finishT = this.rt; this.finished.push(c);
    if (c.isPlayer) { this.phase = 'done'; this.doneT = 0; }
    this.on('finish', { car: c, place: this.finished.length, time: c.finishT });
  }

  result() {
    const order = [...this.finished, ...this.cars.filter((c) => !c.finished).sort((a, b) => b.prog - a.prog)];
    return { order, place: order.indexOf(this.player) + 1 };
  }

  // ---------------------------------------------------------------- what the driving calls
  onWall(c, imp, sg) {
    if (imp > 10) this.damage(c, (imp - 10) * 0.6, null, 'wall');
    this.fx.sparks(new V(c.pos.x + c.q.nx * sg * 1.1, c.y + 0.6, c.pos.z + c.q.nz * sg * 1.1), null, Math.min(18, Math.round(imp * 0.8)), 0xffe0a0, 0xff6a10, 9);
    this.sfxAt('wall', c.pos, Math.min(1, imp / 18));
    if (c.isPlayer) this.shake += imp * 0.008;
  }

  onLand(c, imp) {
    if (c.m) c.bobV -= imp * 0.05;
    this.sfxAt('land', c.pos, Math.min(1, imp / 12));
    if (c.isPlayer) { this.shake += imp * 0.01; this.on('land', { air: c.airT }); }
    const dust = DUST[this.T.def.planet];
    for (let k = 0; k < 10; k++) this.fx.smoke.spawn(new V(c.pos.x + rr(-1.5, 1.5), c.y + 0.2, c.pos.z + rr(-1.5, 1.5)), new V(rr(-3, 3), rr(0.5, 2), rr(-3, 3)), rr(0.6, 1.1), 0.8, 2.6, dust, dust, 0.4, 0, 1.5, -0.5);
  }

  onLava(c) { if (c.alive) this.knockOut(c, null, 'lava'); }
}

/**
 * The player's controls into the car's: keys steer left and right (the car goes by itself; down brakes), the thumb stick points
 * where to go on the screen. With no steering, the car gently follows the road.
 */
export function playerDrive(c, dt, inp, T, yaw) {
  let steer = inp.left - inp.right, thr = inp.brake ? -1 : 1;
  if (inp.stick) {
    const { x, y } = inp.stick, m = Math.min(1, Math.hypot(x, y));
    if (m > 0.18) {
      const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      const want = Math.atan2(rx * x + fx * -y, rz * x + fz * -y), d = wrapA(want - c.h);
      if (inp.follow && y > 0.75 && Math.abs(x) < 0.5) thr = -1; // Pulled straight back: brake.
      else steer = Math.max(-1, Math.min(1, d * 2.4));
    }
  }
  if (!steer && thr > 0 && c.speed > 4) {
    const j = (c.idx + Math.round(6 + c.speed * 0.4)) % T.N, d = wrapA(Math.atan2(T.px[j] - c.pos.x, T.pz[j] - c.pos.z) - c.h);
    if (Math.abs(d) < 1.2) steer = Math.max(-HELP, Math.min(HELP, d * 1.1));
  }
  // Steering held too long would turn the car across the road: less of it the further round the car is.
  const round = wrapA(c.h - T.ang[c.idx]);
  if (!inp.stick && thr > 0 && steer * round > 0 && Math.abs(round) > 0.35) steer *= Math.max(0.1, 1 - (Math.abs(round) - 0.35) * 2);
  // Nose against a wall: back out by itself.
  if (thr > 0 && c.speed < 1.5 && Math.abs(c.q.off) > T.hw - 1.8) { c.stuckT += dt; if (c.stuckT > 0.6) { c.revT = 0.6; c.stuckT = 0; } } else if (c.speed > 3) c.stuckT = 0;
  if (c.revT > 0) { c.revT -= dt; thr = -1; steer = -steer; }
  Object.assign(c.in, { steer, thr, fire: !!inp.fire, mine: !!inp.mine, nitro: !!inp.nitro });
}

/** Where everyone starts in a league race: rivals in front, the pupil at the back (there's more to overtake). */
export const gridOf = (rivals, player) => [...rivals, player];
