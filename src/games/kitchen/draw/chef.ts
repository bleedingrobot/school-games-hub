/** The two chefs, Salty (a salt shaker) and Pepper (a pepper shaker), and their hats. Drawn about 1 across and 1.35 tall, feet at (0, 0). */
import { blob, box, drawFood, shape, stroke, type Ctx } from './food';

export const CHEFS = [
  { name: 'Salty', body: '#f4f9ff', shade: '#bcd9f5', band: '#3a86d8', lid: '#9fb4cf', limb: '#2f6fb8' },
  { name: 'Pepper', body: '#e4513f', shade: '#b23526', band: '#ffd24a', lid: '#4a3a42', limb: '#7d2318' },
] as const;

const HATS: ((c: Ctx) => void)[] = [
  () => undefined,
  (c) => { shape(c, [[-0.17, 0], [0, -0.42], [0.17, 0]], '#8a5fd6'); for (const [x, y] of [[-0.05, -0.08], [0.05, -0.2], [0, -0.3]]) blob(c, x, y, 0.03, 0.03, '#ffe27a', 0, null); blob(c, 0, -0.43, 0.06, 0.06, '#ff7ab0'); },
  (c) => { for (const [x, y] of [[-0.15, -0.24], [0.15, -0.24], [0, -0.32]]) blob(c, x, y, 0.15, 0.14, '#ffffff'); box(c, 0, -0.1, 0.38, 0.22, 0.04, '#ffffff'); },
  (c) => { shape(c, [[-0.24, -0.02], [-0.24, -0.34, 0, -0.34], [0.24, -0.34, 0.24, -0.02]], '#2f9d8f'); box(c, 0, -0.02, 0.54, 0.11, 0.05, '#f4f9ff'); blob(c, 0, -0.35, 0.08, 0.08, '#f4f9ff'); },
  (c) => { blob(c, 0, 0, 0.42, 0.1, '#f2cf7c'); shape(c, [[-0.22, -0.02], [-0.2, -0.28, 0, -0.28], [0.2, -0.28, 0.22, -0.02]], '#f7dc97'); box(c, 0, -0.05, 0.44, 0.07, 0.02, '#e8502c', null); },
  (c) => { c.translate(0, -0.2); c.scale(0.62, 0.62); drawFood(c, 'pi'); },
  (c) => { box(c, 0, -0.07, 0.5, 0.18, 0.08, '#fffdf6'); box(c, 0, -0.18, 0.54, 0.12, 0.06, '#ff9d7a'); box(c, 0, -0.12, 0.1, 0.24, 0.02, '#1f4a38'); },
  (c) => { shape(c, [[-0.2, -0.12], [-0.14, 0.02], [0.14, 0.02], [0.2, -0.12]], '#5ab0d8'); shape(c, [[-0.26, -0.12], [-0.24, -0.32, 0, -0.38], [0.24, -0.32, 0.26, -0.12]], '#ff9cc2'); blob(c, 0, -0.38, 0.06, 0.06, '#e8324a'); },
  (c) => { shape(c, [[-0.24, 0.02], [-0.27, -0.26], [-0.12, -0.12], [0, -0.32], [0.12, -0.12], [0.27, -0.26], [0.24, 0.02]], '#ffc933'); for (const x of [-0.13, 0, 0.13]) blob(c, x, -0.05, 0.035, 0.035, '#e8324a', 0, null); },
  (c) => { box(c, 0, -0.08, 0.07, 0.2, 0.03, '#e0a100'); for (const w of [0.16, 0.09, 0.02]) { c.beginPath(); c.ellipse(0, -0.34, w, 0.2, 0, 0, 7); stroke(c, '#ffc933', 0.04); } },
];

