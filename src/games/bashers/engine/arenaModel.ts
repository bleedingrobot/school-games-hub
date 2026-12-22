/** The ten arenas in 3D, from shapes: a chunky floating island, thinner platforms, and the place's own bits behind the
 *  fighting (never in front, so nobody is hidden). */
import * as THREE from 'three';
import type { Arena, Platform } from './arenas';
import { ball, box, cone, join, ring, toon, tube } from './shapes';
import { seeded } from './sim';

type Geo = THREE.BufferGeometry;
const DEPTH = 4.6;

/** A slab with round ends: a box with a half-cylinder each side. */
function slab(w: number, h: number, d: number, colour: string, y: number): Geo[] {
  return [box(Math.max(0.1, w - d * 0.5), h, d, colour, { at: [0, y - h / 2, 0] }), tube(d / 2, d / 2, h, colour, { at: [-w / 2 + d * 0.25, y - h / 2, 0], size: [0.5, 1, 1] }, 20), tube(d / 2, d / 2, h, colour, { at: [w / 2 - d * 0.25, y - h / 2, 0], size: [0.5, 1, 1] }, 20)];
}

function decor(a: Arena, w: number, rng: () => number): Geo[] {
  const l = a.look;
  const out: Geo[] = [];
  const back = -DEPTH / 2 + 0.35;
  const spot = () => (rng() < 0.5 ? -1 : 1) * (w * (0.26 + rng() * 0.2));
  const put = (n: number, f: (x: number, z: number, i: number) => void) => { for (let i = 0; i < n; i++) f(spot(), back + rng() * 0.5, i); };
  switch (a.look.decor) {
    case 'grass':
      put(3, (x, z) => { out.push(tube(0.13, 0.2, 1.1, '#8a5a33', { at: [x, 0.55, z] }), ball(0.75, '#4fb548', { at: [x, 1.6, z] }), ball(0.5, '#6ed05a', { at: [x + 0.4, 1.95, z] }), ball(0.45, '#3f9f45', { at: [x - 0.45, 1.75, z] })); });
      put(12, (x, z, i) => { out.push(ball(0.12, ['#ff7ab8', '#ffe14d', '#ffffff'][i % 3], { at: [x * 0.95, 0.22, z + 0.6] }, 8), tube(0.02, 0.02, 0.2, '#3f9f45', { at: [x * 0.95, 0.1, z + 0.6] }, 5)); });
      break;
    case 'palm':
      put(2, (x, z, i) => {
        const s = i ? 1 : -1;
        for (let k = 0; k < 5; k++) out.push(tube(0.13, 0.16, 0.55, '#b98348', { at: [Math.abs(x) * s + k * k * 0.03 * s, 0.25 + k * 0.5, z], turn: [0, 0, -k * 0.06 * s] }, 8));
        for (let k = 0; k < 7; k++) out.push(cone(0.22, 1.5, k % 2 ? '#3fb35a' : '#58cc62', { at: [Math.abs(x) * s + 0.5 * s + Math.cos(k * 0.9) * 0.6, 2.75, z + Math.sin(k * 0.9) * 0.5], turn: [Math.sin(k * 0.9) * 1.9, 0, -Math.cos(k * 0.9) * 1.9], size: [1, 1, 0.3] }, 5));
      });
      out.push(ball(0.35, '#ff6b57', { at: [w * 0.12, 0.3, back + 0.2] }), ring(0.3, 0.08, '#ffffff', { at: [w * 0.12, 0.3, back + 0.2], turn: [0.4, 0.6, 0] }));
      break;
    case 'candy':
      put(4, (x, z, i) => { const c = ['#ff5a8a', '#7ad6ff', '#ffe14d', '#b48cff'][i % 4]; out.push(tube(0.07, 0.07, 1.7, '#ffffff', { at: [x, 0.85, z] }, 8), tube(0.55, 0.55, 0.16, c, { at: [x, 2, z], turn: [Math.PI / 2, 0, 0] }, 22), ring(0.32, 0.06, '#ffffff', { at: [x, 2, z + 0.09] })); });
      put(8, (x, z, i) => out.push(ball(0.22, ['#ff8ab8', '#8be8c8', '#ffd86b'][i % 3], { at: [x * 0.8, 0.12, z + 0.3], size: [1, 0.75, 1] }, 10)));
      break;
    case 'ice':
      put(8, (x, z, i) => out.push(cone(0.3 + rng() * 0.25, 1 + rng() * 1.6, i % 2 ? '#9fe2ff' : '#dff8ff', { at: [x, 0.7, z], turn: [0, 0, (rng() - 0.5) * 0.5] }, 5)));
      out.push(ball(0.45, '#ffffff', { at: [w * 0.1, 0.4, back] }), ball(0.32, '#ffffff', { at: [w * 0.1, 1.0, back] }), cone(0.05, 0.25, '#ff9a2e', { at: [w * 0.1, 1.0, back + 0.4], turn: [Math.PI / 2, 0, 0] }, 6), ball(0.04, '#222233', { at: [w * 0.1 - 0.1, 1.1, back + 0.29] }, 6), ball(0.04, '#222233', { at: [w * 0.1 + 0.1, 1.1, back + 0.29] }, 6));
      break;
    case 'ruin':
      for (const s of [-1, 1]) {
        out.push(tube(0.34, 0.38, 2.6, l.soft, { at: [s * w * 0.36, 1.3, back] }, 10), box(0.95, 0.3, 0.9, l.trim, { at: [s * w * 0.36, 2.7, back] }), box(0.95, 0.25, 0.9, l.trim, { at: [s * w * 0.36, 0.12, back] }));
        out.push(tube(0.3, 0.34, 1.1, l.soft, { at: [s * w * 0.2, 0.55, back] }, 10));
      }
      put(10, (x, z) => out.push(ball(0.3, '#3f8f45', { at: [x, 0.12, z + 0.2], size: [1.3, 0.6, 1] }, 8)));
      break;
    case 'lava':
      put(7, (x, z) => out.push(cone(0.45, 0.9 + rng() * 1.2, l.side, { at: [x, 0.5, z], turn: [0, 0, (rng() - 0.5) * 0.4] }, 6)));
      put(6, (x, z) => out.push(ball(0.2, '#ff8a2b', { at: [x * 0.85, 0.04, z + 0.6], size: [2, 0.4, 1] }, 8)));
      break;
    case 'blocks': {
      const c = ['#ff6b5e', '#ffd23f', '#46c98a', '#3f8cff', '#b48cff'];
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) out.push(box(0.72, 0.72, 0.72, c[(i + (s > 0 ? 2 : 0)) % 5], { at: [s * (w * 0.36) + ((i % 3) - 1) * 0.78 + (i > 2 ? 0.35 : 0), 0.36 + Math.floor(i / 3) * 0.72, back], turn: [0, rng() * 0.3, 0] }));
      break;
    }
    case 'castle':
      for (const s of [-1, 1]) out.push(tube(0.75, 0.85, 3, l.soft, { at: [s * w * 0.36, 1.5, back] }, 12), cone(0.95, 1.3, '#7a4fd0', { at: [s * w * 0.36, 3.6, back] }, 12), box(0.3, 0.5, 0.1, '#ffe27a', { at: [s * w * 0.36, 1.9, back + 0.76] }));
      for (let i = 0; i < 7; i++) out.push(box(0.6, 0.55, 0.5, l.soft, { at: [(i - 3) * 1.1, 0.27, back] }));
      break;
    case 'crystal':
      put(11, (x, z, i) => out.push(cone(0.26 + rng() * 0.2, 1 + rng() * 1.5, ['#ff8af0', '#7dfcff', '#b48cff'][i % 3], { at: [x, 0.6, z], turn: [0, 0, (rng() - 0.5) * 0.9] }, 6)));
      break;
    case 'station':
      for (const s of [-1, 1]) out.push(tube(0.6, 0.6, 1.4, '#e6edf8', { at: [s * w * 0.36, 0.7, back] }, 16), ball(0.6, l.trim, { at: [s * w * 0.36, 1.4, back], size: [1, 0.7, 1] }), tube(0.04, 0.04, 1.2, '#8b98b8', { at: [s * w * 0.36, 2.3, back] }, 6), ball(0.12, '#ff5a7a', { at: [s * w * 0.36, 2.95, back] }, 8));
      out.push(tube(1, 0.5, 0.5, '#c9d4ea', { at: [0, 1.4, back], turn: [1.1, 0, 0] }, 18), tube(0.1, 0.1, 1.2, '#8b98b8', { at: [0, 0.6, back] }, 8));
      break;
  }
  return out;
}

