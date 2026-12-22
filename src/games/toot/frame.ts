/**
 * What the 3D river draws from. Pictures of the raft come from the match 20 times a second (shared/toot/duo.ts `viewOf`); they
 * are kept for a moment and drawn a little late, blended, so play looks smooth on slow wifi. The pupil's own hippo walks and
 * toots at once on their own screen. The scene reads `frame` each time it draws, never React.
 */
import type { Seat } from '../../../shared/duo/types';
import type { TootView } from '../../../shared/toot/duo';
import { angleDiff, lerp, lerpAngle, wrapAngle } from '../../../shared/toot/math';
import type { KillCause } from '../../../shared/toot/obstacles';
import { CAUSES, EV, type Ev, rimOf, walk } from '../../../shared/toot/raft';

export type Phase = 'pond' | 'racing' | 'finished';
export type WalkDir = -1 | 0 | 1;
export const RAFT_STATE = { float: 0, popped: 1, falling: 2 } as const;
export type RaftStateCode = 0 | 1 | 2;
export const BUFF_CODE = { none: 0, beans: 1, chili: 2, prune: 3 } as const;

export interface RaftSnap {
  x: number; y: number; z: number; a: number;
  vx: number; vz: number; av: number;
  st: RaftStateCode;
  stT: number;
  i: number;
  s: number;
  pops: number;
  cp: number;
  safe: boolean;
}
export interface PlayerSnap {
  seat: Seat;
  rim: number;
  walk: WalkDir;
  toot: 0 | 1;
  stam: number;
  exh: 0 | 1;
  buff: number;
  buffT: number;
  sync: 0 | 1;
  burstAgo: number;
  /** Which way its pupil wants the raft to go, from the river's heading, or null. */
  go: number | null;
  /** 0 a pupil, 1 the computer, 2 minded while its pupil answers, 3 asleep. */
  who: number;
  hat: number;
}
export interface Snapshot {
  /** Seconds of play. */
  t: number;
  phase: Phase;
  /** One raft; a list so the scene's parts read alike. */
  rafts: [RaftSnap];
  players: [PlayerSnap, PlayerSnap];
  /** Snacks away and ducks got, a bit each. */
  away: number;
  ducks: number;
  shields: number;
}

export const SEAT_COLORS = ['#4aa8ff', '#ff9a3c'] as const;
export const SEAT_NAMES = ['Blue', 'Orange'] as const;

export const frame = {
  view: null as Snapshot | null,
  me: 0 as Seat,
  camForwardX: 1,
  camForwardZ: 0,
  shake: 0,
  calm: false,
  /** What my own keys say right now. */
  go: null as number | null,
  toot: false,
  /** Names over the hippos. */
  tagEls: [null, null] as (HTMLElement | null)[],
  names: ['', ''] as [string, string],
  cameraCuts: 0,
  deathCause: undefined as KillCause | undefined,
  /** When a bubble last took a hit (seconds of play), for its wobble. */
  hitAt: -9,
  /** Times my hippo has run out of puff this go. */
  tired: 0,
};

export function snapshotOf(v: TootView): Snapshot {
  const [x, y, z, a, vx, vz, av, st, stT, i, s, pops, cp, safe] = v.r;
  const player = (seat: Seat): PlayerSnap => {
    const h = v.h[seat];
    return {
      seat, rim: h[0] / 1000, walk: h[1] as WalkDir, toot: h[2] as 0 | 1, stam: h[3] / 100, exh: h[4] as 0 | 1, buff: h[5], buffT: h[6] / 10, sync: h[7] as 0 | 1, burstAgo: h[8] / 10,
      go: h[9] === 999 ? null : h[9] / 100, who: h[10], hat: h[11],
    };
  };
  return {
    t: v.t / 1000, phase: v.end ? 'finished' : v.u < 0 ? 'pond' : 'racing',
    rafts: [{ x: x / 100, y: y / 100, z: z / 100, a: a / 1000, vx: vx / 100, vz: vz / 100, av: av / 100, st: st as RaftStateCode, stT: stT / 100, i, s: s / 100, pops, cp, safe: safe === 1 }],
    players: [player(0), player(1)], away: v.n, ducks: v.k, shields: v.b,
  };
}

const FAR = 6;
const jumped = (a: RaftSnap, b: RaftSnap) => a.st !== b.st || Math.hypot(b.x - a.x, b.z - a.z) > FAR;

