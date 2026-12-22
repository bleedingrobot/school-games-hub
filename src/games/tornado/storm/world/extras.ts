// Games Hub: what the five new places are made of (our own work, in the original's way: pieces that hold against so much wind).
import type { Builder } from "./builder";
import { gableRoof, pick, wall } from "./homes";

const TAU = Math.PI * 2;
const BRIGHT = ["#e8443a", "#ffb21f", "#33a8e0", "#5cc04a", "#b36be0", "#ff7fb0", "#2fc4b0"];
export const bright = (i: number) => pick(BRIGHT, i);

export function tent(b: Builder, x: number, z: number, yaw: number, seed: number) {
  const c = bright(seed);
  b.begin("Tent", "loose", x, z, yaw, 0.32, 1800, 9);
  for (const s of [-1, 1]) for (const k of [-1, 1]) b.part("paint", s * 0.95, 1.05, k * 0.9, 0.07, 2.7, 1.78, { c: k > 0 ? c : "#fff4dc", rz: s * 0.72, weight: 0.4 });
  b.part("gable", 0, 0.95, 1.7, 3.3, 1.9, 0.06, { c, weight: 0.3 });
  b.end();
}

export function caravan(b: Builder, x: number, z: number, yaw: number, seed: number) {
  const c = pick(["#fdf6e4", "#f6fbff", "#fff0e6"], seed);
  const stripe = bright(seed + 1);
  b.begin("Caravan", "building", x, z, yaw, 1.05, 38000, 34);
  const o = { c, hold: 0.25, step: 2, y: 0.6 };
  wall(b, "metal", 0, -1.2, 6, 2.1, "x", { ...o, openings: "wdw" });
  wall(b, "metal", 0, 1.2, 6, 2.1, "x", { ...o, openings: "w w" });
  wall(b, "metal", -3, 0, 2.4, 2.1, "z", { ...o, openings: "w" });
  wall(b, "metal", 3, 0, 2.4, 2.1, "z", { ...o, openings: "w" });
  for (const s of [-1, 1]) b.part("paint", 0, 0.95, s * 1.36, 6.1, 0.5, 0.06, { c: stripe, hold: -0.1 });
  for (let i = 0; i < 3; i++) b.part("metal", -2 + i * 2, 2.78, 0, 2, 0.14, 2.7, { c: "#ffffff", tier: 1, hold: -0.15 });
  for (const s of [-1, 1]) b.part("pipe", 0, 0.38, s * 1.1, 0.76, 0.3, 0.76, { c: "#1c1c1c", rx: Math.PI / 2, hold: 0.1 });
  b.end();
}

/** An ice cream kiosk with a big cone on its roof. */
export function kiosk(b: Builder, x: number, z: number, yaw: number, seed: number) {
  const c = bright(seed);
  b.begin("Ice cream kiosk", "building", x, z, yaw, 0.95, 30000, 30);
  const o = { c: "#fff6e6", hold: 0.3, step: 2, y: 0.1 };
  wall(b, "wood", 0, 1.6, 4, 2.5, "x", o);
  wall(b, "wood", -2, 0, 3.2, 2.5, "z", o);
  wall(b, "wood", 2, 0, 3.2, 2.5, "z", o);
  b.part("wood", 0, 0.65, -1.6, 4, 1.1, 0.2, { c, hold: 0.3 });
  for (let i = 0; i < 5; i++) b.part("paint", -1.8 + i * 0.9, 2.75, -1.9, 0.9, 0.08, 1.7, { c: i % 2 ? "#ffffff" : c, rx: -0.25, tier: 1, hold: -0.4 });
  for (let i = 0; i < 2; i++) b.part("paint", -1.05 + i * 2.1, 2.7, 0.2, 2.1, 0.14, 3.2, { c: "#ffffff", tier: 1, hold: -0.1 });
  cone(b, 0, 2.8, 0.3, 1.5, 1, seed);
  b.end();
}

function cone(b: Builder, x: number, y: number, z: number, size: number, tier: number, seed: number) {
  b.part("cone", x, y + size * 0.9, z, size * 0.95, size * 1.8, size * 0.95, { c: "#e0a04a", rx: Math.PI, tier, hold: -0.15 });
  b.part("dome", x, y + size * 2, z, size * 1.25, size * 1.15, size * 1.25, { c: pick(["#ff9fc4", "#fff3d6", "#8a5a3a"], seed), tier: tier + 1, hold: -0.25 });
}

