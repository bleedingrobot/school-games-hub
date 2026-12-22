/**
 * Keys and touch for a robot. Keys: WASD or the arrows, Space to jump, E or Shift (or K) held for the magnet. Touch: a stick
 * wherever the left thumb lands, and the two buttons MatesMatch draws.
 */
export type Stick = { id: number; x: number; y: number; dx: number; dy: number };
export interface Controls {
  /** Forward is +z. `jump` is a new press since last asked. */
  read(): { x: number; z: number; jump: boolean; hold: boolean; magnet: boolean };
  press(what: 'jump' | 'magnet', down: boolean): void;
  /** Let go of everything (a question is open). */
  drop(): void;
  close(): void;
}

const DIRS: Record<string, [number, number]> = {
  KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
};
const JUMP = ['Space'];
const MAGNET = ['KeyE', 'ShiftLeft', 'ShiftRight', 'KeyK'];
const FAR = 46;

export function createControls(el: HTMLElement, o: { open: () => boolean; onStick: (s: Stick | null) => void; onTouch: () => void }): Controls {
  const keys = new Set<string>();
  const held = { jump: false, magnet: false };
  let jump = false;
  let thumb: Stick | null = null;
  const stop = new AbortController();
  const on = <K extends keyof WindowEventMap>(name: K, fn: (e: WindowEventMap[K]) => void) => window.addEventListener(name, fn, { signal: stop.signal });
  const drop = () => {
    keys.clear();
    held.jump = held.magnet = jump = false;
    thumb = null;
    o.onStick(null);
  };
  on('keydown', (e) => {
    if (!o.open() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!(e.code in DIRS) && !JUMP.includes(e.code) && !MAGNET.includes(e.code)) return;
    // A button on the screen that was just clicked must not take the jump key.
    const at = document.activeElement;
    if (at instanceof HTMLElement && at.closest('button, a')) at.blur();
    e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (JUMP.includes(e.code)) jump = true;
  });
  on('keyup', (e) => keys.delete(e.code));
  on('blur', drop);
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !o.open()) return;
    o.onTouch();
    if (thumb) return;
    e.preventDefault();
    thumb = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    o.onStick(thumb);
  }, { signal: stop.signal });
  el.addEventListener('contextmenu', (e) => e.preventDefault(), { signal: stop.signal });
  on('pointermove', (e) => {
    if (!thumb || e.pointerId !== thumb.id) return;
    const dx = e.clientX - thumb.x;
    const dy = e.clientY - thumb.y;
    const d = Math.max(1, Math.hypot(dx, dy) / FAR);
    thumb.dx = dx / FAR / d;
    thumb.dy = dy / FAR / d;
    o.onStick(thumb);
  });
  const up = (e: PointerEvent) => {
    if (!thumb || e.pointerId !== thumb.id) return;
    thumb = null;
    o.onStick(null);
  };
  on('pointerup', up);
  on('pointercancel', up);
  return {
    read() {
      let x = 0;
      let z = 0;
      for (const [code, [dx, dz]] of Object.entries(DIRS)) {
        if (!keys.has(code)) continue;
        x += dx;
        z += dz;
      }
      x = Math.sign(x);
      z = Math.sign(z);
      if (x && z) {
        x *= Math.SQRT1_2;
        z *= Math.SQRT1_2;
      }
      if (thumb && Math.hypot(thumb.dx, thumb.dy) > 0.18) {
        x = thumb.dx;
        z = -thumb.dy;
      }
      const m = { x, z, jump, hold: held.jump || JUMP.some((c) => keys.has(c)), magnet: held.magnet || MAGNET.some((c) => keys.has(c)) };
      jump = false;
      return m;
    },
    press(what, down) {
      held[what] = down;
      if (what === 'jump' && down) jump = true;
    },
    drop,
    close: () => stop.abort(),
  };
}
