/** Carrot Heist's pictures, all drawn here: rabbits, possums, carrots, ledges and the five places. Sizes are the garden's own (1120 by 520). */
import { GROUND, H, SHED_H, W, type Level } from '../../../shared/heist/levels';
import type { Seat } from '../../../shared/duo/types';

export type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

export function oval(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient, turn = 0) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), turn, 0, TAU);
  c.fill();
}
export function box(c: Ctx, x: number, y: number, w: number, h: number, r: number | number[], fill: string | CanvasGradient) {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function shape(c: Ctx, fill: string | CanvasGradient, points: number[], close = true) {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  if (close) c.closePath();
  c.fill();
}
function line(c: Ctx, stroke: string, wide: number, draw: () => void) {
  c.strokeStyle = stroke;
  c.lineWidth = wide;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  draw();
  c.stroke();
}
/** The same "random" number for the same thing every time. */
const speck = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// ---- carrots

export function carrot(c: Ctx, x: number, y: number, size = 1, turn = 0, gold = false) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(size, size);
  const leaf = gold ? '#4fae3a' : '#4c9a3a';
  for (const [a, l] of [[-0.5, 11], [0, 14], [0.5, 11]] as const) {
    c.save();
    c.rotate(a);
    oval(c, 0, -8 - l / 2, 3, l / 2 + 2, leaf);
    c.restore();
  }
  c.fillStyle = gold ? '#ffc21f' : '#f5812a';
  c.beginPath();
  c.moveTo(-7.5, -6);
  c.quadraticCurveTo(0, -12, 7.5, -6);
  c.quadraticCurveTo(6, 8, 0, 18);
  c.quadraticCurveTo(-6, 8, -7.5, -6);
  c.fill();
  line(c, gold ? '#fff0a8' : '#ffb067', 2, () => { c.moveTo(-3.5, -4); c.quadraticCurveTo(-3, 4, -1, 9); });
  line(c, gold ? '#c98200' : '#c95a10', 1.3, () => { c.moveTo(5, -1); c.lineTo(1.5, 0); c.moveTo(3.6, 6); c.lineTo(0.8, 6.6); });
  c.restore();
}
/** A carrot still in the ground: its leaves and shoulders. */
export function planted(c: Ctx, x: number, y: number, sway: number, up = 1) {
  c.save();
  c.translate(x, y);
  oval(c, 0, 1, 12, 4, 'rgb(70 40 20 / 55%)');
  c.beginPath();
  c.rect(-20, -40, 40, 41);
  c.clip();
  carrot(c, 0, 3 + (1 - up) * 26, 1.05, sway);
  c.restore();
}
export function giantCarrot(c: Ctx, x: number, y: number, up: number, t: number, held: number) {
  c.save();
  c.translate(x, y);
  const glow = c.createRadialGradient(0, -22, 6, 0, -22, 78);
  glow.addColorStop(0, 'rgb(255 236 130 / 75%)');
  glow.addColorStop(1, 'rgb(255 236 130 / 0%)');
  oval(c, 0, -22, 78, 78, glow);
  oval(c, 0, 1, 34, 8, 'rgb(70 40 20 / 60%)');
  c.beginPath();
  c.rect(-60, -140, 120, 141);
  c.clip();
  const shake = held > 0 ? Math.sin(t / 28) * 1.6 : 0;
  carrot(c, shake, 14 - up * 24, 3, Math.sin(t / 500) * 0.04, true);
  c.restore();
}

// ---- rabbits

export const HAT_NAMES = ['No hat', 'Straw hat', 'Daisy crown', 'Bandana', 'Bobble hat', 'Flower pot', 'Acorn cap', 'Top hat', 'Wizard hat', 'Carrot hat', 'Golden crown'] as const;

