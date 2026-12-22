/**
 * How a race car drives: the six cars' numbers, one tick of arcade physics (drift, jumps, walls) and the rival drivers. Needs no page, so
 * scripts/overdrive-play.mjs can race it. From Overdrive Riot by 0xInsiderhq (MIT); the last three cars, Overdrive and easier
 * rivals are the hub's.
 */
import * as THREE from 'three';

export const GRAV = 32;
export const MODELS = {
  buggy: { name: 'RAZORBACK', desc: 'Good at everything', top: 30, accel: 25, grip: 7.6, turn: 2.75, hp: 100, mass: 1 },
  truck: { name: 'MAULER', desc: 'Tough but slower', top: 28, accel: 21.5, grip: 7.2, turn: 2.5, hp: 145, mass: 1.5 },
  wedge: { name: 'STILETTO', desc: 'Fast but fragile', top: 32.5, accel: 27.5, grip: 8.0, turn: 2.9, hp: 78, mass: 0.85 },
  monster: { name: 'BIG WHEEL', desc: 'Shoves everyone aside', top: 29, accel: 24, grip: 7.8, turn: 2.6, hp: 170, mass: 2.4 },
  hover: { name: 'SKIMMER', desc: 'Floats: never slides on ice', top: 31.5, accel: 26.5, grip: 8.4, turn: 3.0, hp: 100, mass: 0.9, floats: true },
  rocket: { name: 'COMET', desc: 'The fastest of all', top: 34, accel: 30, grip: 8.2, turn: 2.9, hp: 95, mass: 0.95 },
};

// ------------------------------------------------------------------ the car
const V = THREE.Vector3;
export class Car {
  constructor(o) {
    this.key = o.key; this.name = o.name; this.color = o.color; this.model = o.model; this.isPlayer = !!o.isPlayer; this.skill = o.skill ?? 0.9; this.mass = MODELS[o.model].mass; this.ease = o.ease ?? 1; this.overT = 0; this.id = o.id ?? 0;
    this.pos = new V(); this.vel = new V(); this.h = 0; this.y = 0; this.vy = 0; this.roadY = 0; this.onGround = true;
    this.in = { thr: 0, steer: 0, fire: false, mine: false, nitro: false }; this.q = {};
    this.pitch = 0; this.roll = 0; this.bob = 0; this.bobV = 0; this.lane = 0; this.laneGoal = 0; this.laneT = 0;
    this.kills = 0; this.setStats(o.stats);
  }
  setStats(st) { this.st = st; this.maxHp = st.hp; this.hp = st.hp; }
  refill() { this.ammo = { fire: this.st.fire, mine: this.st.mine, nitro: this.st.nitro }; }
  place(T, i, lat, fwd = 0) {
    this.pos.set(T.px[i] + T.nx[i] * lat, 0, T.pz[i] + T.nz[i] * lat); this.y = this.roadY = T.py[i];
    this.h = T.ang[i]; this.vel.set(T.tx[i] * fwd, 0, T.tz[i] * fwd); this.vy = 0; this.onGround = true; this.idx = i; this.lane = lat; this.laneGoal = lat;
    this.alive = true; this.hp = this.maxHp; this.nitroT = 0; this.inv = 0; this.fireCD = 0; this.stuckT = 0; this.revT = 0; this.airT = 0; this.wrongT = 0; this.lostT = 0;
    T.query(this.pos.x, this.pos.z, i, this.q);
  }
  get speed() { return Math.hypot(this.vel.x, this.vel.z); }
  get fwdSpeed() { return this.vel.x * Math.sin(this.h) + this.vel.z * Math.cos(this.h); }
}