/** The holiday park's boss: an ice cream as tall as a house. */
export function giantIceCream(b: Builder, x: number, z: number) {
  b.begin("Giant ice cream", "building", x, z, 0, 3.05, 1500000, 190);
  b.part("cyl", 0, 0.7, 0, 9, 1.4, 9, { c: "#f3efe6", hold: 99 });
  for (let i = 0; i < 6; i++) b.part("cyl", 0, 2.6 + i * 2.2, 0, 3.4 + i * 1, 2.2, 3.4 + i * 1, { c: i % 2 ? "#d9943c" : "#ecb45e", hold: 0.4 - i * 0.05, tier: i, weight: 5 });
  const scoop = [["#ff9fc4", 0, 10.4, 16.6], ["#fff0cc", 0.6, 8.4, 21], ["#7a4b30", -0.4, 6.6, 24.8]] as const;
  scoop.forEach(([c, dx, d, y], i) => b.part("dome", dx, y, 0, d, d * 0.8, d, { c, hold: 0.05 - i * 0.15, tier: 6 + i, weight: 7 - i }));
  b.part("dome", 0, 28.6, 0, 2, 2, 2, { c: "#e8202a", hold: -0.5, tier: 9, weight: 1.5 });
  b.part("wood", 2.6, 27, 0, 1.2, 7, 1.2, { c: "#8a5a3a", rz: -0.4, hold: -0.5, tier: 9, weight: 2 });
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4;
    const h = (i % 13) / 13;
    b.part("paint", Math.cos(a) * 5.1 * Math.cos(h), 16.6 + h * 4, Math.sin(a) * 5.1 * Math.cos(h), 0.35, 1.2, 0.35, { c: bright(i), rx: a, rz: h, hold: -1, tier: 7, weight: 0.4 });
  }
  b.end();
}