/** A hat, with (0, 0) the top of the head and the face to the right. */
function hat(c: Ctx, n: number, t: number) {
  if (n === 1) {
    oval(c, 0, 0, 20, 5, '#e2b65a');
    c.fillStyle = '#f0cd7a';
    c.beginPath();
    c.ellipse(0, -1, 11, 11, 0, Math.PI, TAU);
    c.fill();
    box(c, -11, -5, 22, 4, 1, '#c8453b');
  } else if (n === 2) {
    for (let i = -2; i <= 2; i++) {
      const [x, y] = [i * 6.5, -1 + Math.abs(i) * 1.4];
      for (let p = 0; p < 5; p++) oval(c, x + Math.cos((p * TAU) / 5) * 3, y + Math.sin((p * TAU) / 5) * 3, 2.2, 2.2, i % 2 ? '#ffd0e4' : '#fff');
      oval(c, x, y, 2, 2, '#f7b500');
    }
  } else if (n === 3) {
    c.fillStyle = '#d63d5e';
    c.beginPath();
    c.moveTo(-14, 4);
    c.quadraticCurveTo(0, -12, 14, 2);
    c.closePath();
    c.fill();
    shape(c, '#b52a49', [-13, 3, -25, -2, -22, 7]);
    for (const [x, y] of [[-6, 0], [2, -3], [8, 0]] as const) oval(c, x, y, 1.4, 1.4, '#fff');
  } else if (n === 4) {
    c.fillStyle = '#3b7dd8';
    c.beginPath();
    c.ellipse(0, 1, 13, 13, 0, Math.PI, TAU);
    c.fill();
    box(c, -15, -2, 30, 6, 3, '#fff');
    oval(c, 0, -14, 5, 5, '#fff');
  } else if (n === 5) {
    shape(c, '#c9683a', [-10, 2, -13, -11, 13, -11, 10, 2]);
    box(c, -15, -15, 30, 5, 2, '#dd8251');
    line(c, '#4c9a3a', 2.5, () => { c.moveTo(0, -15); c.lineTo(Math.sin(t / 300) * 2, -25); });
    for (let p = 0; p < 6; p++) oval(c, Math.sin(t / 300) * 2 + Math.cos((p * TAU) / 6) * 4.5, -27 + Math.sin((p * TAU) / 6) * 4.5, 3, 3, '#ff7bb0');
    oval(c, Math.sin(t / 300) * 2, -27, 3, 3, '#ffd23f');
  } else if (n === 6) {
    c.fillStyle = '#8b5a2f';
    c.beginPath();
    c.ellipse(0, 2, 15, 11, 0, Math.PI, TAU);
    c.fill();
    line(c, '#6a411e', 1.2, () => { for (const x of [-8, 0, 8]) { c.moveTo(x, 1); c.lineTo(x * 0.6, -7); } });
    line(c, '#6a411e', 3.5, () => { c.moveTo(0, -9); c.lineTo(3, -15); });
  } else if (n === 7) {
    box(c, -17, -2, 34, 5, 2.5, '#2b2f45');
    box(c, -10, -22, 20, 21, 2, '#383d59');
    box(c, -10, -7, 20, 5, 0, '#8c4fd0');
  } else if (n === 8) {
    c.save();
    shape(c, '#4b3bb0', [-13, 1, -5, -30, 13, 1]);
    oval(c, 0, 1, 19, 4.5, '#5b49cf');
    for (const [x, y, r] of [[-3, -8, 2.2], [3, -5, 1.6], [-4, -18, 1.6]] as const) oval(c, x, y, r, r, '#ffe26b');
    c.restore();
  } else if (n === 9) carrot(c, 0, -8, 1.15, Math.PI + 0.25);
  else if (n === 10) {
    shape(c, '#ffc21f', [-12, 3, -14, -13, -6, -5, 0, -16, 6, -5, 14, -13, 12, 3]);
    box(c, -12, -1, 24, 5, 1.5, '#f0a500');
    for (const [x, f] of [[-7, '#e8415a'], [0, '#3b9de8'], [7, '#48b85a']] as const) oval(c, x, 1.5, 2, 2, f);
  }
}

const FUR = [
  { body: '#fff4df', shade: '#ecd6b4', ear: '#ffb9ad', scarf: '#f2762e', scarf2: '#c9540f' },
  { body: '#b4bfd0', shade: '#8c99ae', ear: '#f0b8c4', scarf: '#3fae6a', scarf2: '#24804a' },
] as const;

export interface Pose {
  x: number; y: number; dir: number;
  /** How far it has run (for its hops), and its speed. */
  stride: number; vx: number; vy: number; air: boolean;
  /** Squashed after landing, 0 to 1. */
  squash: number;
  bag: number; gold: number; hat: number; t: number;
  dizzy?: boolean; faded?: boolean; zoom?: boolean; hide?: boolean; happy?: boolean;
}

export function rabbit(c: Ctx, seat: Seat, p: Pose) {
  const f = FUR[seat];
  c.save();
  c.translate(p.x, p.y);
  if (p.hide) {
    // Under an upturned basket, ears out.
    c.translate(0, Math.sin(p.t / 300) * 0.8);
    for (const s of [-1, 1]) {
      c.save();
      c.translate(s * 5, -28);
      c.rotate(s * 0.18);
      oval(c, 0, -10, 4.5, 13, f.body);
      oval(c, 0, -10, 2.2, 9, f.ear);
      c.restore();
    }
    basket(c, 0, -14, 2, 0, 0, true);
    c.restore();
    return;
  }
  const run = Math.min(1, Math.abs(p.vx) / 170);
  const hop = p.air ? 0 : Math.abs(Math.sin(p.stride)) * run;
  oval(c, 0, 0, 19 - hop * 3, 4, 'rgb(20 30 20 / 22%)');
  if (p.faded && Math.floor(p.t / 90) % 2) c.globalAlpha = 0.45;
  c.scale(p.dir, 1);
  c.translate(0, -hop * 7);
  const stretch = p.air ? Math.max(-0.12, Math.min(0.14, -p.vy / 4200)) : -p.squash * 0.22 + (run < 0.1 ? Math.sin(p.t / 420) * 0.015 : 0);
  c.scale(1 - stretch, 1 + stretch);
  c.rotate(p.air ? Math.max(-0.22, Math.min(0.28, p.vy / 2400)) : Math.sin(p.stride * 2) * 0.05 * run);
  const kick = p.air ? 0.9 : Math.sin(p.stride) * run;
  // Back foot, tail, body.
  oval(c, -5 - kick * 7, -4, 10, 5, f.shade, p.air ? 0.7 : 0);
  if (p.bag || p.gold) basket(c, -15, -27, 1, p.bag, p.gold);
  else basket(c, -15, -27, 0.86, 0, 0);
  oval(c, -17, -12, 6, 6, '#fff');
  oval(c, -1, -16, 16, 14.5, f.body);
  oval(c, -4, -9, 11, 6.5, f.shade);
  oval(c, 3, -14, 9, 9.5, seat ? '#d9e0ea' : '#fffaf0');
  // Front paws.
  if (p.happy) {
    line(c, f.body, 7, () => { c.moveTo(8, -20); c.lineTo(17, -32 + Math.sin(p.t / 90) * 3); });
  } else oval(c, 9 + kick * 5, -4, 5.5, 4, f.body);
  // Ears trail behind the way it is going.
  const lag = Math.max(-0.9, Math.min(0.5, -run * 0.5 + (p.air ? p.vy / 1300 : Math.sin(p.stride * 2) * 0.1 * run) + Math.sin(p.t / 700) * 0.04));
  c.save();
  c.translate(7, -34);
  c.scale(1 / (1 - stretch * 0.5), 1);
  for (const [x, turn] of [[-6, -0.22], [1, 0.05]] as const) {
    c.save();
    c.translate(x, -7);
    c.rotate(turn + lag - (p.dizzy ? 0.9 : 0));
    oval(c, 0, -13, 5, 15, x < 0 ? f.shade : f.body);
    oval(c, 0.6, -12, 2.5, 11, f.ear);
    c.restore();
  }
  oval(c, 0, 0, 13.5, 12, f.body);
  oval(c, 8, 4, 7, 5.5, seat ? '#d9e0ea' : '#fffaf0');
  oval(c, 3.5, 5, 3.2, 2.2, 'rgb(255 130 130 / 45%)');
  // Eye, nose, mouth.
  if (p.dizzy) line(c, '#2c2430', 1.8, () => { c.moveTo(3, -5); c.lineTo(8, 0); c.moveTo(8, -5); c.lineTo(3, 0); });
  else if (p.happy || Math.floor(p.t / 130) % 27 === seat * 4) line(c, '#2c2430', 2, () => c.arc(5.5, -1, 3, Math.PI * 1.1, Math.PI * 1.9));
  else {
    oval(c, 5.5, -2.5, 3, 3.9, '#2c2430');
    oval(c, 6.6, -4, 1.2, 1.4, '#fff');
  }
  oval(c, 14, 1.5, 2.2, 1.7, '#e8707e');
  line(c, '#8a5a5a', 1.2, () => { c.moveTo(13, 4); c.quadraticCurveTo(11, 7, 8.5, 5.5); });
  if (p.hat) {
    c.save();
    c.translate(-1, -10.5);
    c.rotate(-0.1);
    hat(c, p.hat, p.t);
    c.restore();
  }
  c.restore();
  // Scarf.
  box(c, -4, -27, 19, 7, 3.5, f.scarf);
  const flap = Math.sin(p.t / 110) * 3 * (0.3 + run);
  c.fillStyle = f.scarf2;
  c.beginPath();
  c.moveTo(-1, -25);
  c.quadraticCurveTo(-10, -27 + flap, -18 - run * 7, -23 + flap * 1.4);
  c.lineTo(-16 - run * 6, -17 + flap);
  c.quadraticCurveTo(-8, -19, 1, -20);
  c.fill();
  c.restore();
}

