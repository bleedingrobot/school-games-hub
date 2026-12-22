/**
 * Everything that happens in a mission or a Robot Rush: the pupil's mech, the robots, shots, rockets, pickups and the steps to do. It draws
 * nothing and needs no page, so scripts/stride-play.mjs can play it. After Iron Stride by Ron Sissons (MIT): walk with one thumb, aim with the
 * other, laser heat, lock-on rockets, coloured beams to restock, robots that patrol, circle and call their friends.
 */
import { clamp, far, HALF, landOf, lerp, turnTo, WATER_Y } from './land.js';
import { ROBOTS, waveOf } from './missions.js';

export const STEP = 1 / 60, OVERDRIVE = 10, HOLD_R = 26, REPAIR = 0.7;
const BIG = 1e9, LASER_GAP = 0.27, LASER_HEAT = 5.6;
const rnd = (a, b) => a + (b - a) * Math.random();
/** Which way "ahead" and "right" are when looking along `a`. */
export const ahead = (a) => ({ x: Math.sin(a), z: Math.cos(a) });
export const right = (a) => ({ x: -Math.cos(a), z: Math.sin(a) });
export const middle = (e) => ({ x: e.x, y: e.y + e.mid, z: e.z });

export class Battle {
  /** o: { place, stats, mission } or { place, stats, rush: true }; losses, found (golden cogs had already), on(type, data). */
  constructor(o) {
    Object.assign(this, { rush: false, mission: null, losses: 0, found: [], on: () => {}, ...o });
    this.land = landOf(o.place);
    this.ease = Math.max(0.5, 1 - 0.1 * this.losses);
    this.level = (this.mission ? this.mission.level : 0.7);
    this.phase = 'play'; this.t = 0; this.still = 0; this.shake = 0;
    this.foes = []; this.shots = []; this.rockets = []; this.cores = []; this.later = [];
    this.kills = {}; this.beaten = 0; this.cogs = 0; this.score = 0; this.wave = 0; this.waveT = 2.5; this.repaired = false; this.gotCogs = [];
    const s = this.land.spots.start, look = Math.atan2(-s.x, -s.z), st = this.stats;
    this.you = { you: true, x: s.x, z: s.z, y: this.land.ground(s.x, s.z), vx: 0, vz: 0, speed: 0, yaw: look, look, pitch: 0, r: 2.6, mid: 6.4, armor: st.armor, max: st.armor, heat: 0, jam: 0, rockets: st.rockets, phase: 0, foot: 1, gun: 0, side: 0, safe: 2, over: 0, down: false, cockpit: false, low: st.armor };
    this.lock = { foe: null, t: 0, on: false }; this.aimed = 0; this.fresh = BIG;
    this.pickups = this.land.pickups.map((p) => ({ ...p, wait: 0 }));
    this.golden = this.land.cogs.map((c, i) => ({ ...c, i })).filter((c) => !this.found.includes(c.i));
    this.step_ = -1;
    if (this.mission) {
      for (let i = 0; i < this.mission.roam; i++) { const a = this.land.stand(0, 0, 220); if (far(a, s) > 130) this.add(i % 2 ? 'basher' : 'zipper', a.x, a.z, { extra: true }); }
      if (Math.random() < 0.4 && this.mission.i > 0) { const a = this.land.stand(0, 0, 170); this.add('golden', a.x, a.z, { extra: true }); }
      this.nextStep();
    } else this.goal = { text: 'Get ready!' };
  }

  // ---------------------------------------------------------------- robots
  add(kind, x, z, o = {}) {
    const T = ROBOTS[kind], hp = T.hp * (this.rush ? 0.7 + 0.075 * this.wave : 0.55 + 0.45 * this.level) * (0.4 + 0.6 * this.ease) * (o.hp ?? 1);
    const e = { kind, T, x, z, y: this.land.ground(x, z) + (T.fly ?? 0), yaw: rnd(0, 6.28), twist: 0, vx: 0, vz: 0, hp, max: hp, r: kind === 'truck' ? 3.6 : kind === 'mast' ? 2.2 : 2.7 * T.s, mid: kind === 'truck' ? 2.6 : kind === 'mast' ? 7 : T.fly ? 0 : kind === 'turret' ? 5 : 6.4 * T.s,
      alive: true, mood: 'walk', home: { x, z }, to: { x, z }, gun: rnd(0.8, 2.2), rgun: rnd(3, 6), way: Math.random() < 0.5 ? 1 : -1, wayT: rnd(2, 4), phase: rnd(0, 6), foot: 1, stuck: 0, hurt: 0, tag: false, trick: 5, act: null, bubble: 0, aim: 0, ...o };
    if (T.fly) e.r = 3.2;
    this.foes.push(e);
    return e;
  }
  /** Robots standing round a spot, not on top of the pupil. */
  group(kinds, at, rad, o) { return kinds.map((k) => { let p = this.land.stand(at.x, at.z, rad); for (let i = 0; i < 20 && far(p, this.you) < 55; i++) p = this.land.stand(at.x, at.z, rad + i * 4); return this.add(k, p.x, p.z, o); }); }
  tagged() { return this.foes.filter((e) => e.tag); }

