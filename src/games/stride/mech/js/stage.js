/**
 * What the pupil sees: the place (js/world.js), the mechs (js/robots.js), lasers, rockets, sparks and the camera. It draws whichever Battle it
 * is given (js/sim.js) and turns its own quality down on a slow Chromebook. After Iron Stride's look by Ron Sissons (MIT).
 */
import * as THREE from 'three';
import { ball, box, cyl, glow, join, ring } from './kit.js';
import { ROBOTS } from './missions.js';
import { Rig } from './robots.js';
import { HOLD_R, middle } from './sim.js';
import { PAL, SHINE, skyOf, skyTexture, worldOf } from './world.js';

const V = THREE.Vector3;
/** Best first: sharpness and shadows. */
const QUALITY = [{ ratio: 2, shadow: 2048 }, { ratio: 1.25, shadow: 1024 }, { ratio: 1, shadow: 1024 }, { ratio: 0.75, shadow: 0 }];
const KEEP = 'isd-quality'; // This computer's, not the pupil's, so it isn't one of the saved stride.* keys.
const rr = (a, b) => a + (b - a) * Math.random();
const CONFETTI = ['#ff5a7a', '#ffd84a', '#5ac8ff', '#7ae06a', '#c88aff'], RAINBOW = CONFETTI.map((c) => new THREE.Color(c));
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), sc = new V(), pt = new V(), p2 = new V(), dir = new V(), FWD = new V(0, 0, 1);

const dot = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), a = g.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, '#fff'); a.addColorStop(0.5, '#ffffffd0'); a.addColorStop(1, '#ffffff00'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };

const BITS = 520;
/** Puffs, sparks and confetti: one cloud of points. */
class Bits {
  constructor(scene, map) {
    this.list = Array.from({ length: BITS }, () => ({ life: 0 })); this.next = 0;
    const g = this.geo = new THREE.BufferGeometry();
    for (const [k, n] of [['position', 3], ['color', 4], ['size', 1]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(BITS * n), n).setUsage(THREE.DynamicDrawUsage));
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: map }, scale: { value: 500 } }, vertexShader: 'attribute vec4 color; attribute float size; uniform float scale; varying vec4 c; void main(){ c = color; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_PointSize = min(size * scale / -p.z, 240.0); gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform sampler2D map; varying vec4 c; void main(){ gl_FragColor = c * texture2D(map, gl_PointCoord); if (gl_FragColor.a < 0.02) discard; }' });
    this.mesh = new THREE.Points(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 7; scene.add(this.mesh);
    this.c = new THREE.Color();
  }
  add(x, y, z, vx, vy, vz, color, size, life, fall = 0, grow = 0) { const b = this.list[this.next = (this.next + 1) % BITS]; this.c.set(color).convertLinearToSRGB(); Object.assign(b, { x, y, z, vx, vy, vz, r: this.c.r, g: this.c.g, b: this.c.b, size, life, full: life, fall, grow }); }
  clear() { for (const b of this.list) b.life = 0; }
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

/** A ring lying on the ground, however hilly: a strip whose corners follow the land. */
class Loop {
  constructor(scene, color, wide, inner = 0) {
    this.wide = wide; this.inner = inner; this.n = 64;
    const g = this.geo = new THREE.BufferGeometry(), idx = [];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((this.n + 1) * 6), 3).setUsage(THREE.DynamicDrawUsage));
    for (let i = 0; i < this.n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 3; scene.add(this.mesh);
  }
  set(land, x, z, r, fill = false) {
    const p = this.geo.attributes.position;
    for (let i = 0; i <= this.n; i++) { const a = (i / this.n) * 6.28319, c = Math.cos(a), s = Math.sin(a); [fill ? 0 : Math.max(0, r - this.wide), r].forEach((q, k) => p.setXYZ(i * 2 + k, x + c * q, Math.max(0, land.ground(x + c * q, z + s * q)) + 0.45, z + s * q)); }
    p.needsUpdate = true; this.mesh.visible = true;
  }
}

