/**
 * Draws a patrol (sim.js): the world, the Poms, the cats, what they throw, and the camera. Cats, shots, bars, shadows and sparks are each drawn in
 * one go however many there are, and the trees' shadows are drawn once, so a school iPad or Chromebook keeps up; if it can't, the picture gets
 * a little softer. Also takes the little pictures of each Pom and cat for the menus.
 */
import * as THREE from 'three';
import { CATS } from './cats.js';
import { LOOKS } from './looks.js';
import { animateCat, animatePom, makeCat, makePom } from './models.js';
import { POMS } from './poms.js';
import { roadOf } from './road.js';
import { WEAR } from './shop.js';
import { buildWorld } from './world.js';

const BIG = 2.9, CAT = 2.45, FOV = 42, TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = THREE.MathUtils.clamp;
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(), S = V(), K = new THREE.Color();
const flat = (g) => g.rotateX(-Math.PI / 2);
const COLORS = { tabby: 0xb07a40, zoom: 0xc4c8d0, chonk: 0xee8a2e, shadow: 0x6a58a0, bubble: 0x5cc4c0, nurse: 0xffffff, roarsworth: 0xd0a560, swipe: 0xf08a3a, duchess: 0xf6e6c8, frostpaw: 0xd6ecfa, midnight: 0x6a35b8 };

