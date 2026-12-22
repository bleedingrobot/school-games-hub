/**
 * A track as something to look at (the hub's): the road ribbon with its rails, pads, rings and start arch, and the world round it: floating
 * islands, snowy peaks, a neon city, volcanoes, deep space, or green hills. dressTrack(T, world) gives { group, update, dispose, look }.
 */
import * as THREE from 'three';
import { HW, JUMP, mod } from './geom.js';

const TAU = Math.PI * 2;
/** Sky top, horizon, below; fog colour, near, far; light; road colours; rail glow. */
export const WORLDS = {
  cloud: { sky: [0x0f6ae0, 0x9fdcff, 0xd4efff], fog: [0xb4e0ff, 480, 1900], hemi: [0xffffff, 0x7fb0e8, 0.95], sun: [0xfff3d0, 2.0, [0.45, 0.75, 0.35]], stars: 0, expo: 0.95, bloom: 0.12, road: '#3a4a78', line: '#ffffff', edge: 0xff8a1e, rail: 0xffffff, under: 0xd8e6f8, below: -70 },
  green: { sky: [0x1a78e8, 0xb0e4ff, 0xb8e0a0], fog: [0xcfeeff, 400, 1500], hemi: [0xffffff, 0x88b060, 0.95], sun: [0xfff0c8, 2.1, [0.5, 0.7, 0.3]], stars: 0, expo: 0.95, bloom: 0.1, road: '#40434e', line: '#ffffff', edge: 0xe83a2a, rail: 0xffffff, under: 0x9aa4b4, below: -34 },
  frost: { sky: [0x1a3f8e, 0xa8dcff, 0xe8f6ff], fog: [0xb4dcf8, 300, 1300], hemi: [0xe8f4ff, 0x6f94c8, 0.9], sun: [0xffe8f0, 1.9, [0.6, 0.45, -0.4]], stars: 0, expo: 0.95, bloom: 0.16, road: '#2f4a7a', line: '#d8f4ff', edge: 0x28c8ff, rail: 0xe8f6ff, under: 0x7f9cc8, below: -44 },
  neon: { sky: [0x05030f, 0x3a1060, 0x120428], fog: [0x26093f, 220, 1100], hemi: [0x9a78ff, 0x30103c, 1.1], sun: [0xc8a8ff, 1.3, [-0.4, 0.7, 0.4]], stars: 1, expo: 1.05, bloom: 0.55, road: '#1c1c34', line: '#ff5ad8', edge: 0xff2ec8, rail: 0x23e8ff, under: 0x2a2450, below: -75 },
  ember: { sky: [0x160408, 0x8a2410, 0x3a0a04], fog: [0x64180c, 240, 1150], hemi: [0xffa070, 0x501808, 1.2], sun: [0xffb070, 1.9, [0.3, 0.5, 0.6]], stars: 0, expo: 1.0, bloom: 0.45, road: '#33262c', line: '#ffc060', edge: 0xff5a14, rail: 0xffa030, under: 0x4a2a28, below: -48 },
  star: { sky: [0x02030c, 0x101a4a, 0x05061a], fog: [0x0a1030, 500, 2200], hemi: [0xa8c0ff, 0x281848, 1.1], sun: [0xffe8c0, 2.0, [0.5, 0.35, 0.6]], stars: 1, expo: 1.05, bloom: 0.5, road: '#1c2440', line: '#7fe8ff', edge: 0xffa41e, rail: 0x5ad8ff, under: 0x343c68, below: -120 },
};
const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const bright = (c, k) => new THREE.Color(c).multiplyScalar(k);
const glowMat = (c, k = 2, o = {}) => new THREE.MeshBasicMaterial({ color: bright(c, k), toneMapped: false, ...o });

