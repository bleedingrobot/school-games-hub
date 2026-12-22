/**
 * What the pupil sees: the ground, everything standing on it, the saucers, torches, sparkles and the camera. It draws whichever Flight it is
 * given (js/sim.js) and turns its own quality down on a slow Chromebook. After Hover to Abduct's look by IsaacSuo (MIT).
 */
import * as THREE from 'three';
import { model } from './models.js';
import { HALF, ROAD_HALF, SEA, dice, groundAt, shore } from './places.js';
import { Craft, MATS } from './saucers.js';

const V = THREE.Vector3;
/** Best first: sharpness and shadows. */
const QUALITY = [{ ratio: 2, shadow: 2048 }, { ratio: 1.25, shadow: 1024 }, { ratio: 1, shadow: 1024 }, { ratio: 0.75, shadow: 0 }];
const KEEP = 'ssn-quality'; // This computer's, not the pupil's, so it isn't one of the saved saucer.* keys.
const SPAN = 200, TEX = 2048;

/** Light for the time of day: [sun colour, strength, sky light, ground light, strength, mist, exposure, sun from]. */
const SKIES = {
  day: { sun: 0xfff1d0, si: 2.7, sky: 0xdff2ff, gnd: 0x9ab07a, hi: 1.75, mist: 0xaee0f5, from: [0.45, 0.8, 0.35] },
  dusk: { sun: 0xffc890, si: 2.3, sky: 0xffd8e6, gnd: 0xa08ab0, hi: 1.9, mist: 0xf7b08a, from: [-0.75, 0.55, 0.3] },
  night: { sun: 0xaebcff, si: 1.5, sky: 0x8a98e8, gnd: 0x4a4a80, hi: 1.55, mist: 0x2a3068, from: [0.4, 0.8, -0.2] },
  space: { sun: 0xfff4e0, si: 2.7, sky: 0xc0c4ff, gnd: 0x7a70a0, hi: 1.25, mist: 0x1c1a3c, from: [0.6, 0.65, 0.35] },
};

