/**
 * A pupil's own animal, run on their device (docs/KUMA-PLAN.md): it takes the room's pictures (shared/kuma/duo.ts), keeps a
 * clock in step with the room's, runs the animal's body with the shared physics and says where it is up to 15 times a second.
 * Nothing is drawn here; stage.ts reads it.
 */
import type { Seat } from '../../../shared/duo/types';
import { F, firm, groundOf, stepOn, unpack, type KumaView, type SeatSent } from '../../../shared/kuma/duo';
import { launch, newBody, SIZE, STEP_MS, type Body, type Ground, type Happened, type Mate, type Move, type Moving } from '../../../shared/kuma/physics';
import { KUMA, TORA, type Who } from '../../../shared/kuma/types';

export interface Place { x: number; y: number; face: number; f: number }
interface Sample extends Place { t: number; sp: number }

/** How far behind the room's clock a friend is drawn, ms, so there is nearly always a next place to move towards. */
const BEHIND = { solo: 70, friend: 130 };
const SEND_MS = 66;
const IDLE_MS = 400;
const CLEAR = -100_000;

const placeOf = (s: SeatSent): Place => ({ x: s[0] / 10, y: s[1] / 10, face: s[2], f: s[3] });

export class Runner {
  g: Ground | null = null;
  /** A new one for every go, so the stage knows to lay it out afresh. */
  key = '';
  private goes = 0;
  seat: Seat = 0;
  who: Who = KUMA;
  v: KumaView | null = null;
  readonly now: Moving = { t: 0, acts: [], crumbles: [], crates: [] };
  sig: number[] = [];
  body: Body = newBody(0, 0);
  /** Ms on the page's clock that the room's clock is at, at best. */
  private ahead = 0;
  private lost = 0;
  private sp = -1;
  private fx = 0;
  private samples: Sample[] = [];
  private sentAt = 0;
  private sent = '';
  private sentFlags = -1;
  /** Where the room thinks each crate is. */
  private crates: [number, number][] = [];
  /** Waiting for the room to say where to come back. */
  private goneAt = 0;
  /** My wifi has dropped: the computer has my animal, so mine waits. */
  away = false;

  constructor(private o: { send: (m: unknown) => void; friend: boolean; happened: (h: Happened) => void }) {}

  get mateSeat(): Seat {
    return this.seat === 0 ? 1 : 0;
  }
  /** Nothing moves: a campfire, the end, or no wifi. */
  get still() {
    return !this.v || this.away || !!this.v.q || !!this.v.end;
  }
  /** My animal is floating back after a fall. */
  get out() {
    return !!this.v && (this.v.s[this.seat][3] & F.out) > 0;
  }

