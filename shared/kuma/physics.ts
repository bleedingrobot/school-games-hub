/**
 * How Kuma and Tora walk, jump, stomp and dash (docs/KUMA-PLAN.md), and where every block is at a moment. A pupil's device
 * runs it for its own animal, and the match room runs the same for the computer's. The sizes, speeds and jumps come from
 * ChoiKanghee's two-paws (MIT, see LICENSE.txt).
 */
import type { Block, Level, Who } from './types';

export const SIZE = [{ w: 62, h: 88, run: 185, jump: 425 }, { w: 40, h: 48, run: 240, jump: 540 }] as const;
export const P = {
  gravity: 1050, maxFall: 900, ground: 2600, air: 1700, iceOn: 420, iceOff: 160,
  jump2: 497, dash: 560, dashMs: 180, dashAgain: 900, stomp: 900,
  coyote: 120, buffer: 150, wade: 44, slow: 0.72, lift: 290,
} as const;
/** The longest step the solver takes, ms. */
export const STEP_MS = 1000 / 120;
export const CRATE = 56;
/** How long a plank holds (Kuma, Tora), and how long until it is back. */
export const HOLD_MS = [620, 1500] as const;
export const PLANK_BACK_MS = 3000;
export const DROP_WARN_MS = 900;

/** The parts of the state that decide where things are. */
export interface Moving {
  t: number;
  /** Each act: on (1) or off (0), since when, and how far on it was then. */
  acts: [number, number, number][];
  /** When each plank drops (-1: whole). */
  crumbles: number[];
  /** Each crate: the middle of its foot, and how fast it falls. */
  crates: [number, number, number][];
}

/** The other animal, as the one being moved sees it. */
export interface Mate { x: number; y: number; face: number; out: boolean }

/** One animal's body: plain JSON, as the computer's is kept in the match's state. */
export interface Body {
  x: number; y: number; vx: number; vy: number;
  face: 1 | -1;
  ground: boolean;
  block: number;
  coyote: number;
  buffer: number;
  /** Jumps left in the air (Tora). */
  jumps: number;
  dash: number;
  dashWait: number;
  airDash: boolean;
  stomp: boolean;
  /** Counts Kuma's stomps landing. */
  hits: number;
  ride: boolean;
  noRide: number;
  /** Fell, got wet or was hit. */
  gone: boolean;
}

/** `power` is Kuma's stomp or Tora's dash. `jump` and `power` are new presses. */
export interface Move { x: number; jump: boolean; power: boolean }
export type Happened = 'jump' | 'jump2' | 'land' | 'stomp' | 'dash' | 'ride' | 'launch' | 'splash' | 'push' | 'gone';

export const newBody = (x: number, y: number, hits = 0): Body => ({
  x, y, vx: 0, vy: 0, face: 1, ground: true, block: -1, coyote: 0, buffer: 0, jumps: 1, dash: 0, dashWait: 0, airDash: false, stomp: false, hits, ride: false, noRide: 0, gone: false,
});

export function actAt(l: Level, m: Moving, i: number, t = m.t): number {
  const a = m.acts[i];
  return Math.max(0, Math.min(1, a[2] + ((a[0] ? 1 : -1) * Math.max(0, t - a[1])) / l.acts[i].ms));
}

export interface Rect { x0: number; x1: number; y0: number; y1: number; there: boolean }
export const blank = (): Rect => ({ x0: 0, x1: 0, y0: 0, y1: 0, there: true });

