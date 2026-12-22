/**
 * The computer's car (docs/DASH-PLAN.md): it follows the streets to the next gate or stop, slows for corners, and does tricks in a
 * Stunt Show. It plays Bay Road's rivals and steps in for a friend whose wifi dropped. Plain JSON, so the room can keep it.
 */
import { DRIVE, TRICKS } from './config';
import { groundHeightAt, type Pos2 } from './city/city';
import { theCity } from './course';
import { along, lengthOf, route } from './route';

export interface Driver {
  skill: number;
  path: Pos2[];
  s: number;
  v: number;
  /** Going up or down, metres a second, while off the ground. */
  vy: number;
  air: boolean;
  /** Seconds to the next trick or little mistake. */
  trick: number;
  slip: number;
  /** The trick on now: 1 a flip, 2 a roll. */
  doing: 0 | 1 | 2;
  airFor: number;
}
export interface Pose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  v: number;
  /** Flip and roll, whole degrees. */
  flip: number;
  roll: number;
  /** 1 boosting, 2 drifting, 4 in the air. */
  f: number;
}

const GRAVITY = 46;
const JUMP = 17;
/** The smoothing that rounds off street corners, metres each side. */
const ROUND = 7;

export const newDriver = (skill: number): Driver => ({ skill, path: [], s: 0, v: 0, vy: 0, air: false, trick: 2 + (1 - skill) * 2, slip: 5, doing: 0, airFor: 0 });

/** Sends it to a new goal from wherever it is. */
export function sendTo(d: Driver, pose: Pose, goal: { x: number; z: number }) {
  const here: Pos2 = [pose.x, pose.z];
  const way = route(theCity(), here, [goal.x, goal.z]);
  // Already past the first point: don't go back for it.
  if (way.length > 1) {
    const [a, b] = way;
    if ((here[0] - a[0]) * (b[0] - a[0]) + (here[1] - a[1]) * (b[1] - a[1]) > 0) way.shift();
  }
  const tail: Pos2 = [pose.x - Math.sin(pose.yaw) * ROUND, pose.z - Math.cos(pose.yaw) * ROUND];
  d.path = [tail, here, ...way, [goal.x, goal.z]];
  d.s = ROUND;
}

const smooth = (path: Pos2[], s: number): Pos2 => {
  let x = 0;
  let z = 0;
  for (const o of [-1, -0.5, 0, 0.5, 1]) {
    const p = along(path, s + o * ROUND);
    x += p[0] / 5;
    z += p[1] / 5;
  }
  return [x, z];
};

/** How far to the next corner on the path. */
function toCorner(path: Pos2[], s: number): number {
  let gone = 0;
  for (let i = 1; i < path.length - 1; i++) {
    gone += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    if (gone > s - 3 && i > 1) return Math.max(0, gone - s);
  }
  return Infinity;
}

/**
 * Drives on for `ms`. `extra`: metres a second more, from its turbo cells. `tricks`: it is a Stunt Show. Gives the points of a trick
 * it has just landed, or 0.
 */
export function drive(d: Driver, pose: Pose, ms: number, extra: number, tricks: boolean, random: () => number): number {
  const dt = ms / 1000;
  const city = theCity();
  const top = DRIVE.slow + DRIVE.more * d.skill + extra;
  const corner = DRIVE.corner + DRIVE.cornerMore * d.skill;
  const want = Math.min(top, Math.sqrt(corner * corner + 2 * DRIVE.brake * 0.6 * Math.max(0, toCorner(d.path, d.s) - ROUND)));
  d.slip -= dt;
  if (d.slip <= 0) {
    // Everyone runs wide or clips a cone now and then; better drivers less.
    d.v *= 0.35 + 0.5 * d.skill;
    d.slip = 5 + random() * 6 + d.skill * 6;
  }
  d.v += Math.max(-DRIVE.brake * dt, Math.min(DRIVE.speedUp * dt, want - d.v));
  d.s += d.v * dt;
  const [x, z] = smooth(d.path, d.s);
  const [ax, az] = smooth(d.path, d.s + 1.5);
  if (Math.hypot(ax - x, az - z) > 0.2) pose.yaw = Math.atan2(ax - x, az - z);
  pose.x = x;
  pose.z = z;
  pose.v = d.v;

  let won = 0;
  d.trick -= dt;
  if (tricks && !d.air && d.trick <= 0 && d.v > 8) {
    d.vy = JUMP;
    d.air = true;
    d.airFor = 0;
    d.doing = random() < 0.5 ? 1 : 2;
    d.trick = (TRICKS.every - TRICKS.sooner * d.skill) * (0.75 + random() * 0.5);
  }
  const ground = groundHeightAt(city, x, z, pose.y);
  if (d.air) {
    d.airFor += dt;
    d.vy -= GRAVITY * dt;
    pose.y += d.vy * dt;
    const turn = Math.min(360, (d.airFor / ((2 * JUMP) / GRAVITY - 0.05)) * 360);
    pose.flip = d.doing === 1 ? Math.round(turn) % 360 : 0;
    pose.roll = d.doing === 2 ? Math.round(turn) % 360 : 0;
    if (pose.y <= ground && d.vy < 0) {
      pose.y = ground;
      d.air = false;
      pose.flip = pose.roll = 0;
      d.doing = 0;
      won = Math.round((TRICKS.points + TRICKS.more * d.skill * (0.6 + random() * 0.8)) / 10) * 10;
    }
  } else {
    // Handed a car up on a bridge: come down gently.
    pose.y = pose.y > ground + 0.3 ? Math.max(ground, pose.y - 14 * dt) : ground;
    pose.flip = pose.roll = 0;
  }
  pose.f = (extra > 0 ? 1 : 0) | (d.air ? 4 : 0);
  return won;
}

export const arrived = (d: Driver) => d.s >= lengthOf(d.path) - 1;
