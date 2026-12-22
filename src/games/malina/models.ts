/**
 * Every shape in Malina, made in code (docs/MALINA-PLAN.md): the two heroes and their tools, nibblers, towers, the bush and
 * each land's scenery. Each is one joined shape with its colours on its corners, so a crowd of forty is one drawing. Models
 * stand on y = 0 and look along +z.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { FoeKind, TowerKind } from '../../../shared/malina/config';
import type { Seat } from '../../../shared/duo/types';

type G = THREE.BufferGeometry;
type V = [number, number, number];

/** Any shape in one colour, a little darker underneath, ready to be joined. */
function solid(g: G, color: string): G {
  const f = g.index ? g.toNonIndexed() : g;
  if (!f.getAttribute('normal')) f.computeVertexNormals();
  for (const name of Object.keys(f.attributes)) if (name !== 'position' && name !== 'normal') f.deleteAttribute(name);
  const n = f.getAttribute('normal');
  const c = new THREE.Color(color);
  const col = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) {
    const k = 0.86 + 0.14 * n.getY(i);
    col.set([c.r * k, c.g * k, c.b * k], i * 3);
  }
  f.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return f;
}
export function join(parts: G[]): G {
  const g = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  return g;
}
const ball = (r: number, at: V, c: string, s: V = [1, 1, 1], detail = r < 0.13 ? 0 : 1): G => solid(new THREE.IcosahedronGeometry(r, detail).scale(...s).translate(...at), c);
const smooth = (r: number, at: V, c: string, s: V = [1, 1, 1], w = 12, h = 8): G => solid(new THREE.SphereGeometry(r, w, h).scale(...s).translate(...at), c);
const tube = (top: number, low: number, h: number, at: V, c: string, n = 10): G => solid(new THREE.CylinderGeometry(top, low, h, n).translate(...at), c);
const cone = (r: number, h: number, at: V, c: string, n = 8, tip: V = [0, 0, 0]): G => solid(new THREE.ConeGeometry(r, h, n).rotateX(tip[0]).rotateY(tip[1]).rotateZ(tip[2]).translate(...at), c);
const box = (s: V, at: V, c: string, turn: V = [0, 0, 0]): G => solid(new THREE.BoxGeometry(...s).rotateX(turn[0]).rotateY(turn[1]).rotateZ(turn[2]).translate(...at), c);
const ring = (r: number, w: number, at: V, c: string, flat = true, n = 18): G => {
  const g = new THREE.TorusGeometry(r, w, 6, n);
  return solid((flat ? g.rotateX(Math.PI / 2) : g).translate(...at), c);
};
/** Two bright eyes, looking ahead. */
const eyes = (x: number, y: number, z: number, r: number, up = 0): G[] => [-1, 1].flatMap((s) => [
  ball(r, [s * x, y, z], '#ffffff'), ball(r * 0.55, [s * x * 0.94, y + up + r * 0.12, z + r * 0.72], '#1c1830'),
]);

// ------------------------------------------------------------ heroes

export const HERO = [
  { name: 'Prickle', main: '#d92f5d', dark: '#8f1438', light: '#ffb3c7' },
  { name: 'Brock', main: '#1f7fb8', dark: '#0d4a75', light: '#aee2ff' },
] as const;

