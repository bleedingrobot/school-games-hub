import type Phaser from 'phaser';
import { isTouch } from '../hub/device';

/** The picture fills its box: the world shows more, never stretched. A tall phone gets a closer camera in the stages. */
export function installViewport(game: Phaser.Game): void {
  const parent = document.getElementById('game')!;
  let pending = false;
  let inStage = false;
  const update = () => {
    pending = false;
    const box = parent.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const aspect = box.width / box.height;
    const minWidth = isTouch() && aspect < 0.88 && game.scene.isActive('Game') ? 352 : 480;
    const width = Math.max(minWidth, Math.round(270 * aspect));
    const height = Math.max(270, Math.round(minWidth / aspect));
    if (game.scale.gameSize.width !== width || game.scale.gameSize.height !== height) game.scale.setGameSize(width, height);
    game.scale.refresh();
  };
  const queue = () => { if (!pending) { pending = true; requestAnimationFrame(update); } };
  new ResizeObserver(queue).observe(parent);
  window.visualViewport?.addEventListener('resize', queue);
  game.events.on('poststep', () => {
    const now = game.scene.isActive('Game');
    if (now !== inStage) { inStage = now; queue(); }
  });
  game.events.once('ready', queue);
  queue();
}
