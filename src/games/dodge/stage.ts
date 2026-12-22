/**
 * The court on the screen (docs/DODGE-PLAN.md). It draws what the match room sends a moment late, so there are always two
 * pictures to draw between, and runs the pupil's own player at once with the room's own sums (shared/dodge/court.ts). Every
 * move it sends says which moment was on the screen, and throws at the pupil are judged at that moment.
 *
 * Your team is always the red one, on the left (or at the bottom of an upright phone).
 */
import { BALL_R, CATCH_EVERY, CATCH_MS, CATCH_SLOW, COURT, THROW, courtOf, type CourtKind } from '../../../shared/dodge/config';
import { lead, runStep, turn, type Body } from '../../../shared/dodge/court';
import type { DodgeView } from '../../../shared/dodge/duo';
import { drawBall, drawPlayer } from './animals';
import type { Controls } from './controls';
import type { DodgeSound } from './sound';

const SEND_MS = 66;
export const MINE = { shirt: '#e2382e', trim: '#ffd0c9' };
export const THEIRS = { shirt: '#2f7de0', trim: '#bcdcff' };
const FLOORS: Record<CourtKind['id'], { out: string; floor: string; other: string; line: string; edge: string }> = {
  gym: { out: '#8a5a34', floor: '#e2ab6c', other: '#d59a5a', line: '#ffffff', edge: '#5d3a1f' },
  beach: { out: '#4fb8d8', floor: '#f6dfa4', other: '#efd38e', line: '#ffffff', edge: '#c9a65b' },
  park: { out: '#5f9e4a', floor: '#d98a6a', other: '#cf7d5d', line: '#ffffff', edge: '#3f7432' },
  ice: { out: '#7fa9cf', floor: '#e4f4fc', other: '#d3eaf7', line: '#e0565b', edge: '#4d7aa6' },
  space: { out: '#171436', floor: '#4a3f8f', other: '#41367f', line: '#6ff0e4', edge: '#8b7bff' },
};
/** What to do next, for a new player. */
export type Hint = 'fetch' | 'throw' | 'incoming' | 'wait' | null;
interface Bit { x: number; y: number; vx: number; vy: number; life: number; colour: string; size: number }
interface Word { x: number; y: number; text: string; colour: string; life: number }

export class Stage {
  private c: CanvasRenderingContext2D;
  private views: { at: number; v: DodgeView }[] = [];
  private offset: number | null = null;
  private jitter = 0;
  private shown = 0;
  private frame = 0;
  private last = performance.now();
  private seat: 0 | 1 = 0;
  private animals: [string, string] = ['cat', 'dog'];
  private balls: [string, string] = ['red', 'red'];
  private court = courtOf('gym');
  private me: Body & { f: number; fix: number; at: number } = { x: 0, y: 0, vx: 0, vy: 0, f: 0, fix: -1, at: -1 };
  private catchTill = 0;
  private catchNext = 0;
  private threwAt = -1e9;
  private sentAt = 0;
  private doneEvent = 0;
  private steps: number[] = [];
  private before: { x: number; y: number }[] = [];
  private throwing = new Map<number, number>();
  private outSince = new Map<number, number>();
  private holder: number[] = [];
  private spin: number[] = [];
  private bits: Bit[] = [];
  private words: Word[] = [];
  private shake = 0;
  private counted = 0;
  private hinted: Hint = null;
  private floor: HTMLCanvasElement | null = null;
  private floorKey = '';
  private w = 0;
  private h = 0;
  private k = 1;
  private cx = 0;
  private cy = 0;
  private up = false;

  constructor(private o: {
    canvas: HTMLCanvasElement; controls: Controls; send(move: unknown): void; sound(s: DodgeSound): void; hint(h: Hint): void; lag(): number; calm: boolean;
  }) {
    this.c = o.canvas.getContext('2d') as CanvasRenderingContext2D;
    this.frame = requestAnimationFrame(this.loop);
  }

