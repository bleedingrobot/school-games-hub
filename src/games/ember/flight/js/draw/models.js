/** The helicopters, people, animals and everything in the air, all from plain shapes. */
import * as THREE from 'three';
import { GLOW, SOLID, ball, box, cone, glass, hoop, join, light, model, part, tube } from './build.js';

/** Nose towards -z, about 8 metres long. Returns the group with its rotor and tail to spin. */
export function helicopter(h) {
  const g = new THREE.Group();
  const dark = 0x2b2735;
  g.add(model([
    part(ball(1, 3), h.body, [0, 0, 0], [0, 0, 0], [1.75, 1.65, 2.5]),
    part(tube(1.79, 1.79, 0.62, 20), h.stripe, [0, -0.45, 0.1], [0, 0, 0], [0.955, 1, 1.38]),
    part(box(1, 1, 1), h.body, [0, 1.45, 0.5], [0, 0, 0], [1.3, 0.75, 2]),
    part(tube(0.28, 0.62, 4.4, 8), h.body, [0, 0.55, 4.1], [Math.PI / 2, 0, 0]),
    part(tube(0.34, 0.4, 0.5, 8), h.stripe, [0, 0.55, 4.7], [Math.PI / 2, 0, 0]),
    part(box(0.18, 2.1, 1), h.tail, [0, 1.35, 6.3], [-0.38, 0, 0]),
    part(box(2.5, 0.14, 0.7), h.tail, [0, 0.6, 5.6]),
    part(box(0.12, 0.7, 0.6), h.tail, [1.2, 0.75, 5.6]),
    part(box(0.12, 0.7, 0.6), h.tail, [-1.2, 0.75, 5.6]),
    part(tube(0.17, 0.22, 0.9, 8), dark, [0, 2.1, 0.3]),
    part(box(0.12, 0.12, 4), dark, [1.25, -2.15, -0.1]),
    part(box(0.12, 0.12, 4), dark, [-1.25, -2.15, -0.1]),
    ...[[1.1, 1], [-1.1, 1], [1.1, -1.2], [-1.1, -1.2]].map(([x, z]) => part(box(0.1, 0.9, 0.1), dark, [x, -1.75, z], [0, 0, x > 0 ? 0.25 : -0.25])),
    // a white cross on each side and the back door
    ...[1, -1].flatMap((s) => [part(box(0.06, 0.95, 0.3), 0xffffff, [1.68 * s, 0.35, 0.55]), part(box(0.06, 0.3, 0.95), 0xffffff, [1.68 * s, 0.35, 0.55])]),
    part(box(0.7, 0.22, 0.1), 0xffffff, [0, 0.62, 2.35]), part(box(0.22, 0.7, 0.1), 0xffffff, [0, 0.62, 2.37]),
  ]));
  const nose = new THREE.Mesh(ball(1, 3), new THREE.MeshLambertMaterial({ color: 0x9fe4ff, emissive: 0x2a5d78 }));
  nose.scale.set(1.55, 1.3, 1.6); nose.position.set(0, 0.3, -1.15);
  g.add(nose);
  if (h.id === 'shark') g.add(model([part(cone(0.9, 1.7, 4), h.body, [0, 2.3, 1.6], [0.5, 0, 0], [0.3, 1, 1]), ...[-0.8, -0.4, 0, 0.4, 0.8].map((x) => part(cone(0.2, 0.4, 3), 0xffffff, [x, -0.75, -2.45 + Math.abs(x) * 0.35], [Math.PI, 0, 0]))]));
  if (h.id === 'dragon') g.add(model([0, 1, 2, 3].map((i) => part(cone(0.32, 0.85, 4), h.tail, [0, 1.75 - i * 0.28, 1.6 + i * 1.15], [0.4, 0, 0]))));
  if (h.id === 'bumble') g.add(model([part(tube(1.6, 1.6, 0.5, 18), h.stripe, [0, 0.05, 1.35], [Math.PI / 2, 0, 0], [0.93, 1, 0.87]), part(tube(1.6, 1.6, 0.4, 18), h.stripe, [0, 0.05, 0.1], [Math.PI / 2, 0, 0], [1.1, 1, 1.03])]));
  const rotor = new THREE.Group();
  rotor.position.set(0, 2.55, 0.3);
  rotor.add(model([part(box(10.4, 0.07, 0.42), dark), part(box(0.42, 0.07, 10.4), dark), part(ball(0.3, 1), h.stripe)]));
  const disc = new THREE.Mesh(new THREE.CircleGeometry(5.3, 28), glass(0xffffff, 0.12));
  disc.rotation.x = -Math.PI / 2;
  rotor.add(disc);
  const tail = new THREE.Group();
  tail.position.set(0.25, 1.35, 6.5);
  tail.add(model([part(box(0.06, 1.9, 0.2), dark), part(box(0.06, 0.2, 1.9), dark)]));
  g.add(rotor, tail);
  const lamp = new THREE.Mesh(ball(0.16, 1), new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
  lamp.position.set(0, 2.3, 6.7);
  g.add(lamp);
  return { group: g, rotor, tail, lamp };
}

const SKIN = [0xf2c49b, 0xc98d5c, 0x8a5a3a, 0xffd9b8];
const person = (coat, hat, skin, legs = 0x37405c) => [
  part(tube(0.42, 0.62, 1.5, 7), coat, [0, 1.6, 0]),
  part(ball(0.52, 1), skin, [0, 2.8, 0]),
  part(ball(0.56, 1), hat, [0, 3, 0.05], [0, 0, 0], [1, 0.75, 1]),
  part(box(0.32, 0.95, 0.35), legs, [0.25, 0.45, 0]),
  part(box(0.32, 0.95, 0.35), legs, [-0.25, 0.45, 0]),
];
const four = (body, head, face, size, extra = []) => [
  part(ball(1, 1), body, [0, 1.35 * size, 0], [0, 0, 0], [0.8 * size, 0.8 * size, 1.25 * size]),
  part(ball(1, 1), head, [0, 2.1 * size, -1.2 * size], [0, 0, 0], [0.5 * size, 0.52 * size, 0.6 * size]),
  part(box(0.1, 0.1, 0.08), face, [0.2 * size, 2.25 * size, -1.74 * size]), part(box(0.1, 0.1, 0.08), face, [-0.2 * size, 2.25 * size, -1.74 * size]),
  ...[[0.45, 0.7], [-0.45, 0.7], [0.45, -0.7], [-0.45, -0.7]].map(([x, z]) => part(tube(0.14, 0.14, 1, 5), face, [x * size, 0.45 * size, z * size], [0, 0, 0], size)),
  ...extra,
];
const FOLK = {
  hiker: () => person(0xffc21f, 0xe8402c, SKIN[0]),
  skier: () => [...person(0x3da5e8, 0xff6ab0, SKIN[3]), part(box(0.3, 0.1, 3), 0xe8402c, [0.35, 0.05, 0]), part(box(0.3, 0.1, 3), 0xe8402c, [-0.35, 0.05, 0])],
  sailor: () => person(0xff8a2a, 0xffffff, SKIN[1], 0x203a5c),
  scientist: () => person(0xffffff, 0x35c08a, SKIN[2], 0x4a4460),
  sheep: () => four(0xfff8ec, 0x3b3340, 0xffffff, 1, [part(ball(0.6, 1), 0xfff8ec, [0, 2.55, -0.95]), ...[[0.5, 1.9, 0.6], [-0.5, 1.9, -0.3], [0.4, 1.9, -0.5], [-0.4, 1.8, 0.8]].map((p) => part(ball(0.55, 1), 0xfff8ec, p))]),
  goat: () => four(0xe9dcc6, 0xe9dcc6, 0x3b3340, 0.95, [part(cone(0.13, 0.9, 5), 0x8a7a66, [0.22, 2.75, -0.95], [0.5, 0, 0.2]), part(cone(0.13, 0.9, 5), 0x8a7a66, [-0.22, 2.75, -0.95], [0.5, 0, -0.2]), part(cone(0.14, 0.5, 4), 0xffffff, [0, 1.4, -1.6], [Math.PI, 0, 0])]),
  dog: () => four(0xb9773a, 0xb9773a, 0x2b2430, 0.9, [part(box(0.2, 0.6, 0.35), 0x7a4a22, [0.5, 1.85, -1.05]), part(box(0.2, 0.6, 0.35), 0x7a4a22, [-0.5, 1.85, -1.05]), part(tube(0.1, 0.14, 0.9, 5), 0xb9773a, [0, 1.8, 1.25], [0.6, 0, 0]), part(ball(0.16, 1), 0x2b2430, [0, 1.85, -1.68])]),
  cat: () => four(0xff9a3d, 0xff9a3d, 0x2b2430, 0.8, [part(cone(0.2, 0.42, 4), 0xff9a3d, [0.25, 2.2, -0.95]), part(cone(0.2, 0.42, 4), 0xff9a3d, [-0.25, 2.2, -0.95]), part(tube(0.1, 0.12, 1.4, 5), 0xff9a3d, [0, 1.9, 1.1], [0.3, 0, 0])]),
};
const folkGeo = {};
export const folk = (who) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh((folkGeo[who] ??= join((FOLK[who] || FOLK.hiker)())), SOLID));
  if (['hiker', 'skier', 'sailor', 'scientist'].includes(who)) {
    const coat = { hiker: 0xffc21f, skier: 0x3da5e8, sailor: 0xff8a2a, scientist: 0xffffff }[who];
    for (const s of [1, -1]) {
      const arm = new THREE.Group();
      arm.position.set(0.5 * s, 2.15, 0);
      arm.add(model([part(tube(0.15, 0.18, 1.1, 5), coat, [0, 0.55, 0]), part(ball(0.2, 1), 0xf2c49b, [0, 1.15, 0])]));
      arm.name = 'arm';
      arm.userData.side = s;
      g.add(arm);
    }
  }
  return g;
};
export const FACE = { hiker: '🧍', skier: '⛷️', sailor: '🧑‍✈️', scientist: '🧑‍🔬', sheep: '🐑', goat: '🐐', dog: '🐕', cat: '🐈' };

