/**
 * Penalty Shootout's players, drawn in code: 20 animals, 10 shirts, 8 balls. `drawPlayer` draws one standing on (0, 0), about
 * 190 units tall, from a pose; `drawHead` is the big face on the rival's card and the changing room.
 */
import { ANIMALS, type Animal } from '../../../../shared/penalty/config';

const INK = '#2b2233';
type Ctx = CanvasRenderingContext2D;

interface Look {
  fur: string;
  shade: string;
  muzzle: string;
  ears: 'round' | 'point' | 'long' | 'flop' | 'tuft' | 'side' | 'big' | 'eyes' | 'none';
  nose: 'dot' | 'pig' | 'beak' | 'bill' | 'wide' | 'big';
  extra?: 'wool' | 'patches' | 'mane' | 'stripes' | 'spikes' | 'spots' | 'dragon' | 'mask' | 'owl' | 'whiskers' | 'fox';
}
const LOOKS: Record<Animal, Look> = {
  dog: { fur: '#b9793f', shade: '#7d4a22', muzzle: '#f6dfc0', ears: 'flop', nose: 'big' },
  cat: { fur: '#f39a3a', shade: '#cf6f1c', muzzle: '#fff1dc', ears: 'point', nose: 'dot', extra: 'whiskers' },
  rabbit: { fur: '#e9e4ea', shade: '#f2a9bd', muzzle: '#ffffff', ears: 'long', nose: 'dot', extra: 'whiskers' },
  bear: { fur: '#8a5a35', shade: '#6a4125', muzzle: '#d9ae80', ears: 'round', nose: 'big' },
  fox: { fur: '#ee6c2c', shade: '#4a2a22', muzzle: '#fff4e6', ears: 'point', nose: 'big', extra: 'fox' },
  panda: { fur: '#fbfbfb', shade: '#2f2d38', muzzle: '#ffffff', ears: 'round', nose: 'big', extra: 'patches' },
  sheep: { fur: '#54424a', shade: '#54424a', muzzle: '#6d5761', ears: 'side', nose: 'dot', extra: 'wool' },
  frog: { fur: '#6cc04a', shade: '#4a9a31', muzzle: '#c9ec9d', ears: 'eyes', nose: 'wide' },
  koala: { fur: '#9aa3b2', shade: '#f0c4cc', muzzle: '#c4cad4', ears: 'big', nose: 'big' },
  penguin: { fur: '#32405e', shade: '#32405e', muzzle: '#ffffff', ears: 'none', nose: 'beak', extra: 'mask' },
  pig: { fur: '#f7a8b8', shade: '#e27f95', muzzle: '#fcc6d1', ears: 'point', nose: 'pig' },
  monkey: { fur: '#7a4b2c', shade: '#f0c49a', muzzle: '#f0c49a', ears: 'big', nose: 'dot', extra: 'mask' },
  lion: { fur: '#f3b73f', shade: '#e39a22', muzzle: '#fff0cf', ears: 'round', nose: 'big', extra: 'mane' },
  mouse: { fur: '#b4b0c0', shade: '#f3b3c2', muzzle: '#e8e5ee', ears: 'big', nose: 'dot', extra: 'whiskers' },
  cow: { fur: '#fbf6ee', shade: '#3f3340', muzzle: '#f7b9b9', ears: 'side', nose: 'pig', extra: 'spots' },
  owl: { fur: '#94693f', shade: '#6d4a2a', muzzle: '#f3dcb4', ears: 'tuft', nose: 'beak', extra: 'owl' },
  duck: { fur: '#ffd93b', shade: '#f0bd1c', muzzle: '#ffd93b', ears: 'none', nose: 'bill' },
  tiger: { fur: '#f58d2a', shade: '#2f2430', muzzle: '#fff4e4', ears: 'round', nose: 'dot', extra: 'stripes' },
  hedgehog: { fur: '#e9c39c', shade: '#6d4d3a', muzzle: '#f7e0c6', ears: 'none', nose: 'big', extra: 'spikes' },
  dragon: { fur: '#8c5bd6', shade: '#ffb52e', muzzle: '#c9a8f5', ears: 'none', nose: 'wide', extra: 'dragon' },
};

