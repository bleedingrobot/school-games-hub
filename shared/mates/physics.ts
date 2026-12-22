/**
 * How a mate runs, jumps and flies (docs/MATES-PLAN.md), and where every box is at a moment. The pupil's device runs it for
 * its own mate, and the match room runs the same for a helper. The movement and the box-against-cylinder solver come from
 * YangLiu68's two-player platformer (MIT, see LICENSE.txt).
 */
import type { Seat } from '../duo/types';
import type { Box, Level, V3 } from './types';

export const P = {
  gravity: 34, fall: 1.15, cut: 2.2, maxFall: 40,
  jump: 12.4, jump2: 11.4, run: 8,
  ground: 70, stop: 60, air: 32, drag: 2.5,
  r: 0.42, h: 1.5, step: 0.38, coyote: 0.13, buffer: 0.15,
  ringRange: 12, pull: 20, bondRange: 26, bond: 20,
} as const;
/** The longest step the solver takes, ms. */
export const STEP_MS = 1000 / 120;
/** A crumbling tile: how long it holds, and how long until it is back. */
export const CRUMBLE_MS = 750;
export const CRUMBLE_BACK_MS = 3200;
export const BEAT_ON = 0.6;

/** The parts of the state that decide where things are. */
export interface Moving {
  t: number;
  /** Each act: on (1) or off (0), since when, and how far on it was then. */
  acts: [number, number, number][];
  /** When each crumbling tile was stepped on (-1: whole). */
  crumbles: number[];
  /** How high each lava is. */
  floods: number[];
}

export interface Mate { x: number; y: number; z: number; magnet: boolean; since: number }

/** One mate's body: plain JSON, as a helper's is kept in the match's state. */
export interface Body {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  yaw: number;
  ground: boolean;
  box: number;
  coyote: number;
  buffer: number;
  jumps: number;
  rising: boolean;
  /** Thrown or launched: keeps its speed. */
  thrown: boolean;
  stun: number;
  /** 0 free, 1 flying to a ring, 2 hanging, 3 flying to the mate. */
  mag: 0 | 1 | 2 | 3;
  ring: number;
  held: boolean;
  since: number;
  used: boolean;
  magMs: number;
  lastRing: number;
  lastRingMs: number;
  /** Fell, or touched lava. */
  gone: boolean;
}

export interface Move { x: number; z: number; jump: boolean; hold: boolean; magnet: boolean }

/** What happened in a step, for sounds and puffs. */
export type Happened = 'jump' | 'jump2' | 'land' | 'bounce' | 'hit' | 'launch' | 'ring' | 'letgo' | 'bond' | 'bonded' | 'gone';

export const newBody = (at: V3): Body => ({
  x: at[0], y: at[1] + 0.02, z: at[2], vx: 0, vy: 0, vz: 0, yaw: 0, ground: false, box: -1, coyote: 0, buffer: 0, jumps: 1, rising: false,
  thrown: false, stun: 0, mag: 0, ring: -1, held: false, since: 0, used: false, magMs: 0, lastRing: -1, lastRingMs: 0, gone: false,
});

export const wrap = (a: number) => {
  let b = a;
  while (b > Math.PI) b -= Math.PI * 2;
  while (b < -Math.PI) b += Math.PI * 2;
  return b;
};

export function actAt(l: Level, m: Moving, i: number, t = m.t): number {
  const a = m.acts[i];
  return Math.max(0, Math.min(1, a[2] + ((a[0] ? 1 : -1) * Math.max(0, t - a[1])) / l.acts[i].ms));
}

export interface Pose { x: number; y: number; z: number; yaw: number; there: boolean }

