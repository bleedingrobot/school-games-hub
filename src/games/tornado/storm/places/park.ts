// Lakeside Holiday Park: caravans, cabins and tents round a lake, with a lighthouse and an ice cream as tall as a house.
import { beachUmbrella, caravan, dinghy, giantIceCream, jetty, kiosk, lighthouse, tent } from "../world/extras";
import { house, shed, trailer } from "../world/homes";
import type { Plan } from "../world/plan";
import * as P from "../world/props";
import { shop } from "../world/town";
import { hash } from "../weather/noise";
import { PI, line, litter, poleRun, trafficX, woods } from "./common";

const LAKE = { x: 40, z: 130, rx: 150, rz: 92 };

export const park: Plan = {
  base: "#7fae52",
  sky: "teal",
  start: { x: -230, z: -210, yaw: PI / 4 },
  far: ["pasture", "soy", "pasture"],
  water: [LAKE],
  walks: [[-160, -26, 220, -22, "#e2cfa0"]],
  roads: [
    { a: [-1400, -290], b: [1400, -290], width: 9, kind: "highway" },
    { a: [-40, -290], b: [-40, -40], width: 6, kind: "street" },
    { a: [-260, -170], b: [250, -170], width: 5.5, kind: "street" },
    { a: [-260, -80], b: [250, -80], width: 5.5, kind: "street" },
    { a: [-260, -170], b: [-260, 240], width: 5, kind: "dirt" },
  ],
  fields: [
    { r: [60, -270, 318, -205], crop: "pasture", angle: 0 },
    { r: [-318, 250, -60, 318], crop: "wheat", angle: 0 },
  ],
  yards: [
    { r: [-250, -200, 250, -50], tone: "mown" },
    { r: [-140, 10, 230, 60], tone: "sand" },
    { r: [-150, 30, -110, 230], tone: "sand" },
    { r: [-240, 0, -160, 230], tone: "mown" },
    { r: [-90, -46, 10, -6], tone: "paved" },
    { r: [195, 90, 250, 190], tone: "sand" },
  ],
  build(b) {
    let n = 0;
    for (const [z, side] of [[-170, 1], [-170, -1], [-80, -1], [-80, 1]] as const)
      for (let x = -236; x < 244; x += 21) {
        if (Math.abs(x + 40) < 13) continue;
        const pz = z + side * 12;
        if (n % 3 === 2) trailer(b, x + hash(x, z) * 2, pz, side > 0 ? 0 : PI, n);
        else caravan(b, x + hash(x, z) * 2, pz, (side > 0 ? 0 : PI) + (hash(x, z, 2) - 0.5) * 0.3, n);
        if (n % 2) P.car(b, x + 9, z + side * 9, hash(n, 3) > 0.5 ? 0 : PI, n + 2);
        if (n % 3 === 0) P.picnic(b, x + 8, z + side * 17, n);
        if (n % 4 === 1) P.bin(b, x - 8, z + side * 5, "#2f5d73");
        if (n % 5 === 0) P.tree(b, x + 10, z + side * 20, 7);
        n++;
      }
    // The tent field by the west shore.
    for (let i = 0; i < 30; i++) tent(b, -232 + (i % 5) * 16 + hash(i, 1) * 4, 14 + Math.floor(i / 5) * 34 + hash(i, 2) * 6, hash(i, 3) * 6, i);
    for (let i = 0; i < 10; i++) P.picnic(b, -224 + (i % 5) * 16, 32 + Math.floor(i / 5) * 68, i);
    for (let i = 0; i < 22; i++) beachUmbrella(b, -100 + i * 13 + hash(i, 5) * 4, 20 + hash(i, 6) * 16, i);
    for (let i = 0; i < 4; i++) kiosk(b, -96 + i * 70, 2, 0, i);
    jetty(b, -20, 38, 40, 0);
    jetty(b, 60, 36, 44, 0);
    jetty(b, 130, 46, 36, 0);
    for (let i = 0; i < 20; i++) dinghy(b, -60 + (i % 7) * 34 + hash(i, 7) * 10, 82 + Math.floor(i / 7) * 34 + hash(i, 8) * 10, hash(i, 9) * 6, i);
    lighthouse(b, 222, 140);
    giantIceCream(b, -20, 254);
    for (let i = 0; i < 4; i++) shop(b, -80 + i * 22 + (i > 1 ? 12 : 0), -28, PI, i + 5);
    for (let i = 0; i < 5; i++) house(b, -150 + i * 70, 262 + (i % 2) * 12 + (i === 2 ? 40 : 0), PI, i + 3);
    shed(b, 170, 20, 0, "#7d8577");
    shed(b, -140, -36, 0.2);
    P.playset(b, 20, -30, 0.4);
    P.playset(b, 34, -34, 1.4);
    P.playset(b, -206, 236, 1);
    litter(b, park, -230, -230, 50, 22, 11, ["bin", "bush", "picnic", "letterbox"]);
    litter(b, park, 60, -40, 60, 14, 12, ["bin", "bush", "picnic"]);
    poleRun(b, line(-300, 300, 40).map((x) => [x, -280]), PI / 2);
    poleRun(b, line(-240, 240, 40).filter((x) => Math.abs(x + 40) > 12).map((x) => [x, -125]), PI / 2);
    trafficX(b, -290, [-270, -190, -110, 30, 110, 200, 280]);
    P.truck(b, 70, -287.6, PI / 2, 2);
    P.sign(b, -50, -276, 0, "#1f8fb0");
    P.billboard(b, -120, -274, 0.1, 1);
    P.fence(b, -262, -210, -52, -210, "board");
    P.fence(b, -28, -210, 254, -210, "board");
    woods(park, b, [[-300, -260, -300, 230, 12, "pine"], [274, -200, 274, 300, 11, "pine"], [-120, 292, 240, 300, 12]], 70, "pine");
  },
};
