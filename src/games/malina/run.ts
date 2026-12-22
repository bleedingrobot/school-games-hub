/**
 * A pupil's own side of a Malina battle (docs/MALINA-PLAN.md): it takes the room's pictures (shared/malina/duo.ts), keeps a
 * clock in step with the room's, walks the pupil's hero at once on their device and tells the room where it is up to 12 times
 * a second. Everything else is shown a moment behind, moving smoothly between two pictures. Nothing is drawn here.
 */
import type { Seat } from '../../../shared/duo/types';
import { BUILD_REACH, HERO_SPEED, TOOLS, type FoeKind } from '../../../shared/malina/config';
import { foesOf, H, towersOf, type FoeSent, type HeroSent, type MalinaView, type TowerSent } from '../../../shared/malina/duo';
import { stepHero } from '../../../shared/malina/garden';
import { along, far, groundOf, offPath, type Ground } from '../../../shared/malina/levels';

export interface HeroShown { x: number; z: number; w: number; f: number; moving: boolean }
export interface FoeShown { i: number; k: FoeKind; x: number; z: number; w: number; hp: number; act: number }
interface Snap { v: MalinaView; t: number; foes: Map<number, FoeSent>; towers: Map<number, TowerSent> }

/** What a new picture brings, told once as it comes on the screen. */
export type News =
  | { what: 'shot'; tower: TowerSent }
  | { what: 'gone'; foe: FoeSent; sent: boolean }
  | { what: 'built' | 'better' | 'sold' | 'broken' | 'mended'; pad: number }
  | { what: 'swat' | 'burst' | 'dizzy' | 'up' | 'bumped'; seat: Seat }
  | { what: 'bite' | 'wave' | 'rest' | 'team' | 'gold' | 'boss' | 'saved' | 'won' | 'lost' | 'fresh' }
  | { what: 'new'; kind: FoeKind };

/** How far behind the room's clock things are drawn, ms, so there is nearly always a next picture to move towards. */
const BEHIND = { solo: 110, friend: 190 };
const SEND_MS = 85;
const IDLE_MS = 700;

export class Runner {
  g: Ground | null = null;
  key = '';
  private goes = 0;
  seat: Seat = 0;
  /** The newest picture, and the one on the screen. */
  v: MalinaView | null = null;
  private snaps: Snap[] = [];
  /** The room's clock as best known, on the page's clock. */
  private ahead = 0;
  private lost = 0;
  now = 0;
  me: HeroShown = { x: 0, z: 0, w: 0, f: 0, moving: false };
  private epoch = -1;
  private sent = '';
  private sentAt = 0;
  private swungAt = -9999;
  /** Tapped to walk there. */
  goal: [number, number] | null = null;
  private near = 0;
  private stuck = 0;
  private kept: FoeShown[] | null = null;
  /** My wifi has dropped: the computer has my hero, so mine waits. */
  away = false;
  /** My own swing shows at once. */
  swing = 0;

  constructor(private o: { send: (m: unknown) => void; friend: boolean; news: (n: News) => void }) {}

  get mateSeat(): Seat {
    return this.seat === 0 ? 1 : 0;
  }
  get mine(): HeroSent | null {
    return this.v ? this.v.h[this.seat] : null;
  }
  get still() {
    const m = this.mine;
    return !this.v || !m || this.away || !!this.v.q || !!this.v.end || (m[3] & (H.dizzy | H.bot)) > 0;
  }
  /** The towers now (the newest word, so building feels quick). */
  built = (pad: number) => this.snaps.at(-1)?.towers.has(pad) ?? false;
  tower(pad: number): TowerSent | null {
    return this.snaps.at(-1)?.towers.get(pad) ?? null;
  }

