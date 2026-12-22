// Games Hub: helpers the six places share: rows of poles, traffic, wind breaks, farmyards, loose things for a small storm.
import { hash } from "../weather/noise";
import type { Builder, Structure } from "../world/builder";
import { barn, house, shed } from "../world/homes";
import { HALF, wet, type Plan, type Road } from "../world/plan";
import * as P from "../world/props";
import { farmBin, silo } from "../world/town";

export const PI = Math.PI;
export const line = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

export function poleRun(b: Builder, points: [number, number][], yaw: number) {
  let last: Structure | null = null;
  points.forEach(([x, z], i) => {
    const next = points[i + 1];
    P.pole(b, x, z, yaw);
    const s = b.structures[b.structures.length - 1];
    if (next) {
      const dx = next[0] - x;
      const dz = next[1] - z;
      const span = Math.hypot(dx, dz);
      const along = Math.atan2(dx, dz) - yaw;
      for (const side of [-1, 1])
        for (let k = 0; k < 3; k++) {
          const f = (k + 0.5) / 3;
          const drop = [0.45, 0.85, 0.45][k];
          const tilt = [0.09, 0, -0.09][k];
          b.part("pipe", side * 1.1 + Math.sin(along) * span * f, 8.55 - drop, Math.cos(along) * span * f, 0.05, span / 3 + 0.1, 0.05, { c: "#151718", ry: along, rx: PI / 2 + tilt, weight: 0, hold: -0.15 });
        }
      b.end();
    }
    b.wires.set(s, last);
    last = s;
  });
}

/** Cars on an east-west road at z, or a north-south one at x: they keep left. */
export function trafficX(b: Builder, z: number, xs: number[], seed = 0) {
  xs.forEach((x, i) => {
    const north = i % 2 === 0;
    P.car(b, x, z + (north ? 2.4 : -2.4), north ? PI / 2 : -PI / 2, i + seed);
  });
}
export function trafficZ(b: Builder, x: number, zs: number[], seed = 0) {
  zs.forEach((z, i) => {
    const east = i % 2 === 0;
    P.car(b, x + (east ? 2.4 : -2.4), z, east ? PI : 0, i + seed);
  });
}

export function distanceToRoad(x: number, z: number, r: Road) {
  const dx = r.b[0] - r.a[0];
  const dz = r.b[1] - r.a[1];
  const f = Math.min(1, Math.max(0, ((x - r.a[0]) * dx + (z - r.a[1]) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - r.a[0] - dx * f, z - r.a[1] - dz * f);
}

export const clearOf = (plan: Plan, b: Builder) => (x: number, z: number) =>
  !wet(plan, x, z, 4) && plan.roads.every((r) => distanceToRoad(x, z, r) > r.width / 2 + 3) && b.structures.every((s) => Math.hypot(s.x - x, s.z - z) > s.radius + 3);

/** Rows of trees, then `extra` more anywhere that is clear and not in a crop. Call it last. */
export function woods(plan: Plan, b: Builder, rows: [number, number, number, number, number, ("tree" | "pine")?][], extra: number, kind: "tree" | "pine" = "tree") {
  const clear = clearOf(plan, b);
  for (const [x0, z0, x1, z1, step, k] of rows) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    for (let d = 0; d < len; d += step) {
      const f = d / len;
      const x = x0 + (x1 - x0) * f + (hash(d, x0) - 0.5) * 5;
      const z = z0 + (z1 - z0) * f + (hash(d, z0, 4) - 0.5) * 5;
      if (clear(x, z)) P.tree(b, x, z, 7 + hash(x, z) * 5, k ?? kind);
    }
  }
  for (let i = 0; i < extra; i++) {
    const x = (hash(i, 21) - 0.5) * HALF * 1.9;
    const z = (hash(i, 22) - 0.5) * HALF * 1.9;
    const inField = plan.fields.some(({ r, crop }) => crop !== "pasture" && x > r[0] && x < r[2] && z > r[1] && z < r[3]);
    if (!inField && clear(x, z)) P.tree(b, x, z, 6 + hash(i, 23) * 5, hash(i, 24) > 0.75 ? "pine" : kind);
  }
}

/** Light things a brand new twister can lift: `n` of them within r metres. */
export function litter(b: Builder, plan: Plan, x: number, z: number, r: number, n: number, seed: number, kinds: ("bale" | "bin" | "letterbox" | "bush" | "picnic")[]) {
  for (let i = 0; i < n; i++) {
    const a = hash(i, seed) * 6.283;
    const d = 8 + Math.sqrt(hash(i, seed + 1)) * (r - 8);
    const px = x + Math.cos(a) * d;
    const pz = z + Math.sin(a) * d;
    if (wet(plan, px, pz, 2)) continue;
    const kind = kinds[i % kinds.length];
    if (kind === "bale") P.bale(b, px, pz);
    else if (kind === "bin") P.bin(b, px, pz, ["#39503f", "#2f5d73", "#a33c34"][i % 3]);
    else if (kind === "letterbox") P.letterbox(b, px, pz, a);
    else if (kind === "bush") P.tree(b, px, pz, 1.2 + hash(i, seed + 2) * 0.6, "bush");
    else P.picnic(b, px, pz, a);
  }
}

/** A farmyard: a barn, the house, bins, a shed, a tractor, bales and fences round the edge. */
export function farmyard(b: Builder, x: number, z: number, seed: number, flip = 1) {
  const f = flip;
  barn(b, x, z + 8 * f, seed % 2 ? 0 : PI / 2, seed % 3 !== 1);
  house(b, x + 30 * f, z - 16, PI / 2 * f, seed);
  silo(b, x - 20 * f, z + 16, 0.8);
  farmBin(b, x - 22 * f, z + 2);
  if (seed % 2) farmBin(b, x - 30 * f, z + 2);
  shed(b, x + 12 * f, z + 26, 0.1 * seed, seed % 2 ? "#93816a" : "#7d8577");
  shed(b, x - 14 * f, z - 22, 0.2, "#a3a69c");
  P.tractor(b, x + 6 * f, z - 14, seed);
  P.car(b, x + 18 * f, z - 22, seed * 0.7, seed * 3, "pickup");
  P.windpump(b, x - 34 * f, z - 16);
  for (let i = 0; i < 9; i++) P.bale(b, x - 8 * f + (i % 3) * 3.6, z + 30 + Math.floor(i / 3) * 3.8);
  P.playset(b, x + 40 * f, z + 2, seed);
  P.picnic(b, x + 38 * f, z - 30, seed);
  P.bin(b, x + 22 * f, z - 8);
  P.letterbox(b, x + 24 * f, z - 34, 0);
  P.fence(b, x - 44, z - 38, x + 14, z - 38, "board");
  P.fence(b, x - 44, z - 38, x - 44, z + 44);
  P.fence(b, x - 44, z + 44, x + 44, z + 44);
  for (let i = 0; i < 4; i++) P.tree(b, x + (i % 2 ? 48 : -50), z - 30 + i * 20, 8 + hash(i, seed) * 4);
}
