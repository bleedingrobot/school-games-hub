/** Noodle, Bean and the rope, drawn (nothing to download). Sizes are the level's pixels: 32 to a tile, feet at 0, 0. */
import { ROPES } from '../../../shared/tied/save';
import type { Role } from '../../../shared/tied/types';

export interface Pose {
  /** 1 right, -1 left. */
  face: number;
  /** Steps taken, for the legs; 0 to 1 how fast. */
  walk: number;
  speed: number;
  air: boolean;
  vy: number;
  brace: boolean;
  /** Being pulled, or pulling: teeth together. */
  strain: boolean;
  happy: boolean;
  blink: boolean;
  /** Squash on landing (1) to stretch (-1). */
  squash: number;
}
export const STAND: Pose = { face: 1, walk: 0, speed: 0, air: false, vy: 0, brace: false, strain: false, happy: false, blink: false, squash: 0 };

export const HERO = [
  { body: '#2f8fe8', light: '#7cc4ff', dark: '#1a5aa8', line: '#12305c', w: 28, h: 60, tie: 30 },
  { body: '#f0483e', light: '#ff9a82', dark: '#b3261f', line: '#5c1512', w: 27, h: 28, tie: 13 },
] as const;

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

function pill(g: G, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

export function drawHero(g: G, role: Role, p: Pose) {
  const c = HERO[role];
  const { h } = c;
  const w = c.w;
  const wide = 1 + p.squash * 0.18;
  const tall = 1 - p.squash * 0.16;
  const lean = p.brace ? -p.face * 0.16 : p.air ? 0 : p.face * p.speed * 0.07;
  g.save();
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = c.line;
  // Legs.
  const leg = role ? 7 : 11;
  const swing = p.air ? (p.vy < 0 ? 0.5 : -0.4) : Math.sin(p.walk) * p.speed;
  for (const side of [-1, 1]) {
    const k = p.air ? swing * side : swing * side;
    const fx = side * w * 0.2 + k * w * 0.28 * p.face + (p.brace ? p.face * 6 : 0);
    const fy = p.air ? -2 - Math.abs(k) * 4 : -Math.max(0, Math.cos(p.walk) * side) * p.speed * 5;
    g.lineWidth = role ? 5 : 6;
    g.beginPath();
    g.moveTo(side * w * 0.18, -leg - 2);
    g.lineTo(fx, fy - 3);
    g.stroke();
    g.fillStyle = c.dark;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(fx + p.face * 2, fy - 3, role ? 5.5 : 6.5, 3.6, 0, 0, TAU);
    g.fill();
    g.stroke();
  }
  g.translate(0, -leg + (p.air ? 0 : Math.abs(Math.sin(p.walk)) * p.speed * -1.5));
  g.rotate(lean);
  g.scale(wide, tall);
  // Body.
  const bh = h - leg;
  const glow = g.createLinearGradient(-w / 2, -bh, w / 2, 0);
  glow.addColorStop(0, c.light);
  glow.addColorStop(0.45, c.body);
  glow.addColorStop(1, c.dark);
  g.fillStyle = glow;
  g.lineWidth = 2.6;
  if (role) {
    g.beginPath();
    g.ellipse(0, -bh / 2 - 1, w / 2, bh / 2 + 1.5, 0, 0, TAU);
  } else pill(g, -w / 2, -bh, w, bh, 13);
  g.fill();
  g.stroke();
  // A shine, and Noodle's stripy jumper or Bean's leaf.
  if (role) {
    g.fillStyle = '#4cc24a';
    g.strokeStyle = '#1e6b2b';
    g.lineWidth = 2;
    const flap = p.air ? (p.vy < 0 ? 0.5 : -0.5) : Math.sin(p.walk * 0.5) * 0.15;
    for (const d of [-1, 1]) {
      g.save();
      g.translate(0, -bh - 1);
      g.rotate(d * (0.9 + flap * d) - p.face * 0.1);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(-5, -7, 0, -13);
      g.quadraticCurveTo(5, -7, 0, 0);
      g.fill();
      g.stroke();
      g.restore();
    }
  } else {
    g.save();
    pill(g, -w / 2 + 1.3, -bh + 1.3, w - 2.6, bh - 2.6, 12);
    g.clip();
    g.fillStyle = '#ffd24a';
    g.fillRect(-w / 2, -22, w, 4.5);
    g.fillRect(-w / 2, -13, w, 4.5);
    g.restore();
  }
  g.fillStyle = 'rgba(255,255,255,.4)';
  g.beginPath();
  g.ellipse(-w * 0.24, -bh * (role ? 0.76 : 0.88), w * 0.13, role ? 3.5 : 4.5, -0.5, 0, TAU);
  g.fill();
  // Arms.
  const ay = role ? -bh * 0.42 : -bh * 0.52;
  g.strokeStyle = c.line;
  for (const side of [-1, 1]) {
    const up = p.air || p.happy;
    const hx = side * (w / 2 + (up ? 6 : 3)) + (p.brace || p.strain ? -p.face * 3 : 0);
    const hy = ay + (up ? -8 : p.brace || p.strain ? 1 : 8 + Math.sin(p.walk + side) * 2 * p.speed);
    g.lineWidth = 5.4;
    g.beginPath();
    g.moveTo(side * (w / 2 - 3), ay);
    g.lineTo(hx, hy);
    g.stroke();
    g.strokeStyle = c.body;
    g.lineWidth = 3;
    g.stroke();
    g.strokeStyle = c.line;
  }
  // Face.
  const ey = role ? -bh * 0.56 : -bh * 0.78;
  const look = p.face * 2.2;
  for (const side of [-1, 1]) {
    const ex = look + side * (role ? 5 : 5.4);
    if (p.blink || p.strain) {
      g.lineWidth = 2;
      g.beginPath();
      if (p.strain) {
        g.moveTo(ex - side * 2.4, ey - 2);
        g.lineTo(ex + side * 2, ey);
        g.lineTo(ex - side * 2.4, ey + 2);
      } else {
        g.moveTo(ex - 2.6, ey);
        g.lineTo(ex + 2.6, ey);
      }
      g.stroke();
      continue;
    }
    g.fillStyle = '#fff';
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(ex, ey, 3.9, 4.7, 0, 0, TAU);
    g.fill();
    g.stroke();
    g.fillStyle = '#17131f';
    g.beginPath();
    g.arc(ex + p.face * 1.1, ey + (p.air ? (p.vy < 0 ? -1.2 : 1.4) : 0.3), 2.3, 0, TAU);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(ex + p.face * 1.1 + 0.8, ey - 0.8, 0.8, 0, TAU);
    g.fill();
  }
  g.lineWidth = 1.9;
  g.beginPath();
  const my = ey + (role ? 7.4 : 9);
  if (p.strain) {
    g.moveTo(look - 3, my);
    g.lineTo(look + 3, my);
  } else if (p.air || p.happy) {
    g.fillStyle = '#7a1420';
    g.arc(look, my - 1, 3, 0, Math.PI);
    g.closePath();
    g.fill();
  } else g.arc(look, my - 2.4, 3, 0.25, Math.PI - 0.25);
  g.stroke();
  g.fillStyle = 'rgba(255,120,120,.45)';
  for (const side of [-1, 1]) {
    g.beginPath();
    g.ellipse(look + side * 9, ey + 5.4, 2.2, 1.5, 0, 0, TAU);
    g.fill();
  }
  // The rope's knot round the middle.
  g.restore();
}

/** The rope along some points: my friend's design on their half, mine on mine. `pull` 0 to 1 turns it red and thin. */
export function drawRope(g: G, pts: readonly { x: number; y: number }[], designs: readonly [number, number], pull: number) {
  const path = (from: number, to: number) => {
    g.beginPath();
    g.moveTo(pts[from].x, pts[from].y);
    for (let i = from + 1; i < to; i++) g.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
    g.lineTo(pts[to].x, pts[to].y);
  };
  const n = pts.length - 1;
  const mid = n >> 1;
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'butt';
  const thick = 6.4 - pull * 1.4;
  g.strokeStyle = pull > 0.75 ? '#a30f0f' : '#3a2412';
  g.lineWidth = thick + 3.2;
  path(0, n);
  g.stroke();
  [[0, mid, designs[0]], [mid, n, designs[1]]].forEach(([a, b, d]) => {
    const r = ROPES[d] ?? ROPES[0];
    g.setLineDash([]);
    g.strokeStyle = r.a;
    g.lineWidth = thick;
    path(a, b);
    g.stroke();
    r.b.forEach((colour, i) => {
      g.setLineDash([r.dash, r.dash * r.b.length]);
      g.lineDashOffset = -i * r.dash;
      g.strokeStyle = colour;
      g.lineWidth = r.thin ? thick * 0.45 : thick;
      path(a, b);
      g.stroke();
    });
  });
  g.setLineDash([]);
  if (pull > 0.75) {
    g.globalAlpha = (pull - 0.75) * 2.4;
    g.strokeStyle = '#ff3b30';
    g.lineWidth = thick;
    path(0, n);
    g.stroke();
  }
  g.restore();
}

const kept = new Map<string, string>();
/** A little picture for the menu: one of the two (or both, roped together), as an address. */
export function portrait(who: Role | 'pair', rope = 0): string {
  const key = `${who}:${rope}`;
  const had = kept.get(key);
  if (had !== undefined) return had;
  let url = '';
  const c = document.createElement('canvas');
  [c.width, c.height] = who === 'pair' ? [560, 360] : [240, 280];
  const g = c.getContext('2d');
  if (g) {
    g.scale(4, 4);
    if (who === 'pair') {
      const pts = Array.from({ length: 13 }, (_, i) => ({ x: 36 + i * 5.7, y: 56 + Math.sin((i / 12) * Math.PI) * 17 }));
      drawRope(g, pts, [rope, rope], 0);
      g.translate(34, 84);
      drawHero(g, 0, { ...STAND, happy: true });
      g.translate(72, 0);
      drawHero(g, 1, { ...STAND, face: -1, happy: true });
    } else {
      g.translate(30, who ? 52 : 68);
      if (who) g.scale(1.35, 1.35);
      drawHero(g, who, { ...STAND, face: who ? -1 : 1 });
    }
    url = c.toDataURL('image/png');
  }
  kept.set(key, url);
  return url;
}
export function ropePicture(design: number): string {
  const key = `rope:${design}`;
  const had = kept.get(key);
  if (had !== undefined) return had;
  const c = document.createElement('canvas');
  [c.width, c.height] = [240, 96];
  const g = c.getContext('2d');
  let url = '';
  if (g) {
    g.scale(3, 3);
    drawRope(g, Array.from({ length: 13 }, (_, i) => ({ x: 6 + i * 5.7, y: 16 + Math.sin((i / 12) * TAU) * 6 })), [design, design], 0);
    url = c.toDataURL('image/png');
  }
  kept.set(key, url);
  return url;
}
