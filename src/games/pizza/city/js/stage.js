/**
 * Draws the city, the kart and everything that moves (three.js). From Trevor Banks's main.js, city.js and kart.js: the sky, the
 * chase camera that never goes inside a building, the light beam and ring. Every block of the city is one of a few instanced
 * meshes, so a school Chromebook draws it in a handful of calls. `stage.go` is the Dash being shown.
 */
import * as THREE from 'three';
import { AREAS } from './areas.js';
import { PALETTE, RAMP } from './blocks.js';
import { BOOST, worldOf } from './dash.js';
import { kartById, topperById } from './karts.js';
import { HELMET, PIZZA_BOX, WHEELS, carBody, kartBody, rivalBody, walkerBody } from './models.js';
import { DIRS, RING } from './world.js';

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler(), C = new THREE.Color(), V = new THREE.Vector3();
const at = (x, y, z, ry = 0, rx = 0, rz = 0, k = 1) => new THREE.Matrix4().compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(k, k, k));
const unit = new THREE.BoxGeometry(1, 1, 1);

/** A ramp one wide, one high and one long, going up towards +z, with its middle on the ground. */
function wedge() {
  const g = new THREE.BufferGeometry(), a = [-0.5, 0, -0.5], b = [0.5, 0, -0.5], c = [0.5, 0, 0.5], d = [-0.5, 0, 0.5], e = [0.5, 1, 0.5], f = [-0.5, 1, 0.5];
  g.setAttribute('position', new THREE.Float32BufferAttribute([a, f, e, a, e, b, d, c, e, d, e, f, a, d, f, b, e, c].flat(), 3));
  g.computeVertexNormals();
  return g;
}
function label(text, bg, fg, w, h) {
  const c = document.createElement('canvas');
  c.width = 64 * Math.max(1, Math.round((w / h) * 1));
  c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, c.width, 64);
  g.fillStyle = fg;
  g.font = `900 ${text.length > 2 ? 52 : 48}px "Trebuchet MS", Arial, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, c.width / 2, 35, c.width - 8);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/** A flat arrow pointing to +z, for the road guide and the zoom strips. */
function chevron() {
  const s = new THREE.Shape();
  s.moveTo(0, 0.6); s.lineTo(0.8, -0.2); s.lineTo(0.8, -0.65); s.lineTo(0, 0.12); s.lineTo(-0.8, -0.65); s.lineTo(-0.8, -0.2);
  const g = new THREE.ShapeGeometry(s);
  g.rotateX(Math.PI / 2);
  return g;
}

/** Blocks that are put somewhere new every frame. */
class Moving {
  constructor(scene, max, shadow = true) {
    this.max = max;
    this.mesh = new THREE.InstancedMesh(unit, new THREE.MeshLambertMaterial({ color: 0xffffff }), max);
    this.mesh.setColorAt(0, C.setHex(0xffffff));
    this.mesh.castShadow = shadow;
    this.mesh.frustumCulled = false;
    this.n = 0;
    scene.add(this.mesh);
  }
  start() { this.n = 0; }
  put(parent, boxes) {
    for (const [x, y, z, w, h, d, color] of boxes) {
      if (this.n >= this.max) return;
      M.compose(P.set(x, y, z), Q.identity(), S.set(w, h, d)).premultiply(parent);
      this.mesh.setMatrixAt(this.n, M);
      this.mesh.setColorAt(this.n++, C.setHex(color));
    }
  }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true; }
}

export class Stage {
  constructor(el) {
    this.el = el;
    this.touch = matchMedia('(pointer: coarse)').matches;
    this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.ratio = Math.min(window.devicePixelRatio || 1, this.touch ? 1.75 : 1.5);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    el.appendChild(this.renderer.domElement);
    this.canvas = this.renderer.domElement;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.1, 620);
    this.hemi = new THREE.HemisphereLight(0xf0f8ff, 0xb5b3a6, 2.1);
    this.sun = new THREE.DirectionalLight(0xfff4d6, 1.7);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    Object.assign(this.sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 150 });
    this.sun.shadow.bias = -0.0008;
    this.sun.shadow.normalBias = 0.04;
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.moving = new Moving(this.scene, 900);
    this.bits = new Moving(this.scene, 260, false);
    this.list = [];
    this.flying = [];
    this.city = null;
    this.area = -1;
    this.go = null;
    this.paused = false;
    this.time = 0;
    this.look = { kart: 'red', top: 'none' };
    this.input = () => ({ throttle: 0, steer: 0, drift: false });
    this.onFrame = () => {};
    this.wheel = 0;
    this.slow = 0;
    this.shake = 0;
    this.fixed();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    let last = performance.now();
    this.renderer.setAnimationLoop((now) => { const dt = Math.min((now - last) / 1000, 0.05); this.watch(now - last); last = now; this.frame(dt); });
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.camera.aspect = w / h;
    this.baseFov = w < h ? 74 : 60;
    this.camera.fov = this.baseFov;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  /** A slow device: fewer pixels first, then no shadows. */
  watch(ms) {
    if (document.hidden || ms > 400) return;
    this.slow = this.slow * 0.98 + ms * 0.02;
    this.seen = (this.seen ?? 0) + 1;
    if (this.seen < 150 || this.slow < 30) return;
    this.seen = 0;
    if (this.ratio > 1) { this.ratio = 1; this.renderer.setPixelRatio(1); this.resize(); } else if (this.sun.castShadow) this.sun.castShadow = false;
    else if (this.ratio > 0.75) { this.ratio = 0.75; this.renderer.setPixelRatio(0.75); this.resize(); }
  }

  /** What every area uses: the ring and beam at a stop, the road arrows, the ghost block. */
  fixed() {
    const glow = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, fog: false });
    this.stops = Array.from({ length: 4 }, () => {
      const g = new THREE.Group();
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 46, 12, 1, true), glow(0xffeb3b, 0.3));
      beam.position.y = 23;
      const ring = new THREE.Mesh(new THREE.RingGeometry(RING - 0.75, RING, 40), glow(0xffeb3b, 0.9));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.09;
      const disc = new THREE.Mesh(new THREE.CircleGeometry(RING - 0.75, 40), glow(0xffeb3b, 0.22));
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.08;
      g.add(beam, ring, disc);
      g.visible = false;
      this.scene.add(g);
      return { g, beam, ring, disc };
    });
    this.arrows = new THREE.InstancedMesh(chevron(), new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false }), 26);
    this.arrows.frustumCulled = false;
    this.scene.add(this.arrows);
    this.ghost = new THREE.Mesh(unit, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }));
    this.ghost.visible = false;
    this.scene.add(this.ghost);
  }

  /** Builds an area's meshes and throws the last one away. */
  show(area) {
    if (this.area === area) return;
    this.area = area;
    if (this.city) { this.scene.remove(this.city); this.city.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && o.geometry !== unit) o.geometry.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); }
    const w = worldOf(area), a = AREAS[area], city = this.city = new THREE.Group();
    const sky = document.createElement('canvas');
    sky.width = 4;
    sky.height = 256;
    const g = sky.getContext('2d'), grad = g.createLinearGradient(0, 0, 0, 256);
    a.sky.forEach((c, i) => grad.addColorStop([0, 0.6, 1][i], c));
    g.fillStyle = grad;
    g.fillRect(0, 0, 4, 256);
    this.scene.background?.dispose?.();
    this.scene.background = new THREE.CanvasTexture(sky);
    this.scene.background.colorSpace = THREE.SRGBColorSpace;
    this.scene.fog = new THREE.Fog(a.fog, 120, 330);
    this.sun.color.setHex(a.sun);
    this.sun.intensity = a.light;
    const many = (list, shadow) => {
      const m = new THREE.InstancedMesh(unit, new THREE.MeshLambertMaterial({ color: 0xffffff }), list.length);
      list.forEach(([x, y, z, bw, h, d, color], i) => { m.setMatrixAt(i, M.compose(P.set(x, y + h / 2, z), Q.identity(), S.set(bw, h, d))); m.setColorAt(i, C.setHex(color)); });
      m.castShadow = shadow;
      m.receiveShadow = true;
      m.frustumCulled = false;
      city.add(m);
      return m;
    };
    many(w.boxes.filter((b) => b[4] <= 0.4), false);
    many(w.boxes.filter((b) => b[4] > 0.4), true);
    for (const s of w.signs) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshBasicMaterial({ map: label(s.text, s.bg, s.fg, s.w, s.h) }));
      m.position.set(s.x, s.y, s.z);
      m.rotation.y = [0, Math.PI / 2, Math.PI, -Math.PI / 2][s.dir];
      city.add(m);
    }
    const ramps = new THREE.InstancedMesh(wedge(), new THREE.MeshLambertMaterial({ color: 0xffffff }), w.ramps.length);
    const flats = [];
    w.ramps.forEach((r, i) => {
      const [dx, dz] = DIRS[r.dir], ry = Math.atan2(dx, dz);
      ramps.setMatrixAt(i, M.compose(P.set(r.x, 0, r.z), Q.setFromEuler(E.set(0, ry, 0)), S.set(r.w, r.h, r.len)));
      ramps.setColorAt(i, C.setHex(i % 2 ? 0xff8a3d : 0xffc629));
      const tilt = -Math.atan2(r.h, r.len);
      for (const t of [-0.22, 0.2]) flats.push([r.x + dx * t * r.len, (t + 0.5) * r.h + 0.06, r.z + dz * t * r.len, ry, tilt, 1.3, 0xffffff]);
    });
    ramps.castShadow = ramps.receiveShadow = true;
    ramps.frustumCulled = false;
    city.add(ramps);
    for (const p of w.pads) { const [dx, dz] = DIRS[p.dir]; for (const t of [-1.4, 0, 1.4]) flats.push([p.x + dx * t, 0.07, p.z + dz * t, Math.atan2(dx, dz), 0, 1.7, 0x35e0ff]); }
    const marks = new THREE.InstancedMesh(chevron(), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), flats.length);
    flats.forEach(([x, y, z, ry, rx, k, color], i) => { marks.setMatrixAt(i, at(x, y, z, ry, rx, 0, k)); marks.setColorAt(i, C.setHex(color)); });
    marks.frustumCulled = false;
    city.add(marks);
    for (const p of w.patches) {
      const ice = p.kind === 'ice', m = new THREE.Mesh(new THREE.CircleGeometry(p.r, 9), new THREE.MeshLambertMaterial({ color: ice ? 0xc4f1ff : area === 3 ? 0x7a4a2c : 0x57b9ea, transparent: true, opacity: 0.92, emissive: ice ? 0x3d7f99 : 0 }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(p.x, 0.055, p.z);
      m.receiveShadow = true;
      city.add(m);
    }
    this.coinMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.55, 0.55, 0.16, 10).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xffc629, emissive: 0x7a4a00 }), w.coins.length);
    this.coinMesh.frustumCulled = false;
    this.coinMesh.visible = false;
    city.add(this.coinMesh);
    // The original's drifting clouds and giant pizza slice
    this.clouds = Array.from({ length: a.id === 'moon' ? 0 : 12 }, (_, i) => ({ x: ((i * 71) % 240) - 120, y: 40 + (i * 7) % 15, z: ((i * 113) % 240) - 120, k: 1 + (i % 3) * 0.3 }));
    this.cloudColour = a.id === 'dino' ? 0xfff0d6 : a.id === 'snow' ? 0xdfe3ff : 0xffffff;
    this.blockMesh = new THREE.InstancedMesh(unit, new THREE.MeshLambertMaterial({ color: 0xffffff }), 700);
    this.blockRamps = new THREE.InstancedMesh(wedge(), new THREE.MeshLambertMaterial({ color: 0xffa62b }), 200);
    for (const m of [this.blockMesh, this.blockRamps]) { m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; city.add(m); }
    if (a.id === 'moon') { const stars = new THREE.BufferGeometry(), pts = []; for (let i = 0; i < 500; i++) { const u = (i * 0.618) % 1 * Math.PI * 2, e = 0.08 + ((i * 0.377) % 1) * 1.3; pts.push(Math.cos(u) * Math.cos(e) * 420, Math.sin(e) * 420, Math.sin(u) * Math.cos(e) * 420); } stars.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); city.add(new THREE.Points(stars, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, fog: false }))); }
    this.scene.add(city);
  }

  /** Shows a go (or, with null, the menu's slow turn round an area). */
  play(go, area = go?.shift.area ?? 0) {
    this.show(area);
    this.go = go;
    this.list = [];
    this.flying = [];
    this.snap = true;
    this.ghost.visible = false;
    this.coinMesh.visible = !!go && go.mode !== 'free';
    this.drawBlocks(go?.blocks ?? null);
  }

  drawBlocks(blocks) {
    let n = 0, r = 0;
    for (const p of blocks?.pieces ?? []) {
      if (p.what < RAMP) { this.blockMesh.setMatrixAt(n, M.compose(P.set(p.x + 0.5, p.y + 0.5, p.z + 0.5), Q.identity(), S.setScalar(1))); this.blockMesh.setColorAt(n++, C.setHex(PALETTE[p.what][1])); } else if (r < 200) { const [dx, dz] = DIRS[p.what - RAMP]; this.blockRamps.setMatrixAt(r++, M.compose(P.set(p.x + 0.5, p.y, p.z + 0.5), Q.setFromEuler(E.set(0, Math.atan2(dx, dz), 0)), S.set(3, 1, 3))); }
    }
    this.blockMesh.count = n;
    this.blockRamps.count = r;
    this.blockMesh.instanceMatrix.needsUpdate = this.blockRamps.instanceMatrix.needsUpdate = true;
    if (this.blockMesh.instanceColor) this.blockMesh.instanceColor.needsUpdate = true;
  }

  /** A pointer's ray, for building. */
  ray(cx, cy) {
    V.set((cx / window.innerWidth) * 2 - 1, 1 - (cy / window.innerHeight) * 2, 0.5).unproject(this.camera).sub(this.camera.position).normalize();
    return { o: this.camera.position, d: V };
  }
  showGhost(p, remove = false) {
    this.ghost.visible = !!p;
    if (!p) return;
    const wide = p.what >= RAMP ? 3 : 1;
    this.ghost.position.set(p.x + 0.5, p.y + 0.5, p.z + 0.5);
    this.ghost.scale.set(wide + 0.04, 1.04, wide + 0.04);
    this.ghost.material.color.setHex(remove ? 0xff3333 : p.what >= RAMP ? 0xffa62b : PALETTE[p.what][1]);
  }

  /** A little picture of a kart, topper or rival (blocks), as a data address: drawn once on this same canvas's card. */
  photo(key, boxes, wheels = true) {
    this.photos ??= new Map();
    if (this.photos.has(key)) return this.photos.get(key);
    const n = 200, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50), rt = new THREE.WebGLRenderTarget(n, n, { samples: 4 });
    const all = wheels ? [...boxes, ...WHEELS.map(([x, z]) => [x, 0.32, z, 0.45, 0.64, 0.64, 0x212121])] : boxes;
    const m = new Moving(scene, all.length, false);
    m.put(new THREE.Matrix4(), all);
    m.end();
    let top = 0, low = 9, wide = 0;
    for (const [x, y, z, w, h, d] of all) { top = Math.max(top, y + h / 2); low = Math.min(low, y - h / 2); wide = Math.max(wide, Math.abs(x) + w / 2, Math.abs(z) + d / 2); }
    const mid = (top + low) / 2, far = Math.max(top - low, wide * 2.1) * 2.05;
    cam.position.set(far * 0.55, mid + far * 0.32, far * 0.77);
    cam.lookAt(0, mid, 0);
    const sun = new THREE.DirectionalLight(0xffffff, 2);
    sun.position.set(3, 6, 5);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x9a9ab0, 1.6), sun);
    this.renderer.setRenderTarget(rt);
    this.renderer.setClearColor(0, 0);
    this.renderer.clear();
    this.renderer.render(scene, cam);
    const px = new Uint8Array(n * n * 4);
    this.renderer.readRenderTargetPixels(rt, 0, 0, n, n, px);
    this.renderer.setRenderTarget(null);
    rt.dispose();
    m.mesh.material.dispose();
    m.mesh.dispose();
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d'), im = g.createImageData(n, n);
    // The picture comes out upside down and in straight light values.
    for (let y = 0; y < n; y++) for (let x = 0; x < n * 4; x++) { const v = px[(n - 1 - y) * n * 4 + x]; im.data[y * n * 4 + x] = x % 4 === 3 ? v : 255 * (v / 255) ** (1 / 2.2); }
    g.putImageData(im, 0, 0);
    this.photos.set(key, c.toDataURL());
    return this.photos.get(key);
  }

  // ---------------------------------------------------------------- bits that fly about

  burst(x, y, z, colours, n = 10, speed = 6, size = 0.22, life = 0.7) {
    if (this.still) n = Math.ceil(n / 3);
    for (let i = 0; i < n && this.list.length < 240; i++) {
      const a = Math.random() * Math.PI * 2, up = Math.random();
      this.list.push({ x, y, z, vx: Math.cos(a) * speed * (0.3 + Math.random() * 0.7), vy: 2 + up * speed, vz: Math.sin(a) * speed * (0.3 + Math.random() * 0.7), c: colours[i % colours.length], s: size * (0.6 + Math.random() * 0.8), t: life * (0.6 + Math.random() * 0.6), life });
    }
  }

  hear(type, d) {
    const k = this.go?.kart;
    if (!k) return;
    if (type === 'coin') this.burst(d.x, d.y, d.z, [0xffe14d, 0xfff6c2], 5, 4, 0.18, 0.4);
    else if (type === 'bump') { this.burst(k.x, k.y + 0.8, k.z, [0xffffff, 0xffc629, 0xff8a3d], d.hard ? 14 : 7, 6, 0.22, 0.5); this.shake = d.hard ? 0.5 : 0.2; } else if (type === 'splash') this.burst(k.x, 0.3, k.z, [0x8fdcff, 0xffffff], 16, 7, 0.26, 0.6);
    else if (type === 'land') { this.burst(k.x, k.y + 0.1, k.z, [0xe8e0d0, 0xffffff], 10, 6, 0.3, 0.5); this.squash = 1; } else if (type === 'deliver') {
      const [x, z] = d.house.door;
      this.flying.push({ from: [k.x, k.y + 1.4, k.z], to: [x, 0.6, z], t: 0 });
      this.burst(d.house.ring.x, 1, d.house.ring.z, [0xff5a5a, 0xffe14d, 0x5fd068, 0x4f9dff, 0xffffff], 26, 9, 0.3, 1.1);
    } else if (type === 'pickup') this.burst(k.x, 1.6, k.z, [0xffc93c, 0xe53935, 0xffffff], 12, 5, 0.24, 0.7);
  }

  // ---------------------------------------------------------------- every frame

  frame(dt) {
    if (!this.city) return;
    const go = this.go, busy = this.paused;
    if (!busy) this.time += dt;
    if (go && !busy) {
      const n = Math.max(1, Math.ceil(dt * 60 - 0.2)), input = this.input();
      this.last = input;
      if (!go.waiting) for (let i = 0; i < n; i++) go.step(input, dt / n);
    }
    this.onFrame(dt, busy);
    const t = this.time, mv = this.moving;
    mv.start();
    for (const c of this.clouds) { const x = ((c.x + t * 1.5 + 130) % 260) - 130; mv.put(at(x, c.y, c.z, 0, 0, 0, c.k), [[-3, 0, 0, 5, 2, 4, this.cloudColour], [0, 0.6, 0.6, 6, 3, 5, this.cloudColour], [3.6, -0.1, -0.4, 5, 2, 3.6, this.cloudColour]]); }
    const slice = worldOf(this.area).shop.slice, sm = at(slice.x, slice.y, slice.z, t * 0.8);
    mv.put(sm, [[0, 2.6, 0, 6, 0.9, 0.9, 0xc68642], [0, 1.7, 0, 5.2, 1, 0.6, 0xffc93c], [0, 0.7, 0, 4, 1, 0.6, 0xffc93c], [0, -0.3, 0, 2.8, 1, 0.6, 0xffc93c], [0, -1.3, 0, 1.6, 1, 0.6, 0xffc93c], [0, -2, 0, 0.7, 0.5, 0.6, 0xffc93c], [-1.3, 1.5, 0, 0.9, 0.9, 0.8, 0xd32f2f], [1.1, 1.2, 0, 0.9, 0.9, 0.8, 0xd32f2f], [-0.2, 0, 0, 0.9, 0.9, 0.8, 0xd32f2f]]);
    if (go) this.drawGo(go, dt, t, busy);
    else {
      for (const s of this.stops) s.g.visible = false;
      this.arrows.count = 0;
      const a = t * 0.07 + 0.6, wide = this.camera.aspect > 1 ? 1 : 1.25;
      this.camera.position.set(Math.cos(a) * 78 * wide, 40 * wide, Math.sin(a) * 78 * wide);
      this.camera.lookAt(0, -4, 0);
      this.sun.position.set(30, 60, 20);
      this.sun.target.position.set(0, 0, 0);
      if (this.camera.fov !== this.baseFov) { this.camera.fov = this.baseFov; this.camera.updateProjectionMatrix(); }
    }
    mv.end();
    this.bits.start();
    this.list = this.list.filter((b) => {
      if (!busy) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vy -= 16 * dt; if (b.y < 0.05) { b.y = 0.05; b.vy *= -0.4; } }
      if (b.t > 0) this.bits.put(at(b.x, b.y, b.z, b.t * 9, b.t * 7), [[0, 0, 0, b.s, b.s, b.s, b.c]]);
      return b.t > 0;
    });
    this.bits.end();
    this.renderer.render(this.scene, this.camera);
  }

  drawGo(go, dt, t, busy) {
    const k = go.kart, mv = this.moving, kart = kartById(this.look.kart), top = topperById(this.look.top);
    // The kart
    this.squash = Math.max(0, (this.squash ?? 0) - dt * 5);
    if (!busy) this.wheel += (k.speed * dt) / 0.32;
    const lean = -k.steer * Math.min(1, Math.abs(k.speed) / 18) * 0.12, pitch = k.air ? -Math.max(-0.35, Math.min(0.3, k.vy * 0.035)) : -Math.atan(k.slope || 0);
    const ground = at(k.x, k.y, k.z, k.heading + (k.drift ? k.drift * 0.22 : 0), pitch, lean);
    const body = ground.clone().multiply(M.makeTranslation(0, Math.abs(k.speed) > 1 && !k.air ? Math.sin(t * 34) * 0.02 : 0, 0)).multiply(new THREE.Matrix4().makeScale(1 + this.squash * 0.12, 1 - this.squash * 0.25, 1 + this.squash * 0.12));
    mv.put(body, (this.kartFor === kart.id ? this.kartBoxes : (this.kartFor = kart.id, this.kartBoxes = kartBody(kart))));
    if (top.blocks.length) mv.put(body.clone().multiply(at(...HELMET, top.spin ? t * 6 : 0)), top.blocks);
    WHEELS.forEach(([x, z], i) => mv.put(ground.clone().multiply(at(x, 0.32, z, i < 2 ? k.steer * 0.45 : 0, this.wheel)), [[0, 0, 0, 0.45, 0.64, 0.64, 0x212121], [x > 0 ? 0.16 : -0.16, 0, 0, 0.2, 0.36, 0.36, 0xd5dbe0]]));
    for (let i = 0; i < go.active.length; i++) mv.put(body.clone().multiply(at(Math.sin(t * 9 + i) * 0.03 * i, 1.25 + i * 0.26, -1.15, i * 0.15)), PIZZA_BOX);
    if (!busy) {
      const bx = k.x - Math.sin(k.heading) * 1.2, bz = k.z - Math.cos(k.heading) * 1.2;
      if (k.boost > 0 && this.list.length < 200) this.list.push({ x: bx, y: k.y + 0.5, z: bz, vx: -Math.sin(k.heading) * 5 + (Math.random() - 0.5) * 2, vy: 1.5, vz: -Math.cos(k.heading) * 5 + (Math.random() - 0.5) * 2, c: [0xff8a3d, 0xffe14d, 0xffffff][Math.floor(Math.random() * 3)], s: 0.36, t: 0.3 });
      if (k.drift && Math.random() < 0.8) this.list.push({ x: bx + Math.cos(k.heading) * k.drift * 0.8, y: k.y + 0.15, z: bz - Math.sin(k.heading) * k.drift * 0.8, vx: (Math.random() - 0.5) * 5, vy: 2 + Math.random() * 3, vz: (Math.random() - 0.5) * 5, c: k.charge > 1.5 ? 0xff7a1a : k.charge > 0.6 ? 0x35b6ff : 0xf2f2f2, s: k.charge > 0.6 ? 0.24 : 0.18, t: 0.35 });
    }
    // Traffic, the big walkers, the rival
    for (const c of go.cars) {
      const big = c.kind === 'dino' || c.kind === 'rover';
      c.boxes ??= big ? null : carBody(c, go.area.id);
      const y = go.under(c.x, c.z, 0).h;
      mv.put(at(c.x, y, c.z, c.heading), big ? walkerBody(c) : c.boxes);
      if (c.honk > 0.9) mv.put(at(c.x, y + (big ? 7.6 : 3), c.z, k.heading), [[0, 0.35, 0, 0.22, 0.6, 0.1, 0xff3b3b], [0, -0.15, 0, 0.22, 0.2, 0.1, 0xff3b3b]]);
    }
    if (go.rival) {
      const v = go.rival;
      this.rivalFor === go.shift.area || (this.rivalFor = go.shift.area, this.rivalBoxes = rivalBody(go.shift.area));
      mv.put(at(v.x, 0, v.z, v.heading + (v.flat > 0 ? Math.sin(t * 8) * 0.15 : 0)), this.rivalBoxes);
      if (v.has) mv.put(at(v.x - Math.sin(v.heading) * 1.4, 1.2, v.z - Math.cos(v.heading) * 1.4, v.heading), [[0, 0, 0, 0.9, 0.4, 0.9, 0xffffff]]);
    }
    this.flying = this.flying.filter((f) => {
      if (!busy) f.t += dt * 1.7;
      const u = Math.min(1, f.t), [a, b, c] = f.from, [x, y, z] = f.to;
      mv.put(at(a + (x - a) * u, b + (y - b) * u + Math.sin(u * Math.PI) * 3.4, c + (z - c) * u, u * 9), PIZZA_BOX);
      return f.t < 1.6;
    });
    // Coins
    if (this.coinMesh.visible) {
      go.coins.forEach((c, i) => this.coinMesh.setMatrixAt(i, at(c.x, c.y + Math.sin(t * 3 + i) * 0.1, c.z, t * 3 + i * 0.4, 0, 0, c.gone ? 0 : 1)));
      this.coinMesh.instanceMatrix.needsUpdate = true;
    }
    // Stops: a beam and ring for each house waiting (in its own colour), or the shop
    const goals = go.over() ? [] : go.goals(), beat = 1 + Math.sin(t * 5) * 0.05;
    this.stops.forEach((s, i) => {
      const g = goals[i];
      s.g.visible = !!g;
      if (!g) return;
      s.g.position.set(g.ring.x, 0, g.ring.z);
      const c = g.color ?? 0xffb300;
      for (const m of [s.beam, s.ring, s.disc]) m.material.color.setHex(c).offsetHSL(0, 0.1, 0);
      s.ring.scale.setScalar(beat);
      s.beam.visible = Math.hypot(k.x - g.ring.x, k.z - g.ring.z) > 6;
      const y = 7 + Math.sin(t * 3) * 0.6, m = at(g.ring.x, y, g.ring.z, t * 1.6);
      if (g.color) mv.put(m, [[0, 1.7, 0, 0.9, 1.8, 0.9, c], [0, 0.55, 0, 1.9, 0.5, 1.9, c], [0, 0.1, 0, 1.2, 0.5, 1.2, c], [0, -0.35, 0, 0.5, 0.5, 0.5, c]]);
      else mv.put(m, [[0, 1.4, 0, 2.6, 0.5, 0.5, 0xc68642], [0, 0.95, 0, 2.2, 0.5, 0.4, 0xffc93c], [0, 0.45, 0, 1.5, 0.5, 0.4, 0xffc93c], [0, -0.05, 0, 0.8, 0.5, 0.4, 0xffc93c], [0.4, 0.9, 0, 0.45, 0.45, 0.5, 0xd32f2f], [-0.35, 0.55, 0, 0.45, 0.45, 0.5, 0xd32f2f]]);
    });
    this.drawArrows(go, t);
    // The chase camera
    const build = this.building ? 1 : 0, quick = Math.min(1, Math.max(0, k.speed) / 18), back = build ? 13 : 8 + quick * 1.4, up = build ? 11 : 4.6, fx = Math.sin(k.heading), fz = Math.cos(k.heading);
    V.set(k.x - fx * back, k.y + up, k.z - fz * back);
    const clipped = !build && this.clip(go, k, V);
    if (this.snap) { this.camera.position.copy(V); this.snap = false; this.eye = new THREE.Vector3(k.x + fx * 4, k.y + 1.4, k.z + fz * 4); } else if (!busy) this.camera.position.lerp(V, 1 - Math.exp(-dt * (clipped ? 14 : 5.5)));
    this.eye.lerp(V.set(k.x + fx * 4, k.y * 0.8 + (build ? 0.5 : 1.4), k.z + fz * 4), busy ? 0 : 1 - Math.exp(-dt * 12));
    this.shake = Math.max(0, this.shake - dt * 1.6);
    if (this.shake && !this.still && !busy) this.camera.position.y += Math.sin(t * 60) * this.shake * 0.12;
    this.camera.lookAt(this.eye);
    const fov = this.baseFov + (k.boost > 0 && !this.still ? 10 * Math.min(1, k.boost / BOOST.small) : 0);
    if (Math.abs(this.camera.fov - fov) > 0.05) { this.camera.fov += (fov - this.camera.fov) * Math.min(1, dt * 6); this.camera.updateProjectionMatrix(); }
    this.sun.position.set(k.x + 26, 56, k.z + 18);
    this.sun.target.position.set(k.x + fx * 12, 0, k.z + fz * 12);
  }

  /** Moving arrows on the road to the nearest stop. */
  drawArrows(go, t) {
    let n = 0, left = ((t * 5) % 4) + 4;
    const pts = go.over() ? [] : go.guide, k = go.kart;
    for (let i = 1; i < pts.length && n < 26; i++) {
      const a = i === 1 ? { x: Math.abs(pts[1].x - pts[0].x) > 0.1 ? k.x : pts[0].x, z: Math.abs(pts[1].z - pts[0].z) > 0.1 ? k.z : pts[0].z } : pts[i - 1], b = pts[i], len = Math.hypot(b.x - a.x, b.z - a.z), ry = Math.atan2(b.x - a.x, b.z - a.z);
      for (; left < len && n < 26; left += 4) { const u = left / len; this.arrows.setMatrixAt(n++, at(a.x + (b.x - a.x) * u, 0.12, a.z + (b.z - a.z) * u, ry, 0, 0, 1.25)); }
      left -= len;
    }
    this.arrows.count = n;
    this.arrows.instanceMatrix.needsUpdate = true;
  }

  /** Stops the camera just before the first wall between it and the kart. */
  clip(go, k, to) {
    const y0 = k.y + 1.6, steps = 16;
    let x0 = k.x, yy = y0, z0 = k.z;
    for (let i = 1; i <= steps; i++) {
      const u = i / steps, x = k.x + (to.x - k.x) * u, y = y0 + (to.y - y0) * u, z = k.z + (to.z - k.z) * u;
      if (go.near.at(x, z).some((o) => y < o.h + 0.4 && x > o.minX - 0.4 && x < o.maxX + 0.4 && z > o.minZ - 0.4 && z < o.maxZ + 0.4)) { to.set(x0, Math.max(yy, k.y + 2.4), z0); return true; }
      x0 = x; yy = y; z0 = z;
    }
    return false;
  }
}