/** Where a box is at time `t` (which may be a little ahead of now). */
export function pose(l: Level, m: Moving, b: Box, t: number, out: Pose): Pose {
  out.x = b.x;
  out.y = b.y;
  out.z = b.z;
  out.yaw = 0;
  out.there = true;
  if (!b.moves) return out;
  if (b.act !== undefined && b.move) {
    const p = actAt(l, m, b.act, t);
    const e = p * p * (3 - 2 * p);
    out.x += b.move[0] * e;
    out.y += b.move[1] * e;
    out.z += b.move[2] * e;
  }
  if (b.solid !== undefined) out.there = actAt(l, m, b.solid, t) >= 0.5;
  if (b.slide) {
    const u = (1 - Math.cos(2 * Math.PI * (t / b.slide.ms + b.slide.phase))) / 2;
    out.x += b.slide.by[0] * u;
    out.y += b.slide.by[1] * u;
    out.z += b.slide.by[2] * u;
  }
  if (b.spin) out.yaw = wrap(((b.spin * t) / 1000) % (Math.PI * 2));
  if (b.swing) {
    const s = b.swing;
    const p = s.stop === undefined ? 0 : actAt(l, m, s.stop, t);
    const a = s.amp * Math.sin(2 * Math.PI * (t / s.ms + s.phase)) * (1 - p) + 1.9 * p;
    out.x += Math.sin(a) * s.len;
    out.y -= Math.cos(a) * s.len;
  }
  if (b.beat) out.there = (((t / b.beat.ms + b.beat.phase) % 1) + 1) % 1 < BEAT_ON;
  if (b.crumble !== undefined) {
    const at = m.crumbles[b.crumble];
    if (at >= 0) out.there = t - at < CRUMBLE_MS || t - at > CRUMBLE_BACK_MS;
  }
  return out;
}

const CELL = 6;

/** A level ready to walk on: its boxes sorted by where along the way they are, so only near ones are looked at. */
export class Ground {
  private cells = new Map<number, number[]>();
  private now: Pose[];
  private was: Pose[];
  constructor(readonly l: Level) {
    const blank = (): Pose => ({ x: 0, y: 0, z: 0, yaw: 0, there: true });
    this.now = l.boxes.map((b) => pose(l, { t: 0, acts: [], crumbles: [], floods: [] }, b.moves ? { ...b, moves: false } : b, 0, blank()));
    this.was = this.now.map((p) => ({ ...p }));
    l.boxes.forEach((b, i) => {
      const half = b.spin ? Math.hypot(b.sx, b.sz) / 2 : b.sz / 2;
      const by = (b.move?.[2] ?? 0) + (b.slide?.by[2] ?? 0);
      const lo = Math.floor((b.z - half + Math.min(0, by) - 1) / CELL);
      const hi = Math.floor((b.z + half + Math.max(0, by) + 1) / CELL);
      for (let c = lo; c <= hi; c++) {
        const list = this.cells.get(c);
        if (list) list.push(i);
        else this.cells.set(c, [i]);
      }
    });
  }

  near(z: number): number[] {
    return this.cells.get(Math.floor(z / CELL)) ?? [];
  }

  /** Moves the near boxes to time `t`, remembering where they were at `t - ms`. */
  private set(m: Moving, near: number[], t: number, ms: number) {
    for (const i of near) {
      const b = this.l.boxes[i];
      if (!b.moves) continue;
      pose(this.l, m, b, t - ms, this.was[i]);
      pose(this.l, m, b, t, this.now[i]);
    }
  }

