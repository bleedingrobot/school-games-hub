// Scenery shared by the town, the gate floors and the battle stage, in the same cartoon look as the slimes (three-tone
// toon shading and ink outlines): themed walls, the land around a maze, props, drifting particles, clouds and hills.
// Everything repeated is drawn with instancing (one draw call per kind of piece), outlines included.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon, flat } from '../slimes/toonkit.js';

// one clock for swaying grass and water, advanced by the frame loop
export const TIME = { value: 0 };

// ---- shared shapes ----
function tuftGeo() {
  const blades = [];
  for (let i = 0; i < 5; i++) {
    const b = new THREE.ConeGeometry(0.05, 0.42 + (i % 3) * 0.1, 3);
    b.translate(0, 0.21, 0); b.rotateZ((i - 2) * 0.22); b.rotateY(i * 1.3); b.translate(Math.sin(i * 2.1) * 0.09, 0, Math.cos(i * 2.1) * 0.09);
    blades.push(b);
  }
  return mergeGeometries(blades);
}
export const GEO = {
  rbox: new RoundedBoxGeometry(1, 1, 1, 2, 0.16),
  box: new THREE.BoxGeometry(1, 1, 1),
  slab: new RoundedBoxGeometry(1, 1, 1, 2, 0.35),
  puff: new THREE.IcosahedronGeometry(1, 1),
  rock: new THREE.DodecahedronGeometry(1, 0),
  cone: new THREE.ConeGeometry(1, 1, 8),
  cone4: new THREE.ConeGeometry(1, 1, 4),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 10),
  ball: new THREE.SphereGeometry(1, 10, 8),
  oct: new THREE.OctahedronGeometry(1, 0),
  torus: new THREE.TorusGeometry(1, 0.28, 8, 24),
  disc: new THREE.CylinderGeometry(1, 1, 1, 20),
  tuft: tuftGeo(),
};