/** Where a block is at time `t` (which may be a little ahead of now). */
export function rectAt(l: Level, m: Moving, b: Block, t: number, out: Rect): Rect {
  let dx = 0;
  let dy = 0;
  out.there = true;
  if (b.crate !== undefined) {
    const c = m.crates[b.crate];
    out.x0 = c[0] - CRATE / 2;
    out.x1 = c[0] + CRATE / 2;
    out.y0 = c[1];
    out.y1 = c[1] + CRATE;
    return out;
  }
  if (b.act !== undefined && b.move) {
    const p = actAt(l, m, b.act, t);
    dx += b.move[0] * p;
    dy += b.move[1] * p;
  }
  if (b.slide) {
    const u = (1 - Math.cos(2 * Math.PI * (t / b.slide.ms + b.slide.phase))) / 2;
    dx += b.slide.by[0] * u;
    dy += b.slide.by[1] * u;
  }
  if (b.solid !== undefined) out.there = actAt(l, m, b.solid, t) >= 0.5;
  if (b.gone !== undefined) out.there = actAt(l, m, b.gone, t) < 0.5;
  if (b.crumble !== undefined) {
    const at = m.crumbles[b.crumble];
    if (at >= 0) out.there = t < at || t > at + PLANK_BACK_MS;
  }
  out.x0 = b.x0 + dx;
  out.x1 = b.x1 + dx;
  out.y0 = b.y0 + dy;
  out.y1 = b.y1 + dy;
  return out;
}

const part = (t: number, ms: number, phase: number) => ((((t / ms + phase) % 1) + 1) % 1) * ms;

/** How high the water is. A tide stays out for nearly half its time. */
export function waterAt(w: Level['waters'][number], t: number): number {
  if (!w.tide) return w.y;
  const u = part(t, w.tide.ms, w.tide.phase) / w.tide.ms;
  const out = u < 0.46 ? 1 : u < 0.58 ? 1 - (u - 0.46) / 0.12 : u < 0.88 ? 0 : (u - 0.88) / 0.12;
  return w.y + (w.tide.low - w.y) * out;
}
/** Where a falling thing is (its lowest point), and whether it is on its way or only shaking. */
export function dropAt(d: Level['drops'][number], t: number): { y: number; falling: boolean; warn: number } {
  const u = part(t, d.ms, d.phase);
  if (u < DROP_WARN_MS) return { y: d.top, falling: false, warn: u / DROP_WARN_MS };
  const s = (u - DROP_WARN_MS) / 1000;
  const y = d.top - 700 * s * s;
  return y > d.y ? { y, falling: true, warn: 1 } : { y: d.y, falling: false, warn: -1 };
}
/** Where a rolling ball is, or null while it is gone. */
export function rollerAt(r: Level['rollers'][number], t: number): number | null {
  const u = part(t, r.ms, r.phase);
  const far = Math.abs(r.x1 - r.x0);
  const on = (u / 1000) * r.v;
  return on > far ? null : r.x0 + Math.sign(r.x1 - r.x0) * on;
}

const CELL = 240;
const HAIR = 0.001;

/** A level ready to walk on: its blocks sorted by where along the way they are, so only near ones are looked at. */
export class Ground {
  private cells = new Map<number, number[]>();
  private now: Rect[];
  private was: Rect[];
  private moves: boolean[];
  constructor(readonly l: Level) {
    this.now = l.blocks.map((b) => ({ x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1, there: true }));
    this.was = this.now.map((r) => ({ ...r }));
    this.moves = l.blocks.map((b) => !!b.move || !!b.slide || b.solid !== undefined || b.gone !== undefined || b.crumble !== undefined || b.crate !== undefined);
    l.blocks.forEach((b, i) => {
      const by = (b.move?.[0] ?? 0) + (b.slide?.by[0] ?? 0);
      const roam = b.crate === undefined ? 60 : 900;
      for (let c = Math.floor((b.x0 + Math.min(0, by) - roam) / CELL); c <= Math.floor((b.x1 + Math.max(0, by) + roam) / CELL); c++) {
        const list = this.cells.get(c);
        if (list) list.push(i);
        else this.cells.set(c, [i]);
      }
    });
  }

  near(x: number): number[] {
    return this.cells.get(Math.floor(x / CELL)) ?? [];
  }

  private set(m: Moving, near: number[], t: number, ms: number) {
    for (const i of near) {
      if (!this.moves[i]) continue;
      const b = this.l.blocks[i];
      if (b.crate === undefined) rectAt(this.l, m, b, t - ms, this.was[i]);
      rectAt(this.l, m, b, t, this.now[i]);
      if (b.crate !== undefined) Object.assign(this.was[i], this.now[i]);
    }
  }