const SHIRTS: readonly [string, string, ('plain' | 'stripes' | 'rainbow' | 'stars')?][] = [
  ['#e23b3b', '#ffffff'], ['#2f7de1', '#ffffff'], ['#23a559', '#ffffff'], ['#f7b617', '#5a3300'], ['#8b46d8', '#ffffff'],
  ['#ffffff', '#262430', 'stripes'], ['#f47a1f', '#ffffff'], ['#f267a8', '#ffffff'], ['#ff4f4f', '#ffffff', 'rainbow'], ['#23306e', '#ffd84a', 'stars'],
];
export const shirtColour = (n: number) => SHIRTS[n]?.[0] ?? '#e23b3b';

const line = (c: Ctx, w = 4) => { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; };
const blob = (c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, w = 4, rot = 0) => {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
  if (w) { line(c, w); c.stroke(); }
};
const shape = (c: Ctx, points: readonly number[], fill: string, w = 4) => {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 4) c.quadraticCurveTo(points[i], points[i + 1], points[i + 2], points[i + 3]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (w) { line(c, w); c.stroke(); }
};
const both = (c: Ctx, draw: () => void) => {
  for (const s of [-1, 1]) { c.save(); c.scale(s, 1); draw(); c.restore(); }
};

export type Mood = 'ready' | 'happy' | 'sad' | 'wow';

