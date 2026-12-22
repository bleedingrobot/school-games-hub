// Games Hub: the rules of one storm: its jobs, its clock, and the golden ute's drive. No screen, so the pretend pupils play it too.
import { State, writeMatrix, type Builder, type Structure } from "../world/builder";
import type { Goal, Storm } from "../season";
import type { Damage } from "./damage";
import type { Debris } from "./debris";
import type { Tornado } from "./tornado";

/** Storm points shown for the sim's own numbers. */
export const POINTS = 100;
export const points = (dollars: number) => Math.round(dollars / POINTS);
/** Big Storm: storm points for each of its five stars. */
export const BIG_STARS = [12000, 45000, 120000, 220000, 340000];
export const BIG_SECONDS = 180;

export interface Progress { have: number; need: number; done: boolean; lost?: boolean }

export class Run {
  left: number;
  /** Seconds played. */
  t = 0;
  mainDone = false;
  bonusDone = false;
  bestJuggle = 0;
  toEf5 = 0;
  private count = new Map<string, number>();
  private utes: { s: Structure; leg: number; heading: number }[] = [];

  constructor(readonly storm: Storm | null, extra: number, builder: Builder, private tornado: Tornado, private damage: Damage, private debris: Debris) {
    this.left = (storm?.time ?? BIG_SECONDS) + extra;
    if (storm?.route) this.utes = builder.structures.filter((s) => s.name === "Golden ute").map((s, i) => ({ s, heading: 0, leg: Math.floor((i * storm.route!.length) / (storm.goal.k === "golden" ? storm.goal.n : 1)) + 1 }));
  }

  onDown(s: Structure) {
    this.count.set(s.name, (this.count.get(s.name) ?? 0) + 1);
  }

  private downOf(names: string[]) {
    return names.reduce((n, name) => n + (this.count.get(name) ?? 0), 0);
  }

  progress(g: Goal): Progress {
    const to = (have: number, need: number): Progress => ({ have: Math.min(have, need), need, done: have >= need });
    switch (g.k) {
      case "down": return to(this.downOf(g.what), g.n);
      case "golden": return to(this.downOf(["Golden ute"]), g.n);
      case "score": return to(points(this.damage.dollars), g.n);
      case "ef": return to(this.tornado.ef, g.n);
      case "juggle": return to(this.bestJuggle, g.n);
      case "spare": {
        const lost = this.downOf(g.what) > 0;
        return { have: lost ? 0 : 1, need: 1, done: !lost, lost };
      }
    }
  }

  /** Is this one of the things the jobs want down (or safe)? */
  wants(s: Structure): "down" | "spare" | null {
    if (!this.storm) return null;
    for (const [g, done] of [[this.storm.goal, this.mainDone], [this.storm.bonus, this.bonusDone]] as const) {
      if (g.k === "spare") {
        if (g.what.includes(s.name)) return "spare";
      } else if (!done && ((g.k === "down" && g.what.includes(s.name)) || (g.k === "golden" && s.name === "Golden ute"))) return "down";
    }
    return null;
  }

  /** Returns what happened: the main job just done, the bonus just done, time up. */
  update(dt: number): { main?: boolean; bonus?: boolean; over?: boolean } {
    this.t += dt;
    this.left = Math.max(0, this.left - dt);
    let flying = 0;
    for (const p of this.debris.active) if (p.state === State.Orbit || p.state === State.Loose) flying++;
    this.bestJuggle = Math.max(this.bestJuggle, flying);
    if (!this.toEf5 && this.tornado.ef >= 5) this.toEf5 = this.t;
    this.drive(dt);
    const out: { main?: boolean; bonus?: boolean; over?: boolean } = {};
    if (this.storm) {
      if (!this.mainDone && this.progress(this.storm.goal).done) this.mainDone = out.main = true;
      const { bonus } = this.storm;
      if (bonus.k !== "spare" && !this.bonusDone && this.progress(bonus).done) this.bonusDone = out.bonus = true;
    }
    if (this.left <= 0) out.over = true;
    return out;
  }

  /** Both jobs as they stand at the end. */
  result() {
    if (!this.storm) return { main: true, bonus: false };
    const { bonus } = this.storm;
    return { main: this.mainDone, bonus: bonus.k === "spare" ? this.progress(bonus).done : this.bonusDone };
  }

  /** The golden utes go round their loop, a bit faster in each place. */
  private drive(dt: number) {
    const route = this.storm?.route;
    if (!route) return;
    for (const u of this.utes) {
      if (u.s.lost > 0) continue;
      const [tx, tz] = route[u.leg % route.length];
      const dx = tx - u.s.x;
      const dz = tz - u.s.z;
      const d = Math.hypot(dx, dz);
      if (d < 1.2) {
        u.leg++;
        continue;
      }
      const step = Math.min(d, (9.5 + this.storm!.i * 0.15) * dt);
      const yaw = Math.atan2(dx, dz);
      u.heading += Math.atan2(Math.sin(yaw - u.heading), Math.cos(yaw - u.heading)) * Math.min(1, dt * 6);
      u.s.x += (dx / d) * step;
      u.s.z += (dz / d) * step;
      const half = u.heading / 2;
      for (const p of u.s.pieces) {
        p.home[0] = p.x = u.s.x;
        p.home[2] = p.z = u.s.z;
        p.home[4] = p.qy = Math.sin(half);
        p.home[6] = p.qw = Math.cos(half);
        p.home[3] = p.home[5] = p.qx = p.qz = 0;
        writeMatrix(p);
      }
    }
  }
}