// one physics tick. hooks: onWall(car, impact), onLand(car, impact), onLava(car)
export function stepCar(c, T, dt, hooks) {
  const st = c.st, inp = c.in;
  const fx = Math.sin(c.h), fz = Math.cos(c.h), sx = fz, sz = -fx;
  let vf = c.vel.x * fx + c.vel.z * fz, vs = c.vel.x * sx + c.vel.z * sz;
  const nitro = c.nitroT > 0;
  if (c.onGround) {
    const over = c.overT > 0, top = st.top * (nitro ? 1.4 : 1) * (over ? 1.22 : 1) * (c.topMul || 1), thr = inp.thr;
    if (thr > 0) { if (vf < top) vf += thr * st.accel * (nitro ? 1.8 : 1) * (over ? 1.5 : 1) * Math.max(0.12, 1 - (vf / top) ** 2) * dt; }
    else if (thr < 0) { if (vf > 0.5) vf += thr * 44 * dt; else vf = Math.max(-top * 0.4, vf + thr * st.accel * 0.6 * dt); }
    if (vf > top) vf -= (vf - top) * 1.6 * dt;
    vf -= vf * (thr === 0 ? 0.85 : 0.2) * dt;
    const g = st.grip * (MODELS[c.model].floats ? 1 : T.pl.grip) * (over ? 1.25 : 1), vs0 = Math.abs(vs);
    vs *= Math.exp(-g * dt);
    if (vf > 2) vf = Math.sqrt(vf * vf + (vs0 * vs0 - vs * vs) * 0.9); // most of the slide is carried into forward speed (the original's sum let a wiggling car go ever faster)
    const sp = Math.abs(vf), tf = (0.4 + 0.6 * Math.min(1, sp / 9)) * (1 - 0.2 * Math.min(1, sp / st.top));
    c.yawRate = inp.steer * st.turn * tf * (vf < -0.5 ? -1 : 1);
    c.h += c.yawRate * dt;
  } else {
    c.yawRate = inp.steer * 0.9; c.h += c.yawRate * dt; vf -= vf * 0.04 * dt;
  }
  if (nitro) c.nitroT -= dt;
  if (c.overT > 0) c.overT -= dt;
  c.slip = vs;
  c.vel.x = fx * vf + sx * vs; c.vel.z = fz * vf + sz * vs;
  c.pos.x += c.vel.x * dt; c.pos.z += c.vel.z * dt;
  // walls
  const q = T.query(c.pos.x, c.pos.z, c.idx, c.q); c.idx = q.i;
  c._tdot = fx * T.tx[c.idx] + fz * T.tz[c.idx];
  const lim = T.hw - 1.1;
  if (Math.abs(q.off) > lim) {
    const sg = Math.sign(q.off), pen = Math.abs(q.off) - lim;
    c.pos.x -= q.nx * sg * pen; c.pos.z -= q.nz * sg * pen;
    const vn = c.vel.x * q.nx + c.vel.z * q.nz;
    if (vn * sg > 0) { c.vel.x -= q.nx * vn * 1.4; c.vel.z -= q.nz * vn * 1.4; c.vel.x *= 0.985; c.vel.z *= 0.985; const imp = Math.abs(vn); if (imp > 4 && hooks.onWall) hooks.onWall(c, imp, sg); }
    // steer the nose away from the wall a little so cars don't grind along it
    const along = Math.atan2(T.tx[c.idx], T.tz[c.idx]); let d = along - c.h; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < 1.4) c.h += d * Math.min(1, dt * 3);
  }
  // vertical: follow the road until it drops away faster than gravity
  const roadY = q.y;
  if (c.onGround) {
    const vyRoad = (roadY - c.roadY) / dt;
    if (vyRoad < c.vy - GRAV * dt * 1.35) { c.onGround = false; c.airT = 0; }
    else { c.y = roadY; c.vy = Math.max(-40, Math.min(40, vyRoad)); }
  }
  if (!c.onGround) {
    c.vy -= GRAV * dt; c.y += c.vy * dt; c.airT += dt;
    if (c.y <= roadY) { const imp = -c.vy; c.y = roadY; c.onGround = true; c.vy = 0; if (hooks.onLand && c.airT > 0.18) hooks.onLand(c, imp); if (q.gap && hooks.onLava) hooks.onLava(c); }
  }
  c.roadY = roadY;
  if (c.onGround && q.gap && hooks.onLava) hooks.onLava(c);
}

