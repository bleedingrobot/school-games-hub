/**
 * Iron Thunder's 9 cars, built in code from bevelled boxes (docs/IRON-PLAN.md, section 5): nothing to download. Every car
 * is two merged meshes sharing two materials for the whole race (painted parts lit, lamps and flames unlit so they glow),
 * plus four wheels. A car points along +x, sits on y = 0, and is about 2 m wide along z.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { CarDef } from '../../../shared/iron/config';
import type { LocalLook } from './ladderStripe';

export interface CarModel {
  group: THREE.Group;
  /** Leans and bounces (the wheels stay on the ground). */
  body: THREE.Group;
  wheels: THREE.Mesh[];
  /** The front two steer. */
  front: THREE.Mesh[];
  /** Exhaust tips, in the car's own space (flames come out here). */
  exhausts: THREE.Vector3[];
  /** Wheel radius (for spinning them). */
  wheelR: number;
}

interface Part {
  size: [number, number, number];
  at: [number, number, number];
  colour: string;
  /** Shrinks the top face (a cabin's slope): 1 = a plain box. */
  taper?: number;
  /** Tilts the part about z (radians, nose up = +). */
  tilt?: number;
  glow?: boolean;
}

const paintMat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.45, flatShading: true });
const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const tyreMat = new THREE.MeshStandardMaterial({ color: '#202124', roughness: 0.9, flatShading: true });
const hubMat = new THREE.MeshStandardMaterial({ color: '#c9ccd1', metalness: 0.8, roughness: 0.3, flatShading: true });

