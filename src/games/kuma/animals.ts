/** Kuma the bear and Tora the tiger, drawn on a canvas in their hats (docs/KUMA-PLAN.md). Feet at 0,0, facing right, y down. */
import { SIZE } from '../../../shared/kuma/physics';
import { KUMA, type Who } from '../../../shared/kuma/types';

export interface Pose {
  face: number;
  ground: boolean;
  /** Units a second. */
  vx: number;
  vy: number;
  ride?: boolean;
  dash?: boolean;
  stomp?: boolean;
  push?: boolean;
  cheer?: boolean;
  /** Just landed: 1 down to 0. */
  squash?: number;
  /** How far it has walked, and the time in seconds. */
  step: number;
  t: number;
}

type C = CanvasRenderingContext2D;
export const COLOURS = [
  { fur: '#8a5a35', dark: '#6b4226', pale: '#e8c49a', scarf: '#e23b35', scarfDark: '#b22420', ink: '#3a2416' },
  { fur: '#f7922e', dark: '#7a3b12', pale: '#fff1dc', scarf: '#2f78e0', scarfDark: '#1b54ab', ink: '#40210c' },
] as const;

function oval(g: C, x: number, y: number, rx: number, ry: number, fill: string, turn = 0) {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  g.fill();
}
function limb(g: C, x: number, y: number, x2: number, y2: number, w: number, fill: string) {
  g.strokeStyle = fill;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x2, y2);
  g.stroke();
}
const shape = (g: C, fill: string, pts: number[]) => {
  g.fillStyle = fill;
  g.beginPath();
  for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath();
  g.fill();
};

/** Hats by number (save.ts HATS), drawn on a head whose top is at 0,0 and which is `w` wide. */
function hat(g: C, n: number, w: number, t: number) {
  if (!n) return;
  const s = w / 50;
  g.save();
  g.scale(s, s);
  switch (n) {
    case 1: // Leaf
      g.rotate(-0.15);
      limb(g, 0, 3, 2, -9, 3, '#4d7a26');
      oval(g, 13, -13, 14, 6.5, '#6fbf3a', -0.45);
      limb(g, 3, -9, 22, -17, 1.6, '#4d7a26');
      break;
    case 2: // Flower
      for (let i = 0; i < 5; i++) oval(g, -14 + Math.cos(i * 1.257) * 7, 0 + Math.sin(i * 1.257) * 7, 5.5, 5.5, '#ff9ecb');
      oval(g, -14, 0, 4.5, 4.5, '#ffd54a');
      break;
    case 3: // Party hat
      shape(g, '#a457e0', [-15, 5, 15, 5, 2, -32]);
      shape(g, '#ffd54a', [-11.5, -5, 12, -5, 8.5, -14, -8, -14]);
      oval(g, 2, -33, 5.5, 5.5, '#ff6a9a');
      break;
    case 4: // Cap
      g.fillStyle = '#2fa36b';
      g.beginPath();
      g.arc(0, 5, 21, Math.PI, 0);
      g.fill();
      g.beginPath();
      g.ellipse(20, 4, 16, 4.5, 0.08, 0, 7);
      g.fill();
      oval(g, 0, -16, 3, 3, '#1d7a4c');
      break;
    case 5: // Woolly hat
      g.fillStyle = '#d5423f';
      g.beginPath();
      g.arc(0, 4, 22, Math.PI, 0);
      g.fill();
      g.fillStyle = '#fff4e2';
      g.beginPath();
      g.roundRect(-25, 0, 50, 10, 5);
      g.fill();
      oval(g, 0, -20, 7.5, 7.5, '#fff4e2');
      break;
    case 6: // Straw hat
      oval(g, 0, 4, 35, 7, '#d9a441');
      g.fillStyle = '#f0c66a';
      g.beginPath();
      g.roundRect(-18, -17, 36, 21, [12, 12, 2, 2]);
      g.fill();
      g.fillStyle = '#c2453a';
      g.fillRect(-18, -3, 36, 6);
      break;
    case 7: // Top hat
      oval(g, 0, 4, 27, 5, '#27264a');
      g.fillStyle = '#34335f';
      g.fillRect(-17, -30, 34, 34);
      g.fillStyle = '#f0b429';
      g.fillRect(-17, -6, 34, 6);
      break;
    case 8: // Chef hat
      for (const [x, y] of [[-13, -15], [0, -21], [13, -15]]) oval(g, x, y, 13, 12, '#ffffff');
      g.fillStyle = '#eef1f7';
      g.fillRect(-17, -11, 34, 16);
      break;
    case 9: // Wizard hat
      oval(g, 0, 4, 31, 6, '#3b2f9c');
      shape(g, '#4d3fc4', [-19, 3, 19, 3, 10, -24, 20, -40, -3, -28]);
      oval(g, -2, -9, 3.4, 3.4, '#ffd54a');
      oval(g, 7, -19, 2.4, 2.4, '#ffd54a');
      break;
    case 10: { // Golden crown
      shape(g, '#f7b80a', [-20, 5, 20, 5, 23, -18, 11, -7, 0, -24, -11, -7, -23, -18]);
      g.fillStyle = '#ffdf6b';
      g.fillRect(-20, 0, 40, 5);
      const glint = 0.6 + 0.4 * Math.sin(t * 4);
      g.globalAlpha = glint;
      oval(g, 0, -4, 4, 4, '#e8334a');
      g.globalAlpha = 1;
      break;
    }
  }
  g.restore();
}