  // ---------------------------------------------------------------- the steps of a mission
  nextStep() {
    const s = this.goal = this.mission.steps[++this.step_], { land, you } = this;
    if (!s) { this.goal = { text: 'Mission complete!' }; this.win(); return; }
    this.need = 1; this.done = 0; this.held = 0;
    const at = this.at = s.at ? land.spots[s.at] : null, tag = { tag: true };
    if (s.t === 'beat') { this.group(s.foes, at, 48, { ...tag, mood: s.alert ? 'fight' : 'walk' }); this.need = s.foes.length; }
    if (s.t === 'convoy') {
      for (let i = 0; i < s.n; i++) { const e = this.add('truck', 0, 0, { ...tag, leg: 0, frac: 0 }); this.drive(e, 260 + i * 22, true); }
      const first = this.tagged()[0];
      this.group(s.foes, first, 26, { mood: 'guard', boss_: first }); this.need = s.n;
    }
    if (s.t === 'cores') { this.need = s.n; for (let i = 0; i < s.n; i++) { const a = (i / s.n) * 6.28 + 0.6, p = land.stand(Math.cos(a) * (105 + (i % 2) * 55), Math.sin(a) * (105 + (i % 2) * 55), 30); this.cores.push({ ...p, y: land.ground(p.x, p.z) + 3 }); } s.foes.forEach((k, i) => { const c = this.cores[(i * 2 + 1) % this.cores.length]; this.group([k], c, 24, {}); }); }
    if (s.t === 'masts') { this.need = s.n; const spots = []; for (let i = 0; i < s.n; i++) { const a = (i / s.n) * 6.28 + 1.1, p = land.stand(Math.cos(a) * 125, Math.sin(a) * 125, 32); spots.push(p); this.add('mast', p.x, p.z, tag); } s.foes.forEach((k, i) => this.group([k], spots[i % s.n], 22, {})); }
    if (s.t === 'hold') { this.need = s.secs; this.waveT = 1; this.nth = 0; }
    if (s.t === 'boss') { const b = this.add(s.key, at.x, at.z - 6, { ...tag, big: true, yaw: Math.atan2(you.x - at.x, you.z - at.z) }); this.boss = b; this.group(s.foes, at, 44, { mood: 'walk' }); }
    this.on('step', { n: this.step_, goal: s });
  }
  /** Where to go now, or null. */
  marker() {
    const { you, goal } = this;
    if (this.rush) return this.near(this.foes);
    if (!goal || this.phase !== 'play') return null;
    if (goal.t === 'cores') return this.near(this.cores);
    if (goal.t === 'go' || goal.t === 'hold') return this.at;
    return this.near(this.tagged()) ?? this.at ?? you;
  }
  near(list) { let best = null, d = BIG; for (const e of list) { const q = far(e, this.you); if (q < d) { d = q; best = e; } } return best; }
  steps(dt) {
    const { goal, you } = this;
    if (this.rush) return this.waves(dt);
    if (goal.t === 'go') { if (far(you, this.at) < 34) this.doneStep(); return undefined; }
    if (goal.t === 'cores') { for (const c of this.cores) if (far(c, you) < 7.5) { c.gone = true; this.done++; this.on('core', c); } this.cores = this.cores.filter((c) => !c.gone); if (this.done >= this.need) this.doneStep(); return undefined; }
    if (goal.t === 'hold') {
      const inside = far(you, this.at) < HOLD_R;
      this.inside = inside;
      if (inside) this.held += dt;
      this.done = Math.floor(this.held);
      if ((this.waveT -= dt) <= 0 && this.foes.filter((e) => !e.extra).length < 4) { this.waveT = 7; const k = goal.foes[this.nth++ % goal.foes.length], a = rnd(0, 6.28), p = this.land.stand(this.at.x + Math.cos(a) * 85, this.at.z + Math.sin(a) * 85, 22); this.add(k, p.x, p.z, { mood: 'fight' }); }
      if (this.held >= goal.secs) { this.doneStep(); }
      return undefined;
    }
    const left = this.tagged().length;
    this.done = this.need - left;
    if (!left) this.doneStep();
    return undefined;
  }
  doneStep() { this.on('stepdone', { goal: this.goal }); this.boss = null; this.nextStep(); }
  win() { this.phase = 'win'; this.still = 0; for (const e of [...this.foes]) if (!e.T.flees) this.kill(e, true); this.on('win'); }
  waves(dt) {
    if (this.foes.some((e) => !e.extra)) return;
    if (this.wave && !this.cheered) { this.cheered = true; this.score += 100 * this.wave; this.on('wave-done', { n: this.wave, pts: 100 * this.wave }); this.waveT = 4.5; this.you.armor = Math.min(this.you.max, this.you.armor + 25); this.you.rockets = Math.min(this.stats.rockets, this.you.rockets + 4); }
    if ((this.waveT -= dt) > 0) return;
    this.wave++; this.cheered = false;
    this.level = 0.6 + 0.16 * this.wave;
    const list = waveOf(this.wave), boss = list.find((k) => ROBOTS[k].boss);
    for (const k of list) { const a = rnd(0, 6.28), p = this.land.stand(this.you.x + Math.sin(a) * 95, this.you.z + Math.cos(a) * 95, 25); const e = this.add(k, p.x, p.z, { mood: 'fight', hp: ROBOTS[k].boss ? 0.65 : 1 }); if (k === boss) { this.boss = e; e.big = true; } }
    this.goal = { text: `Wave ${this.wave}` };
    this.on('wave', { n: this.wave, boss });
  }

