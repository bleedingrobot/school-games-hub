import { installPlayClock, playTime } from '../systems/PlayClock';
import Phaser from 'phaser';
import { newSprintSeed, SPRINT_CLASSES, type SprintClass } from '../data/sprint';
import { SPRINT_CANONICAL } from '../data/sprint/course';
import { SPIKE_OFFSET, SprintRun, SPRINT_COURIER_X, type RunGate } from '../data/sprint/run';
import { Player } from '../player/Player';
import { InputManager } from '../systems/InputManager';
import { AudioManager } from '../systems/AudioManager';
import { SaveManager } from '../systems/SaveManager';
import { Effects } from '../systems/Effects';
import { isTouch } from '../hub/device';
import { noToast, SprintHud, toast } from '../hub/hud';
import { Shell } from '../hub/shell';

interface Gate {
  spikes?: Phaser.GameObjects.Graphics;
  x: number;
  index: number;
  gapY: number;
  gapH: number;
  top: Phaser.GameObjects.TileSprite;
  bottom: Phaser.GameObjects.TileSprite;
  trimTop: Phaser.GameObjects.Rectangle;
  trimBottom: Phaser.GameObjects.Rectangle;
}

interface Coin {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
}

export class SkySprintScene extends Phaser.Scene {
  private player!: Player;
  private inputMgr!: InputManager;
  private fx!: Effects;
  private gates: Gate[] = [];
  private coins: Coin[] = [];
  private bg: Phaser.GameObjects.TileSprite[] = [];
  private clouds: Phaser.GameObjects.TileSprite[] = [];
  private state: 'ready' | 'playing' | 'over' = 'ready';
  private run?: SprintRun;
  private frameCarry = 0;
  private queuedFlap = false;
  private rescueUsed = false;
  private score = 0;
  private distance = 0;
  private sprintClass: SprintClass = 'classic';
  private get rules() { return SPRINT_CLASSES[this.sprintClass]; }
  private get best(): number { const s = SaveManager.get().sprint; return this.sprintClass === 'gale' ? s.gale : s.score; }
  private hud!: SprintHud;
  private flashTimer = 0;
  private readonly appPause = () => this.openPause();
  private readonly onResume = () => { this.inputMgr.reset(); this.frameCarry = 0; this.queuedFlap = false; };

  get controlsActive(): boolean { return this.state !== 'over'; }

  private get viewWidth(): number { return this.scale.gameSize.width; }
  private get viewHeight(): number { return this.scale.gameSize.height; }

  constructor() { super('SkySprint'); }

  init(data?: { sprintClass?: SprintClass }): void {
    this.sprintClass = data?.sprintClass === 'gale' ? 'gale' : 'classic';
    this.rescueUsed = false;
  }

