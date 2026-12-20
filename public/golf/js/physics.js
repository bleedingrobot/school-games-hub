// Pure simulation. No DOM, no canvas — this module is imported by the game and
// by tools/validate.mjs under Node, which is what keeps it honest.

import {
  BALL_R, BORDER, CAPTURE_SPEED, CUP_R, DECEL_GRASS, DECEL_SAND, GRAVITY,
  RESTITUTION, STOP_SPEED, moverRect, moverVel, terrainGrad, terrainZ,
} from './course.js';

export const FIXED_DT = 1 / 120;

const grad = { dx: 0, dy: 0 }; // scratch, so the hot loop allocates nothing

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

/**
 * Resolve a circle against an axis-aligned rectangle that may itself be moving.
 * Returns the impact speed along the normal, or 0 when there was no contact —
 * callers use that to decide whether a bounce is worth a sound.
 */
export function collideRect(ball, r, rvx = 0, rvy = 0, restitution = RESTITUTION) {
  const cx = clamp(ball.x, r.x, r.x + r.w);
  const cy = clamp(ball.y, r.y, r.y + r.h);
  let dx = ball.x - cx;
  let dy = ball.y - cy;
  const d2 = dx * dx + dy * dy;
  if (d2 > BALL_R * BALL_R) return 0;

  let nx, ny, pen;
  if (d2 > 1e-9) {
    const d = Math.sqrt(d2);
    nx = dx / d;
    ny = dy / d;
    pen = BALL_R - d;
  } else {
    // Centre is inside the rectangle (a mover swept over it): eject along the
    // shallowest axis rather than through the far side.
    const left = ball.x - r.x;
    const right = r.x + r.w - ball.x;
    const top = ball.y - r.y;
    const bottom = r.y + r.h - ball.y;
    const m = Math.min(left, right, top, bottom);
    if (m === left) { nx = -1; ny = 0; pen = left + BALL_R; }
    else if (m === right) { nx = 1; ny = 0; pen = right + BALL_R; }
    else if (m === top) { nx = 0; ny = -1; pen = top + BALL_R; }
    else { nx = 0; ny = 1; pen = bottom + BALL_R; }
  }

  ball.x += nx * pen;
  ball.y += ny * pen;

  // Reflect the velocity *relative to the wall*, so a moving gate imparts its
  // own motion instead of behaving like a static one.
  const vn = (ball.vx - rvx) * nx + (ball.vy - rvy) * ny;
  if (vn >= 0) return 0;
  const j = -(1 + restitution) * vn;
  ball.vx += j * nx;
  ball.vy += j * ny;
  return -vn;
}

export function collideCircle(ball, p, restitution = 0.78) {
  const dx = ball.x - p.x;
  const dy = ball.y - p.y;
  const rr = p.r + BALL_R;
  const d2 = dx * dx + dy * dy;
  if (d2 > rr * rr) return 0;
  const d = Math.sqrt(d2) || 1e-6;
  const nx = dx / d;
  const ny = dy / d;
  ball.x = p.x + nx * rr;
  ball.y = p.y + ny * rr;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn >= 0) return 0;
  const j = -(1 + restitution) * vn;
  ball.vx += j * nx;
  ball.vy += j * ny;
  return -vn;
}

/**
 * Advance the world by exactly one fixed timestep.
 *
 * `world.t` is the simulation's own accumulated clock and is the ONLY clock the
 * simulation reads: mover phase, toast expiry and particle lifetimes all live
 * in it, so a driven run (tests, a replay, a throttled tab) behaves exactly
 * like a real-time one.
 *
 * Returns a list of events for the presentation layer to react to.
 */
