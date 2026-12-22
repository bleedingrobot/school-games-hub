/** Every food and meal in Kitchen Sync, drawn in code. Each is drawn round (0, 0) about 1 across; `sprite` keeps a sharp copy of each at each size. */
import { isPlate, onPlate } from '../../../../shared/kitchen/food';

export type Ctx = CanvasRenderingContext2D;
type Fill = string | CanvasGradient;
const LINE = 'rgba(60,30,20,.55)';

export function blob(c: Ctx, x: number, y: number, rx: number, ry: number, fill: Fill, turn = 0, line: string | null = LINE) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
  if (line) stroke(c, line);
}
export function stroke(c: Ctx, line = LINE, wide = 0.028) {
  c.strokeStyle = line;
  c.lineWidth = wide;
  c.lineJoin = c.lineCap = 'round';
  c.stroke();
}
export function box(c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: Fill, line: string | null = LINE) {
  c.beginPath();
  c.roundRect(x - w / 2, y - h / 2, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (line) stroke(c, line);
}
export function shape(c: Ctx, points: number[][], fill: Fill, line: string | null = LINE) {
  c.beginPath();
  points.forEach((p, i) => {
    if (!i) c.moveTo(p[0], p[1]);
    else if (p.length === 2) c.lineTo(p[0], p[1]);
    else if (p.length === 4) c.quadraticCurveTo(p[0], p[1], p[2], p[3]);
    else c.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]);
  });
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (line) stroke(c, line);
}
const line = (c: Ctx, x: number, y: number, x2: number, y2: number, colour: string, wide = 0.04) => {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x2, y2);
  stroke(c, colour, wide);
};
const shine = (c: Ctx, x: number, y: number, r = 0.07) => blob(c, x, y, r, r * 0.6, 'rgba(255,255,255,.65)', -0.6, null);
const at = (c: Ctx, x: number, y: number, size: number, turn: number, draw: (c: Ctx) => void) => {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(size, size);
  draw(c);
  c.restore();
};
/** The same small piece dropped in a neat pile. */
const pile = (c: Ctx, piece: (c: Ctx) => void, size = 0.5) => {
  ([[-0.2, 0.1, -0.3], [0.2, 0.12, 0.4], [0, -0.14, 0.1], [0.02, 0.2, 0.9]] as const).forEach(([x, y, turn]) => at(c, x, y, size, turn, piece));
};
const leaf = (c: Ctx, x: number, y: number, size: number, turn: number, fill = '#4caf3f') => at(c, x, y, size, turn, (k) => shape(k, [[0, 0], [0.3, -0.35, 0, -0.8], [-0.3, -0.35, 0, 0]], fill));

type Draw = (c: Ctx) => void;
const slice = (skin: string, flesh: string, seeds: string): Draw => (c) => {
  blob(c, 0, 0, 0.42, 0.42, skin);
  blob(c, 0, 0, 0.33, 0.33, flesh, 0, null);
  for (let i = 0; i < 6; i++) blob(c, Math.cos(i * 1.05) * 0.19, Math.sin(i * 1.05) * 0.19, 0.05, 0.03, seeds, i * 1.05, null);
};
const cube = (light: string, dark: string): Draw => (c) => {
  shape(c, [[-0.36, -0.1], [0, -0.3], [0.36, -0.1], [0, 0.1]], light);
  shape(c, [[-0.36, -0.1], [0, 0.1], [0, 0.42], [-0.36, 0.2]], dark);
  shape(c, [[0.36, -0.1], [0, 0.1], [0, 0.42], [0.36, 0.2]], light);
};
const mix = (inside: string, dots?: string): Draw => (c) => {
  shape(c, [[-0.42, -0.08], [-0.36, 0.4, 0, 0.4], [0.36, 0.4, 0.42, -0.08]], '#8fc7e8');
  blob(c, 0, -0.08, 0.42, 0.16, '#d9effa');
  blob(c, 0, -0.07, 0.35, 0.12, inside, 0, null);
  if (dots) for (const x of [-0.18, 0, 0.17]) blob(c, x, -0.07 + (x ? 0.02 : -0.03), 0.04, 0.025, dots, 0, null);
};

