/**
 * A bot that flies a Falcon Flight wave. The tests and the sim (scripts/falcon-sim.mjs) use it to prove every wave can be
 * cleared (starting loadout in Gentle mode, a mid loadout in normal mode, every crate right and every crate wrong) and to
 * print stars, pop rate and shield for tuning.
 *
 * Exports (keep stable):
 *   botFlight(course, loadout, opts?) -> BotResult   { masks, state, crateRight }: flies until the flight ends
 *   BotOptions                                       { crateRight, firstFlight, maths, every }
 *   MID_LOADOUT                                      guns 3, spread 2, shield 2 (what the tests fly in normal mode)
 *   botDecide(course, s) -> { x, y, bomb }           one decision (where to fly, and whether to drop a bomb)
 *
 * It is a greedy dodger. Every `every` steps (default 4) it tries 25 places the plane could fly toward (standing still, and
 * three distances in eight directions), and for each works out how close every enemy shot and body would come to the plane on
 * the way and a little after (exact closest approach of straight-line motion over the next 0.9 s). The cheapest place wins:
 * mostly a clear one, then one under the most useful enemy (a crate first, the boss's open part, else the nearest in front).
 * It uses only the public state, so it is no better placed than a pupil.
 */
import {
  BOSSES, BOSS_ENTRY_SPEED, ENEMIES, FIELD_H, FIELD_W, PLANE_MARGIN_BOTTOM, PLANE_MARGIN_TOP, PLANE_MARGIN_X, PLANE_R, PLANE_SPEED,
  PLAYER_SHOT_SPEED, SHOT_R, ZIG_VX,
} from './config';
import { makeMask, newFlight, resolveCrate, stepFlight, type FlightState } from './engine';
import type { Loadout } from './gear';
import type { Course } from './waves';

/** A loadout a pupil has a week or two in: guns 3, spread shot 2, shield 2. */
export const MID_LOADOUT: Loadout = { guns: 3, special: 'spread', specialLevel: 2, shield: 2, bombs: 0, wingmates: 0 };

export interface BotOptions {
  /** Every crate answered right (default) or every one wrong. */
  crateRight?: boolean;
  firstFlight?: boolean;
  maths?: boolean;
  /** Steps each decision is held (default 4). */
  every?: number;
}

export interface BotResult {
  masks: number[];
  state: FlightState;
  /** How each opened crate was answered (pass to replayFlight). */
  crateRight: boolean[];
}

const HORIZON = 0.9;
const MARGIN = 0.3;
const PREFER_Y = 12.8;
const DANGER_SHOT = 60;
const DANGER_BODY = 70;
const DIST = [0.5, 1.4, 2.8];
const DIRS8: ReadonlyArray<readonly [number, number]> = [
  [1, 0], [-1, 0], [0, 1], [0, -1], [0.7071, 0.7071], [-0.7071, 0.7071], [0.7071, -0.7071], [-0.7071, -0.7071],
];

/** Smallest squared distance of `a + b·t` from the origin for t in [0, T]. */
function minDist2(ax: number, ay: number, bx: number, by: number, T: number): number {
  const bb = bx * bx + by * by;
  let t = bb > 1e-9 ? -(ax * bx + ay * by) / bb : 0;
  if (t < 0) t = 0;
  else if (t > T) t = T;
  const x = ax + bx * t;
  const y = ay + by * t;
  return x * x + y * y;
}

interface Mover {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  weight: number;
}

/** How a foe moves right now (units/s). */
function velocityOf(f: { kind: string; vx: number; vy: number; mode: number }): [number, number] {
  switch (f.kind) {
    case 'zig': return [f.mode * ZIG_VX, ENEMIES.zig.speed];
    case 'shooter':
    case 'carrier': return f.mode === 1 ? [0, 0] : [f.vx, ENEMIES[f.kind].speed];
    case 'mine': return [f.vx, ENEMIES.mine.speed];
    default: return [f.vx, f.vy];
  }
}

