/**
 * The small engine under the flying scenes: canvas sizing, a requestAnimationFrame loop with a capped step, lane
 * geometry, steering input (tap a half, swipe, arrow keys, A/D), the lane-sliding ship, screen shake with a hit pause,
 * big floating words and a sound helper. The scenes (JunkRun, Dogfight) keep their own rules; none of this knows them.
 */
import { playSound, type GameSound } from '../../sounds';
import { TAU, clamp, ease } from '../art/util';

export const LANES = 3;
/** How long (ms of run time) a thing takes to scroll from the top of the screen to the ship's row. */
export const LOOK_MS = 2400;
/** Reduced motion scrolls at this share of the speed. */
export const REDUCED_SCROLL = 0.75;
/** Reduced motion draws hazards this much bigger. */
export const REDUCED_SIZE = 1.25;

/** Where the three lanes and the ship's row are on a canvas `w` by `h` (CSS pixels). */
export interface Geo {
  w: number;
  h: number;
  laneW: number;
  x0: number;
  shipY: number;
  /** Pixels per ms of run time that a thing scrolls (for the normal look-ahead). */
  px: number;
}

/** `bottom` is the room kept under the ship's row (for a button bar). */
export function makeGeo(w: number, h: number, bottom: number, look = LOOK_MS): Geo {
  const laneW = Math.min(w / 3, h * 0.42, 230);
  const shipY = h - bottom - laneW * 0.45;
  return { w, h, laneW, x0: (w - laneW * LANES) / 2, shipY, px: (shipY + 90) / look };
}

/** The x of lane `i` (it can be fractional: a ship sliding between lanes). */
export const laneX = (geo: Geo, i: number): number => geo.x0 + (i + 0.5) * geo.laneW;
/** The lane a position is nearest. */
export const nearLane = (pos: number): number => clamp(Math.round(pos), 0, LANES - 1);

/** A sound that does nothing when the sound is off, and never throws. */
export const sayer =
  (on: boolean) =>
  (name: GameSound): void => {
    if (!on) return;
    try {
      playSound(name);
    } catch {
      /* no audio here */
    }
  };

/** Shake and the short freeze on a hit. Both stay off in reduced motion. */
export class Juice {
  private shakeLeft = 0;
  private mag = 0;
  private pauseLeft = 0;
  constructor(private readonly reduced: boolean) {}

  hit(mag = 9): void {
    if (this.reduced) return;
    this.shakeLeft = 0.28;
    this.mag = mag;
    this.pauseLeft = 0.06;
  }

  /** Steps the timers; true while the picture should hold still (the 60 ms hit pause). */
  tick(dt: number): boolean {
    this.shakeLeft = Math.max(0, this.shakeLeft - dt);
    if (this.pauseLeft > 0) {
      this.pauseLeft = Math.max(0, this.pauseLeft - dt);
      return true;
    }
    return false;
  }

  /** Apply before drawing the world (not the text). */
  offset(extra = 0): [number, number] {
    if (this.reduced) return [0, 0];
    const k = Math.max(this.shakeLeft / 0.28 * this.mag, extra * 14);
    return k > 0 ? [(Math.random() - 0.5) * k, (Math.random() - 0.5) * k] : [0, 0];
  }
}

interface Floater {
  text: string;
  x: number;
  y: number;
  t: number;
  dur: number;
  size: number;
  colour: string;
}

/** Big readable words that float up and fade ("+1 Ore", "RIGHT GATE!", "FULL POWER"). */
export class Floaters {
  private list: Floater[] = [];
  add(text: string, x: number, y: number, colour = '#fde047', size = 34, dur = 1.3): void {
    this.list.push({ text, x, y, t: 0, dur, size, colour });
    if (this.list.length > 8) this.list.shift();
  }
  update(dt: number): void {
    for (const f of this.list) {
      f.t += dt;
      f.y -= 26 * dt;
    }
    this.list = this.list.filter((f) => f.t < f.dur);
  }
  draw(g: CanvasRenderingContext2D, w: number): void {
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    for (const f of this.list) {
      const p = f.t / f.dur;
      const pop = 1 + Math.max(0, 0.25 - p) * 2.4;
      const size = Math.min(f.size, w / Math.max(6, f.text.length * 0.62)) * pop;
      g.globalAlpha = clamp((1 - p) * 2.2, 0, 1);
      g.font = `900 ${size}px system-ui, sans-serif`;
      g.lineWidth = Math.max(4, size / 7);
      g.strokeStyle = 'rgba(2,6,23,0.9)';
      const x = clamp(f.x, size * 2, w - size * 2);
      g.strokeText(f.text, x, f.y);
      g.fillStyle = f.colour;
      g.fillText(f.text, x, f.y);
    }
    g.restore();
  }
}

/** A ship that slides between lanes: eased, tilting, over `slideMs` a lane (longer while `slow` is above 1). */
export class LaneShip {
  pos = 1;
  target = 1;
  private from = 1;
  private p = 1;
  /** Multiplies the slide time (an ice comet makes it 3). */
  slow = 1;
  constructor(private readonly slideMs: number) {}

