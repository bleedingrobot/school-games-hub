import './style.css';
import { Game } from './game/game';

function showError(msg: string): void {
  const box = document.getElementById('error-box');
  if (!box) return;
  box.textContent = msg;
  box.classList.remove('hidden');
}

function hasWebGL2(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!c.getContext('webgl2');
  } catch {
    return false;
  }
}

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
if (!hasWebGL2()) {
  showError('This browser can’t show 3D (WebGL2), so the game can’t start.\nTry the newest Chrome, Edge, Firefox or Safari.');
} else {
  try {
    const game = new Game(canvas);
    // let the loading text paint before the (synchronous) city generation
    setTimeout(() => game.start(), 30);
  } catch (e) {
    console.error(e);
    showError(`The game couldn’t start: ${(e as Error).message}`);
  }
}
