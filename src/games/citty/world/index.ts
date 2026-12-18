/**
 * The Citty 3D world, ready to mount: `startCitty(container, hud)` builds the canvas and the touch controls inside
 * `container`, starts loading the city, and hands back the game plus a `destroy()` that undoes everything.
 */
import './world.css';
import { CittyGame, type HudCallbacks } from './game';
import { TouchControls } from './touch';

export { CittyGame } from './game';
export type { HudCallbacks, InteractableTarget } from './game';
export { TouchControls } from './touch';
export { MONSTER_SPECS, type MonsterInfo } from './monsterSpecs';
export { SCHOOLS, getMonsterAffinity, type SchoolId, type School, type MonsterAffinity } from './schools';
export { pick, type BiText } from './text';
export type { KittyAppearance } from './kitty';
export type { CodeLockId, ShardId } from './creatures';

export interface CittyHandle {
  game: CittyGame;
  touch: TouchControls;
  /** Re-fits the canvas to the container (also done automatically by a ResizeObserver). */
  resize(): void;
  /** Stops the loop, removes every listener, frees the renderer and removes the DOM that startCitty added. */
  destroy(): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, parent?: HTMLElement): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = className;
  parent?.appendChild(e);
  return e;
}

function touchButton(parent: HTMLElement, cls: string, label: string, aria: string): HTMLButtonElement {
  const b = el('button', `ct-touch-btn ${cls}`, parent);
  b.type = 'button';
  b.textContent = label;
  b.setAttribute('aria-label', aria);
  return b;
}

/**
 * Mounts the world. `game.init()` is started here and not awaited: the handle is usable at once, the city appears when its
 * models have loaded, and `ready` resolves then. `onProgress` reports model loading (loaded, total).
 */
export function startCitty(
  container: HTMLElement,
  hud: HudCallbacks,
  onProgress?: (loaded: number, total: number) => void,
): CittyHandle & { ready: Promise<void> } {
  const root = el('div', 'ct-root', container);
  const canvas = el('canvas', 'ct-canvas', root);

  const game = new CittyGame(canvas, hud);

  // Touch controls: joystick on the left, Pounce / Sprint / Meow on the right.
  const touchRoot = el('div', 'ct-touch-controls', root);
  touchRoot.setAttribute('aria-label', 'Touch controls');
  const joystickZone = el('div', 'ct-joystick-zone', touchRoot);
  joystickZone.setAttribute('aria-label', 'Move joystick');
  const joystickBase = el('div', 'ct-joystick-base', joystickZone);
  const joystickKnob = el('div', 'ct-joystick-knob', joystickBase);
  const actions = el('div', 'ct-touch-actions', touchRoot);
  const secondary = el('div', 'ct-touch-actions-secondary', actions);
  const btnSprint = touchButton(secondary, 'ct-touch-btn-sprint', 'Sprint', 'Toggle Sprint');
  btnSprint.setAttribute('aria-pressed', 'false');
  const btnMeow = touchButton(secondary, 'ct-touch-btn-meow', 'Meow', 'Meow');
  const btnJump = touchButton(actions, 'ct-touch-btn-jump', 'Pounce', 'Pounce');

  const touch = new TouchControls(
    { appRoot: root, joystickZone, joystickBase, joystickKnob, btnJump, btnSprint, btnMeow },
    {
      onMove: (x, z) => game.setTouchMove(x, z),
      onJump: () => game.triggerJump(),
      onJumpHeldChanged: (held) => game.setTouchJumpHeld(held),
      onSprintChanged: (sprinting) => {
        btnSprint.setAttribute('aria-pressed', String(sprinting));
        game.setTouchSprint(sprinting);
      },
      onMeow: () => game.meow(),
    },
  );

  const resize = (): void => game.resize();
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  window.addEventListener('resize', resize);

  let destroyed = false;
  const ready = game.init(onProgress).catch((err: unknown) => {
    if (!destroyed) console.error('Citty failed to load', err);
  });

  return {
    game,
    touch,
    resize,
    ready,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      observer.disconnect();
      window.removeEventListener('resize', resize);
      touch.dispose();
      game.dispose();
      root.remove();
    },
  };
}
