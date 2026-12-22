/**
 * Keys, mouse and touch for a garden hero. Keys: WASD or the arrows, Space held to swat, E (or K) for a Berry Burst, 1 to 5 for
 * the cards. Touch: a stick wherever the left thumb lands, and the two buttons MalinaMatch draws. A tap or click walks there.
 */
export type Stick = { id: number; x: number; y: number; dx: number; dy: number };
export interface Controls {
  /** Down the screen is +z. */
  read(): { x: number; z: number; swat: boolean };
  /** The Swat button, held or let go. */
  press(down: boolean): void;
  /** Let go of everything (a question is open). */
  drop(): void;
  close(): void;
}

const DIRS: Record<string, [number, number]> = {
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
};
const SWAT = 'Space';
const BURST = ['KeyE', 'KeyK'];
const CARD = /^(?:Digit|Numpad)([1-5])$/;
const FAR = 46;
const TAP_MS = 260;

export function createControls(el: HTMLElement, o: {
  open: () => boolean; onStick: (s: Stick | null) => void; onTouch: () => void; onTap: (x: number, y: number) => void; onBurst: () => void; onCard: (n: number) => void;
}): Controls {
  const keys = new Set<string>();
  let held = false;
  /** Pressed since last asked, so a tap quicker than one picture still counts. */
  let tapped = false;
  let thumb: Stick | null = null;
  let since = 0;
  const stop = new AbortController();
  const on = <K extends keyof WindowEventMap>(name: K, fn: (e: WindowEventMap[K]) => void) => window.addEventListener(name, fn, { signal: stop.signal });
  const drop = () => {
    keys.clear();
    held = tapped = false;
    thumb = null;
    o.onStick(null);
  };
  on('keydown', (e) => {
    if (!o.open() || e.metaKey || e.ctrlKey || e.altKey) return;
    const card = CARD.exec(e.code);
    if (!(e.code in DIRS) && e.code !== SWAT && !BURST.includes(e.code) && !card) return;
    // A button on the screen that was just clicked must not take the space bar.
    const at = document.activeElement;
    if (at instanceof HTMLElement && at.closest('button, a')) at.blur();
    e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === SWAT) tapped = true;
    if (BURST.includes(e.code)) o.onBurst();
    if (card) o.onCard(Number(card[1]) - 1);
  });
  on('keyup', (e) => keys.delete(e.code));
  on('blur', drop);
  el.addEventListener('pointerdown', (e) => {
    if (!o.open()) return;
    if (e.pointerType === 'mouse') {
      if (e.button === 0) o.onTap(e.clientX, e.clientY);
      return;
    }
    o.onTouch();
    if (thumb) return;
    e.preventDefault();
    since = performance.now();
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
    if (e.type === 'pointerup' && performance.now() - since < TAP_MS && Math.hypot(thumb.dx, thumb.dy) < 0.18) o.onTap(e.clientX, e.clientY);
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
        z = thumb.dy;
      }
      const swat = held || tapped || keys.has(SWAT);
      tapped = false;
      return { x, z, swat };
    },
    press(down) {
      held = down;
      if (down) tapped = true;
    },
    drop,
    close: () => stop.abort(),
  };
}