function paint(f) {
  const { place, regions, road } = f, { ground: G } = place, c = document.createElement('canvas'), k = TEX / SPAN, r = dice(5);
  c.width = c.height = TEX;
  const g = c.getContext('2d'), at = (v) => (v + SPAN / 2) * k;
  const blob = (x, z, w, h, turn = 0) => { g.beginPath(); g.ellipse(at(x), at(z), w * k, h * k, turn, 0, 7); g.fill(); };
  g.fillStyle = G.a; g.fillRect(0, 0, TEX, TEX);
  g.fillStyle = G.b; g.globalAlpha = 0.55;
  for (let i = 0; i < 150; i++) blob((r() - 0.5) * SPAN, (r() - 0.5) * SPAN, 3 + r() * 9, 2 + r() * 6, r() * 3);
  g.globalAlpha = 1;
  if (place.sea) {
    for (const [off, col] of [[3.5, G.wet], [1.2, G.wet], [-400, G.wet]]) { g.fillStyle = col; g.globalAlpha = off === 3.5 ? 0.5 : 1; g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 100; i++) { const x = (i / 100 - 0.5) * SPAN; g.lineTo((i / 100) * TEX, at(shore(x) + Math.max(off, -20))); } g.lineTo(TEX, 0); g.fill(); }
    g.globalAlpha = 1;
  }
  for (const q of regions) {
    const w = q.hw * 2 * k, h = q.hd * 2 * k;
    if (q.type === 'crater') { g.fillStyle = G.edge; blob(q.x, q.z, q.r * 1.12, q.r * 1.12); g.fillStyle = G.crater; blob(q.x, q.z, q.r, q.r); g.fillStyle = '#00000018'; blob(q.x + q.r * 0.12, q.z + q.r * 0.12, q.r * 0.7, q.r * 0.7); continue; }
    if (q.type === 'water') { g.fillStyle = G.edge; blob(q.x, q.z, q.hw + 0.7, q.hd + 0.7); g.fillStyle = G.water; blob(q.x, q.z, q.hw, q.hd); g.strokeStyle = '#ffffffaa'; g.lineWidth = 0.18 * k; for (let i = 0; i < 7; i++) { const x = at(q.x + (r() - 0.5) * q.hw), z = at(q.z + (r() - 0.5) * q.hd); g.beginPath(); g.moveTo(x, z); g.lineTo(x + (1 + r() * 2) * k, z); g.stroke(); } continue; }
    g.fillStyle = G[q.type] ?? G.b;
    g.beginPath(); g.roundRect(at(q.x) - w / 2, at(q.z) - h / 2, w, h, 1.2 * k); g.fill();
    if (q.type === 'field') { g.strokeStyle = '#7a4a2030'; g.lineWidth = 0.4 * k; for (let z = -q.hd + 0.7; z < q.hd; z += 1.45) { g.beginPath(); g.moveTo(at(q.x - q.hw + 0.5), at(q.z + z)); g.lineTo(at(q.x + q.hw - 0.5), at(q.z + z)); g.stroke(); } }
    if (q.type === 'plaza') { g.strokeStyle = '#00000014'; g.lineWidth = 0.12 * k; for (let v = -q.hw; v < q.hw; v += 2) { g.beginPath(); g.moveTo(at(q.x + v), at(q.z - q.hd)); g.lineTo(at(q.x + v), at(q.z + q.hd)); g.stroke(); } for (let v = -q.hd; v < q.hd; v += 2) { g.beginPath(); g.moveTo(at(q.x - q.hw), at(q.z + v)); g.lineTo(at(q.x + q.hw), at(q.z + v)); g.stroke(); } }
  }
  if (road) {
    const line = () => { g.beginPath(); road.nodes.forEach((n, i) => g[i ? 'lineTo' : 'moveTo'](at(n.x), at(n.z))); g.closePath(); g.stroke(); };
    g.lineJoin = 'round';
    g.strokeStyle = G.edge; g.lineWidth = (ROAD_HALF * 2 + 1.1) * k; line();
    g.strokeStyle = G.road; g.lineWidth = ROAD_HALF * 2 * k; line();
    g.strokeStyle = G.line; g.lineWidth = 0.22 * k; g.setLineDash([1.8 * k, 1.8 * k]); line(); g.setLineDash([]);
  }
  // The flying ground fades into the land beyond.
  g.strokeStyle = G.far; for (let i = 0; i < 12; i++) { g.globalAlpha = 0.22; g.lineWidth = (SPAN / 2 - HALF - 1 + i * 0.5) * 2 * k * (1 - i / 16); g.strokeRect(0, 0, TEX, TEX); }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const dot = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), a = g.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, '#fff'); a.addColorStop(0.55, '#ffffffd0'); a.addColorStop(1, '#ffffff00'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };

const BITS = 320;
/** Puffs, sparkles and confetti: one cloud of points. */
class Bits {
  constructor(scene, map) {
    this.list = Array.from({ length: BITS }, () => ({ life: 0 })); this.next = 0;
    const g = this.geo = new THREE.BufferGeometry();
    for (const [k, n] of [['position', 3], ['color', 4], ['size', 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(BITS * n), n).setUsage(THREE.DynamicDrawUsage));
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: map }, scale: { value: 500 } }, vertexShader: 'attribute vec4 color; attribute float size; uniform float scale; varying vec4 c; void main(){ c = color; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * scale / -p.z; gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform sampler2D map; varying vec4 c; void main(){ gl_FragColor = c * texture2D(map, gl_PointCoord); if (gl_FragColor.a < 0.02) discard; }' });
    this.mesh = new THREE.Points(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 7; scene.add(this.mesh);
    this.c = new THREE.Color();
  }
  add(x, y, z, vx, vy, vz, color, size, life, fall = 0, grow = 0) { const b = this.list[this.next = (this.next + 1) % BITS]; this.c.set(color).convertLinearToSRGB(); Object.assign(b, { x, y, z, vx, vy, vz, r: this.c.r, g: this.c.g, b: this.c.b, size, life, full: life, fall, grow }); }
  step(dt) {
    const { position: p, color: c, size: s } = this.geo.attributes;
    this.list.forEach((b, i) => {
      if (b.life <= 0) { s.array[i] = 0; return; }
      b.life -= dt; b.vy -= b.fall * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.size += b.grow * dt;
      p.setXYZ(i, b.x, b.y, b.z); c.setXYZW(i, b.r, b.g, b.b, Math.max(0, Math.min(1, (b.life / b.full) * 1.6))); s.array[i] = b.size;
    });
    p.needsUpdate = c.needsUpdate = s.needsUpdate = true;
  }
}
const rr = (a, b) => a + (b - a) * Math.random();
const CONFETTI = ['#ff5a7a', '#ffd84a', '#5ac8ff', '#7ae06a', '#c88aff'];
const m4 = new THREE.Matrix4(), sc = new V(), pt = new V();