/** A basket with up to ten carrots showing. */
export function basket(c: Ctx, x: number, y: number, size: number, n: number, gold: number, over = false) {
  c.save();
  c.translate(x, y);
  c.scale(size, over ? -size : size);
  for (let i = 0; i < Math.min(10, n); i++) {
    const row = i < 5 ? 0 : 1;
    carrot(c, -7 + (i % 5) * 3.5 + row, -9 - row * 6, 0.5, Math.PI + ((i % 5) - 2) * 0.22);
  }
  if (gold) carrot(c, 0, -15, 1.25, Math.PI - 0.3, true);
  shape(c, '#b9803f', [-11, -8, 11, -8, 8, 9, -8, 9]);
  line(c, '#8a5a26', 1.1, () => { for (const k of [-3, 2, 6]) { c.moveTo(-10 + (k + 3) * 0.2, k); c.lineTo(10 - (k + 3) * 0.2, k); } for (const k of [-6, 0, 6]) { c.moveTo(k, -8); c.lineTo(k * 0.8, 9); } });
  box(c, -12.5, -10.5, 25, 5, 2.5, '#d59b55');
  c.restore();
}

// ---- possums, splats, presents

export function possum(c: Ctx, x: number, y: number, dir: number, o: { t: number; stun: boolean; loot: number; run: number }) {
  c.save();
  c.translate(x, y);
  oval(c, 0, 0, 20, 4, 'rgb(20 30 20 / 22%)');
  c.scale(dir, 1);
  const hop = o.stun ? 0 : Math.abs(Math.sin(o.t / 85)) * 4 * o.run;
  c.translate(0, -hop);
  if (o.stun) c.scale(1.08, 0.86);
  line(c, '#4a3b3a', 6, () => { c.moveTo(-14, -12); c.bezierCurveTo(-30, -10, -34, -30, -22, -34); });
  oval(c, -8, -3, 7, 4, '#5d4a45');
  oval(c, 8, -3, 6, 4, '#5d4a45');
  oval(c, -2, -14, 17, 12.5, '#9a8078');
  oval(c, 0, -9, 11, 7, '#cdb8ab');
  if (o.loot) for (let i = 0; i < o.loot; i++) carrot(c, -10 + i * 7, -29, 0.7, Math.PI + (i - 1) * 0.4);
  c.save();
  c.translate(12, -22);
  if (o.stun) c.rotate(Math.sin(o.t / 200) * 0.12);
  for (const e of [-7, 5]) {
    oval(c, e, -10, 5.5, 6.5, '#6e5650');
    oval(c, e, -9.5, 3, 4, '#f0b4b0');
  }
  oval(c, 0, 0, 12.5, 10.5, '#a98f86');
  // A bandit's mask.
  box(c, -8, -6, 19, 8, 4, '#3a2e35');
  if (o.stun) line(c, '#fff', 1.6, () => { for (const e of [-2, 6]) { c.moveTo(e - 2, -4.4); c.lineTo(e + 2, -0.4); c.moveTo(e + 2, -4.4); c.lineTo(e - 2, -0.4); } });
  else for (const e of [-2, 6]) { oval(c, e, -2.4, 2.8, 3, '#fff'); oval(c, e + 1, -2.2, 1.5, 1.9, '#201820'); }
  oval(c, 9, 5, 6, 4, '#d8c4b8');
  oval(c, 14, 3.6, 2.4, 2, '#e07f88');
  c.restore();
  c.restore();
  if (o.stun) for (let i = 0; i < 3; i++) star(c, x + Math.cos(o.t / 200 + (i * TAU) / 3) * 20, y - 46 + Math.sin(o.t / 200 + (i * TAU) / 3) * 5, 5, '#ffd94a');
}
export function star(c: Ctx, x: number, y: number, r: number, fill: string) {
  const pts: number[] = [];
  for (let i = 0; i < 10; i++) {
    const k = i % 2 ? r * 0.45 : r;
    pts.push(x + Math.sin((i * TAU) / 10) * k, y - Math.cos((i * TAU) / 10) * k);
  }
  shape(c, fill, pts);
}

