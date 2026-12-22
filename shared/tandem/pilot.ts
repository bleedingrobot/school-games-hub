/**
 * The computer's half of the driving (docs/TANDEM-PLAN.md): it can steer, or work the pedals, for a pupil who is on their
 * own or whose wifi dropped. It is good enough to finish every course, and careful rather than fast: pupils win the time.
 */
import { CAR, forward, type Car, type Controls } from './car';
import { gateAt, locate, moverAt, spot, type Course, type Where } from './course';

export interface Pilot {
  /** How long it has been pushing without moving, and how long to back up for. */
  stuck: number;
  back: number;
  /** Where across the road it is heading. */
  lane: number;
}
export const newPilot = (): Pilot => ({ stuck: 0, back: 0, lane: 0 });

const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** The best place across the road for what is coming. `wheels`: the golden wheels not got yet. */
function lane(c: Course, w: Where, v: number, t: number, horn: readonly [number, number], wheels: readonly { s: number; d: number }[], was: number): number {
  const ahead = 16 + Math.max(0, v) * 1.3;
  const things: [number, number, number][] = [];
  for (const p of c.posts) if (p.s > w.s - 2 && p.s < w.s + ahead) things.push([p.s, p.d, p.r]);
  for (const p of c.pads) if (p.kind === 'mud' && p.s1 > w.s && p.s0 < w.s + ahead) things.push([Math.max(w.s, p.s0), p.d, p.half - 0.9]);
  for (const m of c.movers) {
    if (m.s < w.s - 2 || m.s > w.s + ahead) continue;
    const at = moverAt(m, t + ((m.s - w.s) / Math.max(4, v)) * 1000, horn);
    things.push([m.s, at.d, m.r + 0.7]);
  }
  const wheel = wheels.find((x) => x.s > w.s && x.s < w.s + ahead);
  let best = 0;
  let low = Infinity;
  const room = Math.max(0, w.w - 1.4);
  for (let k = -5; k <= 5; k++) {
    const d = (k / 5) * room;
    let cost = Math.abs(d) * 0.12 + Math.abs(d - was) * 0.22 + Math.abs(d - w.d) * 0.12;
    if (wheel) cost += Math.abs(d - wheel.d) * 1.1;
    for (const [s, x, r] of things) {
      const near = Math.abs(d - x) - r - CAR.r - 0.35;
      if (near < 0) cost += (3 - near * 2) * (1.4 - (s - w.s) / ahead);
    }
    if (cost < low) [low, best] = [cost, d];
  }
  return best;
}

export function steerFor(c: Course, a: Car, t: number, horn: readonly [number, number], wheels: readonly { s: number; d: number }[], p: Pilot): number {
  const w = locate(c, a.x, a.z, a.i);
  const v = forward(a);
  p.lane = lane(c, w, v, t, horn, wheels, p.lane);
  const far = 6 + Math.max(0, v) * 0.42;
  const to = spot(c, w.s + far, p.lane);
  const off = turn(Math.atan2(to.x - a.x, to.z - a.z) - a.h);
  if (v < -0.5) return Math.max(-1, Math.min(1, off * 2));
  // It looks where the car is really going, so it catches a slide.
  const speed = Math.hypot(a.vx, a.vz);
  const slip = speed > 5 ? turn(Math.atan2(a.vx, a.vz) - a.h) : 0;
  return Math.max(-1, Math.min(1, -(off - slip * 0.25) * 2.4 + a.yr * 0.28));
}

/** How fast it is safe to be going now for what is coming. */
export function safeSpeed(c: Course, a: Car, t: number, horn: readonly [number, number], cap: number): number {
  const w = locate(c, a.x, a.z, a.i);
  let most = cap;
  const v = Math.max(3, forward(a));
  const r = c.road;
  const ice = r[Math.min(r.length - 1, w.i + 8)].f === 2 || w.f === 2;
  const stop = ice ? 6 : 13;
  const slow = (at: number, speed: number) => {
    most = Math.min(most, Math.sqrt(speed * speed + 2 * stop * Math.max(0, at - w.s)));
  };
  for (let j = 0; j < 36 && w.i + j + 3 < r.length; j += 2) {
    const s = r[w.i + j];
    const bend = Math.abs(r[w.i + j + 3].h - s.h) / 6;
    const hold = s.f === 2 ? 5.5 : s.f === 1 ? 13 : 17;
    if (bend > 0.004) slow((w.i + j) * 2, Math.max(5.5, Math.sqrt(hold / bend)));
    if (s.m < 0) slow((w.i + j) * 2, 15);
  }
  for (const g of c.gates) {
    const gap = g.s - w.s;
    if (gap < 1 || gap > 70) continue;
    const at = gateAt(g, t);
    const there = (gap / v) * 1000;
    const open = at.open ? there + 500 < at.left : there > at.left + 200;
    if (!open) slow(g.s - 5, 0.01);
  }
  for (const m of c.movers) {
    const gap = m.s - w.s;
    if (gap < 1 || gap > 34) continue;
    const there = (gap / v) * 1000;
    const d = moverAt(m, t + there, horn).d;
    const now = moverAt(m, t, horn).d;
    const my = w.d;
    const close = m.r + CAR.r + 0.8;
    if (m.look === 'sheep' ? Math.abs(d - my) < close || Math.abs(now - my) < close : Math.abs(d - my) < close) slow(m.s - 5, m.look === 'sheep' ? 2 : 3);
  }
  // A jump needs speed: never brake on the way up to one.
  for (const g of c.gaps) if (g.s0 - w.s > -1 && g.s0 - w.s < 34) most = Math.max(most, 15 + (g.s1 - g.s0) * 0.62);
  // Pointing the wrong way, or off the road: gently.
  const wrong = Math.abs(turn(a.h - w.h));
  if (wrong > 0.9) most = Math.min(most, 6);
  else if (Math.abs(w.d) > w.w - 0.4) most = Math.min(most, Math.max(8, most * 0.65));
  return most;
}

export function pedalsFor(c: Course, a: Car, t: number, horn: readonly [number, number], cap: number, p: Pilot, ms: number): Pick<Controls, 'gas' | 'brake' | 'drift'> {
  const v = forward(a);
  if (p.back > 0) {
    p.back -= ms;
    return { gas: 0, brake: 1, drift: 0 };
  }
  const most = safeSpeed(c, a, t, horn, cap);
  const w = locate(c, a.x, a.z, a.i);
  const away = Math.abs(turn(a.h - w.h)) > 1.9;
  if (most > 3 && Math.abs(v) < 1 && !a.air) p.stuck += ms;
  else p.stuck = Math.max(0, p.stuck - ms);
  if (p.stuck > 900 || (away && Math.abs(v) < 2 && Math.abs(w.d) > w.w)) {
    p.stuck = 0;
    p.back = 1300;
  }
  if (v > most + 1.2) return { gas: 0, brake: 1, drift: 0 };
  return { gas: v < most ? 1 : 0, brake: 0, drift: 0 };
}

/** Whether to sound the horn: sheep in the way and close. */
export const wantsHorn = (c: Course, a: Car, t: number, horn: readonly [number, number]): boolean => {
  const w = locate(c, a.x, a.z, a.i);
  return t - horn[0] > 6000 && c.movers.some((m) => m.look === 'sheep' && m.s - w.s > 4 && m.s - w.s < 30 && Math.abs(moverAt(m, t + 900, horn).d) < w.w);
};
