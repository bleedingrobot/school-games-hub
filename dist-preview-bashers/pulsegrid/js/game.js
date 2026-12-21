/* =========================================================================
   game.js — clock, judgement and rendering.

   The only clock that matters is the audio clock. Frame time is used for
   nothing but animation lifetimes, because a dropped frame must never move
   a note relative to the music.
   ========================================================================= */

import { JUDGE, MISS_WINDOW, judgeFor, comboMultiplier, noteValue, gradeFor, difficultyById } from './chart.js';

// Games Hub: brighter, fuller colours that read on a light sky.
export const LANE_COLORS = ['#0ea5e9', '#8b5cf6', '#ec4899', '#f59e0b'];
/** Easy's two lanes: blue on the left, pink on the right. */
const TWO_LANE_COLORS = ['#0ea5e9', '#ec4899'];

/** Games Hub Star Shop: the backgrounds (themes) and note shapes. Drawn in code, no pictures. */
export const THEMES = {
  sunny:  { name: 'Sunny Sky',   sky: ['#7dd3fc', '#bae6fd', '#fde68a'], glow: '255,214,102', grid: '255,255,255', field: '255,255,255' },
  candy:  { name: 'Candy Land',  sky: ['#f9a8d4', '#fbcfe8', '#fef3c7'], glow: '255,255,255', grid: '255,255,255', field: '255,255,255' },
  ocean:  { name: 'Ocean Deep',  sky: ['#38bdf8', '#22d3ee', '#a7f3d0'], glow: '186,230,253', grid: '224,242,254', field: '240,253,250' },
  jungle: { name: 'Jungle Jam',  sky: ['#86efac', '#bef264', '#fde047'], glow: '255,255,255', grid: '255,255,255', field: '255,255,255' },
  sunset: { name: 'Sunset Party', sky: ['#fb923c', '#f472b6', '#c4b5fd'], glow: '255,237,213', grid: '255,237,213', field: '255,247,237' },
  space:  { name: 'Star Disco',  sky: ['#6366f1', '#a855f7', '#f0abfc'], glow: '255,255,255', grid: '237,233,254', field: '245,243,255' },
};
export const SKINS = {
  bars:   { name: 'Bars' },
  dots:   { name: 'Bubbles' },
  stars:  { name: 'Stars' },
  hearts: { name: 'Hearts' },
  gems:   { name: 'Gems' },
};
/**
 * Lanes are bound by KeyboardEvent.code so the physical A/S/D/F positions work
 * on any layout. Some sources — remote desktops, IMEs, injected events — send
 * no `code` at all, so `key` is kept as a fallback. `label` is drawn under each
 * lane's bar on computers.
 */
export const LANE_KEYS = [
  { codes: ['KeyA', 'ArrowLeft'],  keys: ['a', 'arrowleft'],  label: 'A' },
  { codes: ['KeyS', 'ArrowDown'],  keys: ['s', 'arrowdown'],  label: 'S' },
  { codes: ['KeyD', 'ArrowUp'],    keys: ['d', 'arrowup'],    label: 'D' },
  { codes: ['KeyF', 'ArrowRight'], keys: ['f', 'arrowright'], label: 'F' },
];

/** Key letters show only where there is a mouse (a computer), not on phones and tablets. */
const SHOW_KEY_LABELS = typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;

const FONT = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const LIFE_MAX = 100;
const HOLD_TICK_GRACE = 0.12;   // release this early and the hold still counts
const COUNT_IN_BEATS = 4;

/** Scroll-speed setting (1..12) -> seconds a note spends on screen. */
export function travelTimeFor(speed) {
  return 1.9 * Math.pow(0.875, speed - 1);
}

export class Game {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {AudioEngine} audio
   * @param {object} settings  live settings object (read every frame)
   */
  constructor(canvas, audio, settings) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audio = audio;
    this.settings = settings;

    this.state = 'idle';   // idle | countdown | playing | paused | finished | failed
    this.song = null;
    this.chart = null;
    this.notes = [];

    this.onEnd = () => {};

    this.dpr = 1;
    this.view = { w: 0, h: 0 };
    this._raf = null;

    // audio-clock <-> performance-clock bridge, refreshed every frame
    this._clockAudio = 0;
    this._clockPerf = 0;

    this.effects = [];
    this.popups = [];
    this.laneFlash = [0, 0, 0, 0];
    this.laneHeld = [false, false, false, false];
    this.pointerLane = new Map();
    this.pulse = 0;
    /** Lanes in play: 4, or 2 on Easy. */
    this.n = 4;
    this.colors = LANE_COLORS;
    /** Games Hub: the look (Star Shop), and a hook asked once a song when the life bar runs out. */
    this.look = { theme: 'sunny', skin: 'bars' };
    this.onRevive = null;

