// Particles, explosions, projectiles, mines and track pickups.
import * as THREE from 'three';
import { textTex } from './track.js';
const V = THREE.Vector3, rr = (a, b) => a + Math.random() * (b - a);

const VS = `attribute float size; attribute vec4 rgba; varying vec4 vC; uniform float uScale;
void main(){ vC = rgba; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * uScale / max(0.5, -mv.z); gl_Position = projectionMatrix * mv; }`;
const FS = `varying vec4 vC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = clamp(1.0 - d, 0.0, 1.0); a = a * a * (3.0 - 2.0 * a); if (a < 0.01) discard; gl_FragColor = vec4(vC.rgb, vC.a * a); }`;
const _c = new THREE.Color();
class Particles {
  constructor(max, additive) {
    this.max = max; this.n = 0;
    const f = (k) => new Float32Array(max * k);
    Object.assign(this, { p: f(3), v: f(3), age: f(1), life: f(1), s0: f(1), s1: f(1), c0: f(3), c1: f(3), a0: f(1), a1: f(1), drag: f(1), grav: f(1) });
    const g = new THREE.BufferGeometry();
    this.aP = new THREE.BufferAttribute(new Float32Array(max * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.aS = new THREE.BufferAttribute(new Float32Array(max), 1).setUsage(THREE.DynamicDrawUsage);
    this.aC = new THREE.BufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.aP); g.setAttribute('size', this.aS); g.setAttribute('rgba', this.aC); g.setDrawRange(0, 0);
    this.mat = new THREE.ShaderMaterial({ uniforms: { uScale: { value: 500 } }, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = additive ? 3 : 2;
  }
  spawn(pos, vel, life, s0, s1, c0, c1, a0, a1, drag = 0, grav = 0, bright = 1) {
    if (this.n >= this.max) return; const i = this.n++;
    this.p[i * 3] = pos.x; this.p[i * 3 + 1] = pos.y; this.p[i * 3 + 2] = pos.z;
    this.v[i * 3] = vel ? vel.x : 0; this.v[i * 3 + 1] = vel ? vel.y : 0; this.v[i * 3 + 2] = vel ? vel.z : 0;
    this.age[i] = 0; this.life[i] = life; this.s0[i] = s0; this.s1[i] = s1;
    _c.setHex(c0).multiplyScalar(bright); this.c0[i * 3] = _c.r; this.c0[i * 3 + 1] = _c.g; this.c0[i * 3 + 2] = _c.b;
    _c.setHex(c1).multiplyScalar(bright); this.c1[i * 3] = _c.r; this.c1[i * 3 + 1] = _c.g; this.c1[i * 3 + 2] = _c.b;
    this.a0[i] = a0; this.a1[i] = a1; this.drag[i] = drag; this.grav[i] = grav;
  }
  move(d, s) {
    for (const k of ['p', 'v', 'c0', 'c1']) { const a = this[k]; a[d * 3] = a[s * 3]; a[d * 3 + 1] = a[s * 3 + 1]; a[d * 3 + 2] = a[s * 3 + 2]; }
    for (const k of ['age', 'life', 's0', 's1', 'a0', 'a1', 'drag', 'grav']) this[k][d] = this[k][s];
  }
  update(dt) {
    const P = this.aP.array, S = this.aS.array, C = this.aC.array; let i = 0;
    while (i < this.n) {
      this.age[i] += dt; if (this.age[i] >= this.life[i]) { this.n--; if (i !== this.n) this.move(i, this.n); continue; }
      const k = i * 3, dr = Math.max(0, 1 - this.drag[i] * dt);
      this.v[k] *= dr; this.v[k + 1] = this.v[k + 1] * dr - this.grav[i] * dt; this.v[k + 2] *= dr;
      this.p[k] += this.v[k] * dt; this.p[k + 1] += this.v[k + 1] * dt; this.p[k + 2] += this.v[k + 2] * dt;
      const t = this.age[i] / this.life[i];
      P[k] = this.p[k]; P[k + 1] = this.p[k + 1]; P[k + 2] = this.p[k + 2];
      S[i] = this.s0[i] + (this.s1[i] - this.s0[i]) * t;
      C[i * 4] = this.c0[k] + (this.c1[k] - this.c0[k]) * t; C[i * 4 + 1] = this.c0[k + 1] + (this.c1[k + 1] - this.c0[k + 1]) * t; C[i * 4 + 2] = this.c0[k + 2] + (this.c1[k + 2] - this.c0[k + 2]) * t;
      C[i * 4 + 3] = this.a0[i] + (this.a1[i] - this.a0[i]) * t;
      i++;
    }
    this.points.geometry.setDrawRange(0, this.n);
    this.aP.needsUpdate = true; this.aS.needsUpdate = true; this.aC.needsUpdate = true;
  }
}

const _v = new V(), _w = new V();
export class FX {
  constructor(scene) {
    this.scene = scene;
    this.add = new Particles(3500, true); this.smoke = new Particles(2200, false);
    scene.add(this.add.points); scene.add(this.smoke.points);
    this.flashes = []; for (let k = 0; k < 2; k++) { const l = new THREE.PointLight(0xff8a3a, 0, 22, 2); l.userData.t = 0; scene.add(l); this.flashes.push(l); }
    this.rings = []; const rm = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb060).multiplyScalar(2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    for (let k = 0; k < 6; k++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 32), rm.clone()); r.rotation.x = -Math.PI / 2; r.visible = false; r.userData.t = 1; scene.add(r); this.rings.push(r); }
  }
  setScale(s) { this.add.mat.uniforms.uScale.value = s; this.smoke.mat.uniforms.uScale.value = s; }
  flash(pos, col, power, life = 0.25) { const l = this.flashes.reduce((a, b) => (a.userData.t < b.userData.t ? a : b)); l.position.copy(pos); l.color.setHex(col); l.userData.p = power; l.userData.life = life; l.userData.t = life; l.intensity = power; }
  ring(pos, size, col = 0xffb060) { const r = this.rings.find((x) => x.userData.t >= 1) || this.rings[0]; r.position.copy(pos); r.position.y += 0.25; r.userData.t = 0; r.userData.s = size; r.material.color.setHex(col).multiplyScalar(2); r.visible = true; }
  sparks(pos, dir, n, col0 = 0xffe0a0, col1 = 0xff5a10, speed = 12) {
    for (let k = 0; k < n; k++) { _v.set(rr(-1, 1), rr(0, 1.2), rr(-1, 1)).normalize().multiplyScalar(rr(0.3, 1) * speed); if (dir) _v.addScaledVector(dir, speed * 0.6); this.add.spawn(pos, _v, rr(0.25, 0.6), rr(0.18, 0.32), 0.04, col0, col1, 1, 0.6, 1.2, 22, 2.2); }
  }
  explode(pos, size = 1, col = 0xff7a2a) {
    for (let k = 0; k < 26 * size; k++) { _v.set(rr(-1, 1), rr(-0.2, 1.2), rr(-1, 1)).normalize().multiplyScalar(rr(2, 9) * size); _w.copy(pos).addScaledVector(_v, 0.06); this.add.spawn(_w, _v, rr(0.35, 0.8), rr(1, 2) * size, rr(2.5, 4.8) * size, 0xffe8a8, col, 1, 0, 3, -3, 2.4); }
    for (let k = 0; k < 14 * size; k++) { _v.set(rr(-1, 1), rr(0.3, 1.5), rr(-1, 1)).multiplyScalar(rr(1, 4) * size); this.smoke.spawn(pos, _v, rr(1.2, 2.6), rr(1.2, 2) * size, rr(4, 6.5) * size, 0x6a605a, 0x3a3632, 0.42, 0, 1.6, -1.6); }
    for (let k = 0; k < 10 * size; k++) { _v.set(rr(-1, 1), rr(0.8, 2), rr(-1, 1)).multiplyScalar(rr(4, 11)); this.smoke.spawn(pos, _v, rr(0.7, 1.3), 0.45, 0.3, 0x1a1a1a, 0x101010, 1, 1, 0.3, 24); }
    this.sparks(pos, null, Math.round(22 * size), 0xffe0a0, 0xff5010, 18);
    this.flash(_w.copy(pos).add(new V(0, 1.5, 0)), 0xff8a3a, 90 * size, 0.35); this.ring(pos, 7 * size, col);
  }
  update(dt) {
    this.add.update(dt); this.smoke.update(dt);
    for (const l of this.flashes) if (l.userData.t > 0) { l.userData.t -= dt; l.intensity = Math.max(0, l.userData.t / l.userData.life) * l.userData.p; }
    for (const r of this.rings) if (r.userData.t < 1) { r.userData.t += dt / 0.45; const t = Math.min(1, r.userData.t); r.scale.setScalar(0.5 + t * r.userData.s); r.material.opacity = (1 - t) * 0.9; if (t >= 1) r.visible = false; }
  }
}

// ------------------------------------------------------------------ weapons and pickups
const boltGeo = new THREE.BoxGeometry(0.16, 0.16, 1.5);
const rocketGeo = (() => { const g = new THREE.CylinderGeometry(0.11, 0.13, 0.9, 8); g.rotateX(Math.PI / 2); return g; })();
export class Combat {
  constructor(scene, fx) {
    this.scene = scene; this.fx = fx; this.proj = []; this.mines = []; this.pickups = [];
    this.boltMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff2a0).multiplyScalar(4), toneMapped: false });
    this.rocketMat = new THREE.MeshStandardMaterial({ color: 0xcfd2d8, metalness: 0.8, roughness: 0.3, emissive: 0xff5a10, emissiveIntensity: 0.4 });
    this.mineBody = new THREE.MeshStandardMaterial({ color: 0x2a2b30, metalness: 0.8, roughness: 0.35 });
  }
  clear() {
    for (const p of this.proj) this.scene.remove(p.mesh); for (const m of this.mines) this.scene.remove(m.mesh); for (const p of this.pickups) this.scene.remove(p.mesh);
    this.proj = []; this.mines = []; this.pickups = [];
  }
  setupPickups(T) {
    if (typeof document === 'undefined') { // A bot's race (scripts/overdrive-play.mjs): the pickups count, but have no pictures.
      for (const s of T.pickupSpots) { const i = s.i, mesh = new THREE.Group(); mesh.position.set(T.px[i] + T.nx[i] * s.lat, T.py[i], T.pz[i] + T.nz[i] * s.lat); this.pickups.push({ spot: s, type: s.type, mesh, inner: new THREE.Group(), active: true, t: 0 }); }
      return;
    }
    const beamTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64); const t = new THREE.CanvasTexture(c); return t; })();
    const coinTex = textTex([{ text: '$', size: 200, color: '#3a2a00' }], { w: 256, h: 256, bg: '#ffcf3a' });
    for (const s of T.pickupSpots) {
      const g = new THREE.Group(), col = s.type === 'cash' ? 0xffc83a : 0x3aff7a;
      if (s.type === 'cash') { const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.18, 24), [new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: 1, roughness: 0.25 }), new THREE.MeshStandardMaterial({ map: coinTex, metalness: 0.8, roughness: 0.3, emissive: 0x6a4a00, emissiveIntensity: 0.6 }), new THREE.MeshStandardMaterial({ map: coinTex, metalness: 0.8, roughness: 0.3, emissive: 0x6a4a00, emissiveIntensity: 0.6 })]); coin.rotation.x = Math.PI / 2; g.add(coin); }
      else { const m = new THREE.MeshStandardMaterial({ color: 0x3aff7a, emissive: 0x16c04a, emissiveIntensity: 1.6, roughness: 0.3 }); g.add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 0.42), m)); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.3, 0.42), m)); }
      const inner = g; const wrap = new THREE.Group(); wrap.add(inner); inner.position.y = 1.3;
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 7, 16, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.4), alphaMap: beamTex, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
      beam.position.y = 3.5; wrap.add(beam);
      const i = s.i; wrap.position.set(T.px[i] + T.nx[i] * s.lat, T.py[i], T.pz[i] + T.nz[i] * s.lat);
      this.scene.add(wrap); this.pickups.push({ spot: s, type: s.type, mesh: wrap, inner, active: true, t: 0 });
    }
  }
  fire(car, race) {
    const st = car.st, cars = race.cars, f = new V(Math.sin(car.h), 0, Math.cos(car.h)), rocket = st.weapon >= 2, twin = st.weapon === 1 || st.weapon === 3;
    // pick a target in front: closest to the nose direction
    let tgt = null, best = 1e9;
    for (const o of cars) { if (o === car || !o.alive) continue; _v.set(o.pos.x - car.pos.x, 0, o.pos.z - car.pos.z); const d = _v.length(); if (d < 2 || d > (rocket ? 70 : 55)) continue; const a = Math.acos(Math.max(-1, Math.min(1, _v.dot(f) / d))); if (a > (rocket ? 0.75 : 0.34)) continue; const sc = a * 30 + d * 0.3; if (sc < best) { best = sc; tgt = o; } }
    const side = new V(f.z, 0, -f.x);
    const shots = twin ? [-0.45, 0.45] : [0];
    for (const off of shots) {
      const p = new V(car.pos.x, car.y + 1.0, car.pos.z).addScaledVector(f, 2.4).addScaledVector(side, off);
      let dir = f.clone();
      if (tgt && !rocket) { const lead = _v.set(tgt.pos.x, 0, tgt.pos.z).sub(new V(p.x, 0, p.z)); const tt = lead.length() / 80; lead.x += tgt.vel.x * tt; lead.z += tgt.vel.z * tt; dir = lead.normalize(); }
      const speed = rocket ? 40 : 80 + car.speed;
      const mesh = new THREE.Mesh(rocket ? rocketGeo : boltGeo, rocket ? this.rocketMat : this.boltMat); mesh.position.copy(p); this.scene.add(mesh);
      this.proj.push({ rocket, p, v: dir.multiplyScalar(speed).addScaledVector(rocket ? car.vel : new V(), rocket ? 0.6 : 0), owner: car, life: rocket ? 2.0 : 0.75, mesh, tgt, idx: car.idx, age: 0, dmg: rocket ? 30 : 14 });
    }
    race.sfxAt(rocket ? 'rocket' : 'zap', car.pos, car.isPlayer ? 1 : 0.7);
    this.fx.flash(new V(car.pos.x, car.y + 1.2, car.pos.z).addScaledVector(f, 2.6), rocket ? 0xff8a3a : 0xffe08a, rocket ? 25 : 12, 0.08);
  }
  dropMine(car, race) {
    const f = new V(Math.sin(car.h), 0, Math.cos(car.h));
    const g = new THREE.Group(); const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 0.26, 14), this.mineBody); disc.castShadow = true; g.add(disc);
    const lm = new THREE.MeshStandardMaterial({ color: 0x400000, emissive: 0xff1a1a, emissiveIntensity: 3 }); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lm); dome.position.y = 0.17; g.add(dome);
    for (let k = 0; k < 6; k++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 5), this.mineBody); const a = k / 6 * Math.PI * 2; sp.position.set(Math.cos(a) * 0.6, 0.05, Math.sin(a) * 0.6); sp.rotation.set(0, 0, 0); sp.rotation.z = -Math.cos(a) * 1.3; sp.rotation.x = Math.sin(a) * 1.3; g.add(sp); }
    const p = new V(car.pos.x, 0, car.pos.z).addScaledVector(f, -2.8); const q = {}; race.T.query(p.x, p.z, car.idx, q);
    if (q.gap) return false;
    const lim = race.T.hw - 0.8; if (Math.abs(q.off) > lim) { const sg = Math.sign(q.off); p.x -= q.nx * sg * (Math.abs(q.off) - lim); p.z -= q.nz * sg * (Math.abs(q.off) - lim); }
    p.y = q.y + 0.14; g.position.copy(p); this.scene.add(g);
    this.mines.push({ p, owner: car, arm: 0.5, life: 30, mesh: g, lm, dmg: car.st.mineDmg ?? 34 });
    if (this.mines.length > 24) { const old = this.mines.shift(); this.scene.remove(old.mesh); }
    race.sfxAt('mine', car.pos, car.isPlayer ? 1 : 0.6); return true;
  }
  update(dt, race) {
    const T = race.T, q = {}, fx = this.fx;
    for (let k = this.proj.length - 1; k >= 0; k--) {
      const pr = this.proj[k]; pr.age += dt; pr.life -= dt;
      if (pr.rocket) {
        const sp = Math.min(68, pr.v.length() + 50 * dt);
        if (pr.tgt && pr.tgt.alive) { _v.set(pr.tgt.pos.x - pr.p.x, 0, pr.tgt.pos.z - pr.p.z).normalize(); _w.set(pr.v.x, 0, pr.v.z).normalize(); const a = Math.atan2(_v.x, _v.z) - Math.atan2(_w.x, _w.z), da = Math.atan2(Math.sin(a), Math.cos(a)), turn = Math.max(-3.2 * dt, Math.min(3.2 * dt, da)); _w.applyAxisAngle(new V(0, 1, 0), turn); pr.v.set(_w.x * sp, 0, _w.z * sp); }
        else pr.v.setLength(sp);
        _v.copy(pr.p).addScaledVector(pr.v, -0.03); fx.smoke.spawn(_v, null, rr(0.6, 1.1), 0.5, 1.8, 0x8a8480, 0x3a3836, 0.5, 0, 0.5, -1.2);
        fx.add.spawn(_v, null, 0.12, 0.7, 0.2, 0xffd080, 0xff4a10, 1, 0, 0, 0, 2.5);
      } else fx.add.spawn(pr.p, null, 0.1, 0.55, 0.1, 0xffe9a0, 0xff7a20, 0.8, 0, 0, 0, 2);
      const ox = pr.p.x, oz = pr.p.z;
      pr.p.x += pr.v.x * dt; pr.p.z += pr.v.z * dt;
      T.query(pr.p.x, pr.p.z, pr.idx, q); pr.idx = q.i;
      pr.p.y += ((q.gap ? pr.p.y : q.y + 1.0) - pr.p.y) * Math.min(1, dt * 12);
      pr.mesh.position.copy(pr.p); pr.mesh.lookAt(_v.copy(pr.p).add(pr.v));
      let dead = pr.life <= 0, hitPos = null, victim = null;
      if (Math.abs(q.off) > T.hw + 0.3) { dead = true; hitPos = pr.p.clone(); }
      for (const c of race.cars) {
        if (!c.alive || (c === pr.owner && pr.age < 0.4)) continue;
        if (Math.abs(c.y + 0.8 - pr.p.y) > 1.8) continue;
        // distance from car to the segment travelled this tick
        const sx = pr.p.x - ox, sz = pr.p.z - oz, l2 = sx * sx + sz * sz || 1; let t = ((c.pos.x - ox) * sx + (c.pos.z - oz) * sz) / l2; t = Math.max(0, Math.min(1, t));
        const dx = ox + sx * t - c.pos.x, dz = oz + sz * t - c.pos.z;
        if (dx * dx + dz * dz < (pr.rocket ? 2.4 : 1.9)) { victim = c; hitPos = new V(ox + sx * t, pr.p.y, oz + sz * t); dead = true; break; }
      }
      if (dead) {
        if (victim) {
          race.damage(victim, pr.dmg, pr.owner, pr.rocket ? 'rocket' : 'bolt');
          const kb = pr.rocket ? 9 : 3; _v.copy(pr.v).setY(0).normalize(); victim.vel.addScaledVector(_v, kb); if (pr.rocket && victim.onGround) { victim.vy = 7; victim.onGround = false; victim.airT = 0; }
        }
        if (hitPos) { if (pr.rocket) { fx.explode(hitPos, 0.7); race.sfxAt('boom', hitPos, 0.7); race.shakeAt(hitPos, 0.35); } else { fx.sparks(hitPos, null, 10, 0xfff0b0, 0xff8a20, 10); fx.flash(hitPos, 0xffd080, 14, 0.1); race.sfxAt('hit', hitPos, 0.8); } }
        else if (pr.rocket) { fx.explode(pr.p, 0.4); race.sfxAt('boom', pr.p, 0.4); }
        this.scene.remove(pr.mesh); this.proj.splice(k, 1);
      }
    }
    for (let k = this.mines.length - 1; k >= 0; k--) {
      const m = this.mines[k]; m.arm -= dt; m.life -= dt;
      m.lm.emissiveIntensity = m.arm > 0 ? 0.5 : (Math.sin(race.t * 14) > 0 ? 5 : 0.4);
      let boom = m.life <= 0;
      if (m.arm <= 0) for (const c of race.cars) {
        if (!c.alive || c.inv > 0 || c.overT > 0 || (c === m.owner && m.arm > -1)) continue;
        if ((c.pos.x - m.p.x) ** 2 + (c.pos.z - m.p.z) ** 2 < 3.2 && Math.abs(c.y - m.p.y) < 1.4) {
          race.damage(c, m.dmg, m.owner, 'mine'); c.vy = 10; c.onGround = false; c.airT = 0; c.vel.multiplyScalar(0.4); c.h += (Math.random() - 0.5) * 1.6; boom = true; break;
        }
      }
      if (boom) { fx.explode(m.p, 0.9); race.sfxAt('boom', m.p, 0.9); race.shakeAt(m.p, 0.5); this.scene.remove(m.mesh); this.mines.splice(k, 1); }
    }
    for (const p of this.pickups) {
      p.inner.rotation.y += dt * 2.4; p.inner.position.y = 1.3 + Math.sin(race.t * 3 + p.spot.i) * 0.2;
      if (!p.active) { p.t -= dt; if (p.t <= 0) { p.active = true; p.mesh.visible = true; } continue; }
      for (const c of race.cars) {
        if (!c.alive) continue;
        if ((c.pos.x - p.mesh.position.x) ** 2 + (c.pos.z - p.mesh.position.z) ** 2 < 4.4 && Math.abs(c.y - p.mesh.position.y) < 2.5) {
          p.active = false; p.mesh.visible = false; p.t = 9; race.onPickup(c, p.type); fx.sparks(new V().copy(p.mesh.position).setY(p.mesh.position.y + 1.3), null, 14, p.type === 'cash' ? 0xfff0a0 : 0xa0ffb0, p.type === 'cash' ? 0xffa010 : 0x20c050, 7); break;
        }
      }
    }
  }
}
