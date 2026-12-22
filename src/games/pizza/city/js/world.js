/**
 * One area built from blocks, as plain numbers: what to draw (`boxes`, `signs`) and what the kart meets (`solids`, `ramps`,
 * `pads`, `patches`, `coins`), the houses, the pizza shop and the roads. From Trevor Banks's city.js (lots, towers, houses, the
 * shop, trees, the plaza), with doors facing any road, ramps, a traffic-free ring road and five areas. No page and no three.js
 * here, so scripts/pizza-play.mjs drives the very same city.
 */
import { AREAS } from './areas.js';

export const LOT = 15;
export const ROAD = 9;
export const CELL = LOT + ROAD;
export const N = 5;
export const HALF = (N * CELL + ROAD) / 2;
/** Middle of the lane, out from the middle of the road. Everyone keeps left, as in New Zealand. */
export const LANE = 2.25;
/** How close to the middle of a ring counts as there. */
export const RING = 4.6;

export const roadAt = (k) => -HALF + ROAD / 2 + k * CELL;
export const lotAt = (i) => -HALF + ROAD + i * CELL + LOT / 2;

export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** The four ways a door can face: 0 +z, 1 +x, 2 -z, 3 -x. */
export const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];

const HOUSES = [
  { name: 'Red House', color: 0xff5a5a, roof: 0x8a2d2d }, { name: 'Blue House', color: 0x4f9dff, roof: 0x24508f },
  { name: 'Yellow House', color: 0xffd93d, roof: 0xb5651d }, { name: 'Green House', color: 0x5fd068, roof: 0x2e7d32 },
  { name: 'Purple House', color: 0xb388ff, roof: 0x5e35b1 }, { name: 'Orange House', color: 0xffa040, roof: 0xa0522d },
  { name: 'Pink House', color: 0xff8fc7, roof: 0xad1457 }, { name: 'Teal House', color: 0x3fd0c9, roof: 0x00695c },
  { name: 'White House', color: 0xf7f7f2, roof: 0x4a5a6a }, { name: 'Lime House', color: 0xb8e53a, roof: 0x5c7d12 },
  { name: 'Sky House', color: 0x8fdcff, roof: 0x2b6f94 }, { name: 'Peach House', color: 0xffc3a0, roof: 0x9c5a3c },
];
const dark = (c, k) => (((c >> 16) * k) << 16) | ((((c >> 8) & 255) * k) << 8) | ((c & 255) * k);

