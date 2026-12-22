/**
 * The one car two pupils share (docs/TANDEM-PLAN.md): an easy arcade car after tandem-drift's (grip taken off sideways
 * speed, steering that comes in with speed, less grip on the handbrake). One set of controls, whoever holds each half.
 * The room runs it, and each device runs the same step a moment ahead so its own half answers at once.
 */
import { gateAt, ground, locate, moverAt, type Course, type Where } from './course';

/** What the car is told: steer -1 (left) to 1, gas, brake and drift 0 or 1. */
export interface Controls { steer: number; gas: number; brake: number; drift: number }
export const NOTHING: Controls = { steer: 0, gas: 0, brake: 0, drift: 0 };

export interface Car {
  x: number; y: number; z: number;
  /** Heading. */
  h: number;
  vx: number; vy: number; vz: number;
  /** Turning speed. */
  yr: number;
  /** The wheel's place, which follows `steer`. */
  st: number;
  air: boolean;
  /** Ms of boost left. */
  boost: number;
  /** Ms of good sliding, for a boost when the drift is let go. */
  slide: number;
  /** Ms left of a bump. */
  dizzy: number;
  /** The road sample it is near. */
  i: number;
}
export type Did = 'bump' | 'land' | 'boost' | 'drift' | 'splat' | 'bounce' | 'hop';

export const CAR = { gas: 10.5, top: 23, turbo: 33, back: 7, brake: 20, grip: 8.5, slideGrip: 1.7, turn: 2.05, r: 1.25, g: 22 } as const;
/** Slide this long for a boost, and longer for a big one. */
export const SLIDE_MS = 650;
export const SLIDE_BIG_MS = 1500;
export const BUMP_MS = 350;
export const STEP_MS = 12.5;
/** How far below the road counts as fallen. */
export const FALL = 4;

export const newCar = (at: { x: number; y: number; z: number; h: number }, i: number): Car => ({
  x: at.x, y: at.y, z: at.z, h: at.h, vx: 0, vy: 0, vz: 0, yr: 0, st: 0, air: false, boost: 0, slide: 0, dizzy: 0, i,
});
export const forward = (c: Car) => c.vx * Math.sin(c.h) + c.vz * Math.cos(c.h);

const GRIP = [1, 0.62, 0.16, 0.85];