export function giantPumpkin(b: Builder, x: number, z: number) {
  b.begin("Giant pumpkin", "building", x, z, 0, 2.55, 900000, 170);
  b.part("cyl", 0, 0.3, 0, 12, 0.6, 12, { c: "#b08a55", hold: 99 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    b.part("dome", Math.cos(a) * 3.4, 5, Math.sin(a) * 3.4, 5.6, 9, 5.6, { c: i % 2 ? "#f28a1c" : "#e87410", hold: 0.25 - (i % 3) * 0.12, tier: 0, weight: 4.5 });
  }
  b.part("dome", 0, 5, 0, 8, 9.6, 8, { c: "#d9640c", hold: 0.3, tier: 0, weight: 6 });
  b.part("pipe", 0, 10.6, 0, 1.5, 3, 1.5, { c: "#5c8a34", rz: 0.25, tier: 1, hold: -0.2, weight: 2 });
  for (let i = 0; i < 4; i++) b.part("bush", Math.cos(i * 1.7) * 2.2, 9.6, Math.sin(i * 1.7) * 2.2, 2.4, 1.6, 2.4, { c: "#6aa83c", tier: 1, hold: -0.6, weight: 0.5 });
  b.end();
}

/** The town's boss: a toy robot on a stand. */
export function giantRobot(b: Builder, x: number, z: number, yaw: number) {
  b.begin("Giant toy robot", "building", x, z, yaw, 3.5, 2200000, 230);
  b.part("concrete", 0, 0.5, 0, 14, 1, 10, { c: "#9a9a94", hold: 99 });
  for (const s of [-1, 1]) {
    b.part("metal", s * 2.4, 2, -0.6, 3.4, 2, 5, { c: "#3a6ea8", hold: 0.35, weight: 6 });
    b.part("cyl", s * 2.4, 5, 0, 2.2, 4, 2.2, { c: "#c9d2da", hold: 0.3, tier: 1, weight: 4 });
    b.part("dome", s * 5.6, 13, 0, 3, 3, 3, { c: "#ffb21f", hold: 0, tier: 3, weight: 3 });
    b.part("cyl", s * 6.2, 10.2, 0, 1.6, 4.4, 1.6, { c: "#c9d2da", hold: -0.1, tier: 3, weight: 3 });
    b.part("metal", s * 6.2, 7.2, 0, 2.4, 2, 2.4, { c: "#e8443a", hold: -0.2, tier: 3, weight: 3 });
    b.part("windowLit", s * 1.5, 18, -2.6, 1.5, 1.5, 0.5, { hold: -0.4, tier: 5 });
    b.part("pipe", s * 3.3, 17.6, 0, 1.4, 1, 1.4, { c: "#e8443a", rz: Math.PI / 2, hold: -0.4, tier: 5, weight: 1.5 });
  }
  for (const [px, py] of [[-2.2, 9], [2.2, 9], [-2.2, 12.6], [2.2, 12.6]]) b.part("metal", px, py, 0, 4.3, 3.6, 5.4, { c: "#e8443a", hold: 0.15, tier: 2, weight: 6 });
  b.part("paint", 0, 11, -2.9, 5, 3.4, 0.4, { c: "#fff0b8", hold: -0.3, tier: 2, weight: 2 });
  for (let i = 0; i < 3; i++) b.part("dome", -1.5 + i * 1.5, 11, -3.1, 1, 1, 0.6, { c: bright(i + 1), hold: -0.5, tier: 3 });
  b.part("cyl", 0, 15, 0, 2.4, 1.4, 2.4, { c: "#c9d2da", hold: 0, tier: 4, weight: 3 });
  for (const s of [-1, 1]) b.part("metal", s * 1.5, 17.6, 0, 3, 4.2, 4.6, { c: "#3a6ea8", hold: -0.05, tier: 5, weight: 5 });
  b.part("pipe", 0, 21, 0, 0.4, 2.8, 0.4, { c: "#c9d2da", hold: -0.3, tier: 6 });
  b.part("dome", 0, 22.6, 0, 1.6, 1.6, 1.6, { c: "#ffe14a", hold: -0.5, tier: 7 });
  b.end();
}

/** The fair's boss: a bath duck as big as a block of flats. */
export function giantDuck(b: Builder, x: number, z: number, yaw: number) {
  b.begin("Giant duck", "building", x, z, yaw, 3.45, 2400000, 240);
  const y = "#ffd21f";
  b.part("cyl", 0, 0.4, 0, 22, 0.8, 22, { c: "#58c4e6", hold: 99 });
  for (const s of [-1, 1]) for (const k of [-1, 1]) b.part("dome", s * 3.2, 6, k * 3.6, 10, 11, 11, { c: y, hold: 0.25, weight: 8 });
  b.part("dome", 0, 9, 7.6, 6, 6, 7, { c: y, rx: -0.6, hold: 0, tier: 1, weight: 5 });
  for (const s of [-1, 1]) b.part("dome", s * 7.2, 7, 1, 3, 6, 9, { c: "#f7b90f", hold: -0.1, tier: 1, weight: 4 });
  b.part("dome", 0, 15.6, -4.4, 10.4, 10, 10.4, { c: y, hold: 0.05, tier: 1, weight: 8 });
  for (const s of [-1, 1]) {
    b.part("dome", s * 2.5, 17, -8.6, 2.1, 2.5, 1.2, { c: "#ffffff", hold: -0.4, tier: 2, weight: 1 });
    b.part("dome", s * 2.5, 17, -9.1, 1.2, 1.5, 0.8, { c: "#18202a", hold: -0.4, tier: 2, weight: 0.6 });
  }
  b.part("dome", 0, 14.6, -10.2, 5.4, 1.6, 5, { c: "#ff8a1a", hold: -0.2, tier: 2, weight: 3 });
  b.part("dome", 0, 13.5, -9.8, 4.4, 1.2, 4, { c: "#e86f10", hold: -0.2, tier: 2, weight: 2.5 });
  b.end();
}

export function dinghy(b: Builder, x: number, z: number, yaw: number, seed: number) {
  b.begin("Dinghy", "vehicle", x, z, yaw, 0.7, 6000, 16);
  const c = bright(seed);
  for (const s of [-1, 1]) b.part("paint", s * 0.8, 0.45, 0, 0.14, 0.8, 4.2, { c, rz: -s * 0.25, weight: 0.6 });
  b.part("wood", 0, 0.2, 0, 1.4, 0.14, 4, { c: "#c9a36a", weight: 0.7 });
  b.part("pipe", 0, 2.6, 0.3, 0.14, 4.6, 0.14, { c: "#e9e4d6", tier: 1, weight: 0.4 });
  b.part("gable", 0, 2.9, -0.6, 2.4, 3.6, 0.05, { c: seed % 2 ? "#ffffff" : c, ry: Math.PI / 2, tier: 2, hold: -0.2, weight: 0.25 });
  b.end();
}

export function jetty(b: Builder, x: number, z: number, len: number, yaw: number) {
  b.begin("Jetty", "building", x, z, yaw, 1.2, 26000, 22);
  const n = Math.round(len / 2);
  for (let i = 0; i < n; i++) {
    b.part("wood", 0, 0.75, i * 2, 3, 0.16, 1.9, { c: "#b08a58", tier: 1, weight: 0.8 });
    if (i % 3 === 0) for (const s of [-1, 1]) b.part("pipe", s * 1.4, 0.6, i * 2, 0.26, 1.8, 0.26, { c: "#7a5c3a", hold: 0.3 });
  }
  b.end();
}

export function lighthouse(b: Builder, x: number, z: number) {
  b.begin("Lighthouse", "building", x, z, 0, 3.0, 900000, 150);
  b.part("cyl", 0, 0.4, 0, 11, 0.8, 11, { c: "#8f8c86", hold: 99 });
  for (let i = 0; i < 7; i++) b.part("cyl", 0, 2 + i * 2.8, 0, 6.6 - i * 0.42, 2.8, 6.6 - i * 0.42, { c: i % 2 ? "#ffffff" : "#e0392e", hold: 0.45 - i * 0.1, tier: i, weight: 5 });
  b.part("cyl", 0, 21.4, 0, 5.2, 0.4, 5.2, { c: "#3b4248", hold: -0.2, tier: 7, weight: 2 });
  b.part("windowLit", 0, 22.8, 0, 2.4, 2.4, 2.4, { hold: -0.4, tier: 8 });
  b.part("cone", 0, 25, 0, 4, 2.2, 4, { c: "#e0392e", hold: -0.4, tier: 9, weight: 2 });
  b.end();
}

export function dockCrane(b: Builder, x: number, z: number, yaw: number, seed: number) {
  const c = pick(["#ff8a1a", "#33a8e0", "#ffc21f"], seed);
  b.begin("Dock crane", "building", x, z, yaw, 2.95, 1200000, 160);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      b.part("concrete", sx * 6, 0.4, sz * 5, 2, 0.8, 2, { c: "#77756e", hold: 99 });
      for (let k = 0; k < 2; k++) b.part("metal", sx * 6, 5.2 + k * 9, sz * 5, 1.2, 9, 1.2, { c, hold: 0.45 - k * 0.2, tier: k, weight: 5 });
    }
  for (const sz of [-1, 1]) {
    b.part("metal", 0, 10, sz * 5, 12, 0.8, 0.8, { c, hold: 0.1, tier: 1, weight: 3 });
    b.part("metal", 0, 18.6, sz * 5, 13, 1, 1, { c, hold: 0, tier: 2, weight: 4 });
  }
  for (let i = 0; i < 6; i++) b.part("metal", 0, 20, -20 + i * 7, 2.6, 1.4, 7, { c, hold: 0 - Math.abs(i - 3) * 0.05, tier: 3, weight: 4 });
  b.part("window", 0, 17.8, -9, 2.2, 2.2, 2.2, { hold: -0.3, tier: 3, weight: 1.5 });
  b.part("pipe", 0, 25, 0, 0.7, 9, 0.7, { c, hold: -0.1, tier: 4, weight: 2 });
  b.part("pipe", 0, 13.6, -17, 0.16, 11, 0.16, { c: "#2a2a2a", hold: -0.4, tier: 4, weight: 0.5 });
  b.part("metal", 0, 7.6, -17, 1.2, 1.2, 1.2, { c: "#ffe14a", hold: -0.5, tier: 5, weight: 2 });
  b.end();
}