  create(): void {
    installPlayClock(this, 50);
    this.state = 'ready';
    this.flashTimer = 0;
    this.gates = [];
    this.coins = [];
    this.bg = [];
    this.clouds = [];
    this.score = 0;
    this.distance = 0;
    this.run = undefined;
    this.frameCarry = 0;
    this.queuedFlap = false;

    this.buildBg();
    this.player = new Player(this, 112, 132);
    this.player.setFlightBounds(new Phaser.Geom.Rectangle(0, 56, this.viewWidth, this.viewHeight - 86));
    this.player.body.velocity.x = 0;
    this.player.body.setAllowGravity(false);
    this.player.body.enable = false;
    this.inputMgr = new InputManager(this);
    this.fx = new Effects(this);
    this.storm = Array.from({ length: 8 }, (_, i) => this.add.image(-99, 0, 'fx_puff').setTint(i % 2 ? 0x3b3470 : 0x272250).setAlpha(0.95).setDepth(21).setVisible(false));
    this.events.on(Phaser.Scenes.Events.RESUME, this.onResume);
    this.game.events.on(Phaser.Core.Events.BLUR, this.appPause);
    this.game.events.on(Phaser.Core.Events.HIDDEN, this.appPause);

    this.hud = new SprintHud();
    this.player.maxHearts = this.player.hearts = this.rules.hearts;
    this.updateHud();
    toast(isTouch() ? 'Tap to start flapping!' : 'Press Space to start flapping!', '#ffd23f', 60000);
    this.resizeViewport();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.resizeViewport, this);
    AudioManager.playMusic('sprint', { fade: 500 });
    this.events.on('sfx', (key: Parameters<typeof AudioManager.sfx>[0], opts: Parameters<typeof AudioManager.sfx>[1]) => AudioManager.sfx(key, opts), this);
    this.events.on('fx-gust', (x: number, y: number, d: number, s: boolean) => this.fx.gust(x, y, d, s), this);
    this.events.on('fx-dust', (x: number, y: number, n: number) => this.fx.dust(x, y, n), this);
    this.events.on('fx-step', (x: number, y: number, d: number) => this.fx.step(x, y, d), this);
    this.events.on('fx-dash', (x: number, y: number, d: number) => this.fx.dash(x, y, d), this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.RESUME, this.onResume);
      this.game.events.off(Phaser.Core.Events.BLUR, this.appPause);
      this.game.events.off(Phaser.Core.Events.HIDDEN, this.appPause);
      this.scale.off(Phaser.Scale.Events.RESIZE, this.resizeViewport, this);
      this.inputMgr.destroy();
      this.fx.destroy();
      this.hud.destroy();
      for (const e of ['sfx', 'fx-gust', 'fx-dust', 'fx-step', 'fx-dash']) this.events.removeAllListeners(e);
    });
    this.input.on('pointerdown', () => this.startSprint());
  }

  private resizeViewport(): void {
    this.cameras.main.setSize(this.viewWidth, this.viewHeight);
    const scale = this.courseScale;
    this.player.setScale(scale);
    this.player.setFlightBounds(new Phaser.Geom.Rectangle(this.courseLeft, this.courseTop,
      SPRINT_CANONICAL.width * scale, SPRINT_CANONICAL.height * scale));
    this.player.body.enable = false;
    this.player.body.setAllowGravity(false);
    for (const image of [...this.bg, ...this.clouds]) {
      const source = image.texture.getSourceImage() as HTMLImageElement;
      image.setSize(this.viewWidth, this.viewHeight).setTileScale(Math.max(1, this.viewHeight / source.height));
    }
    for (const child of this.children.list) if (child instanceof Phaser.GameObjects.Rectangle && child.depth < 0) child.setSize(this.viewWidth, this.viewHeight);
    this.drawCourse();
  }

  private buildBg(): void {
    this.add.rectangle(0, 0, this.viewWidth, this.viewHeight, 0x0e1730).setOrigin(0).setDepth(-10);
    this.bg.push(this.add.tileSprite(0, 0, this.viewWidth, this.viewHeight, 'bg_storm_sky').setOrigin(0).setAlpha(0.8).setDepth(-9));
    this.clouds.push(
      this.add.tileSprite(0, 0, this.viewWidth, this.viewHeight, 'bg_clouds').setOrigin(0).setAlpha(0.35).setDepth(-8),
      this.add.tileSprite(0, 0, this.viewWidth, this.viewHeight, 'bg_storm_trees').setOrigin(0).setAlpha(0.2).setDepth(-8),
    );
    this.add.rectangle(0, 0, this.viewWidth, this.viewHeight, 0x0b1020, 0.25).setOrigin(0).setDepth(-7);
    this.add.particles(0, 0, 'fx_streak', {
      x: { min: this.viewWidth, max: this.viewWidth + 40 },
      y: { min: 10, max: this.viewHeight - 10 },
      lifespan: 900, speedX: { min: -220, max: -120 }, scaleX: { start: 1, end: 0.2 },
      alpha: { start: 0.35, end: 0 }, frequency: 70, tint: 0x9fd8ff,
    }).setDepth(2);
  }

  private updateHud(): void {
    this.hud.update(this.run?.hearts ?? this.rules.hearts, this.rules.hearts, this.score, this.distance / 10, this.best);
  }

  private blockedShown = false;
  private storm: Phaser.GameObjects.Image[] = [];

  private startSprint(flap = false): void {
    if (this.state !== 'ready') return;
    this.state = 'playing';
    this.run = new SprintRun(newSprintSeed(), this.sprintClass);
    this.queuedFlap = flap;
    noToast();
    AudioManager.sfx('ui_confirm', { volume: 0.5 });
    this.drawCourse();
  }

  private openPause(): void {
    if (!this.scene.isActive() || this.state === 'over' || Shell.waiting) return;
    this.inputMgr.reset();
    this.scene.pause();
    Shell.pause('SkySprint', { restart: () => Shell.startSprint(this.sprintClass) });
  }

  override update(_time: number, delta: number): void {
    const time = playTime(this);
    const dt = Math.min(delta, 50);
    this.inputMgr.update(dt);
    if (this.inputMgr.pressedPause && this.state !== 'over') { this.openPause(); return; }
    const jump = this.inputMgr.consumeJump();
    if (this.state === 'ready' && jump) this.startSprint(true);

    this.bg.forEach((b, i) => { b.tilePositionX += dt * (0.004 + i * 0.002); });
    this.clouds.forEach((c, i) => { c.tilePositionX += dt * (0.02 + i * 0.03) * (this.run ? 2 : 0.4); });

    if (this.state !== 'playing' || !this.run) {
      if (this.state === 'ready') this.player.setY(this.courseTop + (132 + Math.sin(time / 700) * 4) * this.courseScale);
      this.inputMgr.clearFrameFlags();
      return;
    }

    this.queuedFlap ||= jump;
    this.frameCarry += dt * 60;
    while (this.frameCarry >= 1000 && this.run.hearts > 0) {
      this.frameCarry -= 1000;
      const event = this.run.step(this.queuedFlap, this.inputMgr.jumpHeld);
      this.queuedFlap = false;
      if (event.flapped) {
        this.player.play(this.player.animation('jump'), true);
        AudioManager.sfx('flap', { volume: 0.45 });
      }
      if (event.zapped) { this.fx.flash(0xfff4b0, 160, 0.4); toast('Zap! Keep ahead of the storm!', '#ffe08a', 1100); }
      if (event.hit) {
        this.fx.shake(0.007, 160);
        this.fx.hit(this.player.x, this.player.y - 12, 0xff9a9a);
        AudioManager.sfx('hurt', { volume: 0.45 });
      }
      if (event.acorns) {
        this.fx.pickup(this.player.x, this.player.y - 10, 0xffd76a);
        AudioManager.sfx('coin', { volume: 0.35 });
      }
    }
    this.score = this.run.score;
    this.distance = this.run.distance;
    this.player.hearts = this.run.hearts;
    this.player.setAlpha(this.run.protectionMs && Math.floor(this.run.tick / 4) % 2 === 0 ? 0.38 : 1);
    this.drawCourse();
    this.drawStorm();
    this.updateHud();
    if (this.run.blocked && !this.blockedShown) { this.blockedShown = true; toast(this.run.blocked === 'rise' ? 'Hold to go up' : 'Let go to drop', '#9ff5ff', 900); }
    else if (!this.run.blocked) this.blockedShown = false;
    if (!this.run.hearts) { this.outOfHearts(); return; }

    this.flashTimer -= dt;
    if (this.flashTimer <= 0 && !SaveManager.get().settings.reducedMotion) {
      this.flashTimer = 4200 + Math.random() * 3000;
      const bolt = this.add.rectangle(Phaser.Math.Between(60, 420), 0, 2, this.viewHeight, 0xffffff, 0.0).setOrigin(0.5, 0);
      this.tweens.add({ targets: bolt, alpha: 0.5, duration: 60, yoyo: true, onComplete: () => bolt.destroy() });
      AudioManager.sfx('bump', { volume: 0.08, rate: 0.5 });
    }

    this.inputMgr.clearFrameFlags();
  }

  private get courseScale(): number {
    return Math.min(this.viewWidth / SPRINT_CANONICAL.width, (this.viewHeight - 36) / SPRINT_CANONICAL.height);
  }
  private get courseLeft(): number { return (this.viewWidth - SPRINT_CANONICAL.width * this.courseScale) / 2; }
  private get courseTop(): number { return 36 + (this.viewHeight - 36 - SPRINT_CANONICAL.height * this.courseScale) / 2; }

  private drawCourse(): void {
    const scale = this.courseScale;
    const left = this.courseLeft;
    const top = this.courseTop;
    this.player.setPosition(left + SPRINT_COURIER_X * scale, top + (this.run?.y ?? 132) * scale);
    if (!this.run) return;
    const active = this.run.gates;
    for (let i = this.gates.length - 1; i >= 0; i--) {
      const gate = this.gates[i];
      if (active.some(spec => spec.index === gate.index)) continue;
      gate.spikes?.destroy(); gate.top.destroy(); gate.bottom.destroy(); gate.trimTop.destroy(); gate.trimBottom.destroy();
      this.gates.splice(i, 1);
    }
    for (const spec of active) {
      const gate = this.gates.find(view => view.index === spec.index) ?? this.drawGate(spec);
      gate.x = spec.x - this.run.distance;
      const x = left + gate.x * scale;
      const w = SPRINT_CANONICAL.gateWidth * scale;
      const gapTop = (spec.gapY - Math.floor(spec.gapH / 2)) * scale;
      const gapBottom = (spec.gapY + Math.floor(spec.gapH / 2)) * scale;
      gate.spikes?.setPosition(x + SPIKE_OFFSET * scale, top + 236 * scale).setScale(scale);
      gate.top.setPosition(x, top).setSize(w, gapTop);
      gate.bottom.setPosition(x, top + gapBottom).setSize(w, SPRINT_CANONICAL.height * scale - gapBottom);
      gate.trimTop.setPosition(x, top + gapTop).setSize(w, 3 * scale);
      gate.trimBottom.setPosition(x, top + gapBottom).setSize(w, 3 * scale);
    }
    const live = active.flatMap(gate => gate.acorns);
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const coin = this.coins[i];
      if (live.some(acorn => acorn.x === coin.x && acorn.y === coin.y)) continue;
      coin.sprite.destroy();
      this.coins.splice(i, 1);
    }
    for (const acorn of live) {
      let coin = this.coins.find(view => view.x === acorn.x && view.y === acorn.y);
      if (!coin) {
        const sprite = this.add.sprite(0, 0, 'acorn').setDepth(8);
        sprite.play('acorn-spin');
        coin = { sprite, ...acorn };
        this.coins.push(coin);
      }
      coin.sprite.setPosition(left + (coin.x - this.run.distance) * scale, top + coin.y * scale).setScale(scale);
    }
  }

  /** The dark cloud behind: it slides in while a gate holds you back. */
  private drawStorm(): void {
    const near = this.run?.storm ?? 0, scale = this.courseScale;
    const edge = this.courseLeft + (SPRINT_COURIER_X - 26) * scale * near;
    this.storm.forEach((puff, i) => {
      const wobble = Math.sin(playTime(this) / 260 + i * 1.9) * 3 * scale;
      puff.setVisible(near > 0.02).setScale((i % 2 ? 5.4 : 6.6) * scale).setPosition(edge - (i % 3) * 13 * scale + wobble, this.courseTop + (70 + i * 26) * scale);
    });
  }

  private drawGate(spec: RunGate): Gate {
    const top = this.add.tileSprite(0, 0, 34, 1, 'storm_fill').setOrigin(0.5, 0).setDepth(6);
    const bottom = this.add.tileSprite(0, 0, 34, 1, 'storm_fill').setOrigin(0.5, 0).setDepth(6);
    const trimTop = this.add.rectangle(0, 0, 34, 3, 0x4edac5, 0.85).setDepth(7);
    const trimBottom = this.add.rectangle(0, 0, 34, 3, 0x4edac5, 0.85).setDepth(7);
    const spikes = spec.spikes ? this.add.graphics().setDepth(7) : undefined;
    if (spikes) {
      spikes.fillStyle(0x461336).fillRect(-16, -5, 32, 6);
      for (const x of [-10, 0, 10]) {
        spikes.lineStyle(2, 0x461336).strokeTriangle(x - 5, -3, x, -20, x + 5, -3);
        spikes.fillStyle(0xff3048).fillTriangle(x - 5, -3, x, -20, x + 5, -3);
        spikes.fillStyle(0xfff4bf).fillTriangle(x - 2, -13, x, -20, x + 2, -13);
      }
    }
    const gate = { spikes, x: spec.x, index: spec.index, gapY: spec.gapY, gapH: spec.gapH, top, bottom, trimTop, trimBottom };
    this.gates.push(gate);
    return gate;
  }

  /** The gold offer once a flight: a right answer flies on with two more hearts. */
  private outOfHearts(): void {
    if (this.rescueUsed || !this.run) { this.land(); return; }
    this.rescueUsed = true;
    this.inputMgr.reset();
    this.scene.pause();
    Shell.sprintRescue(() => {
      if (!this.run) return;
      this.run.hearts = 2;
      this.run.protectionMs = 2500;
      this.updateHud();
    }, () => this.land());
  }

  private land(): void {
    if (this.state === 'over') return;
    this.state = 'over';
    this.player.controlLocked = true;
    this.player.kill();
    this.inputMgr.reset();
    AudioManager.stopMusic(500);
    AudioManager.sfx('defeat', { volume: 0.5, rate: 0.7 });
    this.time.delayedCall(600, () => Shell.sprintDone(this.sprintClass, this.score, Math.floor(this.distance / 10)));
  }
}
