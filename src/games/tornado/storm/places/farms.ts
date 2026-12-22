// Farm Valley: five farms round a crossroads, and the giant pumpkin of the show in the middle of its patch.
import { giantPumpkin, stall } from "../world/extras";
import type { Plan } from "../world/plan";
import * as P from "../world/props";
import { hash } from "../weather/noise";
import { PI, farmyard, line, litter, poleRun, trafficX, trafficZ, woods } from "./common";

export const farms: Plan = {
  base: "#8aa04c",
  sky: "gold",
  start: { x: -60, z: -250, yaw: 0 },
  far: ["wheat", "corn", "pasture", "soy", "plowed"],
  water: [{ x: 70, z: -70, rx: 26, rz: 16 }],
  walks: [],
  roads: [
    { a: [-1400, 0], b: [1400, 0], width: 9, kind: "highway" },
    { a: [0, -1400], b: [0, 1400], width: 8, kind: "highway" },
    { a: [-150, -5], b: [-150, -110], width: 4.5, kind: "dirt" },
    { a: [170, -5], b: [170, -150], width: 4.5, kind: "dirt" },
    { a: [-190, 5], b: [-190, 140], width: 4.5, kind: "dirt" },
    { a: [5, 180], b: [110, 180], width: 4.5, kind: "dirt" },
    { a: [-5, -220], b: [-60, -220], width: 4.5, kind: "dirt" },
  ],
  fields: [
    { r: [-318, -318, -110, -210], crop: "corn", angle: 0 },
    { r: [30, -318, 318, -230], crop: "wheat", angle: 1 },
    { r: [-318, -190, -215, -14], crop: "wheat", angle: 0 },
    { r: [-95, -130, -14, -14], crop: "pasture", angle: 0 },
    { r: [14, -40, 120, -14], crop: "soy", angle: 0 },
    { r: [236, -210, 318, -14], crop: "corn", angle: 1 },
    { r: [-130, 14, -14, 110], crop: "wheat", angle: 0 },
    { r: [-318, 14, -250, 318], crop: "soy", angle: 1 },
    { r: [-240, 220, -20, 318], crop: "corn", angle: 0 },
    { r: [14, 14, 150, 120], crop: "plowed", angle: 0 },
    { r: [176, 14, 318, 190], crop: "wheat", angle: 1 },
    { r: [180, 210, 318, 318], crop: "soy", angle: 0 },
  ],
  yards: [
    { r: [-200, -170, -96, -76], tone: "lawn" },
    { r: [-168, -150, -128, -96], tone: "dirt" },
    { r: [120, -200, 224, -104], tone: "lawn" },
    { r: [152, -176, 192, -130], tone: "dirt" },
    { r: [-240, 110, -140, 206], tone: "lawn" },
    { r: [-208, 134, -168, 180], tone: "dirt" },
    { r: [70, 134, 170, 236], tone: "lawn" },
    { r: [-104, -290, -8, -186], tone: "lawn" },
    { r: [-90, 130, -20, 200], tone: "mown" },
  ],
  build(b) {
    farmyard(b, -150, -130, 2);
    farmyard(b, 172, -152, 5, -1);
    farmyard(b, -190, 156, 4);
    farmyard(b, 122, 184, 7, -1);
    farmyard(b, -56, -228, 3);
    giantPumpkin(b, -55, 166);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4;
      const r = 13 + (i % 9) * 2.4;
      P.pumpkin(b, -55 + Math.cos(a) * r, 166 + Math.sin(a) * r, 0.9 + hash(i, 3) * 1.1);
    }
    for (let i = 0; i < 6; i++) stall(b, -88 + i * 13, 134, PI, i);
    for (let i = 0; i < 9; i++) P.car(b, -92 + i * 4, 214, i % 2 ? 0 : PI, i, i % 2 ? "pickup" : "sedan");
    for (let i = 0; i < 4; i++) P.tractor(b, -20 + (i % 2) * 7, 150 + i * 10, i);
    litter(b, farms, -60, -250, 60, 26, 1, ["bale", "bale", "bin", "bush"]);
    litter(b, farms, 100, -260, 50, 14, 2, ["bale"]);
    litter(b, farms, 210, 100, 60, 14, 3, ["bale"]);
    litter(b, farms, -250, 60, 50, 12, 4, ["bale", "bush"]);
    poleRun(b, line(-312, 312, 39).map((x) => [x, 9]), PI / 2);
    poleRun(b, line(-300, -24, 39).map((z) => [8.6, z]), 0);
    for (const [x, z, s] of [[-90, 14, 0], [110, 14, 1], [240, 13, 2]]) P.billboard(b, x, z, 0.1, s);
    for (const x of [-290, -230, -70, 60, 150, 290]) P.sign(b, x, -7.5, PI, x % 4 ? "#2f6b45" : "#b7923f");
    trafficX(b, 0, [-260, -180, -100, -40, 60, 130, 210, 290]);
    trafficZ(b, 0, [-290, -160, -70, 70, 130, 250], 3);
    P.truck(b, 95, 2.4, PI / 2, 1);
    P.truck(b, -220, -2.4, -PI / 2, 2);
    P.fence(b, -96, -136, -14, -136);
    P.fence(b, 14, -44, 120, -44);
    woods(farms, b, [[-206, -200, -206, -20, 11], [230, -220, 230, -20, 12, "pine"], [-240, 212, -110, 212, 11], [160, 20, 160, 128, 12], [-318, 326, 318, 326, 14, "pine"]], 60);
  },
};