/** The docks' boss: a cargo ship at the wharf, stacked with containers. */
export function cargoShip(b: Builder, x: number, z: number, yaw: number) {
  b.begin("Cargo ship", "building", x, z, yaw, 3.55, 3200000, 300);
  const len = 76;
  for (let i = 0; i < 8; i++)
    for (const s of [-1, 1]) {
      const zz = -len / 2 + (i + 0.5) * (len / 8);
      const tight = i === 7 ? 0.62 : i === 6 ? 0.85 : 1;
      b.part("metal", s * 7 * tight, 3, zz, 0.6, 6, len / 8, { c: "#c8342c", hold: 0.2 + (i % 2) * 0.1, ry: i >= 6 ? s * -0.16 : 0, weight: 7 });
      b.part("paint", s * 7.05 * tight, 6.3, zz, 0.7, 0.7, len / 8, { c: "#ffffff", hold: -0.1, tier: 1, weight: 2 });
    }
  for (let i = 0; i < 8; i++) b.part("metal", 0, 5.4, -len / 2 + (i + 0.5) * (len / 8), i === 7 ? 9 : 13.6, 0.4, len / 8, { c: "#7a4a3c", hold: 0.1, tier: 1, weight: 7 });
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 3; c++)
      for (let h = 0; h < 2 + ((r + c) % 2); h++) b.part("metal", -4.4 + c * 4.4, 7 + h * 2.65, -12 + r * 13, 4, 2.6, 12, { c: bright(r * 3 + c + h), hold: -0.75 - h * 0.15, tier: 2 + h, weight: 3.6 });
  for (let h = 0; h < 4; h++) {
    for (const s of [-1, 1]) b.part("paint", s * 4, 7 + h * 3, -30, 5, 3, 9, { c: "#fbfbf6", hold: 0 - h * 0.12, tier: 2 + h, weight: 4 });
    b.part("window", 0, 7.4 + h * 3, -25.3, 11, 1.2, 0.4, { hold: -0.5, tier: 2 + h });
  }
  b.part("cyl", 0, 21.4, -32, 3.4, 5, 3.4, { c: "#1f8fb0", hold: -0.3, tier: 6, weight: 3 });
  b.end();
}