  /** One small step (at most STEP_MS) of a body. `t` is the time at its end. */
  step(m: Moving, b: Body, seat: Seat, mv: Move, ms: number, t: number, kill: number, gravity: number, mate: Mate, said: (h: Happened) => void) {
    if (b.gone) return;
    const l = this.l;
    const h = ms / 1000;
    const near = this.near(b.z);
    this.set(m, near, t, ms);
    // Riding: go where the box under you went.
    const under = b.ground && b.box >= 0 ? l.boxes[b.box] : null;
    if (under) {
      const now = this.now[b.box];
      const was = this.was[b.box];
      if (under.moves) {
        b.x += now.x - was.x;
        b.y += now.y - was.y;
        b.z += now.z - was.z;
        const turn = wrap(now.yaw - was.yaw);
        if (turn) {
          const rx = b.x - now.x;
          const rz = b.z - now.z;
          b.x = now.x + rx * Math.cos(turn) + rz * Math.sin(turn);
          b.z = now.z - rx * Math.sin(turn) + rz * Math.cos(turn);
          b.yaw += turn;
        }
      }
      if (under.belt) b.z += under.belt.v * h * (under.belt.flip !== undefined ? 1 - 2 * actAt(l, m, under.belt.flip, t) : 1);
    }
    b.coyote -= ms;
    b.buffer -= ms;
    b.stun -= ms;
    b.lastRingMs -= ms;
    if (mv.jump) b.buffer = P.buffer * 1000;
    let wx = mv.x;
    let wz = mv.z;
    let wl = Math.hypot(wx, wz);
    if (wl > 1) {
      wx /= wl;
      wz /= wl;
      wl = 1;
    }
    if (b.stun > 0) wx = wz = wl = 0;

    this.magnet(b, seat, mv, t, mate, said);
    if (b.mag) {
      this.fly(m, b, seat, wx, wz, wl, h, ms, t, mate, near, said);
    } else {
      const hs = Math.hypot(b.vx, b.vz);
      const toward = (tx: number, tz: number, most: number) => {
        const dx = tx - b.vx;
        const dz = tz - b.vz;
        const d = Math.hypot(dx, dz);
        const k = d <= most || d < 1e-6 ? 1 : most / d;
        b.vx += dx * k;
        b.vz += dz * k;
      };
      if (b.ground && under?.ice) toward(wx * P.run * 1.1, wz * P.run * 1.1, (wl > 0.05 ? P.ground * 0.2 : P.stop * 0.05) * h);
      else if (b.ground) toward(wx * P.run, wz * P.run, (wl > 0.05 ? P.ground : P.stop) * h);
      else if (b.thrown && hs > P.run + 0.1) {
        b.vx += wx * P.air * 0.6 * h;
        b.vz += wz * P.air * 0.6 * h;
        const ns = Math.hypot(b.vx, b.vz);
        const cap = Math.max(P.run, hs - P.drag * h);
        if (ns > cap) {
          b.vx *= cap / ns;
          b.vz *= cap / ns;
        }
      } else {
        b.thrown = false;
        if (wl > 0.05) toward(wx * P.run, wz * P.run, P.air * h);
        else toward(0, 0, P.drag * h * 3);
      }
      let wind = 0;
      for (const f of l.fans) {
        if (Math.abs(b.z - f.z) < f.r && Math.hypot(b.x - f.x, b.z - f.z) < f.r && b.y > f.y - 0.3 && b.y < f.top) wind = 56 * (f.act === undefined ? 1 : actAt(l, m, f.act, t));
      }
      if (wind > 5) {
        b.rising = false;
        b.jumps = 1;
      }
      let g = P.gravity * gravity;
      if (b.vy > 0 && b.rising && !mv.hold) g *= P.cut;
      else if (b.vy < 0) g *= P.fall;
      b.vy = Math.max(b.vy - g * h, -P.maxFall * Math.sqrt(gravity));
      if (wind > 5) b.vy = Math.min(10, b.vy + wind * h);
      if (b.buffer > 0 && (b.ground || b.coyote > 0)) {
        b.vy = P.jump;
        if (b.ground && b.box >= 0 && l.boxes[b.box].moves) {
          b.vx += (this.now[b.box].x - this.was[b.box].x) / h;
          b.vz += (this.now[b.box].z - this.was[b.box].z) / h;
        }
        b.ground = false;
        b.box = -1;
        b.coyote = b.buffer = 0;
        b.rising = true;
        said('jump');
      } else if (mv.jump && !b.ground && b.jumps > 0 && b.stun <= 0) {
        b.vy = P.jump2;
        b.jumps--;
        b.buffer = 0;
        b.rising = true;
        if (wl > 0.1 && !b.thrown) {
          const sp = Math.max(Math.min(Math.hypot(b.vx, b.vz), P.run), P.run * wl * 0.85);
          b.vx = (wx / wl) * sp;
          b.vz = (wz / wl) * sp;
        }
        said('jump2');
      }
      this.slide(b, h, t, ms, near, said);
      const fx = wl > 0.1 ? wx : b.vx;
      const fz = wl > 0.1 ? wz : b.vz;
      if (Math.hypot(fx, fz) > 0.4) b.yaw = wrap(b.yaw + wrap(Math.atan2(fx, fz) - b.yaw) * (1 - Math.exp(-14 * h)));
    }
    let gone = b.y < kill;
    l.floods.forEach((f, i) => {
      if (b.z > f.z0 && b.z < f.z1 && Math.abs(b.x - f.x) < f.w / 2 && b.y < m.floods[i] - 0.15) gone = true;
    });
    if (gone) {
      b.gone = true;
      said('gone');
    }
  }

