/** What Tandem Drift's five worlds look like: colours, small painted patterns, and everything beside the road, all made in code. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface World {
  sky: [string, string, string];
  fog: string;
  sun: string;
  sunny: number;
  hemi: [string, string];
  light: number;
  /** Near the road, further off, and steep bits. */
  grass: [string, string, string];
  road: string;
  line: string;
  dirt: string;
  water: string;
  edge: [string, string];
  /** How tall the hills beside the road are. */
  hills: number;
}

export const LOOK: readonly World[] = [
  { sky: ['#1f8df0', '#7cc8ff', '#eefaff'], fog: '#cdecff', sun: '#fff2cf', sunny: 2.6, hemi: ['#e2f3ff', '#86b35c'], light: 1.5, grass: ['#7fd34a', '#5fbd3f', '#b98a4e'], road: '#6d7688', line: '#ffffff', dirt: '#c8955a', water: '#3fb0ee', edge: ['#ffffff', '#f0503c'], hills: 7 },
  { sky: ['#2a7fe0', '#8fd0ff', '#fff1d8'], fog: '#d8efff', sun: '#fff0d0', sunny: 2.5, hemi: ['#e8f5ff', '#6fa58a'], light: 1.5, grass: ['#58c46a', '#2f9d62', '#8a7a5c'], road: '#66738a', line: '#ffffff', dirt: '#c99a66', water: '#22a6d8', edge: ['#ffffff', '#1f86e0'], hills: 11 },
  { sky: ['#4f7fe0', '#a8ccff', '#ffe6f0'], fog: '#e2ecff', sun: '#fff0ea', sunny: 2.1, hemi: ['#ffffff', '#a9bde6'], light: 1.6, grass: ['#f7fbff', '#dfeaff', '#8fa3cc'], road: '#7f8db0', line: '#ffe14d', dirt: '#b9c3da', water: '#6cc4f0', edge: ['#e8342f', '#ffffff'], hills: 16 },
  { sky: ['#2f8fdf', '#ffd9a0', '#ffe9c8'], fog: '#ffd9ad', sun: '#ffe2b0', sunny: 2.7, hemi: ['#fff0dc', '#d0733c'], light: 1.4, grass: ['#f0a35c', '#e07f3f', '#b8482a'], road: '#8a6f6a', line: '#fff3d0', dirt: '#d58a4c', water: '#2fb8b0', edge: ['#fff3d0', '#c0392b'], hills: 20 },
  { sky: ['#0d0a35', '#3a1f7c', '#c04aa0'], fog: '#5a2f8c', sun: '#d9ccff', sunny: 2.3, hemi: ['#dccfff', '#6b4fb0'], light: 2.1, grass: ['#5a49b8', '#4638a0', '#2b2266'], road: '#544f88', line: '#7ff6ff', dirt: '#7a5fae', water: '#a03fd0', edge: ['#ffe14d', '#ff4fa8'], hills: 9 },
];

const kept = new Map<string, THREE.CanvasTexture>();
/** A small picture painted once. It repeats both ways. */
export function painted(key: string, w: number, h: number, paint: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  let t = kept.get(key);
  if (!t) {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    paint(el.getContext('2d') as CanvasRenderingContext2D);
    t = new THREE.CanvasTexture(el);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    kept.set(key, t);
  }
  return t;
}

const dots = (g: CanvasRenderingContext2D, w: number, h: number, n: number, light: string, dark: string) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = i % 2 ? light : dark;
    g.beginPath();
    g.arc(((i * 73.3) % 101) / 101 * w, ((i * 37.7) % 89) / 89 * h, 1 + (i % 4), 0, 7);
    g.fill();
  }
};

/** The road from edge to edge: across the picture is across the road, and up it is 16 m along. */
export const roadPicture = (world: number, kind: 0 | 1 | 2 | 3) => painted(`road${world}${kind}`, 256, 256, (g) => {
  const w = LOOK[world];
  g.fillStyle = kind === 1 ? w.dirt : kind === 2 ? '#bfeaff' : kind === 3 ? '#d79a5a' : w.road;
  g.fillRect(0, 0, 256, 256);
  if (kind === 3) {
    for (let y = 0; y < 256; y += 32) {
      g.fillStyle = y % 64 ? 'rgba(255,255,255,.16)' : 'rgba(80,30,0,.08)';
      g.fillRect(0, y, 256, 32);
      g.fillStyle = 'rgba(70,30,5,.45)';
      g.fillRect(0, y, 256, 3);
    }
    g.fillStyle = w.edge[1];
    g.fillRect(0, 0, 9, 256);
    g.fillRect(247, 0, 9, 256);
    return;
  }
  if (kind === 2) {
    g.strokeStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 12; i++) {
      g.lineWidth = 2 + (i % 4);
      g.beginPath();
      const x = (i * 67) % 256;
      const y = (i * 41) % 256;
      g.moveTo(x, y);
      g.lineTo(x + 34, y - 46);
      g.stroke();
    }
  } else dots(g, 256, 256, kind ? 120 : 60, 'rgba(255,255,255,.14)', 'rgba(0,0,0,.1)');
  if (kind === 1) {
    g.fillStyle = 'rgba(90,45,15,.18)';
    g.fillRect(62, 0, 34, 256);
    g.fillRect(160, 0, 34, 256);
  } else {
    g.fillStyle = w.line;
    g.fillRect(123, 20, 10, 100);
    g.fillRect(123, 148, 10, 100);
  }
  // Kerbs in two colours.
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = w.edge[(y / 32) % 2];
    g.fillRect(0, y, 13, 32);
    g.fillRect(243, y, 13, 32);
  }
});