export function heroShape(seat: Seat): G {
  const c = HERO[seat];
  const parts: G[] = [];
  // Boots, trousers and a round jersey.
  for (const s of [-1, 1]) parts.push(ball(0.15, [s * 0.17, 0.12, 0.06], '#5b3a26', [1, 0.8, 1.35]), tube(0.1, 0.12, 0.25, [s * 0.17, 0.28, 0], '#4b567a', 8));
  parts.push(smooth(0.36, [0, 0.6, 0], c.main, [1, 0.95, 0.9]), ring(0.24, 0.085, [0, 0.86, 0.02], seat ? '#ffd257' : '#ffe9a8'), box([0.13, 0.34, 0.07], [0.17, 0.7, 0.28], seat ? '#ffd257' : '#ffe9a8', [0.25, 0, 0.15]));
  if (seat === 0) {
    // A hedgehog: spikes all down the back, a pointed nose.
    parts.push(smooth(0.37, [0, 1.17, 0.02], '#f3d3a6', [1, 0.92, 0.96]), smooth(0.4, [0, 1.24, -0.09], '#8a5a3a', [1.02, 0.96, 0.92]));
    for (let row = 0; row < 4; row++) for (let i = 0; i < 7 - (row % 2); i++) {
      const a = ((i + (row % 2) * 0.5 + 0.5) / 7) * Math.PI * 1.25 - Math.PI * 0.625;
      const t = 0.25 + row * 0.45;
      const [nx, ny, nz] = [Math.sin(a) * Math.sin(t + 0.3), Math.cos(t), -Math.cos(a) * Math.sin(t + 0.3)];
      const g = new THREE.ConeGeometry(0.085, 0.27, 5);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, ny, nz).normalize()));
      parts.push(solid(g.translate(nx * 0.43, 1.24 + ny * 0.4, -0.08 + nz * 0.42), row % 2 ? '#6b4128' : '#a87046'));
    }
    parts.push(cone(0.15, 0.32, [0, 1.09, 0.42], '#f3d3a6', 10, [Math.PI / 2, 0, 0]), ball(0.075, [0, 1.11, 0.59], '#2b1c1c'), ball(0.1, [-0.31, 1.4, 0.05], '#e0a878'), ball(0.1, [0.31, 1.4, 0.05], '#e0a878'));
    parts.push(...eyes(0.14, 1.24, 0.3, 0.085), ball(0.06, [-0.25, 1.09, 0.28], '#ff9b9b'), ball(0.06, [0.25, 1.09, 0.28], '#ff9b9b'));
  } else {
    // A badger: white face, two black stripes over the eyes.
    parts.push(smooth(0.41, [0, 1.19, 0], '#f7f5ef', [1, 0.92, 0.98]), smooth(0.41, [0, 1.22, -0.08], '#7b8290', [1.02, 0.95, 0.94]));
    for (const s of [-1, 1]) parts.push(ball(0.15, [s * 0.18, 1.28, 0.2], '#262a35', [0.72, 1.35, 1.1], 2), ball(0.12, [s * 0.32, 1.52, -0.05], '#262a35'), ball(0.06, [s * 0.32, 1.55, 0.03], '#ffffff'));
    parts.push(ball(0.16, [0, 1.06, 0.34], '#f7f5ef', [1, 0.8, 1.2], 2), ball(0.085, [0, 1.11, 0.52], '#1d1f28'), ...eyes(0.17, 1.24, 0.31, 0.085), ball(0.2, [0, 0.42, -0.36], '#7b8290', [0.8, 0.8, 1.3]));
  }
  return join(parts);
}
/** The arm with a tool in it, turning at the shoulder (0, 0, 0). */
export function toolShape(tool: number, seat: Seat): G {
  const skin = seat ? '#7b8290' : '#e0b483';
  const p: G[] = [ball(0.12, [0, -0.02, 0.06], HERO[seat].main), tube(0.075, 0.075, 0.24, [0, -0.1, 0.18], HERO[seat].main, 8), ball(0.1, [0, -0.16, 0.3], skin)];
  const stick = (len: number, c: string, r = 0.035) => p.push(solid(new THREE.CylinderGeometry(r, r, len, 7).translate(0, len / 2 - 0.25, 0).translate(0, -0.16, 0.3), c));
  const y = -0.41;
  switch (tool) {
    case 1: stick(1, '#c98d4e', 0.045); p.push(ball(0.22, [0, y + 1.1, 0.3], '#d9a05e', [1, 1.25, 0.5], 2)); break;
    case 2: stick(0.7, '#b06be0'); p.push(ring(0.2, 0.045, [0, y + 0.95, 0.3], '#ffd257', false), ball(0.13, [0, y + 0.95, 0.3], '#bff3ff')); break;
    case 3: stick(0.55, '#7a4a2e'); for (let i = 0; i < 5; i++) p.push(ball(0.16, [Math.sin(i * 1.3) * 0.09, y + 0.62 + i * 0.11, 0.3 + Math.cos(i * 1.3) * 0.09], ['#ff9ad0', '#ffd257', '#8fe3ff'][i % 3])); break;
    case 4: stick(1.1, '#6b4a34'); p.push(solid(new THREE.ConeGeometry(0.52, 0.42, 8, 1).translate(0, y + 1.05, 0.3), '#ff6f4f'), ball(0.06, [0, y + 1.3, 0.3], '#ffd257')); break;
    case 5: stick(0.5, '#3a3f4c', 0.05); p.push(tube(0.32, 0.27, 0.1, [0, 0, 0], '#59606e', 16).rotateX(Math.PI / 2).translate(0, y + 0.82, 0.3), tube(0.26, 0.26, 0.02, [0, 0, 0], '#8a93a6', 16).rotateX(Math.PI / 2).translate(0, y + 0.82, 0.36)); break;
    case 6: stick(0.45, '#4f86c6', 0.05); p.push(smooth(0.23, [0, y + 0.72, 0.3], '#d8f4ff'), tube(0.2, 0.22, 0.12, [0, y + 0.52, 0.3], '#4f86c6'), ball(0.08, [0, y + 0.7, 0.32], '#ffffff')); break;
    case 7: p.push(smooth(0.26, [0, y + 0.42, 0.36], '#38b6ff', [1, 1.15, 1]), cone(0.07, 0.1, [0, y + 0.75, 0.36], '#1f7fb8')); break;
    case 8: p.push(tube(0.3, 0.3, 0.34, [0, 0, 0], '#e5432f', 16).translate(0, y + 0.4, 0.46), tube(0.31, 0.31, 0.05, [0, y + 0.58, 0.46], '#fff3d6', 16), tube(0.31, 0.31, 0.05, [0, y + 0.22, 0.46], '#ffd257', 16)); break;
    case 9: stick(1.15, '#b0793e', 0.045); p.push(box([0.5, 0.07, 0.07], [0, y + 1.15, 0.3], '#ffcf3a')); for (let i = -2; i <= 2; i++) p.push(box([0.045, 0.06, 0.24], [i * 0.115, y + 1.15, 0.42], '#ffe27a')); break;
    default: stick(1, '#c98d4e'); p.push(tube(0.07, 0.22, 0.36, [0, 0, 0], '#ffd76a', 9).rotateX(Math.PI).translate(0, y + 1.1, 0.3), tube(0.09, 0.09, 0.08, [0, y + 0.95, 0.3], '#d92f5d', 9));
  }
  return join(p);
}