/** A head centred on (0, 0), about 90 wide. `look`: where the eyes go, -1 to 1. */
export function drawHead(c: Ctx, animal: number, o: { back?: boolean; look?: number; mood?: Mood; blink?: boolean } = {}) {
  const a = LOOKS[ANIMALS[animal] ?? 'dog'];
  const { back = false, look = 0, mood = 'ready', blink = false } = o;
  // Behind the head.
  if (a.extra === 'mane') for (let i = 0; i < 14; i++) blob(c, Math.cos((i / 14) * 6.283) * 44, Math.sin((i / 14) * 6.283) * 42, 17, 17, '#b8601d', 4);
  if (a.extra === 'spikes') {
    c.beginPath();
    for (let i = 0; i <= 26; i++) {
      const t = Math.PI * (0.88 + (i / 26) * 1.24);
      const r = i % 2 ? 66 : 48;
      c.lineTo(Math.cos(t) * r, Math.sin(t) * r + 4);
    }
    c.closePath();
    c.fillStyle = a.shade;
    c.fill();
    line(c);
    c.stroke();
  }
  if (a.extra === 'dragon') both(c, () => shape(c, [18, -34, 26, -62, 42, -66, 40, -46, 34, -24], a.shade));
  switch (a.ears) {
    case 'round': both(c, () => { blob(c, 32, -32, 15, 15, a.extra === 'patches' ? a.shade : a.fur); if (!back && a.extra !== 'patches') blob(c, 32, -31, 7, 7, a.muzzle, 0); }); break;
    case 'point': both(c, () => { shape(c, [12, -36, 28, -58, 40, -62, 48, -40, 42, -16], a.fur); if (!back) shape(c, [24, -36, 32, -48, 37, -50, 40, -36, 37, -26], a.extra === 'fox' ? a.shade : '#f8a9b4', 0); }); break;
    case 'long': both(c, () => { blob(c, 20, -66, 12, 34, a.fur, 4, 0.15); if (!back) blob(c, 20, -64, 5, 24, a.shade, 0, 0.15); }); break;
    case 'big': both(c, () => { blob(c, 44, -18, 21, 21, a.fur); if (!back) blob(c, 44, -17, 12, 12, a.shade, 0); }); break;
    case 'side': both(c, () => blob(c, 48, -10, 17, 9, a.extra === 'spots' ? a.shade : a.fur, 4, 0.35)); break;
    case 'tuft': both(c, () => shape(c, [10, -36, 30, -50, 42, -62, 46, -36, 40, -14], a.shade)); break;
    case 'eyes': both(c, () => blob(c, 21, -36, 17, 17, a.fur)); break;
    default:
  }
  if (a.extra === 'spots') both(c, () => shape(c, [16, -38, 18, -56, 27, -60, 30, -46, 30, -32], '#efe0b8'));
  blob(c, 0, 0, 45, 41, a.fur);
  c.save();
  c.beginPath();
  c.ellipse(0, 0, 43, 39, 0, 0, Math.PI * 2);
  c.clip();
  if (a.extra === 'stripes') both(c, () => { for (const [x, y] of [[44, -8], [46, 8], [40, -22]]) shape(c, [x + 6, y - 6, x - 10, y - 2, x - 17, y, x - 8, y + 5, x + 6, y + 5], a.shade, 0); });
  if (a.extra === 'stripes') for (const x of [-9, 0, 9]) shape(c, [x - 3, -44, x - 1, -28, x, -24, x + 2, -30, x + 4, -44], a.shade, 0);
  if (a.extra === 'spots') blob(c, 26, -14, 20, 18, a.shade, 0);
  if (back) {
    blob(c, 0, 52, 60, 30, 'rgb(43 34 51 / 14%)', 0);
  } else {
    if (a.extra === 'mask') { both(c, () => blob(c, 15, -2, 20, 22, a.muzzle, 0)); blob(c, 0, 20, 32, 20, a.muzzle, 0); }
    if (a.extra === 'fox') both(c, () => blob(c, 34, 20, 26, 22, a.muzzle, 0));
    if (a.extra === 'owl') both(c, () => blob(c, 17, -4, 20, 20, a.muzzle, 0));
  }
  c.restore();
  if (a.extra === 'spikes') shape(c, [-40, -14, -26, -50, 0, -34, 26, -50, 40, -14, 20, -24, 0, -20, -20, -24, -40, -14], a.shade, back ? 4 : 3);
  if (a.extra === 'spikes' && back) blob(c, 0, -2, 44, 40, a.shade);
  if (a.extra === 'wool') for (const [x, y, r] of [[-30, -28, 16], [-12, -40, 18], [12, -40, 18], [30, -28, 16], [0, -30, 17], ...(back ? [[-26, 0, 20], [26, 0, 20], [0, 0, 24], [-14, 22, 18], [14, 22, 18]] : [])]) blob(c, x, y, r, r, '#fdf8ef', 3.5);
  if (a.extra === 'dragon') for (const [x, y, h] of [[-1, -40, 18]]) shape(c, [x - 9, y, x - 2, y - h, x + 1, y - h - 4, x + 6, y - 8, x + 10, y], a.shade);
  if (a.ears === 'flop') both(c, () => blob(c, 43, 2, 12, 25, a.shade, 4, -0.22));
  if (back) return;

  // The face.
  const wide = a.nose === 'bill' || a.nose === 'wide';
  if (!wide && a.nose !== 'beak' && a.nose !== 'pig') blob(c, 0, 17, 23, 16, a.muzzle, 0);
  const eyeY = a.ears === 'eyes' ? -36 : -6;
  const eyeX = a.ears === 'eyes' ? 21 : 17;
  both(c, () => { if (a.extra === 'patches') blob(c, 18, -5, 14, 16, a.shade, 0, 0.4); });
  for (const s of [-1, 1]) {
    const x = s * eyeX;
    if (mood === 'happy' || blink) {
      line(c, 4.5);
      c.beginPath();
      if (a.extra === 'patches') c.strokeStyle = '#fff';
      if (blink && mood !== 'happy') { c.moveTo(x - 8, eyeY); c.lineTo(x + 8, eyeY); } else c.arc(x, eyeY + 4, 9, Math.PI * 1.1, Math.PI * 1.9);
      c.stroke();
      continue;
    }
    const big = mood === 'wow' ? 12.5 : 11;
    blob(c, x, eyeY, big, big + 1.5, '#fff', 3);
    blob(c, x + look * 6, eyeY + (look === 0 && mood === 'sad' ? 4 : 1), mood === 'wow' ? 5 : 6.5, mood === 'wow' ? 5 : 7, INK, 0);
    blob(c, x + look * 6 + 2, eyeY - 2, 2.2, 2.2, '#fff', 0);
    if (mood === 'sad') { line(c, 3.5); c.beginPath(); c.moveTo(x - s * 9, eyeY - 17); c.lineTo(x + s * 8, eyeY - 12); c.stroke(); }
  }
  if (a.nose === 'beak') shape(c, [-11, 7, 0, 0, 11, 7, 6, 20, 0, 23, -6, 20, -11, 7], '#f6a21b', 3.5);
  else if (a.nose === 'bill') { blob(c, 0, 18, 25, 11, '#f58a1e', 3.5); line(c, 3); c.beginPath(); c.moveTo(-22, 19); c.quadraticCurveTo(0, mood === 'sad' ? 13 : 27, 22, 19); c.stroke(); } else if (a.nose === 'pig') { blob(c, 0, 14, 17, 12, a.extra === 'spots' ? a.muzzle : a.shade, 3.5); both(c, () => blob(c, 6, 14, 2.6, 4, INK, 0)); } else if (a.nose === 'big') blob(c, 0, 9, 9, 6.5, INK, 0);
  else if (a.nose === 'dot') blob(c, 0, 9, 5.5, 4, '#e2607c', 2.5);
  else both(c, () => blob(c, 5, 6, 2, 2, INK, 0));
  if (a.nose !== 'beak' && a.nose !== 'bill') {
    const y = a.nose === 'pig' ? 30 : 20;
    line(c, 3.5);
    c.beginPath();
    if (mood === 'happy') { c.arc(0, y - 1, 10, 0.1, Math.PI - 0.1); c.closePath(); c.fillStyle = '#c33a4c'; c.fill(); } else if (mood === 'wow') { c.ellipse(0, y + 4, 6, 8, 0, 0, 7); c.fillStyle = '#7b2436'; c.fill(); } else if (mood === 'sad') c.arc(0, y + 9, 9, Math.PI * 1.15, Math.PI * 1.85);
    else c.arc(0, y - 3, wide ? 17 : 9, 0.25, Math.PI - 0.25);
    c.stroke();
  }
  if (a.extra === 'whiskers') both(c, () => { line(c, 2); for (const d of [-4, 5]) { c.beginPath(); c.moveTo(26, 14 + d * 0.5); c.lineTo(48, 12 + d * 1.6); c.stroke(); } });
}

