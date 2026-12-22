/**
 * A pupil's own robot, run on their device (docs/MATES-PLAN.md): it takes the room's pictures (shared/mates/duo.ts), keeps a
 * clock in step with the room's, runs the robot's body with the shared physics and says where it is up to 15 times a second.
 * Nothing is drawn here; stage.ts reads it.
 */
import type { Seat } from '../../../shared/duo/types';
import { F, groundOf, unpack, type MatesView, type SeatSent } from '../../../shared/mates/duo';
import { launch, newBody, STEP_MS, type Body, type Ground, type Happened, type Mate, type Move, type Moving } from '../../../shared/mates/physics';

export interface Place { x: number; y: number; z: number; w: number; f: number }
interface Sample extends Place { t: number; sp: number }

/** How far behind the room's clock a friend is drawn, ms, so there is nearly always a next place to move towards. */
const BEHIND = { solo: 70, friend: 130 };
const SEND_MS = 66;
const IDLE_MS = 400;
const CLEAR = -100_000;

const placeOf = (s: SeatSent): Place => ({ x: s[0] / 100, y: s[1] / 100, z: s[2] / 100, w: s[3] / 100, f: s[4] });

export class Runner {
  g: Ground | null = null;
  /** A new one for every go, so the stage knows to lay it out afresh. */
  key = '';
  private goes = 0;
  seat: Seat = 0;
  v: MatesView | null = null;
  readonly now: Moving = { t: 0, acts: [], crumbles: [], floods: [] };
  sig: number[] = [];
  body: Body = newBody([0, 0, 0]);
  /** Ms on the page's clock that the room's clock is at, at best. */
  private ahead = 0;
  private lost = 0;
  private sp = -1;
  private fx = 0;
  private samples: Sample[] = [];
  private sentAt = 0;
  private sent = '';
  private sentFlags = -1;
  /** Waiting for the room to say where to come back. */
  private goneAt = 0;

  constructor(private o: { send: (m: unknown) => void; friend: boolean; happened: (h: Happened) => void }) {}

  get mateSeat(): Seat {
    return this.seat === 0 ? 1 : 0;
  }
  /** My wifi has dropped: the computer has my robot, so mine waits. */
  away = false;

  /** Nothing moves: a question gate, the end, or no wifi. */
  get still() {
    return !this.v || this.away || !!this.v.q || !!this.v.end;
  }
  /** My robot is on its way back in a bubble. */
  get out() {
    return !!this.v && (this.v.s[this.seat][4] & F.out) > 0;
  }

  /** A new picture. True when it starts another level (or the same one again). */
  view(v: MatesView, seat: Seat, at: number): boolean {
    const old = this.v;
    const fresh = !old || v.lv !== old.lv || v.sd !== old.sd || v.t < old.t - 1000 || seat !== this.seat;
    this.v = v;
    this.seat = seat;
    const m = this.now;
    if (fresh) {
      this.key = `${v.lv}:${v.sd}:${++this.goes}`;
      this.g = groundOf(v.lv, v.sd);
      m.t = v.t;
      m.crumbles = Array.from({ length: this.g.l.crumbles }, () => -1);
      this.ahead = v.t - at;
      this.lost = at;
      this.samples = [];
      this.sp = -1;
      this.fx = v.s[seat][9];
      this.sent = '';
    }
    const l = (this.g as Ground).l;
    // The room's clock: the picture that took the least time to come is the nearest to true.
    const slip = v.t - at;
    if (v.q || v.end || Math.abs(slip - this.ahead) > 700) {
      this.ahead = slip;
      if (v.q || v.end || Math.abs(m.t - v.t) > 700) m.t = v.t;
    } else this.ahead = Math.max(slip, this.ahead - (at - this.lost) * 0.01);
    this.lost = at;

    this.sig = unpack(v.g, l.signals.length);
    m.acts = unpack(v.a, l.acts.length).map((on) => [on, CLEAR, 0]);
    for (const [i, since, from] of v.m ?? []) m.acts[i] = [m.acts[i][0], since, from];
    const falling = new Map(v.c ?? []);
    m.crumbles = m.crumbles.map((was, i) => falling.get(i) ?? (was >= 0 && m.t - was < 900 ? was : -1));
    m.floods = v.l ?? [];

    const mine = v.s[seat];
    if (mine[5] !== this.sp) {
      this.sp = mine[5];
      const yaw = this.body.yaw;
      this.body = newBody(v.at);
      this.body.yaw = fresh ? 0 : yaw;
      this.goneAt = 0;
      this.sent = '';
    }
    if (mine[9] !== this.fx) {
      this.fx = mine[9];
      if (v.fv) {
        launch(this.body, v.fv);
        this.o.happened('launch');
      }
    }
    const mate = v.s[this.mateSeat];
    this.samples.push({ ...placeOf(mate), t: v.t, sp: mate[5] });
    if (this.samples.length > 30) this.samples.shift();
    return fresh;
  }

