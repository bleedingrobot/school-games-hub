/**
 * What the pupil sees: the renderer, sky, sun, camera and the smoke and sparks round the cars. It draws whichever Race it is given, and turns
 * its own quality down on a slow Chromebook. From Overdrive Riot by 0xInsiderhq (MIT), split from its main.js; the camera behind the car,
 * the showroom, the best-lap ghost and the quality steps are the hub's.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildCarMesh, poseCar } from './cars.js';
import { FX } from './fx.js';
import { DUST, wrapA } from './race.js';
import { dressTrack } from './track.js';

const V = THREE.Vector3;
const rr = (a, b) => a + Math.random() * (b - a);
const up = new V(0, 1, 0);

/** Picture quality, best first: sharpness, glow and shadows. A slow computer steps down (tune). */
const QUALITY = [{ ratio: 2, glow: true, shadow: 2048 }, { ratio: 1.25, glow: true, shadow: 1024 }, { ratio: 1, glow: false, shadow: 1024 }, { ratio: 0.75, glow: false, shadow: 0 }];
const KEEP = 'ovr-quality'; // This computer's, not the pupil's, so it isn't one of the saved overdrive.* keys.

const SKY = `uniform vec3 top, hor, bot, sunCol, sunDir; uniform float stars; varying vec3 vD;
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main(){ vec3 d = normalize(vD); float y = d.y;
    vec3 c = y > 0.0 ? mix(hor, top, pow(clamp(y, 0.0, 1.0), 0.5)) : mix(hor, bot, pow(clamp(-y, 0.0, 1.0), 0.4));
    float s = max(dot(d, normalize(sunDir)), 0.0); c += sunCol * (pow(s, 1200.0) * 2.2 + pow(s, 16.0) * 0.14);
    if (stars > 0.5 && y > 0.02) { vec2 uv = vec2(atan(d.z, d.x), asin(y)) * 160.0; vec2 id = floor(uv); float r = h21(id); if (r > 0.994) { float b = smoothstep(0.3, 0.0, length(fract(uv) - 0.5)); c += vec3(0.9, 0.95, 1.0) * b * (r - 0.994) * 160.0 * min(1.0, y * 4.0); } }
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export class Stage {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.ACESFilmicToneMapping;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0, 100, 300);
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.5, 2000);
    const pmrem = new THREE.PMREMGenerator(r);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    const sun = this.sun = new THREE.DirectionalLight(0xffffff, 2);
    Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 240 });
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
    this.sunDir = new V(0.5, 0.6, 0.4).normalize();
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1400, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, fragmentShader: SKY,
      uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: new V() }, sunCol: { value: new THREE.Color() }, stars: { value: 0 } },
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }',
    }));
    this.sky.frustumCulled = false; this.sky.renderOrder = -10;
    this.scene.add(this.hemi, sun, sun.target, this.sky);
    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.5, 0.45, 2.6);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.fx = new FX(this.scene);
    this.cam = { fixed: false, yaw: 0, pitch: 0.5, dist: 20, tgt: new V(), snap: true, fov: 50 };
    this.race = null; this.view = 'menu'; this.viewT = 0; this.pyroT = 0; this.ghost = null;
    this.slow = 0; this.seen = 0;
    let q = 0;
    try { q = Number(localStorage.getItem(KEEP)) || 0; } catch { /* Best quality. */ }
    this.setQuality(Math.min(QUALITY.length - 1, q));
    addEventListener('resize', () => this.resize());
  }

  setQuality(n) {
    this.level = n;
    const q = QUALITY[n], sun = this.sun, on = q.shadow > 0;
    if (this.renderer.shadowMap.enabled !== on) { this.renderer.shadowMap.enabled = on; this.scene.traverse((o) => { for (const m of [o.material].flat()) if (m) m.needsUpdate = true; }); }
    sun.castShadow = on;
    if (on && sun.shadow.mapSize.x !== q.shadow) { sun.shadow.mapSize.set(q.shadow, q.shadow); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    this.resize();
  }

  /** Called with each frame's length while racing: two slow seconds turn the quality down a step. */
  tune(ms) {
    if (ms > 250) return; // Coming back to the tab.
    this.seen++; this.slow += ms > 27 ? 1 : 0;
    if (this.seen < 90) return;
    if (this.slow > 55 && this.level < QUALITY.length - 1) { this.setQuality(this.level + 1); try { localStorage.setItem(KEEP, String(this.level)); } catch { /* Tried again next time. */ } }
    this.seen = 0; this.slow = 0;
  }

  resize() {
    const w = innerWidth || 1, h = innerHeight || 1, ratio = Math.min(devicePixelRatio || 1, QUALITY[this.level].ratio);
    this.renderer.setPixelRatio(ratio); this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(ratio); this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    // In the garage the lists cover the left (or the bottom, on a tall screen): the car stands in what is left.
    if (this.view === 'show') this.camera.setViewOffset(w, h, w / h > 1.17 ? -w * 0.24 : 0, w / h > 1.17 ? 0 : h * 0.2, w, h); else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.fx.setScale(h * ratio / (2 * Math.tan(this.camera.fov * Math.PI / 360)));
  }

  planet(pl) {
    const u = this.sky.material.uniforms, { fog } = this.scene;
    u.top.value.setHex(pl.sky[0]); u.hor.value.setHex(pl.sky[1]); u.bot.value.setHex(pl.sky[2]); u.sunCol.value.setHex(pl.sunCol); u.stars.value = pl.stars;
    this.sunDir.set(...pl.sunDir).normalize(); u.sunDir.value.copy(this.sunDir);
    fog.color.setHex(pl.fog[0]); fog.near = pl.fog[1]; fog.far = pl.fog[2];
    this.hemi.color.setHex(pl.hemi[0]); this.hemi.groundColor.setHex(pl.hemi[1]); this.hemi.intensity = pl.hemi[2];
    this.scene.environmentIntensity = pl.env * 0.45;
    this.sun.color.setHex(pl.sunCol); this.sun.intensity = pl.sunInt;
    this.renderer.toneMappingExposure = pl.expo; this.bloom.strength = pl.bloom;
  }

  drop(root) { this.scene.remove(root); root.traverse((o) => o.geometry?.dispose()); }
  clear() {
    this.setGhost(null);
    const r = this.race;
    if (!r) return;
    r.combat.clear();
    for (const c of r.cars) this.drop(c.m.root);
    this.scene.remove(r.T.group); r.T.dispose();
    this.race = null;
  }

  /** view: 'race', 'menu' (rivals racing behind the menu) or 'show' (the pupil's car on the start line). */
  setRace(race, view) {
    this.race = race; this.view = view; this.viewT = 0; this.pyroT = 0;
    dressTrack(race.T, this.renderer);
    this.scene.add(race.T.group);
    this.planet(race.T.pl);
    race.T.setLights(view === 'race' ? 0 : 6);
    for (const c of race.cars) this.dress(c);
    this.cam.snap = true;
    this.resize();
  }
  dress(c) {
    if (c.m) this.drop(c.m.root);
    c.m = buildCarMesh(c.model, c.color, c.finish);
    this.scene.add(c.m.root);
  }

  /** The best lap so far, as a see-through car: [{ x, y, z, h }] 20 times a second. */
  setGhost(frames, model = 'buggy') {
    if (this.ghost) { this.drop(this.ghost.m.root); this.ghost = null; }
    if (!frames) return;
    const m = buildCarMesh(model, 0x9fe4ff), see = new THREE.MeshBasicMaterial({ color: 0x9fe4ff, transparent: true, opacity: 0.22, depthWrite: false });
    m.root.traverse((o) => { if (o.isMesh) { o.material = see; o.castShadow = false; } });
    m.aura.visible = false;
    for (const f of m.flames) f.visible = false;
    this.scene.add(m.root);
    this.ghost = { frames, m };
  }
  poseGhost(t) {
    const g = this.ghost, k = t * 20, f = g?.frames[Math.floor(k)], n = g?.frames[Math.floor(k) + 1] ?? f;
    if (!g) return;
    g.m.root.visible = !!f;
    if (!f) return;
    const a = k % 1;
    g.m.root.position.set(f.x + (n.x - f.x) * a, f.y + (n.y - f.y) * a, f.z + (n.z - f.z) * a);
    g.m.root.rotation.y = f.h + wrapA(n.h - f.h) * a;
  }

  /** After the race's own tick: cars, smoke, weather and the camera. */
  step(dt) {
    const { race, fx } = this, T = race.T;
    this.viewT += dt;
    for (const c of race.cars) { poseCar(c, dt, race.t); if (c.alive) this.trail(c, dt); }
    if (this.pyroT > 0) { this.pyroT -= dt; for (const p of T.pyro) if (!p.volcano) for (let k = 0; k < 3; k++) fx.add.spawn(p.pos, new V(rr(-1, 1), rr(9, 15), rr(-1, 1)), rr(0.4, 0.8), rr(0.9, 1.4), rr(2, 3), 0xffe08a, 0xff3a0a, 1, 0, 1, -2, 2.2); }
    this.weather(dt);
    T.update(dt, race.t);
    fx.update(dt);
    this.follow(dt);
  }
  draw() { if (QUALITY[this.level].glow) this.composer.render(); else this.renderer.render(this.scene, this.camera); }

  follow(dt) {
    const { cam, race, camera } = this, { T } = race, p = race.player, tall = camera.aspect < 1;
    const tgt = new V();
    let yaw = cam.yaw, pitch = 0.4, dist = 24, fov = 36, quick = 5, lift = 1;
    if (this.view === 'menu') { const l = race.order[0]; tgt.set(l.pos.x + l.vel.x * 0.5, l.y, l.pos.z + l.vel.z * 0.5); yaw = race.t * 0.07 + 0.6; }
    else if (this.view === 'show') { tgt.set(p.pos.x, p.y + 0.3, p.pos.z); yaw = p.h + 0.75 + Math.sin(this.viewT * 0.4) * 0.6; pitch = 0.26; dist = tall ? 21 : 15; }
    else if (race.phase === 'intro') { const g = T.gridSlot(1), k = Math.min(1, race.introT / 2.6); tgt.set(T.px[g.i], T.py[g.i] + 1, T.pz[g.i]); yaw = T.ang[g.i] + Math.PI + 0.75 - k * 0.6; pitch = 0.3 + k * 0.12; dist = 17 + k * 5; }
    else if (race.phase === 'done' || race.phase === 'over') { tgt.set(p.pos.x, p.y, p.pos.z); yaw = p.h + Math.PI + 0.8 + race.doneT * 0.3; pitch = 0.36; dist = 17; }
    else if (cam.fixed) { tgt.set(p.pos.x + p.vel.x * 0.32, p.y, p.pos.z + p.vel.z * 0.32); yaw = Math.PI / 4; pitch = 0.74; dist = tall ? 50 : 34; }
    else {
      // Behind the car, looking the way it is going rather than the way its nose slides.
      const way = p.speed > 6 && p.fwdSpeed > 0 ? Math.atan2(p.vel.x, p.vel.z) : p.h;
      tgt.set(p.pos.x + p.vel.x * 0.16, p.y, p.pos.z + p.vel.z * 0.16); yaw = p.h + wrapA(way - p.h) * 0.5 + Math.PI; pitch = tall ? 0.5 : 0.38; dist = tall ? 21 : 14.5; fov = 52; quick = 4.2; lift = 2;
    }
    const boost = p && (p.nitroT > 0 || p.overT > 0) && race.phase === 'race' ? 6 : 0;
    const k = cam.snap ? 1 : 1 - Math.exp(-dt * quick);
    cam.tgt.lerp(tgt, cam.snap ? 1 : 1 - Math.exp(-dt * (fov > 50 ? 12 : 7)));
    cam.yaw += wrapA(yaw - cam.yaw) * k; cam.pitch += (pitch - cam.pitch) * k; cam.dist += (dist - cam.dist) * k;
    cam.fov += (fov + boost - cam.fov) * (cam.snap ? 1 : Math.min(1, dt * 4)); cam.snap = false;
    if (Math.abs(camera.fov - cam.fov) > 0.01) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
    const s = Math.min(0.8, race.shake) * (this.still ? 0 : fov > 50 ? 0.45 : 1);
    race.shake = Math.max(0, race.shake - dt * 2.2);
    const flat = Math.cos(cam.pitch) * cam.dist;
    camera.position.set(cam.tgt.x + Math.sin(cam.yaw) * flat + rr(-1, 1) * s, cam.tgt.y + Math.sin(cam.pitch) * cam.dist + rr(-1, 1) * s, cam.tgt.z + Math.cos(cam.yaw) * flat + rr(-1, 1) * s);
    camera.up.copy(up); camera.lookAt(cam.tgt.x, cam.tgt.y + lift, cam.tgt.z);
    this.sun.position.copy(cam.tgt).addScaledVector(this.sunDir, 110); this.sun.target.position.copy(cam.tgt);
    this.sky.position.copy(camera.position);
    // The start sign never fills the screen: it goes as the camera passes through it.
    T.gantry.visible = this.view !== 'race' || race.phase !== 'race' || camera.position.distanceTo(T.gantry.position) > 16;
  }

  at(c, x, y, z) { const s = Math.sin(c.h), co = Math.cos(c.h); return new V(c.pos.x + x * co + z * s, c.y + y, c.pos.z - x * s + z * co); }
  trail(c, dt) {
    const { fx, race } = this, dust = DUST[race.T.def.planet], sp = c.speed, slide = Math.abs(c.slip || 0) > 4;
    if (c.onGround && !c.m.floats && (slide || (c.in.thr > 0.5 && sp < 9 && race.phase === 'race') || (sp > 12 && Math.random() < 0.25))) {
      for (const sx of [-1.1, 1.1]) fx.smoke.spawn(this.at(c, sx, 0.25, -1.3), new V(rr(-1, 1), rr(0.6, 1.6), rr(-1, 1)), rr(0.5, 1.0), 0.5, slide ? 2.6 : 1.6, dust, dust, slide ? 0.4 : 0.2, 0, 1.6, -0.6);
    }
    const over = c.overT > 0;
    if (c.nitroT > 0 || over) for (const e of c.m.exhaust) fx.add.spawn(this.at(c, e.x, e.y, e.z), new V(-Math.sin(c.h) * 8, 1, -Math.cos(c.h) * 8), 0.2, over ? 1 : 0.7, 0.15, over ? 0xffe08a : 0x9ad8ff, over ? 0xff7a10 : 0x2a5aff, 1, 0, 2, 0, 2.6);
    if (c.hp < c.maxHp * 0.45 && Math.random() < dt * 22) fx.smoke.spawn(this.at(c, 0, 1.3, -1.2), new V(rr(-0.5, 0.5), rr(2, 3.5), rr(-0.5, 0.5)), rr(0.8, 1.4), 0.6, 2.4, 0x2a2624, 0x111111, 0.5, 0, 0.5, -1);
    if (c.hp < c.maxHp * 0.22 && Math.random() < dt * 26) fx.add.spawn(this.at(c, rr(-0.4, 0.4), 1.3, -1.1), new V(0, rr(2, 4), 0), rr(0.25, 0.45), 0.7, 0.2, 0xffd080, 0xff3a0a, 1, 0, 0, -2, 2.2);
  }

  weather(dt) {
    const { fx, race } = this, kind = race.T.pl.ambient, c = this.cam.tgt, at = (r, y) => new V(c.x + rr(-r, r), c.y + y, c.z + rr(-r, r));
    if (kind === 'snow') for (let k = 0; k < 70 * dt; k++) fx.smoke.spawn(at(42, rr(12, 22)), new V(rr(-1.5, 1.5), -4, rr(-1, 2)), 5, 0.22, 0.22, 0xffffff, 0xeef6ff, 0.9, 0.9, 0.2, 0);
    else if (kind === 'rain') for (let k = 0; k < 160 * dt; k++) fx.add.spawn(at(40, rr(10, 22)), new V(1.5, -42, 0.5), 0.6, 0.11, 0.11, 0x6a8aff, 0x8ab0ff, 0.55, 0.55, 0, 0, 0.7);
    else if (kind === 'embers') {
      for (let k = 0; k < 40 * dt; k++) fx.add.spawn(at(40, rr(-2, 2)), new V(rr(-1, 1), rr(2, 5), rr(-1, 1)), rr(2, 4), 0.25, 0.05, 0xffb050, 0xff3a00, 1, 0, 0.2, -0.5, 2);
      for (const p of race.T.pyro) if (p.volcano && Math.random() < dt * 6) fx.add.spawn(p.pos, new V(rr(-3, 3), rr(10, 22), rr(-3, 3)), rr(1.5, 3), 3, 1, 0xffd080, 0xff2a00, 1, 0, 0.2, 9, 2.5);
    } else if (kind === 'dust') for (let k = 0; k < 6 * dt; k++) fx.smoke.spawn(at(40, rr(0, 3)), new V(rr(3, 6), rr(0, 0.5), rr(1, 2)), rr(4, 6), 2, 7, 0xe0a878, 0xd09868, 0.14, 0, 0, 0);
  }

  firework() {
    const p = this.race.player, cols = [0xff3a3a, 0xffd84a, 0x3ad8ff, 0x7dff3a, 0xff3ad8, 0xffffff], col = cols[Math.floor(Math.random() * cols.length)];
    const c = new V(p.pos.x + rr(-14, 14), p.y + rr(7, 13), p.pos.z + rr(-14, 14));
    for (let k = 0; k < 60; k++) this.fx.add.spawn(c, new V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize().multiplyScalar(rr(8, 13)), rr(1, 1.8), 0.6, 0.15, 0xffffff, col, 1, 0, 1.2, 5, 2.6);
    this.fx.flash(c, col, 60, 0.5);
  }
}