function partGeometry(p: Part): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(...p.size);
  if (p.taper !== undefined && p.taper !== 1) {
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      if (pos.getY(i) > 0) {
        pos.setX(i, pos.getX(i) * p.taper);
        pos.setZ(i, pos.getZ(i) * (0.5 + p.taper / 2));
      }
    }
  }
  if (p.tilt) g.rotateZ(p.tilt);
  g.translate(...p.at);
  const c = new THREE.Color(p.colour);
  const colours = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < colours.length; i += 3) {
    colours[i] = c.r;
    colours[i + 1] = c.g;
    colours[i + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  g.deleteAttribute('uv');
  return g;
}

const DARK = '#1d1f23';
const CHROME = '#d9dde3';
const GLASS = '#26364a';
const HEAD = '#fff6c8';
const TAIL = '#ff3030';

/** The same part again on the other side (z mirrored). */
const pair = (p: Part): Part[] => [p, { ...p, at: [p.at[0], p.at[1], -p.at[2]] }];

function shape(def: CarDef): { parts: Part[]; wheelR: number; wheelW: number; axle: [number, number]; track: number; rearR?: number; exhausts: [number, number, number][] } {
  const P = def.paint;
  const T = def.trim;
  switch (def.body) {
    case 'hatch':
      return {
        wheelR: 0.4, wheelW: 0.32, axle: [1.2, -1.15], track: 0.85,
        exhausts: [[-1.85, 0.42, 0.55]],
        parts: [
          { size: [3.6, 0.62, 1.8], at: [0, 0.62, 0], colour: P },
          { size: [2.0, 0.66, 1.62], at: [-0.25, 1.25, 0], colour: P, taper: 0.78 },
          { size: [1.4, 0.5, 1.64], at: [-0.25, 1.24, 0], colour: GLASS, taper: 0.8 },
          { size: [3.7, 0.18, 1.86], at: [0, 0.32, 0], colour: T },
          { size: [0.5, 0.12, 1.4], at: [0.15, 1.62, 0], colour: DARK },
          ...[-0.45, -0.15, 0.15, 0.45].map((z): Part => ({ size: [0.18, 0.2, 0.22], at: [0.3, 1.74, z], colour: HEAD, glow: true })),
          ...pair({ size: [0.06, 0.16, 0.36], at: [1.81, 0.72, 0.6], colour: HEAD, glow: true }),
          ...pair({ size: [0.06, 0.16, 0.3], at: [-1.81, 0.78, 0.65], colour: TAIL, glow: true }),
          ...pair({ size: [0.08, 0.4, 0.34], at: [-1.6, 0.25, 0.7], colour: DARK }),
          { size: [0.9, 0.1, 0.5], at: [-0.9, 0.95, 0.5], colour: '#7a4a1e' },
          { size: [0.7, 0.1, 0.4], at: [0.9, 0.94, -0.45], colour: '#7a4a1e' },
        ],
      };
    case 'buggy':
      return {
        wheelR: 0.42, rearR: 0.56, wheelW: 0.42, axle: [1.25, -1.1], track: 0.95,
        exhausts: [[-1.75, 1.05, 0.25], [-1.75, 1.05, -0.25]],
        parts: [
          { size: [3.2, 0.24, 1.4], at: [0, 0.55, 0], colour: DARK },
          { size: [1.4, 0.3, 1.5], at: [0.85, 0.75, 0], colour: P, taper: 0.7, tilt: -0.12 },
          { size: [0.9, 0.7, 1.2], at: [-1.3, 0.95, 0], colour: '#5c5f66' },
          { size: [0.5, 0.8, 0.6], at: [-0.25, 0.95, 0], colour: T },
          ...pair({ size: [1.9, 0.08, 0.08], at: [-0.25, 1.65, 0.6], colour: P }),
          ...pair({ size: [0.08, 1.1, 0.08], at: [0.55, 1.15, 0.62], colour: P, tilt: -0.35 }),
          ...pair({ size: [0.08, 1.1, 0.08], at: [-1.05, 1.15, 0.62], colour: P, tilt: 0.25 }),
          { size: [0.08, 0.08, 1.24], at: [-0.25, 1.65, 0], colour: P },
          ...pair({ size: [0.08, 0.08, 0.6], at: [-1.75, 1.05, 0.25], colour: CHROME }),
          ...pair({ size: [0.1, 0.18, 0.18], at: [1.62, 0.95, 0.4], colour: HEAD, glow: true }),
          { size: [0.25, 0.25, 1.9], at: [1.5, 0.55, 0], colour: T },
        ],
      };
    case 'street':
      return {
        wheelR: 0.37, wheelW: 0.36, axle: [1.3, -1.3], track: 0.9,
        exhausts: [[-2.02, 0.38, 0.35], [-2.02, 0.38, -0.35]],
        parts: [
          { size: [3.95, 0.46, 1.86], at: [0, 0.5, 0], colour: P },
          { size: [1.0, 0.16, 1.7], at: [1.25, 0.8, 0], colour: P, taper: 0.9, tilt: -0.08 },
          { size: [1.6, 0.48, 1.5], at: [-0.35, 0.97, 0], colour: GLASS, taper: 0.62 },
          { size: [0.5, 0.06, 1.9], at: [-1.75, 1.35, 0], colour: T },
          ...pair({ size: [0.1, 0.5, 0.08], at: [-1.75, 1.08, 0.7], colour: DARK }),
          { size: [4.0, 0.12, 0.12], at: [0, 0.76, 0], colour: T },
          ...pair({ size: [0.06, 0.1, 0.5], at: [1.98, 0.6, 0.55], colour: HEAD, glow: true }),
          { size: [0.06, 0.1, 1.5], at: [-1.98, 0.66, 0], colour: TAIL, glow: true },
        ],
      };
    case 'coupe':
      return {
        wheelR: 0.42, wheelW: 0.4, axle: [1.4, -1.35], track: 0.92,
        exhausts: [[-2.25, 0.4, 0.5], [-2.25, 0.4, -0.5]],
        parts: [
          { size: [4.4, 0.66, 1.96], at: [0, 0.65, 0], colour: P },
          { size: [1.7, 0.56, 1.66], at: [-0.5, 1.24, 0], colour: GLASS, taper: 0.72 },
          { size: [1.75, 0.08, 1.4], at: [-0.5, 1.53, 0], colour: P, taper: 0.9 },
          { size: [0.9, 0.24, 0.6], at: [1.0, 1.08, 0], colour: DARK },
          ...pair({ size: [2.4, 0.18, 0.04], at: [0.6, 0.74, 0.99], colour: T }),
          ...pair({ size: [1.2, 0.12, 0.04], at: [1.2, 0.94, 0.99], colour: '#ffd43b' }),
          ...pair({ size: [0.06, 0.16, 0.42], at: [2.21, 0.75, 0.6], colour: HEAD, glow: true }),
          ...pair({ size: [0.06, 0.14, 0.5], at: [-2.21, 0.8, 0.55], colour: TAIL, glow: true }),
          { size: [0.3, 0.06, 1.9], at: [-2.1, 1.05, 0], colour: DARK },
          ...pair({ size: [0.3, 0.12, 0.12], at: [-2.25, 0.4, 0.5], colour: CHROME }),
        ],
      };
    case 'hotrod':
      return {
        wheelR: 0.38, rearR: 0.55, wheelW: 0.42, axle: [1.45, -1.25], track: 0.95,
        exhausts: [[0.3, 0.85, 0.95], [0.3, 0.85, -0.95]],
        parts: [
          { size: [4.0, 0.5, 1.4], at: [0, 0.68, 0], colour: P },
          { size: [1.5, 0.72, 0.95], at: [1.0, 1.22, 0], colour: CHROME },
          { size: [0.5, 0.25, 0.7], at: [1.0, 1.7, 0], colour: DARK },
          { size: [0.3, 0.35, 0.35], at: [1.0, 1.95, 0], colour: CHROME },
          { size: [1.3, 0.9, 1.4], at: [-0.75, 1.35, 0], colour: P, taper: 0.8 },
          { size: [0.95, 0.5, 1.42], at: [-0.7, 1.45, 0], colour: GLASS, taper: 0.8 },
          ...pair({ size: [1.6, 0.1, 0.1], at: [0.9, 0.85, 0.85], colour: CHROME, tilt: 0.12 }),
          ...pair({ size: [0.4, 0.06, 0.04], at: [-0.75, 0.95, 0.72], colour: T }),
          { size: [0.12, 0.45, 1.0], at: [1.95, 0.9, 0], colour: CHROME },
          ...pair({ size: [0.18, 0.24, 0.24], at: [1.85, 1.15, 0.6], colour: HEAD, glow: true }),
          ...pair({ size: [0.06, 0.14, 0.2], at: [-2.02, 0.75, 0.5], colour: TAIL, glow: true }),
        ],
      };
    case 'pursuit':
      return {
        wheelR: 0.41, wheelW: 0.38, axle: [1.4, -1.35], track: 0.92,
        exhausts: [[-2.25, 0.38, 0.55], [-2.25, 0.38, -0.55]],
        parts: [
          { size: [4.4, 0.56, 1.96], at: [0, 0.58, 0], colour: P },
          { size: [1.9, 0.5, 1.7], at: [-0.35, 1.1, 0], colour: GLASS, taper: 0.66 },
          { size: [1.95, 0.06, 1.3], at: [-0.35, 1.36, 0], colour: P, taper: 0.9 },
          { size: [0.24, 0.12, 0.5], at: [-0.35, 1.45, 0.3], colour: '#ff2d2d', glow: true },
          { size: [0.24, 0.12, 0.5], at: [-0.35, 1.45, -0.3], colour: '#3b6dff', glow: true },
          { size: [0.2, 0.5, 1.6], at: [2.3, 0.55, 0], colour: DARK },
          ...pair({ size: [4.4, 0.06, 0.04], at: [0, 0.68, 0.99], colour: T }),
          ...pair({ size: [0.06, 0.08, 0.5], at: [2.21, 0.72, 0.6], colour: HEAD, glow: true }),
          { size: [0.06, 0.08, 1.6], at: [-2.21, 0.74, 0], colour: TAIL, glow: true },
        ],
      };
    case 'monster':
      return {
        wheelR: 0.95, wheelW: 0.75, axle: [1.35, -1.35], track: 1.3,
        exhausts: [[-1.2, 2.6, 0.45], [-1.2, 2.6, -0.45]],
        parts: [
          { size: [3.0, 0.3, 1.2], at: [0, 1.0, 0], colour: DARK },
          ...pair({ size: [0.14, 0.9, 0.14], at: [1.35, 1.2, 0.85], colour: '#fcc419', tilt: 0.2 }),
          ...pair({ size: [0.14, 0.9, 0.14], at: [-1.35, 1.2, 0.85], colour: '#fcc419', tilt: -0.2 }),
          { size: [3.8, 0.75, 2.1], at: [0, 1.85, 0], colour: P },
          { size: [1.8, 0.8, 1.9], at: [-0.35, 2.55, 0], colour: P, taper: 0.8 },
          { size: [1.3, 0.55, 1.92], at: [-0.25, 2.6, 0], colour: GLASS, taper: 0.8 },
          ...pair({ size: [3.6, 0.14, 0.06], at: [0, 1.85, 1.06], colour: T }),
          ...pair({ size: [0.1, 0.9, 0.12], at: [-1.2, 2.15, 0.45], colour: CHROME }),
          ...[-0.6, -0.2, 0.2, 0.6].map((z): Part => ({ size: [0.16, 0.18, 0.2], at: [-0.15, 3.03, z], colour: HEAD, glow: true })),
          ...pair({ size: [0.06, 0.18, 0.4], at: [1.91, 1.95, 0.65], colour: HEAD, glow: true }),
          { size: [0.25, 0.35, 2.2], at: [2.0, 1.55, 0], colour: CHROME },
        ],
      };
    case 'rig':
      return {
        wheelR: 0.55, wheelW: 0.5, axle: [1.6, -1.4], track: 1.0,
        exhausts: [[0.1, 3.4, 1.05], [0.1, 3.4, -1.05]],
        parts: [
          { size: [4.6, 0.5, 1.6], at: [-0.2, 0.75, 0], colour: DARK },
          { size: [1.9, 1.9, 2.2], at: [1.05, 1.95, 0], colour: P },
          { size: [0.4, 1.25, 2.24], at: [1.95, 1.5, 0], colour: CHROME },
          { size: [0.3, 0.7, 2.1], at: [1.9, 2.45, 0], colour: GLASS, tilt: 0.12 },
          { size: [1.1, 2.1, 2.0], at: [-0.3, 2.05, 0], colour: P, taper: 0.92 },
          { size: [0.6, 0.35, 2.0], at: [0.4, 3.08, 0], colour: T, taper: 0.7 },
          ...pair({ size: [0.16, 2.0, 0.16], at: [0.1, 2.4, 1.05], colour: CHROME }),
          ...pair({ size: [1.2, 0.5, 0.3], at: [-1.6, 1.0, 0.95], colour: T }),
          ...pair({ size: [0.06, 0.2, 0.4], at: [2.16, 1.0, 0.75], colour: HEAD, glow: true }),
          ...[-0.75, -0.25, 0.25, 0.75].map((z): Part => ({ size: [0.1, 0.12, 0.2], at: [1.5, 3.02, z], colour: '#ffb300', glow: true })),
          ...pair({ size: [0.06, 0.2, 0.25], at: [-2.52, 0.95, 0.6], colour: TAIL, glow: true }),
        ],
      };
    case 'tow':
    default:
      return {
        wheelR: 0.55, wheelW: 0.48, axle: [1.45, -1.35], track: 1.0,
        exhausts: [[-0.2, 2.75, 0.9]],
        parts: [
          { size: [4.4, 0.55, 1.7], at: [0, 0.8, 0], colour: DARK },
          { size: [1.7, 1.5, 2.1], at: [1.15, 1.75, 0], colour: P, taper: 0.88 },
          { size: [0.3, 0.6, 2.0], at: [1.95, 1.95, 0], colour: GLASS, tilt: 0.15 },
          { size: [2.3, 0.4, 2.1], at: [-1.0, 1.25, 0], colour: T },
          { size: [0.5, 0.7, 0.5], at: [-0.6, 1.75, 0], colour: '#fab005' },
          { size: [2.2, 0.22, 0.22], at: [-1.45, 2.35, 0], colour: '#fab005', tilt: 0.42 },
          { size: [0.1, 0.8, 0.1], at: [-2.45, 2.4, 0], colour: DARK },
          { size: [0.3, 0.3, 0.12], at: [-2.45, 1.95, 0], colour: CHROME },
          { size: [0.35, 0.5, 2.3], at: [2.25, 0.85, 0], colour: '#495057' },
          ...pair({ size: [1.6, 0.6, 0.06], at: [1.15, 1.5, 1.08], colour: '#495057' }),
          { size: [0.12, 2.0, 0.12], at: [-0.2, 1.9, 0.9], colour: CHROME },
          { size: [0.3, 0.15, 1.4], at: [1.25, 2.58, 0], colour: '#ff922b', glow: true },
          ...pair({ size: [0.06, 0.2, 0.35], at: [2.43, 1.0, 0.8], colour: HEAD, glow: true }),
          ...pair({ size: [0.06, 0.18, 0.25], at: [-2.21, 1.0, 0.75], colour: TAIL, glow: true }),
        ],
      };
  }
}

const wheelGeo = new THREE.CylinderGeometry(1, 1, 1, 12).rotateX(Math.PI / 2);
const hubGeo = new THREE.CylinderGeometry(0.55, 0.55, 1.04, 6).rotateX(Math.PI / 2);

/** A Garage decal (garage.ts) on both sides of the car's biggest painted box: flat strips in the side's plane. */
function decalParts(parts: Part[], paint: string, d: NonNullable<LocalLook['decal']>): Part[] {
  const body = parts.filter((p) => p.colour === paint).sort((a, b) => b.size[0] * b.size[1] * b.size[2] - a.size[0] * a.size[1] * a.size[2])[0];
  if (!body) return [];
  const [len, h, wide] = body.size;
  const [x0, y0, z0] = body.at;
  const z = z0 + wide / 2 + 0.015;
  const strip = (x: number, y: number, l: number, t: number, tilt = 0): Part[] =>
    pair({ size: [l, t, 0.02], at: [x, y, z], colour: d.colour, ...(tilt ? { tilt } : {}) });
  switch (d.kind) {
    case 'stripe':
      return strip(x0, y0, len * 0.86, Math.min(0.16, h * 0.3));
    case 'twin':
      return [...strip(x0, y0 + h * 0.18, len * 0.86, 0.07), ...strip(x0, y0 - h * 0.18, len * 0.86, 0.07)];
    case 'checks': {
      const out: Part[] = [];
      const n = 8;
      const sq = Math.min((len * 0.8) / n, h * 0.4);
      for (let i = 0; i < n; i++) out.push(...strip(x0 - (len * 0.8) / 2 + sq * (i + 0.5), y0 + (i % 2 ? sq / 2 : -sq / 2), sq, sq));
      return out;
    }
    case 'bolts': {
      const seg = len * 0.18;
      return [-1, 0, 1].flatMap((i) => strip(x0 + i * seg, y0 + (i === 0 ? -0.04 : 0.04), seg * 1.1, 0.07, i === 0 ? 0.5 : -0.5));
    }
    case 'ladder': {
      // Century Club: two gold rails along the top of the side, with rungs between them.
      const rail = Math.min(0.06, h * 0.08);
      const gap = Math.min(0.34, h * 0.4);
      const l = len * 0.86;
      const out = [...strip(x0, y0 + gap / 2, l, rail), ...strip(x0, y0 - gap / 2, l, rail)];
      const n = 9;
      for (let i = 0; i < n; i++) out.push(...pair({ size: [rail, gap, 0.02], at: [x0 - l / 2 + (l * (i + 0.5)) / n, y0, z], colour: d.colour }));
      return out;
    }
    case 'stars':
      return [-1, 0, 1].flatMap((i) => [...strip(x0 + i * len * 0.25, y0, 0.18, 0.18, Math.PI / 4), ...strip(x0 + i * len * 0.25, y0, 0.06, 0.26)]);
  }
}

const hubMats = new Map<string, THREE.Material>();
const hubMatOf = (c: string | undefined) => {
  if (!c) return hubMat;
  let m = hubMats.get(c);
  if (!m) hubMats.set(c, (m = new THREE.MeshStandardMaterial({ color: c, metalness: 0.7, roughness: 0.3, flatShading: true })));
  return m;
};

export function buildCar(base: CarDef, look: LocalLook = {}): CarModel {
  const def = look.paint ? { ...base, paint: look.paint[0], trim: look.paint[1] ?? base.trim } : base;
  const s = shape(def);
  if (look.decal) s.parts.push(...decalParts(s.parts, def.paint, look.decal));
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const lit = s.parts.filter((p) => !p.glow).map(partGeometry);
  const glow = s.parts.filter((p) => p.glow).map(partGeometry);
  const litMesh = new THREE.Mesh(mergeGeometries(lit), paintMat);
  body.add(litMesh);
  if (glow.length) body.add(new THREE.Mesh(mergeGeometries(glow), glowMat));
  const wheels: THREE.Mesh[] = [];
  const front: THREE.Mesh[] = [];
  for (const [ax, isFront] of [[s.axle[0], true], [s.axle[1], false]] as const) {
    const r = isFront ? s.wheelR : (s.rearR ?? s.wheelR);
    for (const side of [1, -1]) {
      const w = new THREE.Mesh(wheelGeo, tyreMat);
      w.scale.set(r, r, s.wheelW);
      w.add(new THREE.Mesh(hubGeo, hubMatOf(look.hub)));
      w.position.set(ax, r, side * s.track);
      group.add(w);
      wheels.push(w);
      if (isFront) front.push(w);
    }
  }
  // A big rig has a second rear axle.
  if (def.body === 'rig') {
    for (const side of [1, -1]) {
      const w = new THREE.Mesh(wheelGeo, tyreMat);
      w.scale.set(s.wheelR, s.wheelR, s.wheelW);
      w.add(new THREE.Mesh(hubGeo, hubMatOf(look.hub)));
      w.position.set(s.axle[1] - 1.2, s.wheelR, side * s.track);
      group.add(w);
      wheels.push(w);
    }
  }
  return { group, body, wheels, front, exhausts: s.exhausts.map(([x, y, z]) => new THREE.Vector3(x, y, z)), wheelR: s.wheelR };
}
