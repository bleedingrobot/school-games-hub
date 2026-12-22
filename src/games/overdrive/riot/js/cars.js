// Car models for the screen, made of simple shapes, and how they lean, bounce and steer.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

let M = null;
function mats() {
  if (M) return M;
  M = {
    dark: new THREE.MeshStandardMaterial({ color: 0x1b1d22, metalness: 0.65, roughness: 0.42 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe8e8ec, metalness: 1, roughness: 0.16 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.9 }),
    rim: new THREE.MeshStandardMaterial({ color: 0x8a8d94, metalness: 0.9, roughness: 0.3 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x0b1622, metalness: 0.3, roughness: 0.06, clearcoat: 1 }),
    head: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0c8, emissiveIntensity: 3.5 }),
    flame: new THREE.MeshBasicMaterial({ color: new THREE.Color(0x60b8ff).multiplyScalar(3), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
    stripeW: new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.4, metalness: 0.2 }),
    pad: new THREE.MeshBasicMaterial({ color: new THREE.Color(0x4ae8ff).multiplyScalar(1.8), toneMapped: false }),
    stripeK: new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.4, metalness: 0.3 }),
  };
  return M;
}

/** `finish`: 'plain', 'metal' (chrome and gold paints) or 'glow' (lights up). */
export function buildCarMesh(model, color, finish = 'plain') {
  const m = mats();
  const paint = new THREE.MeshPhysicalMaterial({ color, metalness: finish === 'metal' ? 1 : 0.5, roughness: finish === 'metal' ? 0.14 : 0.3, clearcoat: 1, clearcoatRoughness: 0.06,
    emissive: finish === 'glow' ? color : 0x000000, emissiveIntensity: finish === 'glow' ? 0.75 : 0 });
  const tail = new THREE.MeshStandardMaterial({ color: 0x300000, emissive: 0xff1010, emissiveIntensity: 1.6 });
  const light = new THREE.Color(color).getHSL({}).l > 0.55;
  const stripe = light ? m.stripeK : m.stripeW;
  const root = new THREE.Group(); root.rotation.order = 'YXZ';
  const body = new THREE.Group(); root.add(body);
  const box = (w, h, d, mat, x, y, z, r = 0.08) => { const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01)); const o = new THREE.Mesh(g, mat); o.position.set(x, y, z); o.castShadow = true; body.add(o); return o; };
  const cyl = (r1, r2, h, mat, x, y, z, rx = 0, rz = 0, seg = 12) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; body.add(o); return o; };
  let wr, ww, wx, wzF, wzR, exhaust = [], flames = [];
  const big = model === 'monster';
  if (model === 'hover') {
    // A sled on four glowing pads: no wheels.
    wr = 0;
    box(1.9, 0.36, 4.1, paint, 0, 0.95, 0, 0.17);
    const nose = box(1.3, 0.28, 1.5, paint, 0, 0.95, 2.2, 0.12); nose.rotation.x = 0.1;
    box(1.15, 0.5, 1.5, m.glass, 0, 1.28, 0.1, 0.22);
    for (const sx of [1, -1]) {
      box(0.62, 0.22, 3.0, m.dark, sx * 1.15, 0.86, -0.2, 0.1); box(0.1, 0.75, 0.9, paint, sx * 1.2, 1.35, -1.7, 0.04).rotation.z = sx * -0.25;
      for (const z of [1.0, -1.35]) { const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.18, 18), m.pad); pad.position.set(sx * 1.12, 0.66, z); body.add(pad); }
      cyl(0.16, 0.2, 0.9, m.chrome, sx * 0.45, 1.05, -2.05, Math.PI / 2); exhaust.push(new THREE.Vector3(sx * 0.45, 1.05, -2.5));
      box(0.35, 0.08, 0.05, m.head, sx * 0.4, 1.0, 2.93, 0.02); box(0.5, 0.1, 0.05, tail, sx * 0.6, 1.0, -2.06, 0.03);
    }
    box(0.36, 0.05, 4.0, stripe, 0, 1.13, 0, 0.02);
    box(0.3, 0.16, 0.7, m.dark, 0, 1.16, 1.3, 0.04); for (const x of [-0.08, 0.08]) cyl(0.045, 0.045, 0.8, m.chrome, x, 1.2, 1.8, Math.PI / 2, 0, 8);
  } else if (model === 'rocket') {
    wr = 0.5; ww = 0.46; wx = 1.1; wzF = 1.5; wzR = -1.45;
    cyl(0.72, 0.62, 3.6, paint, 0, 0.98, -0.2, Math.PI / 2, 0, 20);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.5, 20), stripe); tip.rotation.x = Math.PI / 2; tip.position.set(0, 0.98, 2.33); tip.castShadow = true; body.add(tip);
    box(0.78, 0.5, 1.25, m.glass, 0, 1.55, 0.35, 0.22);
    cyl(0.46, 0.7, 0.55, m.chrome, 0, 0.98, -2.2, Math.PI / 2, 0, 20); exhaust.push(new THREE.Vector3(0, 0.98, -2.5), new THREE.Vector3(0.25, 0.98, -2.5), new THREE.Vector3(-0.25, 0.98, -2.5));
    box(0.1, 1.0, 1.0, stripe, 0, 1.95, -1.6, 0.04).rotation.x = -0.35;
    for (const sx of [1, -1]) {
      box(1.0, 0.1, 1.0, stripe, sx * 1.0, 1.0, -1.7, 0.04).rotation.z = sx * 0.3;
      box(0.9, 0.12, 0.3, m.dark, sx * 0.7, 0.62, 1.5, 0.04); box(0.9, 0.12, 0.3, m.dark, sx * 0.7, 0.62, -1.45, 0.04);
      box(0.2, 0.1, 0.05, m.head, sx * 0.35, 1.0, 2.0, 0.02); box(0.24, 0.12, 0.05, tail, sx * 0.62, 1.25, -2.05, 0.02);
      cyl(0.05, 0.05, 0.9, m.chrome, sx * 0.55, 1.45, 1.35, Math.PI / 2, 0, 8);
    }
  } else if (model === 'truck' || big) {
    wr = big ? 1.02 : 0.72; ww = big ? 0.86 : 0.62; wx = big ? 1.42 : 1.32; wzF = big ? 1.5 : 1.35; wzR = -wzF;
    box(2.3, 0.75, 4.0, paint, 0, 1.15, 0, 0.18);
    box(1.9, 0.78, 1.55, paint, 0, 1.9, 0.45, 0.16);
    box(1.75, 0.5, 0.08, m.glass, 0, 1.98, 1.24, 0.03);
    box(0.08, 0.45, 1.2, m.glass, 0.96, 1.98, 0.42, 0.03); box(0.08, 0.45, 1.2, m.glass, -0.96, 1.98, 0.42, 0.03);
    box(2.0, 0.12, 0.3, m.dark, 0, 2.38, 0.7, 0.04);
    for (let k = 0; k < 4; k++) box(0.28, 0.14, 0.1, m.head, (k - 1.5) * 0.42, 2.42, 0.86, 0.03);
    box(2.5, 0.42, 0.32, m.dark, 0, 0.82, 2.12, 0.1);
    for (const x of [-0.7, 0, 0.7]) cyl(0.03, 0.03, 0.9, m.chrome, x, 1.0, 2.25, 0, 0, 6);
    box(2.0, 0.35, 1.5, m.dark, 0, 1.68, -1.25, 0.08);
    for (const x of [-0.8, 0.8]) { cyl(0.06, 0.06, 1.0, m.chrome, x, 2.05, -0.6); }
    cyl(0.06, 0.06, 1.7, m.chrome, 0, 2.55, -0.6, 0, Math.PI / 2);
    for (const x of [1.05, -1.05]) { cyl(0.1, 0.1, 1.5, m.chrome, x, 2.2, -0.15); exhaust.push(new THREE.Vector3(x, 2.95, -0.15)); }
    box(2.32, 0.06, 4.02, stripe, 0, 1.53, 0, 0.02).scale.set(0.22, 1, 1);
    box(0.5, 0.12, 0.05, m.head, 0.7, 1.15, 2.01, 0.03); box(0.5, 0.12, 0.05, m.head, -0.7, 1.15, 2.01, 0.03);
    box(0.5, 0.14, 0.05, tail, 0.75, 1.2, -2.01, 0.03); box(0.5, 0.14, 0.05, tail, -0.75, 1.2, -2.01, 0.03);
    box(0.36, 0.2, 0.8, m.dark, 0, 2.42, 0.1, 0.05); for (const x of [-0.09, 0.09]) cyl(0.05, 0.05, 0.9, m.chrome, x, 2.45, 0.85, Math.PI / 2, 0, 8);
  } else if (model === 'wedge') {
    wr = 0.52; ww = 0.5; wx = 1.12; wzF = 1.45; wzR = -1.35;
    box(2.0, 0.42, 4.3, paint, 0, 0.66, -0.1, 0.16);
    const nose = box(1.7, 0.3, 1.4, paint, 0, 0.62, 2.0, 0.12); nose.rotation.x = 0.12;
    box(1.1, 0.42, 1.5, m.glass, 0, 1.02, -0.1, 0.2);
    box(0.4, 0.5, 2.6, m.dark, 1.02, 0.66, -0.2, 0.12); box(0.4, 0.5, 2.6, m.dark, -1.02, 0.66, -0.2, 0.12);
    box(2.4, 0.07, 0.75, paint, 0, 1.45, -2.0, 0.03);
    box(0.08, 0.6, 0.6, m.dark, 1.15, 1.18, -2.0, 0.03); box(0.08, 0.6, 0.6, m.dark, -1.15, 1.18, -2.0, 0.03);
    box(1.2, 0.4, 0.9, m.dark, 0, 0.98, -1.5, 0.08);
    for (const x of [0.32, -0.32]) { cyl(0.1, 0.12, 0.6, m.chrome, x, 0.95, -2.35, Math.PI / 2 - 0.25); exhaust.push(new THREE.Vector3(x, 1.0, -2.65)); }
    box(0.4, 0.04, 4.2, stripe, 0, 0.88, -0.1, 0.02);
    box(0.4, 0.08, 0.05, m.head, 0.55, 0.68, 2.68, 0.02); box(0.4, 0.08, 0.05, m.head, -0.55, 0.68, 2.68, 0.02);
    box(0.7, 0.1, 0.05, tail, 0.5, 0.75, -2.26, 0.02); box(0.7, 0.1, 0.05, tail, -0.5, 0.75, -2.26, 0.02);
    box(0.3, 0.16, 0.7, m.dark, 0, 0.9, 1.2, 0.04); for (const x of [-0.08, 0.08]) cyl(0.045, 0.045, 0.8, m.chrome, x, 0.94, 1.75, Math.PI / 2, 0, 8);
  } else {
    wr = 0.58; ww = 0.5; wx = 1.18; wzF = 1.25; wzR = -1.25;
    box(2.05, 0.52, 3.7, paint, 0, 0.82, 0, 0.18);
    const nose = box(1.8, 0.36, 0.9, paint, 0, 0.72, 1.95, 0.12); nose.rotation.x = 0.18;
    box(1.4, 0.52, 1.45, m.glass, 0, 1.3, -0.25, 0.16);
    box(1.5, 0.08, 1.05, paint, 0, 1.58, -0.32, 0.03);
    for (const x of [0.72, -0.72]) { cyl(0.05, 0.05, 1.2, m.chrome, x, 1.35, 0.3, -0.7, 0, 6); }
    box(0.38, 0.48, 2.6, m.dark, 1.06, 0.8, -0.1, 0.12); box(0.38, 0.48, 2.6, m.dark, -1.06, 0.8, -0.1, 0.12);
    box(1.25, 0.45, 0.85, m.dark, 0, 1.2, -1.45, 0.08); box(0.7, 0.18, 0.45, m.chrome, 0, 1.5, -1.3, 0.05);
    for (const x of [0.38, -0.38]) { cyl(0.09, 0.1, 0.75, m.chrome, x, 1.22, -2.0, -1.15); exhaust.push(new THREE.Vector3(x, 1.5, -2.32)); }
    box(2.3, 0.08, 0.55, paint, 0, 1.68, -1.8, 0.03);
    box(0.08, 0.42, 0.08, m.dark, 0.62, 1.45, -1.8, 0.03); box(0.08, 0.42, 0.08, m.dark, -0.62, 1.45, -1.8, 0.03);
    box(2.25, 0.3, 0.26, m.dark, 0, 0.6, 2.2, 0.08);
    for (const x of [-0.7, 0, 0.7]) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.4, 8), m.chrome); sp.rotation.x = Math.PI / 2; sp.position.set(x, 0.62, 2.48); body.add(sp); }
    box(0.42, 0.22, 0.75, m.dark, 0, 1.12, 0.9, 0.05); for (const x of [-0.1, 0.1]) cyl(0.055, 0.055, 0.9, m.chrome, x, 1.16, 1.42, Math.PI / 2, 0, 8);
    box(0.45, 0.04, 3.6, stripe, 0, 1.085, 0, 0.02);
    box(0.32, 0.12, 0.05, m.head, 0.66, 0.85, 1.86, 0.03); box(0.32, 0.12, 0.05, m.head, -0.66, 0.85, 1.86, 0.03);
    box(0.42, 0.11, 0.05, tail, 0.72, 0.92, -1.86, 0.03); box(0.42, 0.11, 0.05, tail, -0.72, 0.92, -1.86, 0.03);
  }
  if (big) {
    // Lifted onto its giant wheels, with springs to show for it.
    for (const o of body.children) o.position.y += 0.62;
    for (const e of exhaust) e.y += 0.62;
    for (const sx of [1, -1]) for (const z of [wzF, wzR]) cyl(0.12, 0.12, 1.0, m.chrome, sx * 0.85, 1.25, z, 0, sx * 0.35);
  }
  for (const e of exhaust) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1, 8), m.flame); f.geometry.translate(0, -0.5, 0); f.rotation.x = -Math.PI / 2; f.position.copy(e); f.visible = false; body.add(f); flames.push(f); }
  // The bubble round a car in Overdrive (gold), or just back on the track (blue).
  const aura = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), new THREE.MeshBasicMaterial({ color: 0xffc83a, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
  aura.scale.set(2.1, 1.7, 3.1); aura.position.y = big ? 1.5 : 1; aura.visible = false; root.add(aura);
  const wheels = [], front = [];
  if (!wr) return { root, body, wheels, front, flames, exhaust, paint, tail, wr: 1, aura, floats: true };
  const tireG = new THREE.CylinderGeometry(wr, wr, ww, 20); tireG.rotateZ(Math.PI / 2);
  const rimG = new THREE.CylinderGeometry(wr * 0.6, wr * 0.6, ww + 0.02, 10); rimG.rotateZ(Math.PI / 2);
  const hubG = new THREE.CylinderGeometry(wr * 0.22, wr * 0.22, ww + 0.06, 8); hubG.rotateZ(Math.PI / 2);
  const treadG = mergeGeometries([...Array(8)].map((_, k) => { const g = new THREE.BoxGeometry(ww * 1.02, 0.1, 0.12), a = k / 8 * Math.PI * 2; g.rotateX(a); g.translate(0, Math.cos(a) * wr, Math.sin(a) * wr); return g; }));
  for (const [sx, wz] of [[1, wzF], [-1, wzF], [1, wzR], [-1, wzR]]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * wx, wr, wz); root.add(pivot);
    const w = new THREE.Group(); pivot.add(w);
    const tire = new THREE.Mesh(tireG, m.rubber); tire.castShadow = true; w.add(tire);
    w.add(new THREE.Mesh(rimG, m.rim)); w.add(new THREE.Mesh(hubG, paint));
    w.add(new THREE.Mesh(treadG, m.rubber));
    wheels.push(w); if (wz > 0) front.push(pivot);
  }
  return { root, body, wheels, front, flames, exhaust, paint, tail, wr, aura };
}

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export function poseCar(c, dt, t) {
  const m = c.m, vf = c.fwdSpeed;
  m.root.position.set(c.pos.x, c.y, c.pos.z); m.root.rotation.y = c.h;
  let pt;
  if (c.onGround) { const tt = T_dot(c); pt = -Math.atan(c.q.slope * tt); } else pt = -Math.atan2(c.vy, Math.max(4, Math.abs(vf))) * 0.6;
  c.pitch = damp(c.pitch, pt, c.onGround ? 14 : 4, dt);
  c.roll = damp(c.roll, Math.max(-0.14, Math.min(0.14, (c.yawRate || 0) * vf * 0.0035 + (c.slip || 0) * 0.006)), 8, dt);
  m.root.rotation.x = c.pitch; m.root.rotation.z = c.roll;
  c.bobV += (-c.bob * 180 - c.bobV * 14) * dt; c.bob += c.bobV * dt; m.body.position.y = c.bob + (m.floats ? 0.12 + Math.sin(t * 3 + c.id) * 0.07 : 0);
  for (const w of m.wheels) w.rotation.x += vf * dt / m.wr;
  for (const p of m.front) p.rotation.y = damp(p.rotation.y, c.in.steer * 0.42, 12, dt);
  const over = c.overT > 0, nit = c.nitroT > 0 || over; for (const f of m.flames) { f.visible = nit; if (nit) f.scale.set(1, 0.8 + Math.random() * 0.8, 1); }
  m.tail.emissiveIntensity = c.in.thr < 0 ? 5 : 1.6;
  m.root.visible = c.alive && !(c.inv > 0 && !over && Math.floor(t * 14) % 2 === 0);
  m.aura.visible = over || c.inv > 0;
  if (m.aura.visible) { m.aura.material.color.setHex(over ? 0xffb020 : 0x4ab0ff); m.aura.material.opacity = over ? (c.overT < 1.5 && Math.floor(t * 8) % 2 ? 0.08 : 0.24) : 0.16; }
}
function T_dot(c) { return c._tdot ?? 1; }