  /** My mate where they are to be drawn. */
  mate(): Place | null {
    const s = this.samples;
    if (!s.length) return null;
    const t = this.now.t - (this.o.friend ? BEHIND.friend : BEHIND.solo);
    let i = s.length - 1;
    while (i > 0 && s[i].t > t) i--;
    const a = s[i];
    const b = s[i + 1];
    if (!b) {
      // Nothing newer: carry on a little the way they were going.
      const p = s[i - 1];
      const on = Math.min(120, Math.max(0, t - a.t));
      if (!p || p.sp !== a.sp || a.t <= p.t || !on) return a;
      const k = on / (a.t - p.t);
      return { ...a, x: a.x + (a.x - p.x) * k, y: a.y + (a.y - p.y) * k, z: a.z + (a.z - p.z) * k };
    }
    if (a.sp !== b.sp || b.t <= a.t) return b;
    const k = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)));
    let turn = b.w - a.w;
    if (turn > Math.PI) turn -= Math.PI * 2;
    if (turn < -Math.PI) turn += Math.PI * 2;
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, w: a.w + turn * k, f: k < 0.5 ? a.f : b.f };
  }

  /** Runs the time that has gone by. `at`: the page's clock. */
  frame(ms: number, at: number, mv: Move) {
    const v = this.v;
    const g = this.g;
    if (!v || !g || this.still) return;
    const m = this.now;
    const off = at + this.ahead - m.t;
    // A little faster or slower than the page's clock, never a jump, unless it is far out (a sleeping tab).
    if (Math.abs(off) > 1500) m.t = at + this.ahead;
    let left = Math.min(120, ms) * (1 + Math.max(-0.12, Math.min(0.12, off / 1200)));
    const s = v.s[this.mateSeat];
    const mate: Mate = { x: s[0] / 100, y: s[1] / 100, z: s[2] / 100, magnet: (s[4] & F.magnet) > 0 && !(s[4] & F.out), since: s[8] };
    const stage = g.l.stages[Math.min(v.s[this.seat][6], g.l.stages.length - 1)];
    const b = this.body;
    const still = this.out;
    while (left > 0.01) {
      const h = Math.min(STEP_MS, left);
      m.t += h;
      if (!still) g.step(m, b, this.seat, mv, h, m.t, stage.kill, stage.gravity, mate, this.o.happened);
      mv.jump = false;
      left -= h;
      const c = b.ground && b.box >= 0 ? g.l.boxes[b.box].crumble : undefined;
      if (c !== undefined && m.crumbles[c] < 0) m.crumbles[c] = m.t;
    }
    if (!still) this.tell(at);
  }

  private tell(at: number) {
    const b = this.body;
    const g = this.g as Ground;
    if (b.gone) {
      if (at - this.goneAt < 250) return;
      this.goneAt = at;
    }
    const box = b.ground && b.box >= 0 ? g.l.boxes[b.box] : null;
    const f = (b.ground ? F.ground : 0) | (b.held ? F.magnet : 0) | (b.mag === 2 ? F.hang : 0) | (b.mag === 1 || b.mag === 3 ? F.fly : 0) | (b.gone ? F.gone : 0)
      | (box && !box.moves && !box.hazard && !box.belt ? F.safe : 0);
    const changed = f !== this.sentFlags;
    if (at - this.sentAt < (changed || b.gone ? 25 : SEND_MS)) return;
    const m = { n: this.sp, p: [b.x, b.y, b.z].map((v) => Math.round(v * 100)), w: Math.round(b.yaw * 100), f, b: b.ground ? b.box : -1 };
    const text = JSON.stringify(m);
    if (text === this.sent && at - this.sentAt < IDLE_MS) return;
    this.sent = text;
    this.sentAt = at;
    this.sentFlags = f;
    this.o.send(m);
  }

  /** Is my robot standing somewhere it can safely be left alone (for a question)? */
  safe(): boolean {
    const b = this.body;
    const g = this.g;
    if (!g || !b.ground || b.box < 0 || b.gone) return false;
    const box = g.l.boxes[b.box];
    return !box.moves && !box.belt && !g.l.floods.some((f) => b.z > f.z0 - 1 && b.z < f.z1);
  }
}