export const HAZ_FROM = [[1012, 214], [0, 0]] as const;
/** A tomato (0) or a water balloon (1): the ring where it will land, then the thing, then the splat. `left`: ms till it lands (below 0: since). */
export function splat(c: Ctx, kind: number, x: number, y: number, left: number, t: number, from: { x: number; y: number }) {
  const red = kind === 0;
  if (left > 0) {
    const k = 1 - left / 1700;
    c.save();
    c.globalAlpha = 0.55 + 0.35 * Math.sin(t / 60);
    line(c, red ? '#ff3b2f' : '#1f8dff', 4, () => c.ellipse(x, y - 2, 42, 11, 0, 0, TAU));
    c.globalAlpha = 0.3;
    oval(c, x, y - 2, 42 * k, 11 * k, red ? '#ff3b2f' : '#1f8dff');
    c.restore();
    const go = red ? 1 - left / 900 : 1 - left / 650;
    if (go > 0) {
      const px = from.x + (x - from.x) * go;
      const py = red ? from.y + (y - 12 - from.y) * go - Math.sin(go * Math.PI) * 90 : from.y + (y - 12 - from.y) * go * go;
      c.save();
      c.translate(px, py);
      if (red) {
        c.rotate(t / 90);
        oval(c, 0, 0, 12, 11, '#e8372c');
        oval(c, -4, -4, 3.5, 2.5, '#ff9a88');
        star(c, 0, -9, 6, '#4c9a3a');
      } else {
        oval(c, 0, 0, 11, 14, '#3ba0ff');
        oval(c, -4, -5, 3, 4.5, '#c9e6ff');
        shape(c, '#1f7fdb', [-4, -17, 4, -17, 0, -12]);
      }
      c.restore();
    }
    return;
  }
  const k = Math.min(1, -left / 700);
  c.save();
  c.globalAlpha = 1 - k;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    const far = 20 + 34 * Math.sqrt(k) * (0.7 + speck(i) * 0.6);
    oval(c, x + Math.cos(a) * far, y - 6 + Math.sin(a) * far * 0.8 + k * k * 34, 6 - k * 3, 6 - k * 3, red ? '#e8372c' : '#5ab4ff');
  }
  oval(c, x, y - 1, 34, 7, red ? '#e8372c' : '#5ab4ff');
  c.restore();
}
export function present(c: Ctx, kind: number, x: number, y: number, falling: boolean, t: number, leaving: boolean) {
  if (leaving && Math.floor(t / 120) % 2) return;
  c.save();
  c.translate(x, y);
  if (falling) {
    c.rotate(Math.sin(t / 300) * 0.12);
    line(c, '#fff', 1.4, () => { for (const k of [-24, 0, 24]) { c.moveTo(0, -28); c.lineTo(k, -62); } });
    c.fillStyle = kind ? '#ffd23f' : '#38c98a';
    c.beginPath();
    c.ellipse(0, -62, 28, 22, 0, Math.PI, TAU);
    c.fill();
    c.fillStyle = 'rgb(255 255 255 / 55%)';
    c.beginPath();
    c.ellipse(0, -62, 10, 22, 0, Math.PI, TAU);
    c.fill();
  } else {
    const glow = c.createRadialGradient(0, -14, 4, 0, -14, 34);
    glow.addColorStop(0, 'rgb(255 255 200 / 80%)');
    glow.addColorStop(1, 'rgb(255 255 200 / 0%)');
    oval(c, 0, -14, 34, 34, glow);
  }
  box(c, -15, -27, 30, 27, 5, kind ? '#f0a10c' : '#1f9e68');
  box(c, -15, -27, 30, 9, 4, kind ? '#ffd23f' : '#38c98a');
  if (kind) {
    c.fillStyle = '#4a2d00';
    c.font = '900 15px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillText('×2', 0, -4);
  } else {
    // A boot with a wing.
    c.fillStyle = '#fff';
    c.beginPath();
    c.roundRect(-5, -16, 6, 11, 1);
    c.roundRect(-5, -9, 13, 5, 2);
    c.fill();
    shape(c, '#fff', [-6, -14, -13, -16, -10, -12, -12, -10, -6, -9]);
  }
  c.restore();
}

// ---- the garden itself

