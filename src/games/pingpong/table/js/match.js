/**
 * One match with no page: the ball, both bats, the score and what the robot does. The screen (js/stage.js) draws it and
 * passes your finger or mouse in; scripts/pingpong-play.mjs plays it with pretend pupils. Points, serves, bounces, net cords and your shots
 * (swipe speed is power, up is topspin, sideways bends it) are Danji Tosaka's; the robot's misses, weak returns, tricks,
 * short games, Hyper Rally's balls and the hub's Power bat and point replay are the hub's.
 *
 * `on(type, data)` hears: hit, bounce, net, point, serve, trick, lives, lastChance, over.
 */
import * as THREE from 'three';
import { ALL_TRICKS, withTrick } from './foes.js';
import {
  BALL_R, FIXED_DT, KMH_DISPLAY_SCALE, NET_HALF_W, NET_TOP, RESTITUTION_TABLE, TABLE_HALF_L, TABLE_HALF_W, TABLE_Y,
  predictIncomingTrajectory, solveBallisticShot, stepBallPhysics,
} from './physics.js';

const { clamp, lerp } = THREE.MathUtils;

/** Shots at this speed (shown km/h) are smashes; this much sidespin is a banana, this much topspin counts as topspin. */
export const SMASH_KMH = 106;
export const BANANA_SPIN = 85;
export const TOPSPIN = 55;
/** The Power bat: for this many of your points or lost points, a bigger bat and harder shots. */
export const POWER_POINTS = 3;
/** A swipe that went through the ball in the last moment (seconds) still hits it. */
const SWIPE_SECONDS = 0.17;
/** Hyper Rally: balls to start with, and how the speed climbs a hit (up to the fastest). */
export const RALLY_BALLS = 3;
export const RALLY_QUICKEN = 0.018;
export const RALLY_FASTEST = 2;

export class Match {
  /** mode: 'match' | 'rally' | 'demo' */
  constructor({ foe, mode = 'match', on = () => {}, random = Math.random }) {
    this.foe = foe;
    this.mode = mode;
    this.on = on;
    this.random = random;
    this.play = foe.play;
    this.trick = foe.boss && foe.boss !== 'all' ? foe.boss : null;
    this.you = 0;
    this.them = 0;
    this.balls = RALLY_BALLS;
    this.hits = 0;
    this.server = 'YOU';
    this.phase = 'PAUSE'; // SERVE_YOU | SERVE_FOE | RALLY | PAUSE | OVER
    this.pause = 0.4;
    this.held = false;
    this.replayed = false;
    this.powerLeft = 0;
    this.time = 0;
    this.rally = 0;
    this.stats = { rally: 0, smash: 0, banana: 0, topspin: 0, streak: 0, kmh: 0 };
    this.run = 0;
    this.pace = this.play.pace;
    this.lastHit = null;
    this.bounceYou = 0;
    this.bounceFoe = 0;
    this.cooldown = 0;
    this.serveIn = 0;
    this.miss = null;
    this.ball = new THREE.Vector3(0, TABLE_Y + 0.25, 1.32);
    this.prev = this.ball.clone();
    this.vel = new THREE.Vector3();
    this.spin = new THREE.Vector3();
    this.yourPos = new THREE.Vector3(0, TABLE_Y + 0.18, 1.48);
    this.yourSwing = new THREE.Vector3();
    /** Your best swipe of the last moment, fading: a flick a blink early still counts. */
    this.flick = new THREE.Vector3();
    /** Where your bat has just been (x and height, a step at a time), so a swipe through the ball counts even if it began or ended wide. */
    this.path = [];
    this.foePos = new THREE.Vector3(0, TABLE_Y + 0.2, -1.48);
    this.foeTarget = this.foePos.clone();
    /** Where your finger or mouse wants the bat: x and height in metres. The screen sets it. */
    this.want = { x: 0, y: TABLE_Y + 0.2 };
    this.wantSmooth = { x: 0, y: this.want.y };
    this.landing = null;
    this.strike = null;
    this.strikeFoe = null;
  }

