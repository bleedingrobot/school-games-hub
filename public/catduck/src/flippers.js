// Flippers: two pivoting bats. A pressed flipper snaps up fast; a released
// one falls back slower. The snap speed is what gives a flipper shot its
// power (see physics.collideCircleFlipper).

export const FLIPPER_LENGTH = 56;
export const FLIPPER_HALF_WIDTH = 7;
const SNAP_SPEED = 26; // radians per second, pressing
const RETURN_SPEED = 11; // radians per second, releasing

export function makeFlipper(anchor) {
  return {
    side: anchor.side,
    px: anchor.px,
    py: anchor.py,
    len: FLIPPER_LENGTH,
    angle: anchor.rest,
    restAngle: anchor.rest,
    activeAngle: anchor.active,
    angVel: 0,
    pressed: false,
  };
}

/** Move a flipper one step toward its pressed or rest angle. */
export function updateFlipper(f, dt) {
  const target = f.pressed ? f.activeAngle : f.restAngle;
  const speed = f.pressed ? SNAP_SPEED : RETURN_SPEED;
  const diff = target - f.angle;
  const step = speed * dt;
  if (Math.abs(diff) <= step) {
    f.angVel = diff / dt;
    f.angle = target;
  } else {
    f.angVel = Math.sign(diff) * speed;
    f.angle += Math.sign(diff) * step;
  }
  // At rest, no angular velocity: the flipper is still.
  if (f.angle === target) f.angVel = 0;
}

/** The flipper's tip, for drawing and collision. */
export function flipperTip(f) {
  return {
    x: f.px + Math.cos(f.angle) * f.len,
    y: f.py + Math.sin(f.angle) * f.len,
  };
}