interface Look { sky: [string, string, string]; far: string; mid: string; near: string; grass: string; grass2: string; soil: string; soil2: string; ledge: string; ledge2: string; night: boolean }
export const LOOKS: readonly Look[] = [
  { sky: ['#6cc3f5', '#bfe8fb', '#fdf4d4'], far: '#a5d8a8', mid: '#7cc27a', near: '#5aa858', grass: '#6dc04c', grass2: '#4e9a35', soil: '#8a5a34', soil2: '#6b4225', ledge: '#a8703f', ledge2: '#7c4e28', night: false },
  { sky: ['#4db4ee', '#a9e0fb', '#eafbe2'], far: '#b5e3b0', mid: '#8fd07e', near: '#6bb95a', grass: '#86cc4a', grass2: '#5ea231', soil: '#93653c', soil2: '#70492a', ledge: '#c9c2ad', ledge2: '#958d78', night: false },
  { sky: ['#f7a64f', '#ffd48a', '#fff0c4'], far: '#e6b368', mid: '#cf9447', near: '#b3782f', grass: '#c3a53a', grass2: '#97791f', soil: '#7d4b28', soil2: '#5e351a', ledge: '#b5763b', ledge2: '#824f22', night: false },
  { sky: ['#4f9d8e', '#93cfae', '#dcf0c0'], far: '#6fae8a', mid: '#4a8a68', near: '#2f6b4d', grass: '#4f9a4a', grass2: '#33743a', soil: '#5c4430', soil2: '#443020', ledge: '#7d6a45', ledge2: '#554626', night: false },
  { sky: ['#101c4e', '#2c3a86', '#6a5aa8'], far: '#2d3678', mid: '#222a62', near: '#191f4c', grass: '#3d7a5a', grass2: '#28573f', soil: '#3d2f45', soil2: '#2b2033', ledge: '#6b4f7a', ledge2: '#48335a', night: true },
];

function hills(c: Ctx, x0: number, x1: number, base: number, high: number, fill: string, seed: number, bottom: number) {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(x0, bottom);
  for (let x = x0; x <= x1 + 20; x += 20) c.lineTo(x, base - high * (0.5 + 0.32 * Math.sin(x / 170 + seed) + 0.18 * Math.sin(x / 73 + seed * 2.3)));
  c.lineTo(x1 + 20, bottom);
  c.fill();
}
function cloud(c: Ctx, x: number, y: number, s: number, fill: string) {
  for (const [dx, dy, r] of [[-30, 4, 18], [-10, -8, 24], [16, -4, 21], [36, 6, 15]] as const) oval(c, x + dx * s, y + dy * s, r * s, r * s * 0.8, fill);
}
function tree(c: Ctx, x: number, y: number, s: number, trunk: string, leaf: string) {
  box(c, x - 6 * s, y - 60 * s, 12 * s, 62 * s, 4, trunk);
  for (const [dx, dy, r] of [[-22, -66, 24], [22, -68, 25], [0, -92, 32], [0, -62, 26]] as const) oval(c, x + dx * s, y + dy * s, r * s, r * s, leaf);
}

