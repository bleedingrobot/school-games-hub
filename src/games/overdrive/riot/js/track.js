// Dresses a track's layout (layout.js) for the screen: road, walls, terrain, planet scenery, the start area.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LAVA_SURF, makeNoise, rng } from './layout.js';

function tex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function speckle(g, w, h, amt) { const id = g.getImageData(0, 0, w, h), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * amt; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0); }
export function textTex(lines, o = {}) {
  const w = o.w || 1024, h = o.h || 256;
  const t = tex(w, h, (g) => {
    g.fillStyle = o.bg || '#0b0b10'; g.fillRect(0, 0, w, h);
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, k) => { g.font = l.font || `900 ${l.size || 120}px Impact, "Arial Black", sans-serif`; g.fillStyle = l.color || '#fff';
      if (l.glow) { g.shadowColor = l.glow; g.shadowBlur = 30; } g.fillText(l.text, w / 2, l.y ?? h / 2); g.shadowBlur = 0; });
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}

/** Adds the meshes to a layout. */
export function dressTrack(T, renderer) {
  const { pl, groundH } = T, R = rng(T.def.planet * 977 + 14 + (T.def.seed || 0));
  T.group = new THREE.Group(); T.anims = []; T.lights = []; T.pyro = [];
  buildGeometry(T, pl, R, groundH, renderer);
  buildScenery(T, pl, R, groundH);
  T.update = (dt, time) => { for (const a of T.anims) a(dt, time); };
  T.setLights = (n) => { T.lights.forEach((m, k) => { const on = n === 6 ? true : k < n; m.material.emissive.setHex(n === 6 ? 0x22ff44 : on ? 0xff2010 : 0x220404); m.material.emissiveIntensity = on ? 4 : 1; }); };
  T.dispose = () => { T.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach((mm) => { for (const k in mm) if (mm[k] && mm[k].isTexture) mm[k].dispose(); mm.dispose(); }); }); };
  return T;
}

