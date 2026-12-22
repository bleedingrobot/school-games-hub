/**
 * The computer's mate (docs/MATES-PLAN.md): it plays a seat with the same body and the same buttons a pupil has, following
 * the steps its stage gives it (build.ts). It never needs to be told what the other mate is doing: every step waits on what
 * is so (a plate is down, a door is open, the mate is over), so it fits in with whatever the pupil does, whenever.
 */
import type { Seat } from '../duo/types';
import { Ground, P, pose, type Body, type Move, type Moving, type Pose } from './physics';
import type { Ctx, Step, V3 } from './types';

export interface Pilot {
  /** The stage and step it is on. */
  k: number;
  i: number;
  /** Time on this step, and on this stage since it last got anywhere. */
  ms: number;
  idle: number;
  ph: number;
  /** Falls and give-ups on this stage. */
  fails: number;
}

export const newPilot = (k: number): Pilot => ({ k, i: 0, ms: 0, idle: 0, ph: 0, fails: 0 });
const STUCK_MS = 9000;

export interface Thought { move: Move; stuck: boolean }

/** One look at things (20 to 60 times a second): what to press now. */
export function think(g: Ground, m: Moving, p: Pilot, b: Body, seat: Seat, c: Ctx, ms: number): Thought {
  const mv: Move = { x: 0, z: 0, jump: false, hold: true, magnet: false };
  const l = g.l;
  if (p.k >= l.stages.length) {
    // Finished: wait at the arch.
    const h = l.hubs[l.hubs.length - 1];
    steer(mv, b, h.x + (seat === 0 ? -1.6 : 1.6), h.z + 1);
    return { move: mv, stuck: false };
  }
  const steps = l.stages[p.k].plan[seat];
  const next = () => {
    p.i++;
    p.ms = 0;
    p.ph = 0;
  };
  p.ms += ms;
  for (let tries = 0; tries < 6; tries++) {
    const s = steps[p.i];
    if (!s) return { move: mv, stuck: p.ms > 2500 };
    if (p.ph === 0 && b.ground && s.skip?.(c)) {
      next();
      continue;
    }
    if (s.do === 'again') {
      const n = s.when(c) ? s.n : -1;
      next();
      p.i -= n + 1;
      continue;
    }
    const r = run(s, g, m, p, b, c, mv);
    if (r === 'done') {
      next();
      mv.x = mv.z = 0;
      mv.jump = mv.magnet = false;
      continue;
    }
    if (r === 'wait') {
      p.ms = 0;
      p.idle += ms;
    } else p.idle = 0;
    return { move: mv, stuck: p.ms > STUCK_MS };
  }
  return { move: mv, stuck: false };
}

/** Pushes the stick towards a spot, easing off to stop on it. */
function steer(mv: Move, b: Body, x: number, z: number, most = 1) {
  const dx = x - b.x;
  const dz = z - b.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.02) return;
  const want = Math.min(most, Math.max(0.06, (d * (b.ground ? 5 : 3.2)) / P.run));
  mv.x = (dx / d) * want;
  mv.z = (dz / d) * want;
}

const spot: Pose = { x: 0, y: 0, z: 0, yaw: 0, there: true };

/** In the air: over to a spot, with a second jump if it is needed to make it. */
function glide(mv: Move, b: Body, to: V3, reach: number, high = false) {
  steer(mv, b, to[0], to[2]);
  const left = Math.max(0, Math.hypot(to[0] - b.x, to[2] - b.z) - reach);
  if (!b.ground && b.jumps > 0 && b.vy < 1 && b.stun <= 0 && (high || to[1] > b.y - 0.15 || left > Math.max(0, b.y - to[1]) * 1.4 + 0.5)) mv.jump = true;
}

type Said = 'on' | 'wait' | 'done';