  get kmh() { return this.vel.length() * KMH_DISPLAY_SCALE; }
  get powered() { return this.powerLeft > 0; }
  /** Your sweet spot, sideways and up. */
  get reach() { const r = this.play.reach * (this.powered ? 1.3 : 1); return [0.2 * r, 0.24 * r]; }
  over() { return this.phase === 'OVER'; }
  /** 0 to 1: how fired up the robot is. It starts trying harder when you are two ahead, flat out at five. */
  get heat() { return this.mode === 'match' ? clamp((this.you - this.them - 1) / 4, 0, 1) * (this.play.fight ?? 0) : 0; }

  /** A right answer: the Power bat for the next few points. */
  givePower() { this.powerLeft = POWER_POINTS; }

  /** A right answer: the last point is played again (once a match), or one more ball in Hyper Rally. */
  replayPoint() {
    this.replayed = true;
    if (this.mode === 'rally') this.balls = 1;
    else this.them -= 1;
    this.held = false;
    this.phase = 'PAUSE';
    this.pause = 0.5;
  }
  /** The offer was turned down or answered wrong: the match is finished. */
  letItEnd() { this.held = false; this.#finish(); }

  /** Your tap: serve, if it's your serve. */
  tap() { if (this.phase === 'SERVE_YOU' && !this.held) this.#serve(-1); }

  /** Moves everything on by real seconds. */
  advance(dt) {
    if (this.held || this.phase === 'OVER') return;
    this.time += dt;
    this.acc = (this.acc ?? 0) + Math.min(0.05, dt) * this.pace;
    while (this.acc >= FIXED_DT) {
      this.acc -= FIXED_DT;
      this.#step(FIXED_DT, FIXED_DT / this.pace);
      if (this.held || this.phase === 'OVER') return;
    }
  }

  // ------------------------------------------------------------------ points

  #ready() {
    this.rally = 0;
    this.bounceYou = 0;
    this.bounceFoe = 0;
    this.lastHit = null;
    this.miss = null;
    this.landing = null;
    this.strike = null;
    this.strikeFoe = null;
    this.vel.set(0, 0, 0);
    this.spin.set(0, 0, 0);
    if (this.foe.boss === 'all') {
      const next = ALL_TRICKS[Math.floor((this.you + this.them) / 3) % ALL_TRICKS.length];
      if (next !== this.trick) {
        this.trick = next;
        this.play = withTrick(this.foe.play, next);
        this.on('trick', { trick: next });
      }
    }
    this.pace = this.mode === 'rally' ? Math.min(1.2, this.play.pace + this.hits * 0.004) : this.play.pace * (1 + 0.16 * this.heat);
    if (this.mode === 'demo' || this.server === 'FOE') {
      this.phase = 'SERVE_FOE';
      this.serveIn = 0.65;
      this.ball.set(0.22, TABLE_Y + 0.24, -1.36);
    } else {
      this.phase = 'SERVE_YOU';
      this.ball.set(this.yourPos.x * 0.5, TABLE_Y + 0.22, 1.32);
    }
    this.prev.copy(this.ball);
    this.on('serve', { who: this.server });
  }

  #serve(dir) {
    const r = this.random;
    const yours = dir < 0;
    this.phase = 'RALLY';
    this.lastHit = yours ? 'YOU' : 'FOE';
    this.cooldown = 0.14;
    let tx, tz, t;
    if (yours) {
      const sx = clamp(this.flick.x, -3.5, 3.5);
      const sy = clamp(this.flick.y, -2.5, 3.5);
      const power = clamp(Math.hypot(sx, sy) * 0.18, 0.2, 0.85);
      this.ball.y = Math.max(this.ball.y, TABLE_Y + 0.28);
      this.ball.z = Math.min(this.ball.z, 1.32);
      tx = clamp(-this.yourPos.x * 0.55 + sx * 0.14, -TABLE_HALF_W + 0.16, TABLE_HALF_W - 0.16);
      tz = -lerp(0.58, 1.08, power);
      t = lerp(0.72, 0.55, power);
      this.spin.set(clamp(-sy * 14 - 16, -65, 45), clamp(-sx * 18, -75, 75), 0);
    } else {
      this.ball.set((r() - 0.5) * 0.45, TABLE_Y + 0.28, -1.32);
      tx = (r() - 0.5) * 2 * this.play.wide * (TABLE_HALF_W - 0.18);
      tz = 0.62 + r() * 0.44;
      t = lerp(0.72, 0.56, this.play.power[0]);
      this.spin.set(14 + r() * 20, (r() - 0.5) * 45 * Math.min(1.4, 0.3 + this.play.spin), 0);
    }
    this.prev.copy(this.ball);
    this.vel.copy(solveBallisticShot(this.ball, tx, tz, t, this.spin, true, dir));
    if (yours) this.#foeThinks(0.25);
    else this.#guessForYou();
    this.on('hit', { who: this.lastHit, serve: true, pos: this.ball, kmh: this.kmh, smash: false, banana: false, spin: this.spin.length() });
  }

