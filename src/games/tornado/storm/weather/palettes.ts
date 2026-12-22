// Games Hub: each place's own light and sky, all a good deal brighter than the original's storm so little ones find it fun, not frightening.
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { Scene } from "@babylonjs/core/scene";
import type { Look } from "../engine/look";
import type { Effects } from "./effects";
import type { StormSky } from "./sky";
import { STORM } from "./state";

type C3 = [number, number, number];
interface Weather {
  sun: C3; horizonBright: C3; horizonDark: C3; zenith: C3; cloudLight: C3; cloudDark: C3; dust: C3; fog: C3; warm: C3;
  light: string; sunPower: number; ambient: string; ambientPower: number;
}
const GOLD: Weather = {
  sun: [-0.8, 0.5, 0.42], horizonBright: [1.05, 0.82, 0.42], horizonDark: [0.3, 0.42, 0.44], zenith: [0.1, 0.18, 0.24], cloudLight: [0.62, 0.6, 0.52], cloudDark: [0.13, 0.17, 0.2],
  dust: [0.46, 0.36, 0.22], fog: [0.46, 0.46, 0.34], warm: [0.4, 0.3, 0.14], light: "#ffe2a4", sunPower: 3.6, ambient: "#c4dcd8", ambientPower: 1.15,
};
export const WEATHER: Record<"gold" | "teal" | "blue" | "pink" | "night", Weather> = {
  gold: GOLD,
  teal: { ...GOLD, sun: [-0.5, 0.65, -0.55], horizonBright: [0.72, 1.0, 0.92], horizonDark: [0.2, 0.46, 0.5], zenith: [0.06, 0.22, 0.28], cloudLight: [0.52, 0.68, 0.66], cloudDark: [0.09, 0.19, 0.22], fog: [0.34, 0.5, 0.48], warm: [0.2, 0.3, 0.26], light: "#fff4d8", sunPower: 3.8, ambient: "#bfeae6", ambientPower: 1.2 },
  blue: { ...GOLD, sun: [0.7, 0.6, -0.4], horizonBright: [0.86, 0.96, 1.1], horizonDark: [0.26, 0.4, 0.56], zenith: [0.08, 0.17, 0.32], cloudLight: [0.6, 0.66, 0.76], cloudDark: [0.12, 0.17, 0.26], dust: [0.42, 0.4, 0.36], fog: [0.42, 0.5, 0.58], warm: [0.26, 0.26, 0.24], light: "#fff2da", sunPower: 3.8, ambient: "#cfe0f4", ambientPower: 1.2 },
  pink: { ...GOLD, sun: [-0.7, 0.42, -0.6], horizonBright: [1.15, 0.66, 0.56], horizonDark: [0.44, 0.3, 0.5], zenith: [0.16, 0.12, 0.32], cloudLight: [0.78, 0.56, 0.62], cloudDark: [0.2, 0.14, 0.28], dust: [0.5, 0.38, 0.32], fog: [0.54, 0.42, 0.46], warm: [0.42, 0.24, 0.2], light: "#ffd9b8", sunPower: 3.6, ambient: "#ecd2ea", ambientPower: 1.2 },
  night: { ...GOLD, sun: [0.6, 0.5, 0.62], horizonBright: [0.56, 0.5, 0.9], horizonDark: [0.2, 0.22, 0.44], zenith: [0.05, 0.06, 0.18], cloudLight: [0.42, 0.42, 0.62], cloudDark: [0.08, 0.09, 0.2], dust: [0.34, 0.31, 0.36], fog: [0.28, 0.29, 0.44], warm: [0.24, 0.18, 0.32], light: "#e6dcff", sunPower: 3.0, ambient: "#b4bcf0", ambientPower: 1.25 },
};

export function applyWeather(name: keyof typeof WEATHER, look: Look, sky: StormSky, effects: Effects, scene: Scene) {
  const w = WEATHER[name];
  for (const key of ["sun", "horizonBright", "horizonDark", "zenith", "cloudLight", "cloudDark", "dust", "fog", "warm"] as const) STORM[key] = w[key];
  sky.paint();
  look.sun.direction = new Vector3(-w.sun[0], -w.sun[1], -w.sun[2]).normalize();
  look.sun.diffuse = Color3.FromHexString(w.light);
  look.ambient.diffuse = Color3.FromHexString(w.ambient);
  look.ambient.groundColor = Color3.FromHexString("#7d7a60");
  effects.sunBase = w.sunPower;
  effects.ambientBase = w.ambientPower;
  scene.fogColor = new Color3(...w.fog);
}
