// Camera rig. Two framings, eased between:
//
//   follow    behind the ball, looking along the aim — how you line a putt up
//   overview  the whole board, tilted — how you plan one
//
// A hole opens on the overview and eases in, which is both a flourish and the
// only way a maze hole makes sense from behind the ball.

import * as THREE from 'three';
import { H, W, WALL_H, terrainZ } from './course.js';

const FOLLOW_DIST = 205;
const FOLLOW_UP = 122;
const LOOK_AHEAD = 92;

// Games Hub: a near top-down overview is the default view (the whole hole is easy to read and aim at),
// and on a tall screen the board turns so its long side runs up the screen.
const OVER_TILT = (74 * Math.PI) / 180; // from horizontal
const OVER_MARGIN = 40;                 // world units of air around the board

const OVER_EYE = new THREE.Vector3();
const OVER_AIM = new THREE.Vector3(W / 2, H / 2 - 16, 0);

/** Shortest signed way round from a to b. */
function angleDelta(a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export class CameraRig {
  constructor(camera) {
    this.camera = camera;
    this.frameBoard();
    this.yaw = 0;
    this.blend = 1; // 0 = follow, 1 = overview
    this.wantOverview = true;
    this.eye = new THREE.Vector3().copy(OVER_EYE);
    this.aim = new THREE.Vector3().copy(OVER_AIM);
    this.tmpEye = new THREE.Vector3();
    this.tmpAim = new THREE.Vector3();
  }

  /**
   * Place the overview eye so the whole board fits whatever aspect the canvas
   * currently has. Computing this beats a hand-tuned position, which is right
   * for one window shape and wrong for a phone.
   */
  frameBoard() {
    const vFov = (this.camera.fov * Math.PI) / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * this.camera.aspect);
    // Games Hub: on a tall screen, look along +x so the 800-wide board runs up the screen.
    this.tall = this.camera.aspect < 1;
    const across = this.tall ? H : W; // board size across the screen
    const deep = this.tall ? W : H;   // board size up the screen
    const needW = (across / 2 + OVER_MARGIN) / Math.tan(hFov / 2);
    // The board's depth foreshortens with the tilt; its height does not.
    const half = (deep / 2) * Math.sin(OVER_TILT) + OVER_MARGIN + WALL_H * Math.cos(OVER_TILT);
    const needH = half / Math.tan(vFov / 2);
    const dist = Math.max(needW, needH);
    if (this.tall) {
      OVER_AIM.set(W / 2 - 16, H / 2, 0);
      OVER_EYE.set(OVER_AIM.x - Math.cos(OVER_TILT) * dist, H / 2, Math.sin(OVER_TILT) * dist);
    } else {
      OVER_AIM.set(W / 2, H / 2 - 16, 0);
      OVER_EYE.set(W / 2, OVER_AIM.y - Math.cos(OVER_TILT) * dist, Math.sin(OVER_TILT) * dist);
    }
    if (this.blend === 1) { this.eye.copy(OVER_EYE); this.aim.copy(OVER_AIM); }
  }

  /** Snap to the overview without a transition — used when a hole loads. */
  reset() {
    this.blend = 1;
    this.wantOverview = true;
    this.eye.copy(OVER_EYE);
    this.aim.copy(OVER_AIM);
  }

  setOverview(on) { this.wantOverview = on; }
  toggle() { this.wantOverview = !this.wantOverview; }

  /**
   * @param dt      seconds of simulated time
   * @param world   the simulation, for the ball and its turf height
   * @param heading the direction the camera should sit behind
   * @param lockYaw true while the player is dragging: the camera must not chase
   *                the aim it is being used to set, or pointer and camera end
   *                up driving each other
   */
  update(dt, world, heading, lockYaw) {
    const k = 1 - Math.exp(-dt * 3.4); // frame-rate independent easing
    this.blend += (Number(this.wantOverview) - this.blend) * (1 - Math.exp(-dt * 2.6));
    if (!lockYaw) this.yaw += angleDelta(this.yaw, heading) * k;

    const b = world.ball;
    const bz = terrainZ(world.hole, b.x, b.y);
    const cos = Math.cos(this.yaw);
    const sin = Math.sin(this.yaw);

    this.tmpEye.set(b.x - cos * FOLLOW_DIST, b.y - sin * FOLLOW_DIST, bz + FOLLOW_UP);
    this.tmpAim.set(b.x + cos * LOOK_AHEAD, b.y + sin * LOOK_AHEAD, bz + 14);

    const s = this.blend * this.blend * (3 - 2 * this.blend); // smoothstep
    this.tmpEye.lerp(OVER_EYE, s);
    this.tmpAim.lerp(OVER_AIM, s);

    this.eye.lerp(this.tmpEye, k);
    this.aim.lerp(this.tmpAim, k);
    this.camera.position.copy(this.eye);
    this.camera.lookAt(this.aim);
  }

  get isOverview() { return this.blend > 0.5; }
}
