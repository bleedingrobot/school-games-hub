/**
 * One hover race, a fixed tick at a time, with no page (scripts/hyperforge-play.mjs races every track). Craft live on the road itself: how far
 * round the lap (s), how far across (x) and how far above the middle of the road (y), so loops, twisters and bridges need no
 * special care: geom.js knows where each place is in the world. It only says what happened (`on`); main.js has the screens.
 */
import { HW, JUMP, clamp, gapRound, lerp, mod } from './geom.js';

export const TICK = 1 / 60;
/** How far across a craft can go before it touches the wall. */
export const EDGE = HW - 2.1;
export const HYPER_TIME = 8;
export const CELLS = 3;
const GRAV = 30;
/** How hard a bend pushes a craft outwards. */
const PUSH = 0.2;
const none = () => {};

export class Craft {
  constructor(o, id) {
    Object.assign(this, { id, key: o.key, name: o.name, craft: o.craft, color: o.color, finish: o.finish, st: o.stats, skill: o.skill ?? 0.9, ease: o.ease ?? 1, trick: o.trick ?? null, isPlayer: !!o.isPlayer });
    this.in = { steer: 0, boost: false, drift: false };
    this.maxShield = this.st.shield; this.energy = 1; this.sparks = 0; this.loops = 0; this.best = 0; this.finished = false; this.lapAt = 0;
    this.lane = 0; this.laneGoal = 0; this.laneT = Math.random() * 2; this.trickT = 5 + Math.random() * 3;
  }
  put(T, s, x, v = 0) {
    Object.assign(this, { s: mod(s, T.len), x, v, u: 0, y: 0, vy: 0, air: false, lean: 0, nose: 0, boostT: 0, padT: 0, hyperT: 0, slowT: 0, safeT: 0, out: false, spin: 0, drifting: false, scrape: 0, tow: false, wallT: 0 });
    this.shield = this.maxShield;
  }
  get dist() { return this.lap * this.T.len + this.s; }
}

export class Race {
  /** roster: who races, front of the grid first. trial: alone against the clock. attract: racing behind the menu. */
  constructor({ track, laps, roster, trial = false, attract = false, hurt = 1, tough = 0.5, on = none }) {
    Object.assign(this, { T: track, laps, trial, attract, hurt, tough, on });
    this.cars = roster.map((o, id) => { const c = new Craft(o, id); c.T = track; return c; });
    this.cars.forEach((c, k) => { c.put(track, -14 - k * 9, (k % 2 ? 1 : -1) * 4.6); c.lap = -1; });
    this.player = this.cars.find((c) => c.isPlayer) ?? null;
    this.sparks = track.sparks.map((p) => ({ ...p, t: 0 }));
    this.traps = [];
    this.order = [...this.cars]; this.finished = [];
    this.t = 0; this.rt = 0; this.countT = 3; this.introT = 0; this.doneT = 0; this.shake = 0; this.lastPlace = 0;
    this.phase = attract ? 'race' : 'intro';
    this.auto = false;
    if (attract) for (const c of this.cars) c.v = 80;
  }

  // ---------------------------------------------------------------- what a right answer gives
  hyper() { const p = this.player; p.hyperT = HYPER_TIME; p.energy = CELLS; p.shield = p.maxShield; }
  rescue() { const p = this.player; if (!p.out) return; this.back(p); p.safeT = 3; p.energy = CELLS; p.boostT = 1.5; }