  /** Move `d` lanes from where the ship is heading. True if it moved. */
  move(d: number): boolean {
    return this.goTo(this.target + d);
  }
  goTo(lane: number): boolean {
    const to = clamp(Math.round(lane), 0, LANES - 1);
    if (to === this.target) return false;
    this.from = this.pos;
    this.target = to;
    this.p = 0;
    return true;
  }
  /** `ms` is real time: the ship answers the pupil at full speed even when the world is in slow motion. */
  update(ms: number): void {
    if (this.p < 1) {
      this.p = Math.min(1, this.p + ms / (this.slideMs * this.slow * Math.max(0.6, Math.abs(this.target - this.from))));
      this.pos = this.from + (this.target - this.from) * ease(this.p);
    } else this.pos = this.target;
  }
  get tilt(): number {
    return clamp((this.target - this.pos) * 0.45, -0.4, 0.4);
  }
  get sliding(): boolean {
    return this.p < 1;
  }
}

/** Tap the left or right half, swipe, or press ArrowLeft/ArrowRight (A/D). Returns the way to stop listening. */
export function attachSteering(el: HTMLElement, move: (d: -1 | 1) => void): () => void {
  let startX = 0;
  let startY = 0;
  let id = -1;
  let swiped = false;
  const down = (e: PointerEvent): void => {
    id = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    swiped = false;
  };
  const moveEv = (e: PointerEvent): void => {
    if (e.pointerId !== id || swiped) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(e.clientY - startY)) {
      swiped = true;
      move(dx < 0 ? -1 : 1);
    }
  };
  const up = (e: PointerEvent): void => {
    if (e.pointerId !== id) return;
    id = -1;
    if (swiped || Math.hypot(e.clientX - startX, e.clientY - startY) > 24) return;
    const r = el.getBoundingClientRect();
    move(e.clientX < r.left + r.width / 2 ? -1 : 1);
  };
  const key = (e: KeyboardEvent): void => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (e.repeat || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') {
      e.preventDefault();
      move(-1);
    } else if (k === 'arrowright' || k === 'd') {
      e.preventDefault();
      move(1);
    }
  };
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointermove', moveEv);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  window.addEventListener('keydown', key);
  return () => {
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointermove', moveEv);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
    window.removeEventListener('keydown', key);
  };
}

/** What a scene gives the loop. `update` gets real seconds (already capped); size changes call `resize`. */
export interface Scene {
  update(dt: number): void;
  draw(g: CanvasRenderingContext2D, w: number, h: number): void;
  resize?(w: number, h: number): void;
}

/** Sizes the canvas to its parent (with devicePixelRatio), runs the loop and redraws on resize. Returns the stop function. */
export function runScene(canvas: HTMLCanvasElement, scene: Scene): () => void {
  const g = canvas.getContext('2d');
  if (!g) return () => undefined;
  let w = 0;
  let h = 0;
  const size = (): void => {
    const box = canvas.parentElement?.getBoundingClientRect();
    const nw = Math.max(1, Math.round(box?.width ?? 300));
    const nh = Math.max(1, Math.round(box?.height ?? 300));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (nw === w && nh === h && canvas.width === Math.round(nw * dpr)) return;
    w = nw;
    h = nh;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    scene.resize?.(w, h);
  };
  size();
  const ro = typeof ResizeObserver === 'function' && canvas.parentElement ? new ResizeObserver(size) : null;
  if (ro && canvas.parentElement) ro.observe(canvas.parentElement);
  window.addEventListener('resize', size);
  let raf = 0;
  let last = performance.now();
  let alive = true;
  const frame = (now: number): void => {
    if (!alive) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    scene.update(dt);
    g.save();
    scene.draw(g, w, h);
    g.restore();
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    ro?.disconnect();
    window.removeEventListener('resize', size);
  };
}

/** A starfield for the scrolling sky: positions in 0..1, drawn by `drawStars`. */
export interface Star {
  x: number;
  y: number;
  z: number;
}
export function makeStars(n: number): Star[] {
  return Array.from({ length: n }, (_, i) => ({ x: (Math.sin(i * 91.7) * 0.5 + 0.5), y: (Math.sin(i * 47.3 + 2) * 0.5 + 0.5), z: 0.3 + ((i * 37) % 10) / 14 }));
}

/** The dark sky with stars drifting down; `scroll` is in pixels of the nearest layer. */
export function drawSky(g: CanvasRenderingContext2D, w: number, h: number, stars: Star[], scroll: number): void {
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#050816');
  bg.addColorStop(1, '#0b1233');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#dbeafe';
  for (const s of stars) {
    const y = (((s.y * h + scroll * s.z) % h) + h) % h;
    g.globalAlpha = 0.35 + s.z * 0.5;
    g.beginPath();
    g.arc(s.x * w, y, 0.6 + s.z * 1.2, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}

/** Faint lane edges that scroll with the run. */
export function drawLanes(g: CanvasRenderingContext2D, geo: Geo, scroll: number): void {
  g.save();
  g.strokeStyle = 'rgba(147,197,253,0.22)';
  g.lineWidth = 2;
  g.setLineDash([18, 22]);
  g.lineDashOffset = -scroll;
  for (let i = 0; i <= LANES; i++) {
    const x = geo.x0 + i * geo.laneW;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, geo.h);
    g.stroke();
  }
  g.restore();
}