export interface ChefLook {
  seat: 0 | 1;
  hat: number;
  /** 0 to 3: up, right, down, left. */
  d: number;
  /** Goes round once every two steps; null standing still. */
  step: number | null;
  hold: boolean;
  busy: boolean;
  t: number;
  happy?: boolean;
}
export function drawChef(c: Ctx, o: ChefLook) {
  const k = CHEFS[o.seat];
  const walk = o.step === null ? 0 : Math.sin(o.step * Math.PI * 2);
  const bob = o.step === null ? Math.sin(o.t * 2.4) * 0.012 : -Math.abs(walk) * 0.05;
  const side = o.d === 1 ? 1 : o.d === 3 ? -1 : 0;
  const limb = (x: number, y: number, x2: number, y2: number, wide = 0.09) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); stroke(c, k.limb, wide); };
  blob(c, 0, 0, 0.36, 0.13, 'rgba(20,20,40,.22)', 0, null);
  for (const s of [-1, 1]) {
    const lift = Math.max(0, walk * s) * 0.09;
    const swing = side * walk * s * 0.1;
    limb(s * 0.13, -0.2, s * 0.13 + swing, -0.05 - lift);
    blob(c, s * 0.13 + swing + side * 0.04, -0.03 - lift, 0.1, 0.055, k.limb);
  }
  c.save();
  c.translate(0, bob - 0.12);
  c.rotate(walk * 0.05);
  const hands = () => {
    const up = o.busy ? Math.sin(o.t * 22) * 0.07 : 0;
    if (o.d === 0) return;
    for (const s of [-1, 1]) {
      if (side && s === -side && !o.hold) continue;
      const hx = o.hold ? s * 0.22 + side * 0.16 : o.busy ? s * 0.16 + side * 0.14 : s * 0.4;
      const hy = o.hold ? -0.3 : o.busy ? -0.26 + up * s : -0.2 + walk * s * 0.08;
      limb(s * 0.29, -0.34, hx, hy, 0.075);
      blob(c, hx, hy, 0.065, 0.065, k.body);
    }
  };
  if (o.d === 0 && (o.hold || o.busy)) for (const s of [-1, 1]) limb(s * 0.29, -0.36, s * 0.3, -0.5, 0.075);
  // The shaker: a round-shouldered body, a band and a lid with holes.
  shape(c, [[-0.3, -0.1], [-0.36, -0.45, -0.25, -0.72], [0.25, -0.72], [0.36, -0.45, 0.3, -0.1], [0, 0.02, -0.3, -0.1]], k.body);
  shape(c, [[0.12, -0.72], [0.25, -0.72], [0.36, -0.45, 0.3, -0.1], [0.22, -0.05, 0.12, -0.03], [0.24, -0.4, 0.12, -0.72]], k.shade, null);
  box(c, 0, -0.15, 0.6, 0.08, 0.03, k.band, null);
  shape(c, [[-0.26, -0.7], [-0.26, -0.98, 0, -1], [0.26, -0.98, 0.26, -0.7]], k.lid);
  if (!o.hat) for (const [x, y] of [[-0.09, -0.88], [0.09, -0.88], [0, -0.94], [0, -0.82]]) blob(c, x + side * 0.03, y, 0.022, 0.018, '#2a2433', 0, null);
  if (o.d !== 0) {
    const fx = side * 0.1;
    const blink = o.t % 3.7 < 0.12;
    for (const s of [-1, 1]) {
      if (blink || o.happy) { c.beginPath(); c.arc(fx + s * 0.1, -0.49, 0.045, Math.PI, 0); stroke(c, '#2a2433', 0.03); }
      else { blob(c, fx + s * 0.1, -0.5, 0.045, 0.06, '#2a2433', 0, null); blob(c, fx + s * 0.1 + 0.015, -0.525, 0.016, 0.018, '#fff', 0, null); }
      blob(c, fx + s * 0.18, -0.4, 0.045, 0.028, 'rgba(255,110,130,.55)', 0, null);
    }
    c.beginPath();
    c.arc(fx, -0.43, 0.06, 0.15 * Math.PI, 0.85 * Math.PI);
    stroke(c, '#2a2433', 0.03);
  }
  c.save();
  c.translate(side * 0.02, -0.95);
  HATS[o.hat]?.(c);
  c.restore();
  hands();
  c.restore();
}
