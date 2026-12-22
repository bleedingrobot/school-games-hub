/**
 * Keys and touch for half a car. Both jobs' keys always work, and the room takes the ones for the job this pupil has.
 * Keys: left and right (or A and D) steer; up or W is gas, down or S brake, Space drift. The buttons are drawn by TandemMatch.
 */
import type { Controls as Held } from '../../../shared/tandem/car';

export type Press = 'left' | 'right' | 'gas' | 'brake' | 'drift';
export type Tap = 'turbo' | 'horn' | 'swap' | 'back';
export interface Controls {
  read(): Held;
  press(what: Press, down: boolean): void;
  /** Let go of everything (a question is open). */
  drop(): void;
  close(): void;
}

const KEYS: Record<string, Press> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake', Space: 'drift',
};
const TAPS: Record<string, Tap> = { KeyE: 'turbo', ShiftLeft: 'turbo', ShiftRight: 'turbo', KeyH: 'horn', Space: 'horn', KeyQ: 'swap', KeyR: 'back' };

export function createControls(o: { open: () => boolean; tap: (what: Tap) => void }): Controls {
  const keys = new Set<string>();
  const fingers = new Set<Press>();
  const stop = new AbortController();
  const on = <K extends keyof WindowEventMap>(name: K, fn: (e: WindowEventMap[K]) => void) => window.addEventListener(name, fn, { signal: stop.signal });
  const drop = () => {
    keys.clear();
    fingers.clear();
  };
  on('keydown', (e) => {
    if (!o.open() || e.metaKey || e.ctrlKey || e.altKey || (!(e.code in KEYS) && !(e.code in TAPS))) return;
    // A button on the screen that was just clicked must not take the Space key.
    const at = document.activeElement;
    if (at instanceof HTMLElement && at.closest('button, a')) at.blur();
    e.preventDefault();
    if (e.repeat) return;
    if (e.code in KEYS) keys.add(e.code);
    if (e.code in TAPS) o.tap(TAPS[e.code]);
  });
  on('keyup', (e) => keys.delete(e.code));
  on('blur', drop);
  const down = (what: Press) => fingers.has(what) || [...keys].some((k) => KEYS[k] === what);
  return {
    read: () => ({ steer: Number(down('right')) - Number(down('left')), gas: Number(down('gas')), brake: Number(down('brake')), drift: Number(down('drift')) }),
    press: (what, d) => void (d ? fingers.add(what) : fingers.delete(what)),
    drop,
    close: () => stop.abort(),
  };
}
