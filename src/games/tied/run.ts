/**
 * The pupil's own copy of the game (docs/TIED-PLAN.md "Live"): it takes the room's pictures (shared/tied/duo.ts) and runs the
 * same steps on ahead of them, so this pupil's player answers the moment a key goes down, however slow the wifi. Each button
 * change is sent with the step it was pressed at, a little ahead of the room, so both end up with the same moves. Where the
 * room knew better, the picture slides over to it. Nothing is drawn here; stage.ts reads it.
 */
import type { Seat } from '../../../shared/duo/types';
import { pressed, roleOf, seatOf, simOf, type TiedView } from '../../../shared/tied/duo';
import { worldFor } from '../../../shared/tied/levels';
import { ropeLength, step, T, tileAt } from '../../../shared/tied/physics';
import type { Role, Sim, World } from '../../../shared/tied/types';

export type Happened = 'jump' | 'jump2' | 'land' | 'spring' | 'tight' | 'bead' | 'key' | 'lock' | 'door' | 'shut' | 'flag' | 'oops' | 'balloon' | 'won' | 'finish' | 'lift' | 'button';
interface Shift { x: number; y: number }
interface Hands { bot: boolean; held: number; queue: [number, number][] }

const RATE = 60 / 1000;
/** The most steps run ahead of the room. */
const FURTHEST = 56;

export class Runner {
  v: TiedView | null = null;
  w: World | null = null;
  /** A new one for every go, so the stage lays it out afresh. */
  key = '';
  seat: Seat = 0;
  /** The moment being drawn, and the one a step before it. */
  sim: Sim | null = null;
  private before: Shift[] = [];
  private keep: Sim | null = null;
  private hands: [Hands, Hands] = [{ bot: false, held: 0, queue: [] }, { bot: false, held: 0, queue: [] }];
  /** How far each player is drawn from where they are, going to nothing. */
  private slide: [Shift, Shift] = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
  /** The step now being played here, with its fraction, and the step the room's pictures are at on the page's clock. */
  private play = 0;
  private base = 0;
  private heardAt = 0;
  private goes = 0;
  private no = 0;
  private bits = 0;
  private saidAt = 0;
  private waiting: { i: number; k: number; b: number }[] = [];
  /** My wifi has dropped: the computer has my player. */
  away = false;

  constructor(private o: { send: (m: unknown) => void; lag: () => number; happened: (h: Happened, role: Role) => void }) {}

  get role(): Role {
    return this.v ? roleOf(this.v.w, this.seat) : 0;
  }
  get still() {
    return !this.v || !!this.v.q || !!this.v.end;
  }

  view(v: TiedView, seat: Seat, at: number) {
    const old = this.v;
    const fresh = !old || v.lv !== old.lv || v.sd !== old.sd || v.n < old.n || seat !== this.seat || v.w !== old.w;
    const paused = this.still;
    this.v = v;
    this.seat = seat;
    const slip = v.n - at * RATE;
    if (fresh) {
      this.key = `${v.lv}:${v.sd}:${++this.goes}`;
      this.w = worldFor(v.lv, v.sd);
      this.keep = null;
      this.sim = null;
      this.no = v.s[seat][2];
      this.waiting = [];
      this.bits = v.s[seat][0];
      this.slide = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
    }
    // The picture that took the least time to come is the nearest to the room's true step.
    if (fresh || paused || Math.abs(slip - this.base) > 40) this.base = slip;
    else this.base = Math.max(slip, this.base - (at - this.heardAt) * 0.0006);
    this.heardAt = at;
    if (!fresh && old) this.news(old, v);
    this.waiting = this.waiting.filter((m) => m.i > v.s[seat][2]);
    this.no = Math.max(this.no, v.s[seat][2]);
    this.keep = simOf(v, this.keep);
    this.rerun(at);
  }

  /** From the room's picture up to the step being played here. */
  private rerun(at: number) {
    const v = this.v as TiedView;
    const w = this.w as World;
    const was = this.sim;
    const sim = simOf(v, this.keep);
    this.hands = v.s.map((s, i) => ({ bot: !!s[3], held: s[0], queue: [...s[1].map((q) => [...q] as [number, number]), ...(i === this.seat && !s[3] ? this.waiting.map((m) => [m.k, m.b] as [number, number]) : [])] })) as [Hands, Hands];
    if (this.still || !was) this.play = this.still ? v.n : this.target(at);
    const to = Math.min(Math.floor(this.play), v.n + FURTHEST);
    let last = sim.p.map((b) => ({ x: b.x, y: b.y }));
    while (sim.n < to) {
      last = sim.p.map((b) => ({ x: b.x, y: b.y }));
      this.one(w, sim);
    }
    if (was && Math.abs(was.n - sim.n) < 3 && was.p.length) {
      sim.p.forEach((b, i) => {
        // The same step was drawn somewhere else: start from there and slide.
        const s = this.slide[i];
        const dx = was.p[i].x - b.x - (was.n - sim.n) * b.vx * (1 / 60);
        const dy = was.p[i].y - b.y - (was.n - sim.n) * b.vy * (1 / 60);
        s.x += dx;
        s.y += dy;
        if (Math.hypot(s.x, s.y) > 5 * T) s.x = s.y = 0;
      });
    }
    this.sim = sim;
    this.before = last;
  }