/** An animal's face, its middle at 0,0 and about `r` round; also used on signs. */
export function face(g: C, who: Who, r: number, o: { t?: number; hat?: number; happy?: boolean; side?: number } = {}) {
  const c = COLOURS[who];
  const s = r / 24;
  const t = o.t ?? 1;
  const blink = (t * 0.37 + who * 0.5) % 1 > 0.965;
  const side = o.side ?? 0;
  g.save();
  g.scale(s, s);
  for (const x of [-1, 1]) {
    if (who === KUMA) {
      oval(g, x * 17, -17, 8.5, 8.5, c.fur);
      oval(g, x * 17, -16, 4.6, 4.6, c.pale);
    } else {
      shape(g, c.fur, [x * 7, -18, x * 23, -28, x * 23, -7]);
      shape(g, '#ffc9b0', [x * 13, -17, x * 20.5, -23, x * 20.5, -12]);
    }
  }
  oval(g, 0, 0, 25, 22, c.fur);
  if (who !== KUMA) {
    g.fillStyle = c.dark;
    for (const [x, w] of [[-7, 3], [0, 3.6], [7, 3]]) {
      g.beginPath();
      g.moveTo(x - w, -21.5);
      g.lineTo(x + w, -21.5);
      g.lineTo(x * 0.8, -10);
      g.fill();
    }
    for (const x of [-1, 1]) {
      shape(g, c.dark, [x * 25, -3, x * 25, 2.5, x * 16, 0.5]);
      shape(g, c.dark, [x * 23.5, 6, x * 21.5, 11, x * 14.5, 6.5]);
    }
  }
  const f = side * 4;
  oval(g, f, 9, who === KUMA ? 12.5 : 12, 9.5, c.pale);
  oval(g, f, 4.2, 4.6, 3.3, c.ink);
  g.strokeStyle = c.ink;
  g.lineWidth = 1.8;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(f, 7);
  g.lineTo(f, 10);
  if (o.happy) g.arc(f, 9.6, 5, 0.15, Math.PI - 0.15);
  else {
    g.arc(f - 3, 10, 3, 0, Math.PI * 0.85);
    g.moveTo(f, 10);
    g.arc(f + 3, 10, 3, Math.PI, 0.15, true);
  }
  g.stroke();
  for (const x of [-1, 1]) {
    const ex = x * 10 + f;
    if (blink || o.happy) {
      g.beginPath();
      g.arc(ex, -1.5, 3.6, Math.PI, 0);
      g.stroke();
    } else {
      oval(g, ex, -3, 3.9, 5, c.ink);
      oval(g, ex + 1.3, -5, 1.6, 1.6, '#fff');
    }
    g.globalAlpha = 0.45;
    oval(g, x * 17 + f * 0.6, 6, 4.2, 2.8, '#ff7d6b');
    g.globalAlpha = 1;
  }
  if (o.hat) {
    g.translate(0, -19);
    hat(g, o.hat, 50, t);
  }
  g.restore();
}

