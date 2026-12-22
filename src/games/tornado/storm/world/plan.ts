// Games Hub: what a place is, in metres (x east, z north). The ground painter, the roads, the crops and the buildings all read it. The
// original has one county; here each of the six places (../places/) has its own plan.
import type { Builder } from "./builder";

export const HALF = 330;

export type Crop = "corn" | "wheat" | "soy" | "plowed" | "pasture";
/** x0, z0, x1, z1 */
export type Rect = [number, number, number, number];

export interface Road {
  a: [number, number];
  b: [number, number];
  width: number;
  kind: "highway" | "street" | "dirt";
}
export type Tone = "gravel" | "dirt" | "lawn" | "paved" | "sand" | "mown";
export type Water = { r: Rect } | { x: number; z: number; rx: number; rz: number };

export interface Plan {
  fields: { r: Rect; crop: Crop; angle: number }[];
  roads: Road[];
  /** Bare yards, lawns and paving. */
  yards: { r: Rect; tone: Tone }[];
  water: Water[];
  /** Footpaths and wharves: x0, z0, x1, z1 and a colour. */
  walks: [number, number, number, number, string?][];
  /** The far country's fields (none: just the base colour). */
  far: Crop[];
  base: string;
  /** Where the twister starts, and the way the camera looks (radians). */
  start: { x: number; z: number; yaw: number };
  sky: "gold" | "teal" | "blue" | "pink" | "night";
  build(b: Builder): void;
}

/** Is this spot in the water? */
export function wet(plan: Pick<Plan, "water">, x: number, z: number, edge = 0) {
  return plan.water.some((w) => ("r" in w ? x > w.r[0] - edge && x < w.r[2] + edge && z > w.r[1] - edge && z < w.r[3] + edge : ((x - w.x) / (w.rx * 1.1 + edge)) ** 2 + ((z - w.z) / (w.rz * 1.1 + edge)) ** 2 < 1));
}
