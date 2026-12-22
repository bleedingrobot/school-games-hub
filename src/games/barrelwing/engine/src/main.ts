import Phaser from 'phaser';
import './game/hub/shell.css';
import { GAME_HEIGHT, GAME_WIDTH, PHYSICS } from './game/config';
import { alone } from './game/hub/bridge';
import { Shell } from './game/hub/shell';
import { BootScene } from './game/scenes/BootScene';
import { PreloadScene } from './game/scenes/PreloadScene';
import { TitleScene } from './game/scenes/TitleScene';
import { GameScene } from './game/scenes/GameScene';
import { SkySprintScene } from './game/scenes/SkySprintScene';
import { BrawlScene } from './game/scenes/BrawlScene';
import { SaveManager } from './game/systems/SaveManager';
import { installViewport } from './game/systems/Viewport';
import { installTouchControls } from './game/systems/TouchControls';
import { installGamepadInput } from './game/systems/GamepadInput';
import { AudioManager } from './game/systems/AudioManager';

const game = new Phaser.Game({
  type: Phaser.WEBGL,
  parent: 'game',
  backgroundColor: '#14203a',
  pixelArt: true,
  roundPixels: true,
  antialias: false,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: GAME_WIDTH, height: GAME_HEIGHT },
  input: { activePointers: 4 },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: PHYSICS.gravity }, debug: false, fps: 60 } },
  // The 4.2 limiter includes its fractional carry in consecutive simulation deltas.
  // Use display-paced frames and Arcade’s fixed 60 Hz physics step.
  fps: { target: 60, smoothStep: false },
  scene: [BootScene, PreloadScene, TitleScene, GameScene, SkySprintScene, BrawlScene],
});

AudioManager.bind(game);
Shell.install(game);
installTouchControls(game);
installGamepadInput();
installViewport(game);

// Some browsers want another tap after they have put the sound to sleep.
const unlock = () => AudioManager.unlock();
window.addEventListener('pointerdown', unlock);
window.addEventListener('keydown', unlock);

// The arrow keys and Space never scroll the page (Space still presses a menu's button).
window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) || (e.key === ' ' && !Shell.up)) e.preventDefault();
}, { passive: false });

// For scripts/barrelwing-play.mjs, which plays every stage through.
if (new URLSearchParams(window.location.search).has('debug')) Object.assign(window, { __bw: { game, Shell, SaveManager, alone } });