export function botDecide(course: Course, s: FlightState): { x: number; y: number; bomb: boolean } {
  // Things to keep away from.
  const movers: Mover[] = [];
  for (const f of s.foes) {
    const def = ENEMIES[f.kind];
    if (f.hp <= 0 || def.ground || f.kind === 'crate') continue;
    if (Math.abs(f.x - s.x) > 6 || f.y > s.y + 2.5 || f.y < s.y - 9) continue;
    const [vx, vy] = velocityOf(f);
    movers.push({ x: f.x, y: f.y, vx, vy, r: def.r + PLANE_R * 0.8 + MARGIN + 0.05, weight: DANGER_BODY });
  }
  const b = s.boss;
  if (b && !b.beaten) {
    BOSSES[b.kind].parts.forEach((p, i) => {
      if (b.parts[i].alive) movers.push({ x: b.x + p.dx, y: b.y + p.dy, vx: 0, vy: b.arrived ? 0 : BOSS_ENTRY_SPEED, r: p.r + PLANE_R * 0.8 + MARGIN + 0.1, weight: DANGER_BODY });
    });
  }
  const shotR = SHOT_R + PLANE_R + MARGIN;
  const shots = s.shots.filter((sh) => Math.abs(sh.x - s.x) < 6 && Math.abs(sh.y - s.y) < 8);

  // What to line up under.
  let tx = s.x;
  let have = false;
  if (b && b.arrived && !b.beaten) {
    let best = Infinity;
    BOSSES[b.kind].parts.forEach((p, i) => {
      if (!b.parts[i].alive || p.phase !== b.phase) return;
      const d = Math.abs(b.x + p.dx - s.x);
      if (d < best) {
        best = d;
        tx = b.x + p.dx;
        have = true;
      }
    });
  }
  if (!have) {
    let best = Infinity;
    for (const f of s.foes) {
      if (f.hp <= 0 || f.y < 0.6 || f.y > s.y - 0.4) continue;
      const lead = (s.y - f.y) / PLAYER_SHOT_SPEED;
      const [vx] = velocityOf(f);
      const fx = f.x + vx * lead;
      let score = Math.abs(fx - s.x) + (s.y - f.y) * 0.35;
      if (f.kind === 'crate') score -= 4;
      if (score < best) {
        best = score;
        tx = fx;
        have = true;
      }
    }
  }
  if (!have) tx = FIELD_W / 2;

  // Try the places.
  let bestCost = Infinity;
  let bestDanger = 0;
  let bx = s.x;
  let by = s.y;
  for (let k = -1; k < DIRS8.length * DIST.length; k++) {
    let cx = s.x;
    let cy = s.y;
    if (k >= 0) {
      const d = DIST[k % DIST.length];
      const dir = DIRS8[Math.floor(k / DIST.length)];
      cx = Math.max(PLANE_MARGIN_X, Math.min(FIELD_W - PLANE_MARGIN_X, s.x + dir[0] * d));
      cy = Math.max(PLANE_MARGIN_TOP, Math.min(FIELD_H - PLANE_MARGIN_BOTTOM, s.y + dir[1] * d));
    }
    const mx = cx - s.x;
    const my = cy - s.y;
    const dist = Math.sqrt(mx * mx + my * my);
    const T1 = Math.min(HORIZON, dist / PLANE_SPEED);
    const wx = dist > 1e-6 ? (mx / dist) * PLANE_SPEED : 0;
    const wy = dist > 1e-6 ? (my / dist) * PLANE_SPEED : 0;
    let danger = 0;
    const consider = (x: number, y: number, vx: number, vy: number, R: number, weight: number) => {
      // Segment 1: the plane is moving; segment 2: it waits at the target.
      let d2 = minDist2(x - s.x, y - s.y, vx - wx, vy - wy, T1);
      if (T1 < HORIZON) d2 = Math.min(d2, minDist2(x + vx * T1 - cx, y + vy * T1 - cy, vx, vy, HORIZON - T1));
      if (d2 < R * R) {
        const f = (R - Math.sqrt(d2)) / R;
        danger += weight * f * f;
      }
    };
    for (const sh of shots) consider(sh.x, sh.y, sh.vx, sh.vy, shotR, DANGER_SHOT);
    for (const m of movers) consider(m.x, m.y, m.vx, m.vy, m.r, m.weight);
    const cost = danger + Math.abs(cx - tx) * 1.0 + Math.abs(cy - PREFER_Y) * 0.12 + dist * 0.02;
    if (cost < bestCost) {
      bestCost = cost;
      bestDanger = danger;
      bx = cx;
      by = cy;
    }
  }
  const bomb = s.bombs > 0 && (bestDanger > 40 || (s.shield < s.maxShield * 0.3 && bestDanger > 10));
  void course;
  return { x: bx, y: by, bomb };
}

export function botFlight(course: Course, loadout: Loadout, opts: BotOptions = {}): BotResult {
  const s = newFlight(course, loadout, { firstFlight: opts.firstFlight, maths: opts.maths });
  const every = opts.every ?? 4;
  const answer = opts.crateRight !== false;
  const masks: number[] = [];
  let mask = 0;
  while (s.outcome === 'flying') {
    if (s.step % every === 0) {
      const d = botDecide(course, s);
      mask = makeMask(d.x, d.y, d.bomb, true);
    }
    masks.push(mask);
    stepFlight(course, s, mask, {});
    if (s.pendingCrate) resolveCrate(course, s, answer);
  }
  return { masks, state: s, crateRight: [...s.crates] };
}
