/**
 * The tracks' timed hazards (docs/IRON-PLAN.md, section 5): crushers and magnet cranes (Scrapyard), molten pours and
 * conveyor belts (Steel Foundry), rockfalls (Desert Canyon) and a swinging container (Night Docks). Every one runs from
 * the race clock and the race seed alone, in whole steps and + − × ÷ (and config.ts's own sine), so every device and the
 * server's replay agree. The drawing reads the same `hazardNow`.
 */
import { CAR_RADIUS, COUNTDOWN_STEPS, SAFE_STEPS, sin } from './config';
import { spinOut } from './items';
import type { Car, RaceEvent, World } from './physics';
import type { Hazard } from './track';

/** How long a crusher stays down, and a rock is on the road after landing (steps). */
export const SLAM_STEPS = 8;
/** A squashed car's speed cap share and how long. */
const CRUSH_SLOW = 0.35;
const CRUSH_STEPS = 40;
/** The swinging container's reach: a circle this big. */
export const SWING_R = 2.2;

/** Which hazard (its index) a 'hazard' event's power names. */
export interface HazardNow {
  /** Steps into this cycle. */
  phase: number;
  /** Which cycle (rockfalls land somewhere new each one). */
  cycle: number;
  /** Acting now (slammed, pouring, magnet on, rock down). */
  active: boolean;
  /** 0 to 1: how close it is to acting (for the warning drawn). */
  warn: number;
  /** Rock and swing: metres right of centre where it is. */
  d: number;
}

/** A small whole-number hash: same seed, same hazard, same cycle = same number, 0 to 1. */
function hash01(seed: number, a: number, b: number): number {
  let h = (Math.floor(Math.abs(seed)) % 1000003) * 2654435761 + a * 40503 + b * 9973;
  h = (h % 2147483647 + 2147483647) % 2147483647;
  h = (h * 16807) % 2147483647;
  h = (h * 16807) % 2147483647;
  return h / 2147483647;
}

/** Where hazard n is in its cycle at a step (race time from GO). */
export function hazardNow(w: World, n: number, stepNo = w.step): HazardNow {
  const h = w.track.hazards[n];
  const offset = Math.floor(hash01(w.seed, n, 0) * h.period);
  const t = stepNo - COUNTDOWN_STEPS + offset;
  const tt = t < 0 ? t + h.period * 1000 : t;
  const phase = tt % h.period;
  const cycle = Math.floor(tt / h.period);
  const warn = phase < h.on ? phase / h.on : 1;
  let active = false;
  let d = (h.dMin + h.dMax) / 2;
  if (h.kind === 'crusher' || h.kind === 'rock') active = phase >= h.on && phase < h.on + SLAM_STEPS;
  else if (h.kind === 'pour' || h.kind === 'magnet') active = phase >= h.on;
  else if (h.kind === 'belt') active = true;
  if (h.kind === 'rock') d = h.dMin + 1.5 + (h.dMax - h.dMin - 3) * hash01(w.seed, n, cycle + 1);
  if (h.kind === 'swing') {
    active = true;
    d = (h.dMin + h.dMax) / 2 + ((h.dMax - h.dMin) / 2) * sin((2 * Math.PI * phase) / h.period);
  }
  return { phase, cycle, active, warn, d };
}

/** Is a car on hazard h's stretch of road and in its lateral range (padded by the car's size)? */
function inZone(c: Car, h: Hazard, pad: number): boolean {
  const on = h.from <= h.to ? c.seg >= h.from && c.seg < h.to : c.seg >= h.from || c.seg < h.to;
  return on && c.d >= h.dMin - pad && c.d <= h.dMax + pad;
}

/** Oil armour soaks one hazard hit, as it does a weapon. */
function soaked(c: Car, k: number, ev: RaceEvent[]): boolean {
  if (c.armour <= 0) return false;
  c.armour = 0;
  ev.push({ kind: 'armour-pop', car: k, x: c.x, z: c.z });
  return true;
}