export function buildWorld(areaIndex) {
  const area = AREAS[areaIndex];
  const r = rng(20261222 + areaIndex * 977);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const boxes = [], signs = [], solids = [], ramps = [], pads = [], patches = [], coins = [], houses = [];
  let shop = null, landmark = null;

  const box = (x, y, z, w, h, d, color, solid = false) => {
    boxes.push([x, y, z, w, h, d, color]);
    if (solid) solids.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2, y0: y, h: y + h });
  };
  /** Boxes placed as if the door faced +z, turned to face `dir`. */
  const turned = (cx, cz, dir) => {
    const at = (x, z) => (dir === 0 ? [cx + x, cz + z] : dir === 1 ? [cx + z, cz - x] : dir === 2 ? [cx - x, cz - z] : [cx - z, cz + x]);
    return { at, box: (x, y, z, w, h, d, color, solid) => { const [px, pz] = at(x, z); box(px, y, pz, dir % 2 ? d : w, h, dir % 2 ? w : d, color, solid); } };
  };
  const windows = (put, w, h, d, from = 1.2, step = 2) => {
    for (let y = from; y + 1 < h; y += step) {
      for (let x = -w / 2 + 1; x <= w / 2 - 0.9; x += 1.7) { put(x, y, d / 2 + 0.03, 0.9, 1, 0.1, area.window); put(x, y, -d / 2 - 0.03, 0.9, 1, 0.1, area.window); }
      for (let z = -d / 2 + 1; z <= d / 2 - 0.9; z += 1.7) { put(w / 2 + 0.03, y, z, 0.1, 1, 0.9, area.window); put(-w / 2 - 0.03, y, z, 0.1, 1, 0.9, area.window); }
    }
  };

  function tree(x, z, k = 1) {
    if (area.id === 'moon') { // a pile of moon rock
      box(x, 0, z, 1.7 * k, 0.9 * k, 1.5 * k, pick(area.leaf), true);
      box(x + 0.2, 0.9 * k, z, k, 0.7 * k, 0.9 * k, pick(area.leaf));
      return;
    }
    const leaf = pick(area.leaf), h = (area.id === 'beach' ? 3 : 1.6) * k;
    box(x, 0, z, 0.6 * k, h, 0.6 * k, area.trunk, true);
    if (area.id === 'beach') {
      for (const [dx, dz] of DIRS) { box(x + dx * k, h - 0.1, z + dz * k, (dx ? 1.8 : 0.7) * k, 0.3, (dz ? 1.8 : 0.7) * k, leaf); box(x + dx * 1.9 * k, h - 0.5, z + dz * 1.9 * k, 0.6 * k, 0.5, 0.6 * k, leaf); }
      box(x, h, z, 0.8 * k, 0.35, 0.8 * k, leaf);
    } else if (area.id === 'snow') {
      const green = area.leaf[Math.floor(r() * 2)];
      [2.4, 1.8, 1.1].forEach((w, i) => { box(x, h + i * k, z, w * k, 0.8 * k, w * k, green); box(x, h + (i + 0.8) * k, z, w * 0.94 * k, 0.2 * k, w * 0.94 * k, 0xffffff); });
    } else {
      box(x, h, z, 2.2 * k, 1.6 * k, 2.2 * k, leaf);
      box(x, h + 1.6 * k, z, 1.3 * k, 0.9 * k, 1.3 * k, leaf);
    }
  }

  function tower(x, z, w, d, h, color) {
    box(x, 0.7, z, w, h, d, color);
    windows((a, y, b, ...s) => box(x + a, y + 0.7, z + b, ...s), w, h, d);
    if (area.id === 'moon') { box(x, h + 0.7, z, w * 0.75, 0.9, d * 0.75, area.roofTrim); box(x, h + 1.6, z, w * 0.4, 0.6, d * 0.4, color); return; }
    box(x, h + 0.7, z, w + 0.4, 0.4, d + 0.4, area.roofTrim);
    if (area.id === 'snow' || area.id === 'dino') { box(x, h + 1.1, z, w * 0.75, 0.7, d * 0.75, area.id === 'snow' ? 0xffffff : area.leaf[1]); box(x, h + 1.8, z, w * 0.4, 0.6, d * 0.4, area.id === 'snow' ? 0xffffff : area.leaf[2]); } else if (r() < 0.6) box(x + (r() - 0.5) * (w - 2), h + 1.1, z + (r() - 0.5) * (d - 2), 1.5, 1.2, 1.5, 0x9aa3ad);
  }

  function house(cx, cz, dir) {
    const i = houses.length, style = HOUSES[i % HOUSES.length], t = turned(cx, cz, dir);
    const w = 7, d = 6, h = 4;
    t.box(0, 0, -1.5, w, h, d, style.color, true);
    windows((x, y, z, ...s) => { if (!(z > d / 2 && Math.abs(x) < 1)) t.box(x, y, z - 1.5, ...s); }, w, h, d, 1.3);
    for (let k = 0; k < 3; k++) t.box(0, h + k * 0.8, -1.5, w + 0.6 - k * 1.6, 0.8, d + 0.6 - k * 0.2, area.id === 'snow' ? (k ? 0xffffff : style.roof) : style.roof);
    t.box(2, h + 1.6, -2.5, 0.8, 1.8, 0.8, 0xb0b0b0); // chimney
    t.box(0, 0, d / 2 - 1.45, 1.4, 2.4, 0.2, 0x8b5a2b); // door
    t.box(0.4, 1.1, d / 2 - 1.3, 0.2, 0.2, 0.1, 0xffd700);
    t.box(0, 0, 4.5, 1.6, 0.04, 6, 0xe8dcc0); // path
    t.box(2.2, 0, 6.3, 0.2, 1, 0.2, 0x6d4c41); // letterbox
    t.box(2.2, 1, 6.3, 0.6, 0.5, 0.8, style.color);
    for (const s of [-5.8, 5.8]) { const [x, z] = t.at(s, -5.8); tree(x, z, 0.8); }
    const [sx, sz] = t.at(0, d / 2 - 1.42);
    signs.push({ x: sx, y: 3.1, z: sz, dir, w: 1.5, h: 1, text: String(i + 1), bg: '#ffffff', fg: '#263238' });
    const [dx, dz] = DIRS[dir];
    houses.push({ i, name: style.name, color: style.color, x: cx, z: cz, dir, door: t.at(0, 1.6), ring: { x: cx + dx * 10.6, z: cz + dz * 10.6 }, stop: { x: cx + dx * CELL / 2, z: cz + dz * CELL / 2 } });
  }

  function pizzaShop(cx, cz) {
    const w = 11, d = 8, h = 6, z0 = -2;
    box(cx, 0, cz + z0, w, h, d, 0xfff3e0, true);
    windows((x, y, z, ...s) => { if (!(z > d / 2)) box(cx + x, y, cz + z0 + z, ...s); }, w, h, d, 1.2);
    box(cx, h, cz + z0, w + 0.5, 0.5, d + 0.5, 0xd84315);
    const front = cz + z0 + d / 2;
    for (let s = 0; s < 11; s++) box(cx - w / 2 + 0.5 + s, 2.9, front + 0.6, 1, 0.4, 1.3, s % 2 ? 0xffffff : 0xe53935);
    box(cx, 0, front + 0.05, 2, 2.6, 0.2, 0x6d4c41);
    for (const s of [-3.4, 3.4]) box(cx + s, 0.8, front + 0.03, 2.6, 1.7, 0.1, 0x9fd4ff);
    box(cx, 3.9, front + 0.2, 8.4, 1.8, 0.4, 0xe53935);
    signs.push({ x: cx, y: 4.8, z: front + 0.43, dir: 0, w: 8, h: 1.6, text: 'PIZZA', bg: '#e53935', fg: '#fff8e1' });
    for (const s of [-4.6, 4.6]) { box(cx + s, 0, front + 2.6, 1.1, 0.9, 1.1, 0xffffff, true); box(cx + s, 0.9, front + 2.6, 0.7, 0.1, 0.7, 0xffc93c); }
    shop = { name: 'Tony’s Pizza', x: cx, z: cz, slice: { x: cx, y: h + 6.8, z: cz + z0 }, door: [cx, front + 0.4], ring: { x: cx, z: cz + 10.6 }, stop: { x: cx, z: cz + CELL / 2 } };
  }

  function plaza(cx, cz) {
    landmark = { x: cx, z: cz };
    const b = (x, y, z, w, h, d, c, solid) => box(cx + x, y, cz + z, w, h, d, c, solid);
    if (area.id === 'town') {
      b(0, 0, 0, 5, 0.8, 5, 0xcfd8dc, true); b(0, 0.8, 0, 4, 0.1, 4, 0x4fc3f7); b(0, 0.8, 0, 1, 2, 1, 0xcfd8dc); b(0, 2.8, 0, 0.6, 0.8, 0.6, 0x81d4fa);
    } else if (area.id === 'beach') { // a giant sandcastle
      b(0, 0, 0, 6, 2.4, 6, 0xf2c879, true);
      for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) { b(x, 0, z, 2, 3.6, 2, 0xe8b862, true); b(x, 3.6, z, 1.4, 0.7, 1.4, 0xd9a34c); }
      b(0, 2.4, 0, 3, 2.4, 3, 0xe8b862); b(0, 4.8, 0, 0.12, 1.8, 0.12, 0xffffff); b(0.5, 6, 0, 1, 0.6, 0.08, 0xff5a5a); b(0, 0, 3.05, 1.4, 1.6, 0.1, 0x8a5a2b);
    } else if (area.id === 'snow') { // a big snowman
      b(0, 0, 0, 4.6, 3.4, 4.6, 0xffffff, true); b(0, 3.4, 0, 3.4, 2.6, 3.4, 0xffffff); b(0, 6, 0, 2.4, 2.1, 2.4, 0xffffff);
      b(-0.5, 7.2, 1.22, 0.3, 0.3, 0.1, 0x232323); b(0.5, 7.2, 1.22, 0.3, 0.3, 0.1, 0x232323); b(0, 6.7, 1.7, 0.35, 0.35, 1.1, 0xff9f1c);
      b(0, 5.8, 0, 2.7, 0.45, 2.7, 0xff5a5a); b(0, 8.1, 0, 3, 0.25, 3, 0x2b2f4a); b(0, 8.3, 0, 1.9, 1.5, 1.9, 0x2b2f4a);
      for (const y of [4, 4.9]) b(0, y, 1.75, 0.35, 0.35, 0.1, 0x232323);
    } else if (area.id === 'dino') { // a nest of eggs
      b(0, 0, 0, 7, 0.9, 7, 0x8a5a2b, true);
      [[-1.6, -1.2, 0xfff3d6], [1.5, -0.8, 0xbfe6a8], [0, 1.6, 0xffc3d9]].forEach(([x, z, c]) => { b(x, 0.9, z, 2, 1.4, 2, c); b(x, 2.3, z, 1.5, 0.8, 1.5, c); b(x + 0.4, 1.5, z + 1.02, 0.5, 0.5, 0.05, 0x57b83a); });
    } else { // a rocket on its pad
      b(0, 0, 0, 6, 0.8, 6, 0x6f7391, true); b(0, 1.4, 0, 2.6, 7, 2.6, 0xffffff); b(0, 8.4, 0, 1.9, 1.3, 1.9, 0xff5a5a); b(0, 9.7, 0, 1, 1, 1, 0xff5a5a);
      for (const [x, z] of DIRS) b(x * 1.8, 0.8, z * 1.8, x ? 1.2 : 0.4, 2.6, z ? 1.2 : 0.4, 0xff5a5a);
      b(0, 6, 1.35, 1.2, 1.2, 0.1, 0x4fe0ff);
    }
    for (const [x, z] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) tree(cx + x, cz + z, 0.9);
    for (let k = 0; k < 8; k++) coins.push([cx + Math.sin(k * Math.PI / 4) * 5.4, 0.9, cz + Math.cos(k * Math.PI / 4) * 5.4]);
  }

  /** A ramp going `dir` from its low edge at (x, z). */
  function ramp(x, z, dir, w, len, h) {
    const [dx, dz] = DIRS[dir];
    const cx = x + dx * len / 2, cz = z + dz * len / 2;
    ramps.push({ x: cx, z: cz, dir, w, len, h, minX: cx - (dx ? len : w) / 2, maxX: cx + (dx ? len : w) / 2, minZ: cz - (dz ? len : w) / 2, maxZ: cz + (dz ? len : w) / 2 });
  }

  /** An open lot: two small ramps with something to hop over between them. */
  function openLot(cx, cz) {
    const dir = r() < 0.5 ? 0 : 1, h = area.gravity < 15 ? 0.6 : 1.1, t = turned(cx, cz, dir);
    for (const s of [1, -1]) { const [x, z] = t.at(0, -7.4 * s); ramp(x, z, s > 0 ? dir : dir + 2, 6, 4.2, h); }
    const colours = area.walls;
    for (const x of [-2, 0, 2]) { t.box(x, 0, 0, 1.7, h * 0.8, 3.6, colours[(x + 2) % colours.length], true); t.box(x, h * 0.8, 0.2, 1.4, 0.25, 1.8, area.window); }
    for (let k = -2; k <= 2; k++) { const [x, z] = t.at(0, k * 2); coins.push([x, h + 2.4 - k * k * 0.25, z]); }
  }

  // ---- the ground, lots and what stands on them
  box(0, -0.4, 0, 640, 0.36, 640, area.outer);
  box(0, -0.3, 0, HALF * 2, 0.3, HALF * 2, area.road);
  for (const s of [-1, 1]) { box(0, 0, s * (HALF + 0.75), HALF * 2 + 3, 1.2, 1.5, area.hedge); box(s * (HALF + 0.75), 0, 0, 1.5, 1.2, HALF * 2, area.hedge); }
  for (let k = 0; k <= N; k++) {
    for (let t = -HALF + 2; t < HALF - 1; t += 3.5) {
      if ((t + HALF) % CELL < ROAD + 0.8) continue;
      box(roadAt(k), 0, t, 0.35, 0.03, 1.6, area.dash);
      box(t, 0, roadAt(k), 1.6, 0.03, 0.35, area.dash);
    }
  }
  let turnTo = Math.floor(r() * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const kind = area.layout[j][i], cx = lotAt(i), cz = lotAt(j);
    box(cx, 0, cz, LOT, 0.03, LOT, area.lot);
    if (kind !== 'T') box(cx, 0.03, cz, LOT - 1.6, 0.02, LOT - 1.6, kind === 'O' ? area.road : area.grass);
    if (kind === 'H') { house(cx, cz, turnTo % 4); turnTo += 1 + Math.floor(r() * 2); } else if (kind === 'S') pizzaShop(cx, cz);
    else if (kind === 'P') plaza(cx, cz);
    else if (kind === 'O') openLot(cx, cz);
    else if (kind === 'G') { for (const [x, z] of [[-4.5, -4.5], [0.5, -5], [5, -3.5], [-5, 1], [5, 3], [-2.5, 5], [3, 5.5]]) tree(cx + x, cz + z, 0.9 + r() * 0.5); for (const [x, z] of [[-1.5, 0], [0, 0], [1.5, 0]]) coins.push([cx + x, 0.9, cz + z]); } else { // towers on one raised block, so a kart can't get wedged between them
      box(cx, 0, cz, LOT - 1.4, 0.7, LOT - 1.4, dark(area.grass, 0.88));
      solids.push({ minX: cx - LOT / 2 + 0.7, maxX: cx + LOT / 2 - 0.7, minZ: cz - LOT / 2 + 0.7, maxZ: cz + LOT / 2 - 0.7, y0: 0, h: 12 });
      for (const [qx, qz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const px = cx + qx * 3.3, pz = cz + qz * 3.3;
        if (r() < 0.82) tower(px, pz, 4.4 + Math.floor(r() * 2), 4.4 + Math.floor(r() * 2), 4 + Math.floor(r() * area.tall) * 2, pick(area.walls));
        else { const at = solids.length; tree(px, pz, 1); solids.length = at; }
      }
    }
  }

  // ---- the ring road: no traffic, two big ramps on each side, a zoom strip before each
  const steep = 2, long = 5.5, edge = roadAt(0);
  for (let side = 0; side < 4; side++) {
    const [ox, oz] = DIRS[side]; // which side of the city
    for (const way of [1, -1]) {
      const dir = (side + (way > 0 ? 1 : 3)) % 4, [dx, dz] = DIRS[dir];
      const lx = dz * 2.5, lz = -dx * 2.5; // left of the way you are going
      const at = (s) => [-ox * edge + dx * s + lx, -oz * edge + dz * s + lz];
      ramp(...at(-22), dir, 3.6, long, steep);
      const [px, pz] = at(-38);
      pads.push({ x: px, z: pz, dir });
      for (let k = 0; k < 6; k++) { // coins along the jump
        const s = -15 + k * 3.4, f = (k + 0.5) / 5.5, [x, z] = at(s);
        coins.push([x, 1.2 + steep + 6 * f * (1 - f) - f * 1.6, z]);
      }
    }
  }

  // ---- coins and slippery spots on the inside roads
  const inside = [];
  for (let k = 1; k < N; k++) for (let m = 0; m < N; m++) inside.push([0, k, m], [1, k, m]);
  for (let i = inside.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [inside[i], inside[j]] = [inside[j], inside[i]]; }
  inside.forEach(([across, k, m], n) => {
    const along = lotAt(m), side = r() < 0.5 ? -LANE : LANE, line = roadAt(k);
    const put = (s, o) => (across ? [along + s, line + o] : [line + o, along + s]);
    if (n < 13) for (let c = -2; c <= 2; c++) { const [x, z] = put(c * 2.4, side); coins.push([x, 0.9, z]); }
    if (n >= inside.length - area.patches) { const [x, z] = put((r() - 0.5) * 6, side * 0.8); patches.push({ x, z, r: 2.6 + r() * 1.1, kind: area.patch }); }
  });

  // ---- far away
  for (let k = 0; k < 46; k++) {
    const a = r() * Math.PI * 2, far = HALF * 1.45 + 6 + r() * 60;
    if (area.id !== 'beach') tree(Math.cos(a) * far, Math.sin(a) * far, 1 + r());
    else if (k < 12) { const x = Math.cos(a) * far, z = Math.sin(a) * far; box(x, 0, z, 5, 0.8, 2.2, 0x8a5a2b); box(x, 0.8, z, 0.2, 5, 0.2, 0xffffff); box(x + 0.9, 1.8, z, 1.6, 3.4, 0.1, pick([0xffffff, 0xff5a5a, 0xffe14d])); }
  }
  solids.splice(solids.findIndex((s) => Math.hypot(s.minX, s.minZ) > HALF * 1.43) >>> 0); // nobody drives out there
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2, far = HALF + 100, h = (area.id === 'snow' ? 26 : area.id === 'beach' ? 3 : 8) + r() * 12, c = area.id === 'beach' ? 0xffe9b8 : area.id === 'snow' ? 0x8fa6d6 : area.id === 'moon' ? 0x85869c : dark(area.outer, 0.8);
    box(Math.cos(a) * far, 0, Math.sin(a) * far, 34, h, 34, c);
    box(Math.cos(a) * far, h, Math.sin(a) * far, 20, h * 0.5, 20, area.id === 'snow' ? 0xffffff : area.id === 'beach' ? 0x58d07a : dark(area.outer, 0.92));
  }
  if (area.id === 'dino') { box(30, 0, -190, 80, 26, 60, 0x6b4636); box(30, 26, -190, 54, 18, 42, 0x7d523f); box(30, 44, -190, 30, 12, 26, 0x8f5f49); box(30, 56, -190, 20, 1.5, 17, 0xff6a2b); }
  if (area.id === 'moon') box(-120, 70, -190, 44, 44, 10, 0x3f8fe0), box(-128, 84, -184, 20, 12, 4, 0x57c46a), box(-108, 68, -184, 14, 16, 4, 0x57c46a);

  return { area, index: areaIndex, boxes, signs, solids, ramps, pads, patches, coins, houses, shop, landmark };
}

