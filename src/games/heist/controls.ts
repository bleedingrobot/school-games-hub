/**
 * Keys and touch for a rabbit. Keys: the arrows or WASD, Space (or up) to jump, down to drop through a ledge, E or F to toss the
 * basket, Shift or Q to Zoom. Touch: a stick wherever the left thumb lands (pull down to drop), and the buttons HeistMatch draws.
 */
import type { Buttons } from './run';

export type Stick = { id: number; x: number; y: number; dx: number; dy: number };
export type Press = 'jump' | 'zoom' | 'toss';
export interface Controls {
  /** What is held, and what was newly pressed since last asked. */
  read(): Buttons;
  press(what: Press, down: boolean): void;
  /** Let go of everything (a question is open). */
  drop(): void;
  close(): void;
}

const LEFT = ['KeyA', 'ArrowLeft'];
const RIGHT = ['KeyD', 'ArrowRight'];
const DOWN = ['KeyS', 'ArrowDown'];
const JUMP = ['Space', 'KeyW', 'ArrowUp'];
const TOSS = ['KeyE', 'KeyF'];
const ZOOM = ['ShiftLeft', 'ShiftRight', 'KeyQ'];
const ALL = [...LEFT, ...RIGHT, ...DOWN, ...JUMP, ...TOSS, ...ZOOM];
const FAR = 46;

export function createControls(el: HTMLElement, o: { open: () => boolean; onStick: (s: Stick | null) => void; onTouch: () => void }): Controls {
  const keys = new Set<string>();
  const now = { jump: false, down: false, zoom: false, toss: false };
  let held = false;
  let thumb: Stick | null = null;
  const stop = new AbortController();
  const on = <K extends keyof WindowEventMap>(name: K, fn: (e: WindowEventMap[K]) => void) => window.addEventListener(name, fn, { signal: stop.signal });
  const any = (codes: string[]) => codes.some((c) => keys.has(c));
  const drop = () => {
    keys.clear();
    now.jump = now.down = now.zoom = now.toss = held = false;
    thumb = null;
    o.onStick(null);
  };
  on('keydown', (e) => {
    if (!o.open() || e.metaKey || e.ctrlKey || e.altKey || !ALL.includes(e.code)) return;
    // A button on the screen that was just clicked must not take the jump key.
    const at = document.activeElement;
    if (at instanceof HTMLElement && at.closest('button, a')) at.blur();
    e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (JUMP.includes(e.code)) now.jump = true;
    if (DOWN.includes(e.code)) now.down = true;
    if (TOSS.includes(e.code)) now.toss = true;
    if (ZOOM.includes(e.code)) now.zoom = true;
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
    const was = thumb.dy;
    thumb.dx = dx / FAR / d;
    thumb.dy = dy / FAR / d;
    if (was <= 0.75 && thumb.dy > 0.75) now.down = true;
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
      let x = (any(RIGHT) ? 1 : 0) - (any(LEFT) ? 1 : 0);
      if (thumb && Math.abs(thumb.dx) > 0.2) x = Math.abs(thumb.dx) > 0.6 ? Math.sign(thumb.dx) : thumb.dx / 0.6;
      const m: Buttons = { x, ...now, hold: held || any(JUMP) };
      now.jump = now.down = now.zoom = now.toss = false;
      return m;
    },
    press(what, down) {
      if (what === 'jump') held = down;
      if (down) now[what] = true;
    },
    drop,
    close: () => stop.abort(),
  };
}