const RAW: Record<string, Draw> = {
  le: (c) => {
    for (const [x, y, r] of [[-0.18, 0.02, 0.27], [0.18, 0.02, 0.27], [0, -0.16, 0.28], [0, 0.16, 0.27]]) blob(c, x, y, r, r, '#6cc24a');
    blob(c, 0, 0, 0.24, 0.24, '#a6e07a');
    line(c, 0, 0.16, 0, -0.14, '#e4f7cd', 0.05);
    line(c, 0, 0.05, 0.12, -0.05, '#e4f7cd', 0.03);
    line(c, 0, 0.05, -0.12, -0.05, '#e4f7cd', 0.03);
  },
  to: (c) => {
    blob(c, 0, 0.05, 0.39, 0.35, '#e8402c');
    for (let i = 0; i < 5; i++) leaf(c, 0, -0.24, 0.26, -1.5 + i * 0.75);
    shine(c, -0.17, -0.05);
  },
  cu: (c) => at(c, 0, 0, 1, -0.6, (k) => { box(k, 0, 0, 0.86, 0.32, 0.16, '#3f9b45'); for (const x of [-0.22, 0, 0.22]) line(k, x - 0.06, -0.06, x + 0.06, -0.06, '#7fd07c', 0.03); }),
  bu: (c) => {
    shape(c, [[-0.4, 0.08], [-0.4, -0.36, 0, -0.36], [0.4, -0.36, 0.4, 0.08]], '#e8a24a');
    box(c, 0, 0.17, 0.8, 0.2, 0.09, '#f4c67c');
    for (const [x, y] of [[-0.18, -0.12], [0, -0.2], [0.17, -0.11], [0.04, -0.05]]) blob(c, x, y, 0.035, 0.022, '#fff3d4', 0.4, null);
  },
  pa: (c) => { blob(c, 0, 0.06, 0.4, 0.3, '#c2504c'); blob(c, 0, 0, 0.4, 0.29, '#e37b74'); for (const [x, y] of [[-0.15, -0.05], [0.12, 0.05], [0.04, -0.12]]) blob(c, x, y, 0.05, 0.03, '#f5b0a8', 0, null); },
  ch: (c) => {
    shape(c, [[-0.42, 0.02], [0.32, -0.26], [0.42, 0.02]], '#ffe27a');
    shape(c, [[-0.42, 0.02], [0.42, 0.02], [0.42, 0.3], [-0.42, 0.3]], '#ffc933');
    for (const [x, y, r] of [[-0.2, 0.16, 0.07], [0.1, 0.13, 0.05], [0.27, 0.2, 0.06]]) blob(c, x, y, r, r, '#e6a312', 0, null);
  },
  on: (c) => { shape(c, [[0, -0.42], [0.06, -0.24, 0.3, -0.12], [0.52, 0.16, 0.2, 0.34], [0, 0.42, -0.2, 0.34], [-0.52, 0.16, -0.3, -0.12], [-0.06, -0.24, 0, -0.42]], '#b765b5'); line(c, 0, -0.25, 0, 0.32, '#dba0d8'); line(c, 0.12, -0.12, 0.16, 0.28, '#dba0d8', 0.03); line(c, -0.12, -0.12, -0.16, 0.28, '#dba0d8', 0.03); },
  br: (c) => { shape(c, [[-0.32, 0.34], [-0.32, -0.02], [-0.5, -0.36, 0, -0.36], [0.5, -0.36, 0.32, -0.02], [0.32, 0.34]], '#c98237'); shape(c, [[-0.25, 0.27], [-0.25, 0], [-0.38, -0.28, 0, -0.28], [0.38, -0.28, 0.25, 0], [0.25, 0.27]], '#fbe2b0', null); },
  mi: (c) => { shape(c, [[-0.24, 0.4], [-0.24, -0.1], [-0.12, -0.3], [0.12, -0.3], [0.24, -0.1], [0.24, 0.4]], '#ffffff'); box(c, 0, -0.36, 0.26, 0.12, 0.03, '#3a86d8'); c.fillStyle = '#7fc2f5'; c.fillRect(-0.225, 0.04, 0.45, 0.2); shine(c, -0.12, -0.05, 0.05); },
  co: (c) => { box(c, 0, 0, 0.74, 0.56, 0.05, '#5d341c'); for (const x of [-0.24, 0, 0.24]) for (const y of [-0.13, 0.13]) box(c, x, y, 0.19, 0.2, 0.03, '#7d4a2a', null); },
  po: (c) => { blob(c, 0, 0.02, 0.4, 0.29, '#c99a5b', -0.35); for (const [x, y] of [[-0.18, 0.06], [0.05, -0.08], [0.18, 0.02], [0, 0.15]]) blob(c, x, y, 0.03, 0.02, '#8d6330', 0, null); shine(c, -0.12, -0.12); },
  ca: (c) => at(c, 0, 0, 1, 0.75, (k) => { leaf(k, -0.05, -0.24, 0.34, -0.35); leaf(k, 0.05, -0.24, 0.34, 0.35); shape(k, [[-0.17, -0.24], [0, -0.34, 0.17, -0.24], [0.1, 0.25, 0, 0.5], [-0.1, 0.25, -0.17, -0.24]], '#f5872a'); line(k, -0.08, -0.05, 0.02, -0.05, '#c95f0e', 0.03); line(k, 0, 0.12, 0.07, 0.12, '#c95f0e', 0.03); }),
  ku: (c) => { shape(c, [[-0.46, 0.12], [-0.3, -0.26, 0.05, -0.24], [0.4, -0.2, 0.46, -0.1], [0.3, 0.3, -0.02, 0.28], [-0.3, 0.3, -0.46, 0.12]], '#a8405f'); line(c, -0.2, -0.05, -0.08, -0.07, '#7d2742', 0.03); line(c, 0.1, 0.1, 0.22, 0.05, '#7d2742', 0.03); shine(c, 0, -0.13); },
  fi: (c) => { shape(c, [[0.2, 0], [0.46, -0.24], [0.42, 0], [0.46, 0.24]], '#4b93c9'); shape(c, [[-0.46, 0.02], [-0.2, -0.3, 0.26, 0], [-0.2, 0.32, -0.46, 0.02]], '#6fb7e6'); shape(c, [[-0.36, 0.08], [-0.15, 0.24, 0.18, 0.04]], '#d8effb', null); blob(c, -0.28, -0.04, 0.04, 0.04, '#1c2b3a', 0, null); },
  st: (c) => { shape(c, [[0, 0.42], [-0.46, 0.08, -0.3, -0.2], [0, -0.34, 0.3, -0.2], [0.46, 0.08, 0, 0.42]], '#e8324a'); for (const [x, y] of [[-0.14, -0.05], [0.12, -0.06], [0, 0.08], [-0.08, 0.2], [0.12, 0.14]]) blob(c, x, y, 0.024, 0.036, '#ffe08a', 0, null); for (let i = 0; i < 5; i++) leaf(c, 0, -0.24, 0.24, -1.6 + i * 0.8); },
  ba: (c) => { shape(c, [[-0.36, -0.28], [-0.3, 0.2, 0.34, 0.12], [0.42, 0.1, 0.4, 0.2], [0.05, 0.5, -0.32, 0.18], [-0.48, 0, -0.44, -0.28]], '#ffd93b'); blob(c, -0.4, -0.3, 0.05, 0.05, '#7a5a1c', 0, null); blob(c, 0.4, 0.15, 0.045, 0.045, '#7a5a1c', 0, null); },
  pi: (c) => { for (const t of [-0.7, -0.35, 0, 0.35, 0.7]) leaf(c, 0, -0.14, 0.42, t, '#3f9b45'); blob(c, 0, 0.14, 0.27, 0.32, '#f2b233'); for (const [x, y] of [[-0.12, 0], [0.12, 0], [0, 0.12], [-0.13, 0.24], [0.13, 0.24]]) shape(c, [[x, y - 0.05], [x + 0.05, y], [x, y + 0.05], [x - 0.05, y]], '#c77f12', null); },
  ri: (c) => { shape(c, [[-0.3, 0.38], [-0.4, 0, -0.18, -0.2], [0.18, -0.2], [0.4, 0, 0.3, 0.38]], '#efe6d2'); box(c, 0, -0.22, 0.42, 0.1, 0.04, '#d64545'); for (const [x, y] of [[-0.1, 0.05], [0.06, 0], [0.12, 0.16], [-0.06, 0.2], [0.02, 0.12]]) blob(c, x, y, 0.055, 0.028, '#ffffff', x * 4, 'rgba(60,30,20,.25)'); },
  no: (c) => { box(c, 0, 0, 0.66, 0.62, 0.04, '#1f4a38'); for (const y of [-0.16, 0, 0.16]) line(c, -0.24, y, 0.24, y, '#2f6b50', 0.03); },
  du: (c) => { blob(c, 0, 0.06, 0.42, 0.3, '#e9cd97'); blob(c, 0, 0, 0.42, 0.3, '#fbe8c2'); blob(c, -0.1, -0.06, 0.14, 0.07, '#fff6e2', 0, null); },
  mu: (c) => { box(c, 0, 0.18, 0.24, 0.36, 0.09, '#f3e6cf'); shape(c, [[-0.4, 0.08], [-0.38, -0.36, 0, -0.36], [0.38, -0.36, 0.4, 0.08], [0, 0.18, -0.4, 0.08]], '#b98458'); blob(c, -0.12, -0.12, 0.07, 0.05, '#e0b98f', 0, null); blob(c, 0.13, -0.08, 0.05, 0.04, '#e0b98f', 0, null); },
  fl: (c) => { box(c, 0, 0.06, 0.56, 0.62, 0.07, '#f7f2e6'); box(c, 0, -0.27, 0.6, 0.12, 0.05, '#e0d4b8'); for (const s of [-1, 1]) for (const y of [0, 0.12, 0.24]) blob(c, s * 0.06, y, 0.08, 0.04, '#d9a13b', s * 0.7, null); line(c, 0, -0.08, 0, 0.32, '#b57f1f', 0.025); },
  eg: (c) => { blob(c, 0.14, 0.06, 0.2, 0.26, '#f2d3b0', 0.2); blob(c, -0.13, 0.08, 0.22, 0.28, '#fff4e4', -0.15); shine(c, -0.18, -0.06); },
  ki: (c) => { blob(c, 0, 0, 0.36, 0.3, '#8a6a3c'); blob(c, 0.32, -0.02, 0.04, 0.05, '#5e4522', 0, null); for (const [x, y] of [[-0.14, -0.06], [0, 0.08], [0.1, -0.1], [-0.06, -0.16]]) line(c, x, y, x + 0.05, y + 0.03, '#b08f5a', 0.02); shine(c, -0.12, -0.12); },
  bc: mix('#6d3f22'), bk: mix('#eeb06a', '#f07818'), bp: mix('#fbe6a8'), bm: mix('#fffdf6'),
  xx: (c) => { blob(c, 0, 0.12, 0.38, 0.22, '#2c2624'); blob(c, -0.12, -0.02, 0.2, 0.17, '#3d3532'); blob(c, 0.14, 0, 0.18, 0.15, '#4a403c'); blob(c, 0.02, -0.06, 0.05, 0.03, '#f06a2a', 0, null); },
};
const patty: Draw = (c) => { blob(c, 0, 0.05, 0.4, 0.26, '#5e3018'); blob(c, 0, 0, 0.4, 0.25, '#8a4b28'); for (const x of [-0.16, 0, 0.16]) line(c, x - 0.05, 0.1, x + 0.05, -0.1, '#5e3018', 0.035); };
const shred: Draw = (c) => { shape(c, [[-0.4, 0.1], [-0.2, -0.3, 0, -0.1], [0.2, -0.34, 0.4, 0.02], [0.16, 0.36, 0, 0.2], [-0.2, 0.4, -0.4, 0.1]], '#7fce55'); line(c, -0.25, 0.08, 0.24, 0.02, '#d5f2b5', 0.04); };
const DONE: Record<string, Draw> = {
  'le+': (c) => pile(c, shred, 0.6), 'to+': (c) => pile(c, slice('#d9331f', '#f47a5e', '#ffe0a0'), 0.55), 'cu+': (c) => pile(c, slice('#3f9b45', '#d9f2bd', '#8cc56a'), 0.55),
  'ch+': (c) => { for (const [x, y, t] of [[-0.08, 0.08, 0.2], [0.08, -0.06, -0.15]]) at(c, x, y, 1, t, (k) => box(k, 0, 0, 0.52, 0.46, 0.03, '#ffcf3d')); blob(c, 0.02, -0.1, 0.05, 0.05, '#e6a312', 0, null); blob(c, 0.16, 0.04, 0.035, 0.035, '#e6a312', 0, null); },
  'on+': (c) => pile(c, (k) => { blob(k, 0, 0, 0.4, 0.4, '#c987c6'); blob(k, 0, 0, 0.27, 0.27, '#f3dcf1'); blob(k, 0, 0, 0.13, 0.13, '#d9a6d6'); }, 0.55),
  'co+': (c) => pile(c, cube('#8a5230', '#5d341c'), 0.55), 'po+': (c) => pile(c, (k) => box(k, 0, 0, 0.86, 0.26, 0.05, '#f7e3a2'), 0.55), 'ca+': (c) => pile(c, (k) => { blob(k, 0, 0, 0.4, 0.4, '#f5872a'); blob(k, 0, 0, 0.18, 0.18, '#ffb35e', 0, null); }, 0.5),
  'ku+': (c) => pile(c, cube('#f7b05c', '#a8405f'), 0.58), 'fi+': (c) => { for (const x of [-0.2, 0.02, 0.24]) at(c, x, 0.02, 1, 0.25, (k) => { box(k, 0, 0, 0.18, 0.54, 0.07, '#ff9d7a'); for (const y of [-0.14, 0, 0.14]) line(k, -0.06, y, 0.06, y - 0.05, '#ffd9c7', 0.03); }); },
  'st+': (c) => pile(c, (k) => { shape(k, [[0, 0.42], [-0.44, 0.02, -0.28, -0.26], [0, -0.38, 0.28, -0.26], [0.44, 0.02, 0, 0.42]], '#e8324a'); shape(k, [[0, 0.24], [-0.2, 0.02, -0.13, -0.13], [0, -0.2, 0.13, -0.13], [0.2, 0.02, 0, 0.24]], '#ffc2c6', null); }, 0.55),
  'ba+': (c) => pile(c, (k) => { blob(k, 0, 0, 0.38, 0.38, '#fff0b3'); blob(k, 0, 0, 0.12, 0.12, '#e6c86a', 0, null); }, 0.5), 'pi+': (c) => pile(c, (k) => shape(k, [[-0.36, 0.26], [0, -0.36], [0.36, 0.26]], '#ffd24a'), 0.6),
  'mu+': (c) => pile(c, (k) => { box(k, 0, 0.18, 0.18, 0.36, 0.06, '#fff4e0'); shape(k, [[-0.4, 0.06], [-0.34, -0.34, 0, -0.34], [0.34, -0.34, 0.4, 0.06]], '#e6cba3'); }, 0.55), 'ki+': (c) => pile(c, slice('#8a6a3c', '#8fce4a', '#25351a'), 0.55),
  'pa*': patty, 'fi*': (c) => { shape(c, [[-0.42, 0.06], [-0.24, -0.24, 0.1, -0.18], [0.4, -0.16, 0.42, 0.06], [0.24, 0.28, -0.08, 0.22], [-0.36, 0.26, -0.42, 0.06]], '#e39a3b'); for (const [x, y] of [[-0.2, 0], [0, -0.05], [0.18, 0.04], [0, 0.1]]) blob(c, x, y, 0.045, 0.03, '#f8c877', 0, null); },
  'po*': (c) => { for (const [x, t] of [[-0.24, -0.2], [-0.1, 0.12], [0.03, -0.08], [0.16, 0.16], [0.28, 0.28]]) at(c, x, 0, 1, t, (k) => box(k, 0, 0, 0.11, 0.6, 0.03, '#f7c23c')); },
  'ri*': (c) => { shape(c, [[-0.4, 0.2], [-0.38, -0.26, 0, -0.26], [0.38, -0.26, 0.4, 0.2], [0, 0.34, -0.4, 0.2]], '#fffdf6'); for (const [x, y] of [[-0.18, 0.05], [0, -0.1], [0.16, 0.02], [0.04, 0.12], [-0.08, -0.02]]) blob(c, x, y, 0.05, 0.025, '#eadfc8', x * 5, null); },
};
const bowl = (inside: string, bits: string[], rim = '#f4f8ff', side = '#5aa7e0'): Draw => (c) => {
  shape(c, [[-0.44, -0.06], [-0.36, 0.4, 0, 0.4], [0.36, 0.4, 0.44, -0.06]], side);
  blob(c, 0, -0.06, 0.44, 0.19, rim);
  blob(c, 0, -0.05, 0.36, 0.14, inside, 0, null);
  bits.forEach((b, i) => blob(c, [-0.18, 0.02, 0.18, -0.04][i], [-0.06, -0.1, -0.03, 0.02][i], 0.07, 0.045, b, i, null));
};
const glass = (inside: string, fruit: Draw): Draw => (c) => { shape(c, [[-0.24, -0.26], [-0.16, 0.4], [0.16, 0.4], [0.24, -0.26]], '#e6f6ff'); shape(c, [[-0.2, -0.16], [-0.135, 0.36], [0.135, 0.36], [0.2, -0.16]], inside, null); line(c, 0.04, 0.1, 0.16, -0.48, '#e8324a', 0.05); at(c, -0.2, -0.26, 0.34, -0.2, fruit); };
const cake = (body: string, cream: string, top: string): Draw => (c) => { shape(c, [[-0.4, -0.06], [-0.4, 0.28], [0, 0.42, 0.4, 0.28], [0.4, -0.06]], body); shape(c, [[-0.4, 0.09], [0, 0.23, 0.4, 0.09], [0.4, 0.16], [0, 0.3, -0.4, 0.16]], cream, null); blob(c, 0, -0.06, 0.4, 0.18, cream); for (const [x, y] of [[-0.24, -0.08], [0, -0.17], [0.24, -0.08], [0, 0.01]]) blob(c, x, y, 0.065, 0.06, top); };
const pizza = (bits: Draw): Draw => (c) => { blob(c, 0, 0, 0.45, 0.4, '#d9943f'); blob(c, 0, 0, 0.37, 0.32, '#e8502c', 0, null); blob(c, 0, 0, 0.33, 0.28, '#ffd35c', 0, null); for (const [x, y] of [[-0.16, -0.1], [0.14, -0.12], [0.02, 0.06], [-0.18, 0.12], [0.2, 0.1]]) at(c, x, y, 0.2, x * 6, bits); line(c, -0.37, 0, 0.37, 0, '#c98a35', 0.02); line(c, 0, -0.33, 0, 0.33, '#c98a35', 0.02); };
const DISH: Record<string, Draw> = {
  TS: bowl('#e8502c', ['#ff8f6b', '#6cc24a', '#ff8f6b']), KS: bowl('#f29a38', ['#ffd08a', '#fff4dc', '#ffd08a'], '#fff7ea', '#a8405f'), SW: bowl('#a4652f', ['#f5872a', '#f7e3a2', '#f5872a', '#8bc65a'], '#f8efe0', '#6c8f4e'),
  HC: (c) => { c.beginPath(); c.arc(0.3, 0.08, 0.15, 0, 7); stroke(c, '#d94f4f', 0.08); shape(c, [[-0.32, -0.16], [-0.28, 0.38], [0.2, 0.38], [0.24, -0.16]], '#ee6a5f'); blob(c, -0.04, -0.16, 0.28, 0.11, '#fff'); blob(c, -0.04, -0.15, 0.22, 0.08, '#6d3f22', 0, null); for (const [x, y] of [[-0.14, -0.19], [0.03, -0.2], [-0.05, -0.12]]) box(c, x, y, 0.11, 0.08, 0.03, '#fff6f2'); },
  TO: (c) => { shape(c, [[-0.44, 0.2], [0, -0.3], [0.44, 0.2]], '#e0a04c'); shape(c, [[-0.44, 0.2], [0.44, 0.2], [0.44, 0.27], [0.2, 0.36, 0.1, 0.27], [-0.44, 0.27]], '#ffcf3d'); shape(c, [[-0.44, 0.27], [0.44, 0.27], [0.4, 0.36], [-0.4, 0.36]], '#c98237'); for (const x of [-0.12, 0.02, 0.16]) line(c, x - 0.06, 0.1, x + 0.02, -0.06, '#a8692a', 0.04); },
  PC: (c) => { for (const y of [0.22, 0.12, 0.02]) { blob(c, 0, y, 0.4, 0.17, '#d98a35'); blob(c, 0, y - 0.04, 0.4, 0.16, '#f5c877'); } shape(c, [[-0.2, -0.06], [0, -0.16, 0.2, -0.04], [0.3, 0.02, 0.26, 0.2], [0.2, 0.1, 0.1, 0.06], [-0.05, 0.12, -0.2, -0.06]], '#b85f12', null); },
  SM: glass('#f0708f', RAW.st), PS: glass('#ffd86b', RAW.pi), PZ: pizza(slice('#d9331f', '#f47a5e', '#ffe0a0')), PM: pizza((k) => { box(k, 0, 0.18, 0.18, 0.36, 0.06, '#fff4e0'); shape(k, [[-0.4, 0.06], [-0.34, -0.34, 0, -0.34], [0.34, -0.34, 0.4, 0.06]], '#c79a68'); }),
  CC: cake('#5d341c', '#8a5230', '#e8324a'), KC: cake('#d98a3d', '#fff6e0', '#f5872a'),
  PV: (c) => { shape(c, [[-0.44, 0.24], [-0.48, -0.02, -0.3, -0.04], [0, -0.14, 0.3, -0.04], [0.48, -0.02, 0.44, 0.24], [0, 0.4, -0.44, 0.24]], '#fff8ea'); blob(c, 0, -0.04, 0.33, 0.13, '#ffffff'); for (const x of [-0.3, -0.1, 0.12, 0.31]) line(c, x, 0.06, x, 0.24, '#ead9bd', 0.03); },
};
const plate: Draw = (c) => { blob(c, 0, 0.06, 0.49, 0.36, '#b8c8dc'); blob(c, 0, 0.02, 0.49, 0.36, '#ffffff'); blob(c, 0, 0.02, 0.35, 0.25, '#eaf2fb', 0, 'rgba(90,120,160,.35)'); };
const thing = (tok: string): Draw => DISH[tok] ?? DONE[tok] ?? RAW[tok] ?? RAW.xx;

