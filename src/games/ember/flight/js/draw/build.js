/** Small helpers: every model is a few plain shapes painted by corner and joined into one, so each is one thing to draw. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const SOLID = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
export const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
export const glass = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
export const light = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false });

const E = new THREE.Euler(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3();
const C = new THREE.Color();

/** One painted shape: where it is, how it is turned, how big. */
export function part(geo, color, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0], scale = 1) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  const s = Array.isArray(scale) ? scale : [scale, scale, scale];
  g.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(...s)));
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  C.set(color);
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}

export const join = (parts) => {
  const g = mergeGeometries(parts);
  g.computeVertexNormals();
  return g;
};
export const model = (parts, mat = SOLID) => new THREE.Mesh(join(parts), mat);

const kept = {};
const keep = (k, make) => (kept[k] ??= make());
export const box = (w = 1, h = 1, d = 1) => keep(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
export const ball = (r = 1, d = 1) => keep(`s${r},${d}`, () => new THREE.IcosahedronGeometry(r, d));
export const cone = (r = 1, h = 1, n = 6) => keep(`c${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n));
export const tube = (a = 1, b = 1, h = 1, n = 8) => keep(`t${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, n));
export const hoop = (r = 1, t = 0.1, a = 6, n = 28) => keep(`h${r},${t},${a},${n}`, () => new THREE.TorusGeometry(r, t, a, n));