function canvasTex(w, h, draw, wrap = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
/** 24 m across by 32 m along: panels, a dashed middle and bright edges. */
const roadTex = (w) => canvasTex(256, 512, (g, W, H) => {
  g.fillStyle = w.road; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 900; k++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.06)'; g.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 14, 2); }
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, W, 4); g.fillRect(0, H / 2, W, 3); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(0, 4, W, 3);
  g.fillStyle = w.line; g.globalAlpha = 0.85; g.fillRect(W / 2 - 3, 60, 6, 150); g.fillRect(W / 2 - 3, 316, 6, 150);
  g.globalAlpha = 0.4; g.fillRect(W * 0.27, 0, 3, H); g.fillRect(W * 0.73, 0, 3, H);
  g.globalAlpha = 1; g.fillStyle = hex(w.edge);
  for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? hex(w.edge) : w.line; g.fillRect(0, k * 64, 11, 64); g.fillRect(W - 11, k * 64, 11, 64); }
});
const arrowTex = (col) => canvasTex(128, 256, (g) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, 128, 256); g.strokeStyle = col; g.lineWidth = 20; g.lineJoin = 'round'; for (const y of [70, 140, 210]) { g.beginPath(); g.moveTo(18, y + 26); g.lineTo(64, y - 26); g.lineTo(110, y + 26); g.stroke(); } g.lineWidth = 8; g.strokeRect(4, 4, 120, 248); });
const chargeTex = () => canvasTex(128, 128, (g) => { g.fillStyle = 'rgba(30,255,140,.42)'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#c8ffd8'; g.lineWidth = 6; g.strokeRect(-4, 0, 136, 0); g.fillStyle = '#eafff0'; g.fillRect(56, 34, 16, 60); g.fillRect(34, 56, 60, 16); g.fillRect(0, 0, 8, 128); g.fillRect(120, 0, 8, 128); });

/** A strip of road: rows of points given as [x, y] across, one row a sample. */
class Strip {
  constructor(T, across, o = {}) {
    const { N, s } = T, m = across.length, pos = new Float32Array((N + 1) * m * 3), nor = new Float32Array((N + 1) * m * 3), uv = new Float32Array((N + 1) * m * 2), idx = [];
    for (let i = 0; i <= N; i++) {
      const j = i % N;
      across.forEach(([x, y, nx = 0, ny = 1, u = 0], k) => {
        const a = (i * m + k) * 3, h = y + T.raise[j];
        pos[a] = T.px[j] + T.rx[j] * x + T.ux[j] * h; pos[a + 1] = T.py[j] + T.ry[j] * x + T.uy[j] * h; pos[a + 2] = T.pz[j] + T.rz[j] * x + T.uz[j] * h;
        nor[a] = T.rx[j] * nx + T.ux[j] * ny; nor[a + 1] = T.ry[j] * nx + T.uy[j] * ny; nor[a + 2] = T.rz[j] * nx + T.uz[j] * ny;
        uv[(i * m + k) * 2] = u; uv[(i * m + k) * 2 + 1] = s[i] / 32;
      });
      if (i === N || T.hole[j] || T.hole[(i + 1) % N]) continue;
      // The step off a ramp isn't a wall of road.
      if (T.raise[j] > 1 && !T.raise[(i + 1) % N]) continue;
      for (let k = 0; k < m - 1; k++) { if (o.skip?.(k)) continue; const a = i * m + k, b = a + m; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    }
    const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  }
}

/** A flat patch lying on the road from s-l/2 to s+l/2, w wide at x. */
function patch(T, s, x, w, l, y = 0.09, rep = 1) {
  const n = Math.max(2, Math.ceil(l / 3)), pos = [], uv = [], idx = [], o = {};
  for (let k = 0; k <= n; k++) {
    const d = s - l / 2 + (l * k) / n, i = T.index(d);
    for (const e of [-1, 1]) { T.at(d, x + (e * w) / 2, y + (T.floor(i, 0) > 0 ? T.floor(i, 0) : 0), o); pos.push(o.x, o.y, o.z); uv.push((e + 1) / 2, (k / n) * rep); }
    if (k < n) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const place = (T, s, x, y, obj) => { const o = T.at(s, x, y, {}); obj.position.set(o.x, o.y, o.z); obj.matrixAutoUpdate = true; obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-o.rx, -o.ry, -o.rz), new THREE.Vector3(o.ux, o.uy, o.uz), new THREE.Vector3(o.tx, o.ty, o.tz))); return o; };

export function dressTrack(T, name) {
  const w = WORLDS[name], group = new THREE.Group(), moving = [], rnd = seeded(Math.floor(T.len * 7) + 11);
  const add = (geo, mat, o = {}) => { const m = new THREE.Mesh(geo, mat); Object.assign(m, o); group.add(m); return m; };
  const E = HW;
  // The deck, a pale kerb with a bright rail on it, and the dark body underneath.
  add(new Strip(T, [[-E, 0, 0, 1, 0], [0, 0, 0, 1, 0.5], [E, 0, 0, 1, 1]]).geo, new THREE.MeshStandardMaterial({ map: roadTex(w), roughness: 0.55, metalness: 0.25, side: THREE.DoubleSide }), { receiveShadow: true });
  const kerb = new THREE.MeshStandardMaterial({ color: w.under, roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide }), rail = glowMat(w.rail, w.stars || name === 'ember' ? 2.1 : 1.05, { side: THREE.DoubleSide });
  for (const e of [-1, 1]) {
    add(new Strip(T, [[e * E, 0, -e, 0], [e * E, 1.5, -e, 0], [e * (E + 0.9), 1.5, 0, 1], [e * (E + 1.3), -0.4, e, 0], [e * (E - 2.5), -2.2, e * 0.5, -0.8]]).geo, kerb, { receiveShadow: true });
    add(new Strip(T, [[e * (E + 0.05), 1.56], [e * (E + 0.7), 1.56]]).geo, rail);
  }
  add(new Strip(T, [[-E + 2.5, -2.2, 0, -1], [E - 2.5, -2.2, 0, -1]]).geo, kerb);

  // Things on it.
  const boost = new THREE.MeshBasicMaterial({ map: arrowTex('#ffd23a'), color: bright(0xffffff, 1.5), transparent: true, toneMapped: false, side: THREE.DoubleSide }), charge = new THREE.MeshBasicMaterial({ map: chargeTex(), color: bright(0xffffff, 1.3), transparent: true, toneMapped: false, side: THREE.DoubleSide });
  for (const p of T.pads) add(patch(T, p.s, p.x, p.w, p.l), boost);
  for (const p of T.strips) add(patch(T, p.s, p.x, p.w, p.l, 0.08, p.l / 5), charge);
  moving.push((dt, t) => { charge.map.offset.y = -t * 0.6; boost.color.setScalar(1.35 + Math.sin(t * 6) * 0.3); });
  const hoop = new THREE.TorusGeometry(E + 2.6, 0.55, 10, 48);
  T.rings.forEach((p, k) => { const m = add(hoop, glowMat([0xffb020, 0xff5ad0, 0x38d8ff, 0x7dff5a, 0xffb020][k % 5], 2)); place(T, p.s, 0, 3, m); });
  const chevron = canvasTex(256, 64, (g) => { g.fillStyle = '#101426'; g.fillRect(0, 0, 256, 64); g.fillStyle = hex(w.edge); for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(k * 64 + 8, 6); g.lineTo(k * 64 + 34, 6); g.lineTo(k * 64 + 58, 32); g.lineTo(k * 64 + 34, 58); g.lineTo(k * 64 + 8, 58); g.lineTo(k * 64 + 32, 32); g.fill(); } }, false);
  const sign = new THREE.PlaneGeometry(9, 2.6), signR = glowMat(0xffffff, 1.1, { map: chevron, side: THREE.DoubleSide }), signL = signR.clone(); signL.map = chevron.clone(); signL.map.wrapS = THREE.RepeatWrapping; signL.map.repeat.x = -1; signL.map.offset.x = 1;
  // Arrows outside the sharp bends.
  for (let i = 0, last = -99; i < T.N; i += 4) if (Math.abs(T.ahead[i]) > 0.0062 && i - last > 26 && !T.hole[i]) { last = i; const e = Math.sign(T.ahead[i]), m = add(sign, e > 0 ? signL : signR), j = mod(i + 16, T.N); place(T, T.s[j], -e * (E + 2.2), 4.6, m); m.rotateY(Math.PI + e * 0.35); }
  for (const it of T.items) if (it.k === 'jump') for (const e of [-1, 1]) { const m = add(new THREE.BoxGeometry(0.8, 7, 0.8), glowMat(0xffc020, 1.8)); place(T, T.s[it.lip] - 2, e * (E + 1.6), JUMP.lift + 2, m); }

  // The start: a chequered line and an arch.
  add(patch(T, 0, 0, E * 2, 5, 0.06), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (g) => { for (let x = 0; x < 12; x++) for (let y = 0; y < 3; y++) { g.fillStyle = (x + y) % 2 ? '#fff' : '#12141c'; g.fillRect(x * 21.4, y * 21.4, 22, 22); } }, false), side: THREE.DoubleSide }));
  const gate = new THREE.Group(), post = new THREE.BoxGeometry(1.6, 13, 1.6), steel = new THREE.MeshStandardMaterial({ color: 0x2a3454, metalness: 0.6, roughness: 0.4 });
  for (const e of [-1, 1]) { const p = new THREE.Mesh(post, steel); p.position.set(e * (E + 2.4), 6, 0); const g = new THREE.Mesh(new THREE.BoxGeometry(0.5, 12, 1.8), glowMat(w.edge, 1.8)); g.position.set(e * (E + 1.5), 6, 0); gate.add(p, g); }
  const board = canvasTex(1024, 128, (g) => { g.fillStyle = '#0c1430'; g.fillRect(0, 0, 1024, 128); g.fillStyle = hex(w.edge); g.fillRect(0, 0, 1024, 8); g.fillRect(0, 120, 1024, 8); g.fillStyle = '#fff'; g.font = '84px "Russo One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HYPERFORGE', 512, 68); }, false);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(E * 2 + 7, 3.4, 1.4), steel), face = new THREE.Mesh(new THREE.PlaneGeometry(E * 2 + 6.4, 3.2), glowMat(0xffffff, 1.1, { map: board }));
  beam.position.y = 13; face.position.set(0, 13, -0.75); face.rotation.y = Math.PI; gate.add(beam, face); group.add(gate); place(T, 0, 0, 0, gate);

  // Sparks to pick up.
  const gem = new THREE.OctahedronGeometry(0.85), gems = new THREE.InstancedMesh(gem, new THREE.MeshStandardMaterial({ color: 0xffd23a, emissive: 0xffa010, emissiveIntensity: 1.5, roughness: 0.2, metalness: 0.3, flatShading: true }), Math.max(1, T.sparks.length)), at = T.sparks.map((p) => T.at(p.s, p.x, 1.5, {})), mtx = new THREE.Matrix4(), quat = new THREE.Quaternion(), ax = new THREE.Vector3(), pv = new THREE.Vector3(), sv = new THREE.Vector3();
  gems.frustumCulled = false; group.add(gems);
  const drawGems = (sparks, t) => { for (let k = 0; k < at.length; k++) { const o = at[k], q = sparks[k]; quat.setFromAxisAngle(ax.set(o.ux, o.uy, o.uz), t * 2.4 + k); gems.setMatrixAt(k, mtx.compose(pv.set(o.x, o.y, o.z), quat, sv.setScalar(q && q.t > 0 ? 0.0001 : 1))); } gems.instanceMatrix.needsUpdate = true; };

  scenery(T, name, w, group, add, moving, rnd);
  return {
    group, look: w, gate,
    update(dt, t, sparks) { for (const f of moving) f(dt, t); drawGems(sparks, t); },
    dispose() { group.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.emissiveMap?.dispose(); m.dispose(); } o.dispose?.(); }); },
  };
}

