import Phaser from 'phaser';
import { SaveManager } from '../systems/SaveManager';

/** The moving picture behind the menus (hub/shell.ts): the forest, with whoever is picked standing in it. */
export class TitleScene extends Phaser.Scene {
  private clouds: Phaser.GameObjects.TileSprite[] = [];
  private barrels: Phaser.GameObjects.Image[] = [];
  private floorY = 0;
  private readonly resize = () => { if (this.scene.isActive()) this.scene.restart(); };

  constructor() { super('Title'); }

  create(): void {
    this.clouds = []; this.barrels = [];
    const { width: W, height: H } = this.scale.gameSize;
    this.cameras.main.setSize(W, H).setScroll(0, 0).setBackgroundColor('#87c6e8');
    this.floorY = H - Math.max(26, H * 0.1);
    const sky = this.add.graphics().setDepth(-50);
    sky.fillGradientStyle(0x2f5f8a, 0x4f86a8, 0x9fc6c4, 0xf0d9a8, 1).fillRect(0, 0, W, H);
    const layer = (key: string, alpha: number, depth: number, tint = 0xffffff) => {
      const image = this.textures.get(key).getSourceImage() as HTMLImageElement;
      this.clouds.push(this.add.tileSprite(0, 0, W, H, key).setOrigin(0).setDepth(depth).setAlpha(alpha).setTint(tint).setTileScale(Math.max(1, H / image.height)));
    };
    layer('bg_forest_clouds', 0.55, -40);
    layer('bg_forest_mountains', 0.55, -36);
    layer('bg_forest_mid', 0.25, -35);
    layer('bg_forest_trees', 0.82, -34, 0x6a8a6a);
    this.add.tileSprite(0, this.floorY, W, 32, 'forest_top').setOrigin(0).setDepth(3);
    if (H > this.floorY + 32) this.add.tileSprite(0, this.floorY + 32, W, H - this.floorY - 32, 'forest_fill').setOrigin(0).setDepth(2);
    for (const x of [0.86, 0.91, 0.96]) this.barrels.push(this.add.image(W * x, this.floorY - 8, 'barrel').setDepth(5));
    const who = SaveManager.get().selectedCharacter;
    this.add.sprite(Math.min(60, W * 0.1), this.floorY, who, 0).setOrigin(0.5, 35 / 45).setScale(1.15).setDepth(7).play(`${who}-idle`);
    this.add.particles(0, 0, 'fx_glow', {
      x: { min: 0, max: W }, y: { min: H * 0.45, max: this.floorY }, lifespan: { min: 3000, max: 6000 },
      speedX: { min: -6, max: 14 }, speedY: { min: -12, max: -3 }, scale: { start: 0.12, end: 0 },
      alpha: { start: 0.35, end: 0 }, frequency: 380, tint: [0xffe9a0, 0xbfe8a0],
    }).setDepth(8);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.resize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, this.resize));
  }

  override update(time: number, delta: number): void {
    if (SaveManager.get().settings.reducedMotion) return;
    this.clouds.forEach((plate, i) => { plate.tilePositionX += delta * (0.003 + i * 0.004); });
    this.barrels.forEach((barrel, i) => { barrel.angle = Math.sin(time / 900 + i) * 4; });
  }
}
