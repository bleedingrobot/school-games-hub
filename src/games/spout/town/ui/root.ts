/**
 * Where this game's screen parts live. `startSpoutTown` sets it once per run: the `.spt-root` element and the `#ui`
 * layer inside it. Toasts, dialogs, the joystick and the fatal screen all go inside it, never on the page body.
 * One game runs at a time (the page takes the old one down before starting another).
 */
let root: HTMLElement | null = null;
let ui: HTMLElement | null = null;
let paused = false;

export function setUiRoots(r: HTMLElement | null, u: HTMLElement | null): void {
  root = r;
  ui = u;
  paused = false;
}

export function rootEl(): HTMLElement {
  if (!root) throw new Error('Spout Town is not running');
  return root;
}

/** The layer that dialogs, toasts and the HUD sit in. */
export function uiLayer(): HTMLElement {
  if (!ui) throw new Error('Spout Town is not running');
  return ui;
}

/** The page's maths pop-up is open: the game ignores keys and taps and its clock stands still. */
export function setKeysPaused(on: boolean): void {
  paused = on;
}

export function isKeysPaused(): boolean {
  return paused;
}

/**
 * True when a key press is not for the game: it is paused, or the focus is in a box or on a button of the
 * page outside the game (a text box, the maths pop-up's buttons).
 */
export function keyIgnored(e: KeyboardEvent): boolean {
  if (paused) return true;
  const t = e.target;
  if (!(t instanceof Element)) return false;
  if (root?.contains(t)) return false;
  return t.closest('input, textarea, select, button, [contenteditable=""], [contenteditable="true"]') !== null;
}
