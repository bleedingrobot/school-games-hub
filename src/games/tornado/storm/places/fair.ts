// The Fun Fair: a big wheel, a roller coaster, the circus tent, stalls, and a bath duck as big as a block of flats.
import { bigTop, bouncyCastle, bright, bus, caravan, carousel, coaster, ferrisWheel, giantDuck, kiosk, stall, tent } from "../world/extras";
import type { Plan } from "../world/plan";
import * as P from "../world/props";
import { hash } from "../weather/noise";
import { PI, line, litter, poleRun, trafficX, woods } from "./common";

export const fair: Plan = {
  base: "#79b34e",
  sky: "pink",
  start: { x: 0, z: -230, yaw: 0 },
  far: ["pasture", "wheat", "soy"],
  water: [{ x: -170, z: 150, rx: 62, rz: 50 }],
  walks: [[-4, -160, 4, 220, "#ecd9b0"], [-220, -4, 230, 4, "#ecd9b0"], [-120, 96, 120, 103, "#ecd9b0"], [-120, -96, 120, -89, "#ecd9b0"]],
  roads: [
    { a: [-1400, -290], b: [1400, -290], width: 9, kind: "highway" },
    { a: [0, -290], b: [0, -180], width: 7, kind: "street" },
    { a: [-240, -180], b: [240, -180], width: 6, kind: "street" },
  ],
  fields: [
    { r: [-318, -170, -262, 300], crop: "wheat", angle: 1 },
    { r: [270, -170, 318, 300], crop: "soy", angle: 1 },
    { r: [-240, 262, 240, 318], crop: "pasture", angle: 0 },
  ],
  yards: [
    { r: [-240, -168, 250, 250], tone: "mown" },
    { r: [-240, -274, -20, -192], tone: "gravel" },
    { r: [20, -274, 240, -192], tone: "gravel" },
    { r: [-40, 30, 40, 80], tone: "paved" },
  ],
  build(b) {
    // Stalls down the two main walks.
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) if (i !== 4) stall(b, s * 11, -150 + i * 38, (s * -PI) / 2, i * 2 + (s > 0 ? 1 : 0));
    for (let i = 0; i < 12; i++) for (const s of [-1, 1]) if (Math.abs(i - 5.5) > 1) stall(b, -205 + i * 37, s * 11, s > 0 ? 0 : PI, i + (s > 0 ? 5 : 0));
    ferrisWheel(b, 120, 50, 0.4);
    ferrisWheel(b, -90, 60, -0.5);
    carousel(b, -60, -50);
    carousel(b, 60, 60);
    bigTop(b, 80, -56, 17, "#e8443a");
    bigTop(b, 140, -40, 12, "#33a8e0");
    bigTop(b, -140, -50, 14, "#ffb21f");
    const loop: [number, number, number][] = [];
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * PI * 2;
      loop.push([150 + Math.cos(a) * 74, 8 + Math.sin(a * 3) * 5.5 + Math.cos(a * 2) * 2, 168 + Math.sin(a) * 52]);
    }
    coaster(b, loop, "#e8443a");
    const small: [number, number, number][] = [];
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * PI * 2;
      small.push([-60 + Math.cos(a) * 34, 5 + Math.sin(a * 2) * 2.6, 200 + Math.sin(a) * 26]);
    }
    coaster(b, small, "#33a8e0");
    giantDuck(b, -170, 150, 2.4);
    for (let i = 0; i < 7; i++) bouncyCastle(b, -210 + i * 15 + (i > 3 ? 230 : 0), 40 + (i % 2) * 18 - (i > 3 ? 6 : 0), i, i);
    for (let i = 0; i < 4; i++) kiosk(b, [-30, 30, -30, 30][i], [-110, -110, 118, 118][i], i > 1 ? 0 : PI, i);
    // The car park and the fair folk's caravans.
    for (const s of [-1, 1])
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 14; i++) if (hash(i, r, s) > 0.3) P.car(b, s * (36 + i * 13), -264 + r * 20, r % 2 ? 0 : PI, i + r * 5);
    for (let i = 0; i < 5; i++) bus(b, 40 + i * 20, -188, PI / 2, i);
    for (let i = 0; i < 10; i++) caravan(b, -225 + i * 15, -130 - (i % 2) * 16, i * 0.4, i);
    for (let i = 0; i < 10; i++) tent(b, 70 + i * 16, -118 - (i % 2) * 18, i, i);
    for (let i = 0; i < 14; i++) P.lamp(b, i % 2 ? 6 : -6, -150 + i * 26, i % 2 ? PI / 2 : -PI / 2);
    for (let i = 0; i < 60; i++) balloon(b, -200 + hash(i, 1) * 410, -120 + hash(i, 2) * 350, i);
    litter(b, fair, 0, -230, 45, 18, 31, ["bin", "bush", "picnic"]);
    litter(b, fair, 0, -60, 100, 30, 32, ["bin", "picnic", "bush"]);
    litter(b, fair, 100, 100, 110, 26, 33, ["bin", "picnic"]);
    poleRun(b, line(-300, 300, 40).map((x) => [x, -280]), PI / 2);
    trafficX(b, -290, [-270, -190, -110, -30, 60, 140, 220, 300]);
    P.sign(b, 12, -276, 0, "#d63d80");
    P.billboard(b, -80, -276, 0.1, 0);
    P.billboard(b, 90, -276, -0.1, 1);
    P.fence(b, -246, -172, -12, -172, "board");
    P.fence(b, 12, -172, 256, -172, "board");
    woods(fair, b, [[-252, -160, -252, 250, 12], [260, -160, 260, 250, 12], [-240, 256, 240, 256, 13]], 30);
  },
};

function balloon(b: Parameters<Plan["build"]>[0], x: number, z: number, i: number) {
  b.begin("Balloons", "loose", x, z, i, 0.2, 150, 3);
  for (let k = 0; k < 3; k++) b.part("dome", (k - 1) * 0.5, 2.4 + (k % 2) * 0.4, 0, 0.7, 0.85, 0.7, { c: bright(i + k), weight: 0.2 });
  b.part("pipe", 0, 1.1, 0, 0.04, 2.2, 0.04, { c: "#ffffff", weight: 0.2 });
  b.end();
}