/** Many of one shape drawn together. */
class Many {
  constructor(parent, geo, mat, cap, { order = 0, color = false } = {}) {
    this.m = new THREE.InstancedMesh(geo, mat, cap);
    this.m.frustumCulled = false; this.m.count = 0; this.m.renderOrder = order; this.cap = cap; this.n = 0;
    this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (color) this.m.setColorAt(0, K.set(0xffffff));
    parent.add(this.m);
  }
  start() { this.n = 0; }
  put(matrix, color) { if (this.n >= this.cap) return; this.m.setMatrixAt(this.n, matrix); if (color) this.m.setColorAt(this.n, color); this.n++; }
  at(x, y, z, q, sx, sy = sx, sz = sx, color = null) { this.put(M.compose(P.set(x, y, z), q, S.set(sx, sy, sz)), color); }
  done() { this.m.count = this.n; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; }
}
const FLAT = new THREE.Quaternion();

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.gl.shadowMap.enabled = true;
    this.gl.shadowMap.type = THREE.PCFShadowMap;
    this.ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(FOV, 1, 2, 520);
    this.look = V(); this.dist = this.distTo = 90; this.yaw = 0; this.shake = 0; this.still = false; this.clock = 0;
    this.ray = new THREE.Raycaster(); this.plane = new THREE.Plane(V(0, 1, 0), 0); this.hit = V();
    this.pomObjs = new Map(); this.catState = new WeakMap(); this.runners = []; this.rings = []; this.puffs = []; this.bits = [];
    this.box = { l: 0, r: 0, t: 0, b: 0 };
    this.slow = 0; this.level = 0;
    this.live();
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  // ------------------------------------------------------------ pictures and the dressing room
  room() {
    if (this.room_) return this.room_;
    const s = new THREE.Scene(), sun = new THREE.DirectionalLight(0xfff0d8, 2.6);
    sun.position.set(-3, 6, 8);
    s.add(new THREE.HemisphereLight(0xffffff, 0xb89a80, 2.1), sun);
    return (this.room_ = s);
  }
  /** A little picture of a Pom or a cat, as an image address. */
  picture(kind, id, size = 144) {
    const s = this.room(), m = kind === 'pom' ? makePom(id, { fine: true }) : makeCat(id, true), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
    if (kind === 'pom') animatePom(m, 0.6, 0); else animateCat(m, 0.4);
    m.rotation.y = kind === 'pom' ? -0.35 : -0.62;
    s.add(m); m.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(m), c = box.getCenter(V()), r = box.getSize(V()).length() / 2;
    cam.position.copy(c).add(V(0, r * 0.35, r * (kind === 'pom' ? 2.95 : 2.9))); cam.lookAt(c);
    this.gl.setPixelRatio(1); this.gl.setSize(size, size, false); this.gl.setClearColor(0, 0);
    this.gl.render(s, cam);
    const out = document.createElement('canvas'); out.width = out.height = size;
    out.getContext('2d').drawImage(this.canvas, 0, 0);
    s.remove(m);
    this.resize();
    return out.toDataURL('image/png');
  }
  /** The dressing room: three Poms wearing what is chosen. */
  dress(wear) {
    const s = this.room();
    if (this.models) s.remove(this.models);
    this.models = new THREE.Group();
    ['barker', 'snow', 'alpha'].forEach((id, i) => { const m = makePom(id, { ...this.wearing(wear), fine: true }); m.position.set([0, -1.75, 1.8][i], 0, [0.5, -0.5, -0.6][i]); m.rotation.y = [0, 0.3, -0.3][i]; this.models.add(m); });
    s.add(this.models);
    this.mode = 'room';
  }
  wearing({ hat = 'none', scarf = 'none' } = {}) { return { hat, scarf: scarf === 'none' ? null : scarf === 'rainbow' ? 'rainbow' : WEAR.scarves.find((x) => x.id === scarf)?.color ?? null }; }
  rest() { this.mode = 'off'; this.gl.setClearColor(0, 0); this.gl.clear(); }

  // ------------------------------------------------------------ the world
  /** Builds a patrol's country (about a second); the same one twice is kept. Returns its road. */
  setWorld(place, seed) {
    const key = `${place}/${seed}`;
    if (this.worldKey !== key) {
      this.world?.dispose();
      this.world = buildWorld(THREE, this.scene, { seed, look: LOOKS[place], shadow: this.level > 1 ? 1024 : 2048 });
      this.worldKey = key;
      this.world.sun.shadow.autoUpdate = false;
      this.world.thin(this.plants());
      this.road = roadOf(this.world);
    }
    this.world.sun.shadow.needsUpdate = true;
    this.haze = LOOKS[place].haze;
    return this.road;
  }
  setGame(game, wear) {
    this.game = game; this.wear = this.wearing(wear); this.mode = 'field';
    for (const { m } of this.pomObjs.values()) this.scene.remove(m);
    this.pomObjs.clear(); this.runners.length = 0; this.bits.length = 0;
    for (const p of [...this.rings, ...this.puffs]) p.left = 0;
    this.ghost(null); this.select(null); this.yaw = innerWidth < innerHeight ? Math.PI / 2 : 0;
    this.fit();
  }
  /** Everything that moves, made once. */
  live() {
    const s = this.scene, basic = (o) => new THREE.MeshBasicMaterial(o), over = { transparent: true, depthWrite: false };
    this.pets = {};
    for (const id of Object.keys(CATS)) {
      const doll = makeCat(id), parts = [];
      doll.traverse((m) => { if (m.isMesh) parts.push([m, new Many(s, m.geometry, m.material, CATS[id].boss ? 2 : 80, { color: true })]); });
      doll.scale.setScalar(CAT);
      this.pets[id] = { doll, parts };
    }
    const blot = document.createElement('canvas'); blot.width = blot.height = 64;
    const g = blot.getContext('2d'), gr = g.createRadialGradient(32, 32, 4, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    this.shade = new Many(s, flat(new THREE.PlaneGeometry(1, 1)), basic({ map: new THREE.CanvasTexture(blot), ...over, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 160, { order: 1 });
    this.shot = {
      ring: new Many(s, new THREE.TorusGeometry(0.7, 0.1, 5, 18), basic({ color: 0xffffff, transparent: true, opacity: 0.9 }), 240),
      kibble: new Many(s, new THREE.OctahedronGeometry(0.34, 0), basic({ color: 0xffa23a }), 240),
      frost: new Many(s, new THREE.IcosahedronGeometry(0.62, 1), basic({ color: 0xf2fbff }), 60),
      ball: new Many(s, new THREE.SphereGeometry(0.5, 10, 8), basic({ color: 0xdcf53c }), 60),
    };
    const quad = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0), top = { depthTest: false, depthWrite: false, transparent: true };
    this.barBack = new Many(s, quad, basic({ color: 0x20140c, ...top }), 90, { order: 10 });
    this.barFill = new Many(s, quad, basic({ color: 0xffffff, ...top }), 90, { order: 11, color: true });
    this.bubbles = new Many(s, new THREE.SphereGeometry(1, 16, 12), new THREE.MeshPhongMaterial({ color: 0x9af0ff, specular: 0xffffff, shininess: 90, transparent: true, opacity: 0.38, depthWrite: false }), 60, { order: 6 });
    this.ice = new Many(s, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshPhongMaterial({ color: 0xa8e4ff, specular: 0xffffff, shininess: 80, transparent: true, opacity: 0.6, depthWrite: false }), 12, { order: 6 });
    this.sparks = new Many(s, new THREE.TetrahedronGeometry(0.34, 0), basic({ color: 0xffffff }), 260, { color: true });
    const ring = flat(new THREE.RingGeometry(0.84, 1, 40)), ball = new THREE.SphereGeometry(1, 10, 8);
    const pool = (n, geo, list) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, basic({ color: 0xffffff, ...over })); m.visible = false; m.renderOrder = 7; s.add(m); list.push({ m, left: 0 }); } };
    pool(18, ring, this.rings); pool(22, ball, this.puffs);
    this.reach = new THREE.Group();
    this.reach.add(new THREE.Mesh(flat(new THREE.CircleGeometry(1, 56)), basic({ color: 0xffffff, opacity: 0.16, transparent: true, depthTest: false, depthWrite: false })), new THREE.Mesh(flat(new THREE.RingGeometry(0.975, 1, 72)), basic({ color: 0xffffff, opacity: 0.95, transparent: true, depthTest: false, depthWrite: false })));
    this.reach.children.forEach((c, i) => { c.renderOrder = 8 + i; });
    this.reach.visible = false; s.add(this.reach);
    const bone = new THREE.Group(), white = new THREE.MeshLambertMaterial({ color: 0xfffaf0, emissive: 0x6a5a30 });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.5, 8), white); rod.rotation.z = Math.PI / 2; bone.add(rod);
    for (const x of [-0.8, 0.8]) for (const y of [-0.22, 0.22]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), white); b.position.set(x, y, 0); bone.add(b); }
    this.boneObjs = [bone, bone.clone()]; this.boneObjs.forEach((b) => { b.visible = false; s.add(b); });
  }

  plants() { return [0.5, 0.3, 0.12, 0][Math.min(3, this.level)]; }

  // ------------------------------------------------------------ the camera
  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.gl.setPixelRatio(this.ratio); this.gl.setSize(w, h, false);
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    if (this.game) { this.yaw = w < h ? Math.PI / 2 : 0; this.fit(); }
  }
  aim() {
    const b = this.world?.bounds;
    if (b) { this.look.x = clamp(this.look.x, b.minX + 4, b.maxX - 4); this.look.z = clamp(this.look.z, b.minZ + 4, b.maxZ - 4); }
    const pitch = THREE.MathUtils.degToRad(clamp(38 + (this.dist - 30) * 0.26, 38, 60)), flatly = Math.cos(pitch) * this.dist;
    this.pitch = pitch;
    if (this.scene.fog) this.scene.fog.density = this.haze * Math.min(1, 70 / this.dist);
    this.cam.position.set(this.look.x + Math.sin(this.yaw) * flatly, Math.sin(pitch) * this.dist, this.look.z + Math.cos(this.yaw) * flatly);
    this.cam.lookAt(this.look.x, 0, this.look.z);
  }
  /** The whole road in the space the buttons leave. `box`: how many pixels they take on each side. */
  fit(box = this.box) {
    this.box = box;
    if (!this.road) return;
    const W = window.innerWidth, H = window.innerHeight, { bounds: b } = this.world, v = V(), edge = Math.min(W, H) * 0.045, room = { l: box.l + edge, r: W - box.r - edge, t: box.t + edge * 0.6, b: H - box.b - edge };
    const pts = this.road.pts.filter((p, i) => i % 6 === 0 && p.x > b.minX && p.x < b.maxX && p.z > b.minZ && p.z < b.maxZ);
    this.look.set(0, 0, 0);
    for (let d = 45; d <= 200; d += 3) {
      this.dist = d;
      let fits = false;
      for (let k = 0; k < 4; k++) {
        this.aim(); this.cam.updateMatrixWorld();
        let l = 1e9, r = -1e9, t = 1e9, u = -1e9;
        for (const p of pts) { v.copy(p).project(this.cam); const x = ((v.x + 1) / 2) * W, y = ((1 - v.y) / 2) * H; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); u = Math.max(u, y); }
        fits = l >= room.l && r <= room.r && t >= room.t && u <= room.b;
        this.pan(-((l + r) / 2 - (room.l + room.r) / 2), -((t + u) / 2 - (room.t + room.b) / 2));
      }
      if (fits) break;
    }
    this.distTo = this.far = this.dist;
    this.aim();
  }
  /** Moves the country under the finger by this many pixels. */
  pan(dx, dy) {
    const k = (2 * this.dist * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / window.innerHeight, x = -dx * k, y = (dy * k) / Math.sin(this.pitch);
    this.look.x += Math.cos(this.yaw) * x - Math.sin(this.yaw) * y; this.look.z += -Math.sin(this.yaw) * x - Math.cos(this.yaw) * y;
  }
  zoom(k) { this.distTo = clamp(this.distTo * k, 26, this.far * 1.08); }
  /** Where on the ground a point of the screen is. */
  ground(x, y) {
    this.ray.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), this.cam);
    this.hit.set(this.look.x, 0, this.look.z);
    for (let k = 0; k < 4; k++) { this.plane.constant = k ? -this.world.heightAt(this.hit.x, this.hit.z) : 0; if (!this.ray.ray.intersectPlane(this.plane, this.hit)) return null; }
    return { x: this.hit.x, z: this.hit.z };
  }
  see(p, up = 2.5) { P.set(p.x, (p.y ?? this.world.heightAt(p.x, p.z)) + up, p.z).project(this.cam); return { x: ((P.x + 1) / 2) * innerWidth, y: ((1 - P.y) / 2) * innerHeight }; }

  // ------------------------------------------------------------ what the pupil is doing
  /** The Pom being put down: { id, x, z, ok }, or null. */
  ghost(g) {
    if (this.ghostObj && this.ghostId !== g?.id) { this.scene.remove(this.ghostObj); this.ghostObj = null; }
    if (g) {
      if (!this.ghostObj) { this.ghostObj = makePom(g.id, this.wear); this.ghostObj.scale.setScalar(BIG); this.scene.add(this.ghostObj); this.ghostId = g.id; }
      this.ghostObj.position.set(g.x, this.world.heightAt(g.x, g.z) + 0.3, g.z);
      this.ring(g.x, g.z, g.r, g.ok ? 0xffffff : 0xff4a3a);
    } else if (!this.chosen) this.reach.visible = false;
  }
  select(p) { this.chosen = p; if (p) this.ring(p.x, p.z, p.stats.r, 0xffe45a); else if (!this.ghostObj) this.reach.visible = false; }
  ring(x, z, r, color) { this.reach.visible = true; this.reach.position.set(x, this.world.heightAt(x, z) + 0.4, z); this.reach.scale.set(r, 1, r); this.reach.children.forEach((c) => c.material.color.set(color)); }

  // ------------------------------------------------------------ sparks and rings
  spread(x, z, r, color, life = 0.45, strength = 0.8) { const e = this.rings.find((q) => q.left <= 0) ?? this.rings[0]; Object.assign(e, { left: life, life, r, strength }); e.m.position.set(x, this.world.heightAt(x, z) + 0.35, z); e.m.material.color.set(color); }
  puff(x, y, z, color, r, life = 0.22) { const e = this.puffs.find((q) => q.left <= 0); if (!e) return; Object.assign(e, { left: life, life, r, strength: 0.8 }); e.m.position.set(x, y, z); e.m.material.color.set(color); }
  burst(x, y, z, colors, n, speed = 6, size = 1, life = 0.7, fall = 14) {
    for (let i = 0; i < n && this.bits.length < 260; i++) { const a = Math.random() * TAU, v = speed * (0.4 + Math.random() * 0.8), l = life * (0.7 + Math.random() * 0.6); this.bits.push({ x, y, z, vx: Math.cos(a) * v, vy: (0.5 + Math.random()) * speed * 0.8, vz: Math.sin(a) * v, c: colors[i % colors.length], s: size * (0.6 + Math.random() * 0.8), l, life: l, fall, a: Math.random() * 9 }); }
  }
  jolt(a) { if (!this.still) this.shake = Math.min(1.1, Math.max(this.shake, a)); }
  party() { const { x, z } = this.world.denPosition, y = this.world.denPosition.y; this.burst(x, y + 6, z, [0xff5fa2, 0xffe14a, 0x4aa8ff, 0x5ad46a, 0xffffff], 26, 12, 1.5, 1.6, 9); }
  /** What the game says happened, shown. */
  hear(type, d) {
    if (type === 'place') { this.spread(d.x, d.z, 4, 0xffffff); this.burst(d.x, this.world.heightAt(d.x, d.z) + 0.5, d.z, [0xf4ead2, 0xd8b98a], 12, 5); }
    else if (type === 'learn') { this.spread(d.x, d.z, 5, 0xffd23f, 0.6); this.burst(d.x, this.world.heightAt(d.x, d.z) + 3, d.z, [0xffd23f, 0xffffff], 16, 6, 0.9, 0.9, 6); if (this.chosen === d) this.select(d); }
    else if (type === 'hit') {
      const y = d.ty + 1.6;
      if (d.kind === 'frost') { this.spread(d.tx, d.tz, d.p.stats.cloud, 0xe9fbff, 0.5); this.puff(d.tx, y, d.tz, 0xf0fbff, d.p.stats.cloud * 0.7, 0.4); this.burst(d.tx, y, d.tz, [0xffffff, 0xcfeaff], 9, 5, 0.8, 0.6, 5); }
      else this.puff(d.tx, y, d.tz, d.lucky ? 0xffb02e : d.kind === 'ball' ? 0xf2ff8a : 0xffffff, d.lucky ? 2.4 : d.kind === 'ball' ? 1.6 : 0.9);
      if (d.p.stats.splash) this.spread(d.tx, d.tz, d.p.stats.splash, 0xffffff, 0.3, 0.6);
    } else if (type === 'thump') { this.spread(d.x, d.z, d.stats.r, 0xffe2a8, 0.5, 0.9); this.spread(d.x, d.z, d.stats.r * 0.6, 0xffffff, 0.35); this.burst(d.x, this.world.heightAt(d.x, d.z) + 0.6, d.z, [0xc99a5b, 0xf4ead2], 14, 8); this.jolt(0.35); }
    else if (type === 'home') {
      const { x, y, z } = d.pos, c = COLORS[d.id];
      this.runners.push({ c: d, t: 0, face: (this.catState.get(d)?.face ?? 0) + Math.PI });
      this.burst(x, y + 1.4, z, [c, 0xfff4e0, 0xffd23f], d.type.boss ? 44 : 9, d.type.boss ? 12 : 6, d.type.boss ? 1.6 : 0.8, d.type.boss ? 1.2 : 0.6);
      if (d.type.boss) { this.spread(x, z, 11, 0xffd23f, 0.7); this.jolt(0.8); }
    } else if (type === 'leak') { const p = this.world.denPosition; this.spread(p.x, p.z, 9, 0xff5a4a, 0.6); this.jolt(d.type.boss ? 1 : 0.4); }
    else if (type === 'popped') { this.burst(d.pos.x, d.pos.y + 2, d.pos.z, [0x9af0ff, 0xffffff], 16, 7, 0.7, 0.5); }
    else if (type === 'howl') { for (const p of this.game.poms) this.spread(p.x, p.z, 12, 0xffe45a, 0.9, 0.6); this.jolt(0.5); }
    else if (type === 'frozen') this.burst(d.x, this.world.heightAt(d.x, d.z) + 2, d.z, [0xffffff, 0xa8e4ff], 16, 5);
    else if (type === 'thaw') this.burst(d.x, this.world.heightAt(d.x, d.z) + 2, d.z, [0xcfeaff, 0xffffff], 20, 8);
    else if (type === 'vanish') this.puff(d.pos.x, d.pos.y + 3, d.pos.z, 0x8a5ae0, 6, 0.5);
    else if (type === 'dash' || type === 'roar') { this.spread(d.pos.x, d.pos.z, 7, type === 'roar' ? 0xffb02e : 0xff5a4a, 0.5); }
    else if (type === 'boned' && d.n) this.burst(d.x, this.world.heightAt(d.x, d.z) + 1.5, d.z, [0xfffaf0, 0xffd23f], 14, 6);
  }

  // ------------------------------------------------------------ a picture
  poms(t) {
    const { game } = this, seen = new Set();
    this.ice.start();
    for (const p of game.poms) {
      seen.add(p.n);
      let o = this.pomObjs.get(p.n);
      const steps = p.steps.join('');
      if (!o || o.steps !== steps) {
        if (o) this.scene.remove(o.m);
        o = { m: makePom(p.id, { ...this.wear, steps: p.steps }), steps, face: o?.face ?? Math.PI * (0.2 + (p.n % 5) * 0.1), born: o?.born ?? t };
        o.m.traverse((x) => { x.castShadow = false; });
        this.scene.add(o.m); this.pomObjs.set(p.n, o);
      }
      let turn = p.face - o.face;
      while (turn > Math.PI) turn -= TAU;
      while (turn < -Math.PI) turn += TAU;
      if (p.ice <= 0) o.face += turn * 0.3;
      const h = this.world.heightAt(p.x, p.z), grow = Math.min(1, (t - o.born) / 0.3), size = BIG * (1 + 0.04 * (p.steps[0] + p.steps[1])) * (0.6 + 0.4 * grow + 0.15 * Math.sin(grow * Math.PI));
      o.m.position.set(p.x, h, p.z); o.m.rotation.y = o.face; o.m.scale.setScalar(size);
      if (p.ice <= 0) { animatePom(o.m, t + p.n * 1.7, p.hop < 1 ? 1 - p.hop : 0); o.m.userData.rig.position.y += Math.sin(p.hop * Math.PI) * POMS[p.id].hop * 0.6; } else this.ice.at(p.x, h + 2.5, p.z, Q.setFromAxisAngle(P.set(0, 1, 0), 0.5), 4.4, 5.2, 4.4);
      this.shade.at(p.x, h + 0.12, p.z, FLAT, 5.6 * size / BIG);
    }
    for (const [n, o] of this.pomObjs) if (!seen.has(n)) { this.scene.remove(o.m); this.pomObjs.delete(n); }
    this.ice.done();
  }
  cats(dt, t) {
    const { game, pets } = this;
    for (const { parts } of Object.values(pets)) for (const [, many] of parts) many.start();
    this.barBack.start(); this.barFill.start(); this.bubbles.start();
    const face = this.cam.quaternion, right = V(1, 0, 0).applyQuaternion(face);
    const draw = (id, pos, turn, walk, size, tint) => {
      const { doll, parts } = pets[id];
      animateCat(doll, walk);
      doll.position.set(pos.x, pos.y, pos.z); doll.rotation.y = turn; doll.scale.setScalar(CAT * size);
      doll.updateMatrixWorld(true);
      for (const [m, many] of parts) many.put(m.matrixWorld, tint);
    };
    for (const c of game.cats) {
      let s = this.catState.get(c);
      const want = this.road.way(c.dist);
      if (!s) this.catState.set(c, (s = { face: want, walk: c.wob, hp: c.hp, flash: 0 }));
      let turn = want - s.face;
      while (turn > Math.PI) turn -= TAU;
      while (turn < -Math.PI) turn += TAU;
      s.face += turn * Math.min(1, dt * 9); s.walk += (dt * (c.v ?? 0)) / 7;
      if (c.hp < s.hp - 0.01) s.flash = 0.12;
      s.hp = c.hp; s.flash = Math.max(0, s.flash - dt);
      const shy = c.gone > 0 ? 0.35 : 1;
      if (s.flash > 0) K.setRGB(1.9, 1.8, 1.7); else if (c.stun > 0) K.setRGB(0.75, 1, 1.5); else if (c.slowT > 0) K.setRGB(0.8, 0.95, 1.25); else K.setRGB(shy, shy, shy * 1.3);
      const pos = c.pos;
      draw(c.id, pos, s.face, s.walk, 1, K);
      const big = c.type.size;
      this.shade.at(pos.x, c.pos.y + 0.1, pos.z, FLAT, 4.6 * big);
      if (c.bubble > 0) this.bubbles.at(pos.x, pos.y + 2.1, pos.z, FLAT, 3.3 + Math.sin(t * 5 + c.n) * 0.12);
      if (c.hp < c.max || c.type.boss) {
        const w = c.type.boss ? 6.5 : 1.7 + big, y = pos.y + (1.25 * big + 0.55) * CAT, k = Math.max(0.02, c.hp / c.max), h = c.type.boss ? 0.8 : 0.5;
        const x0 = pos.x - (right.x * w) / 2, y0 = y - (right.y * w) / 2, z0 = pos.z - (right.z * w) / 2, e = 0.12;
        this.barBack.at(x0 - right.x * e, y0 - right.y * e, z0 - right.z * e, face, w + 2 * e, h + 2 * e, 1);
        this.barFill.at(x0, y0, z0, face, w * k, h, 1, K.set(k > 0.5 ? 0x6fd04a : k > 0.25 ? 0xffc23a : 0xf0503c));
      }
    }
    // A cat that has had enough scampers off, getting smaller.
    for (let i = this.runners.length - 1; i >= 0; i--) {
      const r = this.runners[i];
      if ((r.t += dt) > 0.75) { this.runners.splice(i, 1); continue; }
      const d = r.t * 22, k = 1 - r.t / 0.75;
      draw(r.c.id, { x: r.c.pos.x + Math.sin(r.face) * d, y: r.c.pos.y + Math.abs(Math.sin(r.t * 18)) * 1.2, z: r.c.pos.z + Math.cos(r.face) * d }, r.face, r.t * 4, k, K.set(0xffffff));
    }
    for (const { parts } of Object.values(pets)) for (const [, many] of parts) many.done();
    this.barBack.done(); this.barFill.done(); this.bubbles.done();
  }
  things(dt, t) {
    for (const m of Object.values(this.shot)) m.start();
    for (const s of this.game.shots) {
      const p = s.p, k = clamp(s.gone / s.far, 0, 1), y0 = this.world.heightAt(p.x, p.z) + 4, arc = { ring: 0, kibble: 0.08, frost: 0.28, ball: 0.22 }[s.kind], y = y0 + (s.ty + 2 - y0) * k + arc * s.far * 4 * k * (1 - k), a = Math.atan2(s.tx - s.x, s.tz - s.z);
      if (s.kind === 'ring') { Q.setFromAxisAngle(P.set(0, 1, 0), a); const g = Math.min(1.9, 0.7 + s.gone * 0.07); for (let i = 0; i < 3; i++) this.shot.ring.at(s.x - Math.sin(a) * i * 0.6, y, s.z - Math.cos(a) * i * 0.6, Q, g * (1 - i * 0.24)); }
      else this.shot[s.kind].at(s.x, y, s.z, Q.setFromAxisAngle(P.set(0.6, 0.8, 0), t * 9 + s.n), s.lucky ? 1.7 : 1);
    }
    for (const m of Object.values(this.shot)) m.done();
    for (const [list, rise] of [[this.rings, 0.2], [this.puffs, 0.3]]) for (const e of list) {
      e.m.visible = (e.left -= dt) > 0;
      if (!e.m.visible) continue;
      const k = 1 - e.left / e.life, r = e.r * (rise + (1 - rise) * k);
      if (list === this.rings) e.m.scale.set(r, 1, r); else e.m.scale.setScalar(r);
      e.m.material.opacity = e.strength * (1 - k);
    }
    this.sparks.start();
    for (let i = this.bits.length - 1; i >= 0; i--) {
      const b = this.bits[i];
      if ((b.l -= dt) <= 0) { this.bits.splice(i, 1); continue; }
      b.vy -= b.fall * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.a += dt * 8;
      this.sparks.at(b.x, b.y, b.z, Q.setFromAxisAngle(P.set(0.5, 0.7, 0.5), b.a), b.s * (b.l / b.life), undefined, undefined, K.set(b.c));
    }
    this.sparks.done();
    this.boneObjs.forEach((o, i) => { const b = this.game.finds[i]; o.visible = !!b && (b.left > 2.5 || Math.sin(b.left * 14) > -0.3); if (b) { o.position.set(b.x, this.world.heightAt(b.x, b.z) + 1.9 + Math.sin(t * 4) * 0.3, b.z); o.rotation.set(0.3, t * 2, 0.5); o.scale.setScalar(1.25); } });
  }
  /** Draws one frame. `dt` is game time (0 when waiting), `real` is time on the wall. */
  frame(dt, real) {
    if (this.mode === 'off' || !this.mode) return;
    if (this.mode === 'room') {
      this.clock += real;
      const wide = innerWidth > innerHeight, cam = this.roomCam ??= new THREE.PerspectiveCamera(30, 1, 0.1, 60);
      cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
      const far = wide ? 9.5 : Math.max(15, 9.8 / cam.aspect);
      cam.position.set(0, 2.2, far); cam.lookAt(0, wide ? 0.95 : 1 - far * 0.14, 0); cam.setViewOffset(innerWidth, innerHeight, wide ? -innerWidth * 0.24 : 0, 0, innerWidth, innerHeight);
      this.models.children.forEach((m, i) => animatePom(m, this.clock + i * 1.3, 0));
      this.gl.setClearColor(0, 0); this.gl.render(this.room(), cam);
      return;
    }
    this.clock += dt || real * 0.4;
    const t = this.clock;
    this.dist += (this.distTo - this.dist) * Math.min(1, real * 10);
    this.aim();
    if (this.shake > 0) { this.cam.position.x += (Math.random() - 0.5) * this.shake; this.cam.position.y += (Math.random() - 0.5) * this.shake; this.shake = Math.max(0, this.shake - real * 2.6); }
    this.cam.updateMatrixWorld();
    this.world.update(real, t);
    this.shade.start();
    this.poms(t); this.cats(dt, t); this.things(dt || 0, t);
    this.shade.done();
    if (this.ghostObj) animatePom(this.ghostObj, t, 0);
    this.gl.render(this.scene, this.cam);
    this.ease(real);
  }
  /** Too slow for a while: a softer picture. */
  ease(real) {
    if (real > 0.2 || document.hidden) return;
    this.slow = this.slow * 0.97 + (real > 0.03 ? 1 : 0) * 0.03;
    if (this.slow > 0.7 && this.ratio > 0.8) { this.level++; this.world?.thin(this.plants()); this.ratio = Math.max(0.8, this.ratio * 0.78); this.slow = 0; this.gl.setPixelRatio(this.ratio); this.gl.setSize(innerWidth, innerHeight, false); }
  }
}
