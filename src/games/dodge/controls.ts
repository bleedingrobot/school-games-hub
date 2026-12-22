/** Keys, mouse and touch for a match: a stick to run, where to aim, and the two moves, Throw and Catch. */
export interface Stick { x: number; y: number; dx: number; dy: number }
export interface Controls {
  /** Which way to run on the screen, length 0 to 1. */
  run(): { x: number; y: number };
  /** The mouse on the canvas, or null with keys and touch (then a throw picks its own target). */
  mouse(): { x: number; y: number } | null;
  /** Lets go of everything (a question has opened). */
  drop(): void;
  close(): void;
}

const KEYS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };

export function createControls(canvas: HTMLCanvasElement, on: {
  /** False while a card or question is showing. */
  open(): boolean;
  /** `at`: a spot on the canvas to throw at, or null to pick a target. */
  toss(at: { x: number; y: number } | null): void;
  grab(): void;
  stick(s: Stick | null): void;
  touch(): void;
}): Controls {
  const held = new Set<string>();
  let mouse: { x: number; y: number } | null = null;
  let thumb: (Stick & { id: number }) | null = null;
  const spot = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const down = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !on.open()) return;
    // A button in focus keeps its own Space and Enter.
    const button = e.target instanceof HTMLElement && e.target.closest('button, a, input');
    if (KEYS[e.code]) {
      held.add(e.code);
      mouse = null;
    } else if (e.code === 'Space' && !button) {
      if (!e.repeat) on.toss(mouse);
    } else if ((e.key === 'Shift' || e.code === 'KeyC') && !e.repeat) on.grab();
    else return;
    e.preventDefault();
  };
  const up = (e: KeyboardEvent) => held.delete(e.code);
  const press = (e: PointerEvent) => {
    if (!on.open()) return;
    e.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur?.();
    const at = spot(e);
    if (e.pointerType === 'mouse') {
      mouse = at;
      if (e.button === 2) on.grab();
      else on.toss(at);
      return;
    }
    on.touch();
    if (!thumb && at.x < canvas.clientWidth * 0.5) {
      thumb = { id: e.pointerId, ...at, dx: 0, dy: 0 };
      canvas.setPointerCapture?.(e.pointerId);
      on.stick(thumb);
    } else on.toss(at);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') {
      mouse = spot(e);
      return;
    }
    if (thumb?.id !== e.pointerId) return;
    const at = spot(e);
    const x = (at.x - thumb.x) / 46;
    const y = (at.y - thumb.y) / 46;
    const far = Math.max(1, Math.hypot(x, y));
    thumb.dx = x / far;
    thumb.dy = y / far;
    on.stick(thumb);
  };
  const lift = (e: PointerEvent) => {
    if (thumb?.id !== e.pointerId) return;
    thumb = null;
    on.stick(null);
  };
  const drop = () => {
    held.clear();
    thumb = null;
    on.stick(null);
  };
  const menu = (e: Event) => e.preventDefault();
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', drop);
  canvas.addEventListener('pointerdown', press);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('contextmenu', menu);
  return {
    run() {
      if (thumb) return Math.hypot(thumb.dx, thumb.dy) < 0.18 ? { x: 0, y: 0 } : { x: thumb.dx, y: thumb.dy };
      let x = 0;
      let y = 0;
      for (const k of held) {
        x += KEYS[k][0];
        y += KEYS[k][1];
      }
      x = Math.sign(x);
      y = Math.sign(y);
      const d = Math.hypot(x, y) || 1;
      return { x: x / d, y: y / d };
    },
    mouse: () => mouse,
    drop,
    close() {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', drop);
      canvas.removeEventListener('pointerdown', press);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', lift);
      canvas.removeEventListener('pointercancel', lift);
      canvas.removeEventListener('contextmenu', menu);
    },
  };
}