  /** A block's place now, for anything that isn't walking. */
  rect(m: Moving, i: number, t = m.t): Rect {
    return rectAt(this.l, m, this.l.blocks[i], t, blank());
  }

  /** Is Tora out of the wind behind Kuma (or on Kuma's head)? */
  static sheltered(b: Body, mate: Mate, vx: number): boolean {
    const by = (mate.x - b.x) * -Math.sign(vx);
    return !mate.out && by > 0 && by < 130 && Math.abs(mate.y - b.y) < 60;
  }

  /** One small step (at most STEP_MS) of an animal. `t` is the time at its end. Kuma also moves the crates in `m`. */
  step(m: Moving, b: Body, who: Who, mv: Move, ms: number, t: number, kill: number, mate: Mate, said: (h: Happened) => void) {
    if (b.gone) return;
    const l = this.l;
    const h = ms / 1000;
    const a = SIZE[who];
    const near = this.near(b.x);
    this.set(m, near, t, ms);
    if (who === 0) this.crates(m, near, h, kill);
    b.coyote -= ms;
    b.buffer -= ms;
    b.noRide -= ms;
    b.dashWait -= ms;
    if (mv.jump) b.buffer = P.buffer;
    const want = Math.max(-1, Math.min(1, mv.x));

    if (b.ride) {
      if (mate.out) this.off(b);
      else {
        b.x = mate.x;
        b.y = mate.y + SIZE[0].h;
        b.vx = b.vy = 0;
        b.face = mate.face < 0 ? -1 : 1;
        b.ground = false;
        b.block = -1;
        if (mv.jump) {
          this.off(b);
          b.vy = a.jump;
          b.buffer = 0;
          b.vx = want * a.run;
          said('jump');
        } else if (mv.power && b.dashWait <= 0) {
          this.off(b);
          if (want) b.face = want > 0 ? 1 : -1;
          this.dash(b, said);
        }
        return;
      }
    }

    // Standing on something that moves: go where it went.
    const under = b.ground && b.block >= 0 ? l.blocks[b.block] : null;
    if (under && this.moves[b.block] && under.crate === undefined) {
      const now = this.now[b.block];
      const was = this.was[b.block];
      if (now.there) {
        b.x += now.x0 - was.x0;
        b.y += now.y1 - was.y1;
      }
    }
    let run: number = a.run;
    let wet = false;
    for (const w of l.waters) if (b.x > w.x0 && b.x < w.x1 && b.y < waterAt(w, t) - 6 && b.y > w.bed - 30) wet = true;
    if (wet) run *= P.slow;

    if (b.dash > 0) {
      b.dash -= ms;
      b.vx = b.face * P.dash;
      b.vy = 0;
      if (b.dash <= 0) b.vx = b.face * run;
    } else if (b.stomp) {
      b.vx = 0;
      b.vy = -P.stomp;
    } else {
      const rate = !b.ground ? P.air : under?.ice ? (want ? P.iceOn : P.iceOff) : P.ground;
      const to = want * run;
      b.vx += Math.max(-rate * h, Math.min(rate * h, to - b.vx));
      if (want) b.face = want > 0 ? 1 : -1;
      b.vy = Math.max(-P.maxFall, b.vy - P.gravity * h);
      if (b.buffer > 0 && (b.ground || b.coyote > 0)) {
        b.vy = a.jump;
        b.ground = false;
        b.block = -1;
        b.coyote = b.buffer = 0;
        said('jump');
      } else if (mv.jump && who === 1 && !b.ground && b.jumps > 0) {
        b.vy = P.jump2;
        b.jumps--;
        b.buffer = 0;
        said('jump2');
      }
      if (mv.power) {
        if (who === 0 && !b.ground) {
          b.stomp = true;
          b.vx = 0;
          b.vy = -P.stomp;
        } else if (who === 1 && b.dashWait <= 0 && (b.ground || !b.airDash)) this.dash(b, said);
      }
    }
    let push = 0;
    if (who === 1) {
      for (const w of l.winds) {
        if (b.x < w.x0 || b.x > w.x1 || b.y > w.y1 || b.y + a.h < w.y0) continue;
        if (w.act !== undefined && actAt(l, m, w.act, t) < 0.5) continue;
        if (w.lift && !b.stomp) {
          b.vy = Math.min(P.lift, b.vy + (P.gravity + 1500) * h);
          b.jumps = 1;
          if (b.vy > 0) b.ground = false;
        }
        if (w.vx && b.dash <= 0 && !Ground.sheltered(b, mate, w.vx)) push += w.vx;
      }
    }
    this.slide(m, b, who, (b.vx + push) * h, h, near, said);

    if (who === 1 && !b.gone && b.noRide <= 0 && !mate.out && b.vy <= 0 && b.dash <= 0) {
      const top = mate.y + SIZE[0].h;
      const fell = -b.vy * h;
      if (b.y <= top + 2 && b.y >= top - 16 - fell && Math.abs(b.x - mate.x) < 42 && !b.ground) {
        b.ride = true;
        b.x = mate.x;
        b.y = top;
        b.vx = b.vy = 0;
        b.jumps = 1;
        b.airDash = false;
        said('ride');
      }
    }
    if (!b.ride && this.hurts(m, b, who, t, kill)) {
      b.gone = true;
      said('gone');
    }
  }