export function ferrisWheel(b: Builder, x: number, z: number, yaw: number) {
  b.begin("Ferris wheel", "building", x, z, yaw, 2.75, 1600000, 190);
  const R = 15;
  const y = 18.5;
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      b.part("concrete", k * 8, 0.3, s * 3.4, 2.4, 0.6, 2.4, { c: "#8d8b85", hold: 99 });
      b.part("pipe", k * 4, y / 2, s * 3.4, 0.9, y * 1.09, 0.9, { c: "#ffffff", rz: k * 0.41, hold: 0.5, weight: 5 });
    }
    for (let i = 0; i < 16; i++) {
      const a = ((i + 0.5) / 16) * TAU;
      b.part("metal", Math.cos(a) * R, y + Math.sin(a) * R, s * 2, 0.5, (TAU * R) / 16 + 0.3, 0.5, { c: i % 2 ? "#ff5a8a" : "#ffb21f", rz: a, hold: 0.05, tier: 2, weight: 1.6 });
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      b.part("pipe", Math.cos(a) * R * 0.5, y + Math.sin(a) * R * 0.5, s * 2, 0.3, R, 0.3, { c: "#f3f3ee", rz: a - Math.PI / 2, hold: 0.15, tier: 1, weight: 1.4 });
    }
  }
  b.part("pipe", 0, y, 0, 2.4, 7.6, 2.4, { c: "#33a8e0", rx: Math.PI / 2, hold: 0.4, tier: 1, weight: 5 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const px = Math.cos(a) * R;
    const py = y + Math.sin(a) * R - 1.4;
    b.part("paint", px, py, 0, 2.4, 1.5, 2.8, { c: bright(i), hold: -0.45, tier: 3, weight: 1.6 });
    b.part("cone", px, py + 2.1, 0, 3, 1.1, 3, { c: "#ffffff", hold: -0.6, tier: 3, weight: 0.6 });
  }
  b.end();
}

/** A run of roller coaster track through points [x, y, z]; each stretch is its own structure. */
export function coaster(b: Builder, points: [number, number, number][], c: string) {
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0, z0] = points[i];
    const [x1, y1, z1] = points[i + 1];
    const mx = (x0 + x1) / 2;
    const mz = (z0 + z1) / 2;
    const flat = Math.hypot(x1 - x0, z1 - z0);
    const yaw = Math.atan2(x1 - x0, z1 - z0);
    const rise = -Math.atan2(y1 - y0, flat);
    const len = Math.hypot(flat, y1 - y0) + 0.5;
    b.begin("Roller coaster", "building", mx, mz, yaw, 2.15, 90000, 60);
    const my = (y0 + y1) / 2;
    for (const s of [-1, 1]) b.part("pipe", s * 0.9, my, 0, 0.34, len, 0.34, { c, rx: rise + Math.PI / 2, tier: 1, hold: 0, weight: 1.8 });
    for (let k = 0; k < 4; k++) {
      const f = (k + 0.5) / 4 - 0.5;
      b.part("paint", 0, my + (y1 - y0) * f, f * flat, 2, 0.16, 0.4, { c: "#ffffff", tier: 2, hold: -0.4, weight: 0.4 });
    }
    for (const f of [-0.25, 0.25]) {
      const h = my + (y1 - y0) * f;
      for (const s of [-1, 1]) b.part("pipe", s * 1.2, h / 2, f * flat, 0.4, h, 0.4, { c: "#e9ecee", hold: 0.3, weight: 1.6 });
    }
    b.end();
  }
}