// ---- materials ----
const BASE = toon('#ffffff');   // instance colours tint it
const inkCache = new Map();
// ink outline for instanced pieces: like the toon kit's, but each instance's own transform comes first
export function inkInst(width) {
  if (inkCache.has(width)) return inkCache.get(width);
  const m = new THREE.MeshBasicMaterial({ color: '#141414', side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `
      vec4 mvPosition = vec4( transformed, 1.0 );
      vec3 nn = normal;
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
        nn = mat3( instanceMatrix ) * nn;
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      mvPosition.xyz += normalize( normalMatrix * nn ) * ${width.toFixed(4)};
      gl_Position = projectionMatrix * mvPosition;`);
  };
  inkCache.set(width, m);
  return m;
}
// grass and leaves that sway in the wind (the higher a vertex, the further it moves)
let swayMat = null;
export function sway() {
  if (swayMat) return swayMat;
  swayMat = toon('#ffffff').clone();
  swayMat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = TIME;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed = vec3( position );
      #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.45;
      #else
        float ph = 0.0;
      #endif
      transformed.x += sin( uTime * 2.2 + ph ) * 0.12 * max( position.y, 0.0 );
      transformed.z += cos( uTime * 1.7 + ph ) * 0.06 * max( position.y, 0.0 );`);
  };
  return swayMat;
}
const glowCache = new Map();
export function glow(color) { if (!glowCache.has(color)) glowCache.set(color, new THREE.MeshBasicMaterial({ color })); return glowCache.get(color); }

// ---- the batch: collect pieces, then build one InstancedMesh (and its outline) per shape and material ----
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
export class Batch {
  constructor(parent) { this.parent = parent; this.sets = new Map(); this.meshes = []; }
  // p [x,y,z]; s number or [x,y,z]; r [x,y,z] or a y angle; o: { ol: outline width (0 none), cast, recv, mat }
  add(geo, color, p, s = 1, r = 0, o = {}) {
    const ol = o.ol ?? 0.03, mat = o.mat || BASE;
    const key = geo.uuid + '|' + ol + '|' + (o.cast ? 1 : 0) + (o.recv === false ? 0 : 1) + '|' + mat.uuid;
    let set = this.sets.get(key);
    if (!set) this.sets.set(key, set = { geo, ol, mat, cast: !!o.cast, recv: o.recv !== false, items: [] });
    set.items.push([p, s, r, color]);
  }
  build() {
    for (const set of this.sets.values()) {
      const n = set.items.length; if (!n) continue;
      const m = new THREE.InstancedMesh(set.geo, set.mat, n);
      set.items.forEach(([p, s, r, color], i) => {
        _p.set(p[0], p[1], p[2]);
        if (Array.isArray(s)) _s.set(s[0], s[1], s[2]); else _s.setScalar(s);
        if (Array.isArray(r)) _e.set(r[0], r[1], r[2]); else _e.set(0, r, 0);
        _m.compose(_p, _q.setFromEuler(_e), _s); m.setMatrixAt(i, _m);
        m.setColorAt(i, _c.set(color));
      });
      m.castShadow = set.cast; m.receiveShadow = set.recv;
      m.frustumCulled = false;
      this.parent.add(m); this.meshes.push(m);
      if (set.ol) {
        const ink = new THREE.InstancedMesh(set.geo, inkInst(set.ol), n);
        ink.instanceMatrix = m.instanceMatrix; ink.frustumCulled = false; ink.raycast = () => {};
        this.parent.add(ink); this.meshes.push(ink);
      }
    }
    this.sets.clear();
    return this;
  }
  dispose() { for (const m of this.meshes) { m.parent && m.parent.remove(m); m.dispose(); } this.meshes = []; }
}

// ---- small helpers ----
const pick = (r, a) => a[Math.floor(r() * a.length)];
export function shade(hex, l) { return '#' + _c.set(hex).offsetHSL(0, 0, l).getHexString(); }
function mix(a, b, k) { return '#' + _c.set(a).lerp(new THREE.Color(b), k).getHexString(); }

// ---- props: one function per kind, adding its pieces to a batch at (x, z) with size k ----
export const PROPS = {
  tree(B, x, z, k, r, c = pick(r, ['#5ab85a', '#4aa85a', '#6ac86a'])) {
    B.add(GEO.cyl, '#8a5a3a', [x, 0.55 * k, z], [0.16 * k, 1.1 * k, 0.16 * k], 0, { cast: true });
    B.add(GEO.puff, c, [x, 1.5 * k, z], [0.85 * k, 0.75 * k, 0.85 * k], r() * 6, { cast: true });
    B.add(GEO.puff, shade(c, 0.06), [x + 0.35 * k, 1.85 * k, z + 0.1 * k], 0.5 * k, r() * 6, { cast: true });
    B.add(GEO.puff, shade(c, -0.04), [x - 0.4 * k, 1.35 * k, z - 0.15 * k], 0.55 * k, r() * 6, { cast: true });
  },
  pine(B, x, z, k, r, c = pick(r, ['#3a8a5a', '#2f7a4f'])) {
    B.add(GEO.cyl, '#7a4a2a', [x, 0.3 * k, z], [0.14 * k, 0.6 * k, 0.14 * k], 0, { cast: true });
    for (let i = 0; i < 3; i++) B.add(GEO.cone, shade(c, i * 0.04), [x, (0.9 + i * 0.55) * k, z], [(0.8 - i * 0.2) * k, 0.9 * k, (0.8 - i * 0.2) * k], r() * 6, { cast: true });
  },
  bush(B, x, z, k, r, c = pick(r, ['#5ab85a', '#4aa04a'])) {
    B.add(GEO.puff, c, [x, 0.3 * k, z], [0.55 * k, 0.45 * k, 0.55 * k], r() * 6, { cast: true });
    B.add(GEO.puff, shade(c, 0.05), [x + 0.35 * k, 0.25 * k, z + 0.1 * k], 0.35 * k, 0, { cast: true });
    if (r() < 0.5) B.add(GEO.ball, pick(r, ['#ff7ab0', '#ffe04a', '#ffffff']), [x + 0.1 * k, 0.68 * k, z + 0.2 * k], 0.08 * k, 0, { ol: 0.015 });
  },
  flowers(B, x, z, k, r) {
    for (let i = 0; i < 4; i++) {
      const fx = x + (r() - 0.5) * 0.9, fz = z + (r() - 0.5) * 0.9, h = 0.3 + r() * 0.25;
      B.add(GEO.cyl, '#4a9a3a', [fx, h / 2, fz], [0.025, h, 0.025], 0, { ol: 0, mat: sway() });
      B.add(GEO.ball, pick(r, ['#ff7ab0', '#ffe04a', '#ffffff', '#b07aff', '#ff9a5a']), [fx, h, fz], [0.11, 0.07, 0.11], 0, { ol: 0.012 });
    }
  },
  tufts(B, x, z, k, r, c = '#6ac850') { for (let i = 0; i < 2; i++) B.add(GEO.tuft, shade(c, (r() - 0.5) * 0.08), [x + (r() - 0.5) * 1.2, 0, z + (r() - 0.5) * 1.2], 0.8 + r() * 0.6, r() * 6, { ol: 0, mat: sway() }); },
  rock(B, x, z, k, r, c = '#a8a8b0') {
    B.add(GEO.rock, c, [x, 0.25 * k, z], [0.55 * k, 0.4 * k, 0.5 * k], [r(), r() * 6, r()], { cast: true });
    if (r() < 0.6) B.add(GEO.rock, shade(c, 0.05), [x + 0.45 * k, 0.12 * k, z + 0.2 * k], 0.25 * k, [r(), r() * 6, r()], { cast: true });
  },
  lolli(B, x, z, k, r) {
    B.add(GEO.cyl, '#ffffff', [x, 0.7 * k, z], [0.06 * k, 1.4 * k, 0.06 * k], 0, { cast: true });
    const c = pick(r, ['#ff6aa0', '#6ad8ff', '#ffd84a', '#b07aff']);
    B.add(GEO.disc, c, [x, 1.55 * k, z], [0.55 * k, 0.16 * k, 0.55 * k], [Math.PI / 2, r() * 6, 0], { cast: true });
    B.add(GEO.torus, '#ffffff', [x, 1.55 * k, z], [0.32 * k, 0.32 * k, 0.5 * k], [0, r() * 6, 0], { ol: 0 });
  },
  cane(B, x, z, k, r) {
    for (let i = 0; i < 5; i++) B.add(GEO.cyl, i % 2 ? '#ffffff' : '#ff4a6a', [x, (0.15 + i * 0.25) * k, z], [0.09 * k, 0.25 * k, 0.09 * k], 0, { ol: i ? 0 : 0.02, cast: true });
    B.add(GEO.torus, '#ff4a6a', [x + 0.22 * k, 1.3 * k, z], [0.22 * k, 0.22 * k, 0.3 * k], [0, 0, 0], { cast: true });
  },
  cupcake(B, x, z, k, r) {
    B.add(GEO.cyl, '#e8a86a', [x, 0.25 * k, z], [0.42 * k, 0.5 * k, 0.42 * k], 0, { cast: true });
    B.add(GEO.puff, pick(r, ['#ffb8d8', '#fff0f8', '#c8f0ff']), [x, 0.6 * k, z], [0.5 * k, 0.35 * k, 0.5 * k], 0, { cast: true });
    B.add(GEO.ball, '#ff3a5a', [x, 0.95 * k, z], 0.11 * k, 0, { ol: 0.015 });
  },
  palm(B, x, z, k, r) {
    for (let i = 0; i < 5; i++) B.add(GEO.cyl, '#c89a5a', [x + i * 0.06 * k, (0.25 + i * 0.4) * k, z], [0.14 * k, 0.42 * k, 0.14 * k], [0, 0, -0.08], { cast: true, ol: i ? 0 : 0.02 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; B.add(GEO.slab, pick(r, ['#4ab85a', '#3aa84a']), [x + 0.3 * k + Math.cos(a) * 0.55 * k, 2.05 * k, z + Math.sin(a) * 0.55 * k], [1.1 * k, 0.08 * k, 0.3 * k], [0, -a, -0.35], { cast: true, mat: sway() }); }
  },
  shellBig(B, x, z, k, r) { B.add(GEO.cone, pick(r, ['#ffd8e8', '#fff4d8', '#ffe0c0']), [x, 0.3 * k, z], [0.35 * k, 0.6 * k, 0.35 * k], [0.3, r() * 6, 0], { cast: true }); },
  crystal(B, x, z, k, r, c = pick(r, ['#bfe8ff', '#e0c0ff', '#fff0a0'])) {
    for (let i = 0; i < 3; i++) B.add(GEO.oct, shade(c, i * 0.04), [x + (r() - 0.5) * 0.6 * k, (0.4 + r() * 0.3) * k, z + (r() - 0.5) * 0.6 * k], [0.22 * k, (0.55 + r() * 0.4) * k, 0.22 * k], [(r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5], { cast: true });
  },
  glowcrystal(B, x, z, k, r, c = pick(r, ['#ffe680', '#a8f0ff', '#ff9ae0'])) {
    for (let i = 0; i < 3; i++) B.add(GEO.oct, c, [x + (r() - 0.5) * 0.6 * k, (0.35 + r() * 0.3) * k, z + (r() - 0.5) * 0.6 * k], [0.18 * k, (0.5 + r() * 0.4) * k, 0.18 * k], [(r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5], { mat: glow(c), ol: 0.02 });
  },
  lantern(B, x, z, k, r, c = '#ffe680') {
    B.add(GEO.cyl, '#4a3a5a', [x, 0.7 * k, z], [0.06 * k, 1.4 * k, 0.06 * k], 0, { cast: true });
    B.add(GEO.ball, c, [x, 1.5 * k, z], 0.2 * k, 0, { mat: glow(c), ol: 0.02 });
    B.add(GEO.cone4, '#4a3a5a', [x, 1.75 * k, z], [0.25 * k, 0.2 * k, 0.25 * k], Math.PI / 4);
  },
  mushroomBig(B, x, z, k, r, c = pick(r, ['#c84a4a', '#8a6ac8', '#a8c84a'])) {
    B.add(GEO.cyl, '#f0e8d0', [x, 0.45 * k, z], [0.16 * k, 0.9 * k, 0.16 * k], 0, { cast: true });
    B.add(GEO.ball, c, [x, 0.95 * k, z], [0.6 * k, 0.32 * k, 0.6 * k], 0, { cast: true });
    for (let i = 0; i < 3; i++) B.add(GEO.ball, '#fff8e8', [x + Math.cos(i * 2.2) * 0.35 * k, 1.12 * k, z + Math.sin(i * 2.2) * 0.35 * k], 0.07 * k, 0, { ol: 0 });
  },
  reeds(B, x, z, k, r) {
    for (let i = 0; i < 4; i++) {
      const rx = x + (r() - 0.5) * 0.8, rz = z + (r() - 0.5) * 0.8, h = (0.8 + r() * 0.6) * k;
      B.add(GEO.cyl, '#6a8a3a', [rx, h / 2, rz], [0.03, h, 0.03], 0, { ol: 0, mat: sway() });
      B.add(GEO.cyl, '#7a4a2a', [rx, h, rz], [0.06, 0.25, 0.06], 0, { ol: 0.012, mat: sway() });
    }
  },
  stump(B, x, z, k, r) {
    B.add(GEO.cyl, '#6a4a2a', [x, 0.3 * k, z], [0.45 * k, 0.6 * k, 0.45 * k], 0, { cast: true });
    B.add(GEO.cyl, '#c8a878', [x, 0.61 * k, z], [0.4 * k, 0.03, 0.4 * k], 0, { ol: 0 });
    B.add(GEO.puff, '#7a9a3a', [x + 0.3 * k, 0.55 * k, z], [0.25 * k, 0.15 * k, 0.3 * k], 0, { ol: 0.015 });
  },
  spool(B, x, z, k, r) {
    const c = pick(r, ['#e85a7a', '#5a9ae8', '#e8c84a', '#7ac85a']);
    B.add(GEO.cyl, '#c8a070', [x, 0.08 * k, z], [0.5 * k, 0.16 * k, 0.5 * k], 0, { cast: true });
    B.add(GEO.cyl, c, [x, 0.5 * k, z], [0.4 * k, 0.7 * k, 0.4 * k], 0, { cast: true });
    B.add(GEO.cyl, '#c8a070', [x, 0.92 * k, z], [0.5 * k, 0.16 * k, 0.5 * k], 0, { cast: true });
  },
  button(B, x, z, k, r) {
    const c = pick(r, ['#e85a7a', '#5a9ae8', '#f4f0e8', '#e8c84a']);
    B.add(GEO.cyl, c, [x, 0.08 * k, z], [0.55 * k, 0.16 * k, 0.55 * k], 0, { cast: true });
    for (let i = 0; i < 4; i++) B.add(GEO.cyl, shade(c, -0.25), [x + (i % 2 - 0.5) * 0.25 * k, 0.17 * k, z + ((i >> 1) - 0.5) * 0.25 * k], [0.06 * k, 0.02, 0.06 * k], 0, { ol: 0 });
  },
  needle(B, x, z, k, r) { B.add(GEO.cyl, '#c8c8d8', [x, 0.9 * k, z], [0.05 * k, 1.8 * k, 0.05 * k], [0.25, r() * 6, 0.2], { cast: true }); },
  stalag(B, x, z, k, r, c = '#5a5664') { B.add(GEO.cone, c, [x, 0.7 * k, z], [0.4 * k, 1.4 * k, 0.4 * k], r() * 6, { cast: true }); if (r() < 0.6) B.add(GEO.cone, shade(c, 0.05), [x + 0.4 * k, 0.4 * k, z + 0.2 * k], [0.22 * k, 0.8 * k, 0.22 * k], r() * 6, { cast: true }); },
  bones(B, x, z, k, r) {
    const a = r() * 6;
    B.add(GEO.cyl, '#f0e8d0', [x, 0.08, z], [0.06, 0.7 * k, 0.06], [0, a, Math.PI / 2], { ol: 0.015 });
    B.add(GEO.ball, '#f0e8d0', [x + Math.cos(a) * 0.35 * k, 0.08, z - Math.sin(a) * 0.35 * k], 0.1, 0, { ol: 0.015 });
    B.add(GEO.ball, '#f0e8d0', [x - Math.cos(a) * 0.35 * k, 0.08, z + Math.sin(a) * 0.35 * k], 0.1, 0, { ol: 0.015 });
  },
  bellpost(B, x, z, k, r) {
    B.add(GEO.cyl, '#4a4048', [x, 0.8 * k, z], [0.07 * k, 1.6 * k, 0.07 * k], 0, { cast: true });
    B.add(GEO.cyl, '#4a4048', [x + 0.25 * k, 1.6 * k, z], [0.04, 0.5 * k, 0.04], [0, 0, Math.PI / 2], { ol: 0.012 });
    B.add(GEO.cone, '#e8c84a', [x + 0.45 * k, 1.42 * k, z], [0.2 * k, 0.3 * k, 0.2 * k], 0, { cast: true });
  },
  tower(B, x, z, k, r, c = '#4a4a6a', roof = '#8a6ad8') {
    B.add(GEO.cyl, c, [x, 1.2 * k, z], [0.7 * k, 2.4 * k, 0.7 * k], 0, { cast: true });
    B.add(GEO.cone, roof, [x, 2.95 * k, z], [0.85 * k, 1.1 * k, 0.85 * k], 0, { cast: true });
    B.add(GEO.rbox, '#ffe680', [x, 1.7 * k, z + 0.66 * k], [0.18 * k, 0.32 * k, 0.06], 0, { mat: glow('#ffe680'), ol: 0.012 });
  },
  candles(B, x, z, k, r) {
    for (let i = 0; i < 3; i++) { const cx = x + (r() - 0.5) * 0.6, cz = z + (r() - 0.5) * 0.6, h = 0.3 + r() * 0.4; B.add(GEO.cyl, '#f4ecd8', [cx, h / 2, cz], [0.08, h, 0.08], 0, { ol: 0.015 }); B.add(GEO.ball, '#ffb84a', [cx, h + 0.08, cz], [0.05, 0.09, 0.05], 0, { mat: glow('#ffb84a'), ol: 0 }); }
  },
  icespike(B, x, z, k, r) { for (let i = 0; i < 3; i++) B.add(GEO.cone4, pick(r, ['#d8f0ff', '#bfe0f8', '#ffffff']), [x + (r() - 0.5) * 0.7, (0.5 + r() * 0.4) * k, z + (r() - 0.5) * 0.7], [0.25 * k, (1 + r() * 0.8) * k, 0.25 * k], [(r() - 0.5) * 0.4, r() * 6, (r() - 0.5) * 0.4], { cast: true }); },
  floatrock(B, x, z, k, r) {
    const y = 0.6 + r() * 1.5;
    B.add(GEO.rock, '#3a2a4a', [x, y * k, z], [0.6 * k, 0.4 * k, 0.6 * k], [r(), r() * 6, r()], { cast: true });
    B.add(GEO.oct, '#ff6ac8', [x, (y + 0.45) * k, z], [0.12 * k, 0.3 * k, 0.12 * k], r() * 6, { mat: glow('#ff6ac8'), ol: 0.015 });
  },
};

// ---- themes: one per gate (and the town) ----
// wall: how a wall cell is built; ground: the land outside the maze; out: props scattered on it; edge: small things
// on the floor; motes: the particles in the air; water: the outside is water at this colour
export const THEMES = {
  0: { wall: 'hedge', ground: '#8fd46a', out: [['tree', 3], ['bush', 2], ['flowers', 2], ['pine', 1]], tufts: '#6ac850', motes: 'petals', clouds: true },
  1: { wall: 'hedge', ground: '#8fd46a', out: [['tree', 3], ['bush', 2], ['flowers', 3]], tufts: '#6ac850', floorTufts: true, motes: 'petals', clouds: true, hills: ['#7ac85a', '#6ab84a', '#8ad46a'] },
  2: { wall: 'cake', ground: '#ffd0e4', out: [['lolli', 3], ['cane', 2], ['cupcake', 2]], motes: 'sprinkles', clouds: true, hills: ['#ffc0dc', '#ffb0d0', '#f4d0ff'] },
  3: { wall: 'rock', wallColor: '#b4aa9a', topColor: '#ffffff', shore: '#f4e4b4', ground: '#f4e4b4', water: '#4ac0e8', out: [['palm', 2], ['shellBig', 2], ['rock', 1]], motes: 'bubbles', clouds: true, hills: ['#8ad8f0', '#a0e4f8'] },
  4: { wall: 'starhedge', ground: '#3a3a7a', out: [['glowcrystal', 2], ['lantern', 1], ['bush', 2]], bushColor: '#4a4a9a', motes: 'stars', hills: ['#2a2a6a', '#3a3a7a'] },
  5: { wall: 'log', wallColor: '#6a4a2a', shore: '#5a6a3a', ground: '#4a5a32', water: '#4a5a3a', out: [['mushroomBig', 2], ['reeds', 3], ['stump', 1]], motes: 'fireflies', hills: ['#4a5a3a', '#3a4a2a'] },
  6: { wall: 'cushion', ground: '#6a5050', out: [['spool', 2], ['button', 2], ['needle', 1]], motes: 'fluff', hills: ['#5a4050', '#6a4a5a'] },
  7: { wall: 'cave', ground: '#2e2c36', out: [['stalag', 3], ['bones', 2], ['bellpost', 1]], motes: 'dust', hills: ['#2a2834', '#3a3644'] },
  8: { wall: 'castle', ground: '#2a2a48', out: [['tower', 1], ['candles', 2], ['rock', 1]], rockColor: '#4a4a6a', motes: 'embers', hills: ['#1a1a40', '#2a2050'] },
  9: { wall: 'ice', ground: '#c8dcec', out: [['icespike', 3], ['crystal', 2]], motes: 'snow', hills: ['#a8c0d8', '#c0d4e8'] },
  10: { wall: 'void', ground: '#140c20', out: [['floatrock', 3], ['glowcrystal', 1]], crystalColor: '#ff6ac8', motes: 'motes', hills: ['#1a0a2a', '#2a1038'] },
};

// a wall cell centred at (x, z), CELL 2 wide; open: the sides that face floor, [n, e, s, w]
export function wallCell(B, style, x, z, gate, r, open, TH = {}) {
  const top = TH.topColor || gate.wallTop, wall = TH.wallColor || gate.wall;
  // on a shore the walls stand on a strip of sand or mud
  if (TH.shore) B.add(GEO.slab, TH.shore, [x, -0.1, z], [2.5, 0.22, 2.5], r() * 0.3, { ol: 0 });
  switch (style) {
    case 'hedge': {
      B.add(GEO.rbox, shade(top, -0.06), [x, 0.5, z], [2.02, 1.0, 2.02], 0, { cast: true });
      for (let i = 0; i < 3; i++) B.add(GEO.puff, shade(top, (r() - 0.3) * 0.1), [x + (r() - 0.5) * 1.3, 1.0 + r() * 0.12, z + (r() - 0.5) * 1.3], [0.55 + r() * 0.2, 0.32, 0.55 + r() * 0.2], r() * 6, { cast: true, ol: 0.022 });
      if (r() < 0.25) B.add(GEO.ball, pick(r, ['#ff7ab0', '#ffe04a', '#ffffff']), [x + (r() - 0.5) * 1.2, 1.3, z + (r() - 0.5) * 1.2], 0.1, 0, { ol: 0.012 });
      break;
    }
    case 'starhedge': {
      B.add(GEO.rbox, wall, [x, 0.5, z], [2.02, 1.0, 2.02], 0, { cast: true });
      for (let i = 0; i < 2; i++) B.add(GEO.puff, shade(wall, 0.06), [x + (r() - 0.5) * 1.2, 1.0, z + (r() - 0.5) * 1.2], [0.6, 0.3, 0.6], r() * 6, { cast: true, ol: 0.022 });
      if (r() < 0.45) B.add(GEO.oct, top, [x + (r() - 0.5) * 1.2, 1.35, z + (r() - 0.5) * 1.2], [0.14, 0.2, 0.14], r() * 6, { mat: glow(top), ol: 0.012 });
      break;
    }
    case 'cake': {
      B.add(GEO.rbox, wall, [x, 0.42, z], [2.0, 0.84, 2.0], 0, { cast: true });
      B.add(GEO.slab, top, [x, 0.92, z], [2.1, 0.22, 2.1], 0, { cast: true, ol: 0.022 });
      open.forEach((o, i) => {
        if (!o) return;
        const [dx, dz] = [[0, -1], [1, 0], [0, 1], [-1, 0]][i];
        for (let j = 0; j < 2; j++) { const t = (r() - 0.5) * 1.4; B.add(GEO.ball, top, [x + dx * 1.0 + (dz ? t : 0), 0.72 - r() * 0.15, z + dz * 1.0 + (dx ? t : 0)], [0.14, 0.22, 0.14], 0, { ol: 0.015 }); }
      });
      for (let i = 0; i < 4; i++) B.add(GEO.cyl, pick(r, ['#ffffff', '#ffe04a', '#6ad8ff', '#7ae08a']), [x + (r() - 0.5) * 1.6, 1.04, z + (r() - 0.5) * 1.6], [0.035, 0.14, 0.035], [Math.PI / 2, r() * 6, 0], { ol: 0 });
      break;
    }
    case 'rock': {
      B.add(GEO.rock, wall, [x, 0.5, z], [1.15, 0.85, 1.15], [r() * 0.3, r() * 6, r() * 0.3], { cast: true });
      B.add(GEO.rock, shade(wall, 0.08), [x + (r() - 0.5) * 0.9, 0.35, z + (r() - 0.5) * 0.9], [0.65, 0.55, 0.65], [r(), r() * 6, r()], { cast: true });
      B.add(GEO.puff, top, [x + (r() - 0.5) * 0.6, 1.05, z + (r() - 0.5) * 0.6], [0.4, 0.12, 0.4], 0, { ol: 0.012 });
      break;
    }
    case 'log': {
      const along = r() < 0.5;
      B.add(GEO.cyl, wall, [x, 0.5, z], [0.55, 2.0, 0.55], along ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0], { cast: true });
      B.add(GEO.cyl, shade(wall, -0.03), [x, 0.5, z + (along ? 0.75 : 0)], [0.5, 2.0, 0.5], along ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0], { cast: true, ol: 0.02 });
      B.add(GEO.puff, top, [x + (r() - 0.5) * 0.8, 1.0, z + (r() - 0.5) * 0.8], [0.6, 0.2, 0.5], r() * 6, { ol: 0.015 });
      if (r() < 0.3) PROPS.mushroomBig(B, x + (r() - 0.5) * 0.8, z + (r() - 0.5) * 0.8, 0.5, r);
      break;
    }
    case 'cushion': {
      const c = pick(r, [wall, top, '#8a5a6a', '#6a5a8a', '#a87a5a']);
      B.add(GEO.slab, c, [x, 0.45, z], [1.96, 0.9, 1.96], 0, { cast: true });
      for (let i = -2; i <= 2; i++) B.add(GEO.box, '#f4ecd8', [x + i * 0.32, 0.91, z], [0.16, 0.03, 0.05], 0, { ol: 0 });
      if (r() < 0.4) B.add(GEO.cyl, pick(r, ['#e8c84a', '#f4f0e8', '#5a9ae8']), [x + (r() - 0.5) * 1.0, 0.92, z + (r() - 0.5) * 1.0], [0.2, 0.06, 0.2], 0, { ol: 0.012 });
      break;
    }
    case 'cave': {
      B.add(GEO.rock, wall, [x, 0.55, z], [1.2, 1.0, 1.2], [r() * 0.3, r() * 6, r() * 0.3], { cast: true });
      if (r() < 0.6) B.add(GEO.cone, shade(wall, 0.06), [x + (r() - 0.5) * 0.8, 1.2, z + (r() - 0.5) * 0.8], [0.25, 0.8, 0.25], r() * 6, { cast: true });
      if (r() < 0.2) B.add(GEO.torus, top, [x, 0.9, z], [0.5, 0.5, 0.5], [r(), r() * 6, 0], { ol: 0.015 });
      break;
    }
    case 'castle': {
      B.add(GEO.rbox, wall, [x, 0.55, z], [2.0, 1.1, 2.0], 0, { cast: true });
      // battlements only along the edges that face the floor, so the top reads as a wall walk
      open.forEach((o, i) => { if (!o) return; const [dx, dz] = [[0, -1], [1, 0], [0, 1], [-1, 0]][i]; for (const t of [-0.55, 0.55]) B.add(GEO.box, shade(wall, 0.05), [x + dx * 0.75 + (dz ? t : 0), 1.25, z + dz * 0.75 + (dx ? t : 0)], [0.42, 0.3, 0.42], 0, { ol: 0.02 }); });
      for (let i = 0; i < 3; i++) B.add(GEO.box, shade(wall, 0.08), [x + (r() - 0.5) * 1.5, 0.25 + r() * 0.6, z + (open[2] ? 1.0 : open[1] ? (r() - 0.5) * 1.5 : -1.0)], [0.45, 0.2, 0.06], 0, { ol: 0 });
      if (r() < 0.12) PROPS.candles(B, x + (r() - 0.5) * 0.8, z + (r() - 0.5) * 0.8, 1, r);
      break;
    }
    case 'ice': {
      B.add(GEO.rbox, wall, [x, 0.5, z], [2.0, 1.0, 2.0], 0, { cast: true });
      B.add(GEO.slab, top, [x, 1.02, z], [1.9, 0.12, 1.9], 0, { ol: 0.015 });
      if (r() < 0.5) B.add(GEO.cone4, top, [x + (r() - 0.5) * 1.2, 1.4, z + (r() - 0.5) * 1.2], [0.2, 0.8, 0.2], r() * 6, { cast: true });
      break;
    }
    case 'void': {
      B.add(GEO.rbox, wall, [x, 0.5, z], [2.0, 1.0, 2.0], 0, { cast: true });
      if (r() < 0.5) B.add(GEO.oct, top, [x + (r() - 0.5) * 1.3, 1.15, z + (r() - 0.5) * 1.3], [0.12, 0.35, 0.12], r() * 6, { mat: glow(top), ol: 0.012 });
      break;
    }
  }
}

// ---- particles in the air: a cloud of points that drifts around a centre (the camera's target) ----
function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
let DOT = null;
const MOTES = {
  petals: { n: 50, colors: ['#ffb8d8', '#ffffff', '#ffe8a0'], size: 0.16, v: [0.5, -0.25, 0.2], wob: 0.6, glow: false },
  sprinkles: { n: 60, colors: ['#ff6aa0', '#6ad8ff', '#ffe04a', '#ffffff'], size: 0.12, v: [0, -0.5, 0], wob: 0.3, glow: false },
  bubbles: { n: 60, colors: ['#e8fbff', '#bff0ff'], size: 0.2, v: [0, 0.6, 0], wob: 0.4, glow: false },
  stars: { n: 90, colors: ['#ffe680', '#ffffff', '#c8b0ff'], size: 0.18, v: [0, 0.08, 0], wob: 0.2, glow: true, twinkle: true },
  fireflies: { n: 60, colors: ['#d8ff6a', '#ffe680'], size: 0.2, v: [0, 0.05, 0], wob: 0.8, glow: true, twinkle: true },
  fluff: { n: 50, colors: ['#f4ecd8', '#ffd8e0'], size: 0.18, v: [0.2, 0.05, 0.1], wob: 0.5, glow: false },
  dust: { n: 70, colors: ['#c8c0b0', '#e8e0c8'], size: 0.1, v: [0.05, 0.02, 0], wob: 0.2, glow: true },
  embers: { n: 60, colors: ['#ffb84a', '#ff7a4a', '#c0a8ff'], size: 0.13, v: [0, 0.45, 0], wob: 0.4, glow: true, twinkle: true },
  snow: { n: 110, colors: ['#ffffff', '#e8f4ff'], size: 0.15, v: [0.15, -0.7, 0.05], wob: 0.5, glow: false },
  motes: { n: 80, colors: ['#ff6ac8', '#c86aff', '#ffffff'], size: 0.14, v: [0, 0.35, 0], wob: 0.5, glow: true, twinkle: true },
};
// spread: half the box size around the centre; returns { points, update(dt, t, cx, cz), dispose }
export function motes(scene, kind, r, spread = [14, 5, 11]) {
  const M = MOTES[kind]; if (!M) return null;
  if (!DOT) DOT = dotTexture();
  const n = M.n, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), ph = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (r() - 0.5) * 2 * spread[0]; pos[i * 3 + 1] = r() * spread[1] * 2; pos[i * 3 + 2] = (r() - 0.5) * 2 * spread[2];
    _c.set(pick(r, M.colors)); col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; ph[i] = r() * 10;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const base = col.slice();
  const mat = new THREE.PointsMaterial({ size: M.size, map: DOT, vertexColors: true, transparent: true, depthWrite: false, blending: M.glow ? THREE.AdditiveBlending : THREE.NormalBlending, opacity: 0.9 });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; scene.add(pts);
  let ox = 0, oz = 0;
  return {
    points: pts,
    update(dt, t, cx = 0, cz = 0) {
      // the box follows the centre; a point that leaves it comes back in on the other side
      ox = cx; oz = cz;
      for (let i = 0; i < n; i++) {
        let x = pos[i * 3] + (M.v[0] + Math.sin(t * 0.9 + ph[i]) * M.wob * 0.5) * dt;
        let y = pos[i * 3 + 1] + (M.v[1] + Math.cos(t * 1.3 + ph[i]) * M.wob * 0.3) * dt;
        let z = pos[i * 3 + 2] + (M.v[2] + Math.cos(t * 0.7 + ph[i]) * M.wob * 0.5) * dt;
        const rx = x - ox, rz = z - oz;
        if (rx > spread[0]) x -= spread[0] * 2; else if (rx < -spread[0]) x += spread[0] * 2;
        if (rz > spread[2]) z -= spread[2] * 2; else if (rz < -spread[2]) z += spread[2] * 2;
        if (y > spread[1] * 2) y = 0; else if (y < 0) y = spread[1] * 2;
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
        if (M.twinkle) { const k = 0.45 + 0.55 * Math.abs(Math.sin(t * 2 + ph[i] * 3)); col[i * 3] = base[i * 3] * k; col[i * 3 + 1] = base[i * 3 + 1] * k; col[i * 3 + 2] = base[i * 3 + 2] * k; }
      }
      g.attributes.position.needsUpdate = true; if (M.twinkle) g.attributes.color.needsUpdate = true;
    },
    dispose() { scene.remove(pts); g.dispose(); mat.dispose(); },
  };
}

// ---- water: a plane with soft moving light bands, in the toon look ----
export function water(color, size) {
  const m = toon(color).clone();   // keeps the ramp (see the note in dungeon.js)
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = TIME;
    sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'uniform float uTime;\nvarying vec3 vWp;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      float w = sin(vWp.x * 0.9 + uTime * 1.2) + sin(vWp.z * 1.3 - uTime * 0.9) + sin((vWp.x + vWp.z) * 0.5 + uTime * 0.6);
      gl_FragColor.rgb += step(1.9, w) * 0.22;`);
  };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size, 1, 1), m);
  mesh.rotation.x = -Math.PI / 2; mesh.receiveShadow = true;
  mesh.userData.dispose = () => { mesh.geometry.dispose(); m.dispose(); };
  return mesh;
}

