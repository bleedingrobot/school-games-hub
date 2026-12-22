// Big City: blocks of towers, buses and shops round a park, and the Sky Tower over all of it.
import { apartments, bus, kiosk, skyTower, stall, tent, tower } from "../world/extras";
import type { Plan, Road } from "../world/plan";
import * as P from "../world/props";
import { petrolStation, shop } from "../world/town";
import { hash } from "../weather/noise";
import { PI, litter, trafficX, trafficZ, woods } from "./common";

const LINES = [-210, -105, 0, 105, 210];
const roads: Road[] = [
  ...LINES.map((v): Road => ({ a: [-(v === 0 ? 1400 : 290), v], b: [v === 0 ? 1400 : 290, v], width: v === 0 ? 11 : 8, kind: v === 0 ? "highway" : "street" })),
  ...LINES.map((v): Road => ({ a: [v, -(v === 0 ? 1400 : 290)], b: [v, v === 0 ? 1400 : 290], width: v === 0 ? 11 : 8, kind: v === 0 ? "highway" : "street" })),
];
const PAINT = ["#d9c3a0", "#b9cbd6", "#e3a98a", "#c9d6b4", "#d6d2c8", "#e6c26e", "#a9b7d6"];

export const city: Plan = {
  base: "#8fa765",
  sky: "night",
  start: { x: -262, z: -262, yaw: PI / 4 },
  far: ["pasture"],
  water: [{ x: 52, z: 52, rx: 20, rz: 14 }],
  walks: LINES.flatMap((v): Plan["walks"] => [[-290, v + 6, 290, v + 8.4], [-290, v - 8.4, 290, v - 6], [v + 6, -290, v + 8.4, 290], [v - 8.4, -290, v - 6, 290]]),
  roads,
  fields: [],
  yards: [
    { r: [-290, -290, 290, 290], tone: "paved" },
    { r: [10, 10, 95, 95], tone: "mown" },
    { r: [-290, -290, -220, -220], tone: "lawn" },
    { r: [220, 220, 290, 290], tone: "lawn" },
    { r: [-95, 115, -10, 200], tone: "mown" },
  ],
  build(b) {
    skyTower(b, -52, 52);
    let n = 0;
    const cells = [-157, -52, 52, 157];
    for (const cx of cells)
      for (const cz of cells) {
        n++;
        if (cx === -52 && cz === 52) continue; // the Sky Tower's own square
        if (cx === 52 && cz === 52) continue; // the park
        if (cx === -52 && cz === 157) continue; // the playing field
        const near = Math.hypot(cx + 52, cz - 52) < 130;
        const at: [number, number][] = [[-24, -24], [24, -24], [-24, 24], [24, 24]];
        at.forEach(([dx, dz], k) => {
          const r = hash(n, k, 3);
          const x = cx + dx;
          const z = cz + dz;
          if (k === (n % 4) || (!near && k === ((n + 2) % 4))) {
            if (r > 0.5) apartments(b, x, z, r > 0.75 ? PI : 0, n + k);
            else {
              shop(b, x - 11, z, dz < 0 ? PI : 0, n + k);
              shop(b, x + 9, z, dz < 0 ? PI : 0, n + k + 3);
            }
          } else {
            const floors = near ? 7 + Math.floor(r * 6) : 4 + Math.floor(r * 4);
            const big = floors > 8;
            tower(b, big ? "Skyscraper" : "Office block", x, z, 15 + r * 6, 14 + hash(n, k) * 5, floors, PAINT[(n + k) % PAINT.length], big ? 3.1 : 2.35 + floors * 0.04, n + k);
          }
        });
      }
    // Shops and small blocks round the edge, where a new twister starts.
    for (let i = 0; i < 12; i++) {
      if (i % 4 !== 2) shop(b, -196 + i * 34, -224, PI, i);
      if (i % 4 !== 1) shop(b, -224, -196 + i * 34, -PI / 2, i + 4);
      if (i % 3) shop(b, -190 + i * 34, 224, 0, i + 2);
      if (i % 3 !== 1) shop(b, 224, -190 + i * 34, PI / 2, i + 6);
    }
    petrolStation(b, -240, -240, PI / 4);
    petrolStation(b, 256, 60, PI / 2);
    for (const v of LINES) {
      for (let i = 0; i < 12; i++) {
        const u = -272 + i * 50 + hash(i, v) * 12;
        if (LINES.some((l) => Math.abs(l - u) < 14)) continue;
        if (v !== 0) {
          P.car(b, u, v + 2.2, PI / 2, i + v);
          if (i % 2) P.car(b, v - 2.2, u, 0, i + v + 3);
        }
        P.lamp(b, u, v + 7.2, 0);
        if (i % 2 === 0) P.bin(b, u + 5, v - 7.4, "#4a4d4f");
        if (i % 2) P.tree(b, v + 7.4, u + 6, 5.5);
      }
    }
    for (let i = 0; i < 8; i++) bus(b, -240 + i * 66, -2.6, -PI / 2, i);
    for (let i = 0; i < 6; i++) bus(b, 2.6, -230 + i * 88, PI, i + 1);
    trafficX(b, 0, [-260, -205, -130, -80, 30, 90, 150, 235], 4);
    trafficZ(b, 0, [-270, -190, -150, -40, 40, 140, 190, 260], 7);
    // The park.
    for (let i = 0; i < 22; i++) {
      const x = 16 + hash(i, 1) * 74;
      const z = 16 + hash(i, 2) * 74;
      if (Math.hypot((x - 52) / 24, (z - 52) / 18) > 1) P.tree(b, x, z, 7 + hash(i, 3) * 4);
    }
    kiosk(b, 24, 60, PI / 2, 1);
    kiosk(b, 80, 40, -PI / 2, 2);
    P.playset(b, 34, 80, 0.4);
    P.playset(b, 70, 78, 1.4);
    litter(b, city, 52, 52, 44, 22, 41, ["bin", "picnic", "bush"]);
    litter(b, city, -52, 157, 40, 22, 42, ["picnic", "bush", "bin"]);
    litter(b, city, -258, -258, 40, 26, 43, ["bin", "bush", "letterbox"]);
    for (let i = 0; i < 12; i++) tent(b, -284 + (i % 4) * 13, -284 + Math.floor(i / 4) * 12, i, i);
    for (let i = 0; i < 6; i++) stall(b, -236 + i * 9, -284, PI, i);
    for (let i = 0; i < 6; i++) stall(b, -284, -236 + i * 9, PI / 2, i + 3);
    P.billboard(b, -250, 14, 0, 1);
    P.billboard(b, 250, -14, PI, 2);
    woods(city, b, [[-305, -300, -305, 300, 13], [305, -300, 305, 300, 13], [-300, 305, 300, 305, 13], [-300, -305, 300, -305, 13]], 0);
  },
};