  view(v: MalinaView, seat: Seat, at: number) {
    const old = this.v;
    const fresh = !old || v.lv !== old.lv || v.sd !== old.sd || v.t < old.t - 1000 || seat !== this.seat;
    this.v = v;
    this.seat = seat;
    const slip = v.t - at;
    if (fresh) {
      this.key = `${v.lv}:${v.sd}:${++this.goes}`;
      this.g = groundOf(v.lv);
      this.snaps = [];
      this.now = v.t;
      this.epoch = -1;
      this.goal = null;
      this.ahead = slip;
    } else if (v.q || Math.abs(slip - this.ahead) > 900) this.ahead = slip;
    // The picture that took the least time to come is the nearest to true.
    else this.ahead = Math.max(slip, this.ahead - (at - this.lost) * 0.01);
    this.lost = at;
    const mine = v.h[seat];
    const far2 = far(mine[0] / 100, mine[1] / 100, this.me.x, this.me.z);
    if (mine[4] !== this.epoch || far2 > 5) {
      this.epoch = mine[4];
      this.me = { x: mine[0] / 100, z: mine[1] / 100, w: mine[2] / 100, f: mine[3], moving: false };
      this.goal = null;
    }
    this.me.f = mine[3];
    this.snaps.push({ v, t: v.t, foes: new Map(foesOf(v.f).map((f) => [f.i, f])), towers: new Map(towersOf(v.o).map((t) => [t.pad, t])) });
    if (fresh) {
      this.o.news({ what: 'fresh' });
    }
    if (this.snaps.length > 40) this.snaps.splice(0, this.snaps.length - 40);
  }

  /** Runs the time that has gone by. `dx, dz`: the stick or keys. */
  frame(ms: number, at: number, dx: number, dz: number) {
    const v = this.v;
    const g = this.g;
    this.kept = null;
    if (!v || !g) return;
    const want = Math.min(v.t + 250, at + this.ahead) - (this.o.friend ? BEHIND.friend : BEHIND.solo);
    this.now = Math.abs(want - this.now) > 1200 ? want : this.now + Math.max(0, Math.min(ms * 1.6, ms + (want - this.now - ms) * 0.08));
    // Pictures that have just come on the screen.
    while (this.snaps.length > 1 && this.snaps[1].t <= this.now) {
      const was = this.snaps.shift() as Snap;
      this.compare(was, this.snaps[0]);
    }
    // While everything waits, the newest picture is the one to show.
    if ((v.q || v.end) && this.snaps.length > 1) {
      const last = this.snaps.at(-1) as Snap;
      if (last.t <= this.now + 400) {
        this.compare(this.snaps[0], last);
        this.snaps = [last];
      }
    }
    if (this.still) {
      this.me.moving = false;
      return;
    }
    let [x, z] = [dx, dz];
    if (x || z) this.goal = null;
    else if (this.goal) {
      const d = far(this.goal[0], this.goal[1], this.me.x, this.me.z);
      this.stuck = d < this.near - 0.02 ? 0 : this.stuck + ms;
      this.near = Math.min(this.near, d);
      if (d < 0.25 || this.stuck > 700) this.goal = null;
      else [x, z] = [(this.goal[0] - this.me.x) / Math.max(d, 0.4), (this.goal[1] - this.me.z) / Math.max(d, 0.4)];
    }
    const long = Math.sqrt(x * x + z * z);
    this.me.moving = long > 0.05;
    if (this.me.moving) {
      if (long > 1) [x, z] = [x / long, z / long];
      const [ox, oz] = [this.me.x, this.me.z];
      [this.me.x, this.me.z] = stepHero(g, this.built, ox, oz, x, z, Math.min(120, ms));
      this.me.w = Math.atan2(x, z);
      // Stuck against something on the way to a tapped place: slide round it, or give up.
      if (this.goal && far(ox, oz, this.me.x, this.me.z) < (HERO_SPEED * ms) / 4000) [this.me.x, this.me.z] = stepHero(g, this.built, this.me.x, this.me.z, z, -x, Math.min(120, ms));
    }
    this.tell(at);
  }
  /** Before building: the room must know where the hero is now, not a moment ago. */
  here() {
    if (this.still) return;
    this.sentAt = 0;
    this.sent = '';
    this.tell(performance.now());
  }
  private tell(at: number) {
    const m = { p: [Math.round(this.me.x * 100), Math.round(this.me.z * 100), Math.round(this.me.w * 100)], n: this.epoch };
    const text = JSON.stringify(m);
    if (at - this.sentAt < (text === this.sent ? IDLE_MS : SEND_MS)) return;
    this.sent = text;
    this.sentAt = at;
    this.o.send(m);
  }