/** Everything that never moves, over the part of the world from (x0, y0) to (x1, y1): sky, hills, ground, ledges, burrows. */
export function scenery(c: Ctx, l: Level, a: { x0: number; y0: number; x1: number; y1: number }, painting: HTMLImageElement | null) {
  const k = LOOKS[l.world];
  const wide = a.x1 - a.x0;
  if (painting) {
    // The painting covers the sky, its bottom a little under the grass.
    const high = GROUND + 34 - a.y0;
    const s = Math.max(wide / painting.naturalWidth, high / painting.naturalHeight);
    c.drawImage(painting, (a.x0 + a.x1) / 2 - (painting.naturalWidth * s) / 2, GROUND + 34 - painting.naturalHeight * s, painting.naturalWidth * s, painting.naturalHeight * s);
    c.fillStyle = k.night ? 'rgb(16 20 60 / 18%)' : 'rgb(255 255 255 / 14%)';
    c.fillRect(a.x0, a.y0, wide, high);
  } else {
    const sky = c.createLinearGradient(0, a.y0, 0, GROUND);
    k.sky.forEach((s, i) => sky.addColorStop([0, 0.55, 1][i], s));
    c.fillStyle = sky;
    c.fillRect(a.x0, a.y0, wide, a.y1 - a.y0);
    if (k.night) {
      for (let i = 0; i < 90; i++) oval(c, a.x0 + speck(i) * wide, a.y0 + speck(i + 500) * (GROUND - 120 - a.y0), 0.8 + speck(i + 90) * 1.3, 0.8 + speck(i + 90) * 1.3, 'rgb(255 255 255 / 75%)');
      oval(c, 880, 74, 60, 60, 'rgb(255 244 200 / 16%)');
      oval(c, 880, 74, 40, 40, '#fff2c4');
      for (const [x, y, r] of [[866, 64, 8], [894, 84, 6], [886, 56, 4]] as const) oval(c, x, y, r, r, '#ecd89a');
    } else {
      oval(c, 180, 78, 62, 62, 'rgb(255 250 210 / 35%)');
      oval(c, 180, 78, 38, 38, '#fff6c2');
      for (let i = 0; i < 5; i++) cloud(c, a.x0 + (i + 0.4 + speck(i) * 0.4) * (wide / 5), 50 + speck(i + 7) * 90, 0.8 + speck(i + 3) * 0.6, 'rgb(255 255 255 / 80%)');
    }
    hills(c, a.x0, a.x1, 400, 150, k.far, l.world * 1.7 + 1, GROUND + 10);
    hills(c, a.x0, a.x1, 425, 100, k.mid, l.world * 2.9 + 4, GROUND + 10);
    if (l.world === 0) {
      box(c, 470, 300, 110, 70, 4, '#f6e3c0');
      shape(c, '#c8574a', [455, 304, 525, 258, 595, 304]);
      box(c, 515, 330, 24, 40, [10, 10, 0, 0], '#8a5a34');
      for (let x = a.x0; x < a.x1; x += 26) box(c, x, 384, 14, 62, [7, 7, 0, 0], 'rgb(255 255 255 / 80%)');
      c.fillStyle = 'rgb(255 255 255 / 80%)';
      c.fillRect(a.x0, 402, wide, 8);
    } else if (l.world === 1) {
      for (const [x, y, s, r] of [[330, 330, 1, 0.3], [820, 345, 0.75, 0.9]] as const) {
        shape(c, '#f4ead6', [x - 26 * s, y + 60 * s, x - 15 * s, y - 50 * s, x + 15 * s, y - 50 * s, x + 26 * s, y + 60 * s]);
        shape(c, '#b5533d', [x - 20 * s, y - 48 * s, x, y - 74 * s, x + 20 * s, y - 48 * s]);
        for (let i = 0; i < 4; i++) {
          c.save();
          c.translate(x, y - 50 * s);
          c.rotate(r + (i * TAU) / 4);
          box(c, -2, 0, 4, 74 * s, 2, '#8a6a48');
          box(c, 2, 14 * s, 14 * s, 58 * s, 2, 'rgb(255 255 255 / 85%)');
          c.restore();
        }
      }
    } else if (l.world === 2) {
      box(c, 760, 300, 130, 90, 2, '#b5402f');
      shape(c, '#8c2f22', [745, 304, 780, 254, 870, 254, 905, 304]);
      box(c, 806, 338, 38, 52, 2, '#f4e0c0');
      for (let i = 0; i < 9; i++) oval(c, a.x0 + (i + speck(i)) * (wide / 9), 428, 22, 15, i % 2 ? '#e8842a' : '#d96f1a');
    } else if (l.world === 3) for (let i = 0; i < 12; i++) tree(c, a.x0 + (i + speck(i + 20)) * (wide / 12), 440, 1.7 + speck(i) * 1.2, '#3e4a38', i % 2 ? '#2f6b4d' : '#3b7d58');
    else {
      for (const [x, f] of [[300, '#d8475e'], [560, '#e8a02c'], [760, '#3f8fd0']] as const) {
        shape(c, f, [x - 62, 372, x, 318, x + 62, 372]);
        shape(c, '#f6ecd8', [x - 22, 372, x, 318, x + 22, 372]);
        box(c, x - 54, 370, 108, 66, 2, 'rgb(20 20 50 / 65%)');
        oval(c, x, 398, 26, 22, 'rgb(255 214 110 / 50%)');
      }
    }
    hills(c, a.x0, a.x1, 446, 34, k.near, l.world + 9, GROUND + 10);
  }
  if (k.night) {
    // Strings of lanterns.
    line(c, '#0f1536', 2, () => { c.moveTo(a.x0, 84); for (let x = a.x0; x < a.x1; x += 280) c.quadraticCurveTo(x + 140, 128, x + 280, 84); });
    for (let i = 0; a.x0 + i * 56 < a.x1; i++) {
      const x = a.x0 + 28 + i * 56;
      const u = ((x - a.x0) % 280) / 280;
      const y = 84 + 88 * u * (1 - u) + 8;
      const glow = c.createRadialGradient(x, y, 2, x, y, 30);
      glow.addColorStop(0, 'rgb(255 214 120 / 65%)');
      glow.addColorStop(1, 'rgb(255 214 120 / 0%)');
      oval(c, x, y, 30, 30, glow);
      oval(c, x, y, 7, 8.5, ['#ff8a5c', '#ffd23f', '#7fd4ff'][i % 3]);
    }
  }

  // The ground.
  const soil = c.createLinearGradient(0, GROUND, 0, H + 60);
  soil.addColorStop(0, k.soil);
  soil.addColorStop(1, k.soil2);
  c.fillStyle = soil;
  c.fillRect(a.x0, GROUND, wide, a.y1 - GROUND);
  for (let i = 0; i < wide / 16; i++) oval(c, a.x0 + speck(i) * wide, GROUND + 24 + speck(i + 77) * Math.max(50, a.y1 - GROUND - 30), 3 + speck(i + 5) * 5, 2 + speck(i + 6) * 3, 'rgb(255 230 190 / 13%)');
  turf(c, a.x0, GROUND, wide, k, 1);
  for (const [m1, m2] of l.mud) {
    c.fillStyle = '#4b2f1b';
    c.beginPath();
    c.roundRect(m1, GROUND - 3, m2 - m1, 20, 10);
    c.fill();
    for (let x = m1 + 14; x < m2 - 10; x += 34) oval(c, x + speck(x) * 10, GROUND + 3, 9, 2.5, 'rgb(200 160 120 / 45%)');
  }
  for (const p of l.ledges) if (!p.solid) ledge(c, p.x, p.y, p.w, l.world);
  for (const [x, y] of l.springs) toadstool(c, x, y, 0);
  l.burrows.forEach((x) => burrow(c, x, k.soil2));
  for (const x of l.dens) {
    oval(c, x, GROUND + 5, 30, 8, '#1d1418');
    line(c, '#a58a80', 4, () => c.ellipse(x, GROUND + 5, 31, 9, 0, 0, TAU));
  }
  if (l.shed) shed(c, l.shed);
}