export function bigTop(b: Builder, x: number, z: number, r: number, c: string) {
  b.begin("Circus tent", "building", x, z, 0, 1.55, 260000, 90);
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * TAU;
    const col = i % 2 ? "#fff6e6" : c;
    const w = (TAU * r) / n + 0.25;
    b.part("paint", Math.sin(a) * r, 2.1, Math.cos(a) * r, w, 4.2, 0.2, { c: col, ry: a, hold: 0.2, weight: 1.2 });
    const slope = Math.atan2(r * 0.62, r);
    const half = r * 0.27;
    b.part("paint", Math.sin(a) * r * 0.76, 4.2 + r * 0.16, Math.cos(a) * r * 0.76, w * 0.88, 0.16, half * 2.1, { c: col, ry: a, rx: slope, tier: 1, hold: 0, weight: 1 });
    b.part("paint", Math.sin(a) * r * 0.28, 4.2 + r * 0.46, Math.cos(a) * r * 0.28, w * 0.46, 0.16, half * 2.1, { c: col, ry: a, rx: slope, tier: 2, hold: -0.1, weight: 0.7 });
  }
  b.part("pipe", 0, (4.2 + r * 0.7) / 2, 0, 0.5, 4.2 + r * 0.7, 0.5, { c: "#c9a36a", hold: 0.4, weight: 3 });
  b.part("dome", 0, 4.8 + r * 0.66, 0, 1.4, 1.4, 1.4, { c: "#ffd21f", tier: 3, hold: -0.4 });
  b.end();
}

export function carousel(b: Builder, x: number, z: number) {
  b.begin("Carousel", "building", x, z, 0, 1.75, 300000, 80);
  b.part("cyl", 0, 0.4, 0, 13, 0.8, 13, { c: "#ff7fb0", hold: 0.6, weight: 5 });
  b.part("cyl", 0, 3.4, 0, 2.6, 5.4, 2.6, { c: "#fff6e6", hold: 0.4, tier: 1, weight: 4 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    const px = Math.cos(a) * 4.8;
    const pz = Math.sin(a) * 4.8;
    b.part("pipe", px, 3.4, pz, 0.14, 5.2, 0.14, { c: "#ffd21f", hold: -0.1, tier: 1 });
    b.part("dome", px, 2.2 + (i % 2) * 0.7, pz, 1, 1, 2, { c: bright(i), ry: -a, hold: -0.4, tier: 1, weight: 0.7 });
  }
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU;
    b.part("paint", Math.sin(a) * 3.6, 7.2, Math.cos(a) * 3.6, 3.3, 0.16, 7.4, { c: i % 2 ? "#ffffff" : "#33a8e0", ry: a, rx: 0.33, hold: -0.2, tier: 2, weight: 0.9 });
  }
  b.part("dome", 0, 9, 0, 1.6, 1.8, 1.6, { c: "#ffd21f", hold: -0.4, tier: 3 });
  b.end();
}

export function stall(b: Builder, x: number, z: number, yaw: number, seed: number) {
  const c = bright(seed);
  b.begin("Fair stall", "building", x, z, yaw, 0.75, 12000, 20);
  b.part("wood", 0, 0.6, -1.2, 4, 1.2, 0.3, { c });
  b.part("wood", 0, 1.4, 1.2, 4, 2.6, 0.12, { c: "#f3dfb4" });
  for (const s of [-1, 1]) for (const k of [-1, 1]) b.part("pipe", s * 1.9, 1.5, k * 1.2, 0.14, 3, 0.14, { c: "#ffffff", hold: 0.15 });
  for (let i = 0; i < 5; i++) b.part("paint", -1.8 + i * 0.9, 3.1, 0, 0.9, 0.1, 3.4, { c: i % 2 ? "#ffffff" : c, rx: -0.16, tier: 1, hold: -0.2 });
  for (let i = 0; i < 4; i++) b.part("dome", -1.4 + i * 0.95, 1.5, -1.1, 0.6, 0.6, 0.6, { c: bright(seed + i + 1), hold: -0.5, weight: 0.2 });
  b.end();
}