export function step(world, dt = FIXED_DT) {
  const events = [];
  world.t += dt;

  const hole = world.hole;
  const ball = world.ball;


  for (const p of world.particles) {
    p.vx *= 0.985;
    p.vy *= 0.985;
    p.vz -= 900 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    const floor = terrainZ(hole, p.x, p.y) + 2;
    if (p.z < floor) { p.z = floor; p.vz *= -0.42; p.vx *= 0.7; p.vy *= 0.7; }
    p.spin += p.spinRate * dt;
  }
  // Lifetimes are deadlines on the simulated clock, never frame counts.
  world.particles = world.particles.filter((p) => p.die > world.t);

  if (!ball.moving) return events;

  // Gravity down the local slope. The ball is glued to the turf — the contours
  // are smooth by construction, so there is no edge to fly off and no airborne
  // case to handle.
  terrainGrad(hole, ball.x, ball.y, grad);
  ball.vx -= GRAVITY * grad.dx * dt;
  ball.vy -= GRAVITY * grad.dy * dt;

  // Cup attraction: a near miss curls in, which is the whole pleasure of golf.
  const dxc = hole.cup.x - ball.x;
  const dyc = hole.cup.y - ball.y;
  const dc = Math.hypot(dxc, dyc) || 1e-6;
  const speedNow = Math.hypot(ball.vx, ball.vy);
  const pullRange = CUP_R * 2.8;
  if (dc < pullRange && speedNow < CAPTURE_SPEED * 1.4) {
    const g = 1100 * (1 - dc / pullRange);
    ball.vx += (dxc / dc) * g * dt;
    ball.vy += (dyc / dc) * g * dt;
  }

  // Surface friction.
  const onSand = hole.sand.some((s) => pointInRect(ball.x, ball.y, s));
  const decel = onSand ? DECEL_SAND : DECEL_GRASS;
  const sp = Math.hypot(ball.vx, ball.vy);
  if (sp > 0) {
    const ns = Math.max(0, sp - decel * dt);
    ball.vx = (ball.vx / sp) * ns;
    ball.vy = (ball.vy / sp) * ns;
  }

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.roll += Math.hypot(ball.vx, ball.vy) * dt;

  for (const r of BORDER) {
    const hit = collideRect(ball, r);
    if (hit > 60) events.push({ type: 'bounce', power: hit, x: ball.x, y: ball.y });
  }
  for (const r of hole.blocks) {
    const hit = collideRect(ball, r);
    if (hit > 60) events.push({ type: 'bounce', power: hit, x: ball.x, y: ball.y });
  }
  for (const m of hole.movers) {
    const r = moverRect(m, world.t);
    const v = moverVel(m, world.t);
    const hit = collideRect(ball, r, v.vx, v.vy);
    if (hit > 40) events.push({ type: 'bounce', power: hit, x: ball.x, y: ball.y });
  }
  for (const p of hole.posts) {
    const hit = collideCircle(ball, p);
    if (hit > 60) events.push({ type: 'bounce', power: hit, x: ball.x, y: ball.y });
  }

  // Water is a hazard, not a wall: the ball goes in, and it costs a stroke.
  if (hole.water.some((r) => pointInRect(ball.x, ball.y, r))) {
    events.push({ type: 'water', x: ball.x, y: ball.y });
    ball.moving = false;
    ball.vx = ball.vy = 0;
    return events;
  }

  const d = Math.hypot(hole.cup.x - ball.x, hole.cup.y - ball.y);
  const speed = Math.hypot(ball.vx, ball.vy);
  if (d < CUP_R * 0.85 && speed < CAPTURE_SPEED) {
    ball.x = hole.cup.x;
    ball.y = hole.cup.y;
    ball.vx = ball.vy = 0;
    ball.moving = false;
    events.push({ type: 'holed' });
    return events;
  }

  if (speed < STOP_SPEED) {
    ball.vx = ball.vy = 0;
    ball.moving = false;
    events.push({ type: 'rest' });
  }
  return events;
}

/** Fresh world for a hole. Callers own `strokes` and the scorecard. */
export function makeWorld(hole) {
  return {
    t: 0,
    hole,
    ball: { x: hole.tee.x, y: hole.tee.y, vx: 0, vy: 0, moving: false, roll: 0 },
    particles: [],
  };
}

export function launch(world, angle, power) {
  const speed = power * 780;
  world.ball.vx = Math.cos(angle) * speed;
  world.ball.vy = Math.sin(angle) * speed;
  world.ball.moving = true;
}
