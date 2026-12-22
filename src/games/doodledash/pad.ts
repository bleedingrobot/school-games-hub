/**
 * The page a pupil draws on: a square canvas that turns fingers, mouse or pen into ink (shared/doodledash/ink.ts), with each
 * page's twist. Everything is drawn in one animation loop, never through React.
 */
import { MAX_POINTS, MAX_STROKES, PAGE, inkText, pointCount, type Point, type Stroke } from '../../../shared/doodledash/ink';
import type { Twist } from '../../../shared/doodledash/config';

/** Vanishing ink: how long a line stays, then how long it takes to go. */
const STAYS = 900;
const GOES = 900;
/** Wobbly Desk: how far (radians) and how fast it rocks. */
const TILT = 0.16;
const ROCK_MS = 2600;
/** The rocking page is a bit smaller, so its corners stay on the desk. */
const ROCK_SIZE = 0.86;

/** Draws ink in a square of `size`, in one colour or several along the line. `alpha` gives each point's strength. */
export function drawInk(g: CanvasRenderingContext2D, strokes: readonly Stroke[], size: number, colours: readonly string[], width: number, alpha?: (stroke: number, point: number) => number) {
  const k = size / PAGE;
  g.lineCap = g.lineJoin = 'round';
  g.lineWidth = width;
  let run = 0;
  strokes.forEach((s, si) => {
    if (s.length === 1) {
      g.globalAlpha = alpha ? alpha(si, 0) : 1;
      g.fillStyle = colours[0];
      g.beginPath();
      g.arc(s[0][0] * k, s[0][1] * k, width / 2, 0, 7);
      g.fill();
      return;
    }
    const mid = (a: Point, b: Point): Point => [((a[0] + b[0]) / 2) * k, ((a[1] + b[1]) / 2) * k];
    if (colours.length === 1 && !alpha) {
      g.globalAlpha = 1;
      g.strokeStyle = colours[0];
      g.beginPath();
      g.moveTo(s[0][0] * k, s[0][1] * k);
      for (let i = 1; i < s.length - 1; i++) g.quadraticCurveTo(s[i][0] * k, s[i][1] * k, ...mid(s[i], s[i + 1]));
      g.lineTo(s[s.length - 1][0] * k, s[s.length - 1][1] * k);
      g.stroke();
      return;
    }
    for (let i = 1; i < s.length; i++) {
      run += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
      g.globalAlpha = alpha ? alpha(si, i) : 1;
      if (g.globalAlpha < 0.02 && alpha) continue;
      g.strokeStyle = colours[Math.floor(run / 36) % colours.length];
      g.beginPath();
      g.moveTo(...(i === 1 ? ([s[0][0] * k, s[0][1] * k] as Point) : mid(s[i - 2], s[i - 1])));
      g.quadraticCurveTo(s[i - 1][0] * k, s[i - 1][1] * k, ...(i === s.length - 1 ? ([s[i][0] * k, s[i][1] * k] as Point) : mid(s[i - 1], s[i])));
      if (i === s.length - 1) g.lineTo(s[i][0] * k, s[i][1] * k);
      g.stroke();
    }
  });
  g.globalAlpha = 1;
}

/** Fits a canvas to its box and gives back its pen and size. */
export function fit(canvas: HTMLCanvasElement): { g: CanvasRenderingContext2D; size: number } | null {
  const box = canvas.clientWidth;
  const g = canvas.getContext('2d');
  if (!box || !g) return null;
  const size = Math.round(box * Math.min(2, window.devicePixelRatio || 1));
  if (canvas.width !== size) canvas.width = canvas.height = size;
  return { g, size };
}

export class Pad {
  strokes: Stroke[] = [];
  /** Goes up with every change to the ink. */
  version = 0;
  twist: Twist = 'plain';
  colours: readonly string[] = ['#1d2a5c'];
  calm = false;
  private born: number[][] = [];
  private pen: number | null = null;
  private open = false;
  private ghost: Stroke[] | null = null;
  private dirty = true;
  private frame = 0;
  private angle = 0;
  private small = false;
  private gone = false;

  constructor(private canvas: HTMLCanvasElement, private onStart: () => void) {
    canvas.addEventListener('pointerdown', this.down);
    canvas.addEventListener('pointermove', this.move);
    canvas.addEventListener('pointerup', this.up);
    canvas.addEventListener('pointercancel', this.up);
    this.frame = requestAnimationFrame(this.loop);
  }

  close() {
    this.gone = true;
    cancelAnimationFrame(this.frame);
  }

  /** Can the pupil draw now? */
  allow(open: boolean) {
    if (!open) this.pen = null;
    this.open = open;
    this.dirty = true;
  }