export function bouncyCastle(b: Builder, x: number, z: number, yaw: number, seed: number) {
  const c = bright(seed);
  const d = bright(seed + 3);
  b.begin("Bouncy castle", "building", x, z, yaw, 0.85, 30000, 44);
  b.part("paint", 0, 0.6, 0, 8, 1.2, 8, { c, hold: 0.2, weight: 1.4 });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      b.part("cyl", sx * 3.4, 2.6, sz * 3.4, 1.7, 4, 1.7, { c: d, tier: 1, weight: 0.8 });
      b.part("cone", sx * 3.4, 5.5, sz * 3.4, 2.2, 1.9, 2.2, { c, tier: 2, hold: -0.1, weight: 0.5 });
    }
  for (const s of [-1, 1]) b.part("paint", s * 3.6, 2, 0, 0.8, 2.4, 5.4, { c, tier: 1, weight: 0.9 });
  b.part("paint", 0, 2, 3.6, 5.4, 2.4, 0.8, { c, tier: 1, weight: 0.9 });
  b.end();
}

/** A tower of `floors` floors: each floor is walls, a band of windows and a slab, so it comes down from the top. */
export function tower(b: Builder, name: string, x: number, z: number, w: number, d: number, floors: number, c: string, hold: number, seed: number) {
  const h = 3.6;
  b.begin(name, "building", x, z, 0, hold, 130000 * floors, 40 + floors * 9);
  b.part("concrete", 0, 0.12, 0, w + 1.4, 0.26, d + 1.4, { c: "#9b9a94", hold: 99 });
  const drop = Math.min(0.1, 0.7 / floors);
  for (let i = 0; i < floors; i++) {
    const y = 0.2 + i * h;
    const o = { tier: i, hold: 0.35 - i * drop };
    const glass = (i + seed) % 3 === 0 ? "windowLit" : "window";
    for (const s of [-1, 1]) {
      b.part("concrete", 0, y + h / 2, (s * d) / 2, w, h, 0.35, { c, ...o });
      b.part("concrete", (s * w) / 2, y + h / 2, 0, 0.35, h, d, { c, ...o });
      const n = w > 13 ? 3 : 2;
      for (let k = 0; k < n; k++) b.part(glass, -w / 2 + (k + 0.5) * (w / n), y + h * 0.55, s * (d / 2 + 0.12), (w / n) * 0.72, h * 0.55, 0.3, { tier: i, hold: o.hold - 0.3, weight: 0.8 });
      b.part(glass, s * (w / 2 + 0.12), y + h * 0.55, 0, 0.3, h * 0.55, d * 0.7, { tier: i, hold: o.hold - 0.3, weight: 0.9 });
    }
    if (i % 2 === 1) b.part("concrete", 0, y + 0.1, 0, w - 0.6, 0.3, d - 0.6, { c: "#a9a7a0", ...o, weight: 5 });
  }
  const top = 0.2 + floors * h;
  b.part("concrete", 0, top + 0.15, 0, w + 0.5, 0.4, d + 0.5, { c: "#8f8d87", tier: floors, hold: -0.35, weight: 4 });
  b.part("metal", w * 0.2, top + 1.2, d * 0.1, 2.6, 1.8, 2.4, { c: "#c3c8c8", tier: floors + 1, hold: -0.6 });
  if (seed % 2) b.part("cyl", -w * 0.24, top + 1.6, -d * 0.2, 2.6, 2.6, 2.6, { c: bright(seed), tier: floors + 1, hold: -0.6, weight: 2 });
  b.end();
}

/** The city's boss. */
export function skyTower(b: Builder, x: number, z: number) {
  b.begin("Sky Tower", "building", x, z, 0, 3.95, 5000000, 400);
  b.part("concrete", 0, 0.4, 0, 20, 0.8, 20, { c: "#9b9a94", hold: 99 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    b.part("concrete", Math.cos(a) * 5, 4.6, Math.sin(a) * 5, 1.2, 9, 1.2, { c: "#d9d6cc", rz: Math.cos(a) * 0.35, rx: -Math.sin(a) * 0.35, hold: 0.2, weight: 4 });
  }
  for (let i = 0; i < 12; i++) b.part("cyl", 0, 3 + i * 5, 0, 5.4 - i * 0.14, 5, 5.4 - i * 0.14, { c: i % 2 ? "#e9e5da" : "#dcd7ca", hold: 0.3 - i * 0.03, tier: i, weight: 7 });
  b.part("cyl", 0, 63.4, 0, 9, 1.6, 9, { c: "#b9c4cc", hold: -0.1, tier: 12, weight: 6 });
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU;
    b.part("windowLit", Math.sin(a) * 6.4, 66, Math.cos(a) * 6.4, 3.4, 3.4, 0.4, { ry: a, hold: -0.35, tier: 13, weight: 1.4 });
    b.part("paint", Math.sin(a) * 6.2, 69, Math.cos(a) * 6.2, 3.3, 2.2, 0.4, { c: i % 2 ? "#33a8e0" : "#ffffff", ry: a, hold: -0.3, tier: 14, weight: 1.4 });
  }
  b.part("cyl", 0, 67, 0, 11, 7, 11, { c: "#5a6a78", hold: -0.1, tier: 13, weight: 8 });
  b.part("cone", 0, 73, 0, 12, 3.4, 12, { c: "#e8443a", hold: -0.2, tier: 15, weight: 5 });
  for (let i = 0; i < 4; i++) b.part("pipe", 0, 77 + i * 5, 0, 1.5 - i * 0.3, 5, 1.5 - i * 0.3, { c: i % 2 ? "#ffffff" : "#e8443a", hold: -0.3 - i * 0.08, tier: 16 + i, weight: 2 });
  b.end();
}