// ---- clouds and hills for scenes that see the sky ----
export function clouds(parent, r, { n = 7, y = 9, spread = 40, z = -26 } = {}) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group(); g.position.set((r() - 0.5) * spread * 2, y + r() * 4, z - r() * 10); parent.add(g);
    const CB = new Batch(g);
    for (let j = 0; j < 4; j++) CB.add(GEO.puff, '#ffffff', [j * 1.1 - 1.6, (j % 2) * 0.4, 0], 1.0 + (j % 3) * 0.35, 0, { ol: 0.04, recv: false });
    CB.build(); list.push({ g, CB, v: 0.4 + r() * 0.5 });
  }
  return {
    update(dt) { for (const c of list) { c.g.position.x += c.v * dt; if (c.g.position.x > spread) c.g.position.x = -spread; } },
    dispose() { for (const c of list) { c.CB.dispose(); parent.remove(c.g); } },
  };
}
export function hills(parent, colors, r, { radius = 34, n = 9, from = Math.PI * 1.05, to = Math.PI * 1.95, y = -1.5 } = {}) {
  const B = new Batch(parent);
  for (let i = 0; i < n; i++) {
    const a = from + (to - from) * (i / (n - 1)) + (r() - 0.5) * 0.1, rr = radius + r() * 8;
    const s = 7 + r() * 6;
    B.add(GEO.ball, pick(r, colors), [Math.cos(a) * rr, y, Math.sin(a) * rr], [s * 1.4, s * 0.55, s], 0, { ol: 0.06, recv: false });
  }
  return B.build();
}

// ---- shadows: a sun that follows a point, with a shadow box around it ----
export function sunShadows(sun, size = 16, map = 2048) {
  sun.castShadow = true;
  const cam = sun.shadow.camera;
  cam.left = -size; cam.right = size; cam.top = size; cam.bottom = -size; cam.near = 1; cam.far = 80;
  const small = Math.min(screen.width, screen.height) < 700;
  sun.shadow.mapSize.set(small ? map / 2 : map, small ? map / 2 : map);
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
  cam.updateProjectionMatrix();
  return (x, z) => { sun.position.set(x - 10, 24, z + 14); sun.target.position.set(x, 0, z); sun.target.updateMatrixWorld(); };
}

export { mix, pick };