const ROCK = [[0x7a3f2b, 0xb5623c], [0x5b6153, 0x7f8a72], [0x7fa9c9, 0xf4fbff], [0x3a4656, 0x5d6d80], [0x2c2136, 0x4a3558]];

/** A flat-topped rock, its top at height y. */
export function ledge(land, y) {
  const [d, l] = ROCK[land];
  return model([
    part(tube(6.4, 9.5, y, 8), d, [0, y / 2, 0]),
    part(tube(6.9, 6.2, 1.6, 8), l, [0, y - 0.8, 0]),
    part(tube(3, 5, y * 0.6, 7), d, [6.5, y * 0.3, 2]),
    part(cone(3, y * 0.7, 6), l, [-6.5, y * 0.35, -2]),
  ]);
}
export const raft = () => model([part(box(8, 0.7, 8), 0x8f5a30, [0, 0.4, 0]), ...[-3, -1, 1, 3].map((x) => part(tube(0.55, 0.55, 9, 7), 0xb0713d, [x, 0.6, 0], [Math.PI / 2, 0, 0])), part(tube(0.12, 0.12, 5, 5), 0x6b4526, [3.4, 3, 3.4]), part(box(0.1, 1.4, 2), 0xe8402c, [3.4, 4.8, 2.4])]);
export const ferry = () => model([part(box(11, 4, 30), 0xf4f1e8, [0, 1, 0], [0.09, 0, 0.12]), part(box(11.4, 1, 30.4), 0xd9382b, [0, -0.2, 0], [0.09, 0, 0.12]), part(box(7, 3, 12), 0xffffff, [0, 4.4, 7], [0.09, 0, 0.12]), part(tube(1.3, 1.5, 5, 9), 0xffb52e, [0, 8, 8], [0.09, 0, 0.12]), ...[-4, 0, 4].map((z) => part(box(11.2, 0.8, 1.6), 0x3da5e8, [0, 2.2, z - 6], [0.09, 0, 0.12]))]);
export const boat = () => model([part(box(6, 2.4, 13), 0x9a5a34, [0, 0.8, 0]), part(cone(3.4, 4, 4), 0x9a5a34, [0, 0.8, -8], [-Math.PI / 2, Math.PI / 4, 0], [0.9, 1, 0.5]), part(box(3.4, 2.6, 4), 0xf4f1e8, [0, 3, 3]), part(tube(0.18, 0.18, 7, 5), 0x6b4526, [0, 4.6, -2])]);
export const ship = () => model([part(box(20, 5, 50), 0x35506e, [0, 0.5, 2]), part(box(20.4, 1, 50.4), 0xffffff, [0, 2.6, 2]), part(box(9, 7, 9), 0xf4f1e8, [0, 6, 21]), part(tube(0.4, 0.4, 9, 6), 0xffb52e, [0, 13, 21])]);
export const hut = () => model([part(box(9, 5, 9), 0xa86a3e, [0, 2.5, 13]), part(cone(8.2, 4.6, 4), 0xd9382b, [0, 7.2, 13], [0, Math.PI / 4, 0]), part(box(1.8, 3, 0.2), 0x5a3520, [0, 1.5, 8.4]), part(box(1.5, 1.5, 0.2), 0xffe08a, [2.8, 3, 8.4]), part(box(1.5, 1.5, 0.2), 0xffe08a, [-2.8, 3, 8.4]), part(box(1.2, 3, 1.2), 0x6d6a78, [2.6, 8.4, 14])]);