  close() {
    cancelAnimationFrame(this.frame);
  }
  /** Who is playing: my seat, each seat's animal and ball, and the court. */
  players(seat: 0 | 1, animals: [string, string], balls: [string, string], court: string) {
    this.seat = seat;
    this.animals = animals;
    this.balls = balls;
    this.court = courtOf(court);
  }
  reset() {
    this.views = [];
    this.offset = null;
    this.doneEvent = 0;
    this.me.fix = -1;
    this.outSince.clear();
    this.bits = [];
    this.words = [];
  }
  show(v: DodgeView) {
    const at = performance.now();
    if (this.views.length && v.t < this.views[this.views.length - 1].v.t - 1000) this.reset();
    const off = v.t - at;
    if (this.offset === null || Math.abs(off - this.offset) > 1500) this.offset = off;
    else {
      this.jitter += (Math.abs(off - this.offset) - this.jitter) * 0.08;
      this.offset += (off - this.offset) * 0.08;
    }
    this.views.push({ at, v });
    if (this.views.length > 40) this.views.shift();
  }
  /** The newest picture, and where my player is on my screen (for tests). */
  get now() {
    return { v: this.views[this.views.length - 1]?.v ?? null, me: this.me, shown: this.shown };
  }

  // ---- court to screen: my half is on the left, or at the bottom
  private get flip() {
    return this.seat === 0 ? 1 : -1;
  }
  private sx(x: number, y: number) {
    return this.cx + this.k * (this.up ? y : x * this.flip);
  }
  private sy(x: number, y: number) {
    return this.cy + this.k * (this.up ? -x * this.flip : y);
  }
  private toCourt(px: number, py: number) {
    const a = (px - this.cx) / this.k;
    const b = (py - this.cy) / this.k;
    return this.up ? { x: -b * this.flip, y: a } : { x: a * this.flip, y: b };
  }
  /** A court angle as it looks on the screen. */
  private angle(f: number) {
    const x = Math.cos(f) * this.flip;
    const y = Math.sin(f);
    return this.up ? Math.atan2(-x, y) : Math.atan2(y, x);
  }