  private slide(b: Body, h: number, t: number, ms: number, near: number[], said: (h: Happened) => void) {
    const wasGround = b.ground;
    const vy = b.vy;
    b.x += b.vx * h;
    b.y += b.vy * h;
    b.z += b.vz * h;
    b.ground = false;
    b.box = -1;
    let push = -1;
    let px = 0;
    let pz = 0;
    for (let round = 0; round < 4; round++) {
      let any = false;
      for (const i of near) {
        const box = this.l.boxes[i];
        const c = this.now[i];
        if (!c.there) continue;
        const top = c.y + box.sy / 2;
        const bottom = c.y - box.sy / 2;
        if (b.y >= top || b.y + P.h <= bottom) continue;
        const dx = b.x - c.x;
        const dz = b.z - c.z;
        const cos = Math.cos(c.yaw);
        const sin = Math.sin(c.yaw);
        const lx = dx * cos - dz * sin;
        const lz = dx * sin + dz * cos;
        const hx = box.sx / 2;
        const hz = box.sz / 2;
        const ex = lx - Math.max(-hx, Math.min(hx, lx));
        const ez = lz - Math.max(-hz, Math.min(hz, lz));
        const d2 = ex * ex + ez * ez;
        if (d2 >= P.r * P.r) continue;
        let side: number;
        let nx = 0;
        let nz = 0;
        if (d2 > 1e-10) {
          const d = Math.sqrt(d2);
          side = P.r - d;
          nx = ex / d;
          nz = ez / d;
        } else if (hx - Math.abs(lx) < hz - Math.abs(lz)) {
          side = hx - Math.abs(lx) + P.r;
          nx = lx >= 0 ? 1 : -1;
        } else {
          side = hz - Math.abs(lz) + P.r;
          nz = lz >= 0 ? 1 : -1;
        }
        const up = top - b.y;
        const down = b.y + P.h - bottom;
        const boxVy = box.moves ? (c.y - this.was[i].y) / h : 0;
        const rel = b.vy - boxVy;
        if ((up <= side || (up <= P.step && rel <= 2.5)) && up <= down) {
          b.y += up;
          if (b.vy < 0) b.vy = 0;
          b.ground = true;
          b.box = i;
        } else if (down < side && rel > -1) {
          b.y -= down;
          if (b.vy > 0) b.vy = 0;
        } else {
          const ox = nx * cos + nz * sin;
          const oz = -nx * sin + nz * cos;
          b.x += ox * side;
          b.z += oz * side;
          const vn = b.vx * ox + b.vz * oz;
          if (vn < 0) {
            b.vx -= ox * vn;
            b.vz -= oz * vn;
          }
          if (box.hazard) {
            push = i;
            px = ox;
            pz = oz;
          }
        }
        any = true;
      }
      if (!any) break;
    }
    if (b.ground) {
      const on = this.l.boxes[b.box];
      b.coyote = P.coyote * 1000;
      if (!wasGround) {
        b.jumps = 1;
        b.rising = b.thrown = false;
        if (on.bounce) {
          b.vy = on.bounce;
          b.ground = false;
          b.box = -1;
          b.coyote = 0;
          said('bounce');
        } else if (vy < -5) said('land');
      }
    }
    if (push >= 0 && b.stun <= 0) {
      const c = this.now[push];
      const w = this.was[push];
      b.vx = Math.max(-9, Math.min(9, (c.x - w.x) / h)) + px * 6;
      b.vz = Math.max(-9, Math.min(9, (c.z - w.z) / h)) + pz * 6;
      b.vy = 8;
      b.ground = false;
      b.box = -1;
      b.coyote = 0;
      b.stun = 420;
      b.thrown = true;
      b.rising = false;
      said('hit');
    }
    void t;
    void ms;
  }