export function pad() {
  const g = new THREE.Group();
  g.add(model([part(tube(9.2, 10, 1.4, 24), 0x34344a, [0, 0.7, 0]), part(hoop(7.6, 0.35, 4, 28), 0xffd23e, [0, 1.45, 0], [Math.PI / 2, 0, 0]), part(box(1, 0.2, 6), 0xffffff, [-1.9, 1.5, 0]), part(box(1, 0.2, 6), 0xffffff, [1.9, 1.5, 0]), part(box(3.4, 0.2, 1), 0xffffff, [0, 1.5, 0])]));
  const lights = model(Array.from({ length: 12 }, (_, i) => part(ball(0.5, 1), 0x5dff8f, [Math.cos(i / 12 * 6.283) * 9, 1.7, Math.sin(i / 12 * 6.283) * 9])), GLOW);
  lights.name = 'lights';
  g.add(lights);
  return g;
}

/** Tall flames that flicker (scale each child). */
export function flames(size) {
  const g = new THREE.Group();
  const n = size > 1.5 ? 11 : 7;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, r = i === 0 ? 0 : (1.5 + (i % 3)) * 1.25 * size, tall = (6.5 - (i % 4) * 0.9) * size;
    const m = model([part(cone(1.9 * size, tall, 6), 0xff5a1e, [0, tall / 2, 0]), part(cone(1.15 * size, tall * 0.72, 6), 0xffa51e, [0, tall * 0.4, 0.75 * size]), part(cone(0.6 * size, tall * 0.45, 5), 0xfff0a0, [0, tall * 0.27, 1.4 * size])], GLOW);
    m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    m.userData.beat = i * 1.7;
    g.add(m);
  }
  const halo = new THREE.Mesh(ball(5.5, 2), light(0xff7a1e, 0.22));
  halo.scale.setScalar(size);
  halo.name = 'halo';
  g.add(halo);
  return g;
}

