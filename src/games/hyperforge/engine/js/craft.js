/**
 * The hovercraft: Hyperforge's own faceted dart (rickey1990, MIT: craftMesh), with each one's width, height, fins and markings, as three.js
 * meshes. In Green Hills the same ones roll on four wheels, like the original's Draw & Drive cars.
 */
import * as THREE from 'three';
import { craftById } from './hangar.js';

const STATIONS = [[13.6, 0.10, 0.16, -0.10], [9.0, 0.82, 0.48, -0.28], [4.0, 2.55, 0.96, -0.48], [-1.8, 4.65, 1.34, -0.64], [-6.3, 5.70, 1.00, -0.62], [-8.1, 3.25, 0.54, -0.46]];
const KX = 0.36, KY = 0.52, KZ = 0.4, SIDES = [-1, 1];
const topAt = (z) => { for (let j = 0; j < STATIONS.length - 1; j++) { const A = STATIONS[j], B = STATIONS[j + 1]; if (z <= A[0] && z >= B[0]) return A[2] + (B[2] - A[2]) * ((A[0] - z) / (A[0] - B[0])); } return z > 0 ? 0.16 : 0.54; };

/** Triangles of one paint each, joined into one shape a paint. */
class Shape {
  constructor(d) { this.d = d; this.parts = {}; }
  tri(key, ...p) { const a = (this.parts[key] ??= []); for (const q of p) a.push(q[0] * this.d.w * KX, q[1] * this.d.h * KY, q[2] * this.d.l * KZ); }
  quad(key, a, b, c, d) { this.tri(key, a, b, c); this.tri(key, a, c, d); }
  geo(key) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.parts[key] ?? [], 3)); g.computeVertexNormals(); return g; }
}

function marks(m, n) {
  const up = (p) => [p[0], topAt(p[1]) * 1.15 + 0.2, p[1]], q = (a, b, c, d) => m.quad('mark', up(a), up(b), up(c), up(d)), t = (a, b, c) => m.tri('mark', up(a), up(b), up(c));
  const both = (f) => SIDES.forEach(f);
  [() => both((s) => q([s * 0.24, 7.9], [s * 0.72, 7.9], [s * 1.6, -5.3], [s * 0.8, -5.3])),
    () => both((s) => { q([s * 0.25, 8.6], [s * 0.72, 8.1], [s * 2.55, -4.7], [s * 1.65, -5.2]); t([0, 5.8], [s * 1.55, 4], [s * 0.55, 3.4]); }),
    () => { t([0, 10.8], [-1, -4.9], [1, -4.9]); both((s) => { q([s * 1.45, 2], [s * 2.55, 1.2], [s * 3.55, -0.6], [s * 2.35, 0.1]); q([s * 2, -1.4], [s * 3.15, -2], [s * 4, -3.4], [s * 2.75, -2.7]); }); },
    () => { q([-0.34, 9.2], [0.34, 9.2], [0.54, -6], [-0.54, -6]); both((s) => { q([s * 1.8, 1.4], [s * 3.2, 0.2], [s * 3.65, -0.8], [s * 2.2, 0.2]); q([s * 2.65, -2.6], [s * 4.5, -3.8], [s * 4.75, -4.5], [s * 2.9, -3.3]); }); },
    () => { q([-0.92, 5.8], [0.92, 5.8], [1.35, -5.1], [-1.35, -5.1]); both((s) => t([s * 1.4, 3.2], [s * 4.8, -1.2], [s * 2.2, -2])); },
    () => both((s) => q([s * 0.4, 7.4], [s * 1.1, 7.4], [s * 2.6, -5.8], [s * 1.8, -5.8])),
    () => { for (let z = 5.7; z > -5.5; z -= 2.4) q([-2.2, z], [-0.5, z + 0.7], [0.5, z + 0.7], [2.2, z]); },
    () => { t([0, 10.5], [-1.3, 5.2], [1.3, 5.2]); for (let z = 3.2; z > -5; z -= 2.7) t([0, z - 1.1], [-2.2, z + 0.35], [2.2, z + 0.35]); },
    () => { both((s) => q([s * 1.3, 6], [s * 1.8, 6], [s * 1.8, -5.3], [s * 1.3, -5.3])); q([-1.8, 1.5], [1.8, 1.5], [1.8, 0.7], [-1.8, 0.7]); q([-1.8, -2.2], [1.8, -2.2], [1.8, -3], [-1.8, -3]); },
    () => both((s) => { t([0, 8.4], [s * 1.9, 4.8], [s * 0.45, 4]); t([s * 0.6, 3.4], [s * 3.4, -0.4], [s * 1.2, -0.8]); t([s * 0.8, -1.4], [s * 4.4, -4.6], [s * 1.6, -5]); }),
  ][n]();
}