// ------------------------------------------------------------------ road, walls, terrain
function rails(T, off, dy) {
  const { N, px, py, pz, nx, nz } = T, a = new Float32Array((N + 1) * 3);
  for (let r = 0; r <= N; r++) { const i = r % N; a[r * 3] = px[i] + nx[i] * off; a[r * 3 + 1] = py[i] + dy; a[r * 3 + 2] = pz[i] + nz[i] * off; }
  return a;
}
function strip(T, A, B, vLen, skipGap, flip) {
  const { N, seg, gap } = T, pos = new Float32Array((N + 1) * 6), uv = new Float32Array((N + 1) * 4), idx = [];
  for (let r = 0; r <= N; r++) { pos.set(A.subarray(r * 3, r * 3 + 3), r * 6); pos.set(B.subarray(r * 3, r * 3 + 3), r * 6 + 3); const v = r * seg / vLen; uv.set([0, v, 1, v], r * 4); }
  for (let r = 0; r < N; r++) {
    if (skipGap && (gap[r % N] || gap[(r + 1) % N])) continue;
    const a = r * 2, b = a + 1, c = a + 2, d = a + 3;
    if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function roadTextures(pl) {
  const map = tex(256, 1024, (g, w, h) => {
    g.fillStyle = pl.road.base; g.fillRect(0, 0, w, h); speckle(g, w, h, 26);
    g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(w * 0.24, 0, w * 0.13, h); g.fillRect(w * 0.63, 0, w * 0.13, h);
    for (let k = 0; k < 18; k++) { g.fillStyle = `rgba(0,0,0,${0.04 + Math.random() * 0.08})`; g.fillRect(Math.random() * w, Math.random() * h, 8 + Math.random() * 60, 6 + Math.random() * 40); }
    g.fillStyle = 'rgba(235,235,235,0.8)'; g.fillRect(w * 0.095, 0, w * 0.018, h); g.fillRect(w * 0.887, 0, w * 0.018, h);
    g.fillStyle = pl.road.line; for (let y = 0; y < h; y += 256) g.fillRect(w * 0.49, y + 50, w * 0.022, 140);
  });
  const emis = pl.road.glow ? tex(256, 1024, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = pl.road.line; for (let y = 0; y < h; y += 256) g.fillRect(w * 0.49, y + 50, w * 0.022, 140);
    g.fillStyle = '#555'; g.fillRect(w * 0.095, 0, w * 0.018, h); g.fillRect(w * 0.887, 0, w * 0.018, h);
  }) : null;
  return { map, emis };
}
function wallTexture(pl, col) {
  const map = tex(64, 256, (g, w, h) => {
    if (pl.wall === 'stripe') { for (let y = 0; y < h; y += 64) { g.fillStyle = (y / 64) % 2 ? pl.wallB : pl.wallA; g.fillRect(0, y, w, 64); } speckle(g, w, h, 24); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(60,30,10,0.55)'); gr.addColorStop(0.4, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    else if (pl.wall === 'neon') { g.fillStyle = '#17151f'; g.fillRect(0, 0, w, h); speckle(g, w, h, 14); g.fillStyle = col; g.fillRect(w * 0.68, 0, w * 0.14, h); for (let y = 0; y < h; y += 128) { g.fillStyle = '#0c0b10'; g.fillRect(0, y, w, 4); } }
    else if (pl.wall === 'ice') { g.fillStyle = '#d8ecff'; g.fillRect(0, 0, w, h); speckle(g, w, h, 30); g.strokeStyle = 'rgba(80,140,200,0.5)'; g.lineWidth = 2; for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 8); g.stroke(); } g.fillStyle = pl.wallB; g.fillRect(w * 0.84, 0, w * 0.1, h); }
    else { g.fillStyle = '#26262a'; g.fillRect(0, 0, w, h); speckle(g, w, h, 18); for (let y = -64; y < h; y += 32) { g.fillStyle = (y / 32) % 2 ? '#111' : pl.wallB; g.beginPath(); g.moveTo(w * 0.62, y); g.lineTo(w, y + 22); g.lineTo(w, y + 38); g.lineTo(w * 0.62, y + 16); g.fill(); } }
  });
  const emis = pl.wall === 'neon' || pl.wall === 'ice' || pl.wall === 'hazard' ? tex(64, 256, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    if (pl.wall === 'neon') { g.fillStyle = col; g.fillRect(w * 0.68, 0, w * 0.14, h); }
    if (pl.wall === 'ice') { g.fillStyle = pl.wallB; g.fillRect(w * 0.84, 0, w * 0.1, h); }
    if (pl.wall === 'hazard') { for (let y = 16; y < h; y += 64) { g.fillStyle = '#ff7a10'; g.fillRect(w * 0.9, y, w * 0.08, 10); } }
  }) : null;
  return { map, emis };
}
function buildGeometry(T, pl, R, groundH, renderer) {
  const { N, hw } = T, aniso = renderer ? renderer.capabilities.getMaxAnisotropy() : 4;
  const rt = roadTextures(pl); rt.map.anisotropy = aniso;
  const roadMat = new THREE.MeshStandardMaterial({ map: rt.map, roughness: pl.road.rough, metalness: pl.road.rough < 0.5 ? 0.15 : 0, envMapIntensity: pl.env,
    emissive: rt.emis ? 0xffffff : 0x000000, emissiveMap: rt.emis, emissiveIntensity: pl.road.glow || 0 });
  const road = new THREE.Mesh(strip(T, rails(T, hw, 0.02), rails(T, -hw, 0.02), 16, true), roadMat); road.receiveShadow = true; T.group.add(road);
  // rumble strips
  const rumble = tex(32, 128, (g, w, h) => { g.fillStyle = pl.wall === 'neon' ? '#ff2bd6' : pl.wall === 'ice' ? '#3aa7ff' : pl.wall === 'hazard' ? '#ff8a1a' : '#d42a1e'; g.fillRect(0, 0, w, h / 2); g.fillStyle = pl.wall === 'neon' ? '#1a1822' : '#f0ece4'; g.fillRect(0, h / 2, w, h / 2); speckle(g, w, h, 20); });
  const rMat = new THREE.MeshStandardMaterial({ map: rumble, roughness: 0.7, envMapIntensity: pl.env, emissive: pl.wall === 'neon' ? 0xffffff : 0, emissiveMap: pl.wall === 'neon' ? rumble : null, emissiveIntensity: pl.wall === 'neon' ? 0.3 : 0 });
  const rg = mergeGeometries([strip(T, rails(T, hw - 0.02, 0.04), rails(T, hw - 0.95, 0.04), 4, true), strip(T, rails(T, -hw + 0.95, 0.04), rails(T, -hw + 0.02, 0.04), 4, true)]);
  const rm = new THREE.Mesh(rg, rMat); rm.receiveShadow = true; T.group.add(rm);
  // walls: inner face, cap, outer face down to the embankment, one mesh per side
  for (const side of [1, -1]) {
    const wt = wallTexture(pl, side > 0 ? pl.wallA : pl.wallB);
    const mat = new THREE.MeshStandardMaterial({ map: wt.map, roughness: pl.wall === 'ice' ? 0.25 : 0.7, metalness: pl.wall === 'hazard' ? 0.5 : 0, envMapIntensity: pl.env, side: THREE.DoubleSide,
      emissive: wt.emis ? 0xffffff : 0, emissiveMap: wt.emis, emissiveIntensity: wt.emis ? (pl.wall === 'neon' ? 1.5 : 1.1) : 0 });
    const a = side * (hw + 0.1), b = side * (hw + 0.7);
    const g = mergeGeometries([strip(T, rails(T, a, -0.1), rails(T, a, 1.05), 8, true), strip(T, rails(T, a, 1.05), rails(T, b, 1.05), 8, true), strip(T, rails(T, b, 1.05), rails(T, b, -1.5), 8, true)]);
    const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; T.group.add(m);
  }
  // underside of the road slab (visible under bridges)
  const under = new THREE.Mesh(strip(T, rails(T, -hw - 0.7, -1.5), rails(T, hw + 0.7, -1.5), 8, true), new THREE.MeshStandardMaterial({ color: 0x2a2a30, roughness: 0.9 }));
  T.group.add(under);
  // bridge pillars
  const pil = [];
  for (let i = 0; i < N; i += 9) { if (!T.bridge[i]) continue; for (const sd of [1, -1]) { const x = T.px[i] + T.nx[i] * sd * (hw + 0.3), z = T.pz[i] + T.nz[i] * sd * (hw + 0.3), gy = groundH(x, z) - 0.5, h = T.py[i] - 1.5 - gy; if (h < 1) continue; const b = new THREE.BoxGeometry(1.0, h, 1.0); b.translate(x, gy + h / 2, z); pil.push(b); } }
  if (pil.length) { const m = new THREE.Mesh(mergeGeometries(pil), new THREE.MeshStandardMaterial({ color: pl.wall === 'neon' ? 0x2c2a38 : 0x6a6660, roughness: 0.85, envMapIntensity: pl.env })); m.castShadow = true; m.receiveShadow = true; T.group.add(m); }

  // terrain
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < N; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, S = Math.max(x1 - x0, z1 - z0) + 320, RES = 176;
  T.center = new THREE.Vector3(cx, 0, cz); T.extent = Math.max(x1 - x0, z1 - z0) / 2;
  const tg = new THREE.PlaneGeometry(S, S, RES, RES); tg.rotateX(-Math.PI / 2); tg.translate(cx, 0, cz);
  const P = tg.attributes.position, col = new Float32Array(P.count * 3), c = new THREE.Color(), c0 = new THREE.Color(pl.ground[0]), c1 = new THREE.Color(pl.ground[1]), c2 = new THREE.Color(pl.ground[2]), cs = new THREE.Color(pl.shoulder);
  const nz2 = makeNoise(77);
  for (let k = 0; k < P.count; k++) {
    const x = P.getX(k), z = P.getZ(k), h = groundH(x, z); P.setY(k, h);
    const e = Math.max(0, Math.min(1, (h + pl.amp * 0.8) / (pl.amp * 2.2))), n = nz2(x * 0.08, z * 0.08, 3);
    if (e < 0.5) c.copy(c0).lerp(c1, e * 2); else c.copy(c1).lerp(c2, (e - 0.5) * 2);
    c.multiplyScalar(0.82 + n * 0.36);
    const d = T.distToTrack(x, z, 12); if (d < hw + 6) c.lerp(cs, 1 - Math.max(0, (d - hw - 1) / 5) * 1);
    col.set([c.r, c.g, c.b], k * 3);
  }
  tg.setAttribute('color', new THREE.BufferAttribute(col, 3)); tg.computeVertexNormals();
  const detail = tex(256, 256, (g, w, h) => { g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h); speckle(g, w, h, 70); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.12})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 6, 0, 7); g.fill(); } });
  detail.repeat.set(S / 9, S / 9);
  const terrain = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, map: detail, roughness: pl.groundRough, metalness: pl.name === 'CRYO-9' ? 0.05 : 0, envMapIntensity: pl.env }));
  terrain.receiveShadow = true; T.group.add(terrain);

  if (pl.lava) {
    const lt = tex(256, 256, (g, w, h) => {
      const id = g.createImageData(w, h), d = id.data, nz = makeNoise(9);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const u = x / w, v = y / h; // tileable by blending 4 shifted samples
        const f = (a, b) => nz(a * 6, b * 6, 4);
        const n = f(u, v) * (1 - u) * (1 - v) + f(u + 1, v) * u * (1 - v) + f(u, v + 1) * (1 - u) * v + f(u + 1, v + 1) * u * v;
        const crack = Math.max(0, 1 - Math.abs(n - 0.5) * 9), hot = Math.pow(Math.max(0, n - 0.35) * 1.6, 1.4);
        const r = Math.min(255, 255 * (hot * 1.2 + crack)), gg = Math.min(255, 120 * hot + 200 * crack * crack), bb = 40 * crack * crack;
        const o = (y * w + x) * 4; d[o] = r; d[o + 1] = gg; d[o + 2] = bb; d[o + 3] = 255;
      }
      g.putImageData(id, 0, 0);
    });
    lt.repeat.set(60, 60);
    const lm = new THREE.MeshStandardMaterial({ color: 0x1a0300, emissive: 0xffffff, emissiveMap: lt, emissiveIntensity: 2.2, roughness: 0.55 });
    const lava = new THREE.Mesh(new THREE.PlaneGeometry(S * 1.6, S * 1.6), lm); lava.rotation.x = -Math.PI / 2; lava.position.set(cx, LAVA_SURF, cz); T.group.add(lava);
    T.anims.push((dt, t) => { lt.offset.set(t * 0.004, t * 0.0025); lm.emissiveIntensity = 2.0 + Math.sin(t * 1.3) * 0.25; });
  }
}