export function spire(land, y, seed) {
  const [d, l] = ROCK[land];
  if (land === 1) {
    // a giant old pine
    const g = [part(tube(1.2, 2, y * 0.5, 7), 0x5c3d26, [0, y * 0.25, 0])];
    for (let i = 0; i < 5; i++) g.push(part(cone(7.4 - i * 1.15, y * 0.34, 8), i % 2 ? 0x2e7a4c : 0x256640, [0, y * (0.3 + i * 0.145), 0], [0, i, 0]));
    return model(g);
  }
  const lean = (seed % 7) / 30 - 0.1;
  return model([
    part(tube(3.4, 7.2, y * 0.62, 7), d, [0, y * 0.31, 0], [0, seed, 0]),
    part(tube(4.2, 3.6, y * 0.12, 7), l, [0, y * 0.62, 0], [0, seed, lean]),
    part(tube(1.6, 3.5, y * 0.3, 6), d, [0, y * 0.8, 0], [0, seed * 2, 0]),
    part(cone(2.6, y * 0.12, 6), l, [0, y * 0.95, 0], [0, seed, 0]),
    part(cone(4, y * 0.34, 6), l, [5.4, y * 0.17, 1]), part(cone(3, y * 0.25, 5), d, [-5.4, y * 0.12, -1]),
  ]);
}
export function arch(land) {
  const [d, l] = ROCK[land];
  return model([
    part(tube(3.4, 5.6, 34, 7), d, [-18, 17, 0]), part(tube(3.4, 5.6, 34, 7), d, [18, 17, 0]),
    part(box(44, 7, 8), l, [0, 36.5, 0]), part(box(30, 4, 7), d, [2, 41, 0], [0, 0, 0.04]),
    part(cone(6, 9, 5), d, [-11, 31, 0], [Math.PI, 0, 0.6], [0.8, 1, 0.8]), part(cone(6, 9, 5), d, [11, 31, 0], [Math.PI, 0, -0.6], [0.8, 1, 0.8]),
  ]);
}
export function wire(y) {
  return model([
    ...[-62, 62].flatMap((x) => [part(box(2, y + 6, 2), 0x59586a, [x, (y + 6) / 2, 0]), part(box(9, 1.2, 1.2), 0x59586a, [x, y + 3, 0])]),
    part(box(124, 0.4, 0.4), 0x1e1c28, [0, y, 0]),
    ...Array.from({ length: 11 }, (_, i) => part(ball(1.25, 1), i % 2 ? 0xffffff : 0xff6a1e, [-55 + i * 11, y, 0])),
  ]);
}
export function birds() {
  const g = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const b = new THREE.Group();
    b.position.set((i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2.7, (i % 3) * 0.7, Math.ceil(i / 2) * 2.3);
    b.add(model([part(ball(0.6, 1), 0xffffff, [0, 0, 0], [0, 0, 0], [0.8, 0.7, 1.6]), part(cone(0.2, 0.6, 4), 0xffa51e, [0, 0, -1.1], [-Math.PI / 2, 0, 0])]));
    for (const s of [1, -1]) { const w = model([part(box(2.1, 0.1, 0.9), 0xf4f1ff, [1.05 * s, 0, 0]), part(box(0.7, 0.12, 0.8), 0x3b3650, [2 * s, 0, 0.1])]); w.userData.side = s; b.add(w); }
    g.add(b);
  }
  return g;
}
export function bolt() {
  const g = new THREE.Group();
  g.add(model([[0, 0, 0, 8], [7, 1, 2, 6], [-7, 1, -1, 6.5], [3, 3, -3, 6], [-3, 3, 3, 6]].map(([x, y, z, r]) => part(ball(r, 1), 0x3a3f5e, [x, 96 + y, z], [0, 0, 0], [1.1, 0.6, 1]))));
  const zig = [];
  let x = 0;
  for (let i = 0; i < 9; i++) { const nx = (i % 2 ? 2.4 : -2.4) * (i === 8 ? 0 : 1); zig.push(part(box(1.1, 11.6, 1.1), 0xfff7b0, [(x + nx) / 2, 90 - i * 10.4, 0], [0, 0, Math.atan2(nx - x, 10.4)])); x = nx; }
  const flash = model(zig, GLOW); flash.name = 'flash';
  const warn = new THREE.Mesh(tube(7, 7, 92, 14), light(0xffe66a, 0.16)); warn.position.y = 46; warn.name = 'warn';
  g.add(flash, warn);
  return g;
}
export const bomb = () => { const g = new THREE.Group(); g.add(model([part(ball(3.2, 1), 0x2a1a22), part(ball(2.2, 1), 0xff6a1e, [0.9, 0.9, 0.9]), part(ball(1.8, 1), 0xffc21f, [-1.2, 0.3, 1.6])], GLOW)); g.add(new THREE.Mesh(ball(5.4, 1), light(0xff6a1e, 0.35))); return g; };
export const drum = () => model([part(tube(1.7, 1.7, 4, 12), 0xe8402c), part(tube(1.78, 1.78, 0.9, 12), 0xffffff), part(tube(0.4, 0.4, 0.7, 8), 0x2b2735, [0.7, 2.3, 0])]);
export const crate = () => model([part(box(2.2, 2.2, 2.2), 0xc98a4b), part(box(2.3, 0.4, 2.3), 0xe8402c), part(box(0.4, 2.3, 2.3), 0xe8402c)]);
export const bucket = () => model([part(tube(1.5, 1.05, 2, 12), 0xff7a1e), part(tube(1.6, 1.6, 0.3, 12), 0xffffff, [0, 1, 0])]);
export const coinGeo = () => join([part(tube(1.5, 1.5, 0.34, 14), 0xffc21f, [0, 0, 0], [Math.PI / 2, 0, 0]), part(tube(1, 1, 0.44, 12), 0xffe98a, [0, 0, 0], [Math.PI / 2, 0, 0])]);
export const treeGeo = (land) => join(land === 2
  ? [part(tube(0.35, 0.5, 2, 5), 0x5c4030, [0, 1, 0]), part(cone(2.6, 4, 6), 0x3f7f6a, [0, 3.6, 0]), part(cone(2, 3.4, 6), 0xf4fbff, [0, 5.8, 0]), part(cone(1.2, 2.4, 6), 0xffffff, [0, 7.8, 0])]
  : land === 4 ? [part(tube(0.25, 0.6, 6, 5), 0x3a2a3e, [0, 3, 0], [0, 0, 0.08]), part(tube(0.12, 0.25, 3, 4), 0x3a2a3e, [0.9, 5, 0], [0, 0, -0.8]), part(tube(0.12, 0.25, 2.6, 4), 0x3a2a3e, [-0.9, 4.2, 0], [0, 0, 0.9])]
    : land === 0 ? [part(tube(0.6, 0.7, 5, 7), 0x3f8a4e, [0, 2.5, 0]), part(tube(0.4, 0.4, 2, 6), 0x3f8a4e, [1.2, 3.4, 0]), part(tube(0.4, 0.4, 1.2, 6), 0x3f8a4e, [0.8, 2.6, 0], [0, 0, 1.5]), part(tube(0.4, 0.4, 1.8, 6), 0x3f8a4e, [-1.2, 4, 0]), part(tube(0.4, 0.4, 1.2, 6), 0x3f8a4e, [-0.8, 3.3, 0], [0, 0, 1.5])]
      : [part(tube(0.4, 0.6, 2, 5), 0x5c3d26, [0, 1, 0]), part(cone(3, 4.4, 7), 0x2f8a50, [0, 3.6, 0]), part(cone(2.3, 3.8, 7), 0x3b9c5c, [0, 6, 0]), part(cone(1.4, 3, 7), 0x4cb06c, [0, 8.2, 0])]);
export const houseGeo = (land) => {
  const roof = [0xb8402e, 0xc9552f, 0xf4fbff, 0x3da5e8, 0x7a3f8f][land], wall = [0xf2d8ae, 0xb9773a, 0x8f5a3a, 0xffffff, 0x8d7a9c][land];
  return join([part(box(7, 5, 6), wall, [0, 2.5, 0]), part(cone(5.8, 4, 4), roof, [0, 7, 0], [0, Math.PI / 4, 0]), part(box(1.3, 1.4, 0.2), 0xffe08a, [1.8, 2.9, 3.05]), part(box(1.3, 1.4, 0.2), 0xffe08a, [-1.8, 2.9, 3.05]), part(box(1.3, 2.4, 0.2), 0x5a3520, [0, 1.2, 3.05])]);
};
export const rockGeo = (land) => join([part(ball(2, 0), ROCK[land][0], [0, 0.6, 0], [0.4, 0.2, 0], [1.3, 0.8, 1]), part(ball(1.2, 0), ROCK[land][1], [1.9, 0.4, 0.6])]);
