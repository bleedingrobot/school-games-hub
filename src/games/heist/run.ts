/**
 * A pupil's own rabbit, run on their device (docs/HEIST-PLAN.md): it takes the room's pictures (shared/heist/duo.ts), keeps a
 * clock in step with the room's, runs the rabbit with the shared movement and tells the room where it is and what it touched.
 * What it touches shows at once here; the room has the last word. Nothing is drawn here: stage.ts reads it.
 */
import type { Seat } from '../../../shared/duo/types';
import { BOOTS, EV, hasBit, touching, ZOOM, ZOOM_MS, type Around, type HeistView, type Shown, type Touch } from '../../../shared/heist/duo';
import { fieldOf, FULL, newBody, step, STEP_MS, type Body, type Bumped, type Field } from '../../../shared/heist/field';

export interface Buttons { x: number; jump: boolean; hold: boolean; down: boolean; zoom: boolean; toss: boolean }
export interface Spot { x: number; y: number }
interface Sample { t: number; s: Spot[]; sp: number }

/** How far behind the room's clock the others are drawn, ms, so there is nearly always a next place to move towards. */
const BEHIND = { solo: 60, friend: 130 };
const SEND_MS = 66;
const IDLE_MS = 400;
/** How long a carrot I touched stays hidden while the room hasn't said yes or no. */
const TRUST_MS = 1500;

export type Heard = Exclude<Bumped, null> | 'pull' | 'nothing' | 'zoom';

export class Runner {
  f: Field | null = null;
  /** A new one for every go and every garden, so the stage lays it out afresh. */
  key = '';
  private goes = 0;
  seat: Seat = 0;
  v: HeistView | null = null;
  t = 0;
  body: Body = newBody(0, 0);
  /** My wifi has dropped: the computer has my rabbit, so mine waits. */
  away = false;
  /** Answering a question by choice: my rabbit hides and nothing can touch it. */
  hiding = false;
  private ahead = 0;
  private lost = 0;
  private sp = -1;
  private samples: Sample[] = [];
  private pending: Touch[] = [];
  private taken = new Map<string, number>();
  private emptied = { at: -9999, bag: 0 };
  private safeTill = 0;
  private zoomTill = 0;
  private bonked = new Map<number, number>();
  private asks = { zoom: false, toss: false };
  private sentAt = 0;
  private sent = '';
  private at = 0;
  private seen = 0;

  constructor(private o: { send: (m: unknown) => void; friend: boolean; happened: (h: Heard) => void; shown: (e: Shown) => void }) {}

  get mateSeat(): Seat {
    return this.seat === 0 ? 1 : 0;
  }
  /** Nothing moves: a question break, the end, or no wifi. */
  get still() {
    return !this.v || this.away || !!this.v.q || !!this.v.end;
  }

  /** A new picture. True when it starts another garden (or the same one again). */
  view(v: HeistView, seat: Seat, at: number): boolean {
    const old = this.v;
    const fresh = !old || v.gd !== old.gd || v.lv !== old.lv || v.sd !== old.sd || v.t < old.t - 1000 || seat !== this.seat;
    this.v = v;
    this.seat = seat;
    if (fresh) {
      this.key = `${v.gd}:${v.sd}:${++this.goes}`;
      this.f = fieldOf(v.gd);
      this.t = v.t;
      this.ahead = v.t - at;
      this.lost = at;
      this.samples = [];
      this.sp = -1;
      this.sent = '';
      this.pending = [];
      this.taken.clear();
      this.bonked.clear();
      this.zoomTill = this.safeTill = 0;
      if (!old || v.t < old.t - 1000) this.seen = 0;
    }
    // The room's clock: the picture that took the least time to come is the nearest to true.
    const slip = v.t - at;
    if (v.q || v.end || Math.abs(slip - this.ahead) > 700) {
      this.ahead = slip;
      if (v.q || v.end || Math.abs(this.t - v.t) > 700) this.t = v.t;
    } else this.ahead = Math.max(slip, this.ahead - (at - this.lost) * 0.01);
    this.lost = at;

    const mine = v.s[seat];
    if (mine[12] !== this.sp) {
      this.sp = mine[12];
      const dir = this.body.dir;
      this.body = newBody(mine[0], mine[1]);
      if (!fresh) this.body.dir = dir;
      this.sent = '';
    }
    // The room has said yes to what I took (it is gone from its picture), or never will.
    for (const [k, since] of this.taken) {
      const id = Number(k.slice(1));
      const there = k[0] === 'b' ? hasBit(v.b, id) : k[0] === 'l' ? v.o.some((c) => c[0] === id) : v.u.some((g) => g[0] === id);
      if (!there || at - since > TRUST_MS) this.taken.delete(k);
    }
    const mate = v.s[this.mateSeat];
    this.samples.push({ t: v.t, s: [{ x: mate[0], y: mate[1] }, ...v.p.map((p) => ({ x: p[0], y: p[1] }))], sp: mate[12] });
    if (this.samples.length > 30) this.samples.shift();
    for (const e of v.e) {
      if (e[0] <= this.seen) continue;
      this.seen = e[0];
      this.o.shown(e);
    }
    return fresh;
  }