// ------------------------------------------------------------------ scenery
const dummy = new THREE.Object3D(), tmpC = new THREE.Color();
function instanced(geo, mat, list, shadow = true) {
  if (!list.length) return null;
  const m = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((o, k) => { dummy.position.set(o.x, o.y, o.z); dummy.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); dummy.scale.set(o.sx, o.sy ?? o.sx, o.sz ?? o.sx); dummy.updateMatrix(); m.setMatrixAt(k, dummy.matrix); if (o.c != null) m.setColorAt(k, tmpC.set(o.c)); });
  m.castShadow = shadow; m.receiveShadow = true; return m;
}
function scatter(T, R, n, dMin, dMax, f, tries = 30) {
  const out = []; const ext = T.extent + 150;
  for (let k = 0; k < n * tries && out.length < n; k++) {
    const x = T.center.x + (R() * 2 - 1) * ext, z = T.center.z + (R() * 2 - 1) * ext, d = T.distToTrack(x, z, dMax + 1);
    if (d < dMin || d > dMax) continue; const o = f(x, z, d); if (o) out.push(o);
  }
  return out;
}
function jitterGeo(geo, amt, seed) { const r = rng(seed), p = geo.attributes.position, m = new Map(); for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if (!m.has(k)) m.set(k, 1 + (r() - 0.5) * amt); const s = m.get(k); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s); } geo.computeVertexNormals(); return geo; }