  private one(w: World, sim: Sim) {
    const v = this.v as TiedView;
    step(w, sim, ([0, 1] as const).map((r) => pressed(w, sim, this.hands[seatOf(v.w, r)], r, v.at)) as [number, number]);
  }

  /** The step to be playing now: far enough ahead that what is pressed reaches the room in time. */
  private target(at: number) {
    const lead = Math.min(FURTHEST - 4, Math.ceil(this.o.lag() * RATE * 1.15) + 4);
    return this.base + at * RATE + lead;
  }

  /** The time since the last picture was drawn. `bits`: what the pupil holds. */
  frame(ms: number, at: number, bits: number) {
    const v = this.v;
    const w = this.w;
    const sim = this.sim;
    for (const s of this.slide) {
      const k = Math.exp(-ms / 90);
      s.x *= k;
      s.y *= k;
    }
    if (!v || !w || !sim || this.still) {
      if (this.bits !== 0) this.press(0, at);
      return;
    }
    if (this.away) return;
    const off = this.target(at) - this.play;
    if (Math.abs(off) > 45) this.play = this.target(at);
    else this.play += Math.min(100, ms) * RATE * (1 + Math.max(-0.12, Math.min(0.12, off / 40)));
    // Said again now and then while it hasn't been heard (a message lost with the wifi).
    if (bits !== this.bits || (this.waiting.length && at - this.saidAt > 700)) this.press(bits, at);
    const to = Math.min(Math.floor(this.play), v.n + FURTHEST);
    while (sim.n < to) {
      this.before = sim.p.map((b) => ({ x: b.x, y: b.y }));
      const was = sim.p.map((b) => ({ g: b.g, vy: b.vy }));
      const tight = ropeLength(sim);
      this.one(w, sim);
      sim.p.forEach((b, i) => {
        const role = i as Role;
        if (b.out) return;
        if (was[i].g && !b.g && b.jp) this.o.happened(role ? 'jump2' : 'jump', role);
        else if (b.vy < -400 && was[i].vy > -100) this.o.happened('spring', role);
        else if (!was[i].g && b.g && was[i].vy > 160) this.o.happened('land', role);
      });
      if (tight < 188 && ropeLength(sim) >= 189 && Math.abs(sim.p[0].vx - sim.p[1].vx) + Math.abs(sim.p[0].vy - sim.p[1].vy) > 90) this.o.happened('tight', this.role);
    }
  }

  private press(bits: number, at: number) {
    this.bits = bits;
    this.saidAt = at;
    const m = { i: ++this.no, k: Math.floor(this.sim ? this.sim.n : 0) + 1, b: bits };
    this.waiting.push(m);
    if (this.waiting.length > 30) this.waiting.shift();
    this.hands[this.seat].queue.push([m.k, m.b]);
    this.o.send(m);
  }

  /** What the room says has happened since the last picture. */
  private news(a: TiedView, b: TiedView) {
    const say = this.o.happened;
    if (b.b !== a.b) say('bead', 0);
    b.k?.forEach((k, i) => {
      const was = a.k?.[i] ?? -1;
      if (k !== was && k >= 0) say(k === 9 ? 'lock' : 'key', k === 1 ? 1 : 0);
    });
    if (b.at > a.at) say(b.up !== a.up ? 'lift' : 'flag', 0);
    if (b.oo > a.oo) {
      say('oops', 0);
      if (b.bal < a.bal) say('balloon', 0);
    } else if (b.bal > a.bal) say('won', 0);
    if (b.end && !a.end) say('finish', 0);
    for (let i = 0; i < b.o.length; i += 3) {
      const j = a.o.findIndex((r, n) => n % 3 === 0 && r === b.o[i]);
      if (j >= 0 && b.o[i + 1] !== a.o[j + 1]) say(b.o[i + 1] > a.o[j + 1] ? 'door' : 'shut', 0);
    }
  }

  /** Where a player is to be drawn. */
  at(role: Role): Shift {
    const s = this.sim;
    if (!s) return { x: 0, y: 0 };
    const b = s.p[role];
    const p = this.before[role] ?? b;
    const f = this.still ? 1 : Math.max(0, Math.min(1, this.play - s.n));
    const far = Math.abs(b.x - p.x) > T;
    return { x: (far ? b.x : p.x + (b.x - p.x) * f) + this.slide[role].x, y: (far ? b.y : p.y + (b.y - p.y) * f) + this.slide[role].y };
  }

  /** Standing where it is safe to look away (for a question)? */
  safe(): boolean {
    const b = this.sim?.p[this.role];
    if (!b || !this.w || !b.g || b.out || b.on >= 100) return false;
    return !'%PQ'.includes(tileAt(this.w, Math.floor(b.x / T), Math.floor((b.y + 1) / T)));
  }
}