  private magnet(b: Body, seat: Seat, mv: Move, t: number, mate: Mate, said: (h: Happened) => void) {
    if (mv.magnet && !b.held) {
      b.held = true;
      b.since = t;
    } else if (!mv.magnet && b.held) {
      b.held = b.used = false;
      if (b.mag === 1 || b.mag === 2) {
        // Letting go swings you on the way you are pushing.
        b.lastRing = b.ring;
        b.lastRingMs = 600;
        if (b.mag === 2) {
          b.vx = mv.x * P.run;
          b.vz = mv.z * P.run;
          b.vy = 9;
          b.rising = false;
        }
        b.jumps = 1;
        said('letgo');
      }
      b.mag = 0;
      b.ring = -1;
    }
    if (!b.held || b.used || b.mag) return;
    for (const c of this.l.cannons) {
      if (c.seat !== seat || !b.ground || Math.hypot(b.x - c.x, b.z - c.z) > 1.4 || Math.abs(b.y - c.y) > 0.6) continue;
      launch(b, c.v);
      b.used = true;
      said('launch');
      return;
    }
    let best = -1;
    let score = Infinity;
    this.l.rings.forEach((r, i) => {
      if (r.seat !== seat || (i === b.lastRing && b.lastRingMs > 0)) return;
      const dz = r.z - b.z;
      const d = Math.hypot(r.x - b.x, r.y - b.y - 1, dz);
      if (d > P.ringRange || dz < -1.5) return;
      if (d - dz * 0.4 < score) {
        score = d - dz * 0.4;
        best = i;
      }
    });
    if (best >= 0) {
      b.mag = 1;
      b.ring = best;
      b.magMs = 0;
      b.ground = false;
      b.box = -1;
      said('bond');
      return;
    }
    const d = Math.hypot(mate.x - b.x, mate.y - b.y, mate.z - b.z);
    if (mate.magnet && mate.since < b.since && d > 4 && d < P.bondRange) {
      b.mag = 3;
      b.magMs = 0;
      b.ground = false;
      b.box = -1;
      said('bond');
    }
  }

  private fly(m: Moving, b: Body, seat: Seat, wx: number, wz: number, wl: number, h: number, ms: number, t: number, mate: Mate, near: number[], said: (h: Happened) => void) {
    b.magMs += ms;
    const toward = (tx: number, ty: number, tz: number, speed: number, most: number) => {
      const dx = tx - b.x;
      const dy = ty - b.y;
      const dz = tz - b.z;
      const d = Math.hypot(dx, dy, dz) || 1;
      const ax = (dx / d) * speed - b.vx;
      const ay = (dy / d) * speed - b.vy;
      const az = (dz / d) * speed - b.vz;
      const a = Math.hypot(ax, ay, az);
      const k = a <= most ? 1 : most / a;
      b.vx += ax * k;
      b.vy += ay * k;
      b.vz += az * k;
      return d;
    };
    const stop = () => {
      b.mag = 0;
      b.ring = -1;
      b.used = true;
      b.jumps = 1;
    };
    if (b.mag === 3) {
      const d = toward(mate.x, mate.y + 1.3, mate.z, P.bond, 80 * h);
      b.yaw = Math.atan2(b.vx, b.vz);
      if (!mate.magnet || b.magMs > 3000 || d < 2) {
        if (d < 2) {
          b.vx *= 0.2;
          b.vz *= 0.2;
          b.vy = 5;
          said('bonded');
        }
        stop();
      }
      this.slide(b, h, t, ms, near, said);
      if (b.mag) b.ground = false;
      return;
    }
    const r = this.l.rings[b.ring];
    const ty = r.y - P.h - 0.5;
    if (b.mag === 2) {
      b.x = r.x;
      b.y = ty;
      b.z = r.z;
      b.vx = b.vy = b.vz = 0;
      if (wl > 0.1) b.yaw = wrap(b.yaw + wrap(Math.atan2(wx, wz) - b.yaw) * (1 - Math.exp(-6 * h)));
      return;
    }
    const d0 = Math.hypot(r.x - b.x, ty - b.y, r.z - b.z);
    toward(r.x, ty, r.z, Math.min(P.pull, d0 * 8 + 3), 100 * h);
    b.yaw = Math.atan2(b.vx, b.vz);
    if (d0 < 0.35) {
      b.mag = 2;
      b.jumps = 1;
      said('ring');
      return;
    }
    if (b.magMs > 2500) stop();
    this.slide(b, h, t, ms, near, said);
    b.ground = false;
    b.box = -1;
    void m;
    void seat;
  }