  /** A new picture. True when it starts another level (or the same one again). */
  view(v: KumaView, seat: Seat, at: number): boolean {
    const old = this.v;
    const fresh = !old || v.lv !== old.lv || v.sd !== old.sd || v.t < old.t - 1000 || seat !== this.seat;
    this.v = v;
    this.seat = seat;
    this.who = v.s[seat][9] === TORA ? TORA : KUMA;
    const m = this.now;
    if (fresh) {
      this.key = `${v.lv}:${v.sd}:${++this.goes}`;
      this.g = groundOf(v.lv, v.sd);
      m.t = v.t;
      m.crumbles = Array.from({ length: this.g.l.crumbles }, () => -1);
      m.crates = this.g.l.crates.map(([x, y]) => [x, y, 0]);
      this.ahead = v.t - at;
      this.lost = at;
      this.samples = [];
      this.sp = -1;
      this.fx = v.s[seat][7];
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

    // What I stand on may have set off a moment ago, before this device heard of it: go along to where it is by now.
    const on = !fresh && this.body.ground ? this.body.block : -1;
    const was = on >= 0 ? (this.g as Ground).rect(m, on) : null;
    this.sig = unpack(v.g, l.signals.length);
    m.acts = unpack(v.a, l.acts.length).map((on) => [on, CLEAR, 0]);
    for (const [i, since, from] of v.m ?? []) m.acts[i] = [m.acts[i][0], since, from];
    if (was) {
      const is = (this.g as Ground).rect(m, on);
      if (is.there) {
        this.body.x += is.x0 - was.x0;
        this.body.y += is.y1 - was.y1;
      }
    }
    const falling = new Map(v.c ?? []);
    m.crumbles = m.crumbles.map((was, i) => falling.get(i) ?? (was >= 0 && m.t - was < 900 ? was : -1));
    this.crates = l.crates.map(([x, y]) => [x, y]);
    for (const [i, x, y] of v.b ?? []) this.crates[i] = [x / 10, y / 10];

    const mine = v.s[seat];
    if (mine[4] !== this.sp) {
      this.sp = mine[4];
      const face = this.body.face;
      this.body = newBody(v.at[0], v.at[1], mine[10]);
      this.body.face = fresh ? 1 : face;
      this.goneAt = 0;
      this.sent = '';
      this.crates.forEach(([x, y], i) => (m.crates[i] = [x, y, 0]));
    }
    if (mine[7] !== this.fx) {
      this.fx = mine[7];
      if (v.fv) {
        launch(this.body, v.fv);
        this.o.happened('launch');
      }
    }
    const mate = v.s[this.mateSeat];
    this.samples.push({ ...placeOf(mate), t: v.t, sp: mate[4] });
    if (this.samples.length > 30) this.samples.shift();
    return fresh;
  }

  /** My friend where they are to be drawn. */
  mate(): Place | null {
    const p = this.between();
    if (!p) return null;
    // Riding on me: right on my head, not where I was a moment ago.
    if (p.f & F.ride && this.who === KUMA && !this.out) return { ...p, x: this.body.x, y: this.body.y + SIZE[KUMA].h, face: this.body.face };
    return p;
  }

  private between(): Place | null {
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
      const y = a.f & F.ground ? a.y : a.y + (a.y - p.y) * k;
      return { ...a, x: a.x + (a.x - p.x) * k, y };
    }
    if (a.sp !== b.sp || b.t <= a.t) return b;
    const k = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)));
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, face: k < 0.5 ? a.face : b.face, f: k < 0.5 ? a.f : b.f };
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
    const time = Math.min(120, ms) * (1 + Math.max(-0.12, Math.min(0.12, off / 1200)));
    let left = time;
    const from = this.mate();
    const mate: Mate = { x: from?.x ?? 0, y: from?.y ?? 0, face: from?.face ?? 1, out: !from || (from.f & F.out) > 0 };
    const kill = g.l.stages[Math.min(v.s[this.seat][5], g.l.stages.length - 1)].kill;
    const b = this.body;
    const still = this.out;
    // Kuma pushes the crates here; Tora sees them where the room says.
    if (this.who === TORA) {
      const k = Math.min(1, ms / 60);
      this.crates.forEach(([x, y], i) => {
        const c = m.crates[i];
        c[0] += (x - c[0]) * k;
        c[1] += (y - c[1]) * k;
      });
    }
    while (left > 0.01) {
      const h = Math.min(STEP_MS, left);
      m.t += h;
      if (!still) g.step(m, b, this.who, mv, h, m.t, kill, mate, this.o.happened);
      mv.jump = mv.power = false;
      left -= h;
      const under = b.ground ? g.l.blocks[b.block] : undefined;
      if (under?.crumble !== undefined && !(under.light && this.who === TORA)) stepOn(m, under.crumble, this.who);
    }
    if (b.ride && !mate.out) {
      b.x = mate.x;
      b.y = mate.y + SIZE[KUMA].h;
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
    const f = (b.ground ? F.ground : 0) | (b.ride ? F.ride : 0) | (b.dash > 0 ? F.dash : 0) | (b.stomp ? F.stomp : 0) | (b.gone ? F.gone : 0) | (b.ground && firm(g.l, b.x, b.block) ? F.safe : 0);
    const changed = f !== this.sentFlags;
    if (at - this.sentAt < (changed || b.gone ? 25 : SEND_MS)) return;
    const moved = this.who === KUMA ? this.now.crates.findIndex(([x, y], i) => Math.abs(x - this.crates[i][0]) > 0.6 || Math.abs(y - this.crates[i][1]) > 0.6) : -1;
    const m = {
      n: this.sp, p: [Math.round(b.x * 10), Math.round(b.y * 10)], w: b.face, f, b: b.ground ? b.block : -1, h: b.hits,
      ...(moved < 0 ? {} : { c: [moved, Math.round(this.now.crates[moved][0] * 10), Math.round(this.now.crates[moved][1] * 10)] }),
    };
    const text = JSON.stringify(m);
    if (text === this.sent && at - this.sentAt < IDLE_MS) return;
    this.sent = text;
    this.sentAt = at;
    this.sentFlags = f;
    this.o.send(m);
  }

  /** Is my animal standing somewhere it can safely be left alone (for a question)? */
  safe(): boolean {
    const b = this.body;
    return !!this.g && b.ground && !b.gone && firm(this.g.l, b.x, b.block);
  }
}