// ------------------------------------------------------------------ AI driver
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function aiDrive(c, T, cars, dt, race) {
  const N = T.N, sp = c.speed, st = c.st, i = c.idx, inp = c.in;
  c.laneT -= dt;
  if (c.laneT <= 0) { c.laneT = 1.2 + Math.random() * 2.4; c.laneGoal = (Math.random() * 2 - 1) * (T.hw - 2.4) * 0.55; }
  let goal = c.laneGoal;
  // go for a pickup if it is close ahead (armor when hurt)
  for (const p of race.pickups) { if (!p.active) continue; const ahead = (p.spot.i - i + N) % N; if (ahead > 8 && ahead < 70 && (p.type === 'cash' || c.hp < c.maxHp * 0.65)) { goal = p.spot.lat; break; } }
  // pass the car in front instead of ramming it
  for (const o of cars) { if (o === c || !o.alive) continue; const dp = (o.idx - i + N) % N; if (dp > 2 && dp < 16 && Math.abs(o.q.off - c.lane) < 2.4) goal = o.q.off > 0 ? o.q.off - 3.2 : o.q.off + 3.2; }
  // take the inside line through corners
  goal += T.cSign[i] * Math.min(1.4, T.cAhead[i]) * 1.6 * c.skill;
  if (T.gapAhead[i]) goal = 0;
  goal = Math.max(-(T.hw - 1.8), Math.min(T.hw - 1.8, goal));
  c.lane += (goal - c.lane) * Math.min(1, dt * 1.6);
  const look = Math.round(5 + sp * 0.45), j = (i + look) % N;
  const tx = T.px[j] + T.nx[j] * c.lane, tz = T.pz[j] + T.nz[j] * c.lane;
  const d = wrapA(Math.atan2(tx - c.pos.x, tz - c.pos.z) - c.h);
  let steer = Math.max(-1, Math.min(1, d * 2.7));
  const ca = T.cAhead[i];
  let target = st.top * (c.topMul || 1) * (1 - Math.min(0.56, Math.max(0, ca - 0.22) * 0.44)) * (0.9 + c.skill * 0.1);
  if (T.gapAhead[i]) target = st.top * 1.3;
  let thr = sp < target ? 1 : sp > target + 3 ? -0.7 : 0.2;
  if (Math.abs(d) > 1.1 && sp > 12) thr = -0.5;
  if (sp < 2 && race.t > 4 && c.onGround) c.stuckT += dt; else c.stuckT = 0;
  if (c.stuckT > 0.9) { c.revT = 0.8; c.stuckT = 0; }
  if (c.revT > 0) { c.revT -= dt; thr = -1; steer = -steer; }
  inp.thr = thr; inp.steer = steer;
  // weapons
  inp.fire = false; inp.mine = false; inp.nitro = false;
  const rocket = st.weapon >= 2, fx = Math.sin(c.h), fz = Math.cos(c.h);
  if (c.ammo.fire > 0 && c.fireCD <= 0 && race.rt > 3) for (const o of cars) {
    if (o === c || !o.alive || o.inv > 0) continue;
    const dx = o.pos.x - c.pos.x, dz = o.pos.z - c.pos.z, dist = Math.hypot(dx, dz); if (dist < 4 || dist > (rocket ? 55 : 38)) continue;
    const a = Math.abs(wrapA(Math.atan2(dx, dz) - c.h)); if (a < (rocket ? 0.5 : 0.22) && Math.random() < dt * (1.2 + c.skill * 2.6) * (o.isPlayer ? race.aggro : 1)) { inp.fire = true; break; }
  }
  if (c.ammo.mine > 0 && race.rt > 7 && (c.mineCD = (c.mineCD || 0) - dt) <= 0) for (const o of cars) {
    if (o === c || !o.alive) continue; const dx = o.pos.x - c.pos.x, dz = o.pos.z - c.pos.z, dist = Math.hypot(dx, dz);
    if (dist < 16 && dist > 3 && (dx * fx + dz * fz) < -0.85 * dist && Math.random() < dt * 1.1 * c.skill * (o.isPlayer ? race.aggro : 1)) { inp.mine = true; c.mineCD = 3; break; }
  }
  if (c.ammo.nitro > 0 && c.nitroT <= 0 && race.rt > 2 && c.onGround) {
    if ((ca < 0.28 && sp > st.top * 0.55 && Math.random() < dt * 0.7) || (T.gapAhead[i] && sp < st.top * 0.9)) inp.nitro = true;
  }
}