  // ---------------------------------------------------------------- one tick
  step(dt, drive) {
    const { cars, player } = this;
    this.t += dt;
    if (this.phase === 'intro') { this.introT += dt; if (this.introT >= 2.8) { this.phase = 'count'; this.on('count', { n: 3 }); } } else if (this.phase === 'count') {
      const was = Math.ceil(this.countT); this.countT -= dt; const n = Math.ceil(this.countT);
      if (this.countT <= 0) { this.phase = 'race'; this.start = this.t; this.on('go', {}); } else if (n !== was) this.on('count', { n });
    }
    if (this.phase === 'intro' || this.phase === 'count') return;
    this.rt = this.t - (this.start ?? 0);
    for (const c of cars) {
      if (c.out) { c.spin += dt; if ((c.outT -= dt) <= 0) this.back(c); else { c.v *= Math.exp(-dt * 2.5); if (c.fell) c.y -= 40 * dt; else this.move(c, dt); } continue; }
      if (c.isPlayer && !this.auto && !c.finished && drive) drive(c, dt); else this.think(c, dt);
      this.fly(c, dt);
    }
    if (!this.trial) this.bump();
    this.things(dt);
    this.order = [...cars].sort((a, b) => (a.finished && b.finished ? a.time - b.time : a.finished ? -1 : b.finished ? 1 : b.dist - a.dist));
    this.pace();
    if (player && this.phase === 'race' && !this.trial) {
      const p = this.order.indexOf(player) + 1;
      if (p === 1 && this.lastPlace > 1 && this.rt > 6) this.on('lead', {});
      this.lastPlace = p;
    }
    // A pupil a long way behind isn't left flying alone.
    if (player && this.phase === 'race' && !this.trial && this.finished.length >= 3 && this.rt > this.finished[0].time + 45) { this.phase = 'done'; this.on('late', {}); }
    if (this.phase === 'done' && (this.doneT += dt) > 3.2) { this.phase = 'over'; this.on('over', this.result()); }
  }

  /** Rivals ease off when far ahead of the pupil and hurry when behind. */
  pace() {
    const ref = this.player ? this.player.dist : this.order.reduce((n, c) => n + c.dist, 0) / this.cars.length;
    for (const c of this.cars) {
      if (c.isPlayer) { c.mul = 1; continue; }
      const d = c.dist - ref, wait = clamp((d - 40) / 420, 0, 1) * 0.15, hurry = clamp((-d - 25) / 420, 0, 1) * 0.11;
      c.mul = (this.player ? 1 - wait * (1 - 0.55 * this.tough) + hurry * (0.35 + 0.9 * this.tough) : 1) * c.ease;
    }
  }

  fly(c, dt) {
    const { T } = this, i = T.index(c.s), st = c.st, on = c.in, hyper = c.hyperT > 0;
    c.i = i;
    for (const k of ['boostT', 'padT', 'hyperT', 'slowT', 'safeT', 'wallT']) if (c[k] > 0) c[k] -= dt;
    if (on.boost && !c.pressed && c.energy >= 1 && c.boostT <= 0 && !hyper) { c.energy -= 1; c.boostT = st.boost; this.on('boost', { c }); }
    c.pressed = on.boost;
    const bend = T.k[i], steer = clamp(on.steer, -1, 1);
    c.drifting = on.drift && !c.air && Math.abs(steer) > 0.2 && c.v > 40;
    if (c.drifting) { c.energy = Math.min(CELLS, c.energy + dt * (Math.abs(bend) > 0.0025 ? 0.5 : 0.16)); }
    // Speed: towards the top, faster with a boost, a pad, someone to follow, or Hyper.
    let top = st.top * (c.mul ?? 1);
    if (hyper) top *= 1.42; else if (c.boostT > 0) top *= 1.32; else if (c.padT > 0) top *= 1.26;
    if (c.tow) top *= 1.045;
    if (c.slowT > 0) top *= 0.62;
    if (on.drift && !hyper) top *= 0.93;
    if (c.finished) top *= 0.6;
    const quick = c.v < top ? st.accel * (hyper || c.boostT > 0 || c.padT > 0 ? 2.6 : 1) : c.slowT > 0 ? 3 : 0.75;
    c.v += (top - c.v) * (1 - Math.exp(-quick * dt));
    if (Math.abs(T.ty[i]) < 0.35) c.v -= 9 * T.ty[i] * dt;
    c.v = Math.max(c.v, 8);
    // Sideways: what the pupil steers, less what the bend pushes.
    const hold = st.grip * (c.drifting ? 1.42 : 1) * (hyper ? 1.25 : 1) * Math.min(1, c.v / 45) * (c.air ? 0.45 : 1);
    const want = steer * hold - (c.air ? 0 : bend * c.v * c.v * PUSH * (c.isPlayer ? 0.86 : 1));
    c.u += (want - c.u) * (1 - Math.exp(-dt * (c.air ? 3 : 8.5)));
    c.nose += (steer * (c.drifting ? 0.62 : 0.24) + clamp(c.u / 160, -0.2, 0.2) - c.nose) * (1 - Math.exp(-dt * 9));
    c.lean += (steer * 0.55 - c.lean) * (1 - Math.exp(-dt * 7));
    this.move(c, dt);
    this.walls(c, dt);
    this.air(c, dt);
    this.lapDone(c);
  }

