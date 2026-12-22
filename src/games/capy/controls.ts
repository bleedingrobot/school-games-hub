/**
 * Keys, mouse and touch for a fight. Keys: WASD or the arrows, Space (or J) to whack, Shift (or K) to roll; the left mouse button
 * whacks and the right one rolls. Touch: a stick wherever the left thumb lands, and the two buttons CapyMatch draws.
 */
export interface Controls {
  read(): { x: number; y: number; hold: boolean };
  /** Whacks and rolls pressed since last asked. */
  presses(): { whack: boolean; roll: boolean };
  press(what: 'whack' | 'roll', down: boolean): void;
  /** Where the thumb's stick is on the screen, or null. */
  stick(): { x: number; y: number; dx: number; dy: number } | null;
  /** Let go of everything (a question is open). */
  drop(): void;
  close(): void;
}

const DIRS: Record<string, [number, number]> = {
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
};
const WHACK = ['Space', 'KeyJ', 'Enter'];
const ROLL = ['ShiftLeft', 'ShiftRight', 'KeyK'];
const FAR = 46;

export function createControls(el: HTMLElement, o: { open: () => boolean; onStick: (s: ReturnType<Controls['stick']>) => void; onTouch: () => void }): Controls {
  const keys = new Set<string>();
  let whack = false;
  let roll = false;
  let held = false;
  let thumb: { id: number; x: number; y: number; dx: number; dy: number } | null = null;
  const stop = new AbortController();
  const on = <K extends keyof WindowEventMap>(name: K, fn: (e: WindowEventMap[K]) => void) => window.addEventListener(name, fn, { signal: stop.signal });

  const drop = () => {
    keys.clear();
    whack = roll = held = false;
    thumb = null;
    o.onStick(null);
  };
  on('keydown', (e) => {
    if (!o.open() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!(e.code in DIRS) && !WHACK.includes(e.code) && !ROLL.includes(e.code)) return;
    // A button on the screen keeps its own Space and Enter.
    if ((e.code === 'Space' || e.code === 'Enter') && (e.target as HTMLElement | null)?.closest?.('button, a, input')) return;
    e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (WHACK.includes(e.code)) whack = true;
    if (ROLL.includes(e.code)) roll = true;
  });
  on('keyup', (e) => keys.delete(e.code));
  on('blur', drop);
  const down = (e: PointerEvent) => {
    if (!o.open()) return;
    if (e.pointerType === 'mouse') {
      if (e.button === 2) roll = true;
      else if (e.button === 0) whack = held = true;
      return;
    }
    o.onTouch();
    if (thumb) return;
    e.preventDefault();
    thumb = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    o.onStick(thumb);
  };
  el.addEventListener('pointerdown', down, { signal: stop.signal });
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
    if (e.pointerType === 'mouse') held = false;
    if (thumb && e.pointerId === thumb.id) {
      thumb = null;
      o.onStick(null);
    }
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
      x = Math.sign(x);
      y = Math.sign(y);
      if (x && y) {
        x *= Math.SQRT1_2;
        y *= Math.SQRT1_2;
      }
      if (thumb && Math.hypot(thumb.dx, thumb.dy) > 0.2) {
        x = thumb.dx;
        y = thumb.dy;
      }
      return { x, y, hold: held || WHACK.some((c) => keys.has(c)) };
    },
    presses() {
      const p = { whack, roll };
      whack = roll = false;
      return p;
    },
    press(what, isDown) {
      if (what === 'roll') roll ||= isDown;
      else {
        whack ||= isDown;
        held = isDown;
      }
    },
    stick: () => thumb,
    drop,
    close: () => stop.abort(),
  };
}