  /** The mate (0) or a possum (1, 2) where it is to be drawn. */
  other(i: number): Spot | null {
    const s = this.samples;
    if (!s.length || !s[s.length - 1].s[i]) return null;
    const t = this.t - (this.o.friend ? BEHIND.friend : BEHIND.solo);
    let n = s.length - 1;
    while (n > 0 && s[n].t > t) n--;
    const a = s[n];
    const b = s[n + 1];
    const p = a.s[i];
    const q = b?.s[i];
    if (!p) return q ?? null;
    if (!q || b.t <= a.t || (i === 0 && a.sp !== b.sp) || Math.abs(p.x - q.x) > 200) return q ?? p;
    const k = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)));
    return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k };
  }

  /** My basket, counting what I have just touched. */
  bag(): number {
    if (!this.v) return 0;
    const bag = this.v.s[this.seat][4];
    if (this.at - this.emptied.at < 1200 && bag === this.emptied.bag && bag) return 0;
    let more = 0;
    for (const k of this.taken.keys()) if (k[0] !== 'u') more++;
    return Math.min(FULL, bag + more);
  }
  gold = () => (this.v && !(this.at - this.emptied.at < 1200 && this.v.s[this.seat][5]) ? this.v.s[this.seat][5] : 0);
  bed = (i: number) => !!this.v && hasBit(this.v.b, i) && !this.taken.has(`b${i}`);
  has = (k: string) => this.taken.has(k);
  zooming = () => !!this.v && (this.v.s[this.seat][7] > 0 || this.at < this.zoomTill);
  stunned = (i: number) => !!this.v && (this.v.p[i]?.[2] === 1 || this.at - (this.bonked.get(i) ?? -9999) < 900);

  /** Runs the time that has gone by. `at`: the page's clock. */
  frame(ms: number, at: number, mv: Buttons) {
    this.at = at;
    const v = this.v;
    const f = this.f;
    if (!v || !f || this.still) return;
    const off = at + this.ahead - this.t;
    if (Math.abs(off) > 1500) this.t = at + this.ahead;
    // A little faster or slower than the page's clock, never a jump.
    let left = Math.min(120, ms) * (1 + Math.max(-0.12, Math.min(0.12, off / 1200)));
    const mine = v.s[this.seat];
    if (this.hiding) Object.assign(mv, { x: 0, jump: false, hold: false, down: false, zoom: false, toss: false });
    if (mv.zoom && mine[6] > 0 && !this.zooming()) {
      this.zoomTill = at + ZOOM_MS;
      this.asks.zoom = true;
      this.o.happened('zoom');
    } else if (mv.zoom && !this.zooming()) this.o.happened('nothing');
    if (mv.toss && (this.bag() || this.gold())) this.asks.toss = true;
    const mate = this.other(0);
    const how = {
      load: this.bag() + this.gold() * 4, fast: (this.zooming() ? ZOOM : 1) * (mine[8] > 0 ? BOOTS : 1), open: v.d === 1,
      mate: mate && !(v.s[this.mateSeat][3] & 2) ? mate : null,
    };
    const poss = v.p.map((p, i) => ({ ...(this.other(i + 1) ?? { x: p[0], y: p[1] }), stun: this.stunned(i) ? 1 : 0, loot: p[3], cool: p[4] }));
    while (left > 0.01) {
      const h = Math.min(STEP_MS, left);
      this.t += h;
      const bump = step(f.l, this.body, mv, h, this.t, how);
      if (bump) this.o.happened(bump);
      mv.jump = mv.down = false;
      left -= h;
    }
    if (!this.hiding) {
      const a: Around = {
        beds: this.bed, loose: v.o.filter((c) => !this.taken.has(`l${c[0]}`)).map((c) => ({ id: c[0], x: c[1], y: c[2], g: c[3], wait: c[4] })), poss, t: this.t,
        haz: v.h.map((h) => ({ id: h[0], x: h[2], y: h[3], at: h[4] })), gifts: v.u.filter((g) => !this.taken.has(`u${g[0]}`)).map((g) => ({ id: g[0], x: g[2], y: g[3], at: g[4] })),
      };
      const safe = at < this.safeTill || mine[10] > 0 || this.zooming();
      for (const c of touching(f, a, this.body, { bag: this.bag(), gold: this.gold(), safe })) this.touch(c, at);
    }
    this.tell(at);
  }

  private touch(c: Touch, at: number) {
    const [what, id] = c;
    if (what === 'b' || what === 'l' || what === 'u') {
      this.taken.set(what + id, at);
      if (what !== 'u') this.o.happened('pull');
    } else if (what === 'h') {
      if (at - this.emptied.at < 1200) return;
      this.emptied = { at, bag: (this.v as HeistView).s[this.seat][4] };
      this.taken.clear();
    } else if (what === 'k') this.bonked.set(id, at);
    else this.safeTill = at + 1800;
    this.pending.push(c);
  }

  private tell(at: number) {
    const b = this.body;
    const now = this.pending.length > 0 || this.asks.zoom || this.asks.toss;
    if (at - this.sentAt < (now ? 28 : SEND_MS)) return;
    const m: Record<string, unknown> = { n: this.sp, p: [Math.round(b.x), Math.round(b.y)], d: b.dir, g: b.on !== -2 ? 1 : 0 };
    if (this.hiding) m.h = 1;
    if (this.pending.length) m.c = this.pending.splice(0, 8);
    if (this.asks.zoom) m.z = 1;
    if (this.asks.toss) m.to = 1;
    this.asks = { zoom: false, toss: false };
    const text = JSON.stringify(m);
    if (!now && text === this.sent && at - this.sentAt < IDLE_MS) return;
    this.sent = text;
    this.sentAt = at;
    this.o.send(m);
  }

  /** Is my rabbit standing somewhere (for a question)? */
  safe = () => this.body.on !== -2;
}
export { EV };
