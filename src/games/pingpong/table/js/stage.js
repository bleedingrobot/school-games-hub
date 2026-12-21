/**
 * Draws a match (js/match.js) and passes your mouse or finger to it. A mouse holds the bat right under the pointer; a finger drags
 * it from wherever it touches, so your hand never covers the ball. The picture looks after itself: if the device is slow, the
 * glow goes first, then sharpness and shadows.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Arena } from './arena.js';
import { batById, makeBat } from './bats.js';
import { FXSystem } from './fx.js';
import { BALL_R, TABLE_Y } from './physics.js';
import { makeRobot } from './robot.js';
import { buildLight, buildTextures } from './textures.js';

const { clamp, lerp } = THREE.MathUtils;
const BAT_Z = 1.48;
const REST = { x: 0, y: TABLE_Y + 0.22 };
/** How far the bat goes for a finger that crosses the whole screen (metres). */
const DRAG_X = 3.4, DRAG_Y = 1.5;

export class Stage {
  constructor(holder, sound) {
    this.sound = sound;
    this.match = null;
    this.paused = false;
    this.menu = true;
    this.level = 0; // 0 everything, 1 no glow, 2 softer and small shadows
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    holder.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x101a33);
    this.camera = new THREE.PerspectiveCamera(48, 1, 0.05, 60);
    const aniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.tex = buildTextures(aniso);
    this.scene.environment = buildLight(this.renderer);
    this.arena = new Arena(this.scene, this.tex, aniso);
    this.fx = new FXSystem(this.scene, this.tex);
    this.hemi = new THREE.HemisphereLight(0xe8f4ff, 0x556070, 0.8);
    this.key = new THREE.DirectionalLight(0xfff8ea, 2.4);
    this.key.position.set(0.9, 4.4, 1.4);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(1536, 1536);
    Object.assign(this.key.shadow.camera, { near: 1, far: 9, left: -2.1, right: 2.1, top: 2.6, bottom: -2.6 });
    this.key.shadow.bias = -0.0004;
    this.rims = [new THREE.PointLight(0x38bdf8, 4, 12, 1.5), new THREE.PointLight(0xfbbf24, 3.2, 12, 1.5)];
    this.rims[0].position.set(-2.6, 2.1, -0.5);
    this.rims[1].position.set(2.6, 2.1, 0.5);
    this.scene.add(this.hemi, this.key, ...this.rims);
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), 0.3, 0.3, 0.96));
    this.composer.addPass(new OutputPass());

    this.ball = new THREE.Mesh(new THREE.SphereGeometry(BALL_R * 1.35, 24, 18), new THREE.MeshStandardMaterial({ map: this.tex.ballTex, roughness: 0.35, emissive: 0xffffff, emissiveIntensity: 0.12 }));
    this.ball.castShadow = true;
    this.yourBat = makeBat(this.tex, 0x38bdf8);
    this.foeBat = makeBat(this.tex, 0xf43f5e);
    this.foeBat.dress({ base: '#2563eb', draw: () => {} });
    this.scene.add(this.ball, this.yourBat, this.foeBat);
    this.kick = { you: 0, foe: 0 };
    this.shake = 0;
    this.fov = 0;
    this.camAt = new THREE.Vector3(0, 1.6, 3.4);
    this.lookAt = new THREE.Vector3(0, 0.78, -0.15);
    this.orbit = 0;
    this.want = { ...REST };
    this.last = performance.now();
    this.slow = { time: 0, frames: 0 };
    this.onTap = () => {};
    this.onFrame = () => {};
    this.#listen();
    this.resize();
    this.renderer.setAnimationLoop((t) => this.#frame(t));
  }

  #listen() {
    window.addEventListener('resize', () => this.resize());
    const el = this.renderer.domElement;
    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -BAT_Z);
    const hit = new THREE.Vector3();
    let finger = null;
    const mouse = (e) => {
      ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), this.camera);
      if (!ray.ray.intersectPlane(plane, hit)) return;
      this.want.x = clamp(hit.x, -1.25, 1.25);
      this.want.y = clamp(hit.y, TABLE_Y + 0.05, 1.42);
    };
    el.addEventListener('pointerdown', (e) => {
      this.sound.unlock();
      if (e.pointerType === 'mouse') mouse(e);
      else if (!finger) { finger = { id: e.pointerId, x: e.clientX, y: e.clientY }; el.setPointerCapture?.(e.pointerId); }
      this.onTap();
    });
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') return mouse(e);
      if (!finger || finger.id !== e.pointerId) return;
      this.want.x = clamp(this.want.x + ((e.clientX - finger.x) / innerWidth) * DRAG_X, -1.2, 1.2);
      this.want.y = clamp(this.want.y - ((e.clientY - finger.y) / innerHeight) * DRAG_Y, TABLE_Y + 0.05, 1.4);
      finger.x = e.clientX;
      finger.y = e.clientY;
    });
    const up = (e) => { if (finger?.id === e.pointerId) finger = null; };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    const sharp = this.level >= 2 ? 1 : Math.min(devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(sharp);
    this.renderer.setSize(w, h);
    this.composer.setPixelRatio(sharp);
    this.composer.setSize(w, h);
    // Far enough back that the whole width a bat can reach is on the screen, however narrow it is.
    const a = w / h;
    this.baseFov = a >= 1.2 ? 48 : 58;
    this.back = Math.max(1.3, 0.98 / (Math.tan((this.baseFov * Math.PI) / 360) * a));
    this.camera.aspect = a;
    this.camera.updateProjectionMatrix();
  }

  /** Drops the glow, then the sharpness, when the device can't keep up. */
  #pace(dt) {
    if (this.level >= 2 || document.hidden) return;
    this.slow.time += dt;
    this.slow.frames++;
    if (this.slow.time < 2.5) return;
    if (this.slow.frames / this.slow.time < 42) {
      this.level++;
      if (this.level === 2) { this.key.shadow.mapSize.set(768, 768); this.key.shadow.map?.dispose(); this.key.shadow.map = null; this.resize(); }
    }
    this.slow = { time: 0, frames: 0 };
  }

  /** Puts a match on the table. `menu`: it plays by itself behind the menus, with the camera drifting round. */
  show(match, cup, menu = false) {
    this.match = match;
    this.menu = menu;
    this.arena.go(cup, (inside) => {
      this.renderer.toneMappingExposure = inside ? 1.15 : 1;
      this.hemi.intensity = inside ? 0.7 : 1.5;
      this.key.intensity = inside ? 2.4 : 2.9;
      for (const r of this.rims) r.visible = inside;
      this.scene.environmentIntensity = inside ? 1 : 0.8;
    });
    if (this.robot) { this.scene.remove(this.robot.group, this.robot.hand); this.robot.gone(); }
    this.robot = makeRobot(match.foe.look);
    this.scene.add(this.robot.group, this.robot.hand);
    this.foeBat.scale.setScalar(1.35 * match.play.paddle);
    this.fx.resetTrail(match.ball);
    this.want = { ...REST };
  }

  dress(id) { const b = batById(id); this.yourBat.dress(b); this.fx.plain = b.trail; }

  /** The match said something: make it look and sound like it. */
  hear(type, d) {
    const fx = this.fx, m = this.match;
    if (!m) return;
    if (type === 'hit') {
      const you = d.who === 'YOU';
      this.kick[you ? 'you' : 'foe'] = 1;
      if (d.serve) fx.resetTrail(d.pos);
      if (this.menu) return;
      this.sound.playPaddleHit(d.kmh / 11.5, d.spin, d.smash, d.pos.x);
      const colour = d.smash ? 0xfbbf24 : you ? 0x67e8f9 : 0xf43f5e;
      fx.spawnSparks(d.pos, d.smash ? 28 : 12, d.smash ? 4.2 : 2.2, colour);
      this.arena.flash(colour, d.smash);
      if (d.smash) { fx.spawnShockwave(d.pos, you); this.shake = 0.018; this.fov = 3.6; }
      if (m.landing) { fx.targetMesh.position.set(m.landing.x, TABLE_Y + 0.0022, m.landing.z); fx.targetMat.opacity = 0.85; } else fx.targetMat.opacity = 0;
    } else if (type === 'bounce') {
      fx.spawnRipple(d.x, d.z, d.z > 0 ? 0x67e8f9 : 0xfda4af);
      if (d.z > 0) fx.targetMat.opacity = 0;
      if (!this.menu) this.sound.playBounce(d.speed, d.x);
    } else if (type === 'net') {
      this.arena.netHit(d.x, d.speed);
      if (!this.menu) this.sound.playNetClip(d.speed);
    } else if (type === 'point') {
      fx.targetMat.opacity = 0;
      this.robot.feel(d.winner === 'FOE' ? 1 : -1);
    }
  }

  #frame(now) {
    const dt = clamp((now - this.last) / 1000, 0, 0.05);
    this.last = now;
    const m = this.match;
    if (!m) return;
    if (!this.paused) {
      this.#pace((now - (this.was ?? now)) / 1000);
      if (!this.menu) { m.want.x = this.want.x; m.want.y = this.want.y; }
      m.advance(dt);
    }
    this.was = now;
    this.onFrame(dt);
    this.draw(this.paused ? 0 : dt);
  }

  draw(dt) {
    const m = this.match;
    this.ball.position.copy(m.ball);
    const s = m.spin.length();
    if (s > 0.01) this.ball.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(m.spin.clone().normalize(), s * dt * 0.45));
    const p = m.yourPos, sw = m.yourSwing;
    this.kick.you = Math.max(0, this.kick.you - dt * 6.5);
    this.kick.foe = Math.max(0, this.kick.foe - dt * 6.5);
    this.yourBat.position.copy(p);
    this.yourBat.rotation.set(
      -0.22 - this.kick.you * 0.42 + clamp(sw.y * 0.08, -0.3, 0.3),
      clamp(-p.x * 0.25 + sw.x * 0.05, -0.45, 0.45),
      clamp(-p.x * 0.52, -0.68, 0.68),
    );
    this.yourBat.scale.setScalar(1.25 * (m.powered ? 1.35 : 1));
    this.yourBat.glow(m.powered);
    this.fx.fire = m.powered && m.lastHit === 'YOU';
    this.foeBat.position.copy(m.foePos);
    this.foeBat.rotation.set(0.22 + this.kick.foe * 0.42, clamp(-m.foePos.x * 0.25, -0.45, 0.45), clamp(m.foePos.x * 0.3, -0.4, 0.4));
    this.robot.update(dt, m.foePos, m.ball);
    this.arena.board.show(m.you, m.them, m.foe.name, m.rally);
    this.arena.update(dt);
    this.fx.update(dt, m.ball, m.vel, m.spin, this.camera.position, m.phase === 'RALLY');

    const at = new THREE.Vector3(), look = new THREE.Vector3(0, 0.78, -0.15);
    const far = this.back - 1.3;
    if (this.menu) {
      this.orbit += dt * 0.12;
      const a = Math.sin(this.orbit) * 0.55;
      at.set(Math.sin(a) * (2.6 + far), 1.62 + far * 0.3, Math.cos(a) * (2.9 + far));
      look.set(0, 0.95, -0.4);
    } else at.set(p.x * 0.14, 1.6 + far * 0.32, BAT_Z + this.back);
    const k = dt === 0 ? 0 : 1;
    this.camAt.lerp(at, Math.min(1, dt * 6) * k);
    this.lookAt.lerp(look, Math.min(1, dt * 8) * k);
    this.camera.position.copy(this.camAt);
    if (this.shake > 0.0005) {
      this.camera.position.x += (Math.random() - 0.5) * this.shake;
      this.camera.position.y += (Math.random() - 0.5) * this.shake;
      this.shake *= Math.exp(-dt * 14);
    }
    this.camera.lookAt(this.lookAt);
    this.fov = lerp(this.fov, 0, Math.min(1, dt * 7));
    const fov = this.baseFov + this.fov;
    if (Math.abs(this.camera.fov - fov) > 0.03) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
    if (this.level === 0 && this.arena.inside) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }
}