// ------------------------------------------------------------ nibblers

const legs = (n: number, x: number, z: number, h: number, c: string): G[] => Array.from({ length: n * 2 }, (_, i) => tube(0.045, 0.035, h, [(i % 2 ? 1 : -1) * x, h / 2, (Math.floor(i / 2) - (n - 1) / 2) * z], c, 5));
const FOE_SHAPES: Record<FoeKind, () => G[]> = {
  nib: () => [
    ...[0, 1, 2].map((i) => ball(0.26 - i * 0.03, [0, 0.27, -0.1 - i * 0.3], i % 2 ? '#a9d94a' : '#7fc23c', [1, 1, 1], 1)), smooth(0.33, [0, 0.42, 0.25], '#8fd147'), ...eyes(0.14, 0.5, 0.49, 0.095),
    ball(0.05, [-0.15, 0.82, 0.22], '#ff7a4a'), ball(0.05, [0.15, 0.82, 0.22], '#ff7a4a'), tube(0.02, 0.02, 0.16, [-0.15, 0.72, 0.22], '#4d7a22', 4), tube(0.02, 0.02, 0.16, [0.15, 0.72, 0.22], '#4d7a22', 4), ball(0.06, [0, 0.33, 0.56], '#c2443a', [1.6, 0.7, 0.6]),
  ],
  ant: () => [
    ball(0.24, [0, 0.4, -0.34], '#c8482e', [1, 0.9, 1.25], 2), ball(0.17, [0, 0.4, 0], '#e06038'), smooth(0.24, [0, 0.5, 0.29], '#e06038', [1, 1, 0.95], 12, 8), ...eyes(0.11, 0.57, 0.46, 0.08),
    ...legs(3, 0.2, 0.17, 0.32, '#7a2a1c'), tube(0.02, 0.02, 0.26, [-0.1, 0.8, 0.36], '#7a2a1c', 4), tube(0.02, 0.02, 0.26, [0.1, 0.8, 0.36], '#7a2a1c', 4), ring(0.2, 0.05, [0, 0.38, 0.08], '#ffe14d', false, 12),
  ],
  moth: () => [
    ball(0.24, [0, 0, 0], '#e8c9f2', [1, 1, 1.45], 2), smooth(0.22, [0, 0.08, 0.36], '#f5e2fb', [1, 1, 1], 12, 8), ...eyes(0.1, 0.14, 0.53, 0.08),
    ...[-1, 1].flatMap((s) => [solid(new THREE.CircleGeometry(0.44, 9).rotateX(-Math.PI / 2).rotateZ(s * 0.35).translate(s * 0.5, 0.13, 0.08), '#a06bd6'), solid(new THREE.CircleGeometry(0.44, 9).rotateX(Math.PI / 2).rotateZ(s * 0.35).translate(s * 0.5, 0.12, 0.08), '#a06bd6'), solid(new THREE.CircleGeometry(0.28, 8).rotateX(-Math.PI / 2).rotateZ(s * 0.3).translate(s * 0.36, 0.1, -0.4), '#c795ee'), solid(new THREE.CircleGeometry(0.15, 8).rotateX(-Math.PI / 2).rotateZ(s * 0.35).translate(s * 0.55, 0.17, 0.1), '#ffe38a')]),
    cone(0.05, 0.25, [-0.1, 0.36, 0.38], '#7a4aa8', 5, [0, 0, 0.3]), cone(0.05, 0.25, [0.1, 0.36, 0.38], '#7a4aa8', 5, [0, 0, -0.3]),
  ],
  snail: () => [
    ball(0.3, [0, 0.18, 0], '#f0c27a', [1.1, 0.6, 2.4], 2), smooth(0.25, [0, 0.42, 0.68], '#f7d79a', [1, 1, 1], 12, 8), smooth(0.52, [0, 0.62, -0.12], '#4f7fc9', [0.72, 1, 1], 16, 10), ...[-1, 1].flatMap((s) => [ring(0.32, 0.055, [0, 0, 0], '#a9c8f5', false, 16).rotateY(Math.PI / 2).translate(s * 0.33, 0.62, -0.12), ring(0.14, 0.05, [0, 0, 0], '#ffe38a', false, 12).rotateY(Math.PI / 2).translate(s * 0.37, 0.62, -0.12)]),
    ...[-1, 1].flatMap((s) => [tube(0.035, 0.035, 0.26, [s * 0.12, 0.72, 0.72], '#f0c27a', 5), ball(0.1, [s * 0.12, 0.88, 0.74], '#ffffff'), ball(0.055, [s * 0.12, 0.89, 0.82], '#1c1830')]),
  ],
  gnaw: () => [
    smooth(0.4, [0, 0.48, -0.1], '#96613a', [1, 1, 1.1], 14, 9), smooth(0.31, [0, 0.82, 0.3], '#a8703f', [1, 0.95, 1], 12, 8), ball(0.17, [0, 0.72, 0.55], '#d9a877', [1.2, 0.8, 0.9]), ball(0.07, [0, 0.83, 0.66], '#2b1c1c'), box([0.15, 0.17, 0.05], [0, 0.57, 0.66], '#fffbe8'), ...eyes(0.13, 0.95, 0.52, 0.075),
    ball(0.09, [-0.24, 1.07, 0.25], '#7a4a2a'), ball(0.09, [0.24, 1.07, 0.25], '#7a4a2a'), box([0.38, 0.08, 0.56], [0, 0.25, -0.7], '#5b3a26', [0.25, 0, 0]), ...legs(2, 0.22, 0.4, 0.16, '#5b3a26'), tube(0.3, 0.33, 0.13, [0, 1.1, 0.27], '#ffc93a', 12),
  ],
  jelly: () => [smooth(0.55, [0, 0.42, 0], '#ff7fb2', [1, 0.85, 1], 16, 10), smooth(0.36, [0, 0.72, -0.02], '#ffa9cd', [1, 0.7, 1], 12, 8), ...eyes(0.19, 0.58, 0.45, 0.11), ball(0.08, [0, 0.38, 0.52], '#a32a60', [1.7, 0.8, 0.5]), ball(0.1, [-0.2, 0.92, 0.12], '#ffe6f1')],
  blob: () => [smooth(0.32, [0, 0.26, 0], '#ff9cc6', [1, 0.88, 1], 12, 8), ...eyes(0.11, 0.34, 0.27, 0.075), ball(0.05, [0, 0.21, 0.31], '#a32a60', [1.6, 0.8, 0.5])],
  boar: () => [
    smooth(0.62, [0, 0.72, -0.15], '#6f5a78', [0.95, 0.92, 1.2], 16, 10), smooth(0.42, [0, 0.72, 0.55], '#836b8e', [1, 0.95, 1], 14, 9), tube(0.2, 0.2, 0.16, [0, 0, 0], '#e8a4b4', 12).rotateX(Math.PI / 2).translate(0, 0.62, 0.97), ball(0.045, [-0.07, 0.63, 1.05], '#5b2c3c'), ball(0.045, [0.07, 0.63, 1.05], '#5b2c3c'), ...eyes(0.19, 0.9, 0.86, 0.085),
    ...[-1, 1].flatMap((s) => [cone(0.07, 0.26, [s * 0.27, 0.64, 0.92], '#fffbe8', 6, [0.4, 0, -s * 0.3]), cone(0.13, 0.26, [s * 0.28, 1.14, 0.42], '#5a4763', 6)]), ...[-0.5, -0.2, 0.1].map((z) => cone(0.12, 0.3, [0, 1.35, z], '#4a3852', 5)), ...legs(2, 0.32, 0.65, 0.28, '#4a3852'),
  ],
  gold: () => [
    smooth(0.4, [0, 0.4, -0.06], '#ffc21f', [0.95, 0.75, 1.15], 14, 9), box([0.03, 0.03, 0.8], [0, 0.71, -0.06], '#a86a00'), ball(0.24, [0, 0.4, 0.42], '#ffdf6b', [1, 0.9, 0.8], 2), ...eyes(0.11, 0.5, 0.55, 0.08), ...legs(3, 0.33, 0.24, 0.24, '#8a5600'),
    ...[-1, 1].flatMap((s) => [ball(0.09, [s * 0.22, 0.64, 0.06], '#fff6cf'), ball(0.08, [s * 0.21, 0.6, -0.26], '#fff6cf')]), ball(0.12, [0, 0.86, -0.02], '#ff4f7f'), ball(0.09, [-0.09, 0.8, 0.04], '#ff4f7f'), ball(0.09, [0.09, 0.8, 0.04], '#ff4f7f'),
  ],
  baron: () => [
    smooth(1.05, [0, 1.05, -0.2], '#2f8f7a', [0.95, 0.8, 1.15], 20, 12), box([0.06, 0.06, 2], [0, 1.88, -0.2], '#145244'), smooth(0.6, [0, 1.05, 0.95], '#37a78f', [1.05, 0.95, 0.85]), ...eyes(0.27, 1.28, 1.36, 0.17), cone(0.17, 0.95, [0, 1.75, 1.25], '#ffd76a', 8, [0.45, 0, 0]), ...legs(3, 0.85, 0.65, 0.6, '#145244'),
    tube(0.42, 0.34, 0.3, [0, 1.95, 0.75], '#ffc93a', 8), ...[0, 1, 2, 3].map((i) => ball(0.09, [Math.sin(i * 1.57) * 0.4, 2.16, 0.75 + Math.cos(i * 1.57) * 0.4], '#ff5f7f')), ball(0.1, [0, 0.72, 1.45], '#145244', [2.6, 0.6, 0.5]),
  ],
  queen: () => [
    smooth(0.6, [0, 0, -0.1], '#ffd9ef', [1, 1, 1.5]), smooth(0.52, [0, 0.2, 0.95], '#fff0fa'), ...eyes(0.23, 0.34, 1.35, 0.17), tube(0.36, 0.3, 0.26, [0, 0.76, 0.9], '#ffc93a', 8), ...[0, 1, 2].map((i) => cone(0.09, 0.22, [Math.sin(i * 2.1) * 0.28, 0.98, 0.9 + Math.cos(i * 2.1) * 0.28], '#ffe38a', 5)),
    ...[-1, 1].flatMap((s) => [1, -1].flatMap((up) => [solid(new THREE.CircleGeometry(1.15, 14).rotateX((-up * Math.PI) / 2).rotateZ(s * 0.3).translate(s * 1.35, 0.35 + up * 0.01, 0.2), '#e86bb0'), solid(new THREE.CircleGeometry(0.75, 12).rotateX((-up * Math.PI) / 2).rotateZ(s * 0.25).translate(s * 0.95, 0.25 + up * 0.01, -0.95), '#ffa0d2')])), ...[-1, 1].map((s) => solid(new THREE.CircleGeometry(0.42, 10).rotateX(-Math.PI / 2).rotateZ(s * 0.3).translate(s * 1.5, 0.44, 0.25), '#ffe38a')),
  ],
  shell: () => [
    ball(0.7, [0, 0.4, 0], '#e0a86a', [1.1, 0.6, 2.3], 2), smooth(0.55, [0, 1, 1.45], '#f0c48a'), smooth(1.25, [0, 1.45, -0.2], '#8a94ab', [0.75, 1, 1], 20, 12), ...[-1, 1].flatMap((s) => [ring(0.8, 0.12, [0, 0, 0], '#c9d2e4', false, 20).rotateY(Math.PI / 2).translate(s * 0.82, 1.45, -0.2), ring(0.35, 0.11, [0, 0, 0], '#ffd257', false, 14).rotateY(Math.PI / 2).translate(s * 0.92, 1.45, -0.2)]),
    ...eyes(0.24, 1.15, 1.86, 0.16), tube(0.57, 0.6, 0.35, [0, 1.42, 1.45], '#aab4c8', 14), cone(0.12, 0.7, [0, 1.9, 1.4], '#d92f5d', 6), ...[-0.6, 0, 0.6].map((z) => cone(0.18, 0.4, [0, 2.7 - Math.abs(z) * 0.4, z - 0.2], '#ffd257', 5)),
  ],
  toad: () => [
    smooth(1.1, [0, 0.95, -0.1], '#d9542a', [1.1, 0.82, 1.05], 20, 12), smooth(0.85, [0, 0.62, 0.35], '#ffc07a', [1.1, 0.7, 1]), ...[-1, 1].flatMap((s) => [ball(0.36, [s * 0.5, 1.72, 0.45], '#e96a34', [1, 1, 1], 2), ball(0.25, [s * 0.5, 1.8, 0.64], '#ffffff', [1, 1, 1], 2), ball(0.14, [s * 0.5, 1.84, 0.83], '#1c1830'), ball(0.42, [s * 1.05, 0.35, 0.35], '#b83f1e', [0.8, 0.8, 1.4])]),
    ball(0.1, [0, 1.02, 1.05], '#7a1f10', [6, 0.5, 0.8]), ...[[0.5, 1.6, -0.5], [-0.3, 1.75, -0.35], [0, 1.6, -0.85], [-0.8, 1.3, -0.4], [0.85, 1.25, -0.1]].map((p) => ball(0.17, p as V, '#ffd23f')),
  ],
  frost: () => [
    smooth(0.95, [0, 0.95, 0], '#eaf6ff', [1, 0.95, 0.95], 18, 12), smooth(0.66, [0, 2.05, 0.1], '#f7fcff'), ...eyes(0.24, 2.17, 0.66, 0.14), cone(0.13, 0.6, [0, 2, 0.95], '#ff9a3d', 7, [Math.PI / 2, 0, 0]), ...[0, 1, 2, 3, 4].map((i) => cone(0.13, 0.55, [Math.sin(i * 1.256) * 0.42, 2.72, 0.1 + Math.cos(i * 1.256) * 0.42], '#7fd6ff', 5)),
    ring(0.58, 0.16, [0, 1.58, 0.05], '#4f8fe0'), ...[-1, 1].flatMap((s) => [ball(0.32, [s * 0.95, 1.2, 0.3], '#dff1ff', [1, 1, 1], 2), cone(0.13, 0.75, [s * 1.0, 1.65, 0.35], '#9fe6ff', 5)]), ...[0, 1, 2].map((i) => ball(0.08, [0, 0.75 + i * 0.3, 0.9 - Math.abs(i - 1) * 0.06], '#3a5fa8')),
  ],
};
export const foeShape = (k: FoeKind): G => join(FOE_SHAPES[k]());