  /** What a mate at height `y` would meet at a spot: a floor to walk on, a wall or step to jump, or nothing. */
  ahead(m: Moving, x: number, z: number, y: number): 'floor' | 'step' | 'gap' {
    const o: Pose = { x: 0, y: 0, z: 0, yaw: 0, there: true };
    let found: 'floor' | 'step' | 'gap' = 'gap';
    for (const i of this.near(z)) {
      const b = this.l.boxes[i];
      if (b.hazard || !pose(this.l, m, b, m.t, o).there) continue;
      const dx = x - o.x;
      const dz = z - o.z;
      if (Math.abs(dx * Math.cos(o.yaw) - dz * Math.sin(o.yaw)) > b.sx / 2 || Math.abs(dx * Math.sin(o.yaw) + dz * Math.cos(o.yaw)) > b.sz / 2) continue;
      const up = o.y + b.sy / 2 - y;
      if (up > P.step - 0.02 && o.y - b.sy / 2 < y + P.h) return 'step';
      if (up <= P.step && up > -0.5) found = 'floor';
    }
    return found;
  }

  /** Is a box there now, and for `ms` more? */
  there(m: Moving, i: number, ms = 0): boolean {
    const o: Pose = { x: 0, y: 0, z: 0, yaw: 0, there: true };
    for (let k = 0; k <= 4; k++) if (!pose(this.l, m, this.l.boxes[i], m.t + (ms * k) / 4, o).there) return false;
    return true;
  }

  /** Would walking along x from z to z2 at running speed, starting now, miss every hazard? */
  clear(m: Moving, x: number, z: number, z2: number, y: number): boolean {
    const o: Pose = { x: 0, y: 0, z: 0, yaw: 0, there: true };
    const secs = Math.abs(z2 - z) / (P.run * 0.93) + 0.1;
    const dir = Math.sign(z2 - z);
    const seen = new Set<number>();
    for (let q = Math.min(z, z2) - CELL; q <= Math.max(z, z2) + CELL; q += CELL) for (const i of this.near(q)) if (this.l.boxes[i].hazard) seen.add(i);
    for (const i of seen) {
      const b = this.l.boxes[i];
      for (let s = 0; s <= secs; s += 0.05) {
        pose(this.l, m, b, m.t + s * 1000, o);
        const at = z + dir * Math.min(Math.abs(z2 - z), Math.max(0, s - 0.06) * P.run * 0.95);
        if (o.y - b.sy / 2 > y + P.h || o.y + b.sy / 2 < y) continue;
        const dx = x - o.x;
        const dz = at - o.z;
        const lx = dx * Math.cos(o.yaw) - dz * Math.sin(o.yaw);
        const lz = dx * Math.sin(o.yaw) + dz * Math.cos(o.yaw);
        if (Math.abs(lx) < b.sx / 2 + 0.75 && Math.abs(lz) < b.sz / 2 + 0.75) return false;
      }
    }
    return true;
  }
}

/** Thrown by a cannon or a see-saw. */
export function launch(b: Body, v: V3) {
  [b.vx, b.vy, b.vz] = v;
  b.ground = false;
  b.box = -1;
  b.coyote = b.buffer = 0;
  b.thrown = Math.hypot(v[0], v[2]) > P.run;
  b.rising = false;
  b.jumps = 1;
  b.mag = 0;
}
