import Phaser from 'phaser';
import { ANIMS, BOSS_SHEETS, IMAGES, MUSIC, SHEETS, SFX } from '../data/assets';
import { sendHub } from '../hub/bridge';
import { Shell } from '../hub/shell';

export class PreloadScene extends Phaser.Scene {
  constructor() { super('Preload'); }

  preload(): void {
    const bar = document.querySelector<HTMLElement>('#boot .bar i');
    this.load.on('progress', (p: number) => { if (bar) bar.style.width = `${Math.round(p * 100)}%`; });
    for (const [key, path] of Object.entries(IMAGES)) this.load.image(key, path);
    for (const s of [...SHEETS, ...BOSS_SHEETS]) this.load.spritesheet(s.key, s.path, { frameWidth: s.frameWidth, frameHeight: s.frameHeight });
    for (const [key, path] of Object.entries(MUSIC)) this.load.audio('music_' + key, path);
    for (const [key, path] of Object.entries(SFX)) this.load.audio('sfx_' + key, path);

    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      console.error('Asset failed to load:', file.key, file.src);
    });
  }

  create(): void {
    for (const a of ANIMS) {
      if (this.anims.exists(a.key)) continue;
      this.anims.create({
        key: a.key,
        frames: this.anims.generateFrameNumbers(a.sheet, { start: a.start, end: a.end }),
        frameRate: a.frameRate,
        repeat: a.repeat,
      });
    }
    document.getElementById('boot')?.remove();
    sendHub({ type: 'ready' });
    Shell.start();
  }
}
