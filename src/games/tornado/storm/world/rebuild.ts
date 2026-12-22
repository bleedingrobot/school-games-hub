// Games Hub: after a storm every piece flies back to where it was built, nearest first, and the toy county is whole again.
import { State, writeMatrix, type Builder, type Piece } from "./builder";

export const REBUILD_SECONDS = 2.6;

export class Rebuild {
  private list: { p: Piece; from: number[]; wait: number }[] = [];
  private t = 0;
  active = false;

  constructor(private builder: Builder) {}

  start(x: number, z: number) {
    this.t = 0;
    this.active = true;
    this.list = [];
    for (const p of this.builder.pieces) {
      if (p.state === State.Standing && p.health === 1) continue;
      const far = Math.min(1, Math.hypot(p.home[0] - x, p.home[2] - z) / 260);
      this.list.push({ p, from: [p.x, Math.max(0, p.y), p.z, p.qx, p.qy, p.qz, p.qw], wait: far * 0.8 + p.tier * 0.03 });
    }
  }

  /** True once everything is home. */
  update(dt: number) {
    if (!this.active) return false;
    this.t += dt;
    for (const { p, from, wait } of this.list) {
      const f = Math.min(1, Math.max(0, (this.t - Math.min(1.2, wait)) / 1.3));
      if (f <= 0) continue;
      const e = f * f * (3 - 2 * f);
      const at = (i: number) => from[i] + (p.home[i] - from[i]) * e;
      const arc = Math.sin(f * Math.PI) * Math.min(26, 3 + Math.hypot(p.home[0] - from[0], p.home[2] - from[2]) * 0.22);
      // The short way round between two turns.
      const s = from[3] * p.home[3] + from[4] * p.home[4] + from[5] * p.home[5] + from[6] * p.home[6] < 0 ? -1 : 1;
      const mix = (i: number) => from[i] * s * (1 - e) + p.home[i] * e;
      const q = [mix(3), mix(4), mix(5), mix(6)];
      const l = 1 / (Math.hypot(q[0], q[1], q[2], q[3]) || 1);
      p.x = at(0);
      p.y = at(1) + arc;
      p.z = at(2);
      p.qx = q[0] * l; p.qy = q[1] * l; p.qz = q[2] * l; p.qw = q[3] * l;
      writeMatrix(p);
    }
    if (this.t < REBUILD_SECONDS) return false;
    this.active = false;
    this.list = [];
    this.builder.reset();
    return true;
  }
}