/** One step of every hazard on every car (after the cars move, before bumps). */
export function stepHazards(w: World, ev: RaceEvent[]): void {
  const hz = w.track.hazards;
  if (!hz.length || w.step < COUNTDOWN_STEPS) return;
  for (let n = 0; n < hz.length; n++) {
    const h = hz[n];
    const now = hazardNow(w, n);
    if (!now.active) continue;
    for (let k = 0; k < w.cars.length; k++) {
      const c = w.cars[k];
      if (c.tow > 0 || c.out || c.finished >= 0 || !c.grounded) continue;
      if (h.kind === 'crusher') {
        if (c.flat > 0 || c.safe > 0 || !inZone(c, h, CAR_RADIUS * 0.5)) continue;
        if (soaked(c, k, ev)) continue;
        c.slowBy = CRUSH_SLOW;
        c.slowLeft = Math.max(c.slowLeft, CRUSH_STEPS);
        c.flat = Math.max(c.flat, CRUSH_STEPS);
        c.speed *= 0.5;
        ev.push({ kind: 'hazard', car: k, x: c.x, z: c.z, power: n });
      } else if (h.kind === 'pour') {
        if (c.safe > 0 || !inZone(c, h, CAR_RADIUS * 0.3)) continue;
        if (soaked(c, k, ev)) continue;
        if (spinOut(c, SAFE_STEPS / 2)) {
          c.speed *= 0.5;
          ev.push({ kind: 'hazard', car: k, x: c.x, z: c.z, power: n });
        }
      } else if (h.kind === 'rock') {
        // The rock lands across 3 m at `d`; a car within reach of it spins.
        if (c.safe > 0 || !inZone(c, h, 0)) continue;
        const dd = c.d - now.d;
        if (dd > 1.5 + CAR_RADIUS || dd < -1.5 - CAR_RADIUS) continue;
        if (soaked(c, k, ev)) continue;
        if (spinOut(c, SAFE_STEPS / 2)) {
          c.speed *= 0.45;
          ev.push({ kind: 'hazard', car: k, x: c.x, z: c.z, power: n });
        }
      } else if (h.kind === 'magnet') {
        if (!inZone(c, h, 0)) continue;
        // Dragged towards the side the magnet hangs over (power's sign), more for lighter cars.
        const pull = h.power * (c.cls === 'heavy' ? 0.5 : c.cls === 'muscle' ? 0.75 : 1);
        c.px += -w.track.dz[c.seg] * pull * 0.12;
        c.pz += w.track.dx[c.seg] * pull * 0.12;
      } else if (h.kind === 'belt') {
        if (!inZone(c, h, 0)) continue;
        if (h.power > 0) {
          if (c.padLeft < 10) {
            c.padAdd = h.power;
            c.padLeft = 10;
          }
        } else if (c.speed > 8) c.speed *= 1 + h.power * 0.004;
      } else if (h.kind === 'swing') {
        // The container's bottom hangs at car height: a circle at `d`, swinging across.
        if (!inZone(c, h, SWING_R + CAR_RADIUS)) continue;
        const ex = c.x - (h.x - h.az * (now.d - (h.dMin + h.dMax) / 2));
        const ez = c.z - (h.z + h.ax * (now.d - (h.dMin + h.dMax) / 2));
        const r = SWING_R + CAR_RADIUS;
        const dd = ex * ex + ez * ez;
        if (dd >= r * r || dd === 0) continue;
        const dist = Math.sqrt(dd);
        c.x += (ex / dist) * (r - dist);
        c.z += (ez / dist) * (r - dist);
        if (c.safe === 0) {
          c.speed *= 0.4;
          c.px += (ex / dist) * 6;
          c.pz += (ez / dist) * 6;
          c.safe = 20;
          c.bounceV -= 1.5;
          ev.push({ kind: 'hazard', car: k, x: c.x, z: c.z, power: n });
        }
      }
    }
  }
}
