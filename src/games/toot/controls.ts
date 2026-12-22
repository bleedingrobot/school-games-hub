/**
 * Keys and touch for a hippo. Keys: the arrows or WASD say which way the raft should go, Space held to toot, Shift or E for a
 * burst. Touch: a stick wherever the thumb lands on the river, and the two buttons TootMatch draws.
 */
export type Stick = { id: number; x: number; y: number; dx: number; dy: number };
export interface Controls {
  /** `go` in radians from the river's way (right is more), or null. `burst` is a new press since last asked. */
  read(): { go: number | null; toot: boolean; burst: boolean };
  press(what: 'toot' | 'burst', down: boolean): void;
  /** Let go of everything (a question is open). */
  drop(): void;
  close(): void;
}

const DIRS: Record<string, [right: number, on: number]> = {
  KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
};
const TOOT = ['Space', 'Enter'];
const BURST = ['KeyE', 'ShiftLeft', 'ShiftRight'];
const FAR = 46;

export function createControls(el: HTMLElement, o: { open: () => boolean; onStick: (s: Stick | null) => void; onTouch: () => void }): Controls {
  const keys = new Set<string>();
  let held = false;
  let burst = false;
  let thumb: Stick | null = null;
  const stop = new AbortController();
  const on = <K extends keyof WindowEventMap>(name: K, fn: (e: WindowEventMap[K]) => void) => window.addEventListener(name, fn, { signal: stop.signal });
  const drop = () => {
    keys.clear();
    held = burst = false;
    if (thumb) o.onStick(null);
    thumb = null;
  };
  on('keydown', (e) => {
    if (!o.open() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!(e.code in DIRS) && !TOOT.includes(e.code) && !BURST.includes(e.code)) return;
    const at = document.activeElement;
    if (at instanceof HTMLElement && at.closest('button, a')) {
      // Someone who tabbed to a button may press it; one that was only clicked must not take the toot key.
      if (TOOT.includes(e.code) && at.matches(':focus-visible')) return;
      at.blur();
    }
    e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (BURST.includes(e.code)) burst = true;
  });
  on('keyup', (e) => void keys.delete(e.code));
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
      let y = 0;
      for (const [code, [dx, dy]] of Object.entries(DIRS)) {
        if (!keys.has(code)) continue;
        x += dx;
        y += dy;
      }
      if (thumb && Math.hypot(thumb.dx, thumb.dy) > 0.3) {
        x = thumb.dx;
        y = -thumb.dy;
      }
      const read = { go: x || y ? Math.atan2(x, y) : null, toot: held || TOOT.some((c) => keys.has(c)), burst };
      burst = false;
      return read;
    },
    press(what, down) {
      if (what === 'toot') held = down;
      else if (down) burst = true;
    },
    drop,
    close: () => stop.abort(),
  };
}