  /** Walks to a tapped place; beside a tower or the bush, not into it. */
  walkTo(x: number, z: number) {
    const g = this.g;
    if (!g || this.still) return;
    for (const [p, r] of [...g.pads.map((q) => [q, 1.6] as const), [g.bush, 2.2] as const]) {
      if (far(p[0], p[1], x, z) >= r) continue;
      const d = far(p[0], p[1], this.me.x, this.me.z) || 1;
      if (d <= r + 0.3) return;
      [x, z] = [p[0] + ((this.me.x - p[0]) / d) * r, p[1] + ((this.me.z - p[1]) / d) * r];
      break;
    }
    this.goal = [x, z];
    this.near = Infinity;
    this.stuck = 0;
  }

  swat(at: number): boolean {
    const m = this.mine;
    if (!m || this.still || at - this.swungAt < TOOLS[m[9]].every * 1000) return false;
    this.swungAt = at;
    this.swing = at;
    // Turns to the nearest nibbler.
    const near = this.foes().map((f) => ({ f, d: far(f.x, f.z, this.me.x, this.me.z) })).sort((a, b) => a.d - b.d)[0];
    if (near && near.d < TOOLS[m[9]].reach + 1) this.me.w = Math.atan2(near.f.x - this.me.x, near.f.z - this.me.z);
    this.o.send({ a: 1 });
    this.o.news({ what: 'swat', seat: this.seat });
    return true;
  }
  /** The place for a tower near enough to use, or -1. */
  pad(): number {
    if (!this.g || !this.v || this.still) return -1;
    let best = -1;
    let most = BUILD_REACH - 0.1;
    this.g.pads.forEach((p, i) => {
      const d = far(p[0], p[1], this.me.x, this.me.z);
      if (d < most) [best, most] = [i, d];
    });
    return best;
  }

  private compare(a: Snap, b: Snap) {
    const say = this.o.news;
    for (const [pad, t] of b.towers) {
      const was = a.towers.get(pad);
      if (!was) say({ what: 'built', pad });
      else {
        if (t.l > was.l) say({ what: 'better', pad });
        if (t.broken !== was.broken) say({ what: t.broken ? 'broken' : 'mended', pad });
        if (t.shots !== was.shots) say({ what: 'shot', tower: t });
      }
    }
    for (const pad of a.towers.keys()) if (!b.towers.has(pad)) say({ what: 'sold', pad });
    for (const [i, f] of a.foes) if (!b.foes.has(i)) say({ what: 'gone', foe: f, sent: !(f.k === 'gold' && b.v.k === a.v.k) });
    for (const [i, f] of b.foes) if (!a.foes.has(i)) say({ what: 'new', kind: f.k });
    const rose = (n: number, m: number) => n !== m;
    for (const seat of [0, 1] as const) {
      const [p, q] = [a.v.h[seat], b.v.h[seat]];
      if (rose(q[8], p[8]) && seat !== this.seat) say({ what: 'swat', seat });
      if (rose(q[8], p[8]) && seat === this.seat && q[3] & H.bot) say({ what: 'swat', seat });
      if (rose(q[10], p[10]) && b.v.tb === a.v.tb) say({ what: 'burst', seat });
      if ((q[3] & H.dizzy) !== (p[3] & H.dizzy)) say({ what: q[3] & H.dizzy ? 'dizzy' : 'up', seat });
      else if (q[6] < p[6]) say({ what: 'bumped', seat });
    }
    if (b.v.tb > a.v.tb) say({ what: 'team' });
    if (b.v.b < a.v.b) say({ what: 'bite' });
    if (b.v.k > a.v.k) say({ what: 'gold' });
    if (a.v.r > 0 && !b.v.r) say({ what: 'wave' });
    if (!a.v.r && b.v.r > 0) say({ what: 'rest' });
    if (b.v.sv && !a.v.sv) say({ what: 'saved' });
    if (b.v.end && !a.v.end) say({ what: b.v.end === 1 ? 'won' : 'lost' });
  }

