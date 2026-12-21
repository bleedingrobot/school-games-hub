import * as THREE from 'three';
import { World } from './World.js';
import { Player, POWERUPS } from './Player.js';
import { Particles } from './Particles.js';
import { LEVELS, THEMES } from './levels.js';
import { skyTexture } from './assets.js';
import { askHub, inHub, sendHub } from '../hub.js';

// Games Hub: Star power! comes this many seconds into a level (once a level, key 1); Extra heart! once a heart is lost
// (once a level, key 2). Each needs a right maths answer, asked and marked by the hub page (src/hub.js).
const POWER_AFTER = 6;
const STAR_POWER_SECONDS = 12;

const SCORE = { star: 100, coin: 25, gem: 250, powerup: 50, finish: 500, heart: 100 };
const MAX_HEARTS = 3;

// The Game owns the renderer, the scene and the play loop. The UI layer talks to it
// through a few methods (startLevel, pause, resume...) and receives events through `ui`.
export class Game {
  constructor(canvas, { ui, sfx, input, quality = 'high', characterId = 'explorer' }) {
    this.ui = ui;
    this.sfx = sfx;
    this.input = input;
    this.state = 'menu';
    this.characterId = characterId;
    // Games Hub: a question or a card is up in the hub: the picture stays, nothing moves.
    this.hubHold = false;
    this.powerUsed = false;
    this.healUsed = false;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 300);
    this.camera.position.set(0, 4, 13);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0xbfe6ff, 1.4);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 2.2);
    this.sun.position.set(6, 12, 8);
    this.sun.shadow.mapSize.set(1024, 1024);
    const sc = this.sun.shadow.camera;
    sc.left = -14; sc.right = 14; sc.top = 10; sc.bottom = -8; sc.near = 1; sc.far = 40;
    this.sun.shadow.bias = -0.0008;
    this.scene.add(this.sun, this.sun.target);

    this.particles = new Particles(this.scene);
    this.player = new Player(characterId);
    this.scene.add(this.player.root);

    this.timer = new THREE.Timer();
    this.timer.connect(document);
    this.camTarget = new THREE.Vector3();
    this.setQuality(quality);
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 200));

    this.showMenu();
    this.renderer.setAnimationLoop(() => this.frame());
  }

  setQuality(q) {
    this.quality = q;
    const high = q === 'high';
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, high ? 2 : 1));
    this.renderer.shadowMap.enabled = high;
    this.sun.castShadow = high;
    this.particles.enabled = high;
    this.scene.traverse((o) => {
      if (o.material) o.material.needsUpdate = true;
    });
  }

  setCharacter(id) {
    this.characterId = id;
    this.player.setCharacter(id);
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Pull the camera back on tall phone screens so children can see what is ahead.
    this.camera.fov = w < h ? 62 : 50;
    this.camera.updateProjectionMatrix();
  }

  applyTheme(theme) {
    if (this.scene.background) this.scene.background.dispose();
    this.scene.background = skyTexture(theme.skyTop, theme.skyBottom);
    this.scene.fog = new THREE.Fog(theme.fog, 30, 95);
    this.hemi.color.set(theme.light);
    this.hemi.groundColor.set(theme.ambient);
    this.sun.color.set(theme.light);
  }

  loadWorld(level, theme) {
    if (this.world) this.world.dispose();
    this.world = new World(level, theme, { quality: this.quality });
    this.scene.add(this.world.group);
    this.applyTheme(theme);
    this.particles.clear();
    if (this.quality !== 'high') this.world.group.traverse((o) => { o.castShadow = false; });
  }

  // ---------- Games Hub: maths moments ----------
  /** Tells the hub whether a level is on (it hides its maths dots while one is). */
  setPhase(state) {
    this.state = state;
    document.body.dataset.state = state;
    sendHub({ type: 'phase', playing: state === 'playing' || state === 'paused' });
    if (state !== 'playing') this.showHubButtons(false, false);
  }

  setHubHold(on) {
    this.hubHold = on;
    this.input.reset();
    if (!on) this.timer.update();
  }

  showHubButtons(power, heal) {
    document.getElementById('hub-power')?.classList.toggle('is-on', power);
    document.getElementById('hub-heal')?.classList.toggle('is-on', heal);
  }

  updateHubButtons() {
    if (!inHub()) return;
    const playing = this.state === 'playing' && !this.hubHold;
    this.showHubButtons(playing && !this.powerUsed && this.elapsed > POWER_AFTER, playing && !this.healUsed && this.hearts < MAX_HEARTS);
  }

  askPower() {
    if (this.state !== 'playing' || this.powerUsed || this.hubHold || !inHub()) return;
    this.powerUsed = true;
    this.showHubButtons(false, false);
    void askHub('power').then((right) => {
      if (!right || this.state !== 'playing') return;
      for (const k of Object.keys(this.player.powers)) this.player.powers[k] = STAR_POWER_SECONDS;
      this.sfx.play('powerup');
      this.particles.burst(this.player.x, this.player.centerY, 0, [0xffd93d, 0x7efff5, 0xff8fc7, 0xffffff], 30, { speed: 6, up: 2 });
      this.ui.onPowerup({ emoji: '🌟', label: 'Star power' });
      this.pushHud();
    });
  }

  askHeal() {
    if (this.state !== 'playing' || this.healUsed || this.hubHold || this.hearts >= MAX_HEARTS || !inHub()) return;
    this.healUsed = true;
    this.showHubButtons(false, false);
    void askHub('heal').then((right) => {
      if (!right || this.state !== 'playing') return;
      this.hearts = Math.min(MAX_HEARTS, this.hearts + 1);
      this.sfx.play('checkpoint');
      this.particles.burst(this.player.x, this.player.centerY, 0, [0xff6b9d, 0xffffff], 20, { speed: 4, up: 2 });
      this.ui.onPowerup({ emoji: '💖', label: 'Extra heart' });
      this.pushHud();
    });
  }

  // ---------- menu / showcase ----------
  showMenu() {
    this.setPhase('menu');
    const showcase = {
      id: 0, seed: 5, end: 6,
      platforms: [{ x: 0, y: 0, w: 9, kind: 'start' }, { x: -9, y: 1.4, w: 5, kind: 'normal' }, { x: 9, y: 1.0, w: 5, kind: 'normal' }],
      stars: [[-2.6, 2.1], [2.6, 2.4], [-9, 3.2], [9, 2.9], [0, 3.4]],
      coins: [[-1.4, 1.2], [1.4, 1.2]], gems: [[0, 4.6]],
      obstacles: [], powerups: [], checkpoints: [], goal: null,
    };
    this.loadWorld(showcase, THEMES.meadow);
    this.player.reset(0, 0);
    this.player.character.root.rotation.y = 0.35;
    this.menuTime = 0;
  }

  // ---------- gameplay ----------
  startLevel(levelId) {
    const level = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    this.level = level;
    this.loadWorld(level, THEMES[level.theme]);
    this.player.reset(-2.5, 0);
    this.spawn = { x: -2.5, y: 0 };
    this.score = 0;
    this.starsCollected = 0;
    this.hearts = MAX_HEARTS;
    this.elapsed = 0;
    this.finishing = 0;
    this.powerUsed = false;
    this.healUsed = false;
    this.setPhase('playing');
    this.camera.position.set(this.player.x + 2, 4.5, 13);
    this.camTarget.set(this.player.x + 2, 1.5, 0);
    this.ui.onLevelStart(level, this.world.totalStars);
    this.pushHud();
  }

  restartLevel() {
    this.startLevel(this.level.id);
  }

  pause() {
    if (this.state !== 'playing') return;
    this.setPhase('paused');
    this.input.reset();
    this.ui.onPause();
  }

  resume() {
    if (this.state !== 'paused') return;
    this.setPhase('playing');
    this.timer.update();
    this.ui.onResume();
  }

  pushHud() {
    const progress = Math.max(0, Math.min(1, (this.player.x + 2.5) / (this.level.goal.x + 2.5)));
    const active = Object.entries(this.player.powers)
      .filter(([, t]) => t > 0)
      .map(([k, t]) => ({ ...POWERUPS[k], id: k, left: t }));
    this.ui.onHud({
      score: this.score,
      stars: this.starsCollected,
      totalStars: this.world.totalStars,
      hearts: this.hearts,
      progress,
      powers: active,
    });
  }

  onPlayerEvent(type) {
    const p = this.player;
    if (type === 'jump') {
      this.sfx.play('jump');
      this.particles.burst(p.x, p.y + 0.1, 0, [0xffffff, 0xfff3a3], 6, { speed: 2, up: 0.5, size: 0.14, life: 0.4 });
    } else if (type === 'land') {
      this.particles.burst(p.x, p.y + 0.05, 0, [0xffffff], 4, { speed: 1.5, up: 0.4, size: 0.12, life: 0.3 });
    } else if (type === 'dash') {
      this.sfx.play('powerup');
      this.particles.burst(p.x, p.centerY, 0, [0xff8fc7, 0x7efff5, 0xffd93d], 12, { speed: 3, up: 1, size: 0.16, life: 0.5 });
    } else if (type === 'fall') {
      this.hurt(true);
    }
  }

  hurt(fell = false) {
    const p = this.player;
    if (!fell && (p.invincible > 0 || p.powers.shield > 0)) return;
    this.hearts -= 1;
    this.sfx.play(fell ? 'oops' : 'bump');
    this.ui.onHurt(this.hearts);
    if (this.hearts <= 0) {
      this.gameOver();
      return;
    }
    if (fell) {
      p.respawn(this.spawn.x, this.spawn.y);
    } else {
      // A small, gentle hop back: enough to show the bump, never enough to knock you off the island.
      p.vx = -p.facing * 2.5;
      p.vy = 6;
      p.grounded = false;
      p.invincible = 1.5;
    }
    this.pushHud();
  }

  gameOver() {
    this.setPhase('gameover');
    this.ui.onGameOver({ score: this.score, stars: this.starsCollected, totalStars: this.world.totalStars });
  }

  collect(item) {
    item.alive = false;
    item.mesh.visible = false;
    const p = this.player;
    if (item.kind === 'star') {
      this.starsCollected += 1;
      this.score += SCORE.star;
      this.sfx.play('star');
      this.particles.burst(item.mesh.position.x, item.mesh.position.y, 0, [0xffd93d, 0xffffff, 0xffb400], 14);
    } else if (item.kind === 'coin') {
      this.score += SCORE.coin;
      this.sfx.play('coin');
      this.particles.burst(item.mesh.position.x, item.mesh.position.y, 0, [0xffc93c, 0xffffff], 8, { size: 0.15 });
    } else {
      this.score += SCORE.gem;
      this.sfx.play('gem');
      this.particles.burst(item.mesh.position.x, item.mesh.position.y, 0, [0xff6b9d, 0x7efff5, 0xa66cff, 0xffffff], 20, { speed: 5 });
    }
    this.ui.onCollect(item.kind, p);
    this.pushHud();
  }

  frame() {
    this.timer.update();
    const dt = Math.min(this.timer.getDelta(), 1 / 30);
    const input = this.input;
    input.update();

    if (this.state === 'menu') {
      this.menuTime += dt;
      this.world.update(dt);
      this.player.character.animate(dt, { speed: 0, grounded: true });
      this.player.character.root.rotation.y = 0.35 + Math.sin(this.menuTime * 0.6) * 0.5;
      const a = this.menuTime * 0.12;
      this.camera.position.set(Math.sin(a) * 4, 2.6 + Math.sin(a * 2) * 0.3, 8.5 + Math.cos(a) * 1.2);
      this.camera.lookAt(0, 1.1, 0);
    } else if (this.state === 'playing' && this.hubHold) {
      // Games Hub: a maths question is up: nothing moves.
    } else if (this.state === 'playing') {
      if (input.pausePressed) {
        this.pause();
      } else {
        this.step(dt);
      }
    } else if (this.state === 'complete') {
      this.world.update(dt);
      this.finishing += dt;
      this.player.character.root.rotation.y += dt * 6;
      this.player.character.animate(dt, { speed: 0, grounded: true });
      if (Math.random() < dt * 8) {
        const x = this.player.x + (Math.random() - 0.5) * 8;
        this.particles.burst(x, this.player.y + 3 + Math.random() * 3, 0, [0xff6b9d, 0xffd93d, 0x7efff5, 0xa66cff, 0x7bed9f], 16, { speed: 5, up: 2 });
      }
      this.followCamera(dt, 0.6);
    } else if (this.state === 'paused' || this.state === 'gameover') {
      if (this.state === 'paused' && input.pausePressed) this.ui.requestResume();
    }

    this.particles.update(dt);
    input.endFrame();
    this.renderer.render(this.scene, this.camera);
  }

  step(dt) {
    const p = this.player;
    const w = this.world;
    this.elapsed += dt;
    w.update(dt);
    p.update(dt, this.input, w, (e) => this.onPlayerEvent(e));
    if (this.state !== 'playing') return; // a fall may have ended the game

    // Collectibles, pulled in by the magnet power-up.
    const magnet = p.powers.magnet > 0;
    for (const it of w.items) {
      if (!it.alive) continue;
      const pos = it.mesh.position;
      const dx = p.x - pos.x;
      const dy = p.centerY - pos.y;
      const d = Math.hypot(dx, dy);
      if (magnet && d < 5.5 && it.kind !== 'gem') {
        it.magnet = true;
        pos.x += (dx / d) * Math.min(d, 14 * dt);
        pos.y += (dy / d) * Math.min(d, 14 * dt);
      }
      if (d < 0.95) this.collect(it);
    }

    for (const pu of w.powerups) {
      if (!pu.alive) continue;
      if (Math.hypot(p.x - pu.mesh.position.x, p.centerY - pu.mesh.position.y) < 1.1) {
        pu.alive = false;
        pu.mesh.visible = false;
        p.powers[pu.type] = POWERUPS[pu.type].duration;
        this.score += SCORE.powerup;
        this.sfx.play('powerup');
        this.particles.burst(pu.mesh.position.x, pu.mesh.position.y, 0, [0x7efff5, 0xffffff, 0xffd93d], 22, { speed: 5 });
        this.ui.onPowerup(POWERUPS[pu.type]);
        this.pushHud();
      }
    }

    for (const o of w.obstacles) {
      if (!p.touches(o.x, o.y, o.w, o.h)) continue;
      // Landing on top of a blob is safe: it squishes and bounces you up. Boing!
      if (p.vy <= 0 && p.y > o.y + o.h * 0.35) {
        p.vy = 11;
        p.grounded = false;
        o.squish = 0.35;
        this.score += 50;
        this.sfx.play('jump');
        this.particles.burst(o.x, o.y + o.h, 0, [0xffffff, this.world.theme.obstacle, 0xffd93d], 10, { speed: 3, up: 1.5, size: 0.16, life: 0.5 });
        continue;
      }
      // A shield or a dash pushes gently through without losing a heart.
      if (p.powers.shield > 0 || p.dashTime > 0) continue;
      this.hurt(false);
      if (this.state !== 'playing') return;
    }

    for (const cp of w.checkpoints) {
      if (!cp.active && p.x > cp.x - 0.3 && Math.abs(p.y - cp.y) < 2.5) {
        cp.active = true;
        cp.flag.material = cp.flag.material.clone();
        cp.flag.material.color.set(0xff6b9d);
        cp.flag.position.y = 2.0;
        this.spawn = { x: cp.x, y: cp.y };
        this.sfx.play('checkpoint');
        this.particles.burst(cp.x, cp.y + 2, 0, [0xff6b9d, 0xffd93d, 0xffffff], 18);
        this.ui.onCheckpoint();
      }
    }

    if (w.goal && p.x > w.goal.x - 0.6 && Math.abs(p.y - w.goal.y) < 3) {
      this.completeLevel();
      return;
    }

    this.followCamera(dt, 1);
    this.hudTimer = (this.hudTimer || 0) + dt;
    if (this.hudTimer > 0.1) {
      this.hudTimer = 0;
      this.pushHud();
      this.updateHubButtons();
    }
  }

  followCamera(dt, lookAhead) {
    const p = this.player;
    const portrait = window.innerWidth < window.innerHeight;
    this.camTarget.lerp(new THREE.Vector3(p.x + p.facing * 2 * lookAhead, Math.max(p.y, -1) + 1.4, 0), Math.min(1, dt * 4));
    const desired = new THREE.Vector3(this.camTarget.x, this.camTarget.y + 2.6, portrait ? 15 : 12.5);
    this.camera.position.lerp(desired, Math.min(1, dt * 3.5));
    this.camera.lookAt(this.camTarget.x, this.camTarget.y, 0);
    this.sun.position.set(p.x + 6, p.y + 12, 8);
    this.sun.target.position.set(p.x, p.y, 0);
  }

  completeLevel() {
    this.setPhase('complete');
    this.score += SCORE.finish + this.hearts * SCORE.heart;
    const ratio = this.world.totalStars ? this.starsCollected / this.world.totalStars : 1;
    const rating = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
    this.sfx.play('complete');
    this.particles.burst(this.player.x, this.player.y + 2, 0, [0xff6b9d, 0xffd93d, 0x7efff5, 0xa66cff], 40, { speed: 7, up: 4 });
    this.pushHud();
    setTimeout(() => {
      if (this.state === 'complete') {
        this.ui.onComplete({
          level: this.level,
          score: this.score,
          stars: this.starsCollected,
          totalStars: this.world.totalStars,
          rating,
          hearts: this.hearts,
        });
      }
    }, 1100);
  }

  backToMenu() {
    this.showMenu();
  }
}