  move(c, dt) {
    const s = c.s + c.v * dt;
    c.x += c.u * dt;
    c.passed = c.s;
    if (s >= this.T.len) c.lap++;
    c.s = mod(s, this.T.len);
    c.x = clamp(c.x, -EDGE - 1, EDGE + 1);
  }

  walls(c, dt) {
    c.scrape = 0;
    if (Math.abs(c.x) <= EDGE) return;
    const side = Math.sign(c.x), hit = c.u * side;
    c.x = side * EDGE;
    if (hit > 0) {
      if (hit > 13 && c.wallT <= 0) { c.wallT = 0.5; this.harm(c, (hit - 11) * 0.3); this.on('wall', { c, side, hit }); c.u = -c.u * 0.22; } else c.u = Math.min(0, c.u * side) * side;
      if (c.hyperT <= 0) { c.v *= Math.exp(-dt * 0.34); c.scrape = side; this.harm(c, 4 * dt); }
    }
  }

  air(c) {
    const { T } = this, dt = TICK, j = T.index(c.s), f = (c.s - T.s[j]) / (T.s[j + 1] - T.s[j]), floor = T.floor(j, f), i = c.i;
    if (c.air) {
      c.vy -= GRAV * dt; c.y += c.vy * dt; c.airT += dt;
      if (floor > -Infinity && c.y <= floor) {
        if (c.y < floor - 5) { this.knock(c, true); return; }
        c.y = floor; c.air = false; c.vy = 0; this.on('land', { c, air: c.airT });
      } else if (c.y < -9) this.knock(c, true);
      return;
    }
    // Off the end of a ramp: the faster, the further.
    if (floor === -Infinity || floor < c.y - 2) { c.air = true; c.airT = 0; c.vy = c.v * 0.165; this.on('jump', { c }); return; }
    if (i !== j && T.items.length) for (const o of T.items) if (o.k === 'loop' && o.end === j) { c.loops++; this.on('loop', { c }); }
    c.y = floor;
  }

  harm(c, n) {
    if (c.out || c.safeT > 0 || c.hyperT > 0 || c.finished || this.trial || this.attract) return;
    c.shield -= n * (c.isPlayer ? this.hurt : 0.5);
    if (c.isPlayer && n > 1) { this.shake += Math.min(0.5, n * 0.03); this.on('hurt', {}); }
    if (c.shield <= 0) this.knock(c, false);
  }

  /** Shield all gone, or into a gap: out for a moment, then back on the road. */
  knock(c, fell) {
    c.out = true; c.fell = fell; c.spin = 0; c.outT = fell ? 1.3 : 2; c.boostT = c.hyperT = c.padT = 0; c.shield = Math.max(0, c.shield);
    this.on('out', { c, fell });
  }
  back(c) {
    const { T } = this, { lap, energy } = c;
    let s = c.s;
    for (const o of T.items) if (o.k === 'jump' && Math.abs(gapRound(s, T.s[o.lip] + JUMP.gap / 2, T.len)) < 110) s = T.s[o.land] + 26;
    const on = mod(s, T.len), nextLap = c.s - on > T.len / 2 ? lap + 1 : lap;
    c.put(T, on, 0, 55); c.lap = nextLap; c.energy = Math.max(1, energy); c.safeT = 2;
    this.on('back', { c });
  }

  lapDone(c) {
    if (c.s >= c.passed || c.finished) return;
    if (c.lap < 1) { c.lapAt = this.rt; return; }
    const time = this.rt - c.lapAt;
    c.lapAt = this.rt; c.lastLap = time;
    if (!c.best || time < c.best) c.best = time;
    if (c.lap >= this.laps && !this.attract) {
      c.finished = true; c.time = this.rt; this.finished.push(c);
      if (c.isPlayer) { this.phase = 'done'; this.doneT = 0; }
      this.on('finish', { c, place: this.finished.length, time });
    } else {
      c.energy = Math.min(CELLS, c.energy + 1);
      if (c.trick === 'hyper') { c.boostT = 3.2; this.on('trick', { c }); }
      if (c.isPlayer) this.on('lap', { lap: c.lap, time, last: c.lap === this.laps - 1 });
    }
  }