/** The picture `k` of the way from `a` to `b`. */
export function between(a: Snapshot, b: Snapshot, k: number): Snapshot {
  const ra = a.rafts[0];
  const rb = b.rafts[0];
  const m = jumped(ra, rb) ? 1 : k;
  const t = lerp(a.t, b.t, k);
  const player = (seat: Seat): PlayerSnap => {
    const pa = a.players[seat];
    const pb = b.players[seat];
    const ago = pb.burstAgo - (b.t - t);
    return { ...pb, rim: lerpAngle(pa.rim, pb.rim, m), stam: lerp(pa.stam, pb.stam, k), burstAgo: ago < 0 ? pa.burstAgo + (t - a.t) : ago };
  };
  return {
    ...b, t,
    rafts: [{
      ...rb, x: lerp(ra.x, rb.x, m), y: lerp(ra.y, rb.y, m), z: lerp(ra.z, rb.z, m), a: lerpAngle(ra.a, rb.a, m), vx: lerp(ra.vx, rb.vx, m), vz: lerp(ra.vz, rb.vz, m),
      stT: ra.st === rb.st ? lerp(ra.stT, rb.stT, k) : rb.stT, s: lerp(ra.s, rb.s, m),
    }],
    players: [player(0), player(1)],
  };
}
/** Carries a picture on by itself for a moment while the next is late. */
function onward(b: Snapshot, dt: number): Snapshot {
  const r = b.rafts[0];
  const floating = r.st === RAFT_STATE.float;
  return {
    ...b, t: b.t + dt,
    rafts: [{ ...r, stT: r.stT + dt, ...(floating ? { x: r.x + r.vx * dt, z: r.z + r.vz * dt, a: wrapAngle(r.a + r.av * dt) } : {}) }],
    players: b.players.map((p) => ({ ...p, burstAgo: p.burstAgo + dt })) as [PlayerSnap, PlayerSnap],
  };
}

const TICK = 0.05;
/** How long a late picture is made up for. */
const ONWARD = 0.25;
const WINDOW = 5;

/** Keeps the last pictures and says which moment to draw: a little behind the newest, more when the wifi is bumpy. */
export class River {
  private kept: Snapshot[] = [];
  private lags: { at: number; lag: number }[] = [];
  private low: number | null = null;
  private delay = 0.1;
  private seen = 0;
  private waiting: Ev[] = [];
  private mine: number | null = null;
  still = true;

  /** A new picture. `now` in seconds. */
  add(v: TootView, now: number) {
    const s = snapshotOf(v);
    const last = this.kept.at(-1);
    this.still = !!v.q || !!v.go;
    if (last && s.t < last.t - 0.001) this.restart();
    if (last && Math.abs(s.t - last.t) < 0.001 && this.kept.length) this.kept[this.kept.length - 1] = s;
    else {
      const lag = now - s.t;
      if (this.low !== null && Math.abs(lag - this.low) > 0.8) this.lags = [];
      this.lags = [...this.lags.filter((l) => now - l.at < WINDOW), { at: now, lag }];
      const sorted = this.lags.map((l) => l.lag).sort((a, b) => a - b);
      this.low = sorted[0];
      const bumpy = sorted[Math.floor(sorted.length * 0.95)] - this.low;
      const want = Math.min(0.35, TICK + 0.02 + bumpy);
      this.delay = want > this.delay ? want : Math.max(want, this.delay - 0.02 * TICK);
      this.kept.push(s);
      if (this.kept.length > 40) this.kept.shift();
    }
    for (const e of v.e ?? []) {
      if (e[0] <= this.seen) continue;
      this.seen = e[0];
      this.waiting.push(e);
    }
  }

  /** A new round: forget the old one. */
  restart() {
    this.kept = [];
    this.lags = [];
    this.waiting = [];
    this.low = null;
    this.seen = 0;
    this.mine = null;
    frame.cameraCuts++;
    frame.tired = 0;
    frame.hitAt = -9;
    frame.deathCause = undefined;
  }

  /** What to draw at `now`, and what has just happened in it. */
  look(now: number, dt: number): { view: Snapshot | null; news: Ev[] } {
    const newest = this.kept.at(-1);
    if (!newest) return { view: null, news: [] };
    let t = now - (this.low ?? 0) - this.delay;
    if (this.still || t > newest.t + ONWARD) t = this.still ? newest.t : newest.t + ONWARD;
    let view: Snapshot;
    if (t >= newest.t) view = onward(newest, t - newest.t);
    else {
      let i = this.kept.length - 1;
      while (i > 0 && this.kept[i - 1].t > t) i--;
      const b = this.kept[i];
      const a = this.kept[Math.max(0, i - 1)];
      view = between(a, b, b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 1);
    }
    const news = this.waiting.filter((e) => e[1] / 1000 <= view.t + 0.001);
    this.waiting = this.waiting.filter((e) => !news.includes(e));
    for (const e of news) if (e[2] === EV.pop) frame.deathCause = CAUSES[e[3]];
    this.own(view, dt);
    return { view, news };
  }

  /** My own hippo walks round the rim at once, and drifts to where the match has it. */
  private own(view: Snapshot, dt: number) {
    const me = view.players[frame.me];
    const there = Math.abs(angleDiff(Math.PI, me.rim));
    if (me.who || view.phase === 'finished' || this.mine === null) {
      this.mine = there;
      return;
    }
    const w = walk(this.mine, frame.me, frame.go, dt);
    this.mine = w.p + (there - w.p) * (1 - Math.exp(-(frame.go === null ? 6 : 1.5) * dt));
    me.rim = rimOf(frame.me, this.mine);
    if (w.walk) me.walk = w.walk;
  }
}