function buildScenery(T, pl, R, groundH) {
  const G = T.group, add = (m) => { if (m) G.add(m); return m; };
  const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.85, envMapIntensity: pl.env }, o));
  buildStart(T, pl, groundH);
  if (pl.name === 'DUSTVEIL') {
    const mesaG = new THREE.CylinderGeometry(1, 1.25, 1, 9, 6); const mp = mesaG.attributes.position, mc = new Float32Array(mp.count * 3);
    const bands = [0x9a4a2a, 0xc0703e, 0x8a3e22, 0xd9945c, 0xa8552e, 0xe8b07a, 0xb46238];
    for (let i = 0; i < mp.count; i++) { const y = mp.getY(i) + 0.5; tmpC.set(bands[Math.min(6, Math.floor(y * 7))]); mc.set([tmpC.r, tmpC.g, tmpC.b], i * 3); }
    mesaG.setAttribute('color', new THREE.BufferAttribute(mc, 3)); jitterGeo(mesaG, 0.12, 4);
    add(instanced(mesaG, std({ vertexColors: true, roughness: 0.95 }), scatter(T, R, 16, 42, 170, (x, z) => { const r = 9 + R() * 14, h = 12 + R() * 26; return { x, z, y: groundH(x, z) - 1 + h / 2, sx: r, sy: h, sz: r * (0.7 + R() * 0.5), ry: R() * 6 }; })));
    add(instanced(jitterGeo(new THREE.IcosahedronGeometry(1, 1), 0.45, 7), std({ color: 0xffffff, roughness: 0.92 }), scatter(T, R, 90, 8.5, 85, (x, z) => { const s = 0.6 + R() * R() * 3.4; return { x, z, y: groundH(x, z) + s * 0.25, sx: s * (1 + R()), sy: s, sz: s * (1 + R() * 0.6), ry: R() * 6, rz: R() * 0.4, c: [0x8a4a2e, 0xa45c36, 0x6e3820, 0xb87648][Math.floor(R() * 4)] }; })));
    add(instanced(jitterGeo(new THREE.CylinderGeometry(0.4, 1, 1, 6, 3), 0.3, 9), std({ color: 0xb06038 }), scatter(T, R, 14, 28, 95, (x, z) => { const h = 9 + R() * 16; return { x, z, y: groundH(x, z) + h / 2 - 0.5, sx: 1.4 + R() * 2, sy: h, ry: R() * 6 }; })));
    add(instanced(new THREE.CapsuleGeometry(0.35, 2.2, 4, 8), std({ color: 0x3f8a6a, roughness: 0.7 }), scatter(T, R, 36, 9, 60, (x, z) => { const s = 0.7 + R() * 0.9; return { x, z, y: groundH(x, z) + 1.3 * s, sx: s, ry: R() * 6, rz: (R() - 0.5) * 0.3, c: [0x3f8a6a, 0x4f9a5a, 0x2f7a7a][Math.floor(R() * 3)] }; })));
    tireStacks(T, R, G, groundH, std);
  } else if (pl.name === 'NEON SPRAWL') {
    const win = tex(128, 256, (g, w, h) => { g.fillStyle = '#0d0c14'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 12) for (let x = 6; x < w; x += 12) { const r = Math.random(); g.fillStyle = r < 0.45 ? '#0d0c14' : r < 0.7 ? '#ffcf7a' : r < 0.85 ? '#7ae8ff' : r < 0.95 ? '#ff7ae6' : '#ffffff'; g.fillRect(x, y, 6, 7); } });
    const wem = win.clone(); wem.needsUpdate = true;
    const bm = std({ color: 0xffffff, map: win, emissive: 0xffffff, emissiveMap: wem, emissiveIntensity: 1.3, roughness: 0.4, metalness: 0.3 });
    const bg = new THREE.BoxGeometry(1, 1, 1); bg.translate(0, 0.5, 0);
    const bl = scatter(T, R, 90, 26, 170, (x, z, d) => { const h = d < 40 ? 10 + R() * 14 : 18 + R() * 60, w = 8 + R() * 12; return { x, z, y: groundH(x, z) - 0.5, sx: w, sy: h, sz: w * (0.6 + R() * 0.8), ry: Math.round(R() * 4) * Math.PI / 2 + (R() - 0.5) * 0.2, c: [0x9aa0c0, 0xc0a0d0, 0xa0c8d8, 0xffffff][Math.floor(R() * 4)] }; });
    add(instanced(bg, bm, bl, false));
    // rooftop beacons
    add(instanced(new THREE.SphereGeometry(0.6, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2040).multiplyScalar(4), toneMapped: false }), bl.filter(() => R() < 0.5).map((b) => ({ x: b.x, z: b.z, y: b.y + b.sy + 0.6, sx: 1 })), false));
    streetLamps(T, R, G, groundH, std, 0x8ad8ff);
    const signs = ['RIOT', 'AMPS', 'NOODLE', 'VOLT', 'OPEN 24', 'KAI', 'ROCK', 'FUEL'];
    scatter(T, R, 12, 12, 26, (x, z) => ({ x, z })).forEach((p, k) => {
      const colr = ['#29e6ff', '#ff2bd6', '#ffe14a', '#7dff6a'][k % 4];
      const t = textTex([{ text: signs[k % signs.length], size: 150, color: colr, glow: colr }], { w: 512, h: 192, bg: '#07060c', border: colr });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.6), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 2.2, side: THREE.DoubleSide }));
      const gy = groundH(p.x, p.z); m.position.set(p.x, gy + 6.5, p.z); const q = T.nearestFull(p.x, p.z); m.lookAt(T.px[q], gy + 6.5, T.pz[q]); add(m);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 5.2), std({ color: 0x222228, metalness: 0.8, roughness: 0.4 })); post.position.set(p.x, gy + 2.6, p.z); add(post);
      T.anims.push((dt, tt) => { m.material.emissiveIntensity = 2.2 * (Math.sin(tt * 9 + k * 3) > -0.92 ? 1 : 0.15); });
    });
  } else if (pl.name === 'CRYO-9') {
    const ice = new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, roughness: 0.08, metalness: 0, clearcoat: 1, emissive: 0x1a4a7a, emissiveIntensity: 0.6, envMapIntensity: 1.4 });
    add(instanced(jitterGeo(new THREE.ConeGeometry(1, 1, 6, 2), 0.25, 3), ice, scatter(T, R, 70, 10, 110, (x, z, d) => { const h = d < 25 ? 2 + R() * 4 : 6 + R() * 18; return { x, z, y: groundH(x, z) + h * 0.45 - 0.4, sx: h * 0.22, sy: h, ry: R() * 6, rx: (R() - 0.5) * 0.5, rz: (R() - 0.5) * 0.5 }; })));
    add(instanced(jitterGeo(new THREE.IcosahedronGeometry(1, 2), 0.3, 5), std({ color: 0xf4f8ff, roughness: 0.6 }), scatter(T, R, 50, 8.5, 80, (x, z) => { const s = 1 + R() * 3.5; return { x, z, y: groundH(x, z) - s * 0.2, sx: s * 1.4, sy: s * 0.6, sz: s, ry: R() * 6 }; })));
    const glow = new THREE.MeshStandardMaterial({ color: 0x5ad8ff, emissive: 0x2ab8ff, emissiveIntensity: 2.4, roughness: 0.2 });
    add(instanced(new THREE.OctahedronGeometry(1, 0), glow, scatter(T, R, 34, 8, 22, (x, z) => { const s = 0.4 + R() * 0.8; return { x, z, y: groundH(x, z) + s, sx: s * 0.6, sy: s * 1.6, ry: R() * 6, rz: (R() - 0.5) * 0.6 }; }), false));
    const planet = new THREE.Mesh(new THREE.SphereGeometry(120, 48, 24), new THREE.MeshStandardMaterial({ color: 0xd6a8ff, emissive: 0x6a3aa8, emissiveIntensity: 0.6, roughness: 1, fog: false }));
    planet.position.set(T.center.x - 380, 220, T.center.z - 520); add(planet);
    streetLamps(T, R, G, groundH, std, 0xbfe8ff);
  } else {
    const bas = std({ color: 0x241c1a, roughness: 0.75, metalness: 0.1 });
    const cols = []; scatter(T, R, 34, 10, 95, (x, z) => (groundH(x, z) > LAVA_SURF + 0.4 ? { x, z } : null)).forEach((c) => { const n = 3 + Math.floor(R() * 5); for (let k = 0; k < n; k++) { const x = c.x + (R() - 0.5) * 5, z = c.z + (R() - 0.5) * 5, h = 2 + R() * 9; cols.push({ x, z, y: groundH(x, z) + h / 2 - 0.6, sx: 0.8 + R() * 0.6, sy: h, ry: R() * 6 }); } });
    add(instanced(new THREE.CylinderGeometry(1, 1, 1, 6), bas, cols));
    const cr = new THREE.MeshStandardMaterial({ color: 0xff5a1a, emissive: 0xff4a0a, emissiveIntensity: 3, roughness: 0.3 });
    add(instanced(new THREE.OctahedronGeometry(1, 0), cr, scatter(T, R, 40, 8, 40, (x, z) => { const gy = groundH(x, z); if (gy < LAVA_SURF + 0.2) return null; const s = 0.4 + R() * 1.1; return { x, z, y: gy + s, sx: s * 0.6, sy: s * 1.7, ry: R() * 6, rz: (R() - 0.5) * 0.7 }; }), false));
    add(instanced(jitterGeo(new THREE.IcosahedronGeometry(1, 1), 0.4, 11), std({ color: 0x2e2420 }), scatter(T, R, 60, 8.5, 70, (x, z) => { const s = 0.6 + R() * 2.4; return { x, z, y: groundH(x, z) + s * 0.2, sx: s * 1.3, sy: s, sz: s, ry: R() * 6 }; })));
    const vg = new THREE.CylinderGeometry(0.18, 1, 1, 14, 1, true);
    scatter(T, R, 4, 95, 170, (x, z) => ({ x, z })).forEach((p) => {
      const h = 40 + R() * 40, r = h * 1.1; const v = new THREE.Mesh(vg, std({ color: 0x1c1412, side: THREE.DoubleSide })); v.scale.set(r, h, r); v.position.set(p.x, LAVA_SURF + h / 2 - 2, p.z); add(v);
      const glowTop = new THREE.Mesh(new THREE.CircleGeometry(r * 0.17, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff6a1a).multiplyScalar(5), toneMapped: false })); glowTop.rotation.x = -Math.PI / 2; glowTop.position.set(p.x, LAVA_SURF + h - 2.2, p.z); add(glowTop);
      T.pyro.push({ pos: new THREE.Vector3(p.x, LAVA_SURF + h - 2, p.z), volcano: true });
    });
    tireStacks(T, R, G, groundH, std);
  }
}
function tireStacks(T, R, G, groundH, std) {
  const tg = mergeGeometries([0, 1, 2].map((k) => { const g = new THREE.TorusGeometry(0.5, 0.22, 6, 12); g.rotateX(Math.PI / 2); g.translate(0, 0.22 + k * 0.42, 0); return g; }));
  const list = []; for (let i = 0; i < T.N; i += 14) { if (R() < 0.45 || T.gap[i]) continue; const sd = R() < 0.5 ? 1 : -1, off = sd * (T.hw + 1.6 + R() * 0.8); const x = T.px[i] + T.nx[i] * off, z = T.pz[i] + T.nz[i] * off; if (T.distToTrack(x, z, 14) < T.hw + 1.2) continue; list.push({ x, z, y: groundH(x, z), sx: 1, ry: R() * 6 }); }
  const m = instanced(tg, std({ color: 0x141414, roughness: 0.9 }), list); if (m) G.add(m);
}
function streetLamps(T, R, G, groundH, std, color) {
  const pole = []; const head = [];
  for (let i = 0; i < T.N; i += 26) { if (T.gap[i] || T.bridge[i]) continue; const sd = (i / 26) % 2 ? 1 : -1, off = sd * (T.hw + 1.5); const x = T.px[i] + T.nx[i] * off, z = T.pz[i] + T.nz[i] * off; if (T.distToTrack(x, z, 14) < T.hw + 1.1) continue; const gy = Math.min(groundH(x, z), T.py[i]); pole.push({ x, z, y: gy + 3.5, sx: 1, sy: 7 }); head.push({ x: x - T.nx[i] * sd * 1.2, z: z - T.nz[i] * sd * 1.2, y: gy + 7, sx: 1, ry: Math.atan2(T.nx[i], T.nz[i]) }); }
  const a = instanced(new THREE.CylinderGeometry(0.12, 0.16, 1, 6), std({ color: 0x24242c, metalness: 0.8, roughness: 0.4 }), pole); if (a) G.add(a);
  const b = instanced(new THREE.BoxGeometry(2.6, 0.22, 0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.8), toneMapped: false }), head, false); if (b) G.add(b);
}
function buildStart(T, pl, groundH) {
  const G = T.group, hw = T.hw, i0 = 0, c = new THREE.Vector3(T.px[i0], T.py[i0], T.pz[i0]);
  const t = new THREE.Vector3(T.tx[i0], 0, T.tz[i0]), n = new THREE.Vector3(T.nx[i0], 0, T.nz[i0]);
  const yaw = Math.atan2(t.x, t.z);
  const metal = new THREE.MeshStandardMaterial({ color: 0x2a2a30, metalness: 0.85, roughness: 0.35, envMapIntensity: 1 });
  // checkered line
  const chk = tex(256, 32, (g, w, h) => { for (let x = 0; x < w; x += 16) for (let y = 0; y < h; y += 16) { g.fillStyle = ((x + y) / 16) % 2 ? '#111' : '#f4f4f4'; g.fillRect(x, y, 16, 16); } });
  const line = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2, 2.2), new THREE.MeshStandardMaterial({ map: chk, roughness: 0.7 }));
  line.rotation.set(-Math.PI / 2, 0, yaw + Math.PI / 2); line.position.copy(c).add(new THREE.Vector3(0, 0.05, 0)); line.receiveShadow = true;
  line.rotation.order = 'YXZ'; line.rotation.set(-Math.PI / 2, yaw, 0, 'YXZ'); G.add(line);
  // gantry
  const span = hw + 1.8, gantry = new THREE.Group(); T.gantry = gantry; gantry.position.copy(c); gantry.rotation.y = yaw; G.add(gantry);
  for (const sd of [1, -1]) { const tw = new THREE.Mesh(new THREE.BoxGeometry(1.1, 8, 1.1), metal); tw.position.set(sd * span, 3.6, 0); tw.castShadow = true; gantry.add(tw); T.pyro.push({ pos: new THREE.Vector3(sd * span, 7.8, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(c) }); }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(span * 2 + 1.1, 1.6, 1.0), metal); beam.position.y = 7.2; beam.castShadow = true; gantry.add(beam);
  const ban = textTex([{ text: 'OVERDRIVE RIOT', size: 128, color: '#ffb02a', glow: '#ff5a00', y: 110 }, { text: pl.name + ' GRAND PRIX', size: 56, color: '#ffffff', y: 205 }], { w: 1024, h: 256, bg: '#0a0a0e' });
  for (const sd of [1, -1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(span * 2 - 1, (span * 2 - 1) / 4), new THREE.MeshStandardMaterial({ map: ban, emissive: 0xffffff, emissiveMap: ban, emissiveIntensity: 1.1 })); b.position.set(0, 8.9, sd * 0.52); b.rotation.y = sd > 0 ? 0 : Math.PI; gantry.add(b); }
  for (let k = 0; k < 5; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), new THREE.MeshStandardMaterial({ color: 0x220404, emissive: 0x220404, emissiveIntensity: 1 })); l.position.set((k - 2) * 1.5, 7.2, -0.62); gantry.add(l); T.lights.push(l); }
  // amp stacks on the right, crowd stand on the left
  const grille = tex(256, 256, (g, w, h) => { g.fillStyle = '#121214'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a2a2e'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); for (const [x, y] of [[64, 64], [192, 64], [64, 192], [192, 192]]) { const gr = g.createRadialGradient(x, y, 5, x, y, 54); gr.addColorStop(0, '#3a3a40'); gr.addColorStop(0.3, '#08080a'); gr.addColorStop(0.9, '#1c1c20'); gr.addColorStop(1, '#2c2c30'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 54, 0, 7); g.fill(); } g.fillStyle = '#d8b26a'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; g.fillText('RIOT', 128, 136); });
  const tolex = new THREE.MeshStandardMaterial({ color: 0x3a2e28, roughness: 0.75, metalness: 0.1 }); const cabMat = [tolex, tolex, tolex, tolex, new THREE.MeshStandardMaterial({ map: grille, roughness: 0.8 }), tolex];
  for (const along of [-7, 7]) for (let k = 0; k < 4; k++) {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 1.3), cabMat); const col = k % 2, row = Math.floor(k / 2);
    const p = c.clone().addScaledVector(n, -(hw + 3.6)).addScaledVector(t, along + (col - 0.5) * 2.5); const gy = Math.min(groundH(p.x, p.z), c.y - 0.35);
    cab.position.set(p.x, gy + 1.2 + row * 2.42, p.z); cab.rotation.y = yaw + Math.PI / 2; cab.castShadow = true; G.add(cab);
    if (row === 1 && col === 0) T.pyro.push({ pos: cab.position.clone().add(new THREE.Vector3(0, 1.5, 0)) });
  }
  // grandstand with a bouncing crowd
  const stand = new THREE.Group(); stand.position.copy(c).addScaledVector(n, hw + 6.5); stand.position.y = Math.min(groundH(stand.position.x, stand.position.z), c.y - 0.35); stand.rotation.y = yaw; G.add(stand);
  const conc = new THREE.MeshStandardMaterial({ color: pl.wall === 'neon' ? 0x2a2838 : 0x8a8680, roughness: 0.85 });
  for (let k = 0; k < 4; k++) { const w = 4.4 - k * 1.05, h = 1 + k * 1.1; const st = new THREE.Mesh(new THREE.BoxGeometry(w, h, 28), conc); st.position.set(k * 0.525, h / 2, 0); st.castShadow = true; st.receiveShadow = true; stand.add(st); }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5, 0.3, 29), metal); roof.position.set(0.4, 7.6, 0); stand.add(roof);
  const crowd = []; const R = rng(5);
  for (let k = 0; k < 4; k++) for (let j = 0; j < 40; j++) crowd.push({ x: k * 1.05 - 1.7 + (R() - 0.5) * 0.3, y: 1 + k * 1.1 + 0.45, z: -13.5 + j * 0.69 + (R() - 0.5) * 0.25, ph: R() * 6, c: [0xff3a3a, 0x3a8aff, 0xffd84a, 0xffffff, 0x2ae07a, 0xff7a2a, 0x222222][Math.floor(R() * 7)] });
  const bodyG = new THREE.CylinderGeometry(0.17, 0.22, 0.62, 6); bodyG.translate(0, 0.31, 0);
  const headG = new THREE.SphereGeometry(0.15, 8, 6); headG.translate(0, 0.78, 0);
  const cm = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ roughness: 0.8 }), crowd.length);
  const hm = new THREE.InstancedMesh(headG, new THREE.MeshStandardMaterial({ roughness: 0.7 }), crowd.length);
  crowd.forEach((p, k) => { cm.setColorAt(k, tmpC.set(p.c)); hm.setColorAt(k, tmpC.set([0xf0c8a0, 0xc89070, 0x8a5a3a, 0xe8b890][k % 4])); }); stand.add(cm, hm); T.cheer = 0.3;
  T.anims.push((dt, tt) => { const a = 0.06 + T.cheer * 0.3; crowd.forEach((p, k) => { dummy.position.set(p.x, p.y - 0.45 + Math.abs(Math.sin(tt * 7 + p.ph)) * a, p.z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); cm.setMatrixAt(k, dummy.matrix); hm.setMatrixAt(k, dummy.matrix); }); cm.instanceMatrix.needsUpdate = true; hm.instanceMatrix.needsUpdate = true; T.cheer = Math.max(0.3, T.cheer - dt * 0.4); });
}
