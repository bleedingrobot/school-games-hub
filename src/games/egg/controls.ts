/** Keys and touch for Egg Attack: run left and right, jump, chomp and the Mega Roar. */
export interface Keys { mx: number; jump: boolean }
export interface Controls {
  read(): Keys;
  /** A touch button, or the run pad (-1, 0, 1). */
  pad(way: number): void;
  hold(on: boolean): void;
  /** Lets go of everything (a question has opened). */
  drop(): void;
  close(): void;
}

const RUN: Record<string, number> = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
const JUMP = new Set(['Space', 'ArrowUp', 'KeyW']);
const CHOMP = new Set(['KeyE', 'KeyX', 'KeyJ', 'Enter', 'ArrowDown', 'KeyS']);
const ROAR = new Set(['KeyR', 'KeyQ', 'KeyK']);

export function createControls(canvas: HTMLCanvasElement, on: {
  /** False while a card or question is showing. */
  open(): boolean;
  chomp(): void;
  roar(): void;
  touch(): void;
}): Controls {
  const held = new Set<string>();
  let pad = 0;
  let hold = false;
  const down = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !on.open()) return;
    // A button in focus keeps its own Space and Enter.
    const button = e.target instanceof HTMLElement && e.target.closest('button, a, input');
    if (button && (e.code === 'Space' || e.code === 'Enter')) return;
    if (RUN[e.code] || JUMP.has(e.code)) held.add(e.code);
    else if (CHOMP.has(e.code)) {
      if (!e.repeat) on.chomp();
    } else if (ROAR.has(e.code)) {
      if (!e.repeat) on.roar();
    } else return;
    e.preventDefault();
  };
  const up = (e: KeyboardEvent) => held.delete(e.code);
  const press = (e: PointerEvent) => {
    if (!on.open()) return;
    e.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur?.();
    if (e.pointerType === 'mouse') on.chomp();
    else on.touch();
  };
  const drop = () => {
    held.clear();
    pad = 0;
    hold = false;
  };
  const menu = (e: Event) => e.preventDefault();
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', drop);
  canvas.addEventListener('pointerdown', press);
  canvas.addEventListener('contextmenu', menu);
  return {
    read() {
      let mx = pad;
      let jump = hold;
      for (const k of held) {
        mx += RUN[k] ?? 0;
        jump ||= JUMP.has(k);
      }
      return { mx: Math.sign(mx), jump };
    },
    pad: (way) => void (pad = way),
    hold: (is) => void (hold = is),
    drop,
    close() {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', drop);
      canvas.removeEventListener('pointerdown', press);
      canvas.removeEventListener('contextmenu', menu);
    },
  };
}