function meal(c: Ctx, on: string[]) {
  plate(c);
  const has = (t: string) => on.includes(t);
  if (has('bu')) {
    // A burger, built up in the right order whatever went on first.
    box(c, 0, 0.18, 0.66, 0.15, 0.07, '#f4c67c');
    let y = 0.09;
    for (const t of ['pa*', 'fi*', 'ch+', 'le+']) {
      if (!has(t)) continue;
      const [fill, h, w] = { 'pa*': ['#7a4122', 0.13, 0.68], 'fi*': ['#e39a3b', 0.13, 0.7], 'ch+': ['#ffcf3d', 0.06, 0.72], 'le+': ['#6cc24a', 0.08, 0.74] }[t] as [string, number, number];
      box(c, 0, y, w, h, h / 2, fill);
      y -= h * 0.8;
    }
    shape(c, [[-0.34, y + 0.03], [-0.34, y - 0.32, 0, y - 0.32], [0.34, y - 0.32, 0.34, y + 0.03]], '#e8a24a');
    for (const x of [-0.14, 0.02, 0.15]) blob(c, x, y - 0.12 - (x ? 0 : 0.03), 0.03, 0.02, '#fff3d4', 0.3, null);
    return;
  }
  if (has('no') && has('ri*')) {
    const mid = on.find((t) => t !== 'no' && t !== 'ri*');
    for (const [x, y] of [[-0.2, 0.08], [0.2, 0.08], [0, -0.1]]) {
      blob(c, x, y + 0.05, 0.19, 0.16, '#153628');
      blob(c, x, y, 0.19, 0.15, '#1f4a38');
      blob(c, x, y, 0.155, 0.12, '#fffdf6', 0, null);
      if (mid) blob(c, x, y, 0.075, 0.06, mid === 'fi+' ? '#ff9d7a' : '#7cc56a');
    }
    return;
  }
  const dish = on.find((t) => DISH[t]);
  const rest = on.filter((t) => t !== dish);
  if (dish) {
    at(c, 0, -0.04, 0.86, 0, DISH[dish]);
    rest.forEach((t, i) => at(c, rest.length > 1 ? (i ? 0.13 : -0.13) : 0, dish === 'PC' ? -0.16 : -0.13, 0.36, 0, thing(t)));
    return;
  }
  const spots = rest.length === 1 ? [[0, -0.02]] : rest.length === 2 ? [[-0.17, 0], [0.17, 0]] : [[-0.18, 0.08], [0.18, 0.08], [0, -0.13]];
  rest.forEach((t, i) => at(c, spots[i]?.[0] ?? 0, spots[i]?.[1] ?? 0, rest.length === 1 ? 0.7 : 0.54, 0, thing(t)));
}
const dirty: Draw = (c) => { plate(c); blob(c, -0.08, 0.02, 0.14, 0.08, '#c98a4a', 0.3, null); blob(c, 0.14, 0.06, 0.06, 0.04, '#d9331f', 0, null); };

