import * as THREE from 'three';
import { GEO, part, toon } from './assets.js';

// Original, friendly characters built from simple shapes. Games Hub: Kiwi, Penguin, Cat and Dino added; every hero
// after Explorer is unlocked with one right maths answer (src/hub.js, shared/magicstar/config.ts HEROES_TO_UNLOCK).
export const CHARACTERS = [
  { id: 'explorer', name: 'Explorer', emoji: '🧭', color: '#2ec4b6', blurb: 'Brave and curious' },
  { id: 'bunny', name: 'Bunny', emoji: '🐰', color: '#ff8fc7', blurb: 'Super bouncy' },
  { id: 'fox', name: 'Fox', emoji: '🦊', color: '#ff9f43', blurb: 'Quick and clever' },
  { id: 'robot', name: 'Robot', emoji: '🤖', color: '#54a0ff', blurb: 'Beep boop, friendly!' },
  { id: 'kiwi', name: 'Kiwi', emoji: '🥝', color: '#a0522d', blurb: 'Fluffy and fast' },
  { id: 'penguin', name: 'Penguin', emoji: '🐧', color: '#3d5a80', blurb: 'Cool on the ice' },
  { id: 'cat', name: 'Cat', emoji: '🐱', color: '#9b8cff', blurb: 'Soft paws, big leaps' },
  { id: 'dino', name: 'Dino', emoji: '🦕', color: '#7bd389', blurb: 'Small, green and happy' },
];

function eyes(group, y, z, spread = 0.13, size = 0.13) {
  [-1, 1].forEach((side) => {
    group.add(part(GEO.sphere, 0xffffff, { pos: [side * spread, y, z], scale: [size, size * 1.15, size * 0.6], shadow: false }));
    group.add(part(GEO.sphere, 0x2d2a4a, { pos: [side * spread, y - 0.01, z + 0.05], scale: [size * 0.55, size * 0.7, size * 0.4], shadow: false }));
    group.add(part(GEO.sphere, 0xffffff, { pos: [side * spread + 0.025, y + 0.03, z + 0.08], scale: [0.03, 0.03, 0.02], shadow: false }));
  });
}

function cheeks(group, y, z, spread = 0.2) {
  [-1, 1].forEach((side) => {
    group.add(part(GEO.sphere, 0xff9eb5, { pos: [side * spread, y, z], scale: [0.08, 0.05, 0.03], shadow: false }));
  });
}

function smile(group, y, z, color = 0x2d2a4a) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 16, Math.PI), toon(color));
  m.position.set(0, y, z);
  m.rotation.z = Math.PI;
  m.userData.disposable = true;
  group.add(m);
}

function buildExplorer(g) {
  g.add(part(GEO.capsule, 0x2ec4b6, { pos: [0, 0.55, 0], scale: [0.62, 0.42, 0.55] }));
  g.add(part(GEO.box, 0x8d6e63, { pos: [0, 0.45, 0.02], scale: [0.66, 0.08, 0.58] })); // belt
  g.add(part(GEO.box, 0xffb347, { pos: [0, 0.62, -0.32], scale: [0.42, 0.45, 0.2] })); // backpack
  const head = new THREE.Group();
  head.position.y = 1.12;
  head.add(part(GEO.sphere, 0xffd1a6, { scale: [0.62, 0.6, 0.6] }));
  head.add(part(GEO.cylinder, 0xf4c95d, { pos: [0, 0.22, 0], scale: [0.85, 0.05, 0.85] })); // hat brim
  head.add(part(GEO.cylinder, 0xf4c95d, { pos: [0, 0.36, 0], scale: [0.48, 0.26, 0.48] }));
  head.add(part(GEO.cylinder, 0xe76f51, { pos: [0, 0.28, 0], scale: [0.5, 0.06, 0.5] })); // band
  eyes(head, 0.02, 0.25);
  cheeks(head, -0.07, 0.24);
  smile(head, -0.1, 0.29);
  g.add(head);
  [-1, 1].forEach((s) => g.add(part(GEO.capsule, 0x3d5a80, { pos: [s * 0.15, 0.15, 0], scale: [0.18, 0.12, 0.18] })));
  return { head };
}

