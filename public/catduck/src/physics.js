// Tiny 2D physics helpers for CatDuck Pinball.
// The ball is a circle; the table is line segments (walls, slingshot faces,
// standup targets) and circles (pop bumpers). Flippers are moving segments.
// Everything here is deterministic: no Math.random, no time source.

/** Dot product of two {x, y} vectors. */
export function dot(ax, ay, bx, by) {
  return ax * bx + ay * by;
}

/** Closest point on segment AB to point P, plus the segment parameter t. */
export function closestOnSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  let t = 0;
  if (lenSq > 0) {
    t = ((px - ax) * abx + (py - ay) * aby) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
  }
  return { x: ax + abx * t, y: ay + aby * t, t };
}

/**
 * Push a circle out of a segment and bounce it off.
 * ball: {x, y, vx, vy, r}. Returns the hit normal or null when no contact.
 * rest is the restitution (0 = dead, 1 = perfectly bouncy).
 */
export function collideCircleSegment(ball, ax, ay, bx, by, rest) {
  const c = closestOnSegment(ball.x, ball.y, ax, ay, bx, by);
  let dx = ball.x - c.x;
  let dy = ball.y - c.y;
  let dist = Math.sqrt(dx * dx + dy * dy);
  if (dist >= ball.r) return null;
  if (dist < 0.0001) {
    // Dead centre on the segment: push along the segment normal.
    dx = -(by - ay);
    dy = bx - ax;
    dist = Math.sqrt(dx * dx + dy * dy) || 1;
  }
  const nx = dx / dist;
  const ny = dy / dist;
  const depth = ball.r - dist;
  ball.x += nx * depth;
  ball.y += ny * depth;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + rest) * vn * nx;
    ball.vy -= (1 + rest) * vn * ny;
  }
  return { nx, ny, depth };
}

/**
 * Bounce a circle off a fixed circle (a pop bumper).
 * kick is an extra speed added along the hit normal, so bumpers throw
 * the ball away instead of just reflecting it.
 */
export function collideCircleCircle(ball, cx, cy, cr, rest, kick) {
  let dx = ball.x - cx;
  let dy = ball.y - cy;
  let dist = Math.sqrt(dx * dx + dy * dy);
  const minDist = ball.r + cr;
  if (dist >= minDist) return null;
  if (dist < 0.0001) {
    dx = 0;
    dy = -1;
    dist = 1;
  }
  const nx = dx / dist;
  const ny = dy / dist;
  const depth = minDist - dist;
  ball.x += nx * depth;
  ball.y += ny * depth;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + rest) * vn * nx;
    ball.vy -= (1 + rest) * vn * ny;
  }
  // Bumper kick: guarantee a minimum outward speed along the normal.
  const speedOut = ball.vx * nx + ball.vy * ny;
  if (speedOut < kick) {
    ball.vx += (kick - speedOut) * nx;
    ball.vy += (kick - speedOut) * ny;
  }
  return { nx, ny, depth };
}

/**
 * Bounce a circle off a flipper: a segment pivoting around (px, py) with
 * angular velocity angVel (radians per second, positive = clockwise in
 * screen space, y down). The segment's own motion is added to the bounce,
 * which is what makes a flipper shot fast.
 */
export function collideCircleFlipper(ball, px, py, angle, len, halfWidth, angVel, rest) {
  const tipX = px + Math.cos(angle) * len;
  const tipY = py + Math.sin(angle) * len;
  const c = closestOnSegment(ball.x, ball.y, px, py, tipX, tipY);
  let dx = ball.x - c.x;
  let dy = ball.y - c.y;
  let dist = Math.sqrt(dx * dx + dy * dy);
  const minDist = ball.r + halfWidth;
  if (dist >= minDist) return null;
  if (dist < 0.0001) {
    dx = -Math.sin(angle);
    dy = Math.cos(angle);
    dist = 1;
  }
  const nx = dx / dist;
  const ny = dy / dist;
  const depth = minDist - dist;
  ball.x += nx * depth;
  ball.y += ny * depth;
  // Velocity of the flipper surface at the contact point.
  const rx = c.x - px;
  const ry = c.y - py;
  const surfVx = -angVel * ry;
  const surfVy = angVel * rx;
  const relVx = ball.vx - surfVx;
  const relVy = ball.vy - surfVy;
  const vn = relVx * nx + relVy * ny;
  if (vn < 0) {
    ball.vx -= (1 + rest) * vn * nx;
    ball.vy -= (1 + rest) * vn * ny;
  }
  return { nx, ny, depth };
}

/** Cubic Bezier point at parameter t (0..1). */
export function bezierPoint(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return {
    x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
    y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
  };
}

/** Cubic Bezier tangent at parameter t, normalised. */
export function bezierTangent(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const x =
    3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x);
  const y =
    3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y);
  const len = Math.sqrt(x * x + y * y) || 1;
  return { x: x / len, y: y / len };
}