  /** Where the ball will bounce and reach you, for the landing ring, the bat's depth and the height help. */
  #guessForYou() {
    const g = predictIncomingTrajectory(this.ball, this.vel, this.spin, 1);
    this.landing = g.bouncePos;
    this.strike = g.strikePos;
  }

  /** The robot reads your shot: a hard one to reach, a fast one or a bent one is likelier to beat it. */
  #foeThinks(power) {
    const g = predictIncomingTrajectory(this.ball, this.vel, this.spin, -1);
    this.landing = null;
    this.strike = null;
    this.strikeFoe = g.strikePos;
    if (!g.strikePos) return;
    const far = Math.abs(g.strikePos.x - this.foePos.x);
    const calm = 1 - 0.7 * this.heat;
    const hard = 0.42 * far + 0.5 * Math.max(0, power - 0.35) + 0.25 * Math.min(1, Math.abs(this.spin.y) / 150);
    const p = this.play;
    const chance = this.mode === 'demo' || this.mode === 'rally' ? 0
      : clamp((p.miss + hard * p.crack) * calm + this.rally * 0.006 + (this.powered ? 0.18 : 0), 0, 0.85);
    const u = this.random();
    if (u < chance) {
      // Beaten: it dives, but short of the ball.
      const side = g.strikePos.x >= this.foePos.x ? -1 : 1;
      this.miss = { x: g.strikePos.x + side * (0.34 * p.paddle + this.random() * 0.12), kind: 'late' };
    } else this.miss = u < chance + hard * 0.35 * calm ? { kind: 'weak' } : null;
  }

  // ------------------------------------------------------------------ shots

  #hit(who) {
    const yours = who === 'YOU' && this.mode !== 'demo';
    const dir = who === 'YOU' ? -1 : 1;
    const r = this.random;
    const at = this.ball;
    this.lastHit = who;
    if (who === 'YOU') this.bounceFoe = 0;
    else this.bounceYou = 0;
    this.cooldown = 0.11;
    this.rally++;
    if (this.play.quicken) this.pace = Math.min(this.play.pace * 1.7, this.pace + this.play.quicken);
    if (this.mode === 'rally') {
      if (yours) this.hits++;
      this.pace = Math.min(RALLY_FASTEST, this.pace + RALLY_QUICKEN);
    }
    this.stats.rally = Math.max(this.stats.rally, this.rally);
    const boost = Math.min(0.18, this.rally * 0.008);
    let power, sx, sy, tx, tz, t = null;

    if (yours) {
      const vx = clamp(this.flick.x, -4.5, 4.5);
      const vy = clamp(this.flick.y, -3.5, 4.5);
      power = clamp(0.32 + Math.hypot(vx, vy) * 0.21 + boost + (this.powered ? 0.32 : 0), 0.25, 1.15);
      sx = clamp(-vy * 36 - 24 * power, -165, 125);
      sy = clamp(-vx * 34, -150, 150);
      tx = clamp(-at.x * 0.42 + vx * 0.16, -TABLE_HALF_W + 0.14, TABLE_HALF_W - 0.14);
      tz = -lerp(0.56, 1.18, Math.min(1, power));
    } else {
      const p = this.play;
      const weak = this.miss?.kind === 'weak';
      const smash = !weak && r() < p.smash && at.y > TABLE_Y + 0.12;
      const drop = !weak && !smash && r() < p.drop;
      power = clamp((smash ? p.power[1] + 0.16 : lerp(p.power[0], p.power[1], r())) + boost + 0.2 * this.heat, 0.02, 1.1);
      const half = (TABLE_HALF_W - 0.13) * Math.min(0.96, p.wide + 0.2 * this.heat);
      tx = (r() - 0.5) * 2 * half;
      if (who === 'FOE' && r() < p.corner + 0.3 * this.heat) tx = clamp(-Math.sign(this.yourPos.x || 1) * half * (0.7 + r() * 0.3), -half, half);
      tz = dir * lerp(0.66, 1.2, Math.min(1, power));
      sx = dir * ((smash ? 120 : 65) + r() * 45) * p.spin;
      sy = (r() - 0.5) * 145 * p.spin;
      if (this.trick === 'banana') sy = (r() < 0.5 ? -1 : 1) * (110 + r() * 70) * Math.min(1.6, p.spin);
      if (weak) { power = 0.03; tx *= 0.4; tz = dir * 0.85; sx = 0; sy *= 0.2; t = 0.6; }
      if (drop) { tz = dir * 0.5; sx = dir * -40; t = 0.5; }
      if (this.mode === 'demo') { power = 0.35 + r() * 0.45; tz = dir * 1.05; }
    }
    if (at.y < TABLE_Y + 0.07) at.y = TABLE_Y + 0.07;
    t ??= lerp(0.5, 0.2, Math.min(1.08, power));
    this.spin.set(sx, sy, 0);
    this.vel.copy(solveBallisticShot(at, tx, tz, t, this.spin, false, dir));

    const kmh = this.kmh;
    const smash = kmh >= SMASH_KMH;
    const banana = Math.abs(sy) >= BANANA_SPIN;
    if (yours) {
      this.stats.kmh = Math.max(this.stats.kmh, kmh);
      if (smash) this.stats.smash++;
      if (banana) this.stats.banana++;
      if (sx <= -TOPSPIN) this.stats.topspin++;
    }
    if (dir > 0) this.#guessForYou();
    else this.#foeThinks(power);
    this.on('hit', { who, pos: at, kmh, smash, banana, power, weak: this.miss?.kind === 'weak', spin: this.spin.length(), rally: this.rally });
    if (dir > 0) this.miss = null;
  }

  #point(winner, why) {
    if (this.phase !== 'RALLY') return;
    if (this.mode === 'demo') { this.phase = 'PAUSE'; this.pause = 0.6; return; }
    this.phase = 'PAUSE';
    this.pause = 1.15;
    if (this.mode === 'rally') {
      if (winner === 'YOU') { this.server = 'FOE'; return; } // The robot's own slip costs nothing.
      this.balls--;
      this.server = 'FOE';
      this.on('lives', { balls: this.balls, rally: this.rally, why });
      if (this.balls <= 0) this.#lastChance();
      return;
    }
    if (winner === 'YOU') { this.you++; this.run++; this.stats.streak = Math.max(this.stats.streak, this.run); } else { this.them++; this.run = 0; }
    if (this.powerLeft > 0) this.powerLeft--;
    const total = this.you + this.them;
    const late = this.you >= this.foe.to - 1 && this.them >= this.foe.to - 1;
    if (late || total % 2 === 0) this.server = this.server === 'YOU' ? 'FOE' : 'YOU';
    this.on('point', { winner, why, rally: this.rally, matchPoint: this.#wins(this.you + 1, this.them) ? 'YOU' : this.#wins(this.them + 1, this.you) ? 'FOE' : null });
    if (this.#wins(this.you, this.them)) this.#finish();
    else if (this.#wins(this.them, this.you)) this.#lastChance();
  }

  /** First to `to`, two clear, but never past `to` + 3 (then one clear is enough). */
  #wins(a, b) { return a >= this.foe.to && (a - b >= 2 || a >= this.foe.to + 3) && a > b; }

  #lastChance() {
    if (this.replayed) return this.#finish();
    this.held = true;
    this.on('lastChance', {});
  }

  #finish() {
    this.phase = 'OVER';
    this.on('over', { won: this.mode === 'match' && this.you > this.them });
  }

  /** Is the second star's goal met (after a win)? */
  goalMet() {
    if (!this.foe.goal || this.you <= this.them) return false;
    const [kind, n] = this.foe.goal;
    if (kind === 'margin') return this.you - this.them >= n;
    if (kind === 'under') return this.them <= n;
    return this.stats[kind] >= n;
  }

  // ------------------------------------------------------------------ one small step

  #step(dt, real) {
    if (this.cooldown > 0) this.cooldown -= dt;
    this.#moveYou(dt, real);
    this.#moveFoe(dt);

    if (this.phase === 'SERVE_YOU') {
      this.ball.set(clamp(this.yourPos.x * 0.72, -0.58, 0.58), TABLE_Y + 0.22 + Math.sin(this.time * 5) * 0.015, 1.32);
      this.prev.copy(this.ball);
      return;
    }
    if (this.phase === 'SERVE_FOE') {
      this.serveIn -= dt;
      this.ball.y = TABLE_Y + 0.22 + Math.sin(Math.max(0, 0.65 - this.serveIn) * 4.8) * 0.14;
      if (this.serveIn <= 0) this.#serve(1);
      return;
    }
    if (this.phase === 'PAUSE') {
      this.pause -= real;
      if (this.ball.y > BALL_R && this.vel.lengthSq() > 0) stepBallPhysics(this.ball, this.vel, this.spin, dt); // It rolls away.
      if (this.pause <= 0) this.#ready();
      return;
    }

    this.prev.copy(this.ball);
    stepBallPhysics(this.ball, this.vel, this.spin, dt);
    if (this.#bounced() || this.phase !== 'RALLY') return;
    this.#net();
    if (this.#batsHit()) return;
    if (this.ball.y <= BALL_R || Math.abs(this.ball.z) > 2.6 || Math.abs(this.ball.x) > 2.4) {
      if (this.lastHit === 'YOU') this.#point(this.bounceFoe >= 1 ? 'YOU' : 'FOE', this.bounceFoe >= 1 ? 'Winner!' : 'Out');
      else this.#point(this.bounceYou >= 1 ? 'FOE' : 'YOU', this.bounceYou >= 1 ? 'Missed!' : 'They hit it out!');
    }
  }

  #moveYou(dt, real) {
    const p = this.yourPos;
    if (this.mode === 'demo') {
      const s = this.vel.z > 0 && this.strike;
      const to = s ? [this.strike.x, this.strike.y, clamp(this.strike.z, 1.12, 1.65)] : [this.ball.x * 0.25, TABLE_Y + 0.18, 1.48];
      p.lerp(new THREE.Vector3(...to), Math.min(1, dt * 20));
      return;
    }
    // How your finger moves is the swing; the bat itself may be helped up or down to the ball.
    const k = Math.min(1, real * 42);
    const was = { ...this.wantSmooth };
    this.wantSmooth.x += (this.want.x - was.x) * k;
    this.wantSmooth.y += (this.want.y - was.y) * k;
    const s = Math.min(1, real * 22);
    this.yourSwing.x += ((this.wantSmooth.x - was.x) / real - this.yourSwing.x) * s;
    this.yourSwing.y += ((this.wantSmooth.y - was.y) / real - this.yourSwing.y) * s;
    if (this.yourSwing.length() > this.flick.length()) this.flick.copy(this.yourSwing);
    else this.flick.multiplyScalar(Math.exp(-real * 7));
    let y = this.wantSmooth.y;
    let z = 1.48;
    if (this.phase === 'RALLY' && this.vel.z > 0 && this.strike) {
      y = lerp(y, clamp(this.strike.y, TABLE_Y + 0.08, 1.4), this.play.assist);
      z = clamp(this.strike.z, 1.06, 1.64);
    }
    const lunge = clamp(Math.hypot(this.yourSwing.x, this.yourSwing.y) * 0.06, 0, 0.22);
    p.x = clamp(this.wantSmooth.x, -1.25, 1.25);
    p.y += (clamp(y, TABLE_Y + 0.05, 1.44) - p.y) * Math.min(1, real * 24);
    p.z += (z - lunge - p.z) * k;
    this.path.push([p.x, p.y]);
    if (this.path.length > Math.ceil(SWIPE_SECONDS / real)) this.path.shift();
  }

  #moveFoe(dt) {
    if (this.phase === 'RALLY' && this.vel.z < 0 && this.strikeFoe) {
      const late = this.miss?.kind === 'late';
      this.foeTarget.set(
        clamp(late ? this.miss.x : this.strikeFoe.x, -1.25, 1.25),
        clamp(this.strikeFoe.y, TABLE_Y + 0.06, 1.42),
        clamp(this.strikeFoe.z, -1.68, -1.08),
      );
      if (!late && this.ball.z < -0.65) { this.foeTarget.x = clamp(this.ball.x, -1.25, 1.25); this.foeTarget.y = clamp(this.ball.y, TABLE_Y + 0.06, 1.44); }
    } else if (this.phase === 'SERVE_FOE') this.foeTarget.set(0.22, TABLE_Y + 0.2, -1.46);
    else this.foeTarget.set(this.ball.x * 0.22, TABLE_Y + 0.2, -1.48);
    this.foePos.lerp(this.foeTarget, Math.min(1, dt * (this.miss?.kind === 'late' ? 9 : this.ball.z < -0.65 ? 34 : 13)));
  }

  #bounced() {
    const b = this.ball;
    if (!(this.prev.y >= TABLE_Y + BALL_R && b.y <= TABLE_Y + BALL_R && this.vel.y < 0)) return false;
    if (Math.abs(b.x) > TABLE_HALF_W + 0.018 || Math.abs(b.z) > TABLE_HALF_L + 0.018) return false;
    b.y = TABLE_Y + BALL_R;
    this.vel.y = -this.vel.y * RESTITUTION_TABLE;
    this.vel.z += this.spin.x * 0.0042;
    this.vel.x += this.spin.y * 0.0042;
    this.spin.multiplyScalar(0.84);
    this.on('bounce', { x: b.x, z: b.z, speed: this.vel.length() });
    if (b.z > 0) {
      this.bounceYou++;
      if (this.bounceYou >= 2) { this.#point('FOE', 'Two bounces'); return true; }
      if (this.lastHit === 'YOU' && this.rally > 0) { this.#point('FOE', 'Into the net'); return true; }
    } else {
      this.bounceFoe++;
      if (this.bounceFoe >= 2) { this.#point('YOU', 'Two bounces!'); return true; }
      if (this.lastHit === 'FOE' && this.rally > 0) { this.#point('YOU', 'They hit the net!'); return true; }
    }
    return false;
  }

  #net() {
    const a = this.prev, b = this.ball;
    if (!((a.z > 0 && b.z <= 0) || (a.z < 0 && b.z >= 0))) return;
    const f = Math.abs(a.z) / (Math.abs(a.z) + Math.abs(b.z) + 1e-6);
    const x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f);
    if (Math.abs(x) > NET_HALF_W || y < TABLE_Y || y > NET_TOP + BALL_R * 0.3) return;
    this.on('net', { x, y, speed: this.vel.length() });
    if (y >= NET_TOP - 0.018) {
      this.vel.z *= 0.56;
      this.vel.y = Math.max(1.2, Math.abs(this.vel.y) * 0.6 + 1.1);
      this.vel.x += (this.random() - 0.5) * 0.45;
      if (this.vel.z > 0) this.#guessForYou();
      else this.strikeFoe = predictIncomingTrajectory(this.ball, this.vel, this.spin, -1).strikePos ?? this.strikeFoe;
    } else {
      this.vel.z *= -0.18;
      this.vel.y *= 0.25;
    }
  }

  #batsHit() {
    if (this.cooldown > 0) return false;
    const b = this.ball, a = this.prev;
    if (this.vel.z > 0 && this.lastHit !== 'YOU') {
      const z = this.yourPos.z;
      if (!((a.z <= z && b.z >= z) || (b.z - z > -0.095 && b.z - z < 0.24))) return false;
      const [rx, ry] = this.mode === 'demo' ? [0.4, 0.4] : this.reach;
      const met = (x, y) => ((b.x - x) / rx) ** 2 + ((b.y - y) / ry) ** 2 <= 1;
      if (!met(this.yourPos.x, this.yourPos.y) && !this.path.some(([x, y]) => met(x, y))) return false;
      if (this.bounceYou < 1 && b.z <= TABLE_HALF_L + 0.05) return false;
      b.z = z - 0.03;
      this.#hit('YOU');
      return true;
    }
    if (this.vel.z < 0 && this.lastHit !== 'FOE') {
      const z = this.foePos.z;
      if (!((a.z >= z && b.z <= z) || Math.abs(b.z - z) < 0.095)) return false;
      const s = this.miss?.kind === 'late' ? 0.17 * this.play.paddle : 0.36;
      if (((b.x - this.foePos.x) / s) ** 2 + ((b.y - this.foePos.y) / 0.4) ** 2 > 1) return false;
      if (this.bounceFoe < 1 && b.z >= -TABLE_HALF_L - 0.05) return false;
      b.z = z + 0.03;
      this.#hit('FOE');
      return true;
    }
    return false;
  }
}
