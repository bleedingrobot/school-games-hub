import { BALL_R, CUP_DEPTH, HOLES, MAX_DRAG, MAX_SPEED, TOTAL_PAR, terrainZ } from './course.js';
import { FIXED_DT, launch, makeWorld, step } from './physics.js';
import * as sfx from './audio.js';
import { loadRecord, saveRecord } from './storage.js';
import { HUB, roundBegun, roundDone, roundsLeft } from './hub.js';

const CONFETTI = ['#f2c94c', '#7ee081', '#5ab6f0', '#f07a63', '#f8faf3'];

/** Name for a hole's score relative to par. */
export function verdict(strokes, par) {
  if (strokes === 1) return 'Hole in one!';
  const d = strokes - par;
  if (d <= -3) return 'Albatross';
  if (d === -2) return 'Eagle';
  if (d === -1) return 'Birdie';
  if (d === 0) return 'Par';
  if (d === 1) return 'Bogey';
  if (d === 2) return 'Double bogey';
  if (d === 3) return 'Triple bogey';
  return `+${d}`;
}

/** Games Hub: after this many strokes on a hole the pupil can move on, scoring the hole at this number. */
export const PICK_UP_AT = 10;
export const relToPar = (n) => (n === 0 ? 'E' : n > 0 ? `+${n}` : `${n}`);

export class Game {
  constructor(ui) {
    this.ui = ui;
    this.record = loadRecord();
    this.startRound();
  }

  startRound() {
    this.index = 0;
    this.card = HOLES.map(() => null);
    this.begun = false; // Games Hub: the round's first putt uses one of today's rounds
    this.loadHole(0);
    this.ui.closeOverlay();
    this.syncRounds();
    // Games Hub: today's rounds are used up, so no putting until tomorrow (every round counts).
    if (roundsLeft() <= 0) {
      this.phase = 'locked';
      this.ui.setHint('');
      this.ui.showLocked(HUB.rounds);
    } else this.ui.onRoundStart?.();
  }

  syncRounds() { this.ui.setRounds(roundsLeft(), HUB.rounds); }

  loadHole(i) {
    this.index = i;
    this.hole = HOLES[i];
    this.world = makeWorld(this.hole);
    this.strokes = 0;
    this.phase = 'aim'; // aim | roll | sunk | done
    this.aim = { angle: Math.atan2(this.hole.cup.y - this.hole.tee.y, this.hole.cup.x - this.hole.tee.x), power: 0.5 };
    this.pull = null;
    this.shotFrom = { x: this.hole.tee.x, y: this.hole.tee.y };
    this.sunkAt = 0;
    // Games Hub: the stroke a mulligan takes back (once a hole), and whether the putt line is on for this putt.
    this.before = null;
    this.mulliganUsed = false;
    this.lineOn = false;
    this.ui.onHoleStart(i);
    this.toast(`Hole ${i + 1} · ${this.hole.name} · Par ${this.hole.par}`, 2.6);
    this.ui.setHint(this.hole.hint);
    this.syncStats();
  }

  replayHole() {
    if (this.phase === 'done') return;
    // Games Hub: back to the tee keeps the strokes played (taking one back is what a mulligan is for).
    if (this.phase !== 'aim') return;
    const strokes = this.strokes;
    const used = this.mulliganUsed;
    this.loadHole(this.index);
    this.strokes = strokes;
    this.mulliganUsed = used;
    this.toast('Back to the tee', 1.4);
    this.syncStats();
  }

  // ---- scoring -----------------------------------------------------------

  get thrown() { return this.card.reduce((n, v) => n + (v || 0), 0); }
  get parSoFar() {
    return HOLES.reduce((n, h, i) => n + (this.card[i] != null ? h.par : 0), 0);
  }

  syncStats() {
    this.ui.setStats({
      hole: `${this.index + 1} / ${HOLES.length}`,
      par: this.hole.par,
      strokes: this.strokes,
      total: relToPar(this.thrown - this.parSoFar),
    });
  }

  // ---- intents -----------------------------------------------------------

  canShoot() { return this.phase === 'aim'; }

  setAim(angle, power) {
    if (!this.canShoot()) return;
    this.aim.angle = angle;
    this.aim.power = Math.max(0, Math.min(1, power));
  }

  nudgeAngle(delta) {
    if (!this.canShoot()) return;
    this.aim.angle += delta;
    this.pull = null;
  }

  nudgePower(delta) {
    if (!this.canShoot()) return;
    this.aim.power = Math.max(0.05, Math.min(1, this.aim.power + delta));
    this.pull = null;
  }

  shoot() {
    if (!this.canShoot() || this.aim.power < 0.03) return;
    if (!this.begun) { this.begun = true; roundBegun(); this.syncRounds(); }
    this.before = { x: this.world.ball.x, y: this.world.ball.y, strokes: this.strokes };
    this.lineOn = false;
    this.strokes++;
    this.shotFrom = { x: this.world.ball.x, y: this.world.ball.y };
    launch(this.world, this.aim.angle, this.aim.power);
    this.phase = 'roll';
    this.pull = null;
    this.ui.setHint('');
    sfx.putt(this.aim.power);
    this.syncStats();
  }

  /** Games Hub: can the last stroke (and any water penalty after it) be taken back? Once a hole, while lining up. */
  canMulligan() { return this.phase === 'aim' && !!this.before && !this.mulliganUsed; }