    this._resize = this._resize.bind(this);
    this._frame = this._frame.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);

    this._observer = new ResizeObserver(this._resize);
    this._observer.observe(canvas);
    this._resize();
  }

  /* ------------------------------------------------------------- geometry */

  _resize() {
    // A hidden or collapsed surface measures zero; a floor keeps the derived
    // layout usable instead of poisoning it with a 0-wide play field.
    const w = Math.max(240, Math.floor(this.canvas.clientWidth || window.innerWidth));
    const h = Math.max(320, Math.floor(this.canvas.clientHeight || window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.canvas.width = Math.floor(w * this.dpr);
    this.canvas.height = Math.floor(h * this.dpr);
    this.view.w = w;
    this.view.h = h;

    const n = this.n || 4;
    // Easy's two lanes are wider, for small thumbs.
    const laneW = n === 2 ? Math.max(90, Math.min((w * 0.9) / 2, h * 0.3, 210)) : Math.max(46, Math.min((w * 0.88) / 4, h * 0.17, 132));
    this.lane = {
      w: laneW,
      x0: Math.round((w - laneW * n) / 2),
      judgeY: Math.round(h - Math.min(Math.max(h * 0.15, 84), 170)),
    };
  }

  laneAt(clientX) {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left - this.lane.x0;
    const n = this.n;
    if (x < 0 || x >= this.lane.w * n) {
      // Outside the field, split the screen into lanes anyway so a thumb
      // anywhere along the bottom still plays.
      const rel = (clientX - rect.left) / Math.max(rect.width, 1);
      return Math.min(n - 1, Math.max(0, Math.floor(rel * n)));
    }
    return Math.min(n - 1, Math.floor(x / this.lane.w));
  }

  /* ---------------------------------------------------------------- clock */

  /** Song position in seconds for a given audio-clock time. */
  songTimeAt(audioTime) {
    return audioTime - this.audioStart - this.audio.latency + this.settings.offset / 1000;
  }

  get songTime() {
    return this.songTimeAt(this.audio.now);
  }

  /** Song position at the instant a DOM event was generated. */
  songTimeOfEvent(ev) {
    const nowPerf = performance.now();
    let perf = ev && typeof ev.timeStamp === 'number' ? ev.timeStamp : nowPerf;
    if (!(perf > 0) || perf > nowPerf + 50) perf = nowPerf;
    return this.songTimeAt(this._clockAudio + (perf - this._clockPerf) / 1000);
  }

  /* ------------------------------------------------------------ lifecycle */

  start(song, rendered, chart) {
    this.song = song;
    this.rendered = rendered;
    this.chart = chart;
    this.diff = difficultyById(chart.difficulty);
    this.n = this.diff.lanes || 4;
    this.colors = this.n === 2 ? TWO_LANE_COLORS : LANE_COLORS;
    this.winScale = this.diff.windowScale || 1;
    this.missWindow = MISS_WINDOW * this.winScale;
    this.revived = false;
    this._resize();

    this.notes = chart.notes.map((n) => ({
      t: n.t, lane: n.lane, hold: n.hold, part: n.part,
      state: 'idle', judge: null, error: 0, holdEnd: n.t + n.hold,
    }));

    this.score = 0;
    this.raw = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.life = LIFE_MAX;
    this.counts = { PERFECT: 0, GREAT: 0, GOOD: 0, MISS: 0 };
    this.errorSum = 0;
    this.errorCount = 0;
    this.holdBreaks = 0;
    this.effects.length = 0;
    this.popups.length = 0;
    this.pulse = 0;
    this.laneHeld = [false, false, false, false];
    this.laneFlash = [0, 0, 0, 0];
    this._lastCombo = -1;
    this._comboAt = 0;
    this.pointerLane.clear();

    const leadIn = Math.max(COUNT_IN_BEATS * chart.secPerBeat, travelTimeFor(this.settings.speed) + 0.7, 2.2);
    this.audioStart = this.audio.now + leadIn;
    this.leadIn = leadIn;
    this.state = 'countdown';

    this.audio.playTimeline(rendered.events, this.audioStart, 0);
    this._bindInput();
    this._clockAudio = this.audio.now;
    this._clockPerf = performance.now();
    this._loop();
  }

  pause() {
    if (this.state !== 'playing' && this.state !== 'countdown') return false;
    this.pausedAt = Math.max(0, this.songTime);
    this.state = 'paused';
    this.audio.stopTimeline();
    // Pausing lets go of every key, so a hold in progress cannot be carried
    // across. Its head already scored; the tail bonus is forfeited rather than
    // awarded for free when the clock restarts.
    for (const n of this.notes) if (n.state === 'holding') n.state = 'done';
    for (let i = 0; i < this.laneHeld.length; i++) this.laneHeld[i] = false;
    this.pointerLane.clear();
    return true;
  }

  resume() {
    if (this.state !== 'paused') return;
    // Rewind a beat so the player is not dropped straight onto a note.
    const from = Math.max(0, this.pausedAt - this.chart.secPerBeat * 2);
    const leadIn = Math.max(1.6, travelTimeFor(this.settings.speed) + 0.5);
    this.audioStart = this.audio.now + leadIn - from;

    this.state = 'playing';
    this.audio.playTimeline(this.rendered.events, this.audioStart, from);
    this._clockAudio = this.audio.now;
    this._clockPerf = performance.now();
    this._loop();
  }

  stop() {
    this.state = 'idle';
    this.audio.stopTimeline();
    this._unbindInput();
    if (this._raf !== null) cancelAnimationFrame(this._raf);
    this._raf = null;
  }

  destroy() {
    this.stop();
    this._observer.disconnect();
  }

  _loop() {
    if (this._raf !== null) cancelAnimationFrame(this._raf);
    this._raf = requestAnimationFrame(this._frame);
  }

  /* ---------------------------------------------------------------- input */

  _bindInput() {
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  _unbindInput() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
  }

  _laneForEvent(ev) {
    const lane = this._keyLane(ev);
    // On Easy's two lanes, the left keys (A S, left and down) play the left lane, the right keys the right.
    return lane < 0 || this.n === 4 ? lane : lane < 2 ? 0 : 1;
  }

  _keyLane(ev) {
    if (ev.code) {
      for (let i = 0; i < LANE_KEYS.length; i++) if (LANE_KEYS[i].codes.includes(ev.code)) return i;
      return -1;
    }
    const key = (ev.key || '').toLowerCase();
    if (!key) return -1;
    for (let i = 0; i < LANE_KEYS.length; i++) if (LANE_KEYS[i].keys.includes(key)) return i;
    return -1;
  }

  _onKeyDown(ev) {
    if (ev.repeat) return;
    const lane = this._laneForEvent(ev);
    if (lane < 0) return;
    ev.preventDefault();
    if (this.laneHeld[lane]) return;
    this.laneHeld[lane] = true;
    this._press(lane, this.songTimeOfEvent(ev));
  }

  _onKeyUp(ev) {
    const lane = this._laneForEvent(ev);
    if (lane < 0) return;
    ev.preventDefault();
    this.laneHeld[lane] = false;
    this._release(lane, this.songTimeOfEvent(ev));
  }

  _onPointerDown(ev) {
    if (this.state !== 'playing' && this.state !== 'countdown') return;
    const lane = this.laneAt(ev.clientX);
    this.pointerLane.set(ev.pointerId, lane);
    if (this.laneHeld[lane]) return;
    this.laneHeld[lane] = true;
    this._press(lane, this.songTimeOfEvent(ev));
  }

  _onPointerUp(ev) {
    const lane = this.pointerLane.get(ev.pointerId);
    if (lane === undefined) return;
    this.pointerLane.delete(ev.pointerId);
    if ([...this.pointerLane.values()].includes(lane)) return; // another finger holds it
    this.laneHeld[lane] = false;
    this._release(lane, this.songTimeOfEvent(ev));
  }

  /* ------------------------------------------------------------ judgement */

  _press(lane, at) {
    this.laneFlash[lane] = performance.now() / 1000;
    if (this.state !== 'playing') return;
    if (this.settings.autoplay) return;

    let best = null;
    let bestErr = Infinity;
    for (const n of this.notes) {
      if (n.lane !== lane || n.state !== 'idle') continue;
      if (n.t > at + this.missWindow) break;         // notes are time-ordered
      const err = at - n.t;
      if (Math.abs(err) > this.missWindow) continue;
      if (Math.abs(err) < Math.abs(bestErr)) { best = n; bestErr = err; }
    }
    if (!best) return;
    this._resolve(best, bestErr);
  }

  _release(lane, at) {
    if (this.state !== 'playing') return;
    for (const n of this.notes) {
      if (n.lane !== lane || n.state !== 'holding') continue;
      if (at >= n.holdEnd - HOLD_TICK_GRACE) this._completeHold(n);
      else this._breakHold(n);
      return;
    }
  }

  _resolve(note, error) {
    const judge = judgeFor(error, this.winScale);
    note.judge = judge;
    note.error = error;

    if (judge === JUDGE.MISS) {
      this._registerMiss(note);
      note.state = 'done';
      return;
    }

    this.counts[judge.id]++;
    this.errorSum += error;
    this.errorCount++;
    this.raw += noteValue(judge, this.combo);
    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    this.life = Math.min(LIFE_MAX, this.life + judge.life);

    this.audio.hitSfx(judge === JUDGE.PERFECT ? 1 : judge === JUDGE.GREAT ? 0.5 : 0);
    this._burst(note.lane, judge);
    this._popup(judge.id, judge.color, error);

    note.state = note.hold > 0 ? 'holding' : 'done';
  }

  _completeHold(note) {
    note.state = 'done';
    this.raw += JUDGE.PERFECT.value * 0.5 * comboMultiplier(this.combo);
    this.life = Math.min(LIFE_MAX, this.life + 0.5);
    this._burst(note.lane, JUDGE.PERFECT);
    this.audio.hitSfx(1);
  }

  _breakHold(note) {
    note.state = 'done';
    this.holdBreaks++;
    this.combo = 0;
    this.life = Math.max(0, this.life - 2.5);
    this._popup('BREAK', JUDGE.GOOD.color, 0);
  }

  _registerMiss(note) {
    this.counts.MISS++;
    this.combo = 0;
    this.life = Math.max(0, this.life + (this.diff.missLife ?? JUDGE.MISS.life));
    this.audio.missSfx();
    this._popup('MISS', JUDGE.MISS.color, 0);
  }

  /* ---------------------------------------------------------------- frame */

  _frame() {
    this._raf = null;
    if (this.state === 'paused' || this.state === 'idle') return;

    this._clockAudio = this.audio.now;
    this._clockPerf = performance.now();
    const t = this.songTime;

    if (this.state === 'countdown' && t >= 0) this.state = 'playing';

    if (this.state === 'playing') {
      this._update(t);
    }
    this._draw(t);

    if (this.state !== 'finished' && this.state !== 'failed') this._loop();
  }

  _update(t) {
    if (this.settings.autoplay) this._autoplay(t);

    for (const n of this.notes) {
      if (n.t - t > this.missWindow) break;
      if (n.state === 'idle' && t > n.t + this.missWindow) {
        this._registerMiss(n);
        n.state = 'done';
      } else if (n.state === 'holding' && t >= n.holdEnd) {
        this._completeHold(n);
      }
    }

    this.score = Math.round((this.raw / this.chart.maxScore) * 1000000);

    if (this.life <= 0 && !this.settings.noFail) {
      // Games Hub: once a song, a right maths answer keeps it going.
      if (this.onRevive && !this.revived) {
        this.revived = true;
        this.pause();
        this.onRevive().then((ok) => {
          if (this.state !== 'paused') return;
          if (ok) { this.life = LIFE_MAX * (this.reviveLife || 0.6); this.resume(); }
          else this._finish('failed');
        });
        return;
      }
      this._finish('failed');
      return;
    }
    if (t > this.chart.duration + 1.6) this._finish('finished');
  }

  _autoplay(t) {
    for (const n of this.notes) {
      if (n.t > t) break;
      if (n.state === 'idle') {
        this.laneFlash[n.lane] = performance.now() / 1000;
        const judge = JUDGE.PERFECT;
        n.judge = judge;
        this.counts.PERFECT++;
        this.errorCount++;
        this.raw += noteValue(judge, this.combo);
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.life = Math.min(LIFE_MAX, this.life + judge.life);
        this.audio.hitSfx(1);
        this._burst(n.lane, judge);
        this._popup(judge.id, judge.color, 0);
        n.state = n.hold > 0 ? 'holding' : 'done';
      }
    }
  }

  _finish(how) {
    this.state = how;
    this.audio.stopTimeline();
    this._unbindInput();
    this.onEnd(this.result(how));
  }

  result(how = this.state) {
    const total = this.chart.notes.length;
    const weighted =
      this.counts.PERFECT * JUDGE.PERFECT.weight +
      this.counts.GREAT * JUDGE.GREAT.weight +
      this.counts.GOOD * JUDGE.GOOD.weight;
    const accuracy = total > 0 ? (weighted / total) * 100 : 0;
    // Every note must actually have been judged: "no misses" is not the same
    // as a full combo if the run ended with notes still on the board.
    const judged = this.counts.PERFECT + this.counts.GREAT + this.counts.GOOD + this.counts.MISS;
    const fullCombo = how === 'finished' && judged === total &&
      this.counts.MISS === 0 && this.holdBreaks === 0;
    return {
      how,
      songId: this.song.id,
      songTitle: this.song.title,
      difficulty: this.chart.difficulty,
      score: Math.max(0, Math.round((this.raw / this.chart.maxScore) * 1000000)),
      accuracy,
      grade: gradeFor(accuracy),
      counts: { ...this.counts },
      maxCombo: this.maxCombo,
      holdBreaks: this.holdBreaks,
      totalNotes: total,
      meanError: this.errorCount ? (this.errorSum / this.errorCount) * 1000 : 0,
      fullCombo,
      allPerfect: fullCombo && this.counts.GREAT === 0 && this.counts.GOOD === 0,
    };
  }

  /* -------------------------------------------------------------- effects */

  _burst(lane, judge) {
    const now = performance.now() / 1000;
    const x = this.lane.x0 + (lane + 0.5) * this.lane.w;
    const y = this.lane.judgeY;
    this.effects.push({ kind: 'ring', x, y, born: now, life: 0.36, color: judge.color });
    const n = judge === JUDGE.PERFECT ? 9 : judge === JUDGE.GREAT ? 6 : 3;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.3;
      const sp = 120 + Math.random() * 210;
      this.effects.push({
        kind: 'spark', x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        born: now, life: 0.3 + Math.random() * 0.35,
        color: Math.random() < 0.5 ? judge.color : this.colors[lane],
        size: 1.6 + Math.random() * 2.4,
      });
    }
    if (this.effects.length > 420) this.effects.splice(0, this.effects.length - 420);
  }

  _popup(text, color, error) {
    this.popups.push({
      text, color, error,
      born: performance.now() / 1000,
      life: 0.62,
    });
    if (this.popups.length > 8) this.popups.shift();
  }

  /* --------------------------------------------------------------- render */

  _draw(t) {
    const g = this.ctx;
    const { w, h } = this.view;
    const { x0, w: lw, judgeY } = this.lane;
    const fieldW = lw * this.n;
    const now = performance.now() / 1000;
    const beat = t / this.chart.secPerBeat;
    const pps = judgeY / travelTimeFor(this.settings.speed);

    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, w, h);

    this._drawBackground(g, w, h, beat, now);

    // -------- field (Games Hub: a soft white glass lane board on a bright sky)
    const th = this._theme();
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, `rgba(${th.field},0.25)`);
    grad.addColorStop(0.75, `rgba(${th.field},0.55)`);
    grad.addColorStop(1, `rgba(${th.field},0.7)`);
    g.fillStyle = grad;
    g.fillRect(x0, 0, fieldW, h);
    for (let i = 0; i < this.n; i++) {
      g.fillStyle = hexA(this.colors[i], 0.07);
      g.fillRect(x0 + i * lw, 0, lw, h);
    }

    g.strokeStyle = 'rgba(30,41,59,0.16)';
    g.lineWidth = 1;
    for (let i = 0; i <= this.n; i++) {
      const x = x0 + i * lw + 0.5;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
    }

    // -------- beat lines
    const firstBeat = Math.floor(beat);
    for (let b = firstBeat; b < firstBeat + 40; b++) {
      if (b < 0) continue;
      const y = judgeY - (b * this.chart.secPerBeat - t) * pps;
      if (y < -4) break;
      if (y > judgeY + 2) continue;
      const bar = b % 4 === 0;
      g.strokeStyle = bar ? 'rgba(30,41,59,0.22)' : 'rgba(30,41,59,0.08)';
      g.lineWidth = bar ? 2 : 1;
      g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + fieldW, y); g.stroke();
    }

    // -------- lane press glow
    for (let i = 0; i < this.n; i++) {
      const held = this.laneHeld[i];
      const since = now - this.laneFlash[i];
      const a = held ? 0.3 : Math.max(0, 0.38 - since * 1.5);
      if (a <= 0.002) continue;
      const lg = g.createLinearGradient(0, judgeY - h * 0.3, 0, judgeY);
      lg.addColorStop(0, 'rgba(0,0,0,0)');
      lg.addColorStop(1, hexA(this.colors[i], a));
      g.fillStyle = lg;
      g.fillRect(x0 + i * lw + 1, judgeY - h * 0.3, lw - 2, h * 0.3);
    }

    this._drawNotes(g, t, pps);
    this._drawReceptors(g, now);
    this._drawEffects(g, now);
    this._drawHud(g, w, h, t, now);

    if (this.state === 'countdown') this._drawCountdown(g, w, h, t);
  }

  _theme() {
    return THEMES[this.look.theme] || THEMES.sunny;
  }

  _drawBackground(g, w, h, beat, now) {
    // Games Hub: a bright sky (the Star Shop theme) instead of the original's night-time neon.
    const { judgeY } = this.lane;
    const th = this._theme();
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, th.sky[0]);
    sky.addColorStop(0.55, th.sky[1]);
    sky.addColorStop(1, th.sky[2]);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);

    if (!this.settings.fx) return;

    // Beat pulse, driven by the music clock rather than by frames.
    const phase = beat - Math.floor(beat);
    const pulse = Math.max(0, 1 - phase) ** 3;
    const horizon = judgeY + 8;

    // Soft round clouds (or bubbles, or stars) drifting with the beat.
    g.save();
    for (let i = 0; i < 9; i++) {
      const sp = 0.012 + (i % 3) * 0.006;
      const x = ((i * 0.137 + beat * sp) % 1.2 - 0.1) * w;
      const y = (0.08 + ((i * 0.29) % 0.6)) * h;
      const r = (18 + (i % 4) * 10) * (1 + pulse * 0.06) * Math.max(0.7, Math.min(1.4, w / 900));
      g.fillStyle = `rgba(255,255,255,${0.35 + (i % 3) * 0.12})`;
      if (this.look.theme === 'space') {
        g.beginPath();
        star(g, x, y, r * 0.35, r * 0.15, 5);
        g.fill();
      } else {
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.arc(x + r * 0.9, y + r * 0.2, r * 0.75, 0, Math.PI * 2);
        g.arc(x - r * 0.9, y + r * 0.25, r * 0.65, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();

    const glow = g.createRadialGradient(w / 2, horizon, 0, w / 2, horizon, Math.max(w, h) * 0.75);
    glow.addColorStop(0, `rgba(${th.glow},${0.25 + pulse * 0.3})`);
    glow.addColorStop(0.45, `rgba(${th.glow},0.08)`);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);

    // Perspective floor below the judgement line: a sunny dance floor.
    g.save();
    g.beginPath(); g.rect(0, horizon, w, h - horizon); g.clip();
    g.strokeStyle = `rgba(${th.grid},${0.5 + pulse * 0.3})`;
    g.lineWidth = 1.5;
    const depth = h - horizon;
    const scroll = (beat * 0.25) % 1;
    for (let i = 0; i < 14; i++) {
      const k = (i + scroll) / 14;
      const y = horizon + depth * k * k;
      if (y > h) break;
      g.globalAlpha = Math.min(1, k * 2.2);
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    }
    g.globalAlpha = 1;
    for (let i = -9; i <= 9; i++) {
      const x = w / 2 + i * (w / 7);
      g.beginPath();
      g.moveTo(w / 2 + i * 10, horizon);
      g.lineTo(x, h);
      g.stroke();
    }
    g.restore();
  }

  _drawNotes(g, t, pps) {
    const { x0, w: lw, judgeY } = this.lane;
    const noteH = Math.max(12, Math.min(lw * 0.3, 26));
    const pad = Math.max(4, lw * 0.09);

    for (const n of this.notes) {
      if (n.state === 'done') continue;
      const headY = judgeY - (n.t - t) * pps;
      const tailY = n.hold > 0 ? judgeY - (n.holdEnd - t) * pps : headY;
      if (tailY > judgeY + noteH * 2) continue;      // fully past the line
      if (headY < -noteH * 2) break;                 // still far off the top

      const x = x0 + n.lane * lw + pad;
      const width = lw - pad * 2;
      const color = this.colors[n.lane];
      const held = n.state === 'holding';

      if (n.hold > 0) {
        const top = Math.min(tailY, judgeY);
        const bottom = Math.min(held ? judgeY : headY, judgeY + noteH);
        const body = g.createLinearGradient(0, top, 0, bottom);
        body.addColorStop(0, hexA(color, held ? 0.5 : 0.3));
        body.addColorStop(1, hexA(color, held ? 0.85 : 0.55));
        g.fillStyle = body;
        roundRect(g, x + width * 0.16, top, width * 0.68, Math.max(2, bottom - top), width * 0.2);
        g.fill();
        g.strokeStyle = hexA(color, held ? 0.9 : 0.55);
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x + width * 0.5, top);
        g.lineTo(x + width * 0.5, bottom);
        g.stroke();
        // tail cap
        if (tailY > -noteH) {
          g.fillStyle = hexA(color, 0.75);
          roundRect(g, x + width * 0.1, tailY - noteH * 0.22, width * 0.8, noteH * 0.44, 4);
          g.fill();
        }
      }

      if (!held) this._drawHead(g, x, headY, width, noteH, color);
    }
  }

  /** One note head in the Star Shop shape (Games Hub; Bars is the original's). */
  _drawHead(g, x, y, width, noteH, color) {
    const skin = this.look.skin;
    g.save();
    g.shadowColor = 'rgba(15,23,42,0.25)';
    g.shadowBlur = 6;
    g.shadowOffsetY = 2;
    const size = Math.min(width, noteH * 2.1);
    const face = g.createLinearGradient(0, y - size / 2, 0, y + size / 2);
    face.addColorStop(0, shade(color, 0.3));
    face.addColorStop(0.5, color);
    face.addColorStop(1, shade(color, -0.18));
    g.fillStyle = face;
    g.beginPath();
    const cx = x + width / 2;
    if (skin === 'dots') g.arc(cx, y, size * 0.48, 0, Math.PI * 2);
    else if (skin === 'stars') star(g, cx, y, size * 0.56, size * 0.25, 5);
    else if (skin === 'hearts') heart(g, cx, y, size * 0.55);
    else if (skin === 'gems') { g.moveTo(cx, y - size * 0.5); g.lineTo(cx + size * 0.5, y); g.lineTo(cx, y + size * 0.5); g.lineTo(cx - size * 0.5, y); g.closePath(); }
    else roundRect(g, x, y - noteH / 2, width, noteH, Math.min(9, noteH / 2));
    g.fill();
    g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(255,255,255,0.95)';
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }

  _drawReceptors(g, now) {
    const { x0, w: lw, judgeY } = this.lane;
    const fieldW = lw * this.n;
    const pad = Math.max(4, lw * 0.09);
    const rh = Math.max(14, Math.min(lw * 0.32, 28));

    // judgement line
    const line = g.createLinearGradient(x0, 0, x0 + fieldW, 0);
    line.addColorStop(0, 'rgba(255,255,255,0.4)');
    line.addColorStop(0.5, 'rgba(255,255,255,1)');
    line.addColorStop(1, 'rgba(255,255,255,0.4)');
    g.fillStyle = line;
    g.fillRect(x0, judgeY - 2, fieldW, 4);

    for (let i = 0; i < this.n; i++) {
      const x = x0 + i * lw + pad;
      const width = lw - pad * 2;
      const since = now - this.laneFlash[i];
      const hot = this.laneHeld[i] ? 1 : Math.max(0, 1 - since * 5);
      const color = this.colors[i];

      g.save();
      if (hot > 0.02) { g.shadowColor = color; g.shadowBlur = 10 + hot * 22; }
      g.fillStyle = hexA(color, 0.3 + hot * 0.55);
      roundRect(g, x, judgeY - rh / 2, width, rh, Math.min(7, rh / 2));
      g.fill();
      g.strokeStyle = hot > 0.02 ? '#ffffff' : hexA(color, 0.95);
      g.lineWidth = 3;
      roundRect(g, x, judgeY - rh / 2, width, rh, Math.min(7, rh / 2));
      g.stroke();
      g.restore();

      if (SHOW_KEY_LABELS) {
        // Easy's two lanes each take two keys: A S on the left, D F on the right.
        const label = this.n === 4 ? LANE_KEYS[i].label
          : LANE_KEYS.slice(i * 2, i * 2 + 2).map((k) => k.label).join(' ');
        const size = Math.round(Math.max(16, Math.min(lw * 0.22, 26)));
        g.save();
        g.font = `800 ${size}px ${FONT}`;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        g.lineWidth = 4;
        g.lineJoin = 'round';
        g.strokeStyle = 'rgba(255,255,255,0.9)';
        g.fillStyle = hexA(color, 1);
        const ty = judgeY + rh / 2 + 10;
        g.strokeText(label, x + width / 2, ty);
        g.fillText(label, x + width / 2, ty);
        g.restore();
      }
    }
  }

  _drawEffects(g, now) {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const e = this.effects[i];
      const k = (now - e.born) / e.life;   // wall-clock, so a throttled tab
      if (k >= 1 || k < 0) {               // cannot freeze an effect on screen
        this.effects.splice(i, 1);
        continue;
      }
      if (e.kind === 'ring') {
        const r = 8 + k * this.lane.w * 0.75;
        g.strokeStyle = hexA(e.color, (1 - k) * 0.85);
        g.lineWidth = 3 * (1 - k) + 0.6;
        g.beginPath();
        g.ellipse(e.x, e.y, r, r * 0.42, 0, 0, Math.PI * 2);
        g.stroke();
      } else {
        const dt = k * e.life;
        const x = e.x + e.vx * dt;
        const y = e.y + e.vy * dt + 420 * dt * dt;
        g.fillStyle = hexA(e.color, (1 - k) * 0.95);
        g.beginPath();
        g.arc(x, y, e.size * (1 - k * 0.6), 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  _drawHud(g, w, h, t, now) {
    const { x0, w: lw, judgeY } = this.lane;
    const fieldW = lw * this.n;
    const small = Math.max(11, Math.min(13, w / 40));

    // ---- progress
    const p = Math.max(0, Math.min(1, t / this.chart.duration));
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.fillRect(0, 0, w, 6);
    const pg = g.createLinearGradient(0, 0, w, 0);
    pg.addColorStop(0, '#22c55e');
    pg.addColorStop(0.5, '#0ea5e9');
    pg.addColorStop(1, '#ec4899');
    g.fillStyle = pg;
    g.fillRect(0, 0, w * p, 6);

    // ---- score + title
    g.textAlign = 'right';
    g.textBaseline = 'top';
    g.font = `700 ${Math.max(20, Math.min(30, w / 22))}px ${MONO}`;
    g.fillStyle = '#1e293b';
    g.fillText(String(this.score).padStart(7, '0'), w - 14, 14);

    g.font = `600 ${small}px ${FONT}`;
    g.fillStyle = 'rgba(30,41,59,0.75)';
    const acc = this._liveAccuracy();
    g.fillText(`${acc.toFixed(2)}%`, w - 14, 14 + Math.max(24, Math.min(34, w / 19)));

    g.textAlign = 'left';
    g.font = `700 ${small}px ${FONT}`;
    g.fillStyle = 'rgba(30,41,59,0.85)';
    g.fillText(this.song.title.toUpperCase(), 14, 14);
    g.font = `600 ${small - 1}px ${FONT}`;
    g.fillStyle = 'rgba(30,41,59,0.6)';
    g.fillText(this.diff.name, 14, 16 + small + 4);

    // ---- life gauge
    const gaugeH = Math.min(h * 0.36, 260);
    const gy = judgeY - gaugeH - 20;
    const gx = Math.max(8, x0 - 22);
    g.fillStyle = 'rgba(255,255,255,0.6)';
    roundRect(g, gx - 2, gy - 2, 12, gaugeH + 4, 6); g.fill();
    const lifeK = this.life / LIFE_MAX;
    const lg = g.createLinearGradient(0, gy + gaugeH, 0, gy);
    lg.addColorStop(0, lifeK < 0.25 ? '#e11d48' : '#22c55e');
    lg.addColorStop(1, lifeK < 0.25 ? '#fb7185' : '#86efac');
    g.fillStyle = lg;
    const fh = gaugeH * lifeK;
    roundRect(g, gx, gy + gaugeH - fh, 8, Math.max(0.001, fh), 4); g.fill();
    g.font = `16px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'bottom';
    g.fillText('💖', gx + 4, gy - 4);

    // ---- combo
    if (this.combo >= 3) {
      if (this._lastCombo !== this.combo) { this._comboAt = now; this._lastCombo = this.combo; }
      const age = Math.min(1, (now - this._comboAt) * 6);
      const scale = 1 + (1 - age) * 0.16;
      g.save();
      g.translate(x0 + fieldW / 2, judgeY - Math.min(h * 0.30, 230));
      g.scale(scale, scale);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `800 ${Math.max(34, Math.min(60, lw * 0.95))}px ${MONO}`;
      g.lineWidth = 6;
      g.strokeStyle = 'rgba(30,41,59,0.55)';
      g.strokeText(String(this.combo), 0, 0);
      g.fillStyle = '#ffffff';
      g.fillText(String(this.combo), 0, 0);
      g.font = `800 ${small}px ${FONT}`;
      g.fillStyle = '#1e293b';
      g.fillText('COMBO', 0, Math.max(26, lw * 0.6));
      g.restore();
    }

    // ---- judgement popups
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pp = this.popups[i];
      const k = (now - pp.born) / pp.life;
      if (k >= 1 || k < 0) { this.popups.splice(i, 1); continue; }
      const y = judgeY - 62 - k * 26;
      g.globalAlpha = Math.min(1, (1 - k) * 1.8);
      g.font = `800 ${Math.max(17, Math.min(26, lw * 0.42))}px ${FONT}`;
      g.lineWidth = 4;
      g.strokeStyle = 'rgba(255,255,255,0.95)';
      g.strokeText(pp.text, x0 + fieldW / 2, y);
      g.fillStyle = pp.color;
      g.fillText(pp.text, x0 + fieldW / 2, y);
      if (pp.error && pp.text !== 'MISS') {
        g.font = `600 ${small}px ${MONO}`;
        g.fillStyle = 'rgba(30,41,59,0.6)';
        g.fillText(pp.error > 0 ? 'a bit late' : 'a bit early', x0 + fieldW / 2, y + 20);
      }
      g.globalAlpha = 1;
      break; // only the newest popup is drawn
    }

    if (this.settings.autoplay) {
      g.textAlign = 'center';
      g.font = `700 ${small}px ${FONT}`;
      g.fillStyle = 'rgba(255,209,102,0.85)';
      g.fillText('AUTOPLAY', x0 + fieldW / 2, 14);
    }
  }

  _liveAccuracy() {
    const done = this.counts.PERFECT + this.counts.GREAT + this.counts.GOOD + this.counts.MISS;
    if (!done) return 100;
    const weighted =
      this.counts.PERFECT * JUDGE.PERFECT.weight +
      this.counts.GREAT * JUDGE.GREAT.weight +
      this.counts.GOOD * JUDGE.GOOD.weight;
    return (weighted / done) * 100;
  }

  _drawCountdown(g, w, h, t) {
    const remaining = -t;
    const beats = Math.ceil(remaining / this.chart.secPerBeat);
    const label = beats > 4 ? 'READY' : beats > 0 ? String(Math.min(4, beats)) : 'GO';
    const phase = 1 - (remaining / this.chart.secPerBeat - Math.floor(remaining / this.chart.secPerBeat));
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.globalAlpha = 0.35 + 0.65 * (1 - phase);
    g.font = `800 ${Math.max(48, Math.min(120, w / 7))}px ${FONT}`;
    g.lineWidth = 8;
    g.strokeStyle = 'rgba(30,41,59,0.5)';
    g.strokeText(label, w / 2, h * 0.38);
    g.fillStyle = '#ffffff';
    g.fillText(label, w / 2, h * 0.38);
    g.restore();
  }
}

/* ------------------------------------------------------------------ utils */

function roundRect(g, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  g.beginPath();
  g.moveTo(x + rr, y);
  g.arcTo(x + w, y, x + w, y + h, rr);
  g.arcTo(x + w, y + h, x, y + h, rr);
  g.arcTo(x, y + h, x, y, rr);
  g.arcTo(x, y, x + w, y, rr);
  g.closePath();
}

function star(g, cx, cy, outer, inner, points) {
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath();
}

function heart(g, cx, cy, s) {
  g.moveTo(cx, cy + s * 0.55);
  g.bezierCurveTo(cx - s * 1.1, cy - s * 0.1, cx - s * 0.5, cy - s * 0.85, cx, cy - s * 0.3);
  g.bezierCurveTo(cx + s * 0.5, cy - s * 0.85, cx + s * 1.1, cy - s * 0.1, cx, cy + s * 0.55);
  g.closePath();
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
}

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + 255 * amount)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