  private off(b: Body) {
    b.ride = false;
    b.noRide = 260;
    b.jumps = 1;
    b.airDash = false;
    b.ground = false;
  }

  private dash(b: Body, said: (h: Happened) => void) {
    b.dash = P.dashMs;
    b.dashWait = P.dashAgain;
    if (!b.ground) b.airDash = true;
    said('dash');
  }

  /** Does anything here get this animal? */
  private hurts(m: Moving, b: Body, who: Who, t: number, kill: number): boolean {
    const l = this.l;
    const a = SIZE[who];
    if (b.y < kill) return true;
    for (const w of l.waters) {
      if (b.x < w.x0 || b.x > w.x1 || b.y < w.bed - 30) continue;
      const deep = waterAt(w, t) - b.y;
      if (deep > (who === 1 ? 10 : P.wade)) return true;
    }
    for (const s of l.thorns) {
      if (b.x + a.w / 2 < s.x0 + 14 || b.x - a.w / 2 > s.x1 - 14 || b.y > s.y + 10 || b.y < s.y - 30) continue;
      if (s.off === undefined || actAt(l, m, s.off, t) < 0.5) return true;
    }
    for (const d of l.drops) {
      if (Math.abs(b.x - d.x) > d.w / 2 + a.w / 2 - 8) continue;
      const at = dropAt(d, t);
      if (at.falling && at.y < b.y + a.h - 6 && at.y + d.w > b.y + 4) return true;
    }
    for (const r of l.rollers) {
      const x = rollerAt(r, t);
      if (x === null) continue;
      const nx = Math.max(b.x - a.w / 2, Math.min(x, b.x + a.w / 2));
      const ny = Math.max(b.y, Math.min(r.y + r.r, b.y + a.h));
      if (Math.hypot(nx - x, ny - r.y - r.r) < r.r - 5) return true;
    }
    return false;
  }

  /** Is this block one a body is stopped by from the side and below? */
  private full(i: number) {
    return this.now[i].there && !this.l.blocks[i].thin;
  }