// ------------------------------------------------------------ towers

const LEAF = ['#5fb04a', '#4b9bd6', '#e0a11f'] as const;
/** The standing part, taller and trimmed as it goes up a level. */
export function towerBase(k: TowerKind, l: number): G {
  const h = 0.75 + l * 0.22;
  const trim = LEAF[l - 1];
  const wood = { pea: '#b98a56', melon: '#a8784a', fern: '#8fa8b8', pepper: '#8a5a4a', storm: '#8d86a8' }[k];
  const p: G[] = [tube(0.86, 0.95, 0.22, [0, 0.11, 0], '#a7a294', 10), tube(0.55, 0.7, h, [0, 0.2 + h / 2, 0], wood, 9), ring(0.6, 0.08, [0, 0.2 + h, 0], trim, true, 14)];
  for (let i = 0; i < l; i++) p.push(ball(0.13, [Math.sin(i * 2.1 + 0.5) * 0.78, 0.28, Math.cos(i * 2.1 + 0.5) * 0.78], '#e2305f'));
  return join(p);
}
export const headHeight = (l: number) => 0.98 + l * 0.22;
/** The part that turns and fires, on top of the base. */
export function towerHead(k: TowerKind, l: number): G {
  const s = 1 + (l - 1) * 0.13;
  const p: G[] = [];
  if (k === 'pea') {
    p.push(smooth(0.4, [0, 0.36, 0], '#6fc24a'), tube(0.17, 0.21, 0.55, [0, 0, 0], '#5aa83a', 10).rotateX(Math.PI / 2).translate(0, 0.4, 0.5), ring(0.19, 0.05, [0, 0.4, 0.78], '#c9f09a', false, 12), ...eyes(0.15, 0.62, 0.25, 0.09), solid(new THREE.ConeGeometry(0.16, 0.5, 5).rotateX(-1).translate(0, 0.62, -0.4), '#3f8a34'));
    if (l > 1) p.push(ball(0.17, [0.42, 0.42, 0.1], '#8fd75e'), ball(0.17, [-0.42, 0.42, 0.1], '#8fd75e'));
  } else if (k === 'melon') {
    p.push(box([0.75, 0.16, 0.9], [0, 0.1, 0], '#7a4f2c'), box([0.12, 0.12, 1], [0, 0.42, -0.1], '#c98d4e', [-0.5, 0, 0]), smooth(0.33, [0, 0.82, -0.52], '#3f9a45', [1, 0.9, 1], 14, 9), ...[0, 1, 2].map((i) => ring(0.332, 0.03, [0, 0, 0], '#a5e06a', false, 14).rotateY((i * Math.PI) / 3).translate(0, 0.82, -0.52)));
    if (l > 1) p.push(smooth(0.2, [0.32, 0.36, 0.3], '#ff5f6b', [1, 1, 1], 10, 7), smooth(0.2, [-0.32, 0.36, 0.3], '#ff5f6b', [1, 1, 1], 10, 7));
  } else if (k === 'fern') {
    for (let i = 0; i < 5 + l; i++) p.push(solid(new THREE.ConeGeometry(0.13, 0.95, 4).translate(0, 0.45, 0).rotateX(0.75).rotateY((i / (5 + l)) * Math.PI * 2).translate(0, 0.1, 0), i % 2 ? '#8fe6ff' : '#4fbfe8'));
    p.push(solid(new THREE.OctahedronGeometry(0.3).scale(0.8, 1.5, 0.8).translate(0, 0.62, 0), '#e2fbff'));
  } else if (k === 'pepper') {
    p.push(smooth(0.44, [0, 0.36, 0], '#e5432f', [1, 0.95, 1]), tube(0.25, 0.32, 0.2, [0, 0.74, 0], '#b52a1c', 12), tube(0.17, 0.22, 0.4, [0, 0, 0], '#b52a1c', 10).rotateX(1.2).translate(0, 0.45, 0.45), solid(new THREE.ConeGeometry(0.2, 0.42, 7).translate(0, 1, 0), '#ffb02e'), ...eyes(0.16, 0.56, 0.35, 0.09));
    if (l > 1) p.push(solid(new THREE.ConeGeometry(0.12, 0.3, 6).translate(0.3, 0.86, -0.1), '#ffd257'), solid(new THREE.ConeGeometry(0.12, 0.3, 6).translate(-0.3, 0.86, -0.1), '#ffd257'));
  } else {
    p.push(tube(0.05, 0.05, 1.05, [-0.42, 0.5, 0], '#5a5274', 6), tube(0.05, 0.05, 1.05, [0.42, 0.5, 0], '#5a5274', 6), box([1, 0.1, 0.12], [0, 1.03, 0], '#5a5274'), solid(new THREE.CylinderGeometry(0.14, 0.37, 0.52, 12).translate(0, 0.68, 0), '#ffd257'), ring(0.37, 0.05, [0, 0.43, 0], '#e09a1a', true, 14), ball(0.11, [0, 0.36, 0], '#7ab8ff'), solid(new THREE.OctahedronGeometry(0.17).scale(0.8, 1.4, 0.8).translate(0, 1.32, 0), '#bfe4ff'));
  }
  return join(p).scale(s, s, s);
}