/** The whole animal. */
export function animal(g: C, who: Who, p: Pose, hatN: number) {
  const c = COLOURS[who];
  const { h } = SIZE[who];
  const s = h / (who === KUMA ? 92 : 78);
  const fast = Math.min(1, Math.abs(p.vx) / SIZE[who].run);
  const walk = p.ground && fast > 0.06;
  const swing = walk ? Math.sin(p.step / (who === KUMA ? 17 : 11)) : 0;
  const lift = walk ? Math.abs(Math.cos(p.step / (who === KUMA ? 17 : 11))) * 3 : Math.sin(p.t * 2.4 + who) * 0.7;
  const air = !p.ground && !p.ride;
  g.save();
  g.scale((p.face < 0 ? -1 : 1) * s, s);
  const sq = p.squash ?? 0;
  const tall = 1 - sq * 0.16 + (air ? Math.max(-0.06, Math.min(0.1, p.vy / 5000)) : 0);
  g.scale(2 - tall, tall);
  if (p.stomp) g.scale(1.1, 0.9);
  if (p.dash) {
    g.translate(0, -22);
    g.rotate(0.12);
    g.scale(1.22, 0.86);
    g.translate(0, 22);
  }
  if (who === KUMA) {
    const lean = p.push ? 0.16 : walk ? 0.05 : 0;
    // Feet.
    const foot = air ? 7 : 0;
    for (const [x, d] of [[-13, -1], [13, 1]]) {
      const dx = swing * 11 * d;
      const up = walk ? Math.max(0, Math.cos(p.step / 17) * d) * 7 : p.stomp ? -3 : foot;
      limb(g, x, -20, x + dx, -9 - up, 19, d < 0 ? c.dark : c.fur);
      oval(g, x + dx + 3, -6 - up, 13, 7, c.dark);
    }
    g.rotate(lean);
    g.translate(0, -lift);
    // Far arm, body, belly.
    const arm = p.cheer ? -1 : 0;
    limb(g, -20, -46, p.push ? 24 : -28 - swing * 7, arm ? -76 : p.push ? -44 : air ? -56 : -28, 14, c.dark);
    oval(g, 0, -34, 30, 28, c.fur);
    oval(g, 5, -30, 20, 20, c.pale);
    limb(g, 21, -46, p.push ? 42 : 30 + swing * 7, arm ? -78 : p.push ? -42 : air ? -58 : -28, 15, c.fur);
    // Scarf.
    limb(g, -17, -53, 19, -53, 11, c.scarf);
    const blow = Math.sin(p.t * 6) * 3 + fast * 10 + (air ? 5 : 0);
    limb(g, -17, -51, -27 - blow * 0.7, -42 - blow, 9, c.scarfDark);
    g.translate(3, -70);
    face(g, KUMA, 25, { t: p.t, hat: hatN, happy: p.cheer, side: 1 });
  } else {
    const tail = Math.sin(p.t * 5) * 4;
    g.strokeStyle = c.fur;
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-14, -16);
    g.quadraticCurveTo(-32, -14, -31, -32 + tail - fast * 8);
    g.stroke();
    limb(g, -31, -31 + tail - fast * 8, -30, -36 + tail - fast * 8, 7, c.dark);
    if (p.ride) {
      oval(g, -7, -4, 9, 5, c.fur);
      oval(g, 11, -4, 9, 5, c.fur);
    } else for (const [x, d] of [[-9, -1], [9, 1]]) {
      const dx = air ? d * 6 : swing * 11 * d;
      const up = walk ? Math.max(0, Math.cos(p.step / 11) * d) * 6 : air ? 5 : 0;
      limb(g, x, -12, x + dx, -6 - up, 11, d < 0 ? '#d97a1f' : c.fur);
      oval(g, x + dx + 2, -4 - up, 7, 4.5, c.pale);
    }
    g.translate(0, -lift);
    limb(g, -13, -28, p.cheer ? -22 : -18 - swing * 6, p.cheer ? -50 : air ? -36 : -17, 9, '#d97a1f');
    oval(g, 0, -20, 18, 17, c.fur);
    oval(g, 4, -17, 11.5, 12, c.pale);
    for (const y of [-26, -18]) limb(g, -17, y, -10, y + 1, 3.6, c.dark);
    limb(g, 13, -28, p.cheer ? 24 : 19 + swing * 6, p.cheer ? -51 : air ? -38 : -17, 9, c.fur);
    limb(g, -11, -33, 13, -33, 8, c.scarf);
    const blow = Math.sin(p.t * 7) * 3 + fast * 12 + (air ? 5 : 0);
    limb(g, -11, -32, -21 - blow * 0.8, -25 - blow, 6.5, c.scarfDark);
    g.translate(3, -51);
    face(g, who, 24, { t: p.t, hat: hatN, happy: p.cheer, side: 1 });
  }
  g.restore();
}

const kept = new Map<string, string>();
/** A little picture of an animal in a hat, for the menus. */
export function portrait(who: Who, hatN: number): string {
  const key = `${who}:${hatN}`;
  const had = kept.get(key);
  if (had !== undefined) return had;
  const el = document.createElement('canvas');
  el.width = el.height = 300;
  const g = el.getContext('2d');
  let url = '';
  if (g) {
    const s = (who === KUMA ? 2.15 : 2.9) * (hatN ? 1.02 : 1.32);
    g.translate(150, 288);
    g.scale(s, s);
    animal(g, who, { face: who === KUMA ? 1 : -1, ground: true, vx: 0, vy: 0, step: 0, t: 1 }, hatN);
    url = el.toDataURL('image/png');
  }
  kept.set(key, url);
  return url;
}
