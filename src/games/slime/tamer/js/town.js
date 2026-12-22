// The town of Wobbleton and the title backdrop: toon-shaded houses, a jelly fountain, the gate arch, and slimes
// hopping about (the party in the square, a few ranch slimes in the pen).
import * as THREE from 'three';
import { toon, outline, G } from '../slimes/toonkit.js';
import { makeScene } from './world.js';
import { Batch, PROPS, GEO, hills, clouds, motes, sunShadows } from './scenery.js';

// a small seeded random, so the town looks the same every visit
const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
// every toon-shaded piece casts a shadow; the ground takes them
function shadowsOn(root) { root.traverse((o) => { if (o.isMesh && o.material && o.material.isMeshToonMaterial && !o.isInstancedMesh) o.castShadow = true; }); }
import { getModel, releaseModel } from './slimes3d.js';

const own = (m) => { m.userData.own = true; return m; };
function mesh(parent, geo, color, p, s, ol = 0.03, r) {
  const m = new THREE.Mesh(geo, toon(color));
  m.position.set(p[0], p[1], p[2]);
  if (Array.isArray(s)) m.scale.set(s[0], s[1], s[2]); else m.scale.setScalar(s);
  if (r) m.rotation.set(r[0], r[1], r[2]);
  if (ol) outline(m, ol);
  parent.add(m); return m;
}
const BOX = new THREE.BoxGeometry(1, 1, 1), CONE4 = new THREE.ConeGeometry(1, 1, 4), CYL = new THREE.CylinderGeometry(1, 1, 1, 20);
const ARCH = new THREE.TorusGeometry(2.2, 0.35, 12, 40, Math.PI), OCT = new THREE.OctahedronGeometry(1, 0);
function house(g, x, z, rot, wall, roof, h = 1.6) {
  const o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = rot; g.add(o);
  mesh(o, BOX, wall, [0, h / 2, 0], [2.2, h, 2], 0.03);
  const rf = mesh(o, CONE4, roof, [0, h + 0.65, 0], [1.9, 1.3, 1.75], 0.03); rf.rotation.y = Math.PI / 4;
  mesh(o, BOX, '#7a4a2a', [0, 0.5, 1.01], [0.55, 0.95, 0.06], 0.015);
  for (const wx of [-0.65, 0.65]) {
    mesh(o, BOX, '#ffffff', [wx, h * 0.62, 1.01], [0.52, 0.52, 0.04], 0.012);
    mesh(o, BOX, '#bfe8ff', [wx, h * 0.62, 1.03], [0.4, 0.4, 0.04], 0);
    mesh(o, BOX, '#ffffff', [wx, h * 0.62, 1.05], [0.04, 0.4, 0.02], 0);
    mesh(o, BOX, '#a8704a', [wx, h * 0.62 - 0.33, 1.1], [0.56, 0.12, 0.18], 0.012);   // flower box
    mesh(o, G.ballLo, wx < 0 ? '#ff7ab0' : '#ffe04a', [wx - 0.12, h * 0.62 - 0.24, 1.12], 0.08, 0.01);
    mesh(o, G.ballLo, '#ffffff', [wx + 0.12, h * 0.62 - 0.24, 1.12], 0.07, 0.01);
  }
  mesh(o, BOX, '#d8c8a8', [0, 0.05, 1.25], [0.8, 0.1, 0.45], 0.012);   // door step
  mesh(o, BOX, '#b87a5a', [0.55, h + 0.85, -0.3], [0.3, 0.8, 0.3], 0.02);   // chimney
  o.userData.chimney = new THREE.Vector3(0.55, h + 1.3, -0.3);
  return o;
}
function tree(g, x, z, s = 1, c = '#5ab85a') {
  mesh(g, CYL, '#8a5a3a', [x, 0.45 * s, z], [0.16 * s, 0.9 * s, 0.16 * s], 0.02);
  mesh(g, G.ball, c, [x, 1.25 * s, z], [0.75 * s, 0.85 * s, 0.75 * s], 0.03);
}
export function createTown(state, shardCount = 0) {
  const scene = makeScene({ amb: 1.15, sun: 2.1 });
  const g = new THREE.Group(); scene.add(g);
  const ground = own(new THREE.Mesh(new THREE.CircleGeometry(60, 48), toon('#9fdc7a'))); ground.rotation.x = -Math.PI / 2; g.add(ground);
  const plaza = own(new THREE.Mesh(new THREE.CircleGeometry(5.2, 40), toon('#f3e4c6'))); plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.01; g.add(plaza);
  const ring = own(new THREE.Mesh(new THREE.RingGeometry(5.2, 5.6, 40), toon('#d8c49a'))); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.015; g.add(ring);
  // the fountain with the Heart shards
  mesh(g, CYL, '#e8d8c0', [0, 0.3, 0], [1.6, 0.6, 1.6], 0.03);
  mesh(g, CYL, '#8fd8ff', [0, 0.58, 0], [1.4, 0.06, 1.4], 0);
  const jelly = mesh(g, G.ball, '#ff8ac0', [0, 1.3, 0], [0.75, 0.7, 0.75], 0.03);
  const shards = new THREE.Group(); g.add(shards);
  const n = Math.min(9, shardCount);
  for (let i = 0; i < n; i++) {
    const a = (i / 9) * Math.PI * 2;
    mesh(shards, OCT, '#bff4ff', [Math.cos(a) * 1.15, 1.2, Math.sin(a) * 1.15], 0.17, 0.015);
  }
  // houses: inn, shop, shrine, ranch barn, gate hall
  house(g, -7, -3, 0.9, '#fff0d8', '#ff7a7a');
  house(g, -4.2, -7.4, 0.35, '#e8f4ff', '#5a9aff');
  const shrine = house(g, 4.2, -7.4, -0.35, '#f4e8ff', '#b07aff', 2.1);
  mesh(shrine, G.ball, '#ffd84a', [0, 3.6, 0], 0.25, 0.02);
  house(g, 7.2, -3, -0.9, '#ffe8c8', '#c87a3a');
  // the gate arch
  const arch = new THREE.Group(); arch.position.set(0, 0, -10.5); g.add(arch);
  mesh(arch, ARCH, '#8a7ad8', [0, 1.2, 0], 1, 0.03);
  mesh(arch, CYL, '#8a7ad8', [-2.2, 0.6, 0], [0.35, 1.2, 0.35], 0.03);
  mesh(arch, CYL, '#8a7ad8', [2.2, 0.6, 0], [0.35, 1.2, 0.35], 0.03);
  // the portal: rotating off-centre discs in violets
  const swirl = new THREE.Group(); swirl.position.set(0, 1.2, -0.02); arch.add(swirl);
  [['#6a4ad8', 1.95, 0, 0], ['#9a7aff', 1.45, 0.25, 0.01], ['#c8b0ff', 0.95, -0.2, 0.02], ['#f4eaff', 0.45, 0.12, 0.03]].forEach(([c, r, ox, z]) => {
    const d = own(new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: c }))); d.position.set(ox, 0, z); const pivot = new THREE.Group(); pivot.add(d); swirl.add(pivot);
  });
  // fence for the ranch
  for (let i = 0; i < 12; i++) { const a = -0.2 + (i / 11) * 1.6; mesh(g, BOX, '#c89a6a', [9 + Math.cos(a) * 3.4, 0.35, 4 + Math.sin(a) * 3.4], [0.15, 0.7, 0.15], 0.015); }
  for (const [x, z, s, c] of [[-11, -6, 1.3], [-12, 2, 1.1, '#6ac86a'], [-9, 8, 1.2], [11, -8, 1.2, '#4aa85a'], [13, 0, 1.0], [-3, 12, 1.1, '#7ad87a'], [4, 13, 1.3], [-14, -12, 1.5, '#4aa85a'], [14, -13, 1.4]]) tree(g, x, z, s, c);
  shadowsOn(g);
  // ---- the land around: stone paths, lamps, flower beds, bushes, grass, a ring of woods, hills and clouds
  const r = seeded(7), B = new Batch(g);
  const houses = [[-7, -3], [-4.2, -7.4], [4.2, -7.4], [7.2, -3], [0, -10.5], [9, 4.5]];
  const near = (x, z, d) => houses.some(([hx, hz]) => Math.hypot(x - hx, z - hz) < d);
  for (const [hx, hz] of houses) {
    const a = Math.atan2(hz, hx), d0 = 5.7, d1 = Math.hypot(hx, hz) - 1.6;
    for (let d = d0; d < d1; d += 0.75) B.add(GEO.slab, r() < 0.5 ? '#e8dcc0' : '#dccfb0', [Math.cos(a) * d + (r() - 0.5) * 0.2, 0.02, Math.sin(a) * d + (r() - 0.5) * 0.2], [0.62, 0.08, 0.5], a + (r() - 0.5) * 0.4, { ol: 0.015 });
  }
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (0.25 + i * 0.3), x = Math.cos(a) * 6.1, z = Math.sin(a) * 6.1;
    if (near(x, z, 1.5)) continue;
    B.add(GEO.cyl, '#5a4a6a', [x, 0.9, z], [0.07, 1.8, 0.07], 0, { cast: true });
    B.add(GEO.ball, '#fff0b0', [x, 1.9, z], 0.22, 0, { ol: 0.02 });
    B.add(GEO.cone4, '#5a4a6a', [x, 2.18, z], [0.26, 0.2, 0.26], Math.PI / 4, { ol: 0.015 });
  }
  for (const [hx, hz] of houses.slice(0, 4)) { PROPS.flowers(B, hx * 0.82 + 1.2, hz * 0.82 + 0.8, 1, r); PROPS.bush(B, hx * 0.85 - 1.3, hz * 0.85 + 0.9, 0.9, r); }
  for (let i = 0; i < 170; i++) {
    const a = r() * Math.PI * 2, d = 6 + r() * 20, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (near(x, z, 2.2)) continue;
    if (r() < 0.75) PROPS.tufts(B, x, z, 1, r); else PROPS.flowers(B, x, z, 1, r);
  }
  for (let i = 0; i < 26; i++) {
    const a = Math.PI * (0.95 + r() * 1.1), d = 16 + r() * 9, x = Math.cos(a) * d, z = Math.sin(a) * d * 0.8;
    if (near(x, z, 3)) continue;
    (r() < 0.35 ? PROPS.pine : PROPS.tree)(B, x, z, 1.1 + r() * 0.7, r);
  }
  B.build();
  const farHills = hills(g, ['#7ac85a', '#6ab84a', '#8ad46a', '#9ad86a'], r, { radius: 34, n: 11, from: Math.PI * 1.02, to: Math.PI * 1.98 });
  const sky = clouds(scene, r, { n: 6, y: 8, spread: 34, z: -24 });
  const air = motes(scene, 'petals', r, [16, 4, 12]);
  sunShadows(scene.userData.sun, 18)(0, -2);
  ground.receiveShadow = plaza.receiveShadow = ring.receiveShadow = true;
  const chimneys = g.children.filter((o) => o.userData.chimney);
  const smoke = chimneys.map((h, i) => { const p = new THREE.Mesh(G.ballLo, toon('#f4f4f4')); outline(p, 0.02); g.add(p); return { p, h, ph: i * 0.7 }; });
  // slimes
  const slimes = [];
  const party = state ? state.party.map((u) => state.mons[u]).filter(Boolean) : [];
  const ranch = state ? Object.values(state.mons).filter((m) => !state.party.includes(m.uid)).slice(-5) : [];
  party.forEach((m, i) => { const s = getModel(m.sid, true); const a = 1.2 + i * 0.7; s.root.position.set(Math.cos(a) * 3.2, 0, Math.sin(a) * 3.2); g.add(s.root); slimes.push({ s, home: s.root.position.clone(), ph: i * 1.7, r: 1.4 }); });
  ranch.forEach((m, i) => { const s = getModel(m.sid, true); s.root.position.set(8.4 + (i % 3) * 1.3, 0, 5.2 + Math.floor(i / 3) * 1.4); g.add(s.root); slimes.push({ s, home: s.root.position.clone(), ph: i * 2.3 + 1, r: 0.8 }); });
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);
  let ang = 0;
  function update(dt, t) {
    ang += dt * 0.05;
    const narrow = camera.aspect < 0.8, R = narrow ? 27 : 17.5;
    camera.position.set(Math.sin(ang) * R * 0.3, narrow ? 15 : 9.5, Math.cos(ang * 0.7) * 2 + R);
    camera.lookAt(0, 0.8, narrow ? -3.5 : -1.5);
    jelly.scale.set(0.75 + Math.sin(t * 3) * 0.05, 0.7 - Math.sin(t * 3) * 0.05, 0.75 + Math.sin(t * 3) * 0.05);
    shards.rotation.y = t * 0.4;
    sky.update(dt); air.update(dt, t, 0, -2);
    for (const s of smoke) {   // a puff rising from each chimney
      const k = ((t * 0.35 + s.ph) % 1), w = s.h.localToWorld(s.h.userData.chimney.clone());
      s.p.position.set(w.x + k * 0.4, w.y + k * 1.6, w.z); s.p.scale.setScalar(0.12 + k * 0.28);
    }
    swirl.children.forEach((p, i) => { p.rotation.z = t * (1 + i * 0.6) * (i % 2 ? -1 : 1); });
    for (const o of slimes) {
      const k = t * 0.35 + o.ph;
      const x = o.home.x + Math.sin(k) * o.r, z = o.home.z + Math.sin(k * 1.3) * o.r * 0.6;
      const dx = x - o.s.root.position.x, dz = z - o.s.root.position.z;
      o.s.root.position.x = x; o.s.root.position.z = z;
      if (Math.abs(dx) + Math.abs(dz) > 1e-4) o.s.root.rotation.y = Math.atan2(dx, dz);
      o.s.update(t + o.ph, true);
    }
  }
  function dispose() { B.dispose(); farHills.dispose(); sky.dispose(); air.dispose(); for (const o of slimes) releaseModel(o.s); scene.traverse((o) => { if (o.userData.own) { o.geometry?.dispose(); if (o.material !== undefined && o.material.dispose && !o.material.isMeshToonMaterial) o.material.dispose(); } }); }
  return { scene, camera, update, dispose };
}
// the title screen: a hill with a row of slimes, cute ones on the left and creepy ones on the right
export function createTitle(sids) {
  const scene = makeScene({ amb: 1.2, sun: 2.0 });
  const hill = own(new THREE.Mesh(new THREE.SphereGeometry(14, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), toon('#8fd46a')));
  hill.scale.set(1.4, 0.18, 0.8); hill.position.set(0, -2.3, -2); scene.add(hill);
  const hillY = (x, z) => -2.3 + 0.18 * 14 * Math.sqrt(Math.max(0, 1 - (x / 19.6) ** 2 - ((z + 2) / 11.2) ** 2));
  const slimes = sids.map((sid, i) => {
    const s = getModel(sid, true);
    const x = (i - (sids.length - 1) / 2) * 1.7;
    const z = Math.abs(x) * -0.25;
    s.root.position.set(x, hillY(x, z) - 0.05, z);
    s.root.rotation.y = -x * 0.05;
    scene.add(s.root); return s;
  });
  for (const [x, z, sc] of [[-9, -6, 1.4], [9.5, -6.5, 1.5], [-6, -9, 1.1], [6, -9, 1.2]]) tree(scene, x, z, sc, '#5ab85a');
  const r = seeded(3);
  const farHills = hills(scene, ['#7ac85a', '#6ab84a', '#8ad46a'], r, { radius: 30, n: 9, y: -3 });
  const sky = clouds(scene, r, { n: 5, y: 6, spread: 26, z: -22 });
  const air = motes(scene, 'petals', r, [12, 4, 6]);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  function update(dt, t) {
    const narrow = camera.aspect < 0.9;
    camera.position.set(Math.sin(t * 0.15) * 0.6, narrow ? 2.4 : 1.9, narrow ? 22 : 13);
    camera.lookAt(0, narrow ? 0.9 : 0.8, 0);
    slimes.forEach((s, i) => s.update(t + i * 0.7, false));
    sky.update(dt); air.update(dt, t, 0, 0);
  }
  function dispose() { slimes.forEach(releaseModel); hill.geometry.dispose(); farHills.dispose(); sky.dispose(); air.dispose(); }
  return { scene, camera, update, dispose };
}
