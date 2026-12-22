/** Glowing and smoky particles, flashes and rings of light. From Overdrive Riot by 0xInsiderhq (MIT: see LICENSE), without its weapons. */
import * as THREE from 'three';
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
    this.add = new Particles(3000, true); this.smoke = new Particles(1400, false);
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
  update(dt) {
    this.add.update(dt); this.smoke.update(dt);
    for (const l of this.flashes) if (l.userData.t > 0) { l.userData.t -= dt; l.intensity = Math.max(0, l.userData.t / l.userData.life) * l.userData.p; }
    for (const r of this.rings) if (r.userData.t < 1) { r.userData.t += dt / 0.45; const t = Math.min(1, r.userData.t); r.scale.setScalar(0.5 + t * r.userData.s); r.material.opacity = (1 - t) * 0.9; if (t >= 1) r.visible = false; }
  }
}