export const arrows = (key: string, back: string, front: string) => painted(`arrows${key}`, 128, 128, (g) => {
  g.fillStyle = back;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = front;
  for (const y of [0, 64]) {
    g.beginPath();
    g.moveTo(10, y + 56);
    g.lineTo(64, y + 14);
    g.lineTo(118, y + 56);
    g.lineTo(118, y + 36);
    g.lineTo(64, y - 6);
    g.lineTo(10, y + 36);
    g.fill();
  }
});

/** A shape in one colour, ready to be joined with others. */
export function solid(g: THREE.BufferGeometry, color: string): THREE.BufferGeometry {
  const s = g.index ? g.toNonIndexed() : g;
  for (const name of Object.keys(s.attributes)) if (name !== 'position' && name !== 'normal') s.deleteAttribute(name);
  const c = new THREE.Color(color);
  const n = s.attributes.position.count;
  const list = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(list, i * 3);
  s.setAttribute('color', new THREE.BufferAttribute(list, 3));
  return s;
}
export const join = (list: THREE.BufferGeometry[]): THREE.BufferGeometry => {
  const g = mergeGeometries(list) as THREE.BufferGeometry;
  for (const x of list) x.dispose();
  return g;
};

export const ball = (r: number, x: number, y: number, z: number, c: string, sx = 1, sy = 1, sz = 1, d = 14) =>
  solid(new THREE.SphereGeometry(r, d, Math.max(6, Math.round(d * 0.7))).scale(sx, sy, sz).translate(x, y, z), c);
export const lump = (r: number, x: number, y: number, z: number, c: string, d = 0) => solid(new THREE.IcosahedronGeometry(r, d).translate(x, y, z), c);
export const cone = (r: number, h: number, x: number, y: number, z: number, c: string, n = 8) => solid(new THREE.ConeGeometry(r, h, n).translate(x, y, z), c);
export const tube = (a: number, b: number, h: number, x: number, y: number, z: number, c: string, n = 10) => solid(new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z), c);
export const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: string) => solid(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);
export const ring = (r: number, t: number, x: number, y: number, z: number, c: string, n = 20) => solid(new THREE.TorusGeometry(r, t, 8, n).translate(x, y, z), c);
/** Turned lying down: along z, or along x. */
const lie = (g: THREE.BufferGeometry, how: 'x' | 'z') => (how === 'z' ? g.rotateX(Math.PI / 2) : g.rotateZ(Math.PI / 2));
export const bar = (r: number, len: number, x: number, y: number, z: number, c: string, how: 'x' | 'z', n = 10, r2 = r) => solid(lie(new THREE.CylinderGeometry(r2, r, len, n), how).translate(x, y, z), c);

