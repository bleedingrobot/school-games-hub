/**
 * What the pupil sees: the renderer, sky, sun, the camera that flies behind the craft (loops, twisters and all), flames and sparks. It draws
 * whichever Race it is given, and turns its own quality down on a slow Chromebook. The hub's; sky and quality steps as in Overdrive Riot.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildCraft } from './craft.js';
import { FX } from './fx.js';
import { lerp, mod, smooth } from './geom.js';
import { dressTrack } from './world.js';

const V = THREE.Vector3;
const rr = (a, b) => a + Math.random() * (b - a);
/** Picture quality, best first. A slow computer steps down (tune). */
const QUALITY = [{ ratio: 2, glow: true, shadow: 2048 }, { ratio: 1.25, glow: true, shadow: 1024 }, { ratio: 1, glow: false, shadow: 1024 }, { ratio: 0.75, glow: false, shadow: 0 }];
const KEEP = 'hfg-quality'; // This computer's, not the pupil's, so it isn't one of the saved hyperforge.* keys.

const SKY = `uniform vec3 top, hor, bot, sunCol, sunDir; uniform float stars; varying vec3 vD;
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main(){ vec3 d = normalize(vD); float y = d.y;
    vec3 c = y > 0.0 ? mix(hor, top, pow(clamp(y, 0.0, 1.0), 0.55)) : mix(hor, bot, pow(clamp(-y, 0.0, 1.0), 0.4));
    float s = max(dot(d, normalize(sunDir)), 0.0); c += sunCol * (pow(s, 900.0) * 1.6 + pow(s, 14.0) * 0.13);
    if (stars > 0.5) { vec2 uv = vec2(atan(d.z, d.x), asin(clamp(y, -0.98, 0.98))) * 150.0; vec2 id = floor(uv); float r = h21(id); if (r > 0.99) { float b = smoothstep(0.32, 0.0, length(fract(uv) - 0.5)); c += vec3(0.9, 0.95, 1.0) * b * (r - 0.99) * 110.0; } }
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export class Stage {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0, 100, 300);
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.5, 4200);
    this.scene.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.25;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    const sun = this.sun = new THREE.DirectionalLight(0xffffff, 2);
    Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 300 });
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.06;
    this.sunDir = new V(0.5, 0.6, 0.4).normalize();
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, fragmentShader: SKY,
      uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: new V() }, sunCol: { value: new THREE.Color() }, stars: { value: 0 } },
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }',
    }));
    this.sky.frustumCulled = false; this.sky.renderOrder = -10;
    this.scene.add(this.hemi, sun, sun.target, this.sky);
    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.4, 0.4, 1.25);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.fx = new FX(this.scene);
    this.cam = { snap: true, x: 0, y: 0, back: 12, fov: 62, eye: new V(), tgt: new V(), up: new V(0, 1, 0) };
    this.race = null; this.set = null; this.view = 'menu'; this.viewT = 0; this.ghost = null; this.traps = new Map();
    this.slow = 0; this.seen = 0; this.o = {}; this.o2 = {}; this.m4 = new THREE.Matrix4();
    let q = 0;
    try { q = Number(localStorage.getItem(KEEP)) || 0; } catch { /* Best quality. */ }
    this.setQuality(Math.max(0, Math.min(QUALITY.length - 1, q)));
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
    // In the hangar the lists cover the left (or the bottom, on a tall screen): the craft floats in what is left.
    if (this.view === 'show') this.camera.setViewOffset(w, h, w / h > 1.17 ? -w * 0.25 : 0, w / h > 1.17 ? 0 : h * 0.24, w, h); else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.fx.setScale((h * ratio) / (2 * Math.tan((this.camera.fov * Math.PI) / 360)));
  }

  light(w) {
    const u = this.sky.material.uniforms, { fog } = this.scene;
    u.top.value.setHex(w.sky[0]); u.hor.value.setHex(w.sky[1]); u.bot.value.setHex(w.sky[2]); u.sunCol.value.setHex(w.sun[0]); u.stars.value = w.stars;
    this.sunDir.set(...w.sun[2]).normalize(); u.sunDir.value.copy(this.sunDir);
    fog.color.setHex(w.fog[0]); fog.near = w.fog[1]; fog.far = w.fog[2];
    this.hemi.color.setHex(w.hemi[0]); this.hemi.groundColor.setHex(w.hemi[1]); this.hemi.intensity = w.hemi[2];
    this.sun.color.setHex(w.sun[0]); this.sun.intensity = w.sun[1];
    this.renderer.toneMappingExposure = w.expo; this.bloom.strength = w.bloom;
  }

  undress(c) { if (!c.m) return; this.scene.remove(c.m.root, c.m.blob); c.m.drop(); c.m = null; }
  clear() {
    this.setGhost(null);
    for (const m of this.traps.values()) this.scene.remove(m);
    this.traps.clear();
    if (!this.race) return;
    for (const c of this.race.cars) this.undress(c);
    this.scene.remove(this.set.group); this.set.dispose();
    this.race = null; this.set = null;
  }
  /** view: 'race', 'menu' (rivals racing behind the menu), 'show' (the pupil's craft in the hangar) or 'tour' (a flight over a new track). */
  setRace(race, view, world) {
    this.race = race; this.view = view; this.viewT = 0; this.world = world;
    this.set = dressTrack(race.T, world);
    this.scene.add(this.set.group);
    this.light(this.set.look);
    for (const c of race.cars) this.dress(c);
    this.cam.snap = true;
    this.resize();
  }
  dress(c) { this.undress(c); c.m = buildCraft(c.craft, c.color, c.finish, this.world === 'green'); this.scene.add(c.m.root, c.m.blob); }

  /** The best lap so far, as a see-through craft: [{ s, x, y }] 20 times a second. */
  setGhost(frames, craft = 'aurora') {
    if (this.ghost) { this.scene.remove(this.ghost.m.root); this.ghost.m.drop(); this.ghost = null; }
    if (!frames) return;
    const m = buildCraft(craft, 0x9fe4ff, null, this.world === 'green'), see = new THREE.MeshBasicMaterial({ color: 0x9fe4ff, transparent: true, opacity: 0.24, depthWrite: false });
    m.body.traverse((o) => { if (o.isMesh) { o.material = see; o.castShadow = false; } });
    for (const f of m.flames) f.visible = false;
    this.scene.add(m.root);
    this.ghost = { frames, m };
  }
  poseGhost(t) {
    const g = this.ghost, k = t * 20, f = g?.frames[Math.floor(k)], n = g?.frames[Math.floor(k) + 1] ?? f;
    if (!g) return;
    g.m.root.visible = !!f;
    if (!f) return;
    const a = k % 1, len = this.race.T.len, ds = mod(n.s - f.s + len / 2, len) - len / 2;
    this.seat(g.m.root, f.s + ds * a, lerp(f.x, n.x, a), lerp(f.y, n.y, a) + 0.9);
  }

  /** Puts something on the road's own axes at (s, x, y). */
  seat(root, s, x, y) {
    const o = this.race.T.at(s, x, y, this.o);
    root.position.set(o.x, o.y, o.z);
    root.quaternion.setFromRotationMatrix(this.m4.makeBasis(new V(-o.rx, -o.ry, -o.rz), new V(o.ux, o.uy, o.uz), new V(o.tx, o.ty, o.tz)));
    return o;
  }

  pose(c, dt, t) {
    const { m } = c, wheels = m.wheels, bob = wheels ? 0 : Math.sin(t * 5 + c.id * 2) * 0.09;
    this.seat(m.root, c.s, c.x, c.y + (wheels ? 0.72 : 0.95) + bob);
    m.root.visible = !(c.safeT > 0 && !c.out && Math.sin(t * 26) > 0.3) && !(c.fell && c.out && c.spin > 0.8);
    const tip = c.air ? -Math.max(-0.3, Math.min(0.3, c.vy * 0.018)) : c.T.raise[c.i ?? 0] > 0.3 ? -0.2 : 0;
    m.tip = (m.tip ?? 0) + (tip - (m.tip ?? 0)) * Math.min(1, dt * 8);
    m.body.rotation.set(m.tip, -c.nose, wheels ? -c.lean * 0.18 : c.lean);
    if (c.out) m.body.rotation.y += c.spin * 11;
    const hot = c.hyperT > 0, go = c.boostT > 0 || c.padT > 0 || hot;
    m.fire = (m.fire ?? 0.5) + ((hot ? 1.9 : go ? 1.45 : 0.35 + c.v * 0.004) - (m.fire ?? 0.5)) * Math.min(1, dt * 9);
    for (const f of m.flames) f.scale.set(0.8 + m.fire * 0.35, 0.8 + m.fire * 0.35, m.fire * rr(0.85, 1.15));
    m.hot.color.setHex(hot ? 0xffc030 : go ? 0xff8a30 : 0x3ab0ff).multiplyScalar(go ? 2 : 1.4);
    m.paint.emissiveIntensity = hot ? 1.1 + Math.sin(t * 20) * 0.4 : c.finish === 'glow' ? 0.9 : 0.14;
    for (const w of m.spin) w.rotation.x += (c.v * dt) / 0.62;
    const i = c.T.index(c.s), floor = c.T.floor(i);
    m.blob.visible = floor > -Infinity && m.root.visible;
    if (m.blob.visible) { this.seat(m.blob, c.s, c.x, floor + 0.07); m.blob.material.opacity = 1 / (1 + Math.max(0, c.y - floor) * 0.12); }
  }

  /** After the race's own tick: craft, flames, weather and the camera. */
  step(dt) {
    const { race } = this;
    this.viewT += dt;
    for (const c of race.cars) { this.pose(c, dt, race.t); if (!c.out) this.trail(c, dt); }
    for (const [k, m] of this.traps) { m.rotation.y += dt * 2; m.scale.setScalar(Math.min(1, k.t * 2) * (1 + Math.sin(race.t * 6) * 0.06)); }
    this.set.update(dt, race.t, race.sparks);
    this.weather(dt);
    this.fx.update(dt);
    this.follow(dt);
  }
  draw() { if (QUALITY[this.level].glow) this.composer.render(); else this.renderer.render(this.scene, this.camera); }

  /** Where the camera would like to be: behind the craft on the road's own axes, so it goes round loops with it. */
  follow(dt) {
    const { cam, race, camera, o, o2 } = this, { T } = race, p = race.player ?? race.order[0], tall = camera.aspect < 1, T1 = this.viewT;
    let eye, tgt, up = new V(0, 1, 0), fov = 58, quick = 0;
    if (this.view === 'show') { const a = T1 * 0.35 + 0.7; T.at(p.s, 0, 1.6, o); const d = tall ? 25 : 19; tgt = new V(o.x, o.y, o.z); eye = tgt.clone().add(new V(Math.sin(a) * d, 4.2, Math.cos(a) * d)); fov = 40; }
    else if (this.view === 'tour') { const s = mod(T1 * (T.len / this.tourT), T.len); T.at(s, 0, 24, o); T.at(s + 95, 0, 2, o2); eye = new V(o.x, o.y + 6, o.z); tgt = new V(o2.x, o2.y, o2.z); quick = 3.2; fov = 66; }
    else if (this.view === 'menu') { T.at(p.s + 75, 15 * Math.sin(T1 * 0.13 + 1), 0, o); T.at(p.s, 0, 2, o2); eye = new V(o.x, Math.max(o.y, o2.y) + 17, o.z); tgt = new V(o2.x, o2.y, o2.z); quick = 2.2; fov = 50; }
    else if (race.phase === 'intro') { const k = smooth(race.introT / 2.6); T.at(lerp(26, p.s - 11, k), lerp(-15, 0, k), lerp(7, 5, k), o); T.at(p.s + lerp(0, 14, k), 0, 1.6, o2); eye = new V(o.x, o.y, o.z); tgt = new V(o2.x, o2.y, o2.z); up = new V(o2.ux, o2.uy, o2.uz); }
    else if (race.phase === 'done' || race.phase === 'over') { const a = race.doneT * 0.5 + 0.4; T.at(p.s + Math.cos(a) * 15, p.x * 0.6 + Math.sin(a) * 9, p.y + 4.6, o); T.at(p.s, p.x, p.y + 1, o2); eye = new V(o.x, o.y, o.z); tgt = new V(o2.x, o2.y, o2.z); up = new V(o2.ux, o2.uy, o2.uz); quick = 5; }
    else {
      const rush = p.hyperT > 0 ? 1 : p.boostT > 0 || p.padT > 0 ? 0.6 : 0, k = cam.snap ? 1 : 1 - Math.exp(-dt * 7);
      cam.x += (p.x * 0.8 - cam.x) * k; cam.y += (Math.max(p.y, p.out ? 0 : -4) - cam.y) * k; cam.back += ((tall ? 14 : 11) + rush * 2.2 - cam.back) * (cam.snap ? 1 : 1 - Math.exp(-dt * 3));
      T.at(p.s - cam.back, cam.x, cam.y + (tall ? 6.4 : 4.8), o); T.at(p.s + 16, cam.x * 0.92 + p.x * 0.08, cam.y * 0.85 + 1.6, o2);
      eye = new V(o.x, o.y, o.z); tgt = new V(o2.x, o2.y, o2.z); up = new V(o.ux + o2.ux, o.uy + o2.uy, o.uz + o2.uz).normalize();
      fov = (tall ? 74 : 64) + rush * (this.still ? 4 : 14) + Math.min(8, p.v * 0.06);
    }
    const k = quick && !cam.snap ? 1 - Math.exp(-dt * quick) : 1;
    cam.eye.lerp(eye, k); cam.tgt.lerp(tgt, k); cam.up.lerp(up, k).normalize();
    cam.fov += (fov - cam.fov) * (cam.snap ? 1 : Math.min(1, dt * 4)); cam.snap = false;
    if (Math.abs(camera.fov - cam.fov) > 0.05) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
    const s = this.still ? 0 : Math.min(0.5, race.shake) * 0.7;
    race.shake = Math.max(0, race.shake - dt * 2.2);
    camera.position.copy(cam.eye).add(new V(rr(-1, 1) * s, rr(-1, 1) * s, rr(-1, 1) * s));
    camera.up.copy(cam.up); camera.lookAt(cam.tgt);
    const near = this.view === 'race' ? p.m.root.position : cam.tgt;
    this.sun.position.copy(near).addScaledVector(this.sunDir, 140); this.sun.target.position.copy(near);
    this.sky.position.copy(camera.position);
  }

  /** A point on a craft, in the world. */
  on(c, x, y, z) { const e = c.m.root; e.updateMatrixWorld(); return new V(x, y, z).applyMatrix4(e.matrixWorld); }
  trail(c, dt) {
    const { fx } = this, hot = c.hyperT > 0, go = hot || c.boostT > 0 || c.padT > 0, o = this.race.T.at(c.s, 0, 0, this.o);
    if (go && Math.random() < dt * 70) for (const x of [-0.75, 0.75]) fx.add.spawn(this.on(c, x, 0, -3.6), new V(o.tx, o.ty, o.tz).multiplyScalar(c.v * 0.55), 0.28, hot ? 1.5 : 1, 0.15, hot ? 0xffe08a : 0xffb060, hot ? 0xff9010 : 0xff4a10, 0.9, 0, 0, 0, 2);
    if (c.drifting && c.isPlayer && Math.random() < dt * 60) fx.add.spawn(this.on(c, rr(-1.6, 1.6), -0.5, -2), new V(o.tx, o.ty, o.tz).multiplyScalar(c.v * 0.7), 0.35, 0.5, 0.1, 0x9af0ff, 0x2a7aff, 1, 0, 0, 0, 2);
    if (c.scrape) for (let k = 0; k < 2; k++) if (Math.random() < dt * 70) fx.add.spawn(this.on(c, -c.scrape * 2, rr(-0.3, 0.6), rr(-2, 2)), new V(o.tx * c.v * 0.75 - o.rx * c.scrape * rr(2, 9) + o.ux * rr(2, 9), o.ty * c.v * 0.75 + o.uy * rr(2, 9), o.tz * c.v * 0.75 - o.rz * c.scrape * rr(2, 9) + o.uz * rr(2, 9)), rr(0.2, 0.45), 0.4, 0.05, 0xffe0a0, 0xff6a10, 1, 0.5, 0, 14, 2.2);
    if (c.shield < c.maxShield * 0.35 && !this.race.attract && Math.random() < dt * 22) fx.smoke.spawn(this.on(c, 0, 0.8, -1.5), new V(o.tx, o.ty, o.tz).multiplyScalar(c.v * 0.6), rr(0.4, 0.8), 0.7, 2.6, 0x55505a, 0x222226, 0.45, 0, 0, -1);
    if (c.tow && c.isPlayer && !this.still && Math.random() < dt * 40) fx.add.spawn(this.on(c, rr(-4, 4), rr(0, 3), 9), new V(o.tx, o.ty, o.tz).multiplyScalar(-10), 0.3, 0.16, 0.1, 0xffffff, 0xa8e8ff, 0.7, 0, 0, 0, 1);
  }
  burst(c, n, col0, col1, speed = 14) { const p = this.on(c, 0, 0.6, 0), o = this.race.T.at(c.s, 0, 0, this.o); for (let k = 0; k < n; k++) this.fx.add.spawn(p, new V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).multiplyScalar(speed).add(new V(o.tx, o.ty, o.tz).multiplyScalar(c.v * 0.8)), rr(0.3, 0.8), rr(0.4, 1), 0.1, col0, col1, 1, 0, 1, 0, 2); }

  trap(m) {
    const ice = m.kind === 'ice', g = new THREE.Mesh(ice ? new THREE.ConeGeometry(2, 3.4, 5) : new THREE.SphereGeometry(2, 18, 12), new THREE.MeshStandardMaterial({ color: ice ? 0xc8f4ff : 0x7dff6a, emissive: ice ? 0x3ab8ff : 0x2ad84a, emissiveIntensity: 0.8, transparent: true, opacity: 0.75, roughness: 0.1 }));
    this.seat(g, m.s, m.x, 1.5); this.scene.add(g); this.traps.set(m, g);
  }
  untrap(m) { const g = this.traps.get(m); if (g) { this.scene.remove(g); g.geometry.dispose(); g.material.dispose(); this.traps.delete(m); } }

  weather(dt) {
    const { fx } = this, c = this.camera.position, f = new V(); this.camera.getWorldDirection(f);
    const at = (r) => new V(c.x + f.x * 45 + rr(-r, r), c.y + f.y * 45 + rr(-r * 0.6, r * 0.8), c.z + f.z * 45 + rr(-r, r));
    if (this.world === 'frost') for (let k = 0; k < 60 * dt; k++) fx.smoke.spawn(at(45), new V(rr(-2, 2), -5, rr(-2, 2)), 3, 0.35, 0.35, 0xffffff, 0xeef6ff, 0.9, 0.8, 0, 0);
    if (this.world === 'ember') {
      for (let k = 0; k < 36 * dt; k++) fx.add.spawn(at(45), new V(rr(-1, 1), rr(2, 6), rr(-1, 1)), rr(1.5, 3), 0.4, 0.08, 0xffb050, 0xff3a00, 1, 0, 0.2, -0.5, 2);
      for (const p of this.race.T.vents ?? []) if (Math.random() < dt * 7) fx.add.spawn(p, new V(rr(-8, 8), rr(24, 48), rr(-8, 8)), rr(2, 4), 9, 3, 0xffd080, 0xff2a00, 1, 0, 0.1, 15, 2);
    }
  }
  firework() {
    const p = this.race.player, o = this.race.T.at(p.s + 26, rr(-16, 16), rr(9, 18), this.o), cols = [0xff3a5a, 0xffd84a, 0x3ad8ff, 0x7dff3a, 0xff5ad8, 0xffffff], col = cols[Math.floor(Math.random() * cols.length)], c = new V(o.x, o.y, o.z), go = new V(o.tx, o.ty, o.tz).multiplyScalar(p.v * 0.8);
    for (let k = 0; k < 60; k++) this.fx.add.spawn(c, new V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize().multiplyScalar(rr(8, 14)).add(go), rr(1, 1.8), 0.9, 0.2, 0xffffff, col, 1, 0, 0.6, 4, 2.4);
  }
}