/** Runs the car `ms` on (one small step). Gives back where it is on the road. */
export function step(c: Course, a: Car, u: Controls, t: number, ms: number, horn: readonly [number, number], did?: (what: Did, hard: number) => void): Where {
  const dt = ms / 1000;
  const was = locate(c, a.x, a.z, a.i);
  const sin = Math.sin(a.h);
  const cos = Math.cos(a.h);
  let v = a.vx * sin + a.vz * cos; // forwards
  let q = -a.vx * cos + a.vz * sin; // to the right
  a.st += Math.max(-7 * dt, Math.min(7 * dt, u.steer - a.st));
  a.dizzy = Math.max(0, a.dizzy - ms);
  const boosting = a.boost > 0;
  a.boost = Math.max(0, a.boost - ms);
  if (!a.air) {
    const off = Math.abs(was.d) > was.w;
    let mud = false;
    let push = 0;
    for (const p of c.pads) {
      if (was.s < p.s0 || was.s > p.s1 || Math.abs(was.d - p.d) > p.half) continue;
      if (p.kind === 'mud') mud = true;
      else if (p.kind === 'wind') push += p.push;
      else if (p.kind === 'boost') {
        if (a.boost < 500) did?.('boost', 1);
        a.boost = Math.max(a.boost, 900);
      } else if (v > 3) {
        a.vy = 8.5;
        a.air = true;
        did?.('bounce', 1);
      }
    }
    const top = boosting ? CAR.turbo : mud ? 7.5 : off ? 12 : CAR.top;
    if (a.dizzy <= 0) {
      if (boosting) v += Math.max(0, 1 - v / top) * 34 * dt;
      else if (u.gas) v += (v < 0 ? CAR.brake : CAR.gas * Math.max(0, 1 - (v / top) ** 2) * (was.f === 2 ? 0.75 : 1)) * u.gas * dt;
      if (u.brake) v = v > 0.4 ? Math.max(0, v - CAR.brake * (was.f === 2 ? 0.45 : 1) * u.brake * dt) : Math.max(-CAR.back, v - 9 * u.brake * dt);
    }
    // Rolling drag, and much more over the top speed (the end of a boost, mud, grass).
    v -= v * (u.gas || u.brake ? 0.05 : 0.45) * dt;
    if (v > top) v -= (v - top) * (mud || off ? 3.2 : 1.6) * dt;
    v -= was.slope * Math.cos(a.h - was.h) * 10 * dt;
    const drifting = u.drift > 0 && v > 6;
    if (drifting) v -= 1.6 * dt;
    const grip = (drifting ? CAR.slideGrip : CAR.grip) * GRIP[was.f] * (off ? 0.7 : 1);
    q *= Math.exp(-grip * dt);
    q += push * dt * 3;
    const authority = Math.min(1, Math.abs(v) / 5) * (1 - 0.3 * Math.min(1, Math.max(0, Math.abs(v) - 16) / 16));
    const want = -a.st * CAR.turn * authority * (v < -0.3 ? -1 : 1) * (drifting ? 1.3 : 1) * (was.f === 2 ? 0.8 : 1);
    a.yr += (want - a.yr) * Math.min(1, (was.f === 2 ? 5 : 10) * dt);
    if (drifting && Math.abs(q) > 2 && Math.abs(a.st) > 0.25) a.slide = Math.min(2500, a.slide + ms);
    else if (!drifting && a.slide > 0) {
      if (a.slide >= SLIDE_MS && a.dizzy <= 0) {
        a.boost = Math.max(a.boost, a.slide >= SLIDE_BIG_MS ? 1300 : 750);
        did?.('drift', a.slide >= SLIDE_BIG_MS ? 2 : 1);
      }
      a.slide = 0;
    }
  } else a.yr *= Math.exp(-1.5 * dt);

  a.h += a.yr * dt;
  // The sideways speed stays where it was pointing, so a turn slides until the grip takes it off.
  a.vx = v * sin - q * cos;
  a.vz = v * cos + q * sin;
  a.x += a.vx * dt;
  a.z += a.vz * dt;

  // ---- things in the way
  const hit = (nx: number, nz: number, deep: number, bounce: number, keep: number) => {
    a.x += nx * deep;
    a.z += nz * deep;
    const into = a.vx * nx + a.vz * nz;
    if (into >= 0) return;
    a.vx -= nx * into * (1 + bounce);
    a.vz -= nz * into * (1 + bounce);
    a.vx *= keep;
    a.vz *= keep;
    a.slide = 0;
    if (into < -5) {
      a.boost = 0;
      a.dizzy = BUMP_MS;
      did?.('bump', Math.min(1, -into / 20));
    }
  };
  for (const p of c.posts) {
    const dx = a.x - p.x;
    const dz = a.z - p.z;
    const far = Math.hypot(dx, dz);
    if (far < p.r + CAR.r && far > 0.01 && a.y < was.y + 1.6) hit(dx / far, dz / far, p.r + CAR.r - far, 0.35, 0.8);
  }
  let w = locate(c, a.x, a.z, was.i);
  for (const m of c.movers) {
    if (Math.abs(m.s - w.s) > 5) continue;
    const at = moverAt(m, t, horn);
    const ds = w.s - m.s;
    const dd = w.d - at.d;
    const far = Math.hypot(ds, dd);
    if (far >= m.r + CAR.r || far < 0.01 || a.y > w.y + 1.6) continue;
    const nx = (ds * Math.sin(w.h) - dd * Math.cos(w.h)) / far;
    const nz = (ds * Math.cos(w.h) + dd * Math.sin(w.h)) / far;
    hit(nx, nz, m.r + CAR.r - far, m.look === 'sheep' ? 0.2 : 0.6, m.look === 'sheep' ? 0.6 : 0.8);
    if (m.look !== 'sheep') {
      a.vx -= Math.cos(w.h) * at.v * 0.35;
      a.vz += Math.sin(w.h) * at.v * 0.35;
    }
  }
  for (const g of c.gates) {
    if (Math.abs(g.s - w.s) > 3 || gateAt(g, t).open) continue;
    const ds = w.s - g.s;
    // Half way through when it shuts: let it out in front.
    const side = ds > -0.4 ? 1 : -1;
    if (Math.abs(ds) < 2 && side < 0) hit(-Math.sin(w.h), -Math.cos(w.h), 2 + ds, 0.3, 0.8);
  }
  w = locate(c, a.x, a.z, w.i);
  if (w.m >= 0) {
    const edge = w.w + w.m;
    if (Math.abs(w.d) > edge) {
      const k = Math.sign(w.d);
      hit(k * Math.cos(w.h), -k * Math.sin(w.h), Math.abs(w.d) - edge, 0.25, 0.9);
      w = locate(c, a.x, a.z, w.i);
    }
  }
  a.i = w.i;

  // ---- up and down
  const g = ground(c, w);
  const rise = g ? g.slope * (a.vx * Math.sin(w.h) + a.vz * Math.cos(w.h)) : 0;
  a.vy -= CAR.g * dt;
  a.y += a.vy * dt;
  if (g && a.y <= g.y && a.y > g.y - 1.3) {
    if (a.air) did?.('land', Math.min(1, -a.vy / 14));
    a.y = g.y;
    a.vy = rise;
    a.air = false;
  } else if (g && !a.air && a.y - g.y < 0.14) {
    a.y = g.y;
    a.vy = rise;
  } else if (!a.air) {
    a.air = true;
    if (a.vy > 1.5) did?.('hop', 1);
  }
  return w;
}