  bump() {
    const { cars, T } = this;
    for (const c of cars) c.tow = false;
    for (let a = 0; a < cars.length; a++) for (let b = a + 1; b < cars.length; b++) {
      const p = cars[a], q = cars[b];
      if (p.out || q.out) continue;
      const ds = gapRound(q.s, p.s, T.len), dx = q.x - p.x;
      if (Math.abs(ds) < 42 && Math.abs(ds) > 8 && Math.abs(dx) < 3.4) (ds > 0 ? p : q).tow = true;
      if (Math.abs(ds) > 6.4 || Math.abs(dx) > 3.7 || Math.abs(p.y - q.y) > 2.5) continue;
      const mp = p.st.mass * (p.hyperT > 0 ? 6 : 1) * (p.trick === 'heavy' ? 3 : 1), mq = q.st.mass * (q.hyperT > 0 ? 6 : 1) * (q.trick === 'heavy' ? 3 : 1), side = Math.sign(dx) || (a % 2 ? 1 : -1), deep = 3.7 - Math.abs(dx), wp = mq / (mp + mq);
      p.x -= side * deep * wp; q.x += side * deep * (1 - wp);
      const rush = Math.max(0, (p.u - q.u) * side);
      p.u -= side * (7 + rush * 0.9) * wp; q.u += side * (7 + rush * 0.9) * (1 - wp);
      // The one behind loses a little speed.
      if (Math.abs(ds) > 3) { const back = ds > 0 ? p : q, front = ds > 0 ? q : p; if (back.v > front.v && back.hyperT <= 0) back.v = lerp(back.v, front.v, 0.06); }
      if (this.t - (p.hitAt ?? -1) > 0.35 || this.t - (q.hitAt ?? -1) > 0.35) {
        p.hitAt = q.hitAt = this.t;
        this.harm(p, 3 * wp + rush * 0.1); this.harm(q, 3 * (1 - wp) + rush * 0.1);
        this.on('bump', { p, q });
      }
    }
  }

  /** Pads, rings, charge strips, sparks and a champion's tricks. */
  things(dt) {
    const { T, cars } = this;
    for (const p of this.sparks) if (p.t > 0) p.t -= dt;
    for (const c of cars) {
      if (c.out) continue;
      const from = c.passed ?? c.s, over = (s, half = 0) => { const d = gapRound(s, from, T.len), e = gapRound(c.s, from, T.len); return d >= -half && d <= e + half; };
      if (!c.air) {
        for (const p of T.pads) if (over(p.s, p.l / 2) && Math.abs(c.x - p.x) < p.w / 2 + 1.6 && c.padT < 0.9) { c.padT = 1.15; c.v = Math.max(c.v, c.st.top * 1.02); this.on('pad', { c }); }
        for (const p of T.strips) if (over(p.s, p.l / 2) && Math.abs(c.x - p.x) < p.w / 2 + 1.2) { c.shield = Math.min(c.maxShield, c.shield + 60 * dt); c.energy = Math.min(CELLS, c.energy + 0.9 * dt); c.charging = 0.15; }
      }
      if (c.charging > 0) c.charging -= dt;
      for (const p of T.rings) if (over(p.s)) { c.padT = Math.max(c.padT, 0.8); c.energy = Math.min(CELLS, c.energy + 0.1); this.on('ring', { c }); }
      if (c.isPlayer || this.attract) for (const p of this.sparks) if (p.t <= 0 && over(p.s, 2.5) && Math.abs(c.x - p.x) < 3.4 && c.y < 4) { p.t = 12; c.sparks++; c.energy = Math.min(CELLS, c.energy + 0.07); this.on('spark', { c, p }); }
    }
    for (let k = this.traps.length - 1; k >= 0; k--) {
      const m = this.traps[k];
      m.t -= dt;
      const hit = cars.find((c) => c !== m.by && !c.out && c.hyperT <= 0 && c.safeT <= 0 && Math.abs(gapRound(c.s, m.s, T.len)) < 3.5 && Math.abs(c.x - m.x) < 3.2 && c.y < 2.5);
      if (hit) { hit.slowT = 0.9; this.on('trap', { c: hit, kind: m.kind }); }
      if (hit || m.t <= 0) { this.traps.splice(k, 1); this.on('untrap', { m }); }
    }
    for (const c of cars) if (c.trick && !c.out && this.phase === 'race' && (c.trickT -= dt) <= 0) this.play(c);
  }