/** Little pictures of what to do, for the order tickets. */
export const SYMBOLS: Record<string, Draw> = {
  chop: (c) => { box(c, 0, 0.26, 0.86, 0.16, 0.06, '#c98a4a'); at(c, 0, -0.06, 1, -0.35, (k) => { shape(k, [[-0.42, -0.04], [0.14, -0.14], [0.14, 0.08], [-0.2, 0.12, -0.42, -0.04]], '#dfe8f2'); box(k, 0.3, -0.03, 0.32, 0.12, 0.05, '#4b5a78'); }); },
  S: (c) => { box(c, 0.36, 0, 0.36, 0.1, 0.05, '#3b4256'); blob(c, -0.08, 0, 0.36, 0.3, '#3b4256'); blob(c, -0.08, -0.02, 0.28, 0.22, '#5b647c', 0, null); },
  O: (c) => { box(c, 0, 0.1, 0.66, 0.48, 0.1, '#7a8bab'); blob(c, 0, -0.14, 0.33, 0.12, '#b9c6de'); box(c, -0.4, 0, 0.12, 0.1, 0.04, '#3b4256'); box(c, 0.4, 0, 0.12, 0.1, 0.04, '#3b4256'); },
  V: (c) => { box(c, 0, 0, 0.8, 0.76, 0.08, '#e06a4c'); box(c, 0, 0.1, 0.58, 0.38, 0.05, '#4a2320'); blob(c, 0, 0.2, 0.2, 0.08, '#ffb03b', 0, null); for (const x of [-0.2, 0, 0.2]) blob(c, x, -0.25, 0.05, 0.05, '#ffe3b8', 0, null); },
  M: (c) => { shape(c, [[-0.36, 0], [-0.3, 0.38, 0, 0.38], [0.3, 0.38, 0.36, 0]], '#8fc7e8'); blob(c, 0, 0, 0.36, 0.12, '#d9effa'); box(c, 0, -0.32, 0.6, 0.18, 0.08, '#e86a92'); line(c, 0, -0.22, 0, 0.02, '#7a8bab', 0.06); },
};

export function drawFood(c: Ctx, item: string) {
  if (item === '@!') dirty(c);
  else if (isPlate(item)) meal(c, onPlate(item));
  else if (SYMBOLS[item]) SYMBOLS[item](c);
  else thing(item)(c);
}
const kept = new Map<string, HTMLCanvasElement>();
/** A sharp copy of a food, `px` real pixels across (with a little room round it). */
export function sprite(item: string, px: number): HTMLCanvasElement {
  const size = Math.max(8, Math.ceil(px / 4) * 4);
  const key = `${item}|${size}`;
  const had = kept.get(key);
  if (had) return had;
  if (kept.size > 500) kept.clear();
  const el = document.createElement('canvas');
  el.width = el.height = Math.ceil(size * 1.2);
  const c = el.getContext('2d');
  if (c) {
    c.translate(el.width / 2, el.height / 2);
    c.scale(size, size);
    drawFood(c, item);
  }
  kept.set(key, el);
  return el;
}
export function put(c: Ctx, item: string, x: number, y: number, size: number, sharp: number) {
  const s = sprite(item, size * sharp);
  const w = size * 1.2;
  c.drawImage(s, x - w / 2, y - w / 2, w, w);
}