function turf(c: Ctx, x: number, y: number, w: number, k: Look, deep: number) {
  box(c, x - 2, y - 4, w + 4, 12 * deep, 5, k.grass2);
  box(c, x - 2, y - 5, w + 4, 8 * deep, 4, k.grass);
  c.fillStyle = k.grass;
  c.beginPath();
  for (let i = 0; i < w / 9; i++) {
    const g = x + i * 9 + speck(i + x) * 6;
    c.moveTo(g, y - 3);
    c.lineTo(g + 2.5, y - 9 - speck(i) * 5);
    c.lineTo(g + 5, y - 3);
  }
  c.fill();
}
export function ledge(c: Ctx, x: number, y: number, w: number, world: number) {
  const k = LOOKS[world];
  c.save();
  c.fillStyle = 'rgb(20 20 30 / 16%)';
  c.beginPath();
  c.roundRect(x + 4, y + 8, w - 4, 20, 8);
  c.fill();
  const g = c.createLinearGradient(0, y, 0, y + 24);
  g.addColorStop(0, k.ledge);
  g.addColorStop(1, k.ledge2);
  box(c, x, y, w, 22, [4, 4, 11, 11], g);
  c.beginPath();
  c.roundRect(x, y, w, 22, [4, 4, 11, 11]);
  c.clip();
  if (world === 1) line(c, 'rgb(90 84 70 / 45%)', 1.5, () => { for (let i = 1; i < w / 26; i++) { c.moveTo(x + i * 26 + (i % 2) * 5, y); c.lineTo(x + i * 26 + (i % 2) * 5, y + 24); } c.moveTo(x, y + 14); c.lineTo(x + w, y + 14); });
  else if (world === 3) line(c, 'rgb(40 30 10 / 40%)', 1.5, () => { for (const d of [9, 15]) { c.moveTo(x, y + d); c.bezierCurveTo(x + w / 3, y + d + 3, x + w / 2, y + d - 3, x + w, y + d + 1); } });
  else line(c, 'rgb(50 25 10 / 35%)', 1.5, () => { for (let i = 1; i < w / 30; i++) { c.moveTo(x + i * 30, y + 5); c.lineTo(x + i * 30, y + 24); } });
  c.restore();
  turf(c, x, y, w, k, 0.75);
}
/** A sail that carries rabbits. */
export function sail(c: Ctx, x: number, y: number, w: number, t: number) {
  c.save();
  c.translate(0, 0);
  line(c, 'rgb(120 90 60 / 90%)', 3, () => { c.moveTo(x + 10, y + 4); c.lineTo(x + w / 2, y - 62); c.lineTo(x + w - 10, y + 4); });
  c.globalAlpha = 0.9;
  c.fillStyle = '#ff6f61';
  c.beginPath();
  c.ellipse(x + w / 2, y - 62, w * 0.42, 26 + Math.sin(t / 400) * 2, 0, Math.PI, TAU);
  c.fill();
  c.fillStyle = '#fff';
  c.beginPath();
  c.ellipse(x + w / 2, y - 62, w * 0.15, 26 + Math.sin(t / 400) * 2, 0, Math.PI, TAU);
  c.fill();
  c.globalAlpha = 1;
  box(c, x, y, w, 14, 6, '#b5834a');
  box(c, x, y, w, 5, 3, '#dba764');
  c.restore();
}
export function toadstool(c: Ctx, x: number, y: number, squash: number) {
  const h = 26 * (1 - squash * 0.5);
  shape(c, '#f4e6cf', [x - 8, y, x - 6, y - h + 6, x + 6, y - h + 6, x + 8, y]);
  c.fillStyle = '#e0392f';
  c.beginPath();
  c.ellipse(x, y - h + 10, 25 + squash * 6, 19 * (1 - squash * 0.4), 0, Math.PI, TAU);
  c.fill();
  box(c, x - 25 - squash * 6, y - h + 7, 50 + squash * 12, 6, 3, '#b8261f');
  for (const [dx, dy, r] of [[-13, 3, 3.4], [0, -4, 4.4], [12, 3, 3.2]] as const) oval(c, x + dx, y - h + dy, r, r * 0.8, '#fff');
}
function burrow(c: Ctx, x: number, dark: string) {
  c.save();
  oval(c, x, GROUND + 2, 58, 17, dark);
  c.fillStyle = '#9a6a3e';
  c.beginPath();
  c.ellipse(x, GROUND + 8, 58, 54, 0, Math.PI, TAU);
  c.fill();
  c.fillStyle = '#7ab84a';
  c.beginPath();
  c.ellipse(x, GROUND - 12, 52, 36, 0, Math.PI * 1.04, Math.PI * 1.96);
  c.fill();
  c.fillStyle = '#26150f';
  c.beginPath();
  c.ellipse(x, GROUND + 6, 34, 38, 0, Math.PI, TAU);
  c.fill();
  line(c, '#d59b55', 5, () => c.ellipse(x, GROUND + 6, 35, 39, 0, Math.PI, TAU));
  // A little carrot sign.
  box(c, x - 3, GROUND - 78, 6, 36, 2, '#8a5a34');
  box(c, x - 23, GROUND - 100, 46, 28, 6, '#d9a566');
  carrot(c, x + 2, GROUND - 87, 0.78, 1.2);
  c.restore();
}
function shed(c: Ctx, s: { x1: number; x2: number; door: 0 | 1 }) {
  const top = GROUND - SHED_H;
  box(c, s.x1, top, s.x2 - s.x1, SHED_H, 0, '#6a4226');
  c.save();
  c.beginPath();
  c.rect(s.x1, top, s.x2 - s.x1, SHED_H);
  c.clip();
  for (let x = s.x1; x < s.x2; x += 24) line(c, 'rgb(30 15 5 / 40%)', 2, () => { c.moveTo(x, top); c.lineTo(x, GROUND); });
  const g = c.createLinearGradient(0, top, 0, GROUND);
  g.addColorStop(0, 'rgb(10 5 0 / 45%)');
  g.addColorStop(1, 'rgb(10 5 0 / 5%)');
  c.fillStyle = g;
  c.fillRect(s.x1, top, s.x2 - s.x1, SHED_H);
  oval(c, (s.x1 + s.x2) / 2, top + 18, 60, 40, 'rgb(255 214 120 / 22%)');
  c.restore();
  const wall = s.door ? s.x1 : s.x2;
  box(c, wall - 6, top, 12, SHED_H, 2, '#8a5a34');
  box(c, s.x1 - 16, top - 3, s.x2 - s.x1 + 32, 15, 5, '#c8453b');
  box(c, s.x1 - 16, top - 3, s.x2 - s.x1 + 32, 5, 3, '#e8695c');
}
/** The shed's door (0 shut, 1 right up) and the plate that opens it. */
export function door(c: Ctx, s: { x1: number; x2: number; door: 0 | 1; plate: [number, number] }, up: number, t: number) {
  const x = s.door ? s.x2 : s.x1;
  const top = GROUND - SHED_H + 10;
  const high = (SHED_H - 10) * (1 - up);
  box(c, x - 7, top, 14, high, 3, '#e8a02c');
  line(c, '#a86a10', 2, () => { for (let y = top + 14; y < top + high; y += 18) { c.moveTo(x - 7, y); c.lineTo(x + 7, y); } });
  const [px, py] = s.plate;
  const down = up > 0.5 ? 4 : 0;
  if (!down) {
    c.globalAlpha = 0.35 + 0.2 * Math.sin(t / 250);
    oval(c, px, py - 4, 44, 14, '#ffd23f');
    c.globalAlpha = 1;
  }
  box(c, px - 30, py - 9 + down, 60, 10 - down, 4, '#e8a02c');
  box(c, px - 30, py - 9 + down, 60, 4, 3, '#ffd56b');
  // Its own picture: a door with an arrow up.
  box(c, px - 14, py - 62, 28, 32, 5, 'rgb(40 24 10 / 70%)');
  box(c, px - 8, py - 56, 16, 20, 2, '#e8a02c');
  shape(c, '#fff', [px, py - 56, px - 6, py - 48, px + 6, py - 48]);
}
export function wind(c: Ctx, x1: number, x2: number, top: number, t: number) {
  c.save();
  const g = c.createLinearGradient(0, top - 20, 0, GROUND);
  g.addColorStop(0, 'rgb(255 255 255 / 0%)');
  g.addColorStop(0.2, 'rgb(255 255 255 / 26%)');
  g.addColorStop(1, 'rgb(255 255 255 / 34%)');
  c.fillStyle = g;
  c.fillRect(x1, top - 20, x2 - x1, GROUND - top + 20);
  for (let i = 0; i < 9; i++) {
    const u = (t / 1300 + speck(i)) % 1;
    const y = GROUND - u * (GROUND - top);
    const x = x1 + 12 + speck(i + 40) * (x2 - x1 - 24);
    c.globalAlpha = 0.85 * Math.sin(u * Math.PI);
    if (i % 3) line(c, '#fff', 3, () => { c.moveTo(x, y); c.bezierCurveTo(x + 9, y - 14, x - 9, y - 26, x, y - 40); });
    else oval(c, x + Math.sin(t / 200 + i) * 8, y, 6, 3, '#8fd06a', t / 300 + i);
  }
  c.restore();
}
export function scarecrow(c: Ctx, x: number, y: number, t: number, throwing: boolean) {
  c.save();
  c.translate(x, y);
  box(c, -3, -96, 6, 96, 2, '#8a5a34');
  c.rotate(Math.sin(t / 600) * 0.03);
  line(c, '#8a5a34', 6, () => { c.moveTo(-36, throwing ? -92 : -72); c.lineTo(0, -72); c.lineTo(36, -68); });
  shape(c, '#3f6fb5', [-20, -84, 20, -84, 24, -36, -24, -36]);
  shape(c, '#e8b64a', [-24, -36, 24, -36, 20, -26, 8, -32, 0, -24, -9, -32, -19, -26]);
  box(c, 4, -62, 12, 12, 2, '#d8475e');
  oval(c, 0, -100, 17, 17, '#f3d9a0');
  oval(c, -6, -103, 2.4, 3, '#2c2430');
  oval(c, 6, -103, 2.4, 3, '#2c2430');
  shape(c, '#f07f2a', [-1, -99, -14, -95, -1, -94]);
  line(c, '#7a4a2a', 2, () => c.arc(0, -96, 9, 0.35, 2.5));
  oval(c, 0, -113, 27, 5, '#8a6a30');
  shape(c, '#a8823c', [-14, -114, -8, -138, 10, -134, 14, -114]);
  if (throwing) oval(c, -38, -98, 9, 9, '#e8372c');
  c.restore();
}
export function magpie(c: Ctx, x: number, y: number, t: number, holding: boolean) {
  c.save();
  c.translate(x, y);
  const flap = Math.sin(t / 60) * 14;
  shape(c, '#20243a', [-10, 0, -40, 6, -38, -2]);
  oval(c, 0, 0, 17, 9, '#20243a');
  oval(c, 2, 4, 11, 5, '#fff');
  c.fillStyle = '#343b60';
  c.beginPath();
  c.moveTo(-8, -3);
  c.quadraticCurveTo(-6, -18 - flap, -18, -24 - flap);
  c.quadraticCurveTo(8, -20 - flap, 8, -3);
  c.fill();
  oval(c, 17, -5, 8, 7.5, '#20243a');
  shape(c, '#f0b030', [23, -7, 34, -3, 23, -2]);
  oval(c, 19, -6.5, 1.9, 2.1, '#fff');
  if (holding) {
    oval(c, 0, 22, 10, 12, '#3ba0ff');
    oval(c, -3, 18, 2.6, 4, '#c9e6ff');
  }
  c.restore();
}