export class Stage {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.NeutralToneMapping;
    r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene(); this.scene.fog = new THREE.Fog(0, 60, 170); this.scene.background = new THREE.Color();
    this.camera = new THREE.PerspectiveCamera(42, 1, 1, 420);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    const sun = this.sun = new THREE.DirectionalLight(0xffffff, 2);
    Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 1, far: 170 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06;
    this.scene.add(this.hemi, sun, sun.target);
    this.dot = dot();
    this.bits = new Bits(this.scene, this.dot);
    this.cam = { pos: new V(), look: new V(), up: 0, snap: true };
    this.flight = null; this.view = 'menu'; this.t = 0; this.slow = 0; this.seen = 0; this.still = false; this.arrow = null;
    let q = 0;
    try { q = Number(localStorage.getItem(KEEP)) || 0; } catch { /* Best quality. */ }
    this.setQuality(Math.min(QUALITY.length - 1, q));
    addEventListener('resize', () => this.resize());
  }
  setQuality(n) {
    this.level = n;
    const { shadow } = QUALITY[n], { sun } = this, on = shadow > 0;
    if (this.renderer.shadowMap.enabled !== on) { this.renderer.shadowMap.enabled = on; this.scene.traverse((o) => { for (const m of [o.material].flat()) if (m) m.needsUpdate = true; }); }
    sun.castShadow = on;
    if (on && sun.shadow.mapSize.x !== shadow) { sun.shadow.mapSize.set(shadow, shadow); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    this.resize();
  }
  /** Called with each frame's length while flying: two slow seconds turn the quality down a step. */
  tune(ms) {
    if (ms > 250) return; // Coming back to the tab.
    this.seen++; this.slow += ms > 27 ? 1 : 0;
    if (this.seen < 90) return;
    if (this.slow > 55 && this.level < QUALITY.length - 1) { this.setQuality(this.level + 1); try { localStorage.setItem(KEEP, String(this.level)); } catch { /* Tried again next time. */ } }
    this.seen = 0; this.slow = 0;
  }
  resize() {
    const w = innerWidth || 1, h = innerHeight || 1, ratio = Math.min(devicePixelRatio || 1, QUALITY[this.level].ratio), { camera } = this;
    this.renderer.setPixelRatio(ratio); this.renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // In the workshop the lists cover the left (or the bottom, on a tall screen): the saucer hovers in what is left.
    if (this.view === 'show') camera.setViewOffset(w, h, w / h > 1.17 ? -w * 0.24 : 0, w / h > 1.17 ? 0 : h * 0.2, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    this.bits.mat.uniforms.scale.value = (h * ratio) / (2 * Math.tan((camera.fov * Math.PI) / 360));
  }

  clear() {
    if (!this.world) return;
    this.scene.remove(this.world); this.world.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (o.userData.own) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } });
    for (const c of this.crafts) c.dispose();
    this.world = this.flight = null;
  }
  /** view: 'fly', 'menu' (the saucer busy by itself) or 'show' (close up). look: the pupil's { ship, beam, rainbow, hat }. */
  setFlight(f, view, sky, look) {
    this.clear();
    Object.assign(this, { flight: f, view, world: new THREE.Group(), night: sky === 'night' || !!f.place.space, seaTop: null, pools: [] });
    this.scene.add(this.world);
    const s = SKIES[f.place.space ? 'space' : sky] ?? SKIES.day, { fog } = this.scene;
    this.sun.color.setHex(s.sun); this.sun.intensity = s.si * (f.place.snow && sky === 'day' ? 0.72 : 1); this.hemi.color.setHex(s.sky); this.hemi.groundColor.setHex(s.gnd); this.hemi.intensity = s.hi * (f.place.snow && sky === 'day' ? 0.85 : 1);
    fog.color.setHex(s.mist); this.scene.background.setHex(s.mist); this.from = new V(...s.from).normalize();
    this.ground(f); this.plant(f);
    this.crafts = f.saucers.map((x) => new Craft(this.scene, x === f.you ? look : { rival: x.key }));
    this.lights = [];
    this.cam.snap = true; this.cam.up = 0;
    this.resize();
  }
  ground(f) {
    const g = new THREE.PlaneGeometry(SPAN, SPAN, 90, 90).rotateX(-Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, groundAt(f.place, p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    const land = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: paint(f) }));
    const far = new THREE.Mesh(new THREE.PlaneGeometry(800, 800).rotateX(-Math.PI / 2).translate(0, -1.6, 0), new THREE.MeshLambertMaterial({ color: f.place.ground.far }));
    land.receiveShadow = true; land.userData.own = far.userData.own = true;
    this.world.add(land, far);
    if (!f.place.sea) return;
    const c = document.createElement('canvas'), r = dice(9); c.width = c.height = 256;
    const x = c.getContext('2d'); x.fillStyle = f.place.ground.water; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#ffffff66'; x.lineCap = 'round'; x.lineWidth = 4;
    for (let i = 0; i < 9; i++) { const a = 20 + r() * 180, b = 14 + i * 26; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 14, b - 9, a + 28, b); x.quadraticCurveTo(a + 42, b + 9, a + 54, b); x.stroke(); }
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(34, 20);
    this.seaTop = new THREE.Mesh(new THREE.PlaneGeometry(700, 400).rotateX(-Math.PI / 2).translate(0, SEA, -182), new THREE.MeshLambertMaterial({ map, transparent: true, opacity: 0.86 }));
    this.seaTop.userData.own = true; this.seaTop.receiveShadow = true;
    this.world.add(this.seaTop);
  }
  /** Every prop, as one instanced mesh for each model and material. */
  plant(f) {
    const by = new Map();
    for (const p of f.props) (by.get(p.model) ?? by.set(p.model, []).get(p.model)).push(p);
    this.sets = [];
    for (const [name, props] of by) {
      const meshes = model(name).parts.map((part) => {
        const m = new THREE.InstancedMesh(part.geometry, MATS[part.mat], props.length);
        m.frustumCulled = false; m.castShadow = !props[0].def.scenery && part.mat !== 'Glow'; m.receiveShadow = part.mat === 'Pal' && !props[0].def.scenery;
        this.world.add(m);
        return m;
      });
      this.sets.push({ props, meshes });
      for (const p of props) p.dirty = true;
    }
    const lamps = this.night ? f.props.filter((p) => p.pool) : [];
    if (lamps.length) {
      const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: this.dot, color: 0xffc860, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }), lamps.length);
      m.frustumCulled = false; m.renderOrder = 1; this.world.add(m); this.pools = { mesh: m, lamps };
    } else this.pools = null;
  }
  torches(f) {
    while (this.lights.length < f.torches.length) {
      const l = f.torches[this.lights.length], mat = (o) => new THREE.MeshBasicMaterial({ color: 0xffe070, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false });
      const disc = new THREE.Mesh(new THREE.CircleGeometry(l.r, 40).rotateX(-Math.PI / 2), mat(0.4)), rim = new THREE.Mesh(new THREE.RingGeometry(l.r - 0.35, l.r, 40).rotateX(-Math.PI / 2), mat(0.9)), cone = new THREE.Mesh(new THREE.CylinderGeometry(0.5, l.r, 34, 28, 1, true).translate(0, 17, 0), mat(0.13));
      for (const m of [disc, rim, cone]) { m.userData.own = true; m.renderOrder = 4; this.world.add(m); }
      disc.material.depthTest = rim.material.depthTest = false;
      this.lights.push({ disc, rim, cone });
    }
    f.torches.forEach((l, i) => { const o = this.lights[i], y = f.floor(l.x, l.z) + 0.12; for (const m of [o.disc, o.rim, o.cone]) { m.position.set(l.x, y, l.z); m.material.color.setHex(l.on ? 0xff5a3a : 0xffe070); } });
  }

  // -------------------------------------------------------------- sparkles
  puff(x, y, z, n = 8, color = '#fff6e0', size = 1.4) { for (let i = 0; i < n; i++) { const a = rr(0, 6.28), s = rr(1.5, 4.5); this.bits.add(x, y + 0.3, z, Math.cos(a) * s, rr(0.6, 2.4), Math.sin(a) * s, color, rr(0.6, 1.2) * size, rr(0.4, 0.8), 1, 1.2); } }
  sparkle(p, n, color) { for (let i = 0; i < n; i++) { const a = rr(0, 6.28), s = rr(2, 6); this.bits.add(p.x, p.y - 1, p.z, Math.cos(a) * s, rr(-1, 5), Math.sin(a) * s, color ?? CONFETTI[i % 5], rr(0.35, 0.7), rr(0.5, 0.9), 7); } }
  party(n = 26) { const { you } = this.flight; for (let i = 0; i < n; i++) this.bits.add(you.pos.x + rr(-14, 14), you.pos.y + rr(4, 12), you.pos.z + rr(-10, 8), rr(-1, 1), rr(-2, 1), rr(-1, 1), CONFETTI[i % 5], rr(0.5, 0.9), rr(1.4, 2.4), 2.5); }

  /** After the flight's own steps: moves everything to where it now is. */
  step(dt) {
    const { flight: f, bits } = this;
    if (!f) return;
    this.t += dt;
    for (const { props, meshes } of this.sets) {
      let any = false;
      props.forEach((p, i) => {
        if (!p.dirty) return;
        p.dirty = false; any = true;
        const q = p.sq > 0 ? 0.32 * Math.sin((p.sq / 0.7) * Math.PI) * p.sq / 0.7 : 0;
        sc.set(p.scale * (1 + q * 0.6), p.scale * (1 - q), p.scale * (1 + q * 0.6));
        m4.compose(p.pos, p.quat, sc);
        for (const m of meshes) m.setMatrixAt(i, m4);
      });
      if (any) for (const m of meshes) m.instanceMatrix.needsUpdate = true;
    }
    if (this.pools) { this.pools.lamps.forEach((p, i) => { const on = p.state === 'idle' && !p.fell ? 1 : 0; m4.makeScale(on, on, on).setPosition(p.pos.x, p.pos.y + 0.25, p.pos.z); this.pools.mesh.setMatrixAt(i, m4); }); this.pools.mesh.instanceMatrix.needsUpdate = true; }
    if (this.seaTop) { const { map } = this.seaTop.material; map.offset.set(Math.sin(this.t * 0.25) * 0.12, this.t * 0.03); }
    this.torches(f);
    f.saucers.forEach((s, i) => {
      this.crafts[i].pose(s, f, dt, this.t + i * 2);
      if (s.ready && Math.random() < dt * 22) { const a = rr(0, 6.28), d = Math.sqrt(Math.random()) * f.reach(s); bits.add(s.pos.x + Math.cos(a) * d, f.floor(s.pos.x, s.pos.z) + 0.3, s.pos.z + Math.sin(a) * d, -Math.cos(a) * d * 0.7, rr(6, 10), -Math.sin(a) * d * 0.7, this.crafts[i].color, 0.32, 1); }
      if (s.jam > 0 && Math.random() < dt * 24) this.sparkle(s.pos, 1, '#ffe45a');
    });
    for (const p of f.birds) if (p.kind === 'golden' && Math.random() < dt * 5) this.sparkle(p.pos, 1, '#ffd84a');
    for (const p of f.walkers) if (p.flees && p.state === 'idle' && Math.random() < dt * 6) bits.add(p.pos.x + rr(-1, 1), p.pos.y + rr(0.4, 2), p.pos.z + rr(-1, 1), 0, 1.4, 0, '#ffe45a', 0.42, 0.7);
    if (f.place.snow && !this.still && Math.random() < dt * 24) bits.add(f.you.pos.x + rr(-26, 26), 18, f.you.pos.z + rr(-24, 18), rr(-1, 1), -4, rr(-0.5, 0.5), '#ffffff', 0.26, 4.6);
    bits.step(dt);
    this.follow(f, dt);
  }
  follow(f, dt) {
    const { you } = f, { cam, camera } = this, tall = camera.aspect < 1, snap = cam.snap;
    cam.snap = false;
    if (this.view === 'show') { const a = this.still ? 0.4 : this.t * 0.35, d = tall ? 21 : 12.5; camera.position.set(you.pos.x + Math.sin(a) * d, you.pos.y + d * 0.37, you.pos.z + Math.cos(a) * d); camera.lookAt(you.pos.x, you.pos.y + 0.6, you.pos.z); this.sunAt(you.pos); this.fog(d); return; }
    // The camera lifts a little over tall things, so a roof never hides the saucer.
    let high = 0;
    for (const p of f.solids) if (p.h > 5 && p.state === 'idle' && Math.abs(p.pos.x - you.pos.x) < p.r + 4 && p.pos.z - you.pos.z > -2 && p.pos.z - you.pos.z < 15) high = Math.max(high, p.h - 4);
    cam.up += (Math.min(6, high) - cam.up) * Math.min(1, dt * 1.6);
    const wide = tall ? 1.6 : 1, up = (27 + cam.up) * wide, back = (27 - cam.up * 0.7) * wide;
    pt.set(you.pos.x + you.vel.x * 0.16, HALF_UP, you.pos.z + you.vel.z * 0.16 - 1.5);
    if (snap) cam.look.copy(pt); else cam.look.lerp(pt, Math.min(1, dt * 5));
    const shake = this.still ? 0 : f.shake * f.shake * 1.3;
    camera.position.set(cam.look.x + rr(-shake, shake), cam.look.y + up + rr(-shake, shake), cam.look.z + back);
    camera.lookAt(cam.look);
    this.sunAt(cam.look);
    this.fog(Math.hypot(up, back));
  }
  fog(d) { this.scene.fog.near = d + 32; this.scene.fog.far = d + 125; }
  sunAt(p) { const s = 88 / 1024; this.sun.target.position.set(Math.round(p.x / s) * s, 0, Math.round((p.z - 6) / s) * s); this.sun.position.copy(this.sun.target.position).addScaledVector(this.from, 90); }
  /** Where a point in the world is on the screen: { x, y, on }. */
  see(p) { pt.copy(p).project(this.camera); return { x: ((pt.x + 1) / 2) * innerWidth, y: ((1 - pt.y) / 2) * innerHeight, on: pt.z < 1 && Math.abs(pt.x) < 0.94 && Math.abs(pt.y) < 0.9 }; }
  draw() { this.renderer.render(this.scene, this.camera); }
}
const HALF_UP = 5;
