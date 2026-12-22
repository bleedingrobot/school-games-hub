/**
 * Keys and touch for the car. Keys: WASD or the arrows, Space drifts, Shift is turbo, E hops (and flips in the air), R puts the car
 * back on the road. Touch: the car keeps going by itself, a thumb anywhere on the left steers, and DashMatch draws the buttons.
 */
import type { OwnCarHandle } from './city3d/own-car';
import { race } from './city3d/race-state';

const KEYS: Record<string, string> = {
  KeyW: 'w', ArrowUp: 'w', KeyS: 's', ArrowDown: 's', KeyA: 'a', ArrowLeft: 'a', KeyD: 'd', ArrowRight: 'd',
  Space: ' ', ShiftLeft: 'shift', ShiftRight: 'shift', KeyE: 'e', KeyR: 'r',
};
/** How far a thumb slides for full lock. */
const FAR = 64;

export interface Thumb { x: number; y: number; dx: number }
export interface Controls {
  press(key: 'drift' | 'hop' | 'turbo', down: boolean): void;
  drop(): void;
  close(): void;
}

export function createControls(el: HTMLElement, o: { car: () => OwnCarHandle | null; on: () => boolean; onThumb: (t: Thumb | null) => void; onTouch: () => void }): Controls {
  const stop = new AbortController();
  const { signal } = stop;
  let thumb: (Thumb & { id: number }) | null = null;
  const steer = (dx: number) => {
    const car = o.car();
    // A little slack in the middle, and gentler near it, so a thumb can drive straight.
    if (car) car.steering.current = Math.abs(dx) < 0.08 ? 0 : -Math.sign(dx) * Math.abs(dx) ** 1.25;
  };
  const lift = () => {
    thumb = null;
    o.onThumb(null);
    steer(0);
  };
  const drop = () => {
    o.car()?.drop();
    lift();
  };
  window.addEventListener('keydown', (e) => {
    const key = KEYS[e.code];
    if (!key || !o.on() || e.metaKey || e.ctrlKey || e.altKey) return;
    // A button on the screen keeps its own Space.
    if (key === ' ' && (e.target as HTMLElement | null)?.closest?.('button, a, input')) return;
    e.preventDefault();
    race.auto = false;
    o.car()?.press(key, true, e.repeat);
  }, { signal });
  window.addEventListener('keyup', (e) => KEYS[e.code] && o.car()?.press(KEYS[e.code], false), { signal });
  window.addEventListener('blur', drop, { signal });
  el.addEventListener('contextmenu', (e) => e.preventDefault(), { signal });
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !o.on()) return;
    race.auto = true;
    o.onTouch();
    if (thumb) return;
    e.preventDefault();
    thumb = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0 };
    o.onThumb({ ...thumb });
  }, { signal });
  window.addEventListener('pointermove', (e) => {
    if (!thumb || e.pointerId !== thumb.id) return;
    let dx = (e.clientX - thumb.x) / FAR;
    // The middle follows a thumb that slides right past the edge, so turning back answers at once.
    if (Math.abs(dx) > 1) {
      thumb.x = e.clientX - Math.sign(dx) * FAR;
      dx = Math.sign(dx);
    }
    thumb.dx = dx;
    steer(dx);
    o.onThumb({ ...thumb });
  }, { signal });
  const up = (e: PointerEvent) => thumb?.id === e.pointerId && lift();
  window.addEventListener('pointerup', up, { signal });
  window.addEventListener('pointercancel', up, { signal });

  return {
    press(key, down) {
      o.car()?.press(key === 'drift' ? ' ' : key === 'hop' ? 'e' : 'shift', down);
    },
    drop,
    close() {
      drop();
      race.auto = false;
      stop.abort();
    },
  };
}

/** For a tall card's last button: takes the keyboard as autoFocus does, but leaves the card at its top. */
export const focusAtTop = (el: HTMLElement | null) => el?.focus({ preventScroll: true });
