import Phaser from 'phaser';
import { createFxTextures } from '../ui/fx-textures';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  create(): void {
    this.cameras.main.setBackgroundColor('#14203a');
    createFxTextures(this);
    // The number font is drawn into the picture, so it has to be here first (a fallback will do if it isn't).
    void document.fonts.load('8px Silkscreen').catch(() => undefined).then(() => this.scene.start('Preload'));
  }
}
