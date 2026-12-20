/**
 * Snack Hole: the playable 3D world of the `snack` game. Adapted from "Snack Hole" by SamadiPour
 * (https://github.com/SamadiPour/snack-hole-game), used under the MIT licence: see LICENSE-snack-hole.txt and README.md
 * in this folder.
 *
 * `startSpoutTown` builds one game inside `container` (which should fill the window) and returns a handle to pause it,
 * mute it and take it down. Nothing is built at import time, so it can be started again after `destroy()` (React
 * StrictMode mounts twice in development). Only one game runs at a time: take the old one down before starting a new one.
 */
import './town.css';
import { Game } from './game';
import { showFatal } from './ui/fatal';
import { setUiRoots } from './ui/root';

/** Where the maths questions come from. */
export type SnackMoment = 'overtime' | 'bonus' | 'shop';

export interface SpoutHooks {
  /** The maths moment: resolve true for a right answer. The game pauses until it resolves. */
  ask(moment: SnackMoment): Promise<boolean>;
  /**
   * The save changed: the save text (the game's own JSON), handed over about 2 s after a change and also on round end,
   * pagehide and destroy. Under 100 KB.
   */
  save(text: string): void;
  /**
   * Hub addition (James, 20 Dec 2026: 10 rounds a day): asked before each round. `ok` false keeps the player in the hub
   * with `message`; `left` is rounds left today after this one (null: no limit; missing: unknown).
   */
  startRound?(): Promise<{ ok: boolean; left?: number | null; message?: string }>;
  /** Rounds left today when the game opens (null or missing: no limit shown). */
  roundsLeft?: number | null;
}

export interface SpoutHandle {
  /** Stop the loop, remove listeners, dispose the renderer, stop the sound and remove the game's DOM. */
  destroy(): void;
  /** True while the maths pop-up is open: the clock stands still and keys and taps are ignored (it keeps drawing). */
  setPaused(paused: boolean): void;
  /** False mutes the sound effects, ambience and music (the game's own volume settings keep working on top). */
  setSound(on: boolean): void;
}

/** three.js needs WebGL 2; checked up front so players get a message instead of a blank page. */
function hasWebGL2(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}

export function startSpoutTown(container: HTMLElement, savedText: string | null, hooks: SpoutHooks): SpoutHandle {
  const root = document.createElement('div');
  root.className = 'spt-root';
  const canvas = document.createElement('canvas');
  canvas.id = 'spt-game';
  canvas.setAttribute('aria-label', 'Spout Town game view');
  const ui = document.createElement('div');
  ui.id = 'spt-ui';
  root.append(canvas, ui);
  container.appendChild(root);
  setUiRoots(root, ui);

  let game: Game | null = null;
  let destroyed = false;
  if (!hasWebGL2()) {
    showFatal(
      'Spout Town can’t run on this device',
      'The game draws its 3D world with WebGL 2, which is switched off or not supported here. Try turning on hardware acceleration in the browser settings, or use a different browser.',
    );
  } else {
    try {
      game = new Game(container, root, canvas, ui, savedText, hooks);
      game.start();
    } catch (err) {
      console.error(err);
      try {
        game?.destroy();
      } catch (e) {
        console.error(e);
      }
      game = null;
      setUiRoots(root, ui);
      showFatal('Spout Town could not start', `Something went wrong while loading the game: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      game?.destroy();
      setUiRoots(null, null);
      root.remove();
    },
    setPaused(paused) {
      if (!destroyed) game?.setPaused(paused);
    },
    setSound(on) {
      if (!destroyed) game?.setSound(on);
    },
  };
}