const pine = (a: string, b: string, tip: string) => () => join([tube(0.28, 0.4, 1.6, 0, 0.8, 0, '#7a5233'), cone(2, 2.8, 0, 2.8, 0, a), cone(1.6, 2.4, 0, 4.3, 0, b), cone(1.1, 2, 0, 5.7, 0, tip)]);
const round = (a: string, b: string, trunk = '#8a5a34') => () => join([tube(0.3, 0.42, 2.2, 0, 1.1, 0, trunk), lump(1.8, 0, 3.5, 0, a, 1), lump(1.2, 1.1, 2.9, 0.5, b, 1), lump(1.1, -0.9, 3, -0.6, b, 1)]);
const rocks = (a: string, b: string) => () => join([lump(1.3, 0, 0.5, 0, a), lump(0.8, 1.3, 0.3, 0.4, b), lump(0.6, -1, 0.2, 0.7, b)]);
const flowers = (...c: string[]) => () => join(c.flatMap((x, i) => {
  const a = i * 2.4;
  const r = 0.3 + i * 0.22;
  return [tube(0.04, 0.05, 0.5, Math.cos(a) * r, 0.25, Math.sin(a) * r, '#3f9c3a', 4), lump(0.2, Math.cos(a) * r, 0.58, Math.sin(a) * r, x)];
}));
const barn = () => join([
  box(7, 4.4, 9, 0, 2.2, 0, '#d8382f'), solid(new THREE.CylinderGeometry(4.3, 4.3, 9.6, 4, 1).rotateY(Math.PI / 4).rotateX(Math.PI / 2).scale(1, 0.62, 1).translate(0, 4.4, 0), '#f4f0e6'),
  box(3, 3.2, 0.2, 0, 1.6, 4.55, '#fff7e8'), box(0.3, 3.2, 0.3, 0, 1.6, 4.6, '#d8382f'), box(1.4, 1.2, 0.2, 0, 5, 4.75, '#5a2320'), tube(1.7, 1.7, 7, 6, 3.5, -1, '#cfd8e6', 16), ball(1.75, 6, 7, -1, '#e8342f', 1, 0.6, 1),
]);
const house = (wall: string, roof: string) => () => join([
  box(5, 3.4, 5, 0, 1.7, 0, wall), cone(4.6, 2.8, 0, 4.8, 0, roof, 4), box(1.1, 2, 0.2, 0, 1, 2.55, '#7a4a2a'), box(1, 1, 0.2, 1.6, 2, 2.55, '#bfeaff'), box(1, 1, 0.2, -1.6, 2, 2.55, '#bfeaff'), box(0.7, 1.6, 0.7, 1.4, 5, -0.8, '#b5543c'),
]);
const cactus = () => join([tube(0.5, 0.55, 4, 0, 2, 0, '#3f9c5a'), ball(0.5, 0, 4, 0, '#3f9c5a'), bar(0.3, 1.2, 0.8, 1.9, 0, '#48ad66', 'x'), tube(0.3, 0.3, 1.4, 1.3, 2.5, 0, '#48ad66'), bar(0.28, 1.1, -0.8, 2.6, 0, '#48ad66', 'x'), tube(0.28, 0.28, 1, -1.2, 3, 0, '#48ad66'), lump(0.25, 0, 4.6, 0, '#ff6fa8')]);
const mesa = () => join([tube(6, 8.5, 6, 0, 3, 0, '#c9552f', 9), tube(5.4, 6, 2.4, 0, 7.2, 0, '#e58a4a', 9), tube(4.4, 5.4, 2.6, 0, 9.7, 0, '#c9552f', 9), tube(4.3, 4.4, 0.6, 0, 11.3, 0, '#f0a35c', 9)]);
const igloo = () => join([ball(3, 0, 0, 0, '#eaf4ff', 1, 1, 1, 12), bar(1.3, 2.6, 0, 0.5, 3.4, '#d4e4fb', 'z', 12), ball(0.95, 0, 0.6, 4.75, '#3b4a7a', 1, 1, 0.1)]);
const tent = (a: string, b: string) => () => join([
  ...Array.from({ length: 8 }, (_, i) => solid(new THREE.CylinderGeometry(3.6, 3.6, 3, 3, 1, true, (i * Math.PI) / 4, Math.PI / 4).translate(0, 1.5, 0), i % 2 ? a : b)),
  ...Array.from({ length: 8 }, (_, i) => solid(new THREE.CylinderGeometry(0.1, 4.3, 3, 3, 1, true, (i * Math.PI) / 4, Math.PI / 4).translate(0, 4.5, 0), i % 2 ? a : b)), ball(0.4, 0, 6.2, 0, '#ffe14d'),
]);
const lamp = (c: string) => () => join([tube(0.12, 0.18, 4.4, 0, 2.2, 0, '#2b2360'), ball(0.65, 0, 4.7, 0, c), ring(0.7, 0.08, 0, 4.7, 0, '#ffffff')]);
const candy = (a: string) => () => join([tube(0.16, 0.16, 3.4, 0, 1.7, 0, '#ffffff'), solid(new THREE.CylinderGeometry(1.4, 1.4, 0.5, 20).rotateX(Math.PI / 2).translate(0, 4, 0), a), ring(0.95, 0.14, 0, 4, 0.26, '#ffffff'), ring(0.45, 0.14, 0, 4, 0.26, '#ffffff')]);
const boat = () => join([solid(new THREE.SphereGeometry(2, 14, 8, 0, 7, Math.PI / 2, Math.PI / 2).scale(0.7, 0.6, 1.5).translate(0, 1, 0), '#ffffff'), box(0.15, 5, 0.15, 0, 3.4, 0.2, '#8a5a34'), solid(new THREE.ConeGeometry(1.8, 4, 3).scale(0.08, 1, 1).translate(0, 3.8, -0.8), '#ff6b4a')]);
const hut = () => join([box(4.6, 3, 4, 0, 2.6, 0, '#4fa8c8'), cone(4, 2, 0, 5.1, 0, '#f0e0b8', 4), box(1.2, 2, 0.2, 0, 2.2, 2.05, '#ffffff'), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => tube(0.18, 0.18, 1.6, x * 1.9, 0.5, z * 1.6, '#8a5a34', 6)))]);