export interface Pose {
  x: number;
  y: number;
  /** Turned, in radians, about the feet. */
  rot?: number;
  /** Squashed (below 1) or stretched. */
  tall?: number;
  /** Hands and feet, from the feet's middle: [x, y]. */
  l: readonly [number, number];
  r: readonly [number, number];
  fl?: readonly [number, number];
  fr?: readonly [number, number];
  head?: number;
  back?: boolean;
  gloves?: 0 | 1 | 2;
  look?: number;
  mood?: Mood;
  blink?: boolean;
  shadow?: boolean;
}

function glove(c: Ctx, x: number, y: number, size: number, turn: number) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(size, size);
  for (const [fx, fy] of [[-9, -13], [-3, -17], [4, -17], [10, -12]]) blob(c, fx, fy, 5, 9, '#ffd23c', 3 / size);
  blob(c, 13, -1, 5, 8, '#ffd23c', 3 / size, 0.9);
  blob(c, 0, 0, 14, 13, '#ffd23c', 3 / size);
  blob(c, 0, -1, 8, 7, '#ff8a1e', 0);
  c.restore();
}

export function drawPlayer(c: Ctx, animal: number, shirt: number, p: Pose, scale = 1) {
  const a = LOOKS[ANIMALS[animal] ?? 'dog'];
  const [main, trim, kind] = SHIRTS[shirt] ?? SHIRTS[0];
  if (p.shadow !== false) {
    const high = Math.max(0, -p.y);
    c.fillStyle = 'rgb(20 40 25 / 28%)';
    c.beginPath();
    c.ellipse(p.x, 2, Math.max(12, 46 - high * 0.12) * scale, 9 * scale, 0, 0, 7);
    c.fill();
  }
  c.save();
  c.translate(p.x, p.y);
  c.rotate(p.rot ?? 0);
  c.scale(scale, scale * (p.tall ?? 1));
  const { fur } = a;
  const [flx, fly] = p.fl ?? [-17, 0];
  const [frx, fry] = p.fr ?? [17, 0];
  const limb = (x0: number, y0: number, x1: number, y1: number, w: number, colour: string, bend = 0) => {
    const mx = (x0 + x1) / 2 + bend * (y1 - y0) * 0.2;
    const my = (y0 + y1) / 2 - Math.abs(bend) * 6;
    for (const [width, style] of [[w + 7, INK], [w, colour]] as const) {
      c.strokeStyle = style;
      c.lineWidth = width;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x0, y0);
      c.quadraticCurveTo(mx, my, x1, y1);
      c.stroke();
    }
  };
  const foot = (x: number, y: number, s: number) => blob(c, x + s * 3, y - 6, 15, 8.5, '#f4f4f8', 3.5);
  limb(-13, -46, flx, fly - 10, 11, fur);
  limb(13, -46, frx, fry - 10, 11, fur);
  foot(flx, fly, -1);
  foot(frx, fry, 1);
  const arms = () => {
    limb(-27, -84, p.l[0], p.l[1], 11, fur, -0.6);
    limb(27, -84, p.r[0], p.r[1], 11, fur, 0.6);
    // Sleeves over the tops of the arms.
    for (const [s, h] of [[-1, p.l], [1, p.r]] as const) {
      const d = Math.hypot(h[0] - s * 27, h[1] + 84) || 1;
      limb(s * 25, -84, s * 27 + ((h[0] - s * 27) / d) * 14, -84 + ((h[1] + 84) / d) * 14, 14, main);
    }
  };
  if (p.back) arms();
  // Shorts and shirt.
  shape(c, [-29, -58, -31, -34, -27, -32, -14, -29, -2, -32, 0, -40, 2, -32, 14, -29, 27, -32, 31, -34, 29, -58], trim === '#ffffff' ? '#ffffff' : trim, 4);
  const body = [-28, -88, -20, -99, 0, -99, 20, -99, 28, -88, 34, -66, 30, -49, 0, -42, -30, -49, -34, -66, -28, -88];
  shape(c, body, main, 0);
  c.save();
  c.beginPath();
  c.moveTo(body[0], body[1]);
  for (let i = 2; i < body.length; i += 4) c.quadraticCurveTo(body[i], body[i + 1], body[i + 2], body[i + 3]);
  c.clip();
  if (kind === 'stripes') for (const x of [-24, -8, 8, 24]) { c.fillStyle = trim; c.fillRect(x - 4, -100, 8, 60); }
  if (kind === 'rainbow') ['#ff4f4f', '#ff9d2e', '#ffe14a', '#3fc868', '#3b8df0', '#9a58e8'].forEach((f, i) => { c.fillStyle = f; c.fillRect(-36, -100 + i * 9.5, 72, 10); });
  if (kind === 'stars') for (const [x, y] of [[-16, -82], [12, -88], [0, -66], [-20, -56], [20, -62]]) star(c, x, y, 6, trim);
  c.fillStyle = 'rgb(255 255 255 / 16%)';
  c.fillRect(-36, -100, 20, 60);
  c.restore();
  shape(c, body, 'transparent', 4);
  if (kind === undefined && p.back) star(c, 0, -72, 13, trim);
  if (kind === undefined && !p.back) star(c, 13, -78, 6, trim);
  // Arms right up go behind the head, so the face still shows.
  const up = !p.back && p.l[1] < -110 && p.r[1] < -110;
  if (up) arms();
  c.save();
  c.translate(0, -132);
  c.rotate(p.head ?? 0);
  drawHead(c, animal, { back: p.back, look: p.look, mood: p.mood, blink: p.blink });
  c.restore();
  if (!p.back && !up) arms();
  for (const [s, h] of [[-1, p.l], [1, p.r]] as const) {
    if (p.gloves) glove(c, h[0], h[1], p.gloves === 2 ? 2.7 : 1.05, Math.atan2(h[0] - s * 27, -(h[1] + 84)));
    else blob(c, h[0], h[1], 9, 9, a.fur, 3.5);
  }
  c.restore();
}

