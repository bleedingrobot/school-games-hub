/** How a snowball flies. From grummpy's Snowball Siege (MIT); `chargeFor` and `lob` are the hub's. */
export const DT = 1 / 60;
export const GRAVITY = 780;
const SPEED = [160, 430], RISE = [90, 320];
export const THROW_Z = 18;

const clamp01 = (v) => Math.max(0, Math.min(1, v));

export function throwKinematics(charge) {
  const c = clamp01(charge);
  return { speed: SPEED[0] + c * (SPEED[1] - SPEED[0]), vz: RISE[0] + c * (RISE[1] - RISE[0]), z0: THROW_Z };
}

/** A quick flick is light; a full pack hits hard. Heavy snow doubles it. */
export const throwDamage = (charge, heavy) => (6 + clamp01(charge) * 36) * (heavy ? 2 : 1);

/** The same small steps the battle uses, so the landing ring is where the ball lands. */
export function integrateArc(x, y, angle, charge) {
  const { speed, vz, z0 } = throwKinematics(charge);
  let px = x, py = y, pz = z0, pvz = vz;
  const vx = Math.cos(angle) * speed, vy = Math.sin(angle) * speed, points = [{ x, y, z: pz }];
  for (let i = 0; i < 300 && pz > 0; i++) {
    px += vx * DT; py += vy * DT;
    pz += pvz * DT - 0.5 * GRAVITY * DT * DT;
    pvz -= GRAVITY * DT;
    points.push({ x: px, y: py, z: Math.max(0, pz) });
  }
  return { points, land: { x: px, y: py } };
}
const RANGES = Array.from({ length: 101 }, (_, i) => integrateArc(0, 0, 0, i / 100).land.x);
export const throwRange = (charge) => RANGES[Math.round(clamp01(charge) * 100)];
export const REACH = RANGES[100];
/** The smallest pack that reaches this far (1: as far as it goes). */
export function chargeFor(dist) {
  const i = RANGES.findIndex((r) => r >= dist);
  return i < 0 ? 1 : i / 100;
}

/** A ball thrown from (x, y, z) that lands on (tx, ty) after `time` seconds. */
export function lob(x, y, z, tx, ty, time) {
  return { x, y, z, vx: (tx - x) / time, vy: (ty - y) / time, vz: (0.5 * GRAVITY * time * time - z) / time };
}