/** What stands beside the road in each world: how many for every 100 m, how near the road, how big. */
export interface Prop { make: () => THREE.BufferGeometry; many: number; near: number; far: number; size: [number, number]; flat?: boolean }
export const PROPS: readonly Prop[][] = [
  [
    { make: round('#4cba45', '#6fd455'), many: 7, near: 3, far: 55, size: [0.8, 1.5] }, { make: round('#ffb347', '#ffd27a'), many: 2, near: 4, far: 50, size: [0.8, 1.2] },
    { make: flowers('#ff5f7a', '#ffffff', '#ffd23f', '#b06bff'), many: 12, near: 0.6, far: 14, size: [0.9, 1.6] }, { make: barn, many: 0.7, near: 16, far: 46, size: [1, 1.2], flat: true },
    { make: house('#fff0cf', '#3f7fd8'), many: 0.8, near: 12, far: 40, size: [0.9, 1.2], flat: true }, { make: () => bar(1.1, 1.6, 0, 1.1, 0, '#f2c14e', 'x', 14), many: 4, near: 2, far: 30, size: [0.9, 1.2] },
  ],
  [
    { make: pine('#1f8a5a', '#2aa36a', '#3bbd7c'), many: 13, near: 3, far: 60, size: [0.8, 1.7] }, { make: round('#58c46a', '#8fdc7a'), many: 3, near: 3, far: 40, size: [0.8, 1.2] },
    { make: rocks('#a7b3c4', '#c3ccd8'), many: 4, near: 1.5, far: 30, size: [0.7, 1.5] }, { make: flowers('#ffffff', '#ff8ad0', '#8fd0ff'), many: 7, near: 0.6, far: 12, size: [0.9, 1.5] },
    { make: hut, many: 0.8, near: 11, far: 36, size: [0.9, 1.2], flat: true }, { make: boat, many: 0.5, near: 12, far: 40, size: [0.8, 1.1], flat: true },
  ],
  [
    { make: pine('#4a8f8a', '#7fc0b8', '#ffffff'), many: 13, near: 3, far: 60, size: [0.8, 1.8] }, { make: rocks('#b7c6ea', '#ffffff'), many: 4, near: 2, far: 34, size: [0.8, 1.7] },
    { make: igloo, many: 0.9, near: 9, far: 34, size: [0.8, 1.2], flat: true }, { make: house('#c98a5a', '#ffffff'), many: 0.7, near: 12, far: 38, size: [0.9, 1.1], flat: true },
    { make: () => join([lump(0.8, 0, 0.8, 0, '#9fe6ff'), solid(new THREE.OctahedronGeometry(1).scale(0.6, 1.8, 0.6).translate(0.7, 1.4, 0), '#c9f4ff'), solid(new THREE.OctahedronGeometry(0.8).scale(0.6, 1.6, 0.6).translate(-0.7, 1, 0.3), '#8fd8ff')]), many: 2, near: 3, far: 26, size: [0.8, 1.6] },
  ],
  [
    { make: cactus, many: 6, near: 2.5, far: 45, size: [0.7, 1.4] }, { make: rocks('#d8713f', '#f0a35c'), many: 8, near: 1.5, far: 40, size: [0.8, 2.2] }, { make: mesa, many: 1.6, near: 22, far: 66, size: [0.8, 1.9], flat: true },
    { make: flowers('#ff6fa8', '#ffe14d', '#ff8a3c'), many: 4, near: 0.6, far: 14, size: [0.9, 1.5] }, { make: house('#f7d9a8', '#c0503a'), many: 0.6, near: 12, far: 38, size: [0.9, 1.1], flat: true },
  ],
  [
    { make: tent('#ff4fa8', '#ffffff'), many: 1.1, near: 9, far: 40, size: [0.9, 1.4], flat: true }, { make: tent('#33d6e8', '#ffe14d'), many: 1.1, near: 9, far: 40, size: [0.9, 1.4], flat: true },
    { make: lamp('#ffe98a'), many: 4, near: 1.2, far: 3, size: [1, 1] }, { make: candy('#ff5f9a'), many: 2.4, near: 3, far: 30, size: [0.8, 1.6] }, { make: candy('#5fd8ff'), many: 2.4, near: 3, far: 30, size: [0.8, 1.6] },
    { make: round('#7a5fe0', '#a98bff', '#3a2f76'), many: 5, near: 3, far: 55, size: [0.8, 1.5] },
  ],
];

/** Glows at night: these are drawn without shade in the last world. */
export const NIGHT = 4;