export function buildPlatform(a: Arena, p: Platform, i: number): THREE.Mesh {
  const l = a.look;
  const rng = seeded(a.id.length * 97 + i * 13 + 5);
  const g: Geo[] = [];
  if (p.main) {
    g.push(...slab(p.w + 0.3, 0.5, DEPTH, l.top, 0), ...slab(p.w + 0.05, 0.75, DEPTH - 0.35, l.side, -0.45));
    // The front edge's stripe of bright bits.
    for (let x = -p.w / 2 + 0.7; x < p.w / 2; x += 1.15) g.push(ball(0.13, l.trim, { at: [x, -0.24, DEPTH / 2], size: [1.4, 0.8, 0.6] }, 8));
    // The rock underneath, getting thinner.
    let w = p.w * 0.8;
    let y = -1.1;
    for (let k = 0; k < 4; k++) {
      const h = 0.75 + rng() * 0.3;
      const n = Math.max(2, Math.round(w / 2.4));
      for (let j = 0; j < n; j++) g.push(cone(w / n / 1.25, h * 2.5, k % 2 ? l.side : new THREE.Color(l.side).lerp(new THREE.Color('#1a1030'), 0.22).getStyle(), { at: [-w / 2 + (w * (j + 0.5)) / n, y - h * 0.4, (rng() - 0.5) * 0.8], turn: [Math.PI, rng() * 3, 0], size: [1, 1, Math.min(1.5, 3.4 / (w / n))] }, 7));
      w *= 0.66;
      y -= h * 0.95;
    }
    g.push(...decor(a, p.w, rng));
    if (p.belt) for (let x = -p.w / 2 + 0.6; x < p.w / 2 - 0.2; x += 1.1) g.push(box(0.16, 0.03, DEPTH - 0.8, l.trim, { at: [x, 0.02, 0] }));
  } else {
    g.push(...slab(p.w + 0.1, 0.3, 2.3, p.crumbles ? '#d99a55' : l.soft, 0), ...slab(p.w - 0.3, 0.26, 1.8, l.side, -0.28));
    if (p.crumbles) for (let k = 0; k < 5; k++) g.push(ball(0.09, '#6b3a22', { at: [(k - 2) * p.w * 0.18, 0, 0.5 + (k % 2) * 0.35], size: [1, 0.5, 1] }, 6));
    else g.push(box(p.w * 0.7, 0.08, 0.06, l.trim, { at: [0, -0.15, 1.17] }));
  }
  return new THREE.Mesh(join(g), toon());
}