  private slide(m: Moving, b: Body, who: Who, dx: number, h: number, near: number[], said: (h: Happened) => void) {
    const a = SIZE[who];
    const half = a.w / 2;
    const l = this.l;
    // Sideways.
    b.x += dx;
    for (const i of near) {
      if (!this.full(i)) continue;
      const r = this.now[i];
      if (b.x + half <= r.x0 + HAIR || b.x - half >= r.x1 - HAIR || b.y >= r.y1 - 4 || b.y + a.h <= r.y0 + 4) continue;
      const crate = l.blocks[i].crate;
      if (crate !== undefined && who === 0 && b.ground && dx) {
        const c = m.crates[crate];
        const to = dx > 0 ? b.x + half + CRATE / 2 : b.x - half - CRATE / 2;
        if (Math.abs(to - c[0]) < 14 && !this.blocked(m, crate, to, c[1], near)) {
          c[0] = to;
          rectAt(l, m, l.blocks[i], m.t, r);
          said('push');
          continue;
        }
      }
      b.x = b.x < (r.x0 + r.x1) / 2 ? r.x0 - half : r.x1 + half;
      b.vx = 0;
      if (b.dash > 0) b.dash = 0;
    }
    // Up and down.
    const from = b.y;
    b.y += b.vy * h;
    const was = b.ground;
    const fell = b.vy;
    b.ground = false;
    b.block = -1;
    if (b.vy <= 0) {
      let best = -1;
      for (const i of near) {
        const r = this.now[i];
        if (!r.there || b.x + half - 3 <= r.x0 || b.x - half + 3 >= r.x1) continue;
        // A platform coming up is met where it was at the start of the step.
        const top = r.y1;
        if (b.y > top + (was ? 3 : 0) || from < Math.min(top, this.was[i].y1) - 4.5) continue;
        if (best < 0 || top > this.now[best].y1) best = i;
      }
      if (best >= 0) {
        b.y = this.now[best].y1;
        b.vy = 0;
        b.ground = true;
        b.block = best;
        b.coyote = P.coyote;
        b.jumps = 1;
        b.airDash = false;
        if (b.stomp) {
          b.stomp = false;
          b.hits++;
          said('stomp');
        } else if (!was && fell < -260) said('land');
      }
    } else {
      for (const i of near) {
        if (!this.full(i)) continue;
        const r = this.now[i];
        if (b.x + half - 3 <= r.x0 || b.x - half + 3 >= r.x1) continue;
        if (from + a.h <= r.y0 + 4 && b.y + a.h > r.y0) {
          b.y = r.y0 - a.h;
          b.vy = 0;
        }
      }
    }
  }

  private blocked(m: Moving, crate: number, x: number, y: number, near: number[]): boolean {
    for (const i of near) {
      const k = this.l.blocks[i];
      if (k.crate === crate || !this.full(i)) continue;
      const r = this.now[i];
      if (x + CRATE / 2 > r.x0 + HAIR && x - CRATE / 2 < r.x1 - HAIR && y < r.y1 - 2 && y + CRATE > r.y0) return true;
    }
    void m;
    return false;
  }

  private crates(m: Moving, near: number[], h: number, kill: number) {
    for (const i of near) {
      const k = this.l.blocks[i].crate;
      if (k === undefined) continue;
      const c = m.crates[k];
      c[2] = Math.max(-P.maxFall, c[2] - P.gravity * h);
      const y = c[1] + c[2] * h;
      let top = -Infinity;
      for (const j of near) {
        if (j === i || !this.now[j].there) continue;
        const r = this.now[j];
        if (c[0] + CRATE / 2 > r.x0 && c[0] - CRATE / 2 < r.x1 && r.y1 <= c[1] + 2 && r.y1 > top) top = r.y1;
      }
      if (y <= top) {
        c[1] = top;
        c[2] = 0;
      } else c[1] = y;
      if (c[1] < kill) {
        // Lost down a hole: a new one where it started.
        [c[0], c[1]] = this.l.crates[k];
        c[2] = 0;
      }
      rectAt(this.l, m, this.l.blocks[i], m.t, this.now[i]);
    }
  }

  /** The top of whatever is under a spot at about this height, or null. */
  floorAt(m: Moving, x: number, y: number, t = m.t): number | null {
    let top: number | null = null;
    const r = blank();
    for (const i of this.near(x)) {
      if (!rectAt(this.l, m, this.l.blocks[i], t, r).there || x < r.x0 || x > r.x1 || r.y1 > y + 6 || r.y1 < y - 90) continue;
      if (top === null || r.y1 > top) top = r.y1;
    }
    return top;
  }
}

/** Thrown by a see-saw. */
export function launch(b: Body, v: readonly [number, number]) {
  [b.vx, b.vy] = v;
  b.ground = b.ride = b.stomp = b.airDash = false;
  b.block = -1;
  b.coyote = b.buffer = b.dash = 0;
  b.noRide = 260;
  b.jumps = 1;
}