// ---------------------------------------------------------------- finding the way

const near = (v) => Math.max(0, Math.min(N, Math.round((v - roadAt(0)) / CELL)));

/** The road a spot is on: `across` 1 if the road runs along x, its line, and the crossings each side. */
function onRoad(p) {
  const kx = near(p.x), kz = near(p.z), offX = Math.abs(p.x - roadAt(kx)), offZ = Math.abs(p.z - roadAt(kz));
  const across = offZ <= offX ? 1 : 0, v = across ? p.x : p.z, line = across ? kz : kx;
  const lo = Math.max(0, Math.min(N - 1, Math.floor((v - roadAt(0)) / CELL)));
  return { across, line, ends: across ? [[lo, line], [lo + 1, line]] : [[line, lo], [line, lo + 1]], x: across ? p.x : roadAt(line), z: across ? roadAt(line) : p.z };
}

/** The shortest way by road from `a` to `b` (a stop in the middle of a road): points to go through, and its length. */
export function route(a, b, heading = null) {
  const A = onRoad(a), B = onRoad(b);
  const len = (pts) => pts.reduce((n, p, i) => (i ? n + Math.abs(p.x - pts[i - 1].x) + Math.abs(p.z - pts[i - 1].z) : 0), 0);
  if (A.across === B.across && A.line === B.line) { const pts = [{ x: A.x, z: A.z }, { x: b.x, z: b.z }]; return { pts, len: len(pts) }; }
  let best = null;
  for (const [i, j] of A.ends) for (const [k, m] of B.ends) for (const first of [0, 1]) {
    const mid = first ? [k, j] : [i, m];
    const pts = [{ x: A.x, z: A.z }, [i, j], mid, [k, m], { x: b.x, z: b.z }].map((p) => (Array.isArray(p) ? { x: roadAt(p[0]), z: roadAt(p[1]) } : p))
      .filter((p, n, all) => !n || p.x !== all[n - 1].x || p.z !== all[n - 1].z);
    let cost = len(pts) + pts.length * 3;
    if (heading !== null && pts[1]) { const d = Math.hypot(pts[1].x - pts[0].x, pts[1].z - pts[0].z) || 1; cost -= 10 * ((pts[1].x - pts[0].x) * Math.sin(heading) + (pts[1].z - pts[0].z) * Math.cos(heading)) / d; }
    for (let n = 2; n < pts.length; n++) { const [p, q, s] = [pts[n - 2], pts[n - 1], pts[n]]; if ((q.x - p.x) * (s.x - q.x) + (q.z - p.z) * (s.z - q.z) < 0) cost += 30; } // no doubling back
    if (!best || cost < best.cost) best = { pts, cost };
  }
  return { pts: best.pts, len: len(best.pts) };
}