/** Up to n copies of a small model, put where they are wanted each frame. */
class Flock {
  constructor(scene, list, n, mat) { this.n = n; this.meshes = (Array.isArray(list) ? join(list).parts : [{ geometry: list }]).map((p) => { const m = new THREE.InstancedMesh(p.geometry, mat ?? (p.mat === 'Glow' ? SHINE : PAL), n); m.frustumCulled = false; scene.add(m); return m; }); this.i = 0; }
  start() { this.i = 0; }
  put(x, y, z, q, sx, sy = sx, sz = sx) { if (this.i >= this.n) return; m4.compose(pt.set(x, y, z), q, sc.set(sx, sy, sz)); for (const m of this.meshes) m.setMatrixAt(this.i, m4); this.i++; }
  done() { for (const m of this.meshes) { m.count = this.i; m.visible = this.i > 0; m.instanceMatrix.needsUpdate = true; } }
}
/** A beam of light that fades away upwards. */
function shaft(r, h) {
  const g = new THREE.CylinderGeometry(r, r, h, 16, 1, true).translate(0, h / 2, 0), p = g.attributes.position, c = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) c.set([1, 1, 1, p.getY(i) > h / 2 ? 0 : 1], i * 4);
  g.setAttribute('color', new THREE.BufferAttribute(c, 4));
  return g;
}
const BEAMS = { armor: 0x5dff8a, ammo: 0xffb43a, cool: 0x5ad0ff, core: 0xc88aff };
const ITEMS = {
  armor: [box('#2f7a4a', 0, -1.2, 0, 2.6, 2.4, 2.6), glow(box('#c8ffd8', 0, -0.9, 1.32, 0.5, 1.7, 0.1)), glow(box('#c8ffd8', 0, -0.3, 1.32, 1.7, 0.5, 0.1)), glow(box('#c8ffd8', 0, -0.9, -1.42, 0.5, 1.7, 0.1)), glow(box('#c8ffd8', 0, -0.3, -1.42, 1.7, 0.5, 0.1))],
  ammo: [box('#5a5f6a', 0, -1.3, 0, 3, 1.4, 2.2), ...[-0.9, 0, 0.9].flatMap((x) => [cyl('#ff8a2a', x, -0.4, 0, 0.36, 0.36, 1.3, 8), cyl('#fff2d8', x, 0.9, 0, 0.36, 0.03, 0.7, 8)])],
  cool: [cyl('#3a8ad0', 0, -1.4, 0, 1.1, 1.1, 2.4, 12), cyl('#e8f8ff', 0, 1, 0, 0.7, 0.5, 0.6, 12), glow(ring('#c8f4ff', 0, -0.2, 0, 1.14, 0.16, [Math.PI / 2], 16))],
  core: [cyl('#4a4f6a', 0, -1.7, 0, 1.2, 1.2, 0.6, 10), cyl('#4a4f6a', 0, 1.1, 0, 1.2, 1.2, 0.6, 10), glow(cyl('#d8a8ff', 0, -1.1, 0, 0.9, 0.9, 2.2, 10)), cyl('#ffd23f', 0, 1.7, 0, 0.5, 0.5, 0.4, 8)],
};
const COG = [ring('#ffc928', 0, 0, 0, 1.3, 0.42, [0], 16), ...Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 6.283; return ball('#ffdf6a', Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0, 0.42, [1, 1, 0.8], 0); }), glow(ball('#fff6c2', 0, 0, 0, 0.5))];

