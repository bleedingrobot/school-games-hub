/**
 * Keys and touch. Keys: the arrows or A and D to walk, Space, W or up to jump, S, down or Shift held to grip the ground. Touch: the
 * buttons TiedMatch draws; a thumb slides from one arrow to the other without lifting.
 */
import { KEY } from '../../../shared/tied/types';

export interface Controls {
  /** The buttons held, as the rules count them. */
  read(): number;
  /** A button on the screen. A quick tap still counts for a step or two. */
  press(bit: number, down: boolean): void;
  /** Lets go of everything (a question is open). */
  drop(): void;
  close(): void;
}

const KEYS: Record<string, number> = {
  ArrowLeft: KEY.left, KeyA: KEY.left, ArrowRight: KEY.right, KeyD: KEY.right, Space: KEY.jump, ArrowUp: KEY.jump, KeyW: KEY.jump,
  ArrowDown: KEY.brace, KeyS: KEY.brace, ShiftLeft: KEY.brace, ShiftRight: KEY.brace,
};

export function createControls(o: { open: () => boolean; onTouch: () => void }): Controls {
  const keys = new Set<string>();
  let held = 0;
  /** Pressed since last asked, so a tap between two pictures isn't lost. */
  let tapped = 0;
  const stop = new AbortController();
  const on = <K extends keyof WindowEventMap>(name: K, fn: (e: WindowEventMap[K]) => void) => window.addEventListener(name, fn, { signal: stop.signal });
  const drop = () => {
    keys.clear();
    held = tapped = 0;
  };
  on('keydown', (e) => {
    const bit = KEYS[e.code];
    if (!bit || !o.open() || e.metaKey || e.ctrlKey || e.altKey) return;
    // A button on the screen that was just clicked must not take the jump key.
    const at = document.activeElement;
    if (at instanceof HTMLElement && at.closest('button, a')) at.blur();
    e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    tapped |= bit;
  });
  on('keyup', (e) => keys.delete(e.code));
  on('blur', drop);
  on('pointerdown', (e) => e.pointerType !== 'mouse' && o.onTouch());
  return {
    read() {
      let bits = held | tapped;
      for (const code of keys) bits |= KEYS[code];
      tapped = 0;
      // Both ways at once is neither.
      if ((bits & 3) === 3) bits &= ~3;
      return bits;
    },
    press(bit, down) {
      if (down) {
        held |= bit;
        tapped |= bit;
      } else held &= ~bit;
    },
    drop,
    close: () => stop.abort(),
  };
}