export function bus(b: Builder, x: number, z: number, yaw: number, seed: number) {
  const c = pick(["#ffc21f", "#33a8e0", "#5cc04a"], seed);
  b.begin("Bus", "vehicle", x, z, yaw, 1.95, 160000, 60);
  for (const k of [-1, 1]) {
    b.part("paint", 0, 1.15, k * 2.5, 2.5, 1.5, 5, { c, weight: 2.6 });
    b.part("window", 0, 2.4, k * 2.5, 2.4, 1.1, 4.9, { hold: -0.1, weight: 1.6 });
    b.part("paint", 0, 3.1, k * 2.5, 2.5, 0.35, 5, { c: "#ffffff", hold: -0.1, tier: 1, weight: 1.4 });
    for (const s of [-1, 1]) b.part("pipe", s * 1.1, 0.5, k * 3.2, 1, 0.35, 1, { c: "#1b1b1b", rz: Math.PI / 2, hold: 0.1 });
  }
  b.end();
}

/** The golden ute: it drives off, and a storm has to catch it. */
export function goldenUte(b: Builder, x: number, z: number, yaw: number) {
  b.begin("Golden ute", "vehicle", x, z, yaw, 0.45, 400000, 36);
  b.part("pickup", 0, 1.1, 0, 1.25, 1.25, 1.25, { c: "#ffc400", weight: 1.4 });
  b.part("dome", 0, 2.7, 0.1, 0.9, 0.7, 0.9, { c: "#ff7a1a", tier: 1, hold: -0.05, weight: 0.4 });
  b.end();
}

export function beachUmbrella(b: Builder, x: number, z: number, seed: number) {
  b.begin("Beach umbrella", "loose", x, z, seed, 0.25, 250, 5);
  b.part("pipe", 0, 1.1, 0, 0.08, 2.2, 0.08, { c: "#ffffff", weight: 0.25 });
  b.part("cone", 0, 2.3, 0, 2.8, 0.7, 2.8, { c: bright(seed), tier: 1, weight: 0.3 });
  b.end();
}

export function apartments(b: Builder, x: number, z: number, yaw: number, seed: number) {
  const w = 16, d = 11, h = 9;
  const c = pick(["#e88a6a", "#f0c46a", "#8fc4d8", "#b8d08a"], seed);
  b.begin("Flats", "building", x, z, yaw, 2.6, 520000, 90);
  b.part("concrete", 0, 0.1, 0, w + 0.6, 0.24, d + 0.6, { c: "#8d8b85", hold: 99 });
  for (let s = 0; s < 3; s++) {
    const o = { c, y: 0.2 + s * 3, hold: 0.4 - s * 0.2, tier: s, lit: (seed + s) % 3, step: 3.2 };
    wall(b, "brick", 0, -d / 2, w, 3, "x", { ...o, openings: s ? "wwwww" : "wwdww" });
    wall(b, "brick", 0, d / 2, w, 3, "x", { ...o, openings: "wwwww" });
    wall(b, "brick", -w / 2, 0, d, 3, "z", { ...o, openings: "w w" });
    wall(b, "brick", w / 2, 0, d, 3, "z", { ...o, openings: "w w" });
  }
  gableRoof(b, "shingle", w, d, h + 0.2, 2.6, 5, pick(["#4f5a68", "#8a4a38"], seed), 3, -0.4);
  b.end();
}