  play(c) {
    c.trickT = 4.5 + Math.random() * 3;
    if (c.trick === 'bubbles' || c.trick === 'ice' || c.trick === 'all') {
      const m = { s: mod(c.s - 9, this.T.len), x: c.x, t: 9, by: c, kind: c.trick === 'ice' ? 'ice' : 'bubble' };
      if (this.T.hole[this.T.index(m.s)]) return;
      this.traps.push(m); this.on('trick', { c, m });
    } else if (c.trick === 'pulse') {
      let any = false;
      for (const o of this.cars) if (o !== c && !o.out && o.hyperT <= 0 && o.safeT <= 0 && Math.abs(gapRound(o.s, c.s, this.T.len)) < 26) { any = true; o.slowT = Math.max(o.slowT, 0.45); if (o.isPlayer) this.on('trap', { c: o, kind: 'pulse' }); }
      if (any) this.on('trick', { c, pulse: true }); else c.trickT = 0.6;
    }
  }

  result() {
    const order = [...this.finished, ...this.cars.filter((c) => !c.finished).sort((a, b) => b.dist - a.dist)];
    return { order, place: order.indexOf(this.player) + 1 };
  }

  // ---------------------------------------------------------------- how a rival flies
  think(c, dt) {
    const { T, cars } = this, i = T.index(c.s), ahead = T.ahead[i], on = c.in;
    if ((c.laneT -= dt) <= 0) { c.laneT = 1.4 + Math.random() * 2.6; c.laneGoal = (Math.random() * 2 - 1) * EDGE * 0.6; }
    let goal = c.laneGoal;
    if (Math.abs(ahead) > 0.0035) goal = Math.sign(ahead) * EDGE * 0.55 * c.skill;
    for (const p of T.pads) { const d = gapRound(p.s, c.s, T.len); if (d > 0 && d < 130 && (p.jump || (c.id + Math.round(p.s)) % 3)) goal = p.x; }
    for (const o of cars) { if (o === c || o.out) continue; const d = gapRound(o.s, c.s, T.len); if (d > 5 && d < 34 && Math.abs(o.x - c.x) < 3.6 && c.v > o.v - 2) goal = c.trick === 'heavy' && o.isPlayer ? o.x : o.x > 0 ? o.x - 5 : o.x + 5; }
    for (const m of this.traps) { const d = gapRound(m.s, c.s, T.len); if (m.by !== c && d > 0 && d < 60 && Math.abs(m.x - goal) < 4) goal = m.x > 0 ? m.x - 5.5 : m.x + 5.5; }
    goal = clamp(goal, -EDGE + 1.4, EDGE - 1.4);
    c.lane += (goal - c.lane) * Math.min(1, dt * 2.2);
    const push = T.k[i] * c.v * c.v * PUSH, need = (c.lane - c.x) * 2.6 + push;
    on.drift = Math.abs(push) > c.st.grip * 0.82;
    on.steer = clamp(need / (c.st.grip * (on.drift ? 1.42 : 1)), -1, 1);
    on.boost = !on.boost && c.energy >= 1 && c.boostT <= 0 && Math.abs(ahead) < 0.004 && this.rt > 3 && Math.random() < dt * (0.25 + c.skill * 0.5);
  }
}

/**
 * The pupil's controls: the craft flies by itself, they steer. When they don't, it gently holds its lane, so a bend carries it wide but not
 * straight into the wall.
 */
export function fly(c, race, inp) {
  const on = c.in, { T } = race, push = T.k[T.index(c.s)] * c.v * c.v * PUSH * 0.86;
  let steer = inp.stick ?? inp.right - inp.left;
  if (Math.abs(steer) < 0.05) steer = clamp((push * 0.7 - c.x * 0.25) / c.st.grip, -0.36, 0.36);
  // Letting go of a corner's outside is easier than holding it: a little help into the bend, none away from it.
  else if (steer * push > 0) steer *= 1.06;
  on.steer = clamp(steer, -1.06, 1.06); on.drift = !!inp.drift; on.boost = !!inp.boost;
}