function buildBunny(g) {
  g.add(part(GEO.sphere, 0xfff4f8, { pos: [0, 0.5, 0], scale: [0.78, 0.8, 0.7] }));
  g.add(part(GEO.sphere, 0xffd6e8, { pos: [0, 0.48, 0.25], scale: [0.45, 0.5, 0.25] })); // tummy
  g.add(part(GEO.sphere, 0xffffff, { pos: [0, 0.4, -0.36], scale: [0.25, 0.25, 0.25] })); // tail
  const head = new THREE.Group();
  head.position.y = 1.08;
  head.add(part(GEO.sphere, 0xfff4f8, { scale: [0.66, 0.6, 0.6] }));
  [-1, 1].forEach((s) => {
    const ear = new THREE.Group();
    ear.position.set(s * 0.15, 0.3, 0);
    ear.rotation.z = -s * 0.18;
    ear.add(part(GEO.capsule, 0xfff4f8, { pos: [0, 0.28, 0], scale: [0.16, 0.26, 0.1] }));
    ear.add(part(GEO.capsule, 0xff8fc7, { pos: [0, 0.28, 0.04], scale: [0.08, 0.2, 0.05], shadow: false }));
    head.add(ear);
  });
  eyes(head, 0.03, 0.25);
  cheeks(head, -0.06, 0.25, 0.21);
  head.add(part(GEO.sphere, 0xff6fa5, { pos: [0, -0.04, 0.3], scale: [0.07, 0.05, 0.04], shadow: false })); // nose
  smile(head, -0.1, 0.29);
  g.add(head);
  [-1, 1].forEach((s) => g.add(part(GEO.sphere, 0xfff4f8, { pos: [s * 0.2, 0.08, 0.1], scale: [0.24, 0.14, 0.34] })));
  return { head };
}

function buildFox(g) {
  g.add(part(GEO.capsule, 0xff9f43, { pos: [0, 0.52, 0], scale: [0.6, 0.4, 0.55] }));
  g.add(part(GEO.sphere, 0xfff3e0, { pos: [0, 0.5, 0.22], scale: [0.38, 0.5, 0.2] }));
  const tail = new THREE.Group();
  tail.position.set(0, 0.45, -0.3);
  tail.rotation.x = -0.9;
  tail.add(part(GEO.capsule, 0xff9f43, { pos: [0, 0.3, 0], scale: [0.26, 0.3, 0.26] }));
  tail.add(part(GEO.sphere, 0xfff3e0, { pos: [0, 0.62, 0], scale: [0.26, 0.26, 0.26] }));
  g.add(tail);
  const head = new THREE.Group();
  head.position.y = 1.1;
  head.add(part(GEO.sphere, 0xff9f43, { scale: [0.66, 0.58, 0.58] }));
  head.add(part(GEO.sphere, 0xfff3e0, { pos: [0, -0.1, 0.2], scale: [0.36, 0.26, 0.3] })); // muzzle
  head.add(part(GEO.sphere, 0x2d2a4a, { pos: [0, -0.04, 0.35], scale: [0.07, 0.06, 0.05], shadow: false })); // nose
  [-1, 1].forEach((s) => {
    head.add(part(GEO.cone, 0xff9f43, { pos: [s * 0.2, 0.33, 0], scale: [0.2, 0.3, 0.12], rot: [0, 0, -s * 0.25] }));
    head.add(part(GEO.cone, 0x5d4037, { pos: [s * 0.21, 0.43, 0.02], scale: [0.09, 0.12, 0.06], rot: [0, 0, -s * 0.25], shadow: false }));
  });
  eyes(head, 0.06, 0.24, 0.14, 0.12);
  cheeks(head, -0.04, 0.24, 0.22);
  g.add(head);
  [-1, 1].forEach((s) => g.add(part(GEO.capsule, 0x5d4037, { pos: [s * 0.15, 0.14, 0], scale: [0.17, 0.11, 0.17] })));
  return { head, tail };
}

function buildRobot(g) {
  g.add(part(GEO.box, 0x54a0ff, { pos: [0, 0.55, 0], scale: [0.66, 0.6, 0.5] }));
  g.add(part(GEO.box, 0xc8d6e5, { pos: [0, 0.55, 0.26], scale: [0.36, 0.3, 0.04] })); // chest plate
  g.add(part(GEO.sphere, 0xff6b6b, { pos: [0, 0.58, 0.29], scale: [0.1, 0.1, 0.06], mat: toon(0xff6b6b, { emissive: 0xff6b6b, emissiveIntensity: 0.6 }) }));
  const head = new THREE.Group();
  head.position.y = 1.12;
  head.add(part(GEO.box, 0x74b9ff, { scale: [0.66, 0.5, 0.5] }));
  head.add(part(GEO.box, 0x2d2a4a, { pos: [0, 0.02, 0.24], scale: [0.5, 0.26, 0.04], shadow: false })); // visor
  const eyeMat = toon(0x7efff5, { emissive: 0x7efff5, emissiveIntensity: 0.9 });
  [-1, 1].forEach((s) => head.add(part(GEO.sphere, 0x7efff5, { pos: [s * 0.12, 0.03, 0.27], scale: [0.11, 0.11, 0.04], mat: eyeMat, shadow: false })));
  head.add(part(GEO.cylinder, 0xc8d6e5, { pos: [0, 0.36, 0], scale: [0.04, 0.24, 0.04] }));
  const bulb = part(GEO.sphere, 0xffd32a, { pos: [0, 0.52, 0], scale: [0.13, 0.13, 0.13], mat: toon(0xffd32a, { emissive: 0xffd32a, emissiveIntensity: 0.8 }) });
  head.add(bulb);
  [-1, 1].forEach((s) => head.add(part(GEO.cylinder, 0xc8d6e5, { pos: [s * 0.36, 0, 0], scale: [0.12, 0.08, 0.12], rot: [0, 0, Math.PI / 2] })));
  g.add(head);
  [-1, 1].forEach((s) => g.add(part(GEO.box, 0x576574, { pos: [s * 0.16, 0.13, 0], scale: [0.2, 0.26, 0.24] })));
  return { head, bulb };
}

