/**
 * Clay Brigade's sprites: the modelling clay itself. Every toy is made here from rounded lumps with thumb dents (our own
 * shapes, nothing from the original game's pictures), then render.mjs photographs them. Units are made up; y is up, -z is
 * the way the pupil's army marches (up the screen), +z is towards the camera.
 */
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------- noise
const hash = (x, y, z) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 - 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const sm = (t) => t * t * (3 - 2 * t);
export function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = sm(x - X), v = sm(y - Y), w = sm(z - Z);
  const l = (a, b, t) => a + (b - a) * t, h = (i, j, k) => hash(X + i, Y + j, Z + k);
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w) * 2 - 1;
}
let seed = 1;
export const reseed = (n) => { seed = n; };

// ---------------------------------------------------------------- the clay
const mats = {};
export function clay(color, { shine = 0.12, glow = 0, bump = 0.16 } = {}) {
  const k = [color, shine, glow, bump].join();
  if (mats[k]) return mats[k];
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.78 - shine, metalness: 0, sheen: 0.25, sheenRoughness: 0.7, sheenColor: new THREE.Color('#fff4dd') });
  if (glow) { m.emissive = new THREE.Color(color); m.emissiveIntensity = glow; }
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vClay;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvClay = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vClay;
float ch(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float cn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
 return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z); }
float cl(vec3 p){ return cn(p*2.6)*.6 + cn(p*6.)*.28 + cn(p*15.)*.1; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float e = .03; vec3 g = vec3(cl(vClay+vec3(e,0,0))-cl(vClay-vec3(e,0,0)), cl(vClay+vec3(0,e,0))-cl(vClay-vec3(0,e,0)), cl(vClay+vec3(0,0,e))-cl(vClay-vec3(0,0,e)))/(2.*e);
  normal = normalize(normal - ${bump.toFixed(3)} * (normalMatrix_c * g)); }`)
      .replace('varying vec3 vClay;', 'varying vec3 vClay; uniform mat3 normalMatrix_c;');
    s.uniforms.normalMatrix_c = { value: new THREE.Matrix3() };
    m.userData.shader = s;
  };
  m.customProgramCacheKey = () => 'clay' + bump;
  return (mats[k] = m);
}

/** Dents a shape the way thumbs do. */
function dent(geo, amp, freq) {
  geo.deleteAttribute('uv'); geo.deleteAttribute('normal');
  geo = mergeVertices(geo, 1e-4); geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal, s = (seed = (seed * 16807) % 2147483647) % 997;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const d = amp * (noise(x * freq + s, y * freq, z * freq) * 0.8 + noise(x * freq * 2.3, y * freq * 2.3 + s, z * freq * 2.3) * 0.35);
    p.setXYZ(i, x + n.getX(i) * d, y + n.getY(i) * d, z + n.getZ(i) * d);
  }
  geo.computeVertexNormals();
  return geo;
}
const mesh = (g, c, o) => { const m = new THREE.Mesh(g, typeof c === 'string' ? clay(c, o) : c); m.castShadow = m.receiveShadow = true; return m; };

export const ball = (r, c, sx = 1, sy = 1, sz = 1, o) => { const g = new THREE.SphereGeometry(r, 40, 28); g.scale(sx, sy, sz); return mesh(dent(g, r * 0.035, 1.6 / r), c, o); };
export function box(w, h, d, r, c, o) {
  const g = new THREE.BoxGeometry(w, h, d, 14, 14, 14), p = g.attributes.position; r = Math.min(r, w / 2, h / 2, d / 2);
  const v = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    // pull the grid towards the rounded edges so the curve is smooth
    q.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z)));
    v.sub(q); if (v.lengthSq() > 1e-9) v.normalize().multiplyScalar(r);
    v.add(q); p.setXYZ(i, v.x, v.y, v.z);
  }
  return mesh(dent(g, Math.min(w, h, d) * 0.03 + 0.008, 2.2 / Math.max(0.5, Math.min(1.4, Math.max(w, h, d)))), c, o);
}
/** A rod along y (r1 at the top), with soft ends. */
export function rod(r1, r2, h, c, o) {
  const e = Math.min(r1, r2, h / 2) * 0.35, pts = [];
  const arc = (r, y, up) => { for (let i = 0; i <= 5; i++) { const a = (i / 5) * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(0, r - e + e * (up ? Math.cos(a) : Math.sin(a))), y + (up ? e * Math.sin(a) - e : e - e * Math.cos(a)))); } };
  pts.push(new THREE.Vector2(0, -h / 2)); arc(r2, -h / 2, false);
  for (let i = 1; i < 7; i++) pts.push(new THREE.Vector2(r2 + (r1 - r2) * (i / 7), -h / 2 + h * (i / 7)));
  arc(r1, h / 2, true); pts.push(new THREE.Vector2(0, h / 2));
  return mesh(dent(new THREE.LatheGeometry(pts, 32), Math.min(r1, r2) * 0.05, 1.4 / Math.max(r1, r2)), c, o);
}
export const ring = (R, r, c, o) => mesh(dent(new THREE.TorusGeometry(R, r, 14, 48), r * 0.12, 1.5 / R), c, o);
/** A sausage between two points: arms, legs, straps. */
export function limb(a, b, r, c, o) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const m = mesh(dent(new THREE.CapsuleGeometry(r, L, 10, 22, 6), r * 0.07, 1.3 / r), c, o);
  m.position.copy(A).lerp(B, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
  return m;
}
export function star(r, t, c, o) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r * 0.5 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  return mesh(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: r * 0.12, bevelThickness: t * 0.6, bevelSegments: 4 }), c, o);
}
/** A flat outline (a list of [x, y]) made into a slab lying on the ground. */
export function slab(pts, t, c, o) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, -y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4 }); g.rotateX(-Math.PI / 2);
  return mesh(g, c, o);
}
export const at = (m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
export const group = (...ms) => { const g = new THREE.Group(); for (const m of ms.flat(9)) if (m) g.add(m); return g; };
export { THREE };