// ---------------------------------------------------------------- the world round it

function scenery(T, name, w, group, add, moving, rnd) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, low = 1e9;
  for (let i = 0; i < T.N; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); low = Math.min(low, T.py[i]); }
  const floor = low + w.below, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rr = (a, b) => a + rnd() * (b - a);
  // How far a place is from the nearest road, on the plan.
  const near = (x, z) => { let d = 1e9; for (let i = 0; i < T.N; i += 5) d = Math.min(d, (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2); return Math.sqrt(d); };
  const spots = (n, clear, spread = 330) => { const out = []; for (let k = 0; k < n * 6 && out.length < n; k++) { const x = rr(x0 - spread, x1 + spread), z = rr(z0 - spread, z1 + spread), d = near(x, z); if (d > clear) out.push({ x, z, d }); } return out; };
  const many = (geo, mat, list, shadow = false) => { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)), o = new THREE.Object3D(); list.forEach((p, k) => { o.position.set(p.x, p.y, p.z); o.rotation.set(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0); o.scale.set(p.sx ?? p.s ?? 1, p.sy ?? p.s ?? 1, p.sz ?? p.s ?? 1); o.updateMatrix(); m.setMatrixAt(k, o.matrix); if (p.c !== undefined) m.setColorAt(k, new THREE.Color(p.c)); }); if (!list.length) m.count = 0; m.castShadow = shadow; m.frustumCulled = false; group.add(m); return m; };
  const flat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true, ...o });
  const ground = (mat, y = floor) => { const g = new THREE.CircleGeometry(2600, 48).rotateX(-Math.PI / 2); g.attributes.uv.array.forEach((v, i, a) => { a[i] = v * 60; }); const m = add(g, mat); m.position.set(cx, y, cz); return m; };
  // Legs under the road, where nothing is in the way.
  const legs = (mat, r = 1.5) => { const list = []; for (let i = 0; i < T.N; i += 28) { if (T.uy[i] < 0.75 || T.hole[i] || T.raise[i] > 0.1 || T.py[i] - floor < 4) continue; let ok = true; for (let j = 0; j < T.N && ok; j += 2) { const a = Math.abs(j - i); if (Math.min(a, T.N - a) > 14 && T.py[j] < T.py[i] + 2 && (T.px[j] - T.px[i]) ** 2 + (T.pz[j] - T.pz[i]) ** 2 < 420) ok = false; } if (ok) list.push({ x: T.px[i], y: (T.py[i] - 2 + floor) / 2, z: T.pz[i], sx: r, sz: r, sy: T.py[i] - 2 - floor }); } many(new THREE.CylinderGeometry(1, 1.5, 1, 8), mat, list); };
  const cone = (n) => new THREE.ConeGeometry(1, 1, n).translate(0, 0.5, 0), ball = new THREE.IcosahedronGeometry(1, 1), rock = new THREE.IcosahedronGeometry(1, 0);

  if (name === 'cloud') {
    const puff = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xbfe0ff, emissiveIntensity: 0.28 }), soft = new THREE.IcosahedronGeometry(1, 2), list = [];
    ground(new THREE.MeshBasicMaterial({ color: 0xe6f6ff }), floor - 30);
    for (let k = 0; k < 230; k++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 1500, s = rr(35, 95); list.push({ x: cx + Math.cos(a) * r, y: floor - 22 + rr(-8, 6), z: cz + Math.sin(a) * r, sx: s, sy: s * 0.36, sz: s * rr(0.7, 1) }); }
    for (const p of spots(26, 90, 500)) { const y = rr(-20, 110), s = rr(9, 20); for (let k = 0; k < 4; k++) list.push({ x: p.x + (k - 1.5) * s * 0.9, y: y + rr(-2, 3), z: p.z + rr(-5, 5), sx: s * rr(0.7, 1.1), sy: s * 0.55, sz: s * 0.8 }); }
    many(soft, puff, list);
    const isl = spots(30, 62), top = [], dirt = [], tree = [], trunk = [], falls = [];
    for (const p of isl) {
      const s = Math.min(34, rr(12, 30), p.d - 34), y = rr(-26, 22);
      top.push({ x: p.x, y, z: p.z, sx: s, sy: s * 0.16, sz: s, ry: rnd() * 6 }); dirt.push({ x: p.x, y: y - s * 0.02, z: p.z, sx: s * 0.95, sy: s * 1.1, sz: s * 0.95, rx: Math.PI, ry: rnd() * 6 });
      for (let k = 0; k < 6; k++) { const a = rnd() * TAU, r = rnd() * s * 0.7, h = rr(4, 8); trunk.push({ x: p.x + Math.cos(a) * r, y: y + s * 0.12, z: p.z + Math.sin(a) * r, sx: 0.5, sy: h, sz: 0.5 }); tree.push({ x: p.x + Math.cos(a) * r, y: y + s * 0.12 + h, z: p.z + Math.sin(a) * r, s: rr(2.4, 4.2), c: [0x49c25a, 0xff9ec4, 0x2fa86a, 0xffc85a][k % 4] }); }
      if (rnd() < 0.4) falls.push({ x: p.x + s * 0.9, y: y - 30, z: p.z, sx: 4, sy: 60, sz: 1.4 });
    }
    many(new THREE.CylinderGeometry(1, 0.94, 1, 11), flat(0x6fd45e), top, true); many(cone(9), flat(0xa9805c), dirt); many(new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0), flat(0x8a5a3a), trunk); many(ball, flat(0xffffff), tree); many(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.75 }), falls);
    const balloons = spots(7, 60).map((p, k) => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(9, 16, 12), flat([0xff5a4a, 0xffc93a, 0x4aa8ff, 0xb06aff][k % 4], { flatShading: false })), h = new THREE.Mesh(new THREE.BoxGeometry(3, 2.4, 3), flat(0x9a6a3a)); b.scale.y = 1.15; h.position.y = -13; g.add(b, h); g.position.set(p.x, rr(15, 60), p.z); group.add(g); return g; });
    moving.push((dt, t) => balloons.forEach((b, k) => { b.position.y += Math.sin(t * 0.5 + k) * dt * 1.5; }));
  } else if (name === 'green') {
    ground(flat(0x6cc04a)); legs(flat(0xc8d0dc), 1.3);
    many(ball, flat(0x5fb644), spots(46, 70, 600).map((p) => { const s = Math.min(p.d - 32, rr(26, 90)); return { x: p.x, y: floor - s * 0.12, z: p.z, sx: s, sy: s * rr(0.24, 0.42), sz: s, ry: rnd() * 6, c: [0xffffff, 0xd8f0a8, 0xb8e0a0][Math.floor(rnd() * 3)] }; }));
    const tr = spots(260, 24, 300);
    many(new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0), flat(0x7a5236), tr.map((p) => ({ ...p, y: floor, sx: 0.7, sy: 6, sz: 0.7 })));
    many(ball, flat(0xffffff), tr.map((p, k) => ({ ...p, y: floor + 8, sx: 4 + (k % 3), sy: 5 + (k % 4), sz: 4 + (k % 3), c: [0x3f9a3c, 0x2f8a44, 0x7fb83a, 0xe8a03a][k % 4] })));
    many(cone(4), flat(0xe8574a), spots(26, 34).map((p) => ({ x: p.x, y: floor + 6, z: p.z, sx: 8, sy: 6, sz: 8, ry: Math.PI / 4 }))); // Barn roofs.
  } else if (name === 'frost') {
    ground(flat(0xeaf6ff, { flatShading: false })); legs(flat(0x8fb0dc), 1.4);
    const hills = spots(54, 85, 650).map((p) => { const s = Math.min(p.d - 26, rr(40, 130)); return { x: p.x, y: floor - 2, z: p.z, sx: s, sy: s * rr(0.8, 1.5), sz: s, ry: rnd() * 6 }; });
    many(cone(7), flat(0x6f94cc), hills); many(cone(7), flat(0xffffff), hills.map((h) => ({ ...h, y: h.y + h.sy * 0.56, sx: h.sx * 0.46, sz: h.sz * 0.46, sy: h.sy * 0.46 })));
    const ice = []; for (const p of spots(44, 26, 160)) for (let k = 0; k < 4; k++) ice.push({ x: p.x + rr(-5, 5), y: floor, z: p.z + rr(-5, 5), sx: rr(1.5, 4), sy: rr(14, 46), sz: rr(1.5, 4), rx: rr(-0.25, 0.25), rz: rr(-0.25, 0.25) });
    many(cone(5), flat(0x8fe4ff, { emissive: 0x2aa8ff, emissiveIntensity: 0.55, roughness: 0.15, metalness: 0.2 }), ice);
    const tr = spots(170, 24, 240); many(cone(7), flat(0x2f7a6a), tr.map((p) => ({ ...p, y: floor, sx: 5, sy: 17, sz: 5 }))); many(cone(7), flat(0xf4fbff), tr.map((p) => ({ ...p, y: floor + 8, sx: 3.2, sy: 9.6, sz: 3.2 })));
    const veil = [0x4affc0, 0x5ac8ff, 0xb07aff].map((c, k) => { const g = new THREE.PlaneGeometry(1500, 160, 40, 1), m = add(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); for (let i = 0; i < g.attributes.position.count; i++) g.attributes.position.setZ(i, Math.sin(g.attributes.position.getX(i) * 0.012 + k) * 70); m.position.set(cx, 330 + k * 40, cz - 1000 - k * 90); return m; });
    moving.push((dt, t) => veil.forEach((v, k) => { v.material.opacity = 0.17 + Math.sin(t * 0.7 + k * 2) * 0.07; }));
  } else if (name === 'neon') {
    const win = canvasTex(64, 128, (g) => { g.fillStyle = '#0a0818'; g.fillRect(0, 0, 64, 128); for (let y = 3; y < 128; y += 8) for (let x = 4; x < 64; x += 10) if (Math.random() < 0.52) { g.fillStyle = ['#ffd27a', '#7ae8ff', '#ff7ad8', '#c8a8ff'][Math.floor(Math.random() * 4)]; g.globalAlpha = 0.4 + Math.random() * 0.6; g.fillRect(x, y, 6, 4); } });
    ground(new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.5, emissiveMap: canvasTex(128, 128, (g) => { g.fillStyle = '#0a0418'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#a02aff'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128); }), map: null, roughness: 0.4 }).clone()).material.color.setHex(0x0c0520);
    legs(flat(0x3a2f6a), 1.6);
    const towers = spots(210, 46, 520).map((p, k) => { const s = Math.min(34, p.d - 24, rr(12, 30)), h = p.d > 120 ? rr(90, 330) : rr(40, 150); return { x: p.x, y: floor + h / 2, z: p.z, sx: s, sy: h, sz: s * rr(0.7, 1.1), ry: (k % 4) * 0.4 }; });
    const tex = win; tex.repeat.set(1, 1);
    many(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x241c48, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.85, roughness: 0.6 }), towers);
    many(new THREE.BoxGeometry(1.06, 1, 1.06), glowMat(0xffffff, 1), towers.filter((_, k) => k % 2 === 0).map((b, k) => ({ ...b, y: b.y + b.sy / 2, sy: 2.4, c: [0xff2ec8, 0x23e8ff, 0xffc02e, 0x8a5aff][k % 4] })));
    const cars = new THREE.InstancedMesh(new THREE.BoxGeometry(2, 1.2, 7), glowMat(0xffffff, 1.4), 60), o = new THREE.Object3D(), lanes = Array.from({ length: 60 }, (_, k) => ({ z: rr(z0 - 300, z1 + 300), y: floor + rr(25, 50), v: (k % 2 ? 1 : -1) * rr(40, 80), x: rr(-1200, 1200), k }));
    lanes.forEach((_, k) => cars.setColorAt(k, new THREE.Color([0xff5ad8, 0x5ae8ff, 0xffe08a][k % 3]))); cars.frustumCulled = false; group.add(cars);
    moving.push((dt) => { for (const l of lanes) { l.x = mod(l.x + l.v * dt + 1200, 2400) - 1200; o.position.set(cx + l.x, l.y, l.z); o.rotation.y = Math.PI / 2; o.updateMatrix(); cars.setMatrixAt(l.k, o.matrix); } cars.instanceMatrix.needsUpdate = true; });
  } else if (name === 'ember') {
    const lava = canvasTex(256, 256, (g) => { g.fillStyle = '#1c0806'; g.fillRect(0, 0, 256, 256); g.lineCap = 'round'; for (const [c, wd] of [['#a01c04', 14], ['#ff5a0a', 7], ['#ffd060', 2.5]]) { const r = seeded(77); g.strokeStyle = c; g.lineWidth = wd; for (let k = 0; k < 16; k++) { let x = r() * 256, y = r() * 256; for (const dx of [0, 256, -256]) for (const dy of [0, 256, -256]) { const q = seeded(k * 91 + 5); let a = x + dx, b = y + dy; g.beginPath(); g.moveTo(a, b); for (let j = 0; j < 5; j++) { a += (q() - 0.5) * 90; b += (q() - 0.5) * 90; g.lineTo(a, b); } g.stroke(); } } } });
    ground(new THREE.MeshBasicMaterial({ map: lava, color: bright(0xffffff, 1.25), toneMapped: false })); legs(flat(0x4a3030), 1.7);
    moving.push((dt, t) => { lava.offset.set(t * 0.004, t * 0.006); });
    many(rock, flat(0x3a2426), spots(130, 34, 350).map((p) => { const s = Math.min(p.d - 18, rr(6, 26)); return { x: p.x, y: floor + s * 0.2, z: p.z, sx: s, sy: s * rr(0.6, 1.7), sz: s, ry: rnd() * 6 }; }));
    many(cone(6), flat(0x4a2c2a), spots(60, 36, 260).map((p) => ({ x: p.x, y: floor - 2, z: p.z, sx: rr(4, 10), sy: rr(24, 80), sz: rr(4, 10), rz: rr(-0.12, 0.12) })));
    const vol = spots(7, 170, 620), big = vol.map((p) => ({ x: p.x, y: floor, z: p.z, s: 1, r: Math.min(150, p.d - 40), h: rr(130, 230) }));
    many(new THREE.CylinderGeometry(0.24, 1, 1, 12).translate(0, 0.5, 0), flat(0x3c2022), big.map((b) => ({ ...b, sx: b.r, sz: b.r, sy: b.h })));
    many(new THREE.CylinderGeometry(0.22, 0.25, 0.02, 12), glowMat(0xff7a1a, 2.4), big.map((b) => ({ ...b, y: b.y + b.h, sx: b.r, sz: b.r, sy: 60 })));
    T.vents = big.map((b) => new THREE.Vector3(b.x, b.y + b.h, b.z));
  } else {
    const planet = (r, c0, c1, x, y, z) => { const m = add(new THREE.SphereGeometry(r, 40, 24), new THREE.MeshStandardMaterial({ map: canvasTex(64, 256, (g) => { for (let v = 0; v < 256; v += 2) { g.fillStyle = `#${new THREE.Color(c0).lerp(new THREE.Color(c1), 0.5 + 0.5 * Math.sin(v * 0.09 + Math.sin(v * 0.27) * 1.6)).getHexString()}`; g.fillRect(0, v, 64, 2); } }), roughness: 1, fog: false })); m.position.set(x, y, z); m.rotation.z = 0.3; return m; };
    const p1 = planet(330, 0xffb46a, 0xc85a8a, cx + 900, 260, cz - 1150), p2 = planet(120, 0x6ae8ff, 0x2a5ad8, cx - 1200, 420, cz + 500);
    const ringM = new THREE.MeshBasicMaterial({ color: 0xffd8a8, transparent: true, opacity: 0.55, side: THREE.DoubleSide, fog: false }), band = add(new THREE.RingGeometry(430, 620, 80), ringM); band.position.copy(p1.position); band.rotation.set(1.25, 0.35, 0);
    moving.push((dt) => { p1.rotation.y += dt * 0.01; p2.rotation.y += dt * 0.02; });
    many(rock, flat(0x6a6484), spots(150, 45, 420).map((p) => ({ x: p.x, y: rr(-120, 160), z: p.z, s: rr(2, 13), rx: rnd() * 6, ry: rnd() * 6 })));
    many(rock, flat(0x8a7aff, { emissive: 0x6a4aff, emissiveIntensity: 1.3 }), spots(50, 38, 200).map((p) => ({ x: p.x, y: rr(-60, 70), z: p.z, sx: rr(1.5, 3), sy: rr(5, 12), sz: rr(1.5, 3), rx: rnd(), rz: rnd() })));
    const forge = new THREE.Group(), steel = flat(0x4a5486, { metalness: 0.5, roughness: 0.4 });
    forge.add(new THREE.Mesh(new THREE.TorusGeometry(130, 9, 10, 60), steel), new THREE.Mesh(new THREE.TorusGeometry(116, 2.4, 8, 60), glowMat(0xffa41e, 2.4)), new THREE.Mesh(new THREE.IcosahedronGeometry(46, 2), glowMat(0xffc860, 2)));
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU, b = new THREE.Mesh(new THREE.BoxGeometry(80, 5, 5), steel); b.position.set(Math.cos(a) * 86, Math.sin(a) * 86, 0); b.rotation.z = a; forge.add(b); }
    forge.position.set(cx, 210, cz); forge.rotation.x = 0.9; group.add(forge);
    moving.push((dt) => { forge.rotation.z += dt * 0.12; });
  }
}