const cache = new Map();
function shapes(id) {
  if (cache.has(id)) return cache.get(id);
  const d = craftById(id), m = new Shape(d);
  for (let j = 0; j < STATIONS.length - 1; j++) {
    const [z, w, h, b] = STATIONS[j], [Z, W, H, B] = STATIONS[j + 1], cy = h * 1.15 + 0.1, CY = H * 1.15 + 0.1;
    for (const s of SIDES) {
      m.quad('body', [0, cy, z], [s * w, h * 0.62, z], [s * W, H * 0.62, Z], [0, CY, Z]);
      m.quad('dark', [s * w, h * 0.62, z], [s * w, b, z], [s * W, B, Z], [s * W, H * 0.62, Z]);
      m.quad('dark', [0, b * 0.78, z], [0, B * 0.78, Z], [s * W, B, Z], [s * w, b, z]);
    }
  }
  m.quad('dark', [-3.25, 0.32, -8.1], [3.25, 0.32, -8.1], [3.1, -0.42, -8.1], [-3.1, -0.42, -8.1]);
  const fin = [2.6, 3.3, 4.1][d.fin];
  for (const s of SIDES) {
    m.tri('body', [0, 0.34, 11.1], [s * 2.55, 0.48, 3.6], [s * 6.35, 0.26, -5.9]);
    m.tri('body', [0, 0.34, 11.1], [s * 6.35, 0.26, -5.9], [s * 3.2, 0.48, -7.6]);
    m.tri('dark', [0, -0.16, 10.9], [s * 3.05, -0.38, -7.35], [s * 6.2, -0.42, -5.8]);
    m.quad('glow', [s * 2.55, 0.4, 3.6], [s * 6.35, 0.18, -5.9], [s * 6.3, -0.1, -5.85], [s * 2.55, 0.12, 3.55]);
    m.quad('dark', [s * 2.55, 0.12, 3.6], [s * 6.35, -0.1, -5.9], [s * 6.2, -0.42, -5.8], [s * 2.55, -0.34, 3.55]);
    m.tri('body', [s * 2.65, 0.58, -4.4], [s * 3.4, fin, -8.2], [s * 3.82, 0.5, -7.75]);
    m.tri('mark', [s * 2.66, 0.6, -5.4], [s * 3.38, fin - 0.05, -8.15], [s * 3.45, 0.57, -7.3]);
    m.quad('body', [s * 2.55, 0.86, -2.6], [s * 3.75, 0.72, -3.2], [s * 3.75, 0.72, -7], [s * 2.55, 0.98, -6.8]);
    m.quad('dark', [s * 3.75, 0.72, -3.2], [s * 3.75, -0.38, -3.8], [s * 3.75, -0.44, -7], [s * 3.75, 0.72, -7]);
  }
  m.quad('body', [-0.52, 1.08, 7.2], [0.52, 1.08, 7.2], [0.78, 1.7, 1.4], [-0.78, 1.7, 1.4]);
  m.quad('body', [-0.9, 1.7, 0], [0.9, 1.7, 0], [0.6, 1.5, -4.6], [-0.6, 1.5, -4.6]);
  const fl = [-0.62, 1.2, 4.9], fr = [0.62, 1.2, 4.9], ml = [-1.35, 2.5, -0.5], mr = [1.35, 2.5, -0.5], rl = [-0.6, 1.6, -3.4], rr = [0.6, 1.6, -3.4];
  m.quad('glass', fl, fr, mr, ml); m.quad('glass', ml, mr, rr, rl);
  for (const [a, b, c, s] of [[fl, ml, rl, -1], [fr, mr, rr, 1]]) { m.tri('glass', a, b, [s * 1.7, 1.2, -0.6]); m.tri('glass', b, c, [s * 1.7, 1.2, -0.6]); }
  marks(m, d.decal);
  const out = Object.fromEntries(['body', 'dark', 'glow', 'glass', 'mark'].map((k) => [k, m.geo(k)]));
  cache.set(id, out);
  return out;
}

