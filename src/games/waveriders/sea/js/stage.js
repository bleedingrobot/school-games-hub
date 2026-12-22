/**
 * The picture: Wave Riders' sea, sky and boats, with everything a race needs on top (gates, arrow, ramps, shells, boost bubbles, barrels,
 * dolphins, boost flames, the time trial's ghost and fireworks). `load` makes a course ready, then `setRace` puts a race in it.
 * The gates, hoops and arrow come from the original's Race.js and SubRace.js, and the storm events from its Worlds.js.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { App } from './core/App.js';
import { autoDetectPreset } from './core/Quality.js';
import { RAMP, weatherOf } from './courses.js';
import { buildBoatVisual } from './game/Boats.js';
import { FollowCamera } from './game/FollowCamera.js';
import { buildIslands } from './game/Islands.js';
import { PropMaterial, trackMotion } from './game/PropMaterial.js';
import { ShoreFoam } from './game/ShoreFoam.js';
import { buildSubVisual } from './game/Submarine.js';
import { buildSubWorld, setSubmerged } from './game/SubmarineWorld.js';
import { Wake } from './game/Wake.js';
import { Sea } from './game/WaveField.js';
import { barrelGeometry, boltGeometry, dolphinGeometry, rampGeometry, shellGeometry, sparksGeometry } from './props.js';
import { installDirector } from './weather/Director.js';

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), ROLL = new THREE.Vector3(0, 0, 1);
const PILLAR = { r: 0.9, h: 6, base: -1.5 };
const rand = (a, b) => a + Math.random() * (b - a);
const glow = (r, g, b) => new THREE.Color(r, g, b);
const near = (k, dt) => 1 - Math.exp(-dt * k);

/** A small picture drawn with squares or stripes, for the gates and ramps. */
function pattern(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const checks = (nx, ny) => pattern(nx * 8, ny * 8, (g) => { for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { g.fillStyle = (x + y) % 2 ? '#101418' : '#fff'; g.fillRect(x * 8, y * 8, 8, 8); } });
const stripes = (n) => pattern(8, n * 16, (g) => { for (let y = 0; y < n; y++) { g.fillStyle = y % 2 ? '#fff' : '#ff6a00'; g.fillRect(0, y * 16, 8, 16); } });
const chevrons = () => pattern(128, 128, (g) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#ff4f86';
  for (const y of [-64, 0, 64, 128]) { g.beginPath(); g.moveTo(0, y + 40); g.lineTo(64, y); g.lineTo(128, y + 40); g.lineTo(128, y + 72); g.lineTo(64, y + 32); g.lineTo(0, y + 72); g.fill(); }
});

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    this.race = null; this.view = 'menu'; this.still = false; this.riders = []; this.course = null; this.world = null; this.worlds = new Map();
    this.onSlap = () => {}; this.onThunder = () => {};
    this.sparks = []; this.t = 0; this.turn = 0;
  }

  async init(progress) {
    const name = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      const info = gl?.getExtension('WEBGL_debug_renderer_info'), n = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      return n;
    })();
    const app = this.app = new App(this.canvas, progress, { surfaceOnly: true, preset: autoDetectPreset(name) });
    await app.init();
    installDirector(app);
    this.scene = app.scene;
    this.sea = new Sea(app, { coarse: { cells: 64, span: 200 }, fine: { cells: 40, span: 30 } });
    app.surfaceAt = (x, z) => this.sea.heightAt(x, z);
    app.cameraFrame = (dt) => this.cam.updateCamera(dt, app.time);
    this.cam = new FollowCamera(app, this.sea);
    app.shake = (a) => { if (!this.still) this.cam.impulse(a * 0.4); };
    this.loader = new GLTFLoader();
    this.wake = new Wake(this);
    this.shore = new ShoreFoam(this);
    const strike = app.lightning.strike.bind(app.lightning);
    app.lightning.strike = (x, z, top) => { strike(x, z, top); this.onThunder(Math.hypot(x - app.camera.position.x, z - app.camera.position.z)); };
    // Steady at 60 pictures a second: fewer pixels first, then a simpler sea, never smaller than about 440 lines.
    const q = app.quality, floor = () => { q.minScale = THREE.MathUtils.clamp(440 / (innerHeight * Math.min(devicePixelRatio || 1, q.maxPixelRatio)), 0.3, 0.75); };
    q.targetMs = 15; q.canUpgrade = true; q._cooldown = 6;
    floor();
    addEventListener('resize', floor);
    // Brighter and sunnier than the original's film look, for a classroom screen.
    Object.assign(app.post.settings, { bloom: false, saturation: 1.24, contrast: 1.06, vignette: 0.2, chromatic: 0.2, grain: 0.01, exposureSpeedUp: 3, exposureSpeedDown: 2 });
    app.sky.bgMaterial.uniforms.uSeaFill.value = 1;
    this.makeProps();
  }

  // ---------------------------------------------------------------- things on the water

  makeProps() {
    const mk = (o) => new PropMaterial(o, this.app.atmosphere), check = checks(32, 4), hoop = checks(24, 2);
    const states = (map, k) => ({
      next: mk({ map, color: map ? 0xa8ffb8 : 0x3aff62, emissive: map ? glow(0.25 * k, 2.6 * k, 0.5 * k) : glow(0.4 * k, 5 * k, 0.7 * k), roughness: 0.4 }),
      after: mk({ map, color: 0xf6f6f6, emissive: glow(0.5 * k, 0.5 * k, 0.5 * k), roughness: 0.45 }),
      far: mk({ map, color: 0xc9d0d6, emissive: glow(0.22 * k, 0.22 * k, 0.24 * k), roughness: 0.5 }),
      dim: mk({ map, color: 0x5a636c, roughness: 0.6 }),
    });
    const flag = { roughness: 0.7, flagWave: 2.5, side: THREE.DoubleSide };
    this.mats = {
      arch: states(null, 1), archFinish: states(check, 1), hoop: states(null, 1.2), hoopFinish: states(hoop, 1.2),
      pillar: mk({ map: stripes(6), roughness: 0.55 }), flag: mk({ ...flag, color: 0xff7a1a, emissive: glow(0.5, 0.15, 0) }), flagFinish: mk({ ...flag, map: checks(8, 3), emissive: glow(0.2, 0.2, 0.2) }),
      arrow: mk({ color: 0xffd21f, emissive: glow(2.8, 2.1, 0.2), roughness: 0.45 }), ramp: mk({ map: chevrons(), emissive: glow(0.1, 0.1, 0.1), roughness: 0.6 }), rampSide: mk({ color: 0x2f7de0, roughness: 0.6 }),
      shell: mk({ color: 0xffc845, emissive: glow(0.9, 0.55, 0.1), roughness: 0.3, side: THREE.DoubleSide }), bolt: mk({ color: 0x4ff0ff, emissive: glow(0.3, 2.2, 2.8), roughness: 0.4 }),
      barrel: mk({ vertexColors: true, roughness: 0.6, emissive: glow(0.1, 0.02, 0) }), dolphin: mk({ vertexColors: true, roughness: 0.25 }), rope: mk({ color: 0xfff2c0, emissive: glow(0.4, 0.36, 0.2) }),
      flame: mk({ color: 0xff8a20, emissive: glow(6, 2.2, 0.3) }), flameSuper: mk({ color: 0xffe060, emissive: glow(6, 5, 1.2) }),
    };
    this.geos = {
      pillar: new THREE.CylinderGeometry(PILLAR.r, PILLAR.r * 1.15, PILLAR.h, 14, 1), cap: new THREE.SphereGeometry(PILLAR.r * 1.25, 16, 12), pole: new THREE.CylinderGeometry(0.12, 0.12, 3.2, 6, 1),
      flag: new THREE.PlaneGeometry(6, 2.2, 8, 3).rotateY(Math.PI / 2), shaft: new THREE.BoxGeometry(1.1, 0.35, 2.6), head: new THREE.ConeGeometry(1.6, 2, 4).rotateY(Math.PI / 4).rotateX(Math.PI / 2).scale(1, 0.35, 1),
      shell: shellGeometry(), ring: new THREE.TorusGeometry(1.5, 0.16, 8, 28), bolt: boltGeometry(), barrel: barrelGeometry(), dolphin: dolphinGeometry(), rope: new THREE.CylinderGeometry(0.05, 0.05, 1, 5).rotateX(Math.PI / 2).translate(0, 0, 0.5),
      flame: new THREE.ConeGeometry(0.34, 2.4, 10, 1).rotateX(-Math.PI / 2).translate(0, 0, -1.2), sparks: sparksGeometry(), ramp: rampGeometry(RAMP, false), rampSide: rampGeometry(RAMP, true),
    };
    this.things = new THREE.Group();
    this.scene.add(this.things);
    this.arrow = this.group(['shaft', 'arrow', 0, 0, -0.6], ['head', 'arrow', 0, 0, 1.7]);
    this.scene.add(this.arrow);
    this.arrowDir = new THREE.Vector3(0, 0, 1);
    // A few of each, moved to whatever is near the boat.
    const pool = (n, make) => Array.from({ length: n }, () => { const o = make(); o.visible = false; this.scene.add(o); return o; });
    this.pool = {
      shell: pool(26, () => this.mesh('shell', 'shell')), boost: pool(8, () => this.group(['ring', 'bolt', 0, 0, 0], ['bolt', 'arrow', 0, 0, 0])), barrel: pool(8, () => this.mesh('barrel', 'barrel')),
      dolphin: pool(2, () => this.mesh('dolphin', 'dolphin')), rope: pool(2, () => this.mesh('rope', 'rope')), sparks: pool(6, () => { const m = this.mesh('sparks', 'flame'); m.material = mk({ color: 0xffffff }); return m; }),
    };
  }

  mesh(geo, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(this.geos[geo] ?? geo, this.mats[mat] ?? mat);
    m.position.set(x, y, z);
    return trackMotion(m);
  }
  group(...parts) { const g = new THREE.Group(); for (const p of parts) g.add(this.mesh(...p)); return g; }

  makeGate(g, sub, count) {
    const finish = g.index === 0, group = new THREE.Group(), look = [], mats = sub ? this.mats[finish ? 'hoopFinish' : 'hoop'] : this.mats[finish ? 'archFinish' : 'arch'];
    group.position.set(g.x, sub ? g.y : 0, g.z);
    group.rotation.y = g.heading;
    const half = g.width / 2, top = PILLAR.base + PILLAR.h;
    if (sub) look.push(this.mesh(new THREE.TorusGeometry(half, 0.6, 8, 36), mats.far));
    else {
      look.push(this.mesh(new THREE.TorusGeometry(half, 0.7, 10, 40, Math.PI), mats.far, 0, top));
      for (const s of [-1, 1]) { group.add(this.mesh('pillar', 'pillar', s * half, PILLAR.base + PILLAR.h / 2)); look.push(this.mesh('cap', mats.far, s * half, top)); }
      const flag = this.mesh('flag', finish ? 'flagFinish' : 'flag', 3, top + half + 1.9);
      flag.rotation.y = -Math.PI / 2;
      group.add(this.mesh('pole', 'pillar', 0, top + half + 1.4), flag);
    }
    group.add(...look);
    this.things.add(group);
    return { ...g, group, look, mats, state: 'far', count };
  }

  // ---------------------------------------------------------------- a course

  /** Makes the course's islands, sky and sea. */
  load(course) {
    const { app } = this, key = course.id;
    this.clear();
    if (this.course !== course) {
      if (this.world?.key !== key) {
        this.world?.group.removeFromParent();
        this.world = this.worlds.get(key) ?? this.build(course, key);
        this.worlds.delete(key);
        this.worlds.set(key, this.world);
        // Only the last few courses stay in memory.
        for (const [k, w] of this.worlds) if (this.worlds.size > 3 && w !== this.world) { w.dispose(); this.worlds.delete(k); }
        this.scene.add(this.world.group);
        this.shore.build(course.sub ? null : { def: { islands: course.islands, weather: { patch: course.weather } }, terrainAt: this.world.terrainAt });
      }
      app.director.clearEvents();
      app.weather.set(weatherOf(course), true);
      app.post.settings.exposureBias = course.exposure * 1.45;
      this.sea.setSpan(course.probeSpan);
      this.course = course;
      this.next = {};
    }
    setSubmerged(app, false, course.fog);
    this.eventT = 0;
    for (const [k, e] of Object.entries(course.events ?? {})) this.next[k] = e.first;
    this.sea.setFocus(course.start.x, course.start.z);
    return this.world;
  }

  build(course, key) {
    if (course.sub) { const w = buildSubWorld(key, { app: this.app }); return Object.assign(w, { key }); }
    const w = buildIslands(course.islands, this.app.atmosphere, { piers: course.piers });
    return { key, group: w.group, heightAt: w.heightAt, terrainAt: w.terrainAt, update() {}, dispose: () => { w.dispose(); w.group.removeFromParent(); } };
  }

  /** Puts a race on the water. view: 'race', 'menu' (rivals racing by themselves) or 'show' (one boat to look at). */
  async setRace(race, view) {
    const { course } = race, token = this.token = {};
    this.gates = view === 'show' ? [] : course.gates.map((g) => this.makeGate(g, course.sub, course.gates.length));
    this.ramps = view === 'show' ? [] : race.sea.ramps.map((r) => { const g = this.group(['ramp', 'ramp'], ['rampSide', 'rampSide']); g.position.set(r.x, 0, r.z); g.rotation.y = r.heading; this.things.add(g); return { r, g }; });
    const made = await Promise.all(race.boats.map((c) => this.makeBoat(c, course.sub)));
    // Another race (or menu) was asked for while the boats were loading.
    if (this.token !== token) { made.forEach((r) => this.dropBoat(r)); return false; }
    this.riders = made;
    for (const r of made) { this.scene.add(r.group); if (!course.sub) this.wake.attach(r); }
    this.race = race; this.view = view; this.arrowSet = false;
    this.cam.mode = course.sub ? 'sub' : 'boat';
    this.cam.orbit = view === 'race' ? null : { angle: view === 'show' ? 0.7 : 2.6, dist: view === 'show' ? 1.75 : 3.2, height: view === 'show' ? 0.5 : 0.95, speed: this.still ? 0 : view === 'show' ? 0.35 : 0.07, fov: 42 };
    this.cam.follow((race.player ?? race.order[1] ?? race.boats[0]).body);
    // The race sits a little higher in the picture, clear of the gold button; the boat to look at sits beside its list.
    const wide = innerWidth > innerHeight;
    this.app.camera.view = { enabled: true, fullWidth: 1, fullHeight: 1, width: 1, height: 1, offsetX: view === 'show' && wide ? -0.24 : 0, offsetY: view === 'race' ? 0.09 : view === 'show' && !wide ? 0.16 : 0 };
    this.app.post.reset = true;
    return true;
  }

  async makeBoat(c, sub) {
    const { atmosphere } = this.app, group = new THREE.Group(), tilt = new THREE.Group();
    const visual = sub ? await buildSubVisual({ atmosphere, colorIndex: c.color, outfit: c.outfit }) : await buildBoatVisual(c.boat, { atmosphere, loader: this.loader, colorIndex: c.color, outfit: c.outfit });
    const flames = [-0.45, 0.45].map((x) => this.mesh('flame', 'flame', x * c.body.hull.width * 0.5, 0.35, -c.body.hull.length * 0.46));
    tilt.add(visual, ...flames);
    group.add(tilt);
    return { c, body: c.body, group, tilt, visual, flames, slap: 0 };
  }
  dropBoat(r) { this.wake.detach(r); r.group.removeFromParent(); r.group.traverse((o) => { if (o.isMesh && !Object.values(this.geos).includes(o.geometry)) o.geometry.dispose(); }); }

  /** The best lap so far, as a see-through boat. */
  async setGhost(frames) {
    this.ghostFrames = frames;
    if (this.ghost || !this.race) return;
    const race = this.race, r = this.ghost = await this.makeBoat({ ...race.player, color: 1 }, race.course.sub);
    r.flames.forEach((f) => { f.visible = false; });
    r.group.traverse((o) => { if (o.isMesh) { o.material.transparent = true; o.material.uniforms.uOpacity.value = 0.38; o.material.uniforms.uEmissive.value.set(0.1, 0.5, 0.7); } });
    if (this.race !== race) { this.dropBoat(r); if (this.ghost === r) this.ghost = null; return; }
    this.scene.add(r.group);
  }
  poseGhost(t) {
    const g = this.ghost, f = this.ghostFrames;
    if (!g || !f?.length) return;
    const i = t * 20, a = f[Math.min(f.length - 1, Math.floor(i))], b = f[Math.min(f.length - 1, Math.floor(i) + 1)], k = i % 1;
    g.group.visible = i < f.length;
    g.group.position.lerpVectors(a.p, b.p, k);
    g.group.quaternion.slerpQuaternions(a.q, b.q, k);
  }

  clear() {
    this.token = null; this.race = null;
    this.riders.forEach((r) => this.dropBoat(r));
    this.riders = [];
    if (this.ghost) { this.dropBoat(this.ghost); this.ghost = null; }
    this.ghostFrames = null;
    for (const o of this.gates ?? []) for (const m of o.look) if (!Object.values(this.geos).includes(m.geometry)) m.geometry.dispose();
    this.things.clear();
    this.gates = []; this.ramps = [];
    this.arrow.visible = false;
    for (const p of Object.values(this.pool)) for (const o of p) o.visible = false;
    this.sparks = [];
  }

  // ---------------------------------------------------------------- every picture

  /** After the race has moved on by `dt`. */
  step(dt) {
    const { race, app, course } = this;
    this.t += dt;
    const eye = (race.player ?? this.riders[0].c).body;
    this.sea.setFocus(eye.position.x, eye.position.z);
    this.sea.update();
    app.director.update(dt);
    this.events(dt, eye);
    this.world.update(dt, app.camera);
    const c = app.weather.state.waterScatter, len = Math.hypot(c.x, c.y, c.z) || 1;
    app.sky.bgMaterial.uniforms.uSeaFillTint.value.set(c.x / len, c.y / len, c.z / len).multiplyScalar(0.42);
    for (const r of this.riders) this.poseBoat(r, dt);
    if (this.view !== 'show') { this.poseGates(dt); this.poseItems(); this.poseTow(); }
    this.poseSparks(dt);
    this.wake.update(dt);
    this.shore.update(dt);
    if (course.sub) { const p = app.camera.position; setSubmerged(app, this.sea.heightAt(p.x, p.z) - p.y > 0.3, course.fog); }
  }
  draw(dt, ms) { this.app.render(dt, ms); }

  poseBoat(r, dt) {
    const { c, body } = r;
    r.group.position.copy(body.position);
    r.group.quaternion.copy(body.quaternion);
    r.tilt.quaternion.setFromAxisAngle(ROLL, c.rollT > 0 ? (1 - c.rollT / 0.62) * Math.PI * 2 : 0);
    r.visual.update?.(dt, body, { angle: this.app.weather.state.windAngle, speed: this.app.weather.state.windSpeed });
    const on = c.boosting || c.towT > 0, big = c.superT > 0;
    for (const f of r.flames) { f.visible = on; f.material = this.mats[big ? 'flameSuper' : 'flame']; const s = (big ? 1.7 : 1) * rand(0.75, 1.15); f.scale.set(big ? 1.5 : 1, big ? 1.5 : 1, s); }
    const slap = body.slapImpulse || 0;
    if (slap > r.slap + 0.2) { const d = c.isPlayer ? 0 : body.position.distanceTo(this.app.camera.position); if (c.isPlayer && !this.still) this.cam.impulse(slap * 0.6); if (d < 60) this.onSlap(slap * (1 - d / 60)); }
    r.slap = slap;
  }

  poseGates(dt) {
    const p = this.race.player, n = this.gates.length, next = p ? p.nextGate : -1, sub = this.course.sub;
    for (const g of this.gates) {
      const done = p && p.begun && (g.index < next || next === 0) && g.index !== 0;
      const state = !p ? 'after' : g.index === next ? 'next' : g.index === (next + 1) % n ? 'after' : done ? 'dim' : 'far';
      if (state !== g.state) { g.state = state; for (const m of g.look) m.material = g.mats[state]; }
      if (!sub) g.group.position.y += (this.sea.heightAt(g.x, g.z) - g.group.position.y) * near(6, dt);
    }
    for (const { r, g } of this.ramps) g.position.y = r.y;
    const show = p && !p.finished && this.view === 'race';
    this.arrow.visible = !!show;
    if (!show) return;
    const g = this.gates[next], b = p.body;
    _a.set(g.x - b.position.x, sub ? g.y - b.position.y : 0, g.z - b.position.z).normalize();
    if (this.arrowSet) this.arrowDir.lerp(_a, near(5, dt)).normalize(); else { this.arrowDir.copy(_a); this.arrowSet = true; }
    this.arrow.position.copy(b.position).y += (sub ? 3.6 : 4.6) + Math.sin(this.t * 2.2) * 0.3;
    this.arrow.scale.setScalar(0.62);
    _m.lookAt(_b.addVectors(this.arrow.position, this.arrowDir), this.arrow.position, UP);
    this.arrow.quaternion.setFromRotationMatrix(_m);
    if (!sub) this.arrow.rotateX(0.35);
  }

  /** The shells, bubbles and barrels nearest the boat get this picture's few models. */
  poseItems() {
    const { race } = this, at = (race.player ?? race.boats[0]).body.position, sub = this.course.sub;
    for (const type of ['shell', 'boost']) {
      const pool = this.pool[type], here = [];
      for (const o of race.items) { if (o.type !== type || o.goneT > 0) continue; o.d = (o.x - at.x) ** 2 + (o.z - at.z) ** 2; if (o.d < 200 * 200) here.push(o); }
      if (here.length > pool.length) here.sort((a, b) => a.d - b.d);
      pool.forEach((m, k) => {
        const o = here[k];
        m.visible = !!o;
        if (!o) return;
        m.position.set(o.x, sub ? o.y : (o.up > 0 ? this.sea.meanHeight(o.x, o.z) : this.sea.heightAt(o.x, o.z)) + (o.up || 1.3) + Math.sin(this.t * 2 + o.x) * 0.15, o.z);
        m.rotation.y = this.t * 2 + o.z;
      });
    }
    this.pool.barrel.forEach((m, k) => {
      const o = race.barrels[k];
      m.visible = !!o;
      if (!o) return;
      m.position.set(o.x, sub ? o.y : this.sea.heightAt(o.x, o.z) + 0.35, o.z);
      m.rotation.set(Math.sin(this.t * 2 + o.spin) * 0.2, o.spin, this.t * 1.4 + o.spin);
    });
  }

  /** Two dolphins on ropes in front of the boat. */
  poseTow() {
    const p = this.race.player, on = p && p.towT > 0;
    this.pool.dolphin.forEach((m, k) => {
      const rope = this.pool.rope[k];
      m.visible = rope.visible = !!on;
      if (!on) return;
      const b = p.body, side = k ? 1.9 : -1.9, leap = this.t * 5 + k * 1.6, up = Math.sin(leap) * 1.1;
      _a.set(b.forward.x, 0, b.forward.z).normalize();
      m.position.copy(b.position).addScaledVector(_a, 9.5 + k).addScaledVector(b.right, side);
      m.position.y = (this.course.sub ? b.position.y : this.sea.heightAt(m.position.x, m.position.z)) + up + 0.3;
      m.rotation.set(-Math.cos(leap) * 0.45, b.heading, 0, 'YXZ');
      rope.position.copy(b.position).addScaledVector(_a, b.hull.length * 0.45).y += 0.4;
      rope.lookAt(m.position);
      rope.scale.z = rope.position.distanceTo(m.position) - 1;
    });
  }

  // ---------------------------------------------------------------- bangs and storms

  /** A ball of sparks (fireworks, a burst barrel, a splash). */
  bang(x, y, z, color, size = 8, life = 1.4) {
    const m = this.pool.sparks.find((o) => !o.visible);
    if (!m) return;
    m.visible = true;
    m.position.set(x, y, z);
    m.scale.setScalar(0.1);
    m.rotation.set(rand(0, 6), rand(0, 6), 0);
    m.material.uniforms.uColor.value.set(color);
    this.sparks.push({ m, size, life, t: 0, color: new THREE.Color(color) });
  }
  firework() {
    const { camera } = this.app, d = rand(70, 110);
    _a.set(rand(-0.5, 0.5), rand(0.1, 0.34), -1).applyQuaternion(camera.quaternion).multiplyScalar(d).add(camera.position);
    this.bang(_a.x, Math.max(_a.y, camera.position.y + 12), _a.z, ['#ff5a7a', '#ffd84a', '#5affa0', '#5ac8ff', '#d08aff'][Math.floor(Math.random() * 5)], rand(14, 22), 1.7);
  }
  poseSparks(dt) {
    for (const s of this.sparks) {
      s.t += dt;
      const k = s.t / s.life;
      s.m.scale.setScalar(s.size * (1 - (1 - k) ** 3) + 0.1);
      s.m.position.y -= dt * 4 * k;
      s.m.material.uniforms.uEmissive.value.copy(s.color).multiplyScalar(5 * (1 - k) ** 1.5);
      if (k >= 1) s.m.visible = false;
    }
    this.sparks = this.sparks.filter((s) => s.m.visible);
  }

  /** Rogue waves and lightning on the wild courses (from the original's updateWorldEvents). */
  events(dt, eye) {
    const list = this.course.events;
    if (!list || this.view !== 'race') return;
    this.eventT += dt;
    for (const [k, e] of Object.entries(list)) {
      if (this.eventT < this.next[k]) continue;
      this.next[k] = this.eventT + rand(...e.every);
      const w = this.app.weather.state;
      if (k === 'rogue') {
        const angle = (w.swellAngle ?? w.windAngle ?? 1) + rand(-0.9, 0.9), speed = Math.sqrt(9.81 * e.wavelength / (2 * Math.PI)), lead = Math.min(e.distance / speed / 2, 10);
        const x = eye.position.x + eye.velocity.x * lead, z = eye.position.z + eye.velocity.z * lead;
        this.app.director.spawnRogue({ x: x - Math.cos(angle) * e.distance, z: z - Math.sin(angle) * e.distance, angle, height: e.height, radius: e.radius, wavelength: e.wavelength, speed });
      } else this.app.lightning.burst(Math.round(rand(...e.count)), { cloudBase: w.cloudBottom, radius: e.radius, window: 2.5 });
    }
  }
}