function run(s: Exclude<Step, { do: 'again' }>, g: Ground, m: Moving, p: Pilot, b: Body, c: Ctx, mv: Move): Said {
  switch (s.do) {
    case 'go': {
      const d = Math.hypot(s.x - b.x, s.z - b.z);
      if (d < (s.r ?? 0.55) && b.ground) return 'done';
      if (p.ph === 0 && s.if && !s.if(c)) return 'wait';
      p.ph = 1;
      steer(mv, b, s.x, s.z);
      // A last stop on the way isn't a place to slow down for.
      if (!s.r && d > 0.6) steer(mv, b, s.x, s.z, 1);
      hopOver(g, m, b, mv);
      return 'on';
    }
    case 'jump': {
      const to: V3 = [0, 0, 0];
      let reach = 0.8;
      if (typeof s.to === 'number') {
        const box = g.l.boxes[s.to];
        pose(g.l, m, box, m.t + (b.ground ? 0 : Math.min(500, Math.max(0, (b.y - box.y) * 60 + b.vy * 30))), spot);
        [to[0], to[1], to[2]] = [spot.x, spot.y + box.sy / 2, spot.z];
        reach = Math.min(box.sx, box.sz) / 2;
        if (b.ground && b.box === s.to) return 'done';
      } else {
        [to[0], to[1], to[2]] = s.to;
        if (b.ground && Math.hypot(to[0] - b.x, to[2] - b.z) < 1 && Math.abs(b.y - to[1]) < 0.5) return 'done';
      }
      if (!b.ground) {
        p.ph = 2;
        glide(mv, b, to, reach, s.high);
        return 'on';
      }
      if (p.ph === 2) p.ph = 0;
      const d = Math.hypot(to[0] - b.x, to[2] - b.z) || 1;
      const ux = (to[0] - b.x) / d;
      const uz = (to[2] - b.z) / d;
      const ready = !s.if || s.if(c);
      // Up to the edge; then, when it is time, off it.
      const look = (far: number) => g.ahead(m, b.x + ux * far, b.z + uz * far, b.y);
      if (!ready) {
        const speed = Math.hypot(b.vx, b.vz);
        if (look(0.75 + speed * 0.09) === 'floor') [mv.x, mv.z] = [ux * 0.6, uz * 0.6];
        return 'wait';
      }
      [mv.x, mv.z] = [ux, uz];
      if (look(0.3) !== 'floor' || look(0.55) === 'step' || (typeof s.to === 'number' && d < reach + 0.6)) mv.jump = true;
      return 'on';
    }
    case 'stay': {
      const far = s.x !== undefined && s.z !== undefined ? Math.hypot(s.x - b.x, s.z - b.z) : 0;
      if (s.until(c) && (!s.first || far < 0.6)) return 'done';
      if (s.x !== undefined && s.z !== undefined && Math.hypot(s.x - b.x, s.z - b.z) > 0.3) {
        steer(mv, b, s.x, s.z);
        hopOver(g, m, b, mv);
      }
      mv.magnet = !!s.magnet && b.ground;
      return 'wait';
    }
    case 'work': {
      if (s.until(c)) return 'done';
      const [x, z] = s.want(c) ? [s.x, s.z] : s.off;
      if (Math.hypot(x - b.x, z - b.z) > 0.3) steer(mv, b, x, z);
      return 'wait';
    }
    case 'ring': {
      const r = g.l.rings[s.ring];
      if (b.mag === 2 && b.ring === s.ring) return 'done';
      steer(mv, b, r.x, r.z + 2);
      // Hanging from the one before: let go for a moment, then reach for this one.
      mv.magnet = b.mag === 1 || (b.mag === 0 && !b.used && (!b.ground || p.ph === 0) && b.vy < 7);
      return 'on';
    }
    case 'land': {
      if (b.ground && p.ms > 150 && Math.hypot(s.to[0] - b.x, s.to[2] - b.z) < 2.6 && Math.abs(b.y - s.to[1]) < 1) return 'done';
      glide(mv, b, s.to, 1.4);
      return 'on';
    }
    case 'cannon': {
      const k = g.l.cannons[s.cannon];
      if (p.ph === 0) {
        if (!b.ground) {
          if (b.vy > 8) p.ph = 1;
          return 'on';
        }
        if (Math.hypot(k.x - b.x, k.z - b.z) > 0.6) steer(mv, b, k.x, k.z);
        else mv.magnet = !b.used;
        return 'on';
      }
      if (b.ground) return 'done';
      steer(mv, b, k.to[0], k.to[2]);
      return 'on';
    }
    case 'pull': {
      if (p.ph === 0) {
        if (b.mag === 3) p.ph = 1;
        mv.magnet = b.mag === 3 || (c.mate.magnet && !b.used && p.ms > 120);
        return c.mate.magnet ? 'on' : 'wait';
      }
      if (b.mag !== 3) return 'done';
      mv.magnet = true;
      return 'on';
    }
    case 'rise':
      if (b.y > s.y) return 'done';
      steer(mv, b, s.x, s.z);
      return 'on';
    case 'bounce': {
      const o = g.l.boxes[s.drum];
      if (b.ground && b.y > s.to[1] - 0.4) return 'done';
      if (b.vy > 12.6) p.ph = 1;
      if (p.ph === 1 && !b.ground) {
        glide(mv, b, s.to, 1.5);
        if (b.vy > 6) mv.x = mv.z = 0;
        return 'on';
      }
      p.ph = b.ground ? 0 : 2;
      steer(mv, b, o.x, o.z);
      hopOver(g, m, b, mv);
      if (b.ground && Math.abs(o.z - b.z) < 2.3) mv.jump = true;
      return 'on';
    }
  }
}

/** Walking into a low step: jump it. */
function hopOver(g: Ground, m: Moving, b: Body, mv: Move) {
  const d = Math.hypot(mv.x, mv.z);
  if (b.ground && d > 0.1 && g.ahead(m, b.x + (mv.x / d) * 0.6, b.z + (mv.z / d) * 0.6, b.y) === 'step') mv.jump = true;
}
