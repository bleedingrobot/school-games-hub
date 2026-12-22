/** Draws one Flight (js/flight.js): the helicopter, what is ahead, sparks and splashes, and the camera. */
import * as THREE from 'three';
import { TUNE } from '../config.js';
import { FT, HALF } from '../world.js';
import { SOLID, ball, glass, hoop, light, tube } from './build.js';
import { Land, ground } from './land.js';
import * as M from './models.js';
import { HELIS } from '../config.js';

const LEDGE_Y = 13;
const MAX_BITS = 420;

export class Scene {
  constructor(canvas) {
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(58, 1, 0.5, 2600);
    this.land = new Land(this.scene);
    this.seen = new Map();
    this.world = new THREE.Group();
    this.scene.add(this.world);
    this.t = 0; this.shake = 0; this.slow = 0;
    this.look = new THREE.Vector3();

    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(3.6, 24), glass(0x000000, 0.34));
    this.shadow.rotation.x = -Math.PI / 2;
    this.aim = new THREE.Group();
    this.aimRing = new THREE.Mesh(hoop(7, 0.6, 4, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }));
    this.aimDot = new THREE.Mesh(new THREE.CircleGeometry(1.6, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }));
    this.aimRing.rotation.x = this.aimDot.rotation.x = -Math.PI / 2;
    this.aim.add(this.aimRing, this.aimDot);
    this.path = Array.from({ length: 9 }, () => new THREE.Mesh(ball(0.35, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })));
    this.rope = new THREE.Mesh(tube(0.07, 0.07, 1, 5), new THREE.MeshBasicMaterial({ color: 0xfff6e0 }));
    this.rope.geometry = this.rope.geometry.clone().translate(0, -0.5, 0);
    this.sling = new THREE.Mesh(hoop(0.75, 0.2, 6, 16), new THREE.MeshBasicMaterial({ color: 0xff7a1e }));
    this.bucket = M.bucket();
    this.bucketWater = new THREE.Mesh(tube(1.4, 1.4, 0.2, 12), new THREE.MeshBasicMaterial({ color: 0x7fe6ff }));
    this.bucketWater.position.y = 0.95; this.bucket.add(this.bucketWater);
    this.crate = M.crate();
    this.bubble = new THREE.Mesh(ball(6, 2), light(0xffe066, 0.22));
    this.spot = new THREE.Mesh(new THREE.ConeGeometry(9, 40, 20, 1, true), light(0xfff2c0, 0.13));
    this.spot.geometry.translate(0, -20, 0);
    this.world.add(this.shadow, this.aim, ...this.path, this.rope, this.sling, this.bucket, this.crate, this.bubble, this.spot);

    this.bits = new THREE.InstancedMesh(ball(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), MAX_BITS);
    this.bits.setColorAt(0, new THREE.Color(1, 1, 1));
    this.bits.frustumCulled = false;
    this.bitAt = 0;
    this.bit = Array.from({ length: MAX_BITS }, () => ({ life: 0 }));
    this.coins = new THREE.InstancedMesh(M.coinGeo(), SOLID, 90);
    this.coins.frustumCulled = false;
    this.world.add(this.bits, this.coins);
    this.falling = [];
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3(); this.e = new THREE.Euler(); this.c = new THREE.Color();
    this.size();
    window.addEventListener('resize', () => this.size());
  }

  size() {
    const w = window.innerWidth, h = window.innerHeight;
    this.gl.setPixelRatio(this.ratio);
    this.gl.setSize(w, h, false);
    this.cam.aspect = w / h;
    // A tall phone sees less from side to side, so it looks wider.
    this.cam.fov = w / h < 1 ? 78 : 58;
    this.cam.updateProjectionMatrix();
  }

  setHeli(id) {
    if (this.heliId === id) return;
    this.heliId = id;
    if (this.heli) this.world.remove(this.heli.group);
    this.heli = M.helicopter(HELIS.find((h) => h.id === id) || HELIS[0]);
    this.world.add(this.heli.group);
  }

  begin(f, heli) {
    for (const o of this.seen.values()) this.world.remove(o);
    this.seen.clear();
    this.setHeli(heli);
    this.land.set(f.land, f.night);
    for (const b of this.bit) b.life = 0;
    for (const o of this.falling) this.world.remove(o.mesh);
    this.falling = [];
    this.cam.position.set(0, 60, -f.z + 50);
    this.camX = f.x * HALF; this.camY = f.alt * FT + 10; this.camHover = 0;
  }

  // ---------------------------------------------------------------- bits of water, smoke and sparkle

  spark(x, y, z, color, o = {}) {
    const b = this.bit[this.bitAt = (this.bitAt + 1) % MAX_BITS];
    const sp = o.speed ?? 8;
    Object.assign(b, { x, y, z, vx: (Math.random() - 0.5) * sp * 2 + (o.vx || 0), vy: (Math.random() - 0.3) * sp + (o.up || 0), vz: (Math.random() - 0.5) * sp * 2 + (o.vz || 0), life: o.life || 1, full: o.life || 1, size: o.size || 0.6, grow: o.grow || 0, fall: o.fall ?? 14, long: o.long || 1, color });
  }
  burst(x, y, z, color, n, o) { for (let i = 0; i < n; i++) this.spark(x, y, z, Array.isArray(color) ? color[i % color.length] : color, o); }

  /** What the rules say happened. */
  on(type, d, f) {
    const X = f.x * HALF, Y = f.alt * FT, Z = -f.z;
    if (type === 'spray') this.burst(X, 0.6, Z, 0xd8f8ff, 2, { speed: 6, up: 7, life: 0.6, size: 0.55 });
    else if (type === 'splash') {
      const wx = d.x * HALF, y = Math.max(0.5, ground(f.land, wx, d.z));
      if (d.kind === 'water') { this.burst(wx, y + 1, -d.z, [0xbff2ff, 0x5fc8f0, 0xffffff], 34, { speed: 13, up: 12, life: 1, size: 0.9 }); if (d.hit) this.burst(wx, y + 4, -d.z, 0xf4f4ff, 16, { speed: 5, up: 9, life: 1.8, size: 1.6, grow: 2, fall: -2 }); }
      else this.burst(wx, y + 1, -d.z, d.hit ? [0xffd23e, 0x7ee787, 0xffffff] : [0xc98a4b, 0x8f5a30], 22, { speed: 10, up: 8, size: 0.7 });
    } else if (type === 'saved') this.burst(X, Y - 2, Z, [0xffd23e, 0xffffff, 0xff8ad0], 26, { speed: 9, up: 4, vz: -f.speed, fall: 5 });
    else if (type === 'coin') this.burst(d.x * HALF, d.alt * FT, -d.z, 0xffe98a, 5, { speed: 5, life: 0.5, size: 0.35, vz: -f.speed * 0.9, fall: 0 });
    else if (type === 'drum') this.burst(X, Y, Z, [0xff6a4e, 0xffffff], 14, { speed: 8, life: 0.7, vz: -f.speed, fall: 0 });
    else if (type === 'bump') { this.shake = 1; this.burst(X, Y, Z, [0xffb02e, 0xff5a4e, 0x5a5468], 26, { speed: 14, vz: -f.speed * 0.8 }); }
    else if (type === 'smash') { this.shake = 0.5; this.burst(X, Y, Z - 6, [0xffe066, 0xffffff], 22, { speed: 15, vz: -f.speed }); }
    else if (type === 'landed') this.burst(X, 2, Z, [0x7ee787, 0xffd23e, 0xffffff], 40, { speed: 13, up: 12 });
    else if (type === 'hero' || type === 'revive') this.burst(X, Y, Z, [0xffe066, 0xfff6c0], 44, { speed: 13, vz: -f.speed, fall: 0 });
    else if (type === 'over' && d.how === 'won') this.burst(X, Y, Z - 5, [0xffd23e, 0x7ee787, 0xff8ad0, 0x7fe6ff], 90, { speed: 16, up: 7, life: 2.2, fall: 8 });
  }

  // ---------------------------------------------------------------- the things out there

  make(o, f) {
    const g = new THREE.Group();
    const y = o.alt * FT;
    const sea = f.land === 3;
    const beam = (color, r = 5) => { const b = new THREE.Mesh(tube(r, r, 130, 18), light(color, 0.14)); b.position.y = 65; b.name = 'beam'; g.add(b); };
    if (o.kind === 'winch' || o.kind === 'ledge') {
      const top = sea ? (o.crowd > 1 || o.big ? 3.4 : 1.4) : LEDGE_Y;
      o.big = o.big || o.crowd > 1;
      g.add(sea ? (o.big ? M.ferry() : M.raft()) : M.ledge(f.land, LEDGE_Y));
      g.userData.top = top;
      if (o.kind === 'winch') {
        const r = new THREE.Mesh(hoop(TUNE.ring * HALF * 0.62, 0.55, 5, 32), new THREE.MeshBasicMaterial({ color: 0xffd23e, fog: false }));
        r.rotation.x = -Math.PI / 2; r.position.y = top + 0.5; r.name = 'ring';
        g.add(r); beam(0xffd23e);
      }
    } else if (o.kind === 'fire') {
      if (sea) { g.add(M.boat()); }
      const fl = M.flames(1.15); fl.name = 'flames'; fl.position.y = sea ? 2 : 0; g.add(fl); beam(0xff8a2a);
    } else if (o.kind === 'blaze') {
      if (o.crater) { const c = M.ledge(4, 15); c.scale.set(2.3, 1, 2.3); g.add(c); const lava = new THREE.Mesh(tube(13, 13, 1, 20), new THREE.MeshBasicMaterial({ color: 0xffa51e })); lava.position.y = 15; g.add(lava); }
      const fl = M.flames(o.crater ? 1.7 : 2.1); fl.name = 'flames'; fl.position.y = o.crater ? 14 : 0; g.add(fl); beam(0xff5a1e, 9);
    } else if (o.kind === 'drop') {
      if (sea) { const r = M.raft(); r.scale.set(2.3, 1.2, 2.3); g.add(r); }
      const h = M.hut(); if (sea) h.scale.setScalar(0.62); h.position.z = sea ? -12 : -5; g.add(h);
      for (const [r, c] of [[8.6, 0xffffff], [5.4, 0xe8402c], [2.2, 0xffffff]]) { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: c })); d.rotation.x = -Math.PI / 2; d.position.y = (sea ? 1.6 : 1.2) + (9 - r) * 0.03; g.add(d); }
      beam(0x7fe6ff);
    } else if (o.kind === 'land') {
      if (o.sway) g.add(M.ship());
      const p = M.pad(); p.position.y = o.sway ? 2.4 : 1.6; g.add(p); beam(0x5dff8f, 8);
    } else if (o.kind === 'ring') {
      const r = new THREE.Mesh(hoop(10.5, 1.05, 7, 30), new THREE.MeshLambertMaterial({ color: 0xffc21f, emissive: 0x9a5a00, flatShading: true })); r.name = 'hoop'; r.position.y = y; g.add(r);
      const inner = new THREE.Mesh(new THREE.CircleGeometry(9.6, 26), light(0xffe98a, 0.13)); inner.position.y = y; g.add(inner);
    } else if (o.kind === 'spire') g.add(M.spire(f.land, o.top * FT * 0.98, o.id));
    else if (o.kind === 'arch') g.add(M.arch(f.land));
    else if (o.kind === 'wire') g.add(M.wire(y));
    else if (o.kind === 'birds') { const b = M.birds(); b.position.y = y; b.name = 'birds'; g.add(b); }
    else if (o.kind === 'bolt') g.add(M.bolt());
    else if (o.kind === 'bomb') {
      const b = M.bomb(); b.name = 'bomb'; g.add(b);
      const r = new THREE.Mesh(hoop(6, 0.6, 4, 24), new THREE.MeshBasicMaterial({ color: 0xff3b30, fog: false })); r.rotation.x = -Math.PI / 2; r.name = 'ring'; g.add(r);
    } else if (o.kind === 'drum') { const d = M.drum(); d.scale.setScalar(1.35); d.position.y = y; d.name = 'spin'; g.add(d); const h = new THREE.Mesh(ball(4.6, 1), light(0xff5a4e, 0.2)); h.position.y = y; g.add(h); }
    this.world.add(g);
    return g;
  }

  person(g, who) {
    if (g.userData.who === who) return;
    g.userData.who = who;
    if (g.userData.folk) g.remove(g.userData.folk);
    g.userData.folk = null;
    if (!who) return;
    const p = M.folk(who);
    p.scale.setScalar(1.75);
    p.position.y = g.userData.top;
    g.add(p);
    g.userData.folk = p;
  }

  things(f, dt) {
    const live = new Set();
    let coin = 0;
    for (const o of f.things) {
      if (o.kind === 'gust') continue;
      const X = o.x * HALF;
      if (o.kind === 'coin') {
        if (coin < 90) { this.m.compose(this.v.set(X, o.alt * FT, -o.z), this.q.setFromEuler(this.e.set(0, this.t * 3 + o.z * 0.05, 0)), this.s.setScalar(1)); this.coins.setMatrixAt(coin++, this.m); }
        continue;
      }
      live.add(o);
      let g = this.seen.get(o);
      if (!g) { g = this.make(o, f); this.seen.set(o, g); }
      const sea = f.land === 3;
      const float = ['winch', 'fire', 'drop', 'land', 'ledge'].includes(o.kind);
      const y = o.kind === 'fire' || o.kind === 'drop' || o.kind === 'land' || o.kind === 'blaze' ? (sea ? 0 : Math.max(0.4, ground(f.land, X, o.z))) : 0;
      g.position.set(X, y + (sea && float ? Math.sin(this.t * 1.3 + o.id) * 0.7 : 0), -o.z);
      if (sea && float) g.rotation.z = Math.sin(this.t * 1.1 + o.id) * 0.05;
      const beam = g.getObjectByName('beam');
      if (beam) { beam.visible = !o.done; beam.material.opacity = 0.1 + Math.sin(this.t * 4) * 0.04; }
      const ring = g.getObjectByName('ring');
      if (o.kind === 'winch') {
        this.person(g, o.who);
        const near = f.target() === o && f.canWinch(o);
        ring.material.color.set(near ? 0x5dff8f : 0xffd23e);
        ring.scale.setScalar(1 + Math.sin(this.t * 6) * 0.05);
        const p = g.userData.folk;
        if (p) {
          const up = f.target() === o && f.winching > 0.5 ? (f.winching - 0.5) * 2 : 0;
          p.position.y = g.userData.top + up * Math.max(0, f.alt * FT - 5 - g.userData.top) + (up ? 0 : Math.abs(Math.sin(this.t * 5 + o.id)) * 0.8);
          p.position.x = up ? (f.x * HALF - X) * up : 0;
          p.rotation.y = up ? this.t * 2 : Math.sin(this.t * 1.4 + o.id) * 0.6 + 0.2;
          for (const a of p.children) if (a.name === 'arm') a.rotation.z = -a.userData.side * (0.5 + Math.sin(this.t * 9 + a.userData.side) * 0.4);
        }
      }
      const fl = g.getObjectByName('flames');
      if (fl) {
        const gone = o.kind === 'fire' && o.out;
        o.shown = gone ? Math.max(0, (o.shown ?? 1) - dt * 2) : 1;
        const size = o.kind === 'blaze' ? (o.done ? 0 : 0.5 + 0.5 * (o.hp / o.full)) : o.shown;
        fl.visible = size > 0.02;
        fl.scale.setScalar(Math.max(0.02, size));
        for (const c of fl.children) if (c.userData.beat !== undefined) { c.scale.y = 1 + Math.sin(this.t * 11 + c.userData.beat) * 0.18; c.rotation.z = Math.sin(this.t * 7 + c.userData.beat) * 0.08; }
        if (size > 0.1 && Math.random() < dt * 9 && o.z - f.z < 420) this.spark(X + (Math.random() - 0.5) * 9, 9, -o.z, 0x6a6070, { speed: 2, up: 11, life: 2.6, size: 1.3, grow: 2.4, fall: -3 });
      }
      if (o.kind === 'ring') { const h = g.getObjectByName('hoop'); h.rotation.z = this.t; if (o.hit) { g.scale.multiplyScalar(1 + dt * 3); if (g.scale.x > 1.5) g.visible = false; h.material.color.set(0x7ee787); } else if (o.done) h.material.color.set(0x9a93a8); }
      if (o.kind === 'birds') for (const b of g.getObjectByName('birds').children) for (const w of b.children) if (w.userData.side) w.rotation.z = w.userData.side * Math.sin(this.t * 12 + b.position.x) * 0.6;
      if (o.kind === 'bolt') { const on = f.strikes(o), ready = (f.time + o.beat) % 1.9; g.getObjectByName('flash').visible = on; g.getObjectByName('warn').material.opacity = 0.06 + ready * 0.12; }
      if (o.kind === 'bomb') {
        const b = g.getObjectByName('bomb');
        b.position.y = o.alt * FT; b.rotation.x = this.t * 3; g.visible = o.z - f.z < 300 && o.alt > 5;
        ring.position.y = Math.max(0.8, ground(f.land, X, o.z) + 0.8); ring.scale.setScalar(1 + Math.sin(this.t * 10) * 0.12);
        if (g.visible && Math.random() < dt * 24) this.spark(X, o.alt * FT + 3, -o.z, 0xff8a2a, { speed: 2, life: 0.7, size: 1, fall: 0 });
      }
      if (o.kind === 'smoke' && Math.random() < dt * 13 && o.z - f.z < 430) this.spark(X + (Math.random() - 0.5) * 6, 2 + Math.random() * 30, -o.z, Math.random() > 0.5 ? 0x4f4858 : 0x6d6478, { speed: 1.2, up: 13, life: 3, size: 3.4, grow: 2, fall: -2 });
      const spin = g.getObjectByName('spin');
      if (spin) spin.rotation.y = this.t * 2;
    }
    this.coins.count = coin;
    this.coins.instanceMatrix.needsUpdate = true;
    for (const [o, g] of this.seen) if (!live.has(o)) { this.world.remove(g); this.seen.delete(o); }
  }

  /** Water and crates on the way down. */
  dropsDown(f) {
    const live = new Set(f.drops);
    this.falling = this.falling.filter((o) => { if (live.has(o.d)) return true; this.world.remove(o.mesh); return false; });
    for (const d of f.drops) {
      let o = this.falling.find((x) => x.d === d);
      if (!o) { o = { d, mesh: d.kind === 'crate' ? M.crate() : new THREE.Mesh(ball(1.7, 1), new THREE.MeshBasicMaterial({ color: 0x7fe0ff })) }; this.world.add(o.mesh); this.falling.push(o); }
      const k = 1 - Math.max(0, d.left) / d.t;
      const y0 = d.alt0 * FT - 4;
      o.mesh.position.set((d.x0 + (d.x - d.x0) * k) * HALF, y0 * (1 - k * k) + 1, -(d.z0 + (d.z - d.z0) * k));
      if (d.kind === 'crate') o.mesh.rotation.set(k * 2, k * 3, 0);
      else for (let i = 0; i < 3; i++) this.spark(o.mesh.position.x, o.mesh.position.y, o.mesh.position.z, i ? 0xbff2ff : 0x5fc8f0, { speed: 3, life: 0.5, size: 0.7, fall: 6 });
    }
  }

  draw(f, dt) {
    this.t += dt;
    const X = f.x * HALF, Y = f.alt * FT, Z = -f.z;
    if (this.land.land !== f.land) this.land.set(f.land, f.night);
    const h = this.heli;
    h.group.position.set(X, Y + Math.sin(this.t * 2.2) * 0.2, Z);
    h.group.rotation.set(-0.1 * Math.min(1.4, f.speed / 60) + f.climb * 0.1, -f.bank * 0.22, -f.bank * 0.36 - f.gust * 0.25);
    h.group.visible = !(f.hurt > 0 && f.over !== 'lost' && Math.sin(this.t * 32) > 0.45);
    if (f.over === 'lost') { h.group.rotation.y += this.t * 5; h.group.position.y = Math.max(3, Y - (this.fallen = (this.fallen || 0) + dt * 13)); if (Math.random() < 0.5) this.spark(X, h.group.position.y, Z, 0x5a5468, { speed: 3, up: 5, life: 1.3, size: 1.2, grow: 2, fall: -2 }); } else this.fallen = 0;
    h.rotor.rotation.y += dt * 30; h.tail.rotation.x += dt * 34; h.lamp.visible = Math.sin(this.t * 7) > 0;
    this.bubble.visible = f.hero > 0 && (f.hero > 3 || Math.sin(this.t * 16) > 0);
    this.bubble.position.set(X, Y, Z);
    this.spot.visible = f.night || f.land === 4;
    this.spot.position.set(X, Y - 1, Z - 2); this.spot.rotation.x = f.hover ? 0 : 0.7;

    const gy = Math.max(0.3, ground(f.land, X, f.z));
    const t = f.target();
    const onLedge = t && t.kind === 'winch' && f.land !== 3 && Math.abs(t.z - f.z) < 7 && Math.abs(t.x * HALF - X) < 7;
    this.shadow.position.set(X, (onLedge ? LEDGE_Y : gy) + 0.45, Z);
    this.shadow.material.opacity = 0.38 - Math.min(0.22, Y / 420);

    // The bucket, the crate, the rope.
    const wantBucket = f.needsWater, wantCrate = f.job && f.job.kind === 'drop';
    const swing = f.bank * -1.4;
    this.bucket.visible = wantBucket && !f.over; this.crate.visible = !!wantCrate && f.reload <= 0 && !f.over;
    const low = Math.min(5.2, Math.max(2.4, Y - gy - 1.5));
    for (const b of [this.bucket, this.crate]) { b.position.set(X + swing, Y - 2 - low, Z + 0.6); b.rotation.z = swing * 0.12; }
    this.bucketWater.visible = f.water > 0 || f.scoop > 0;
    let ropeTo = this.bucket.visible || this.crate.visible ? low + 1 : 0, ropeX = swing;
    this.sling.visible = false;
    if (f.winching > 0 && t) {
      const top = f.land === 3 ? 4.5 : LEDGE_Y + 5;
      const reach = Math.max(2, Y - 2 - top), k = f.winching < 0.5 ? f.winching * 2 : 2 - f.winching * 2;
      ropeTo = reach * Math.min(1, k) + 1; ropeX = (t.x * HALF - X) * Math.min(1, k) * 0.9;
      this.sling.visible = true;
      this.sling.position.set(X + ropeX, Y - 1.6 - ropeTo, Z); this.sling.rotation.x = Math.PI / 2;
    }
    this.rope.visible = ropeTo > 0;
    this.rope.position.set(X, Y - 1.5, Z + 0.4); this.rope.scale.y = Math.hypot(ropeTo, ropeX) || 1; this.rope.rotation.z = Math.atan2(ropeX, ropeTo || 1);

    // Where it would land.
    const showAim = !f.over && ((wantBucket && f.water > 0) || wantCrate);
    this.aim.visible = showAim;
    const a = f.aim(), hit = showAim ? f.onTarget(t, a) : 0;
    const ay = showAim ? Math.max(0.6, ground(f.land, a.x * HALF, a.z)) + (t && t.crater && hit ? 16 : 1.4) : 0;
    this.aim.position.set(a.x * HALF, ay, -a.z);
    const col = hit === 2 ? 0x5dff8f : hit ? 0xb6ff5d : 0xffffff;
    this.aimRing.material.color.set(col); this.aimDot.material.color.set(col);
    this.aim.scale.setScalar(hit ? 1.15 + Math.sin(this.t * 14) * 0.08 : 1);
    this.path.forEach((p, i) => { p.visible = showAim; const k = (i + 1) / 10; p.position.set(X + (a.x * HALF - X) * k, (Y - 5) * (1 - k * k) + ay * k * k, Z - (a.z - f.z) * k); p.material.color.set(col); });

    this.things(f, dt);
    this.dropsDown(f);

    // Weather.
    if (f.land === 2 && Math.random() < dt * 60) this.spark(X + (Math.random() - 0.5) * 90, Y + 25, Z - 30 - Math.random() * 90, 0xffffff, { speed: 3, vx: f.gust * 30, life: 2.2, size: 0.3, fall: 7 });
    if (f.land === 3 && Math.random() < dt * 70) this.spark(X + (Math.random() - 0.5) * 80, Y + 28, Z - 20 - Math.random() * 80, 0xa8d8ea, { speed: 1, vx: f.gust * 30, life: 1.1, size: 0.17, fall: 60 });
    if (f.land === 4 && Math.random() < dt * 32) this.spark(X + (Math.random() - 0.5) * 100, 4 + Math.random() * 30, Z - 30 - Math.random() * 110, 0xff9a3d, { speed: 3, up: 7, life: 2, size: 0.3, fall: -3 });
    if (Math.abs(f.gust) > 0.26 && Math.random() < dt * 26) this.spark(X - Math.sign(f.gust) * 26, Y + (Math.random() - 0.5) * 24, Z - 14 - Math.random() * 30, 0xffffff, { speed: 1, vx: Math.sign(f.gust) * 75, life: 0.6, size: 0.13, long: 14, fall: 0 });
    if (f.chase !== null && f.chase < 90) { this.shake = Math.max(this.shake, (90 - f.chase) / 500); if (Math.random() < dt * (100 - f.chase)) this.spark(X + (Math.random() > 0.5 ? 1 : -1) * (12 + Math.random() * 22), Y - 6 + Math.random() * 10, Z + 14, 0xffffff, { speed: 4, vz: -f.speed * 1.25, life: 0.9, size: 2.4, grow: 2, fall: 3 }); }

    let n = 0;
    for (const b of this.bit) {
      if (b.life <= 0) continue;
      b.life -= dt;
      b.vy -= b.fall * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.size += b.grow * dt;
      const k = Math.max(0, b.life / b.full);
      this.m.compose(this.v.set(b.x, b.y, b.z), this.q.identity(), this.s.setScalar(b.size * Math.min(1, k * 2.4)).setX(b.size * b.long * Math.min(1, k * 2.4)));
      this.bits.setMatrixAt(n, this.m);
      this.bits.setColorAt(n, this.c.set(b.color));
      n++;
    }
    this.bits.count = n;
    this.bits.instanceMatrix.needsUpdate = this.bits.instanceColor.needsUpdate = true;

    this.camera(f, dt, X, Y, Z);
    this.land.update(f.z, this.t, dt, this.cam.position);
    this.gl.render(this.scene, this.cam);
  }

  /** Behind and a little above; higher and looking down when there is someone or something below. */
  camera(f, dt, X, Y, Z) {
    const t = f.target();
    const near = t && f.hover ? 1 : 0;
    this.camHover += (near - this.camHover) * Math.min(1, dt * 2.6);
    const k = this.camHover;
    this.camX += (X * 0.86 - this.camX) * Math.min(1, dt * 5);
    this.camY += (Y - this.camY) * Math.min(1, dt * 5);
    // Dropping something: look down a bit, to see where it would land.
    const drops = f.job && ['fire', 'blaze', 'drop'].includes(f.job.kind) ? 1 : 0;
    this.camDown = (this.camDown || 0) + (drops - (this.camDown || 0)) * Math.min(1, dt * 2);
    const fast = Math.max(0, f.speed - 60) / 40;
    this.shake = Math.max(0, this.shake - dt * 2);
    const j = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : this.shake * 1.6;
    this.cam.position.set(this.camX + k * 9 + (Math.random() - 0.5) * j, this.camY + 8.5 + k * 9 + this.camDown * 2.5 + (Math.random() - 0.5) * j, Z + 23 + k * 5 + fast * 3);
    this.look.set(this.camX * 0.94 + X * 0.06 - k * 1, this.camY - 3.4 - k * 9 - this.camDown * 4, Z - 34 + k * 30);
    this.cam.lookAt(this.look);
  }

  /** Where something is on the screen, or null when it is behind. */
  place(x, alt, z) {
    this.v.set(x * HALF, alt * FT, -z).project(this.cam);
    if (this.v.z > 1) return null;
    return { x: (this.v.x + 1) / 2 * window.innerWidth, y: (1 - this.v.y) / 2 * window.innerHeight };
  }

  /** Fewer dots on a slow device. */
  watch(ms) {
    this.slow = this.slow * 0.95 + ms * 0.05;
    if (this.slow > 30 && this.ratio > 0.8) { this.ratio = Math.max(0.75, this.ratio * 0.8); this.slow = 18; this.size(); }
  }
}
