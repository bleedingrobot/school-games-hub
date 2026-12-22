/** Moving about on the court: the same sums for the room and for a pupil's own player on their screen (src/games/dodge/). */
import { BALL_R, COURT, PLAYER_R, RUN, type CourtKind } from './config';

export interface Body { x: number; y: number; vx: number; vy: number }
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Keeps a player in their own half and out of the boxes. */
export function keepIn(p: Body, team: number, court: CourtKind) {
  for (const [bx, by, half] of court.boxes) {
    const reach = half + PLAYER_R;
    const dx = p.x - bx;
    const dy = p.y - by;
    if (Math.abs(dx) >= reach || Math.abs(dy) >= reach) continue;
    if (Math.abs(dx) > Math.abs(dy)) p.x = bx + (dx < 0 ? -reach : reach);
    else p.y = by + (dy < 0 ? -reach : reach);
  }
  const line = PLAYER_R + 2;
  const wall = COURT.halfL - PLAYER_R;
  p.x = team === 0 ? clamp(p.x, -wall, -line) : clamp(p.x, line, wall);
  p.y = clamp(p.y, PLAYER_R - COURT.halfW, COURT.halfW - PLAYER_R);
}

/** One step of running: (wx, wy) is where the stick points (length 0 to 1), `top` a share of full speed. */
export function runStep(p: Body, wx: number, wy: number, top: number, team: number, court: CourtKind, dt: number) {
  const dx = wx * RUN * top - p.vx;
  const dy = wy * RUN * top - p.vy;
  const d = Math.hypot(dx, dy);
  const step = court.accel * dt;
  if (d <= step) [p.vx, p.vy] = [p.vx + dx, p.vy + dy];
  else [p.vx, p.vy] = [p.vx + (dx / d) * step, p.vy + (dy / d) * step];
  const [x, y] = [p.x, p.y];
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  const [ax, ay] = [p.x, p.y];
  keepIn(p, team, court);
  // Stopped by a wall, the line or a box: no pushing on against it.
  if (Math.abs(p.x - ax) > 0.01) p.vx = 0;
  if (Math.abs(p.y - ay) > 0.01) p.vy = 0;
  return Math.hypot(p.x - x, p.y - y);
}

/** Bounces a ball off the walls and boxes. True if it hit one. */
export function ballBounce(b: Body, court: CourtKind, keep: number): boolean {
  let hit = false;
  const wx = COURT.halfL - BALL_R;
  const wy = COURT.halfW - BALL_R;
  if (Math.abs(b.x) > wx) {
    b.x = Math.sign(b.x) * wx;
    b.vx = -b.vx * keep;
    hit = true;
  }
  if (Math.abs(b.y) > wy) {
    b.y = Math.sign(b.y) * wy;
    b.vy = -b.vy * keep;
    hit = true;
  }
  for (const [bx, by, half] of court.boxes) {
    const reach = half + BALL_R;
    const dx = b.x - bx;
    const dy = b.y - by;
    if (Math.abs(dx) >= reach || Math.abs(dy) >= reach) continue;
    if (Math.abs(dx) > Math.abs(dy)) {
      b.x = bx + (dx < 0 ? -reach : reach);
      b.vx = Math.abs(b.vx) * keep * (dx < 0 ? -1 : 1);
    } else {
      b.y = by + (dy < 0 ? -reach : reach);
      b.vy = Math.abs(b.vy) * keep * (dy < 0 ? -1 : 1);
    }
    hit = true;
  }
  return hit;
}

/** Which way to throw from `p` to meet a running target. */
export function lead(p: { x: number; y: number }, to: Body, speed: number): number {
  const time = Math.hypot(to.x - p.x, to.y - p.y) / speed;
  return Math.atan2(to.y + to.vy * time * 0.8 - p.y, to.x + to.vx * time * 0.8 - p.x);
}

/** Start spots on the back line. */
export const spotOf = (team: number, i: number, size: number) => ({
  x: (team === 0 ? -1 : 1) * (COURT.halfL - 70),
  y: (size > 1 ? i / (size - 1) - 0.5 : 0) * COURT.halfW * 1.5,
});