const DARK = new THREE.MeshStandardMaterial({ color: 0x1a2030, metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide });
const GLASS = new THREE.MeshStandardMaterial({ color: 0x123048, metalness: 0.9, roughness: 0.08, side: THREE.DoubleSide });
const TYRE = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.8 }), HUB = new THREE.MeshStandardMaterial({ color: 0xe8eef6, metalness: 0.8, roughness: 0.3 });
const tyreGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.62, 18).rotateZ(Math.PI / 2), hubGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.66, 8).rotateZ(Math.PI / 2);
const flameGeo = new THREE.ConeGeometry(0.42, 3.4, 12, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -1.7);
const nozzle = new THREE.CircleGeometry(0.42, 16).rotateY(Math.PI);
const blobTex = (() => { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.62)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const blobGeo = new THREE.PlaneGeometry(5.4, 9.6).rotateX(-Math.PI / 2);

/** { root, body, flames, setSee(on) }: root sits on the road's own axes (stage.js), body yaws and leans on it. */
export function buildCraft(id, color, finish, wheels = false) {
  const g = shapes(id), root = new THREE.Group(), body = new THREE.Group(), own = [];
  const mat = (o) => { const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o }); own.push(m); return m; };
  const white = new THREE.Color(color).getHSL({}).l > 0.72, tint = new THREE.Color(color);
  const paint = mat({ color, metalness: finish === 'metal' ? 0.95 : 0.1, roughness: finish === 'metal' ? 0.18 : 0.5, emissive: color, emissiveIntensity: finish === 'glow' ? 0.9 : 0.14, flatShading: true });
  const add = (geo, m, shadow = true) => { const x = new THREE.Mesh(geo, m); x.castShadow = shadow; body.add(x); return x; };
  add(g.body, paint); add(g.dark, DARK); add(g.glass, GLASS, false);
  add(g.mark, mat({ color: white ? 0x16203a : 0xffffff, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }), false);
  const lamp = new THREE.MeshBasicMaterial({ color: tint.clone().lerp(new THREE.Color(0x66e8ff), 0.45).multiplyScalar(1.5), side: THREE.DoubleSide, toneMapped: false });
  const hot = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x5ad0ff).multiplyScalar(1.5), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  own.push(lamp, hot);
  add(g.glow, lamp, false);
  const d = craftById(id), flames = [];
  for (const s of SIDES) {
    const x = s * 2.1 * d.w * KX, z = -8.15 * d.l * KZ, n = new THREE.Mesh(nozzle, hot), f = new THREE.Mesh(flameGeo, hot);
    n.position.set(x, 0.05, z - 0.02); f.position.set(x, 0.05, z); body.add(n, f); flames.push(f);
  }
  const spin = [];
  if (wheels) for (const s of SIDES) for (const z of [2.3, -2.2]) { const w = new THREE.Group(); w.add(new THREE.Mesh(tyreGeo, TYRE), new THREE.Mesh(hubGeo, HUB)); w.children[0].castShadow = true; w.position.set(s * 1.75, -0.18, z); body.add(w); spin.push(w); }
  const blob = new THREE.Mesh(blobGeo, new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  own.push(blob.material);
  root.add(body);
  return { root, body, flames, hot, blob, spin, wheels, paint, drop: () => own.forEach((m) => m.dispose()) };
}