/** Springs, vents and bumpers. */
export function buildExtras(a: Arena): { mesh: THREE.Mesh; x: number; y: number; kind: 'spring' | 'vent' | 'bumper' }[] {
  const out: { mesh: THREE.Mesh; x: number; y: number; kind: 'spring' | 'vent' | 'bumper' }[] = [];
  for (const x of a.springs ?? []) out.push({ kind: 'spring', x, y: 0, mesh: new THREE.Mesh(join([ring(0.45, 0.07, '#c9d4ea', { at: [0, 0.08, 0], turn: [Math.PI / 2, 0, 0] }), ring(0.38, 0.07, '#c9d4ea', { at: [0, 0.2, 0], turn: [Math.PI / 2, 0, 0] }), tube(0.62, 0.62, 0.14, '#ff4f6b', { at: [0, 0.33, 0] }, 20), tube(0.35, 0.35, 0.05, '#ffe14d', { at: [0, 0.42, 0] }, 20)]), toon()) });
  for (const x of a.geysers?.at ?? []) out.push({ kind: 'vent', x, y: 0, mesh: new THREE.Mesh(join([ring(0.75, 0.16, a.look.side, { at: [0, 0.05, 0], turn: [Math.PI / 2, 0, 0] }), tube(0.7, 0.7, 0.06, '#ff8a2b', { at: [0, 0.03, 0] }, 20)]), toon()) });
  for (const b of a.bumpers ?? []) out.push({ kind: 'bumper', x: b.x, y: b.y, mesh: new THREE.Mesh(join([ball(0.62, '#ff6be0'), ring(0.72, 0.12, '#ffffff'), ball(0.3, '#fff2a8', { at: [0, 0, 0.45] })]), toon({ emissive: new THREE.Color('#5a1a6a') })) });
  return out;
}