export class Stage {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), { scene } = Object.assign(this, { scene: new THREE.Scene() });
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.95;
    r.shadowMap.type = THREE.PCFShadowMap;
    scene.fog = new THREE.Fog(0, 120, 420);
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.8, 1400);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    const sun = this.sun = new THREE.DirectionalLight(0xffffff, 2);
    Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 320 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.25;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false })); this.sky.renderOrder = -1; this.skies = new Map();
    scene.add(this.hemi, sun, sun.target, this.sky);
    this.dot = dot(); this.bits = new Bits(scene, this.dot);
    const light = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false });
    const fade = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, vertexColors: true, fog: false, toneMapped: false }), ray = shaft(1, 1);
    this.items = Object.fromEntries(Object.entries(ITEMS).map(([k, list]) => [k, { model: new Flock(scene, list, 12), beam: new Flock(scene, ray, 12, fade(BEAMS[k], 0.62)) }]));
    this.cogs = new Flock(scene, COG, 5);
    this.shots = new Flock(scene, [glow(ball('#ff5a2a', 0, 0, 0, 0.55, [1, 1, 3])), glow(ball('#ffe9a0', 0, 0, 0.4, 0.34, [1, 1, 3]))], 80);
    this.rockets = new Flock(scene, [cyl('#e8ecf2', 0, -0.8, 0, 0.28, 0.28, 1.6, 7, [Math.PI / 2]), cyl('#ff5a3a', 0, 0.4, 0.9, 0.28, 0.02, 0.6, 7, [Math.PI / 2]), glow(ball('#ffd23a', 0, 0, -1.1, 0.4, [1, 1, 1.6]))], 40);
    this.junk = new Flock(scene, [box('#ffffff', 0, -0.5, 0, 1, 1, 1)], 70, new THREE.MeshLambertMaterial()); this.scraps = [];
    this.beams = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 6, 1).rotateX(Math.PI / 2).translate(0, 0, 0.5), light(0xffffff, 0.9)); m.frustumCulled = false; m.visible = false; m.life = 0; m.renderOrder = 6; scene.add(m); return m; });
    this.flashes = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), light(0xfff0b0, 0.9)); m.visible = false; m.life = 0; scene.add(m); return m; });
    this.goalBeam = new THREE.Mesh(shaft(3.4, 190), fade(0xffd21f, 0.6)); this.goalBeam.visible = false; scene.add(this.goalBeam);
    this.hold = new Loop(scene, 0xffe45a, 1.6); this.warn = new Loop(scene, 0xff3a2a, 1.6); this.waves = [new Loop(scene, 0xfff0c0, 3), new Loop(scene, 0xfff0c0, 3)];
    this.cam = { shake: new V() };
    this.rigs = new Map(); this.battle = null; this.view = 'menu'; this.t = 0; this.slow = 0; this.seen = 0; this.still = false; this.model = null;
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
  /** Called with each frame's length while playing: two slow seconds turn the quality down a step. */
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
    camera.aspect = w / h; camera.fov = w / h < 0.8 ? 74 : 58;
    // In the workshop the lists cover the left (or the bottom, on a tall screen): the mech stands in what is left.
    if (this.view === 'show') camera.setViewOffset(w, h, w / h > 1.17 ? -w * 0.24 : 0, w / h > 1.17 ? 0 : h * 0.2, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    this.bits.mat.uniforms.scale.value = (h * ratio) / (2 * Math.tan((camera.fov * Math.PI) / 360));
  }

  clear() {
    if (this.world) this.scene.remove(this.world.group);
    for (const r of this.rigs.values()) r.dispose();
    this.rigs.clear(); this.model?.dispose(); this.model = null; this.scraps = []; this.bits.clear();
    for (const m of [...this.beams, ...this.flashes]) { m.life = 0; m.visible = false; }
    for (const l of [this.hold, this.warn, ...this.waves]) { l.mesh.visible = false; l.life = 0; }
  }
  /** view: 'play', 'menu' (the pupil's mech out for a walk) or 'show' (close up). look: { paint, paintId, laser, hat }. */
  setBattle(b, view, sky, look) {
    this.clear();
    Object.assign(this, { battle: b, view, world: worldOf(b.land), look, laser: new THREE.Color(look.laser), rainbow: look.laser === 0xffffff });
    this.scene.add(this.world.group);
    const { place } = b.land, dusk = sky === 'dusk', s = skyOf(place, dusk), key = `${place.id}${dusk}`;
    if (!this.skies.has(key)) this.skies.set(key, skyTexture(s));
    this.sky.material.map = this.skies.get(key); this.sky.material.needsUpdate = true;
    this.sun.color.set(s.sun[0]); this.sun.intensity = s.sun[1]; this.from = new V(...s.sun[2]).normalize();
    this.hemi.color.set(s.sky); this.hemi.groundColor.set(s.gnd); this.hemi.intensity = s.hi * 1.75;
    this.scene.fog.color.set(s.mist); this.scene.fog.near = 110; this.scene.fog.far = 430;
    this.hero = new Rig(this.scene, 'hero', null, look); this.rigs.set(b.you, this.hero);
    this.resize();
  }
  /** The robot shown in the Robot File, or null for the pupil's own mech. */
  showRobot(kind) {
    this.model?.dispose(); this.model = null; this.hero.root.visible = !kind; this.kind = kind;
    if (kind) this.model = new Rig(this.scene, kind, ROBOTS[kind]);
  }

  // -------------------------------------------------------------- sparks
  puff(x, y, z, n = 8, color = '#e8dcc0', size = 2) { for (let i = 0; i < n; i++) { const a = rr(0, 6.28), s = rr(2, 7); this.bits.add(x, y + 0.5, z, Math.cos(a) * s, rr(0.8, 3), Math.sin(a) * s, color, rr(0.6, 1.2) * size, rr(0.4, 0.9), 1, 2); } }
  sparkle(p, n, color, wide = 1) { for (let i = 0; i < n; i++) { const a = rr(0, 6.28), s = rr(3, 11) * wide; this.bits.add(p.x, p.y, p.z, Math.cos(a) * s, rr(-2, 10) * wide, Math.sin(a) * s, color ?? CONFETTI[i % 5], rr(0.5, 1.1), rr(0.4, 0.9), 14); } }
  party(n = 26) { const c = this.camera; c.getWorldDirection(dir); for (let i = 0; i < n; i++) this.bits.add(c.position.x + dir.x * 26 + rr(-22, 22), c.position.y + dir.y * 26 + rr(8, 16), c.position.z + dir.z * 26 + rr(-22, 22), rr(-2, 2), rr(-4, 1), rr(-2, 2), CONFETTI[i % 5], rr(0.5, 0.9), rr(1.6, 2.6), 4); }
  beam(a, b, color, thick, life) { const m = this.beams.reduce((x, y) => (y.life < x.life ? y : x)); m.position.copy(a); p2.set(b.x, b.y, b.z); const l = m.position.distanceTo(p2); m.lookAt(p2); m.scale.set(thick, thick, Math.max(0.1, l)); m.material.color.set(color); m.life = m.full = life; m.thick = thick; m.visible = true; }
  /** The show that goes with something that happened (sim.js `on`). */
  hear(type, d) {
    const { bits, battle: b } = this;
    if (type === 'foot') this.puff(d.x, d.y, d.z, d.you ? 3 : 7, this.dust(d), d.you ? 1.6 : 2.6);
    else if (type === 'laser') { this.hero.kick[d.side] = 1; const a = this.hero.muzzle(d.side, new V()); if (b.you.cockpit) a.set(b.you.x, b.you.y + 6.6, b.you.z).addScaledVector(pt.set(Math.cos(b.you.look), 0, -Math.sin(b.you.look)), d.side ? -2.6 : 2.6); const c = this.rainbow ? RAINBOW[Math.floor(this.t * 9) % 5] : this.laser; this.beam(a, d.end, c, 0.55, 0.11); bits.add(a.x, a.y, a.z, 0, 0, 0, c, 2.6, 0.08); this.sparkle(d.end, d.hit ? 5 : 3, c, 0.7); }
    else if (type === 'shot') { const r = this.rigs.get(d.e); if (r) { r.kick[r.which = 1 - (r.which ?? 0)] = 1; } }
    else if (type === 'spark') this.sparkle(d, 3, '#ffb47a', 0.6);
    else if (type === 'bounce') this.sparkle(d, 6, '#8ae0ff');
    else if (type === 'pop') { this.sparkle(middle(d), 40, '#8ae0ff', 2); this.flash(middle(d), 13, 0x8ae0ff); }
    else if (type === 'trail') { if (Math.random() < 0.75) bits.add(d.x, d.y, d.z, rr(-1, 1), rr(0, 1.5), rr(-1, 1), Math.random() < 0.4 ? '#ffc04a' : '#e8e4dc', rr(0.8, 1.4), rr(0.3, 0.7), 0, 1.4); }
    else if (type === 'boom') this.boom(d);
    else if (type === 'stomp') { const w = this.waves.find((x) => !(x.life > 0)) ?? this.waves[0]; Object.assign(w, { life: 0.7, x: d.e.x, z: d.e.z, r: d.r }); for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.28; bits.add(d.e.x + Math.cos(a) * 5, d.e.y + 1, d.e.z + Math.sin(a) * 5, Math.cos(a) * 26, 3, Math.sin(a) * 26, this.dust(d.e), 3, 0.75, 0, 3); } }
    else if (type === 'pickup') this.sparkle({ x: d.x, y: d.y + 2, z: d.z }, 22, BEAMS[d.kind], 1.2);
    else if (type === 'core') this.sparkle(d, 30, BEAMS.core, 1.4);
    else if (type === 'goldcog') this.sparkle(d, 36, '#ffd84a', 1.6);
    else if (type === 'lava') bits.add(b.you.x + rr(-3, 3), 1, b.you.z + rr(-3, 3), 0, 9, 0, '#ffb03a', 1.2, 0.8, 14);
  }
  dust(e) { const { land } = this.battle; return land.wet(e.x, e.z) ? (land.place.hot ? '#ffb03a' : '#d8f4ff') : { valley: '#d8cfa8', canyon: '#f0c8a0', snow: '#ffffff', city: '#d0ccc0', ember: '#a08a88' }[land.place.id]; }
  flash(p, size, color = 0xfff0b0) { const m = this.flashes.reduce((x, y) => (y.life < x.life ? y : x)); m.position.set(p.x, p.y, p.z); m.size = size; m.life = 0.28; m.material.color.setHex(color); m.visible = true; }
  boom({ x, y, z, size, kind }) {
    this.flash({ x, y, z }, size * 1.7);
    const n = Math.round(9 * size);
    for (let i = 0; i < n; i++) { const a = rr(0, 6.28), s = rr(3, 9) * Math.sqrt(size); this.bits.add(x, y, z, Math.cos(a) * s, rr(-1, 8), Math.sin(a) * s, ['#ffe45a', '#ff9a2a', '#ff6a2a', '#7a6a66'][i % 4], rr(1, 2) * Math.sqrt(size), rr(0.35, 0.95), 2, 2); }
    if (kind === 'rocket') return;
    const cols = { you: this.look.paint, zipper: ['#f2c43a'], basher: ['#d8433a'], drone: ['#5a6ad8'], sniper: ['#4a8a7a'], heavy: ['#8a6238'], golden: ['#ffcf2a'], truck: ['#4d6b8a', '#d8953a'], mast: ['#c84a3a'] }[kind] ?? ['#c8602a', '#8d97a8', '#ffc93a'];
    for (let i = 0; i < 5 + size * 2.4 && this.scraps.length < 70; i++) { const a = rr(0, 6.28), s = rr(5, 15); this.scraps.push({ x, y, z, vx: Math.cos(a) * s, vy: rr(8, 22), vz: Math.sin(a) * s, r: rr(0, 6), w: rr(-9, 9), s: rr(0.6, 1.5) * Math.sqrt(size / 3), c: new THREE.Color(i % 3 ? cols[i % cols.length] : '#525a69'), life: rr(1.4, 2.4) }); }
    if (kind === 'golden') this.sparkle({ x, y, z }, 40, '#ffd84a', 1.8);
  }

  /** After the battle's own steps: moves everything to where it now is. */
  step(dt) {
    const { battle: b, bits, t } = this;
    if (!b) return;
    this.t += dt;
    const live = new Set([b.you, ...b.foes]);
    for (const [e, r] of this.rigs) if (!live.has(e)) { r.dispose(); this.rigs.delete(e); }
    for (const e of live) { let r = this.rigs.get(e); if (!r) this.rigs.set(e, r = new Rig(this.scene, e.kind, e.T)); r.pose(e, dt, t); if (e.T) r.root.visible = Math.hypot(e.x - b.you.x, e.z - b.you.z) < 420; }
    if (this.view === 'show') { this.hero.root.visible = !this.model; if (this.model) { const y = b.you; this.show ??= {}; Object.assign(this.show, { x: y.x, y: y.y + (ROBOTS[this.kind].fly ? 6 : 0), z: y.z, yaw: y.yaw, twist: 0, phase: t * 3, speed: 2.4, T: ROBOTS[this.kind], kind: this.kind, hurt: 0, bubble: this.kind === 'frost' ? 1 : 0 }); this.model.pose(this.show, dt, t); } }
    for (const d of this.world.dishes) d.rotation.y = t * 0.5;
    const { map } = this.world.water.material; if (!b.land.place.ice) map.offset.set(Math.sin(t * 0.2) * 0.1, t * (b.land.place.hot ? 0.02 : 0.05));
    this.lying(b, t); this.flying(b, dt);
    this.rings(b, dt);
    if (b.place === 2 && !this.still && Math.random() < dt * 40) bits.add(b.you.x + rr(-40, 40), b.you.y + 34, b.you.z + rr(-40, 40), rr(-2, 2), -9, rr(-2, 2), '#ffffff', 0.5, 4);
    if (b.place === 4 && !this.still && Math.random() < dt * 14) bits.add(b.you.x + rr(-45, 45), b.you.y + rr(0, 14), b.you.z + rr(-45, 45), rr(-1, 1), rr(2, 5), rr(-1, 1), '#ff9a3a', 0.4, 3);
    bits.step(dt);
    this.follow(b, dt);
  }
  lying(b, t) {
    q4.setFromAxisAngle(sc.set(0, 1, 0), t * 1.4);
    const turn = q4.clone();
    for (const k of Object.keys(this.items)) { this.items[k].model.start(); this.items[k].beam.start(); }
    if (this.view === 'play') {
      for (const p of b.pickups) if (p.wait <= 0 && Math.hypot(p.x - b.you.x, p.z - b.you.z) < 190) this.lie(p.kind, p, turn, t);
      for (const c of b.cores) this.lie('core', c, turn, t);
    }
    for (const k of Object.keys(this.items)) { this.items[k].model.done(); this.items[k].beam.done(); }
    this.cogs.start();
    if (this.view === 'play') for (const c of b.golden) if (!c.gone) { this.cogs.put(c.x, c.y + 0.7 + Math.sin(t * 2) * 0.4, c.z, turn, 1.15); if (Math.random() < 0.05) this.bits.add(c.x + rr(-2, 2), c.y + rr(-1, 3), c.z + rr(-2, 2), 0, 2, 0, '#ffe45a', 0.7, 0.8); }
    this.cogs.done();
  }
  lie(k, p, turn, t) { const o = this.items[k]; o.model.put(p.x, p.y + 0.6 + Math.sin(t * 2 + p.x) * 0.35, p.z, turn, 1.1); const c = this.camera.position, w = 1.2 * Math.min(1, Math.max(0, Math.hypot(p.x - c.x, p.z - c.z) - 8) / 14); o.beam.put(p.x, p.y - 2.5, p.z, turn, w, k === 'core' ? 60 : 30, w); }
  flying(b, dt) {
    this.shots.start(); this.rockets.start();
    for (const s of b.shots) this.shots.put(s.x, s.y, s.z, q4.setFromUnitVectors(FWD, dir.set(s.vx, s.vy, s.vz).normalize()), s.big ? 1.8 : 1.25);
    for (const s of b.rockets) this.rockets.put(s.x, s.y, s.z, q4.setFromUnitVectors(FWD, dir.set(s.dx, s.dy, s.dz).normalize()), 1.4);
    this.shots.done(); this.rockets.done();
    for (const e of b.foes) if (e.aim > 0 && e.spot) { const h = this.rigs.get(e)?.muzzle(1, new V()); if (h) this.beam(h, e.spot, 0xff2a2a, e.aim < 0.4 ? 0.6 : 0.22, 0.03); }
    for (const m of this.beams) { if (m.life <= 0) { m.visible = false; continue; } m.life -= dt; m.material.opacity = Math.max(0, m.life / m.full) * 0.95; }
    for (const m of this.flashes) { if (m.life <= 0) { m.visible = false; continue; } m.life -= dt; const u = 1 - m.life / 0.28; m.scale.setScalar(m.size * (0.4 + 0.6 * u)); m.material.opacity = (1 - u) * 0.85; }
    this.junk.start(); const [mesh] = this.junk.meshes;
    for (const s of this.scraps) { s.life -= dt; s.vy -= 32 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.r += s.w * dt; const g = b.land.ground(s.x, s.z) + s.s * 0.4; if (s.y < g) { s.y = g; s.vy *= -0.4; s.vx *= 0.6; s.vz *= 0.6; s.w *= 0.5; } mesh.setColorAt(Math.min(69, this.junk.i), s.c); this.junk.put(s.x, s.y, s.z, q4.setFromAxisAngle(dir.set(0.6, 0.5, 0.62), s.r), s.s * Math.min(1, s.life * 3)); }
    this.scraps = this.scraps.filter((s) => s.life > 0); this.junk.done(); if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
  rings(b, dt) {
    const go = this.view === 'play' && b.phase === 'play' && !b.rush && (b.goal?.t === 'go' || b.goal?.t === 'hold') ? b.at : null, boss = b.foes.find((e) => e.act?.k === 'stomp' && !e.act.hit);
    this.goalBeam.visible = !!go; if (go) { this.goalBeam.position.set(go.x, b.land.ground(go.x, go.z) - 4, go.z); this.goalBeam.material.opacity = 0.55 + 0.12 * Math.sin(this.t * 4); }
    if (go && b.goal.t === 'hold') { this.hold.set(b.land, go.x, go.z, HOLD_R); this.hold.mesh.material.color.setHex(b.inside ? 0x5dff8a : 0xffe45a); } else this.hold.mesh.visible = false;
    if (boss) { this.warn.set(b.land, boss.x, boss.z, boss.act.r, true); this.warn.mesh.material.opacity = 0.25 + 0.2 * Math.sin(this.t * 24); } else this.warn.mesh.visible = false;
    for (const w of this.waves) { if (!(w.life > 0)) { w.mesh.visible = false; continue; } w.life -= dt; w.set(b.land, w.x, w.z, w.r * (1.25 - w.life * 0.9)); w.mesh.material.opacity = Math.max(0, w.life); }
  }
  follow(b, dt) {
    const { you, land } = b, { camera, cam } = this;
    if (this.view === 'play') {
      const { o, d } = b.eye(), k = this.still ? 0 : b.shake * b.shake * 0.9, high = { x: you.x, y: you.y + 11, z: you.z };
      let q = o;
      if (!you.cockpit) { // Pulled in when a wall or hill is in the way.
        const x = o.x - high.x, y = o.y - high.y, z = o.z - high.z, l = Math.hypot(x, y, z), n = { x: x / l, y: y / l, z: z / l }, t = Math.max(5, land.ray(high, n, l + 2) - 2);
        cam.pull = Math.min(t, (cam.pull ?? l) + dt * 26, l); q = { x: high.x + n.x * cam.pull, y: high.y + n.y * cam.pull, z: high.z + n.z * cam.pull };
      }
      camera.position.set(q.x + rr(-k, k), Math.max(q.y, land.ground(q.x, q.z) + 1.6) + rr(-k, k), q.z + rr(-k, k));
      camera.lookAt(camera.position.x + d.x, camera.position.y + d.y, camera.position.z + d.z);
    } else {
      const show = this.view === 'show', tall = camera.aspect < 1, a = this.still ? 0.7 : this.t * (show ? 0.35 : 0.1) + 0.6, big = show && this.kind ? { truck: 1, mast: 1.4, turret: 0.9 }[this.kind] ?? ROBOTS[this.kind].s : 1, far = (show ? (tall ? 27 : 21) : tall ? 44 : 33) * Math.max(0.9, big), x = you.x + Math.sin(a) * far, z = you.z + Math.cos(a) * far, up = show ? 5.2 * big : 7;
      camera.position.set(x, Math.max(land.ground(x, z) + 3, you.y + (show ? 8 * big : 12)), z); camera.lookAt(you.x, you.y + up, you.z);
    }
    this.sky.position.copy(camera.position);
    const s = 150 / 1024; this.sun.target.position.set(Math.round(you.x / s) * s, you.y, Math.round(you.z / s) * s); this.sun.position.copy(this.sun.target.position).addScaledVector(this.from, 150);
    if (this.view === 'play') { const f = b.dir(); this.sun.target.position.x += f.x * 38; this.sun.target.position.z += f.z * 38; this.sun.position.x += f.x * 38; this.sun.position.z += f.z * 38; }
  }
  /** Where a point in the world is on the screen: { x, y, on, front }. */
  see(p) { pt.set(p.x, p.y, p.z).project(this.camera); return { x: ((pt.x + 1) / 2) * innerWidth, y: ((1 - pt.y) / 2) * innerHeight, front: pt.z < 1, on: pt.z < 1 && Math.abs(pt.x) < 0.94 && Math.abs(pt.y) < 0.9 }; }
  draw() { this.renderer.render(this.scene, this.camera); }
}
