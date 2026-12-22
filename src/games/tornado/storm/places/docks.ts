// Dockside: the wharf with its cranes and container stacks, a marina, a lighthouse, and the cargo ship.
import { apartments, cargoShip, dinghy, dockCrane, jetty, kiosk, lighthouse } from "../world/extras";
import type { Plan } from "../world/plan";
import * as P from "../world/props";
import { container, shop, silo, tank, warehouse } from "../world/town";
import { hash } from "../weather/noise";
import { PI, line, litter, poleRun, trafficX, trafficZ, woods } from "./common";

export const docks: Plan = {
  base: "#93a368",
  sky: "blue",
  start: { x: -250, z: -240, yaw: PI / 5 },
  far: ["pasture", "plowed"],
  water: [{ r: [-1400, 150, 1400, 1400] }],
  walks: [[-330, 138, 330, 150, "#b9b2a2"], [226, 150, 234, 262, "#a29c8f"]],
  roads: [
    { a: [-1400, 0], b: [1400, 0], width: 9, kind: "highway" },
    { a: [-60, -1400], b: [-60, 0], width: 8, kind: "highway" },
    { a: [-300, -150], b: [300, -150], width: 6.5, kind: "street" },
    { a: [120, -150], b: [120, 130], width: 7, kind: "street" },
    { a: [-200, 0], b: [-200, 134], width: 6, kind: "street" },
  ],
  fields: [
    { r: [-318, -318, -90, -262], crop: "pasture", angle: 0 },
    { r: [-30, -318, 318, -236], crop: "pasture", angle: 0 },
  ],
  yards: [
    { r: [-150, 14, 320, 138], tone: "paved" },
    { r: [-330, 14, -150, 138], tone: "sand" },
    { r: [-310, -230, 300, -14], tone: "lawn" },
    { r: [130, -140, 310, -14], tone: "gravel" },
  ],
  build(b) {
    for (let i = 0; i < 4; i++) dockCrane(b, -110 + i * 90, 122, 0, i);
    cargoShip(b, 30, 164, PI / 2);
    // Container stacks on the wharf.
    let n = 0;
    for (const x0 of [-120, -40, 40, 150, 220])
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++) {
          const x = x0 + c * 14;
          const z = 34 + r * 16;
          container(b, x, z, 0, n);
          if ((r + c) % 2 === 0) container(b, x, z, 0, n + 2, 2.65);
          if ((r * c) % 4 === 1) container(b, x, z, 0, n + 4, 5.3);
          n++;
        }
    warehouse(b, 165, -50, 0, 0);
    warehouse(b, 225, -50, 0, 1);
    warehouse(b, 285, -50, 0, 2);
    warehouse(b, 180, -108, PI, 3);
    warehouse(b, 250, -108, PI, 1);
    for (let i = 0; i < 4; i++) tank(b, 285, 30 + i * 24, 7, 9, i % 2 ? "#b9c4c6" : "#f3e2b0");
    silo(b, 300, -110, 1.1);
    silo(b, 300, -126, 1.1);
    for (let i = 0; i < 6; i++) P.truck(b, -90 + i * 34, 96, PI / 2, i);
    for (let i = 0; i < 6; i++) P.truck(b, 140 + i * 20, -78, 0, i + 1);
    // The marina and its beach.
    for (let i = 0; i < 3; i++) jetty(b, -300 + i * 44, 148, 50, 0);
    for (let i = 0; i < 24; i++) dinghy(b, -310 + (i % 6) * 22 + hash(i, 1) * 5, 160 + Math.floor(i / 6) * 14, (i % 2) * PI, i);
    kiosk(b, -290, 100, 0, 0);
    kiosk(b, -240, 104, 0, 2);
    for (let i = 0; i < 6; i++) P.picnic(b, -310 + i * 18, 70, i);
    lighthouse(b, 230, 262);
    // The port's own little town.
    for (let i = 0; i < 8; i++) if (i !== 4) shop(b, -230 + i * 38, -20, 0, i);
    for (let i = 0; i < 7; i++) if (i !== 4) apartments(b, -270 + i * 52, -128, PI, i);
    for (let i = 0; i < 9; i++) if (i !== 5) apartments(b, -290 + i * 48, -176, 0, i + 2);
    for (let i = 0; i < 14; i++) P.car(b, -280 + i * 22, -139 - (i % 2) * 22, i % 2 ? -PI / 2 : PI / 2, i);
    for (let i = 0; i < 10; i++) P.car(b, -130 + i * 5, 80, i % 2 ? 0 : PI, i + 5);
    for (let i = 0; i < 16; i++) P.lamp(b, -320 + i * 42, 141, PI);
    for (let i = 0; i < 12; i++) P.tree(b, -280 + i * 24, -100 + (i % 3) * 12, 7 + (i % 4));
    P.playset(b, -180, -80, 0.3);
    P.playset(b, -160, -70, 1.3);
    litter(b, docks, -250, -240, 60, 28, 21, ["bin", "bush", "picnic", "letterbox"]);
    litter(b, docks, -240, 60, 60, 20, 22, ["bin", "picnic"]);
    litter(b, docks, 60, -80, 40, 12, 23, ["bin", "bush"]);
    poleRun(b, line(-312, 312, 39).map((x) => [x, 9.5]), PI / 2);
    poleRun(b, line(-300, -24, 39).map((z) => [-51, z]), 0);
    trafficX(b, 0, [-280, -210, -120, -20, 70, 150, 230, 300]);
    trafficZ(b, -60, [-290, -230, -110, -60], 2);
    P.billboard(b, -130, 14, 0.1, 2);
    P.sign(b, -70, -170, 0, "#1f8fb0");
    P.fence(b, 130, -14, 310, -14);
    P.fence(b, 130, -142, 310, -142);
    woods(docks, b, [[-310, -250, -90, -250, 12], [-20, -228, 300, -228, 13]], 40);
  },
};