export function star(c: Ctx, x: number, y: number, r: number, fill: string) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const t = -Math.PI / 2 + (i * Math.PI) / 5;
    c.lineTo(x + Math.cos(t) * (i % 2 ? r * 0.45 : r), y + Math.sin(t) * (i % 2 ? r * 0.45 : r));
  }
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

/** A ball of radius r on (x, y), turned by `spin`. */
export function drawBall(c: Ctx, ball: number, x: number, y: number, r: number, spin: number) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.save();
  c.clip();
  c.rotate(spin);
  const fill = (colour: string) => { c.fillStyle = colour; c.fillRect(-r * 2, -r * 2, r * 4, r * 4); };
  const patches = (colour: string) => {
    c.fillStyle = colour;
    for (let i = 0; i < 6; i++) {
      const t = (i * Math.PI * 2) / 5;
      const [px, py] = i === 5 ? [0, 0] : [Math.cos(t) * r * 0.95, Math.sin(t) * r * 0.95];
      c.beginPath();
      for (let j = 0; j < 5; j++) c.lineTo(px + Math.cos(t + j * 1.2566) * r * 0.36, py + Math.sin(t + j * 1.2566) * r * 0.36);
      c.fill();
    }
  };
  if (ball === 1) { fill('#ffd83a'); patches('#f0851c'); } else if (ball === 2) { fill('#dff4ff'); patches('#1c7fd0'); } else if (ball === 3) {
    fill('#ff5566');
    c.fillStyle = '#3b2230';
    for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(Math.cos(i * 2.4) * r * 0.5, Math.sin(i * 2.4) * r * 0.5, r * 0.07, r * 0.13, i, 0, 7); c.fill(); }
    c.lineWidth = r * 0.42; c.strokeStyle = '#2fae52'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke();
    c.lineWidth = r * 0.1; c.strokeStyle = '#e9ffd8'; c.beginPath(); c.arc(0, 0, r * 0.76, 0, 7); c.stroke();
  } else if (ball === 4) {
    ['#ff5a5a', '#ffffff', '#ffd23c', '#ffffff', '#3b9cf0', '#ffffff'].forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3); c.fill(); });
  } else if (ball === 5) {
    fill('#7b4fd6');
    ['#f59bd0', '#ffd38a', '#9c7bf0'].forEach((f, i) => { c.fillStyle = f; c.fillRect(-r, -r * 0.6 + i * r * 0.5, r * 2, r * 0.2); });
  } else if (ball === 6) {
    fill('#b9c3dd');
    for (let i = -3; i < 4; i++) for (let j = -3; j < 4; j++) { c.fillStyle = ['#ff8ad8', '#8ae9ff', '#ffffff', '#fff08a'][(i * 3 + j + 40) % 4]; c.fillRect(i * r * 0.32 + 1, j * r * 0.32 + 1, r * 0.27, r * 0.27); }
  } else if (ball === 7) { fill('#ffd23c'); patches('#c98408'); } else { fill('#ffffff'); patches(INK); }
  c.restore();
  const shine = c.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.1);
  shine.addColorStop(0, 'rgb(255 255 255 / 55%)');
  shine.addColorStop(0.5, 'rgb(255 255 255 / 0%)');
  shine.addColorStop(1, 'rgb(20 10 40 / 32%)');
  c.fillStyle = shine;
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.fill();
  line(c, Math.max(2, r * 0.14));
  c.stroke();
  c.restore();
}