// Games Hub: four more heroes.
function buildKiwi(g) {
  g.add(part(GEO.sphere, 0x8b5a2b, { pos: [0, 0.58, 0], scale: [0.86, 0.8, 0.8] })); // round fluffy body
  g.add(part(GEO.sphere, 0xa86b3c, { pos: [0, 0.55, 0.2], scale: [0.5, 0.5, 0.3], shadow: false }));
  const head = new THREE.Group();
  head.position.set(0, 1.08, 0.12);
  head.add(part(GEO.sphere, 0x8b5a2b, { scale: [0.5, 0.48, 0.48] }));
  head.add(part(GEO.cone, 0xf2d6a2, { pos: [0, -0.08, 0.5], scale: [0.07, 0.6, 0.07], rot: [Math.PI / 2 + 0.35, 0, 0] })); // long beak
  eyes(head, 0.05, 0.2, 0.12, 0.1);
  cheeks(head, -0.04, 0.2, 0.17);
  g.add(head);
  [-1, 1].forEach((s) => {
    g.add(part(GEO.cylinder, 0xe0a458, { pos: [s * 0.18, 0.12, 0.05], scale: [0.07, 0.24, 0.07] }));
    g.add(part(GEO.box, 0xe0a458, { pos: [s * 0.18, 0.02, 0.14], scale: [0.16, 0.04, 0.22] }));
  });
  return { head };
}

function buildPenguin(g) {
  g.add(part(GEO.capsule, 0x2d3a4f, { pos: [0, 0.6, 0], scale: [0.66, 0.42, 0.58] }));
  g.add(part(GEO.sphere, 0xffffff, { pos: [0, 0.56, 0.18], scale: [0.48, 0.72, 0.32], shadow: false })); // white tummy
  const head = new THREE.Group();
  head.position.y = 1.16;
  head.add(part(GEO.sphere, 0x2d3a4f, { scale: [0.58, 0.54, 0.54] }));
  head.add(part(GEO.sphere, 0xffffff, { pos: [0, -0.02, 0.15], scale: [0.42, 0.36, 0.3], shadow: false }));
  head.add(part(GEO.cone, 0xffa62b, { pos: [0, -0.07, 0.32], scale: [0.1, 0.16, 0.1], rot: [Math.PI / 2, 0, 0], shadow: false }));
  eyes(head, 0.05, 0.24, 0.11, 0.1);
  cheeks(head, -0.07, 0.24, 0.18);
  g.add(head);
  [-1, 1].forEach((s) => {
    const wing = part(GEO.capsule, 0x2d3a4f, { pos: [s * 0.36, 0.62, 0], scale: [0.1, 0.22, 0.22], rot: [0, 0, s * 0.3] });
    g.add(wing);
    g.add(part(GEO.box, 0xffa62b, { pos: [s * 0.15, 0.04, 0.1], scale: [0.2, 0.06, 0.28] }));
  });
  return { head };
}