  private pair(): [Snap | null, Snap | null, number] {
    const [a, b] = this.snaps;
    if (!a) return [null, null, 0];
    if (!b || b.t <= a.t) return [a, null, 0];
    return [a, b, Math.max(0, Math.min(1, (this.now - a.t) / (b.t - a.t)))];
  }
  /** Side to side on the path, so a crowd isn't a line. */
  static aside = (i: number) => (((i * 37) % 17) / 16 - 0.5) * 1.1;

  /** Every nibbler as it is on the screen now (worked out once a picture). */
  foes(): FoeShown[] {
    return (this.kept ??= this.place());
  }
  private place(): FoeShown[] {
    const g = this.g;
    const [a, b, k] = this.pair();
    if (!g || !a) return [];
    return [...a.foes.values()].flatMap((f) => {
      const lane = g.lanes[f.lane];
      if (!lane) return [];
      const next = b?.foes.get(f.i);
      const d = next ? f.d + (next.d - f.d) * k : f.d;
      const p = along(lane, d);
      // Corners are rounded by looking a little ahead and behind.
      const q = along(lane, d + 0.7);
      const r = along(lane, d - 0.7);
      const [dx, dz] = [q.x - r.x || p.dx, q.z - r.z || p.dz];
      const l = Math.sqrt(dx * dx + dz * dz) || 1;
      const s = Runner.aside(f.i);
      return [{ i: f.i, k: f.k, x: (p.x + (q.x + r.x) / 2) / 2 - (dz / l) * s, z: (p.z + (q.z + r.z) / 2) / 2 + (dx / l) * s, w: Math.atan2(dx, dz), hp: next?.hp ?? f.hp, act: f.act }];
    });
  }
  /** Where a nibbler of the picture on the screen is (for shots), or was. */
  placeOf(f: FoeSent): [number, number] {
    const lane = this.g?.lanes[f.lane];
    if (!lane) return [0, 0];
    const p = along(lane, f.d);
    const s = Runner.aside(f.i);
    return [p.x - p.dz * s, p.z + p.dx * s];
  }
  foe(i: number): FoeSent | null {
    return this.snaps[0]?.foes.get(i) ?? null;
  }
  towers(): TowerSent[] {
    return [...(this.snaps[0]?.towers.values() ?? [])];
  }
  hero(seat: Seat): HeroShown | null {
    const [a, b, k] = this.pair();
    if (!a) return null;
    const p = a.v.h[seat];
    const f = (this.v as MalinaView).h[seat][3];
    if (seat === this.seat && !(f & H.bot) && !this.away) return { ...this.me, f };
    const q = b?.v.h[seat] ?? p;
    let turn = (q[2] - p[2]) / 100;
    while (turn > Math.PI) turn -= Math.PI * 2;
    while (turn < -Math.PI) turn += Math.PI * 2;
    return { x: (p[0] + (q[0] - p[0]) * k) / 100, z: (p[1] + (q[1] - p[1]) * k) / 100, w: p[2] / 100 + turn * k, f: p[3], moving: far(p[0], p[1], q[0], q[1]) > 4 };
  }
  shown(): MalinaView | null {
    return this.snaps[0]?.v ?? null;
  }
  /** Is a place free of paths, for scenery? */
  clear = (x: number, z: number) => !!this.g && offPath(this.g.lanes, x, z) > 1.7;
}