  get text() {
    return inkText(this.strokes);
  }

  set(strokes: Stroke[]) {
    this.strokes = strokes;
    this.born = strokes.map((s) => s.map(() => performance.now()));
    this.pen = null;
    this.changed();
  }

  undo() {
    if (!this.open || !this.strokes.length) return;
    this.pen = null;
    // One-Line Lane has only one line: take back the last bit of it.
    const last = this.strokes[this.strokes.length - 1];
    if (this.twist === 'line' && last.length > 14) {
      last.splice(-12);
      this.born[this.born.length - 1].splice(-12);
    } else {
      this.strokes.pop();
      this.born.pop();
    }
    this.changed();
  }

  clear() {
    if (this.open && this.strokes.length) this.set([]);
  }

  /** A faint drawing to trace, or null to take it away. */
  peek(ghost: Stroke[] | null) {
    this.ghost = ghost;
    this.dirty = true;
  }

  private changed() {
    this.version++;
    this.dirty = true;
  }

  /** Where on the page the pen is, turned back if the page is tilted, and swapped on Mirror Lake. */
  private at(e: PointerEvent): Point {
    const r = this.canvas.getBoundingClientRect();
    const size = this.canvas.clientWidth;
    let x = e.clientX - (r.left + r.width / 2);
    let y = e.clientY - (r.top + r.height / 2);
    if (this.small) [x, y] = [x / ROCK_SIZE, y / ROCK_SIZE];
    if (this.angle) [x, y] = [x * Math.cos(-this.angle) - y * Math.sin(-this.angle), x * Math.sin(-this.angle) + y * Math.cos(-this.angle)];
    if (this.twist === 'mirror') x = -x;
    const on = (v: number) => Math.max(0, Math.min(PAGE - 1, Math.round((v / size + 0.5) * PAGE)));
    return [on(x), on(y)];
  }

  private down = (e: PointerEvent) => {
    if (!this.open || this.pen !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // The pen still works without it.
    }
    const count = pointCount(this.strokes);
    if (count >= MAX_POINTS || this.strokes.length >= MAX_STROKES) return;
    this.pen = e.pointerId;
    if (this.twist === 'line' && this.strokes.length) {
      this.add(this.at(e), true);
    } else {
      this.strokes.push([this.at(e)]);
      this.born.push([performance.now()]);
    }
    this.onStart();
    this.changed();
  };

  private move = (e: PointerEvent) => {
    if (!this.open || e.pointerId !== this.pen) return;
    const all = e.getCoalescedEvents?.() ?? [];
    for (const one of all.length ? all : [e]) this.add(this.at(one));
  };

  private up = (e: PointerEvent) => {
    if (e.pointerId === this.pen) this.pen = null;
  };

  private add(p: Point, any = false) {
    const s = this.strokes[this.strokes.length - 1];
    if (!s) return;
    const last = s[s.length - 1];
    const count = pointCount(this.strokes);
    // Points get further apart as the page fills, so a very long scribble still fits.
    if (count >= MAX_POINTS || (!any && Math.hypot(p[0] - last[0], p[1] - last[1]) < 6 + count / 50)) return;
    s.push(p);
    this.born[this.born.length - 1].push(performance.now());
    this.changed();
  }

  private loop = (now: number) => {
    if (this.gone) return;
    this.frame = requestAnimationFrame(this.loop);
    const small = this.twist === 'rock';
    const angle = small && this.open ? Math.sin((now / ROCK_MS) * Math.PI * 2) * (this.calm ? TILT / 3 : TILT) : 0;
    if (angle !== this.angle || small !== this.small) {
      this.angle = angle;
      this.small = small;
      this.canvas.style.transform = small ? `rotate(${angle}rad) scale(${ROCK_SIZE})` : '';
    }
    const fades = this.twist === 'fade' && this.open;
    const box = this.canvas.clientWidth;
    const wants = Math.round(box * Math.min(2, window.devicePixelRatio || 1));
    if (!this.dirty && !(fades && this.strokes.length) && wants === this.canvas.width) return;
    const it = fit(this.canvas);
    if (!it) return;
    this.dirty = false;
    const { g, size } = it;
    g.clearRect(0, 0, size, size);
    const width = size * 0.017;
    if (this.ghost) {
      g.setLineDash([width * 1.2, width * 1.8]);
      drawInk(g, this.ghost, size, ['#9db4dd'], width * 0.8);
      g.setLineDash([]);
    }
    const clock = performance.now();
    drawInk(g, this.strokes, size, this.colours, width, fades ? (s, i) => Math.max(0, Math.min(1, 1 - (clock - this.born[s][i] - STAYS) / GOES)) : undefined);
  };
}