function buildCat(g) {
  g.add(part(GEO.capsule, 0x9b8cff, { pos: [0, 0.52, 0], scale: [0.58, 0.4, 0.52] }));
  g.add(part(GEO.sphere, 0xf1ecff, { pos: [0, 0.5, 0.22], scale: [0.36, 0.46, 0.2], shadow: false }));
  const tail = new THREE.Group();
  tail.position.set(0, 0.4, -0.28);
  tail.rotation.x = -0.6;
  tail.add(part(GEO.capsule, 0x9b8cff, { pos: [0, 0.35, 0], scale: [0.11, 0.34, 0.11] }));
  g.add(tail);
  const head = new THREE.Group();
  head.position.y = 1.1;
  head.add(part(GEO.sphere, 0x9b8cff, { scale: [0.66, 0.56, 0.56] }));
  head.add(part(GEO.sphere, 0xf1ecff, { pos: [0, -0.1, 0.2], scale: [0.3, 0.2, 0.24], shadow: false }));
  head.add(part(GEO.sphere, 0xff8fb1, { pos: [0, -0.04, 0.32], scale: [0.06, 0.045, 0.04], shadow: false }));
  [-1, 1].forEach((s) => {
    head.add(part(GEO.cone, 0x9b8cff, { pos: [s * 0.2, 0.3, 0], scale: [0.2, 0.24, 0.12], rot: [0, 0, -s * 0.2] }));
    head.add(part(GEO.cone, 0xffc2d6, { pos: [s * 0.2, 0.3, 0.04], scale: [0.1, 0.14, 0.05], rot: [0, 0, -s * 0.2], shadow: false }));
  });
  eyes(head, 0.05, 0.24, 0.14, 0.12);
  cheeks(head, -0.06, 0.24, 0.22);
  smile(head, -0.12, 0.27);
  g.add(head);
  [-1, 1].forEach((s) => g.add(part(GEO.sphere, 0xf1ecff, { pos: [s * 0.16, 0.08, 0.06], scale: [0.2, 0.14, 0.28] })));
  return { head, tail };
}

function buildDino(g) {
  g.add(part(GEO.capsule, 0x7bd389, { pos: [0, 0.55, 0], scale: [0.64, 0.42, 0.6] }));
  g.add(part(GEO.sphere, 0xe8f7c8, { pos: [0, 0.5, 0.22], scale: [0.4, 0.5, 0.22], shadow: false }));
  const tail = new THREE.Group();
  tail.position.set(0, 0.35, -0.3);
  tail.rotation.x = -1.6;
  tail.add(part(GEO.cone, 0x7bd389, { pos: [0, 0.3, 0], scale: [0.36, 0.7, 0.3] }));
  g.add(tail);
  [0.9, 0.65, 0.4].forEach((y, i) => g.add(part(GEO.cone, 0xffb347, { pos: [0, y, -0.3 - i * 0.04], scale: [0.04, 0.18, 0.16], shadow: false })));
  const head = new THREE.Group();
  head.position.y = 1.12;
  head.add(part(GEO.sphere, 0x7bd389, { scale: [0.62, 0.56, 0.62] }));
  head.add(part(GEO.sphere, 0x8fe09d, { pos: [0, -0.08, 0.2], scale: [0.44, 0.3, 0.34], shadow: false }));
  eyes(head, 0.08, 0.24, 0.14, 0.12);
  cheeks(head, -0.04, 0.26, 0.22);
  smile(head, -0.11, 0.33);
  g.add(head);
  [-1, 1].forEach((s) => g.add(part(GEO.capsule, 0x5fbf6f, { pos: [s * 0.17, 0.14, 0], scale: [0.2, 0.12, 0.2] })));
  return { head, tail };
}

const BUILDERS = { explorer: buildExplorer, bunny: buildBunny, fox: buildFox, robot: buildRobot, kiwi: buildKiwi, penguin: buildPenguin, cat: buildCat, dino: buildDino };

// Returns { root, animate(dt, state) }. root's origin sits at the character's feet.
export function createCharacter(id) {
  const root = new THREE.Group();
  const body = new THREE.Group(); // squash and stretch is applied here
  root.add(body);
  const parts = (BUILDERS[id] || buildExplorer)(body);
  let t = Math.random() * 10;
  let squash = 0;

  function animate(dt, { speed = 0, grounded = true, vy = 0, landed = false } = {}) {
    t += dt;
    if (landed) squash = 0.28;
    squash = Math.max(0, squash - dt * 2.2);
    const run = Math.min(1, Math.abs(speed) / 6);
    const bob = grounded ? Math.abs(Math.sin(t * 14)) * 0.08 * run + Math.sin(t * 2.4) * 0.015 : 0;
    body.position.y = bob;
    const stretch = grounded ? 0 : Math.max(-0.12, Math.min(0.15, vy * 0.012));
    body.scale.set(1 + squash * 0.35 - stretch * 0.5, 1 - squash * 0.4 + stretch, 1 + squash * 0.35 - stretch * 0.5);
    if (parts.head) parts.head.rotation.z = Math.sin(t * 7) * 0.06 * run;
    if (parts.tail) parts.tail.rotation.z = Math.sin(t * 6) * 0.35;
    if (parts.bulb) parts.bulb.scale.setScalar(0.12 + Math.sin(t * 5) * 0.02);
  }

  return { root, animate };
}