  mulligan() {
    if (!this.canMulligan()) return false;
    const b = this.world.ball;
    b.x = this.before.x;
    b.y = this.before.y;
    b.vx = b.vy = 0;
    this.strokes = this.before.strokes;
    this.shotFrom = { x: b.x, y: b.y };
    this.before = null;
    this.mulliganUsed = true;
    this.aim.power = 0.5;
    this.toast('Mulligan! That stroke never happened.', 2.2);
    this.syncStats();
    return true;
  }

  canPickUp() { return this.phase === 'aim' && this.strokes >= PICK_UP_AT; }

  pickUp() {
    if (!this.canPickUp()) return;
    this.strokes = PICK_UP_AT;
    this.card[this.index] = PICK_UP_AT;
    this.syncStats();
    this.nextHole();
  }

  /** Space / click while a hole is finished, or the Next button. */
  advance() {
    if (this.phase === 'sunk') this.nextHole();
    else if (this.phase === 'done') this.startRound();
  }

  nextHole() {
    if (this.index + 1 < HOLES.length) {
      this.ui.closeOverlay();
      this.loadHole(this.index + 1);
    } else {
      this.finishRound();
    }
  }

  finishRound() {
    this.phase = 'done';
    const total = this.thrown;
    const rec = this.record;
    const improved = rec.best == null || total < rec.best;
    this.record = { ...rec, best: improved ? total : rec.best, rounds: (rec.rounds || 0) + 1 };
    saveRecord(this.record, true);
    roundDone();
    this.ui.showSummary({
      card: this.card.map((s, i) => ({ n: i + 1, name: HOLES[i].name, par: HOLES[i].par, strokes: s })),
      total,
      par: TOTAL_PAR,
      best: this.record.best,
      improved,
    });
  }

  // ---- effects -----------------------------------------------------------

  toast(text, seconds) {
    this.toastText = text;
    this.toastUntil = this.world.t + seconds; // simulation clock, not wall clock
    this.ui.setToast(text);
  }

  burst(x, y, n, colors, speed) {
    const z = terrainZ(this.hole, x, y);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.35 + Math.random() * 0.65);
      const span = 1.1 + Math.random() * 1.3;
      this.world.particles.push({
        x, y, z: z + 6,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        vz: 190 + Math.random() * 320,
        size: 5 + Math.random() * 6,
        spin: Math.random() * Math.PI,
        spinRate: (Math.random() - 0.5) * 9,
        color: colors[(Math.random() * colors.length) | 0],
        span,
        die: this.world.t + span,
      });
    }
  }

  // ---- loop --------------------------------------------------------------

  /** Exactly one fixed timestep of simulation plus the game's reaction to it. */
  fixedStep(dt = FIXED_DT) {
    const events = step(this.world, dt);

    for (const e of events) {
      if (e.type === 'bounce') {
        sfx.bounce(e.power);
      } else if (e.type === 'water') {
        this.strokes++; // penalty
        this.burst(e.x, e.y, 16, ['#9fd8ff', '#5ab6f0', '#e8f6ff'], 150);
        sfx.splash();
        this.world.ball.x = this.shotFrom.x;
        this.world.ball.y = this.shotFrom.y;
        this.world.ball.vx = this.world.ball.vy = 0;
        this.phase = 'aim';
        this.toast('In the water — one penalty stroke', 2.2);
        this.syncStats();
      } else if (e.type === 'rest') {
        this.phase = 'aim';
        this.aim.power = 0.5;
      } else if (e.type === 'holed') {
        this.phase = 'sunk';
        this.sunkAt = this.world.t;
        this.card[this.index] = this.strokes;
        // Games Hub: holes in one, all time, for the leaderboard.
        if (this.strokes === 1) {
          this.record.aces = (this.record.aces || 0) + 1;
          saveRecord(this.record, true);
        }
        this.burst(this.hole.cup.x, this.hole.cup.y, 46, CONFETTI, 260);
        sfx.sink();
        this.syncStats();
        this.ui.showResult({
          title: verdict(this.strokes, this.hole.par),
          detail: `${this.strokes} stroke${this.strokes === 1 ? '' : 's'} · par ${this.hole.par}`,
          last: this.index + 1 === HOLES.length,
        });
      }
    }

    // Deadlines live on the same clock the simulation integrates.
    if (this.toastText && this.world.t >= this.toastUntil) {
      this.toastText = null;
      this.ui.setToast(null);
    }
    if (this.phase === 'sunk' && this.world.t - this.sunkAt > 3.2) this.nextHole();
  }

  /** What the renderer needs that is presentation, not simulation. */
  view() {
    return {
      aim: this.aim,
      aiming: this.phase === 'aim',
      sink: this.phase === 'sunk'
        ? Math.min(1, (this.world.t - this.sunkAt) / 0.4) * (CUP_DEPTH - BALL_R - 2)
        : 0,
    };
  }

  /** Compact state for the automation harness. */
  snapshot() {
    return {
      t: this.world.t,
      hole: this.index + 1,
      name: this.hole.name,
      phase: this.phase,
      strokes: this.strokes,
      ball: { ...this.world.ball },
      aim: { ...this.aim },
      card: [...this.card],
    };
  }
}

export { HOLES, MAX_DRAG, MAX_SPEED, BALL_R };