/** The raspberry bush: leaves all round, big berries, a heart of one on top. `eaten` 0 to 3 takes berries and leaves away. */
export function bushShape(eaten: number): G {
  const p: G[] = [tube(1.35, 1.6, 0.35, [0, 0.17, 0], '#7a5236', 14), tube(0.28, 0.4, 0.8, [0, 0.6, 0], '#6b4a34', 8)];
  const leaf = ['#4fae45', '#62ad46', '#92a848', '#a8945a'][eaten];
  const at: V[] = [[0, 1.35, 0], [0.8, 1.05, 0.2], [-0.8, 1.05, 0.15], [0.1, 1.05, 0.85], [0, 1.05, -0.8], [0.55, 1.75, 0.2], [-0.5, 1.8, 0.1], [0, 2.1, -0.1]];
  at.slice(0, 8 - eaten).forEach((v, i) => p.push(ball(0.72 - (i > 4 ? 0.14 : 0), v, i % 2 ? leaf : new THREE.Color(leaf).offsetHSL(0, 0, 0.05).getStyle(), [1, 0.85, 1], 2)));
  const berry = (x: number, y: number, z: number, r: number) => {
    // The little ones are far off: fewer beads.
    const beads = r > 0.4 ? 6 : 3;
    for (let i = 0; i < beads; i++) p.push(ball(r * (r > 0.4 ? 0.52 : 0.62), [x + Math.cos((i / beads) * 6.28) * r * 0.45, y + (i % 2 ? 0.15 : -0.15) * r, z + Math.sin((i / beads) * 6.28) * r * 0.45], '#e2305f'));
    p.push(ball(r * 0.5, [x, y + r * 0.45, z], '#ff5f88'), ball(r * 0.45, [x, y - r * 0.5, z], '#c41f4c'), cone(r * 0.55, r * 0.4, [x, y + r * 0.9, z], '#8ee06a', 5));
  };
  const spots: V[] = [[0.75, 1.2, 0.85], [-0.8, 1.25, 0.8], [0.05, 1.5, 1], [1.2, 1.35, -0.1], [-1.2, 1.3, -0.1], [0.55, 2, 0.6], [-0.55, 1.95, 0.6], [0.3, 1.05, 1.4], [-0.4, 0.95, 1.35]];
  spots.slice(0, 9 - eaten * 2).forEach((v) => berry(v[0], v[1], v[2], 0.25));
  berry(0, 2.65 - eaten * 0.12, 0.1, 0.5);
  return join(p);
}