  // ---------------------------------------------------------------- aiming
  dir() { const { look, pitch } = this.you, c = Math.cos(pitch), a = ahead(look); return { x: a.x * c, y: Math.sin(pitch), z: a.z * c }; }
  /** Where the pupil looks from ({ o }), along what ({ d }), and how far along is past their own mech ({ skip }). The stage's camera uses it too. */
  eye() {
    const { you } = this, d = this.dir(), a = ahead(you.look);
    if (you.cockpit) return { o: { x: you.x + a.x * 1.7, y: you.y + 8.6, z: you.z + a.z * 1.7 }, d, skip: 2 };
    const o = { x: you.x - a.x * 20, y: you.y + 13 - d.y * 10, z: you.z - a.z * 20 }, x = you.x + d.x * 40 - o.x, y = you.y + 9 + d.y * 40 - o.y, z = you.z + d.z * 40 - o.z, l = Math.hypot(x, y, z);
    return { o, d: { x: x / l, y: y / l, z: z / l }, skip: 21 };
  }
  /** The robot nearest the middle of the view, in sight. */
  inView(cone, reach) {
    const { o, d, skip } = this.eye(), from = { x: this.you.x, y: this.you.y + 9.5, z: this.you.z };
    let best = null, bestA = cone;
    for (const e of this.foes) {
      const c = middle(e), x = c.x - o.x, y = c.y - o.y, z = c.z - o.z, l = Math.hypot(x, y, z);
      if (l > reach + skip || l < skip - 6) continue;
      const a = Math.acos(clamp((x * d.x + y * d.y + z * d.z) / l, -1, 1)) - Math.min(0.1, (e.r * 0.6) / l);
      if (a < bestA && this.land.sees(from, c)) { bestA = a; best = e; }
    }
    return best;
  }
  /** Turns the view gently towards a robot nearly in the middle, so a trackpad or a thumb is enough. */
  help(dt, want) {
    const { you } = this, e = this.target;
    if (!e || this.fresh < 0.25) return;
    const c = middle(e), D = far(c, you), H = c.y - you.y, need = turnTo(you.look, Math.atan2(c.x - you.x, c.z - you.z)), k = (want ? 1.7 : 0.55) * dt;
    you.look += clamp(need, -k, k);
    const s = you.cockpit ? (H - 8.6) / Math.hypot(D, H - 8.6) : (H - 13 + ((D + 20) * 4) / 60) / Math.max(4, ((D + 20) * 50) / 60 - 10);
    you.pitch += clamp(Math.asin(clamp(s, -0.55, 0.5)) - you.pitch, -k, k);
  }

