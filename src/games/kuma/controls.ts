/**
 * Keys and touch for an animal. Keys: the arrows or A and D to walk; Space, up or W to jump; E, Shift, K or down for the special
 * move (Kuma's stomp, Tora's dash). Touch: the walking pad and two buttons KumaMatch draws.
 */
export interface Controls {
  /** `jump` and `power` are new presses since last asked. */
  read(): { x: number; jump: boolean; power: boolean };
  press(what: 'jump' | 'power'): void;
  /** The walking pad: -1 left to 1 right, 0 let go. */
  walk(x: number): void;
  /** Let go of everything (a question is open). */
  drop(): void;
  close(): void;
}

const DIRS: Record<string, number> = { KeyA: -1, ArrowLeft: -1, KeyD: 1, ArrowRight: 1 };
const JUMP = ['Space', 'ArrowUp', 'KeyW'];
const POWER = ['KeyE', 'ShiftLeft', 'ShiftRight', 'KeyK', 'ArrowDown', 'KeyS'];

export function createControls(el: HTMLElement, o: { open: () => boolean; onTouch: () => void }): Controls {
  const keys = new Set<string>();
  let jump = false;
  let power = false;
  let pad = 0;
  const stop = new AbortController();
  const on = <K extends keyof WindowEventMap>(name: K, fn: (e: WindowEventMap[K]) => void) => window.addEventListener(name, fn, { signal: stop.signal });
  const drop = () => {
    keys.clear();
    jump = power = false;
    pad = 0;
  };
  on('keydown', (e) => {
    if (!o.open() || e.metaKey || e.ctrlKey || e.altKey) return;
    const jumps = JUMP.includes(e.code);
    const powers = POWER.includes(e.code);
    if (!(e.code in DIRS) && !jumps && !powers) return;
    // A button on the screen that was just clicked must not take the jump key.
    const at = document.activeElement;
    if (at instanceof HTMLElement && at.closest('button, a')) at.blur();
    e.preventDefault();
    if (e.repeat) return;
    if (jumps) jump = true;
    else if (powers) power = true;
    else keys.add(e.code);
  });
  on('keyup', (e) => keys.delete(e.code));
  on('blur', drop);
  on('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') o.onTouch();
  });
  el.addEventListener('contextmenu', (e) => e.preventDefault(), { signal: stop.signal });
  return {
    read() {
      let x = 0;
      for (const k of keys) x += DIRS[k];
      const m = { x: Math.sign(x) || pad, jump, power };
      jump = power = false;
      return m;
    },
    press(what) {
      if (!o.open()) return;
      if (what === 'jump') jump = true;
      else power = true;
    },
    walk(x) {
      pad = o.open() ? x : 0;
    },
    drop,
    close: () => stop.abort(),
  };
}