// ------------------------------------------------------------ the five lands

export interface LandLook {
  grass: string; blade: string; path: string; edge: string; dot: string;
  sky: string; sun: string; sunny: number; up: string; down: string; glow: number;
}
export const LOOKS: readonly LandLook[] = [
  { grass: '#7cc653', blade: '#a4e070', path: '#e8c98e', edge: '#c39a5c', dot: '#fff6cf', sky: '#aee3ff', sun: '#fff2d0', sunny: 2.3, up: '#eaf7ff', down: '#8fae66', glow: 1.7 },
  { grass: '#2f8a80', blade: '#4fb8a4', path: '#a9b6dc', edge: '#6f7fb8', dot: '#d9f7ff', sky: '#28557f', sun: '#e6e4ff', sunny: 1.9, up: '#cfe6ff', down: '#3a7a80', glow: 1.7 },
  { grass: '#c9a63f', blade: '#e6c75f', path: '#cfc7bb', edge: '#9a8f80', dot: '#ff8f4a', sky: '#ffdca8', sun: '#ffe6b8', sunny: 2.2, up: '#fff1da', down: '#a8854a', glow: 1.7 },
  { grass: '#6a4a58', blade: '#84606c', path: '#d98a4e', edge: '#8a3f2a', dot: '#ffb347', sky: '#5c2a34', sun: '#ffd9a8', sunny: 2.1, up: '#ffd6bc', down: '#a2502f', glow: 1.7 },
  { grass: '#5f8296', blade: '#7fa3b5', path: '#cdd3e4', edge: '#8790ae', dot: '#f3f6ff', sky: '#93aabf', sun: '#f3f6ff', sunny: 1.7, up: '#f0f6ff', down: '#6d8596', glow: 1.9 },
];
const crystal = (h: number, c: string): G => solid(new THREE.OctahedronGeometry(0.45).scale(0.8, h, 0.8).translate(0, h * 0.35, 0), c);
type Decor = (n: number) => G[];
const tree = (c: string, d: string, dots?: string): Decor => () => [tube(0.2, 0.3, 1.3, [0, 0.65, 0], '#8a5a34', 7), ball(1.05, [0, 1.95, 0], c), ball(0.75, [0.62, 1.5, 0.3], d), ball(0.7, [-0.6, 1.6, 0.2], d), ...(dots ? [[0.5, 2.1, 0.85], [-0.5, 1.8, 0.8], [0, 1.5, 0.95], [0.9, 1.5, 0.75]].map((p) => ball(0.14, p as V, dots, [1, 1, 1], 0)) : [])];
const stone = (c: string): Decor => () => [ball(0.55, [0, 0.25, 0], c, [1.2, 0.8, 1]), ball(0.32, [0.6, 0.15, 0.25], c, [1, 0.8, 1])];
/** Each land's big things (round the outside) and little ones (anywhere off the paths). */
export const DECOR: readonly { big: Decor[]; small: Decor[] }[] = [
  { big: [tree('#4fa83f', '#66bd4a'), tree('#5cb548', '#7ccc58', '#ff5f6b'), () => [box([2.2, 1.1, 0.7], [0, 0.55, 0], '#3f9a45'), ball(0.2, [-0.6, 1.15, 0.2], '#ffffff', [1, 1, 1], 0), ball(0.2, [0.4, 1.2, 0.1], '#ffd257', [1, 1, 1], 0)]], small: [(n) => [tube(0.03, 0.03, 0.35, [0, 0.17, 0], '#3f8a34', 4), ball(0.14, [0, 0.38, 0], ['#ff7fb2', '#ffffff', '#ffd257', '#b58aff'][n % 4])], () => [cone(0.12, 0.4, [0, 0.2, 0], '#5cb548', 4), cone(0.1, 0.3, [0.15, 0.15, 0.05], '#7ccc58', 4)]] },
  { big: [() => [crystal(3.2, '#7fe8ff'), crystal(1.8, '#ff9ae0').translate(0.75, 0, 0.3), crystal(1.4, '#b58aff').translate(-0.6, 0, 0.4)], () => [crystal(2.5, '#b58aff'), crystal(1.4, '#7fe8ff').translate(-0.7, 0, 0.2)], tree('#2f7fa0', '#3f9ab0')], small: [(n) => [crystal(0.9, n % 2 ? '#ff9ae0' : '#9ff0ff').scale(0.6, 0.6, 0.6)], () => [tube(0.07, 0.1, 0.3, [0, 0.15, 0], '#f0ecff', 6), ball(0.22, [0, 0.33, 0], '#8f6be0', [1, 0.6, 1])]] },
  { big: [tree('#e0702e', '#f0913a', '#d92f2f'), tree('#d9912a', '#eeb23f', '#d92f2f'), () => [box([2.4, 1.6, 0.8], [0, 0.8, 0], '#b8b0a4'), ...[-0.85, 0, 0.85].map((x) => box([0.5, 0.45, 0.8], [x, 1.82, 0], '#cfc7bb')), box([0.5, 0.8, 0.84], [0, 0.6, 0.02], '#7a6a5c')]], small: [() => [ball(0.17, [0, 0.16, 0], '#d92f2f'), tube(0.02, 0.02, 0.12, [0, 0.36, 0], '#6b4a34', 4)], (n) => [box([0.3, 0.03, 0.22], [0, 0.04, 0], n % 2 ? '#e0702e' : '#b8501f', [0, n, 0.1])], stone('#b8b0a4')] },
  { big: [() => [cone(1.5, 2.6, [0, 1.2, 0], '#4a3540', 8), tube(0.42, 0.5, 0.2, [0, 2.35, 0], '#ff8a2a', 9)], () => [tube(0.35, 0.6, 2.4, [0, 1.2, 0], '#54404c', 6), tube(0.3, 0.42, 1.5, [0.7, 0.75, 0.2], '#64505c', 6)], () => [tube(1.3, 1.4, 0.14, [0, 0.05, 0], '#54404c', 12), tube(1.1, 1.1, 0.16, [0, 0.07, 0], '#ff8a2a', 12), ball(0.25, [0.3, 0.14, 0.2], '#ffd23f')]], small: [stone('#54404c'), () => [cone(0.12, 0.45, [0, 0.2, 0], '#ff8a2a', 5), cone(0.08, 0.3, [0.14, 0.13, 0], '#ffd23f', 5)]] },
  { big: [() => [tube(0.08, 0.1, 2.2, [0, 1.1, 0], '#4a5468', 6), box([0.7, 0.07, 0.07], [0.25, 2.15, 0], '#4a5468'), tube(0.17, 0.2, 0.42, [0.5, 1.85, 0], '#ffe38a', 7), cone(0.26, 0.2, [0.5, 2.15, 0], '#4a5468', 7)], tree('#6f93a8', '#86aabd'), () => [cone(0.95, 1.7, [0, 1.2, 0], '#48707f', 7), cone(0.7, 1.4, [0, 2.1, 0], '#5a8493', 7), tube(0.15, 0.2, 0.5, [0, 0.25, 0], '#5b4a44', 6)]], small: [stone('#8a94ab'), () => [tube(0.05, 0.07, 0.25, [0, 0.12, 0], '#f3f6ff', 5), ball(0.17, [0, 0.27, 0], '#ff8fa8', [1, 0.6, 1])]] },
];