  // ---------------------------------------------------------------- the pupil's mech
  /** pad: { x, y } stick (right, ahead), turn (keys), lookX, lookY (radians since last time), fire, lock. */
  drivePupil(dt, pad) {
    const { you, stats, land } = this;
    you.gun -= dt; you.safe = Math.max(0, you.safe - dt); this.fresh += dt;
    if (you.over > 0) { you.over -= dt; you.heat = 0; you.jam = 0; }
    if (you.down) return;
    if (pad.lookX || pad.lookY) this.fresh = 0;
    you.look = you.look - (pad.lookX ?? 0) - (pad.turn ?? 0) * 1.9 * dt; you.pitch = clamp(you.pitch - (pad.lookY ?? 0), -0.5, 0.45);
    if (pad.turn) this.fresh = Math.max(this.fresh, 0.1);
    let ix = clamp(pad.x ?? 0, -1, 1), iy = clamp(pad.y ?? 0, -1, 1);
    const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; } if (l < 0.12) ix = iy = 0;
    const wet = land.wet(you.x, you.z), hot = wet && land.place.hot, top = stats.speed * (wet ? 0.62 : 1) * (you.over > 0 ? 1.25 : 1) * (you.jam > 0 ? 0.45 : 1) * (iy < 0 ? 0.75 : 1), f = ahead(you.look), r = right(you.look);
    const wx = (f.x * iy + r.x * ix) * top, wz = (f.z * iy + r.z * ix) * top, k = Math.min(1, dt * 3.4);
    you.vx += (wx - you.vx) * k; you.vz += (wz - you.vz) * k;
    const x0 = you.x, z0 = you.z;
    you.x += you.vx * dt; you.z += you.vz * dt;
    land.push(you, you.r);
    for (const e of this.foes) { if (e.T.fly) continue; const dx = you.x - e.x, dz = you.z - e.z, d = Math.hypot(dx, dz), m = you.r + e.r * 0.85; if (d < m && d > 0.01) { you.x = e.x + (dx / d) * m; you.z = e.z + (dz / d) * m; } }
    you.speed = Math.hypot(you.x - x0, you.z - z0) / dt;
    you.y = land.ground(you.x, you.z);
    // Legs turn the way it walks; the body looks where the pupil looks.
    const go = Math.hypot(you.vx, you.vz);
    let want = you.yaw, back = 1;
    if (go > 1.5) { want = Math.atan2(you.vx, you.vz); if (Math.abs(turnTo(you.look, want)) > 1.75) { want += Math.PI; back = -1; } } else if (Math.abs(turnTo(you.yaw, you.look)) > 0.9) want = you.look;
    you.yaw += clamp(turnTo(you.yaw, want), -4.5 * dt, 4.5 * dt);
    you.phase += back * you.speed * dt * 0.4;
    const foot = Math.sign(Math.sin(you.phase * 1)) || 1;
    if (foot !== you.foot && you.speed > 2) { you.foot = foot; this.on('foot', you); }
    // Heat.
    if (hot && you.over <= 0) { this.warm(24 * dt); if (Math.random() < dt * 1.2) this.on('lava'); } else you.heat = Math.max(0, you.heat - (you.jam > 0 ? 42 : wet ? stats.cool * 1.9 : stats.cool) * dt);
    if (you.jam > 0) you.jam -= dt;
    this.target = this.inView(0.42, stats.reach);
    this.help(dt, pad.fire || pad.lock);
    if (pad.fire) this.laser();
    this.locking(dt, !!pad.lock);
    this.pick(dt);
  }
  warm(v) { const { you } = this; if (you.over > 0) return; you.heat += v; if (you.heat >= 100 && you.jam <= 0) { you.heat = 100; you.jam = 2.3; this.on('hot'); } }
  laser() {
    const { you, stats, land } = this;
    if (you.gun > 0 || you.jam > 0) return;
    you.gun = you.over > 0 ? LASER_GAP * 0.55 : LASER_GAP;
    this.warm(LASER_HEAT);
    const { o, d, skip } = this.eye();
    let hit = this.inView(0.15, 330), end;
    if (hit) end = middle(hit);
    else {
      let t = land.ray(o, d, 330, skip);
      for (const e of this.foes) { const c = middle(e), x = o.x - c.x, y = o.y - c.y, z = o.z - c.z, b = x * d.x + y * d.y + z * d.z, q = b * b - (x * x + y * y + z * z - e.r * e.r); if (q > 0 && -b - Math.sqrt(q) > skip - 4 && -b - Math.sqrt(q) < t) { t = -b - Math.sqrt(q); hit = e; } }
      end = { x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t };
    }
    you.side ^= 1;
    this.on('laser', { side: you.side, end, hit });
    if (hit) this.hurt(hit, stats.laser * (you.over > 0 ? 1.6 : 1), 'laser', end);
  }
  locking(dt, want) {
    const { you, lock, stats } = this;
    if (want && you.jam <= 0) {
      const e = this.inView(0.3, stats.reach + 60);
      if (e && e === lock.foe) { lock.t += dt; if (!lock.on && lock.t >= stats.lock) { lock.on = true; this.on('locked', e); } } else if (!lock.on || !lock.foe?.alive || !e) this.lock = { foe: e, t: 0, on: false };
    }
    if (!want && this.wanted) this.rocket();
    this.wanted = want;
  }
  rocket() {
    const { you, stats } = this;
    if (you.jam > 0 || you.down) return;
    if (you.rockets <= 0) { this.on('empty'); return; }
    const n = Math.min(4, you.rockets), foe = this.lock.foe?.alive ? this.lock.foe : this.inView(0.3, 260), power = this.lock.on ? 1.35 : 1, d = this.eye().d;
    you.rockets -= n; this.warm(8);
    for (let i = 0; i < n; i++) this.later.push({ t: i * 0.09, go: () => { this.rockets.push({ mine: true, foe, x: you.x, y: you.y + 10, z: you.z, dx: d.x + rnd(-0.12, 0.12), dy: d.y + (foe ? 0.35 : 0.05), dz: d.z + rnd(-0.12, 0.12), v: 78, turn: 4, life: 4.5, hit: stats.rocketHit * power }); this.on('rocket', you); } });
    this.lock = { foe: null, t: 0, on: false };
  }
  overdrive() { this.you.over = OVERDRIVE; this.on('overdrive'); }
  pick(dt) {
    const { you, stats } = this;
    for (const p of this.pickups) {
      if (p.wait > 0) { p.wait -= dt; continue; }
      if (far(p, you) > 7) continue;
      if (p.kind === 'armor') { if (you.armor >= you.max) continue; you.armor = Math.min(you.max, you.armor + 60); }
      if (p.kind === 'ammo') { if (you.rockets >= stats.rockets) continue; you.rockets = Math.min(stats.rockets, you.rockets + 12); }
      if (p.kind === 'cool') { if (you.heat < 30) continue; you.heat = 0; you.jam = 0; }
      p.wait = 35; this.on('pickup', p);
    }
    for (const c of this.golden) if (!c.gone && far(c, you) < 7.5) { c.gone = true; this.gotCogs.push(c.i); this.on('goldcog', c); }
  }
  ouch(dmg, from) {
    const { you } = this;
    if (you.down || you.safe > 0 || this.phase !== 'play') return;
    you.armor -= dmg * (0.45 + 0.55 * this.level) * this.ease; you.low = Math.min(you.low, you.armor); this.shake = Math.max(this.shake, 0.5);
    this.on('ouch', { from, dmg });
    if (you.armor > 0) return;
    you.armor = 0; you.down = true; you.vx = you.vz = 0; this.phase = 'down'; this.still = 0;
    this.on('boom', { ...middle(you), size: 3.4, kind: 'you' });
    this.on('down');
  }
  /** A right answer: back on its feet. */
  repair() { const { you } = this; you.down = false; you.armor = you.max * REPAIR; you.low = 0; you.heat = 0; you.jam = 0; you.safe = 4; you.blink = true; you.rockets = Math.max(you.rockets, 12); this.repaired = true; this.phase = 'play'; for (const e of this.foes) if (!e.big && far(e, you) < 40) { const p = this.land.stand(e.home.x, e.home.z, 20); if (far(p, you) > 40) { e.x = p.x; e.z = p.z; } } this.shots = []; }
  finish(pass) { if (this.phase === 'over') return; this.phase = 'over'; this.on('over', this.result(pass)); }
  result(pass = this.phase === 'win') { const { you } = this; return { pass, star: pass && !this.repaired && you.armor >= you.max / 2, t: this.t, beaten: this.beaten, kills: this.kills, cogs: this.cogs, score: this.score, wave: this.wave, golden: this.gotCogs }; }

  // ---------------------------------------------------------------- hits
  hurt(e, dmg, how, at) {
    if (!e.alive) return;
    if (e.bubble > 0) { if (how === 'rocket') { e.bubble = 0; this.on('pop', e); } else { this.on('bounce', { ...at }); return; } }
    e.hp -= dmg; e.hurt = 0.12;
    this.on('hit', { e, at: at ?? middle(e), dmg });
    if (e.mood !== 'fight' && !e.T.still && !e.T.road && !e.T.flees) { e.mood = 'fight'; }
    for (const o of this.foes) if (o !== e && !o.T.still && !o.T.road && !o.T.flees && o.mood !== 'fight' && far(o, e) < 55) o.mood = 'fight';
    if (e.hp <= 0) this.kill(e);
  }
  kill(e, quiet = false) {
    if (!e.alive) return;
    e.alive = false; this.foes = this.foes.filter((x) => x !== e);
    this.on('boom', { ...middle(e), size: e.big ? 7 : 3.4 * Math.max(0.8, e.T.s), kind: e.kind });
    if (quiet) return;
    this.kills[e.kind] = (this.kills[e.kind] ?? 0) + 1; this.beaten++;
    this.cogs += e.T.value; this.score += e.T.value * 5;
    this.shake = Math.max(this.shake, clamp(1.3 - far(e, this.you) / 110, 0, 1));
    this.on('kill', { e, value: e.T.value });
  }

  // ---------------------------------------------------------------- what the robots do
  drive(e, metres, snap) {
    const { road } = this.land;
    for (let left = metres; ;) {
      const a = road[e.leg], b = road[(e.leg + 1) % road.length], len = far(a, b);
      if (e.frac * len + left < len) { e.frac += left / len; e.x = lerp(a.x, b.x, e.frac); e.z = lerp(a.z, b.z, e.frac); const w = Math.atan2(b.x - a.x, b.z - a.z); e.yaw += snap ? turnTo(e.yaw, w) : clamp(turnTo(e.yaw, w), -0.04, 0.04); break; }
      left -= (1 - e.frac) * len; e.frac = 0; e.leg = (e.leg + 1) % road.length;
    }
    e.y = Math.max(this.land.ground(e.x, e.z), WATER_Y - 1);
  }
  move(e, dt) {
    const { T } = e, { you, land } = this;
    e.hurt -= dt;
    if (T.road) { this.drive(e, T.speed * dt); return; }
    const D = far(e, you), toYou = Math.atan2(you.x - e.x, you.z - e.z), sees = !you.down && D < T.sight;
    if (e.kind === 'mast') return;
    if (e.mood === 'walk' || e.mood === 'guard') { if (sees && D < T.sight * (e.big ? 0.42 : 0.62) && land.sees(middle(e), middle(you))) { if (e.mood === 'walk' || D < 60) { e.mood = 'fight'; this.on('spot', e); } } } else if (you.down) e.mood = 'walk';
    if (T.still) { if (sees) { e.twist += clamp(turnTo(e.yaw + e.twist, toYou), -T.turn * dt, T.turn * dt); this.shoot(e, D, dt); } return; }
    let gx = 0, gz = 0, go = 0;
    if (e.act) { this.acting(e, dt, D, toYou); return; }
    if (T.flees) { if (e.mood === 'fight' || D < 45) { const a = toYou + Math.PI + Math.sin(this.t * 0.7) * 0.7; gx = Math.sin(a); gz = Math.cos(a); go = D < 95 ? 1 : 0; } }
    else if (e.mood === 'fight') {
      if ((e.wayT -= dt) < 0) { e.wayT = rnd(2, 4.5); e.way *= -1; }
      const a = D > T.range * 1.15 ? toYou + 0.25 * e.way : D < T.range * 0.6 ? toYou + Math.PI - 0.5 * e.way : toYou + 1.5 * e.way;
      gx = Math.sin(a); gz = Math.cos(a); go = D > T.range * 1.15 ? 1 : 0.6;
      if (e.aim > 0) go = 0;
      if (T.tricks) this.trick(e, dt, D);
      if (e.big && far(e, e.home) > 95 && !this.rush) { const h = Math.atan2(e.home.x - e.x, e.home.z - e.z); gx = Math.sin(h); gz = Math.cos(h); go = 1; }
    } else {
      const boss = e.mood === 'guard' && e.boss_?.alive ? e.boss_ : null;
      if (boss) { if (far(e, boss) > 16) { e.to = { x: boss.x + 9 * e.way, z: boss.z + 9 }; go = 0.9; } } else if (far(e, e.to) < 6 || e.stuck > 1.5) { const r = e.big ? 12 : 34, a = rnd(0, 6.28); e.to = { x: e.home.x + Math.cos(a) * r, z: e.home.z + Math.sin(a) * r }; e.stuck = 0; } else go = 0.42;
      if (go) { const h = Math.atan2(e.to.x - e.x, e.to.z - e.z); gx = Math.sin(h); gz = Math.cos(h); }
    }
    if (e.dodge > 0) { e.dodge -= dt; const c = Math.cos(1.3 * e.way), s = Math.sin(1.3 * e.way), x = gx * c - gz * s; gz = gx * s + gz * c; gx = x; go = Math.max(go, 0.7); }
    if (e.mood === 'fight' && !T.flees && !you.down) { e.twist += clamp(clamp(turnTo(e.yaw, toYou), -1.8, 1.8) - e.twist, -2.6 * dt, 2.6 * dt); this.shoot(e, D, dt); } else e.twist += clamp(-e.twist, -dt, dt);
    this.walk(e, gx, gz, go * T.speed * (0.8 + 0.2 * this.ease), dt);
  }
  walk(e, gx, gz, speed, dt) {
    const { land } = this, { T } = e, wet = !T.fly && land.wet(e.x, e.z) ? 0.7 : 1, k = Math.min(1, dt * 3);
    e.vx += (gx * speed * wet - e.vx) * k; e.vz += (gz * speed * wet - e.vz) * k;
    const x0 = e.x, z0 = e.z;
    e.x += e.vx * dt; e.z += e.vz * dt;
    if (T.fly) { e.x = clamp(e.x, -HALF + 30, HALF - 30); e.z = clamp(e.z, -HALF + 30, HALF - 30); const y = land.ground(e.x, e.z) + T.fly + Math.sin(this.t * 2 + e.phase) * 1.4, b = land.boxes.find((q) => e.x > q.x0 - 5 && e.x < q.x1 + 5 && e.z > q.z0 - 5 && e.z < q.z1 + 5); e.y += (Math.max(y, b ? b.top + 5 : 0) - e.y) * Math.min(1, dt * 1.8); } else { land.push(e, e.r); e.y = land.ground(e.x, e.z); }
    const went = Math.hypot(e.x - x0, e.z - z0) / dt;
    if (speed > 2 && went < speed * 0.35) { e.stuck += dt; if (e.stuck > 0.5 && !(e.dodge > 0)) { e.dodge = 1.1; if (Math.random() < 0.4) e.way *= -1; } } else e.stuck = Math.max(0, e.stuck - dt * 2);
    if (Math.hypot(e.vx, e.vz) > 1) { const w = Math.atan2(e.vx, e.vz), d = turnTo(e.yaw, w), q = clamp(Math.abs(d) > 2.1 ? turnTo(e.yaw, w + Math.PI) : d, -T.turn * dt, T.turn * dt); e.yaw += q; if (e.mood === 'fight') e.twist -= q; }
    e.speed = went; e.phase += (went * dt * 0.42) / T.s;
    if (e.big) { const f = Math.sign(Math.sin(e.phase)) || 1; if (f !== e.foot && went > 2) { e.foot = f; this.on('foot', e); } }
  }
  /** From the end of a robot's arm. */
  hand(e) { const a = e.yaw + e.twist, f = ahead(a), r = right(a), s = e.T.s, side = (e.arm = -(e.arm ?? 1)) * 2.5 * s, y = e.T.fly ? 0 : e.kind === 'turret' ? 5.4 : 6.8 * s; return { x: e.x + f.x * 4 * s + r.x * side * (e.T.fly || e.kind === 'turret' ? 0.4 : 1), y: e.y + y, z: e.z + f.z * 4 * s + r.z * side * (e.T.fly || e.kind === 'turret' ? 0.4 : 1) }; }
  shoot(e, D, dt) {
    const { T } = e, { you, land } = this, slow = 1.45 - 0.45 * this.ease;
    e.gun -= dt; e.rgun -= dt;
    if (e.aim > 0) { // A Longshot draws a red line, then fires along it.
      e.aim -= dt;
      if (e.aim > 0.4) e.spot = middle(you);
      if (e.aim <= 0 && e.spot) { const from = this.hand(e), l = Math.hypot(e.spot.x - from.x, e.spot.y - from.y, e.spot.z - from.z) || 1; this.shots.push({ x: from.x, y: from.y, z: from.z, vx: ((e.spot.x - from.x) / l) * 170, vy: ((e.spot.y - from.y) / l) * 170, vz: ((e.spot.z - from.z) / l) * 170, dmg: T.dmg, life: 1.6, big: true, from: e }); this.on('shot', { e, big: true }); }
      return;
    }
    const facing = Math.abs(turnTo(e.yaw + e.twist, Math.atan2(you.x - e.x, you.z - e.z))) < 0.35;
    if (!facing || D > Math.max(T.range * 1.7, 95)) return;
    if (e.gun <= 0) {
      e.gun = T.rate * slow * rnd(0.85, 1.35);
      const c = middle(you);
      if (!land.sees(middle(e), c)) return;
      if (T.aim) { e.aim = T.aim * slow; e.spot = c; this.on('aim', e); return; }
      const from = this.hand(e), v = 58, t = Math.hypot(c.x - from.x, c.z - from.z) / v, lead = rnd(0, 0.75), off = 1.1 + D * 0.018;
      const x = c.x + you.vx * t * lead + rnd(-off, off) - from.x, y = c.y + rnd(-1.5, 1.5) - from.y, z = c.z + you.vz * t * lead + rnd(-off, off) - from.z, l = Math.hypot(x, y, z) || 1;
      this.shots.push({ x: from.x, y: from.y, z: from.z, vx: (x / l) * v, vy: (y / l) * v, vz: (z / l) * v, dmg: T.dmg, life: 2.6, from: e });
      this.on('shot', { e });
    }
    if (T.rockets && e.rgun <= 0) { e.rgun = T.rockets * slow * rnd(0.9, 1.3); for (let i = 0; i < 2; i++) this.later.push({ t: i * 0.25, go: () => { if (!e.alive) return; const h = this.hand(e), a = e.yaw + e.twist, f = ahead(a); this.rockets.push({ mine: false, foe: you, x: h.x, y: h.y + 3, z: h.z, dx: f.x, dy: 0.5, dz: f.z, v: 38, turn: 1.25, life: 4.2, hit: 9 }); this.on('rocket', e); } }); }
  }
  /** Boss tricks, one at a time, each with a warning. */
  trick(e, dt, D) {
    if (e.bubble > 0) e.bubble -= dt;
    if ((e.trick -= dt) > 0) return;
    const can = e.T.tricks.filter((k) => (k === 'stomp' ? D < 30 : k === 'charge' ? D > 26 && D < 95 : k === 'call' ? this.foes.length < 4 : e.bubble <= 0 && e.hp < e.max * 0.85));
    if (!can.length) { e.trick = 0.6; return; }
    const k = can[Math.floor(Math.random() * can.length)];
    e.trick = rnd(6, 8.5) * (1.4 - 0.4 * this.ease);
    if (k === 'bubble') { e.bubble = 6; this.on('bubble', e); return; }
    if (k === 'call') { for (let i = 0; i < 2; i++) { const p = this.land.stand(e.x, e.z, 34, Math.random, 18); this.add('drone', p.x, p.z, { mood: 'fight' }); } this.on('call', e); e.trick += 5; return; }
    e.act = { k, t: 0, hit: false, a: Math.atan2(this.you.x - e.x, this.you.z - e.z), r: 23 };
    this.on('warn', { e, k });
  }
  acting(e, dt, D, toYou) {
    const { act } = e, { you } = this;
    act.t += dt;
    if (act.k === 'stomp') {
      e.speed = 0;
      if (act.t > 1.35 && !act.hit) { act.hit = true; this.shake = Math.max(this.shake, clamp(1.6 - D / 60, 0, 1.4)); this.on('stomp', { e, r: act.r }); if (D < act.r) { this.ouch(26, e); const l = D || 1; you.vx = ((you.x - e.x) / l) * 32; you.vz = ((you.z - e.z) / l) * 32; } }
      if (act.t > 1.8) e.act = null;
      return;
    }
    if (act.t < 1) { act.a += clamp(turnTo(act.a, toYou), -1.2 * dt, 1.2 * dt); e.yaw += clamp(turnTo(e.yaw, act.a), -5 * dt, 5 * dt); e.twist *= 0.9; e.speed = 0; return; }
    this.walk(e, Math.sin(act.a), Math.cos(act.a), 40, dt);
    if (!act.hit && D < e.r + you.r + 2.5) { act.hit = true; this.ouch(26, e); const l = D || 1; you.vx = ((you.x - e.x) / l) * 30; you.vz = ((you.z - e.z) / l) * 30; }
    if (act.t > 2.5 || act.hit) { e.act = null; e.vx *= 0.2; e.vz *= 0.2; }
  }

  // ---------------------------------------------------------------- the clock
  fly(dt) {
    const { you, land } = this, near = (s, pad) => Math.hypot(s.x - you.x, s.z - you.z) < you.r + pad && s.y > you.y - 0.5 && s.y < you.y + 10.5;
    for (const s of this.shots) {
      s.life -= dt;
      for (let i = 0; i < (s.big ? 3 : 1) && s.life > 0; i++) { const k = dt / (s.big ? 3 : 1); s.x += s.vx * k; s.y += s.vy * k; s.z += s.vz * k; if (near(s, 0.35)) { s.life = 0; this.ouch(s.dmg, s.from); } else if (land.solid(s)) { s.life = 0; this.on('spark', s); } }
    }
    this.shots = this.shots.filter((s) => s.life > 0);
    for (const s of this.rockets) {
      s.life -= dt; s.age = (s.age ?? 0) + dt;
      const l = Math.hypot(s.dx, s.dy, s.dz) || 1; s.dx /= l; s.dy /= l; s.dz /= l;
      if (s.foe && (s.foe.alive || (s.foe.you && !you.down))) { const c = middle(s.foe), x = c.x - s.x, y = c.y - s.y, z = c.z - s.z, q = Math.hypot(x, y, z) || 1, k = clamp((s.turn + (s.mine ? s.age * 5 : 0)) * dt, 0, 1); s.dx += (x / q - s.dx) * k; s.dy += (y / q - s.dy) * k; s.dz += (z / q - s.dz) * k; }
      s.x += s.dx * s.v * dt; s.y += s.dy * s.v * dt; s.z += s.dz * s.v * dt;
      const hit = s.mine ? this.foes.find((e) => { const c = middle(e); return Math.hypot(c.x - s.x, c.y - s.y, c.z - s.z) < e.r + 1.2; }) : near(s, 1) ? you : null;
      if (!hit && s.life > 0 && !(s.age > 0.15 && land.solid(s))) { this.on('trail', s); continue; }
      s.life = 0;
      this.on('boom', { x: s.x, y: s.y, z: s.z, size: 1.3, kind: 'rocket' });
      if (!s.mine) { if (hit || Math.hypot(s.x - you.x, s.z - you.z) < 5) this.ouch(s.hit, null); continue; }
      for (const e of [...this.foes]) { const c = middle(e), d = Math.hypot(c.x - s.x, c.y - s.y, c.z - s.z) - e.r; if (e === hit || d < 5) this.hurt(e, e === hit ? s.hit : s.hit * 0.6 * (1 - Math.max(0, d) / 5), 'rocket', s); }
    }
    this.rockets = this.rockets.filter((s) => s.life > 0);
  }
  step(dt, pad) {
    if (this.phase === 'over') return;
    this.t += dt; this.shake = Math.max(0, this.shake - dt * 2.2);
    if (this.phase === 'down') { this.still += dt; for (const e of this.foes) this.move(e, dt); return; }
    this.drivePupil(dt, pad ?? {});
    for (const l of this.later) l.t -= dt;
    const due = this.later.filter((l) => l.t <= 0); if (due.length) { this.later = this.later.filter((l) => l.t > 0); for (const l of due) l.go(); }
    for (const e of [...this.foes]) this.move(e, dt);
    for (let i = 0; i < this.foes.length; i++) for (let j = i + 1; j < this.foes.length; j++) { const a = this.foes[i], b = this.foes[j]; if (a.T.still || b.T.still || a.T.road || b.T.road) continue; const dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz), m = a.r + b.r; if (d < m && d > 0.01) { const p = (m - d) / 2 / d; a.x += dx * p; a.z += dz * p; b.x -= dx * p; b.z -= dz * p; } }
    this.fly(dt);
    if (this.phase === 'play') this.steps(dt);
    else if (this.phase === 'win' && (this.still += dt) > 2.6) this.finish(true);
  }
}