  private fit() {
    const el = this.o.canvas;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
    }
    this.w = w;
    this.h = h;
    this.up = h > w * 1.05;
    const [L, W] = [COURT.halfL * 2, COURT.halfW * 2];
    if (this.up) {
      const top = 64;
      const foot = 128;
      this.k = Math.min(w / (W + 30), (h - top - foot) / (L + 40));
      this.cx = w / 2;
      this.cy = top + (h - top - foot) / 2;
    } else {
      // A phone on its side: the court takes the whole height, and the score sits either side of it.
      const top = h < 480 ? 26 : 84;
      const foot = h < 480 ? 6 : 50;
      this.k = Math.min(w / (L + 40), (h - top - foot) / W);
      this.cx = w / 2;
      this.cy = top + (h - top - foot) / 2;
    }
    this.c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const key = `${w},${h},${dpr},${this.court.id},${this.up}`;
    if (key !== this.floorKey) {
      this.floorKey = key;
      this.floor = this.paintFloor(dpr);
    }
  }

  private paintFloor(dpr: number): HTMLCanvasElement {
    const el = document.createElement('canvas');
    el.width = this.w * dpr;
    el.height = this.h * dpr;
    const c = el.getContext('2d') as CanvasRenderingContext2D;
    c.scale(dpr, dpr);
    const f = FLOORS[this.court.id];
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    c.fillStyle = f.out;
    c.fillRect(0, 0, this.w, this.h);
    // Round the court.
    const dot = (n: number, colours: string[], lo: number, hi: number) => {
      for (let i = 0; i < n; i++) {
        c.fillStyle = colours[Math.floor(rnd() * colours.length)];
        c.beginPath();
        c.arc(rnd() * this.w, rnd() * this.h, lo + rnd() * (hi - lo), 0, 7);
        c.fill();
      }
    };
    if (this.court.id === 'space') dot(160, ['#ffffff', '#ffe9a8', '#a9c6ff'], 0.5, 1.8);
    if (this.court.id === 'park') dot(260, ['#6fb157', '#528e3e', '#f2e36b', '#ffffff'], 1, 3);
    if (this.court.id === 'ice') dot(140, ['#94bbdc', '#b9d6ee'], 1, 4);
    if (this.court.id === 'beach') {
      c.strokeStyle = 'rgb(255 255 255 / 35%)';
      c.lineWidth = 3;
      for (let y = 8; y < this.h; y += 26) {
        c.beginPath();
        for (let x = 0; x <= this.w; x += 12) c.lineTo(x, y + Math.sin(x / 26 + y) * 4);
        c.stroke();
      }
    }
    if (this.court.id === 'gym') {
      c.fillStyle = 'rgb(0 0 0 / 10%)';
      for (let x = 0; x < this.w; x += 34) c.fillRect(x, 0, 2, this.h);
    }
    const [x0, y0] = [this.sx(-COURT.halfL * this.flip, this.up ? -COURT.halfW : -COURT.halfW), this.up ? this.cy - this.k * COURT.halfL : this.cy - this.k * COURT.halfW];
    const left = this.up ? this.cx - this.k * COURT.halfW : x0;
    const wide = this.k * 2 * (this.up ? COURT.halfW : COURT.halfL);
    const tall = this.k * 2 * (this.up ? COURT.halfL : COURT.halfW);
    c.fillStyle = 'rgb(0 0 0 / 28%)';
    c.beginPath();
    c.roundRect(left - 6, y0 - 2, wide + 12, tall + 14, 14);
    c.fill();
    c.fillStyle = f.edge;
    c.beginPath();
    c.roundRect(left - 7, y0 - 7, wide + 14, tall + 14, 12);
    c.fill();
    c.save();
    c.beginPath();
    c.roundRect(left, y0, wide, tall, 6);
    c.clip();
    c.fillStyle = f.floor;
    c.fillRect(left, y0, wide, tall);
    c.fillStyle = f.other;
    const plank = this.court.id === 'space' || this.court.id === 'park' ? 62 : 31;
    for (let i = 0; i * plank * this.k < tall; i++) {
      if (this.court.id === 'space') { for (let j = i % 2; j * plank * this.k < wide; j += 2) c.fillRect(left + j * plank * this.k, y0 + i * plank * this.k, plank * this.k, plank * this.k); }
      else if (this.court.id === 'gym' && i % 2) c.fillRect(left, y0 + i * plank * this.k, wide, plank * this.k);
    }
    if (this.court.id === 'beach') for (let i = 0; i < 260; i++) c.fillRect(left + rnd() * wide, y0 + rnd() * tall, 3, 2);
    if (this.court.id === 'park') for (let i = 0; i < 300; i++) c.fillRect(left + rnd() * wide, y0 + rnd() * tall, 2, 2);
    if (this.court.id === 'ice') {
      c.strokeStyle = '#c2dff0';
      c.lineWidth = 1.5;
      for (let i = 0; i < 40; i++) {
        const [x, y, r] = [left + rnd() * wide, y0 + rnd() * tall, 20 + rnd() * 60];
        const a = rnd() * 6;
        c.beginPath();
        c.arc(x, y, r, a, a + 0.8);
        c.stroke();
      }
    }
    // A wash of each team's colour over its half.
    c.globalAlpha = this.court.id === 'ice' ? 0.16 : 0.13;
    c.fillStyle = MINE.shirt;
    if (this.up) c.fillRect(left, this.cy, wide, tall / 2);
    else c.fillRect(left, y0, wide / 2, tall);
    c.fillStyle = THEIRS.shirt;
    if (this.up) c.fillRect(left, y0, wide, tall / 2);
    else c.fillRect(this.cx, y0, wide / 2, tall);
    c.globalAlpha = 1;
    c.strokeStyle = f.line;
    c.lineWidth = Math.max(2, 4 * this.k);
    c.strokeRect(left + 6 * this.k, y0 + 6 * this.k, wide - 12 * this.k, tall - 12 * this.k);
    c.beginPath();
    c.arc(this.cx, this.cy, 70 * this.k, 0, 7);
    c.stroke();
    c.lineWidth = Math.max(3, 7 * this.k);
    c.beginPath();
    if (this.up) { c.moveTo(left, this.cy); c.lineTo(left + wide, this.cy); }
    else { c.moveTo(this.cx, y0); c.lineTo(this.cx, y0 + tall); }
    c.stroke();
    c.restore();
    return el;
  }

  // ---- the pupil's own player

  private step(v: DodgeView, dt: number, now: number) {
    const [i, fix] = v.m;
    const mine = v.r[i];
    if (!mine) return;
    if (this.me.fix !== fix) {
      Object.assign(this.me, { x: mine[0], y: mine[1], vx: 0, vy: 0, fix, f: this.seat ? Math.PI : 0, at: i });
      this.catchTill = 0;
      this.sentAt = 0;
    }
    if (v.p !== 'play' || !(mine[3] & 1)) return;
    const s = this.o.controls.run();
    const go = this.up ? { x: -s.y * this.flip, y: s.x } : { x: s.x * this.flip, y: s.y };
    runStep(this.me, go.x, go.y, this.catchTill > now ? CATCH_SLOW : 1, this.seat, this.court, dt);
    const mouse = this.o.controls.mouse();
    if (mouse) {
      const at = this.toCourt(mouse.x, mouse.y);
      this.me.f = Math.atan2(at.y - this.me.y, at.x - this.me.x);
    } else {
      const foe = this.target(v);
      const want = foe ? Math.atan2(foe.y - this.me.y, foe.x - this.me.x) : this.seat ? Math.PI : 0;
      this.me.f = turn(this.me.f + turn(want - this.me.f) * Math.min(1, dt * 14));
    }
    if (now - this.sentAt >= SEND_MS) this.tell(now);
  }
  private tell(now: number, more: Record<string, number> = {}) {
    this.sentAt = now;
    const r = (n: number) => Math.round(n * 10) / 10;
    this.o.send({ x: r(this.me.x), y: r(this.me.y), f: Math.round(this.me.f * 100) / 100, n: this.me.fix, t: Math.round(this.shown), ...more });
  }
  /** Who a throw goes at with keys or the Throw button: near, and the way I'm running. */
  private target(v: DodgeView): Body | null {
    let best: Body | null = null;
    let least = Infinity;
    v.r.forEach((r, i) => {
      if (!(r[3] & 1) || this.teamOf(v, i) === this.seat) return;
      const d = Math.hypot(r[0] - this.me.x, r[1] - this.me.y);
      const off = Math.hypot(this.me.vx, this.me.vy) > 60 ? Math.abs(turn(Math.atan2(r[1] - this.me.y, r[0] - this.me.x) - Math.atan2(this.me.vy, this.me.vx))) : 0;
      const cost = d + Math.min(off, 1.5) * 160 + (r[3] & 4 ? 250 : 0);
      if (cost >= least) return;
      least = cost;
      const old = this.views[Math.max(0, this.views.length - 5)].v;
      const secs = (v.t - old.t) / 1000 || 1;
      const was = old.r[i];
      const run = (a: number, b: number) => Math.max(-300, Math.min(300, (a - b) / secs));
      const [vx, vy] = [run(r[0], was[0]), run(r[1], was[1])];
      // Where they will be once the throw gets to the room.
      const late = Math.min(0.7, this.o.lag() / 1000);
      best = { x: r[0] + vx * late, y: r[1] + vy * late, vx, vy };
    });
    return best;
  }
  private teamOf = (v: DodgeView, i: number) => (i < 4 && v.r.length ? 0 : 1);
  private holding(v: DodgeView) {
    return v.b.some((b) => b[4] === v.m[0]);
  }
  private playing(): DodgeView | null {
    const v = this.views[this.views.length - 1]?.v;
    return v && v.p === 'play' && v.m[1] === this.me.fix && v.r[v.m[0]][3] & 1 ? v : null;
  }
  toss(at: { x: number; y: number } | null) {
    const v = this.playing();
    const now = performance.now();
    if (!v || !this.holding(v) || now - this.threwAt < 300) return;
    let f: number | null = null;
    if (at) {
      const p = this.toCourt(at.x, at.y);
      // A tap behind me is not a throw.
      if ((p.x - this.me.x) * this.flip > 10) f = Math.atan2(p.y - this.me.y, p.x - this.me.x);
      else return;
    } else {
      const foe = this.target(v);
      f = foe ? lead(this.me, foe, THROW) : this.seat ? Math.PI : 0;
    }
    this.threwAt = now;
    this.me.f = f;
    this.throwing.set(v.m[0], now);
    this.tell(now, { th: Math.round(f * 1000) / 1000 });
  }
  grab() {
    const v = this.playing();
    const now = performance.now();
    if (!v || this.holding(v) || now < this.catchNext) return;
    this.catchTill = now + CATCH_MS;
    this.catchNext = now + CATCH_EVERY;
    this.tell(now, { c: 1 });
  }

  // ---- what happened

  private happen(v: DodgeView, now: number) {
    for (const [id, kind, who, by] of v.e) {
      if (id <= this.doneEvent) continue;
      this.doneEvent = id;
      const r = who >= 0 ? v.r[who] : null;
      const [x, y] = r ? [this.sx(r[0], r[1]), this.sy(r[0], r[1])] : [0, 0];
      const good = who >= 0 && this.teamOf(v, who) === this.seat;
      if (kind !== 'back' || good) this.o.sound(kind);
      if (kind === 'throw' || kind === 'big') this.throwing.set(who, now);
      if (kind === 'out') {
        this.outSince.set(who, now);
        this.burst(x, y - 20, ['#ffd23f', '#ff8a1f', '#fff'], 16, 220);
        this.words.push({ x, y: y - 60, text: 'OUT!', colour: good ? '#ff5252' : '#fff', life: 1.1 });
        if (who === v.m[0] || by === v.m[0]) this.shake = 8;
      }
      if (kind === 'catch') {
        this.burst(x, y - 20, ['#7cf2c9', '#fff'], 18, 200);
        this.words.push({ x, y: y - 78, text: 'CAUGHT!', colour: '#8dffd8', life: 1.2 });
      }
      if (kind === 'back') {
        this.outSince.delete(who);
        this.words.push({ x, y: y - 60, text: 'BACK IN!', colour: '#fff3a8', life: 1.2 });
      }
      if (kind === 'pop') {
        this.burst(x, y - 20, ['#aee9ff', '#fff'], 20, 240);
        this.words.push({ x, y: y - 60, text: 'SHIELD!', colour: '#bfefff', life: 0.9 });
      }
    }
  }
  private burst(x: number, y: number, colours: string[], n: number, speed: number) {
    if (this.o.calm) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 7;
      const s = speed * (0.3 + Math.random());
      this.bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.3 + Math.random() * 0.4, colour: colours[i % colours.length], size: 2 + Math.random() * 4 });
    }
  }

  private hintFor(v: DodgeView): Hint {
    if (v.p !== 'play' || !(v.r[v.m[0]][3] & 1)) return null;
    const coming = v.b.some((b) => b[4] <= -2 && b[2] * this.flip < 0 && (b[0] - this.me.x) * this.flip > 0 && Math.abs(b[1] + (b[3] / Math.abs(b[2] || 1)) * Math.abs(b[0] - this.me.x) - this.me.y) < 90);
    if (coming) return 'incoming';
    if (this.holding(v)) return 'throw';
    return v.b.some((b) => b[4] === -1 && b[0] * this.flip < 25) ? 'fetch' : 'wait';
  }

  // ---- drawing

  private loop = (now: number) => {
    this.frame = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.fit();
    const c = this.c;
    if (this.floor) c.drawImage(this.floor, 0, 0, this.w, this.h);
    const newest = this.views[this.views.length - 1]?.v;
    if (!newest || this.offset === null) return;
    const late = Math.min(220, 65 + this.jitter * 2);
    // The moment on the screen: never back, and never far past the newest picture.
    const want = Math.min(performance.now() + this.offset - late, newest.t + 60);
    this.shown = want < this.shown && this.shown - want < 400 ? this.shown : want;
    let n = this.views.length - 1;
    while (n > 0 && this.views[n - 1].v.t >= this.shown) n--;
    const b = this.views[n].v;
    const a = this.views[Math.max(0, n - 1)].v;
    const mix = b.t > a.t ? Math.max(0, Math.min(1.5, (this.shown - a.t) / (b.t - a.t))) : 1;
    this.step(newest, dt, performance.now());
    this.happen(newest, now);
    this.draw(a, b, mix, newest, now, dt);
    const hint = this.hintFor(newest);
    if (hint !== this.hinted) this.o.hint((this.hinted = hint));
  };

  private draw(a: DodgeView, b: DodgeView, mix: number, v: DodgeView, now: number, dt: number) {
    const c = this.c;
    const size = this.k * 1.45;
    c.save();
    if (this.shake > 0.3 && !this.o.calm) {
      c.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
      this.shake *= 0.85;
    }
    const mid = (p: number, q: number) => (Math.abs(q - p) > 160 ? q : p + (q - p) * Math.min(1, mix));
    const people = b.r.map((r, i) => {
      const was = a.r[i] ?? r;
      const mine = i === v.m[0] && this.me.fix === v.m[1] && v.p === 'play';
      const p = mine ? { x: this.me.x, y: this.me.y } : { x: mid(was[0], r[0]), y: mid(was[1], r[1]) };
      return { i, x: p.x, y: p.y, f: mine ? this.me.f : (r[2] / 64) * Math.PI * 2 - Math.PI, bits: r[3], mine: i === v.m[0], team: this.teamOf(b, i) };
    });
    const held = new Set<number>();
    const things: { y: number; draw(): void }[] = [];
    b.b.forEach((q, n) => {
      const was = a.b[n] ?? q;
      const holder = q[4];
      if (holder >= 0) {
        if (this.holder[n] !== holder && holder === v.m[0]) this.o.sound('pick');
        this.holder[n] = holder;
        // Mine leaves my hands the moment I throw, whatever the wifi says.
        if (!(holder === v.m[0] && now - this.threwAt < 450)) held.add(holder);
        return;
      }
      const look = this.balls[(this.holder[n] ?? -1) >= 0 ? this.teamOf(b, this.holder[n]) : 0];
      const far = mix > 1 ? ((mix - 1) * (b.t - a.t)) / 1000 : 0;
      const x = mid(was[0], q[0]) + (q[4] < -1 ? q[2] * far : 0);
      const y = mid(was[1], q[1]) + (q[4] < -1 ? q[3] * far : 0);
      const live = q[4] <= -2;
      this.spin[n] = (this.spin[n] ?? 0) + (Math.hypot(q[2], q[3]) / 60) * dt * 3;
      const px = this.sx(x, y);
      const py = this.sy(x, y);
      const r = BALL_R * this.k * (q[4] === -3 ? 2.1 : 1.45);
      const up = live ? 20 * this.k : 2;
      things.push({
        y: py,
        draw: () => {
          c.fillStyle = 'rgb(0 0 0 / 25%)';
          c.beginPath();
          c.ellipse(px, py + r * 0.6, r, r * 0.5, 0, 0, 7);
          c.fill();
          if (live) {
            const t = this.angle(Math.atan2(q[3], q[2]));
            const mine = this.teamOf(b, this.holder[n] ?? 0) === this.seat;
            for (let i = 5; i > 0; i--) {
              c.globalAlpha = 0.09 * (6 - i);
              c.fillStyle = q[4] === -3 ? '#ffdf3f' : mine ? MINE.shirt : THEIRS.shirt;
              c.beginPath();
              c.arc(px - Math.cos(t) * i * r * 0.8, py - up - Math.sin(t) * i * r * 0.8, r * (1.15 - i * 0.12), 0, 7);
              c.fill();
            }
            c.globalAlpha = 1;
          }
          drawBall(c, look, px, py - up, r, this.spin[n]);
        },
      });
    });
    for (const [bx, by, half] of this.court.boxes) {
      const [px, py, h] = [this.sx(bx, by), this.sy(bx, by), half * this.k];
      things.push({
        y: py + h * 0.7,
        draw: () => {
          const tall = 26 * this.k;
          c.fillStyle = 'rgb(0 0 0 / 25%)';
          c.fillRect(px - h + 4, py - h + 6, h * 2, h * 2);
          c.fillStyle = '#8a5a2c';
          c.fillRect(px - h, py - h, h * 2, h * 2);
          c.fillStyle = '#c98f4e';
          c.fillRect(px - h, py - h - tall, h * 2, h * 2);
          c.strokeStyle = '#8a5a2c';
          c.lineWidth = 3;
          c.strokeRect(px - h + 4, py - h - tall + 4, h * 2 - 8, h * 2 - 8);
          c.beginPath();
          c.moveTo(px - h + 6, py - h - tall + 6);
          c.lineTo(px + h - 6, py + h - tall - 6);
          c.stroke();
        },
      });
    }
    const sat = [0, 0];
    for (const p of people) {
      let [px, py] = [this.sx(p.x, p.y), this.sy(p.x, p.y)];
      const kit = p.team === this.seat ? MINE : THEIRS;
      const old = this.before[p.i] ?? { x: p.x, y: p.y };
      const speed = Math.min(1, Math.hypot(p.x - old.x, p.y - old.y) / Math.max(0.001, dt) / 240);
      this.before[p.i] = { x: p.x, y: p.y };
      this.steps[p.i] = (this.steps[p.i] ?? 0) + speed * dt * 17;
      const on = !!(p.bits & 1);
      const since = now - (this.outSince.get(p.i) ?? -1e9);
      const facing = this.angle(p.f);
      const way = Math.abs(Math.cos(facing)) < 0.25 ? 1 : Math.sign(Math.cos(facing));
      let s = size;
      if (!on) {
        // Out: a hop off to the side, then sat on the bench.
        const n = sat[p.team]++;
        const side = p.team === this.seat ? -1 : 1;
        const [qx, qy] = this.up
          ? [this.cx + (n - 1.5) * 40 * this.k, this.cy - side * (COURT.halfL - 14) * this.k]
          : [this.cx + side * (COURT.halfL - 30 - n * 40) * this.k, this.cy + (COURT.halfW + (this.h < 480 ? -6 : 34)) * this.k];
        const go = Math.max(0, Math.min(1, (since - 500) / 500));
        px += (qx - px) * go;
        py += (qy - py) * go - Math.sin(go * Math.PI) * 60 * this.k;
        s *= 1 - 0.28 * go;
      }
      const reaching = p.mine ? this.catchTill > now || !!(p.bits & 2) : !!(p.bits & 2);
      const threw = now - (this.throwing.get(p.i) ?? -1e9) < 220;
      const win = v.p === 'point' && on && (v.z === p.team || v.z === 2);
      things.push({
        y: on ? py : py + 400,
        draw: () => {
          c.fillStyle = 'rgb(0 0 0 / 24%)';
          c.beginPath();
          c.ellipse(px, py + 1, 16 * s, 7 * s, 0, 0, 7);
          c.fill();
          if (p.mine && on) {
            c.fillStyle = 'rgb(255 226 74 / 55%)';
            c.strokeStyle = '#fff36b';
            c.lineWidth = 3;
            c.beginPath();
            c.ellipse(px, py + 1, 22 * s, 11 * s, 0, 0, 7);
            c.fill();
            c.stroke();
          }
          c.save();
          c.globalAlpha = !on && since > 1000 ? 0.75 : p.bits & 4 && on && Math.floor(now / 90) % 2 ? 0.55 : 1;
          c.translate(px, py);
          c.scale(s, s);
          drawPlayer(c, this.animals[p.team], {
            way, shirt: kit.shirt, trim: kit.trim, step: win ? now / 120 : this.steps[p.i], run: on ? speed : 0, aim: facing, dizzy: !on && since < 1500, sit: !on && since > 1000,
            blink: (now + p.i * 977) % 3400 < 130, hands: win ? 'cheer' : threw ? 'throw' : reaching ? 'catch' : held.has(p.i) ? 'hold' : 'down',
          });
          c.restore();
          if (held.has(p.i)) {
            const big = p.mine && v.m[2] > 0;
            drawBall(c, this.balls[p.team], px + Math.cos(facing) * 19 * s, py - 15 * s + Math.sin(facing) * 12 * s, BALL_R * s * (big ? 1.45 : 1), 0);
          }
          if (p.bits >= 8 && on) {
            const g = c.createRadialGradient(px, py - 26 * s, 14 * s, px, py - 26 * s, 38 * s);
            g.addColorStop(0, 'rgb(150 225 255 / 5%)');
            g.addColorStop(1, 'rgb(120 215 255 / 55%)');
            c.fillStyle = g;
            c.strokeStyle = 'rgb(255 255 255 / 85%)';
            c.lineWidth = 2;
            c.beginPath();
            c.arc(px, py - 26 * s, 37 * s, 0, 7);
            c.fill();
            c.stroke();
          }
          if (p.mine && on) {
            const y = py - (p.bits >= 8 ? 70 : 66) * s + Math.sin(now / 200) * 3;
            c.fillStyle = '#ffe24a';
            c.strokeStyle = '#2b1c33';
            c.lineWidth = 3;
            c.beginPath();
            c.moveTo(px - 12, y - 13);
            c.lineTo(px + 12, y - 13);
            c.lineTo(px, y + 3);
            c.closePath();
            c.fill();
            c.stroke();
          }
        },
      });
    }
    // Where a mouse throw will go.
    const mouse = this.o.controls.mouse();
    if (mouse && this.playing() && held.has(v.m[0])) {
      c.strokeStyle = 'rgb(255 255 255 / 80%)';
      c.lineWidth = 3;
      c.setLineDash([3, 11]);
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(this.sx(this.me.x, this.me.y), this.sy(this.me.x, this.me.y));
      c.lineTo(mouse.x, mouse.y);
      c.stroke();
      c.setLineDash([]);
    }
    for (const t of things.sort((p, q) => p.y - q.y)) t.draw();
    this.bits = this.bits.filter((q) => (q.life -= dt) > 0);
    for (const q of this.bits) {
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vy += 380 * dt;
      c.fillStyle = q.colour;
      c.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size);
    }
    this.words = this.words.filter((q) => (q.life -= dt) > 0);
    c.textAlign = 'center';
    c.lineJoin = 'round';
    const write = (text: string, x: number, y: number, px: number, colour: string) => {
      c.font = `900 ${px}px system-ui, sans-serif`;
      c.lineWidth = px / 5;
      c.strokeStyle = '#2b1c33';
      c.strokeText(text, x, y);
      c.fillStyle = colour;
      c.fillText(text, x, y);
    };
    for (const q of this.words) write(q.text, q.x, q.y - (1.2 - q.life) * 26, Math.max(17, 26 * this.k), q.colour);
    if (v.p === 'count') {
      const secs = Math.ceil((v.l - 200) / 800);
      const n = Math.max(1, Math.min(3, secs));
      if (this.counted !== n) {
        this.counted = n;
        this.o.sound('count');
      }
      write(String(n), this.cx, this.cy + 30, Math.min(120, this.h * 0.24), '#fff');
    } else if (this.counted && v.p === 'play') {
      this.o.sound('go');
      this.counted = 0;
      this.words.push({ x: this.cx, y: this.cy, text: 'GO!', colour: '#ffe45c', life: 0.9 });
    }
    c.restore();
  }
}
