/**
 * Everything Blobby Beach Volley draws (docs/VOLLEY-PLAN.md): the four beaches, the net, blobs with their hats and faces, and the
 * balls. Drawn in code (after CTBot000's MIT renderer); a painted backdrop in ./art/beaches/<beach>.webp is used once it has loaded.
 * Everything is in the court's own units (1200 across); the stage sets the scale.
 */
import { BALLS, BEACHES, COLOURS, type Look } from '../../../shared/volley/config';
import { BODY_R, FLOOR, H, HEAD_DY, HEAD_R, NET_TOP, NET_X, W, sizeOf, type Blob } from '../../../shared/volley/engine';

type Ctx = CanvasRenderingContext2D;

const PAINTED = Object.fromEntries(
  Object.entries(import.meta.glob<string>('./art/beaches/*.webp', { eager: true, query: '?url', import: 'default' })).map(([p, url]) => [p.replace(/^.*\/|\.webp$/g, ''), url]),
);
/** How far down each painted beach the water ends (a share of its height). */
const SHORE: Record<string, number> = { bay: 0.66, windy: 0.7, big: 0.755, moon: 0.63 };
const pictures = new Map<string, HTMLImageElement>();
/** The painted beach, once it is here (the first call starts fetching it). */
function painted(id: string): HTMLImageElement | null {
  const url = PAINTED[id];
  if (!url) return null;
  let img = pictures.get(id);
  if (!img) {
    img = new Image();
    img.src = url;
    pictures.set(id, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}
/** A beach's picture for a card, or null while there is none. */
export const beachPicture = (id: string): string | null => PAINTED[`${id}-800`] ?? PAINTED[id] ?? null;

interface Sky {
  sky: [string, string, string];
  sun: string;
  sea: [string, string];
  sand: [string, string];
  line: string;
}
export const SKIES: Record<string, Sky> = {
  bay: { sky: ['#1f74c9', '#6cc0ee', '#d9f3fb'], sun: '#fff6c9', sea: ['#1c8fbe', '#6bd6dc'], sand: ['#fbe3b0', '#dfb478'], line: '#ffffff' },
  windy: { sky: ['#5a4fa3', '#f58a6b', '#ffe0a3'], sun: '#fff1b8', sea: ['#3d6ca5', '#e8a58a'], sand: ['#f4cf9a', '#c98f5d'], line: '#fff4dd' },
  big: { sky: ['#12a5b8', '#7fe0d0', '#f4ffe1'], sun: '#ffffff', sea: ['#0f9aa8', '#8ff0dc'], sand: ['#fff0c4', '#e6bf7f'], line: '#ff7f7f' },
  moon: { sky: ['#0d1038', '#35297a', '#8a63c4'], sun: '#fdf8e3', sea: ['#1b2f7a', '#5a78d8'], sand: ['#a9a5cc', '#6a6699'], line: '#e8e4ff' },
};

export interface Stage {
  /** Canvas size in its own pixels, and where the court sits on it. */
  width: number;
  height: number;
  scale: number;
  ox: number;
  oy: number;
}

const circle = (c: Ctx, x: number, y: number, r: number) => {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};
const oval = (c: Ctx, x: number, y: number, rx: number, ry: number, turn = 0) => {
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  c.fill();
};
const shape = (c: Ctx, ...p: number[]) => {
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
  c.fill();
};

function palm(c: Ctx, x: number, y: number, s: number, lean: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.strokeStyle = '#8a5a34';
  c.lineWidth = 15;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(lean * 14, -90, lean * 58, -178);
  c.stroke();
  c.translate(lean * 58, -178);
  c.lineWidth = 11;
  for (const [a, col] of [[-2.9, '#2f8f4a'], [-2.3, '#43ab58'], [-1.2, '#43ab58'], [-0.5, '#2f8f4a'], [0.25, '#37994f'], [3.05, '#37994f']] as const) {
    c.strokeStyle = col;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(Math.cos(a) * 60, Math.sin(a) * 60 - 26, Math.cos(a) * 104, Math.sin(a) * 74 + 24);
    c.stroke();
  }
  c.fillStyle = '#6b4024';
  circle(c, -6, 8, 8);
  circle(c, 9, 7, 8);
  c.restore();
}

function umbrella(c: Ctx, x: number, y: number, s: number, a: string, b: string) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.rotate(0.12);
  c.fillStyle = '#fff';
  c.fillRect(-3, -120, 6, 124);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? a : b;
    c.beginPath();
    c.moveTo(0, -150);
    c.arc(0, -100, 78, Math.PI + (i * Math.PI) / 6, Math.PI + ((i + 1) * Math.PI) / 6);
    c.closePath();
    c.fill();
  }
  c.restore();
}

/** The still part of a beach, filling the whole canvas (kept between frames by the caller). */
export function drawBeach(c: Ctx, s: Stage, beach: number) {
  const id = BEACHES[beach].id;
  const look = SKIES[id];
  const left = -s.ox / s.scale;
  const right = (s.width - s.ox) / s.scale;
  const top = -s.oy / s.scale;
  const bottom = (s.height - s.oy) / s.scale;
  const wide = right - left;
  c.setTransform(s.scale, 0, 0, s.scale, s.ox, s.oy);
  const img = painted(id);
  if (img) {
    const k = Math.max(wide / img.naturalWidth, (bottom - top) / img.naturalHeight);
const [w, h] = [img.naturalWidth * k, img.naturalHeight * k];
    const x = left + (wide - w) / 2;
    // On a tall screen the painting moves up until its shore is behind the court, so nobody stands in the sea; the sand
    // under it is the painting's own, turned over.
    const y = Math.min(bottom - h, FLOOR - 80 - h * (SHORE[id] ?? 0.75));
    c.drawImage(img, x, y, w, h);
    if (y + h < bottom) {
      c.save();
      c.translate(0, 2 * (y + h) - 1);
      c.scale(1, -1);
      c.drawImage(img, x, y, w, h);
      c.restore();
    }
  } else {
    const sea = FLOOR - 82;
    const sky = c.createLinearGradient(0, top, 0, sea);
    sky.addColorStop(0, look.sky[0]);
    sky.addColorStop(0.55, look.sky[1]);
    sky.addColorStop(1, look.sky[2]);
    c.fillStyle = sky;
    c.fillRect(left, top, wide, sea - top + 1);
    const night = id === 'moon';
    const [sx, sy, sr] = night ? [890, 170, 92] : id === 'windy' ? [860, 500, 74] : [960, 130, 46];
    const halo = c.createRadialGradient(sx, sy, sr * 0.6, sx, sy, sr * 3.4);
    halo.addColorStop(0, `${look.sun}bb`);
    halo.addColorStop(1, `${look.sun}00`);
    c.fillStyle = halo;
    circle(c, sx, sy, sr * 3.4);
    c.fillStyle = look.sun;
    circle(c, sx, sy, sr);
    if (night) {
      c.fillStyle = 'rgb(190 180 215 / 55%)';
      circle(c, sx - 30, sy - 22, 17);
      circle(c, sx + 28, sy + 12, 24);
      circle(c, sx - 18, sy + 42, 11);
      c.fillStyle = '#fff';
      for (let i = 0; i < 90; i++) {
        c.globalAlpha = 0.35 + ((i * 37) % 60) / 100;
        circle(c, left + ((i * 397) % 1000) / 1000 * wide, top + ((i * 211) % 1000) / 1000 * (sea - top - 40), 1.2 + ((i * 7) % 3) * 0.7);
      }
      c.globalAlpha = 1;
    }
    if (id === 'big') {
      c.fillStyle = '#57b883';
      for (const [x, r] of [[60, 120], [240, 80], [1010, 100], [1190, 150]]) oval(c, x, sea + 4, r * 1.5, r);
    }
    const water = c.createLinearGradient(0, sea, 0, FLOOR - 8);
    water.addColorStop(0, look.sea[0]);
    water.addColorStop(1, look.sea[1]);
    c.fillStyle = water;
    c.fillRect(left, sea, wide, FLOOR - sea);
    if (!night) {
      c.fillStyle = '#ffffff';
      for (const [x, k] of [[196, 1], [742, 0.7]]) {
        shape(c, x, sea - 34 * k, x + 22 * k, sea + 2, x, sea + 2);
        shape(c, x - 3, sea - 24 * k, x - 14 * k, sea + 2, x - 3, sea + 2);
        c.fillRect(x - 17 * k, sea + 4, 42 * k, 6 * k);
      }
    }
    const foam = c.createLinearGradient(0, FLOOR - 26, 0, FLOOR);
    foam.addColorStop(0, 'rgb(255 255 255 / 10%)');
    foam.addColorStop(0.6, 'rgb(255 255 255 / 75%)');
    foam.addColorStop(1, look.sand[0]);
    c.fillStyle = foam;
    c.fillRect(left, FLOOR - 26, wide, 27);
    const sand = c.createLinearGradient(0, FLOOR, 0, Math.max(H, bottom));
    sand.addColorStop(0, look.sand[0]);
    sand.addColorStop(1, look.sand[1]);
    c.fillStyle = sand;
    c.fillRect(left, FLOOR, wide, bottom - FLOOR + 1);
    c.fillStyle = 'rgb(90 60 30 / 16%)';
    for (let i = 0; i < 240; i++) circle(c, left + ((i * 619) % 1000) / 1000 * wide, FLOOR + 8 + ((i * 283) % 1000) / 1000 * (bottom - FLOOR), 1 + (i % 3) * 0.8);
    if (id === 'bay') {
      palm(c, 34, FLOOR + 6, 1.15, 1);
      palm(c, W - 30, FLOOR + 6, 1.3, -1);
    } else if (id === 'big') {
      umbrella(c, 70, FLOOR + 12, 1.15, '#ff6b6b', '#fff');
      umbrella(c, W - 90, FLOOR + 12, 1.25, '#3aa7e8', '#ffe27a');
    } else if (id === 'windy') {
      c.strokeStyle = '#8c9a4d';
      c.lineWidth = 5;
      c.lineCap = 'round';
      for (const x0 of [-30, W - 110]) for (let i = 0; i < 16; i++) {
        c.beginPath();
        c.moveTo(x0 + i * 9, FLOOR + 6);
        c.quadraticCurveTo(x0 + i * 9 + 4, FLOOR - 40, x0 + i * 9 + 40, FLOOR - 56 - ((i * 13) % 30));
        c.stroke();
      }
    } else {
      for (const [x, k] of [[60, 1], [104, 0.65], [W - 66, 1.1], [W - 118, 0.6]]) {
        c.fillStyle = '#efe6ff';
        c.fillRect(x - 6 * k, FLOOR - 34 * k, 12 * k, 40 * k);
        c.fillStyle = '#7df0e0';
        c.beginPath();
        c.ellipse(x, FLOOR - 32 * k, 30 * k, 24 * k, 0, Math.PI, 0);
        c.fill();
      }
    }
  }
  c.strokeStyle = look.line;
  c.globalAlpha = 0.75;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(0, FLOOR + 2);
  c.lineTo(W, FLOOR + 2);
  c.stroke();
  c.globalAlpha = 1;
}

/** Clouds and wind: the only parts of the beach that move. `wind` is the pull on the ball. */
export function drawAir(c: Ctx, s: Stage, beach: number, t: number, wind: number) {
  const id = BEACHES[beach].id;
  const left = -s.ox / s.scale;
  const right = (s.width - s.ox) / s.scale;
  const wide = right - left;
  if (id !== 'moon' && !painted(id)) {
    c.fillStyle = id === 'windy' ? 'rgb(255 225 205 / 60%)' : 'rgb(255 255 255 / 82%)';
    for (const [x0, y, k, v] of [[120, 110, 1, 6], [520, 62, 0.7, 9], [880, 190, 1.2, 4], [1180, 90, 0.85, 7]]) {
      const x = left - 120 + ((((x0 + t * v) % (wide + 240)) + wide + 240) % (wide + 240));
      c.beginPath();
      for (const [dx, dy, r] of [[-46, 8, 26], [-12, -8, 36], [26, 4, 28], [58, 12, 20]]) {
        c.moveTo(x + dx * k + r * k, y + dy * k);
        c.arc(x + dx * k, y + dy * k, r * k, 0, Math.PI * 2);
      }
      c.fill();
    }
  }
  if (!wind) return;
  // Streaks the way the wind blows, longer when it is stronger, and a flag on the net post.
  c.strokeStyle = 'rgb(255 255 255 / 55%)';
  c.lineWidth = 4;
  c.lineCap = 'round';
  const long = 40 + Math.abs(wind) * 0.55;
  for (let i = 0; i < 7; i++) {
    const x = left + ((((i * 307 + t * wind * 3.2) % wide) + wide) % wide);
    const y = 130 + ((i * 173) % 380);
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x + long * 0.3, y - 9, x + long * 0.6, y + 9, x + long, y);
    c.stroke();
  }
  const f = Math.sign(wind) * (26 + Math.abs(wind) * 0.22);
  const flap = Math.sin(t * 9) * 5;
  c.strokeStyle = '#fff';
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(NET_X, NET_TOP);
  c.lineTo(NET_X, NET_TOP - 74);
  c.stroke();
  c.fillStyle = '#e5484d';
  c.beginPath();
  c.moveTo(NET_X, NET_TOP - 74);
  c.quadraticCurveTo(NET_X + f * 0.5, NET_TOP - 74 + flap, NET_X + f, NET_TOP - 60);
  c.quadraticCurveTo(NET_X + f * 0.5, NET_TOP - 46 + flap, NET_X, NET_TOP - 46);
  c.fill();
}

export function drawNet(c: Ctx) {
  c.strokeStyle = 'rgb(255 255 255 / 75%)';
  c.lineWidth = 1.6;
  c.beginPath();
  for (let y = NET_TOP + 16; y < FLOOR; y += 14) {
    c.moveTo(NET_X - 13, y);
    c.lineTo(NET_X + 13, y);
  }
  for (const dx of [-13, -4.5, 4.5, 13]) {
    c.moveTo(NET_X + dx, NET_TOP);
    c.lineTo(NET_X + dx, FLOOR);
  }
  c.stroke();
  c.fillStyle = 'rgb(20 45 70 / 25%)';
  c.fillRect(NET_X - 3, NET_TOP, 6, FLOOR - NET_TOP + 4);
  c.fillStyle = '#fff';
  c.beginPath();
  c.roundRect(NET_X - 17, NET_TOP - 7, 34, 15, 6);
  c.fill();
}

export function drawShadow(c: Ctx, x: number, y: number, r: number) {
  const k = Math.max(0.2, 1 - Math.max(0, FLOOR - y) / 620);
  c.fillStyle = `rgb(70 45 25 / ${Math.round(38 * k)}%)`;
  oval(c, x, FLOOR + 8, r * (0.6 + k * 0.55), r * 0.26 * k + 3);
}

/** Where the ball will land: a ring on the sand. */
export function drawLanding(c: Ctx, x: number, r: number, soon: number, mine: boolean) {
  c.strokeStyle = mine ? '#ff5a36' : '#ffffff';
  c.globalAlpha = 0.85;
  c.lineWidth = 5;
  c.beginPath();
  c.ellipse(x, FLOOR + 9, r * (0.9 + soon * 0.8), r * 0.34 * (0.9 + soon * 0.8), 0, 0, Math.PI * 2);
  c.stroke();
  c.globalAlpha = 1;
}

/** A hat, on a head centred at 0,0 with radius HEAD_R, facing right. */
function drawHat(c: Ctx, hat: number) {
  const r = HEAD_R;
  switch (hat) {
    case 1: // Sunglasses
      c.fillStyle = '#20242e';
      c.beginPath();
      c.roundRect(-9, -11, 17, 13, 5);
      c.roundRect(12, -11, 15, 13, 5);
      c.fill();
      c.fillRect(-22, -9, 36, 4);
      c.fillStyle = 'rgb(255 255 255 / 45%)';
      c.fillRect(-5, -8, 5, 3);
      c.fillRect(15, -8, 5, 3);
      break;
    case 2: // Sun hat
      c.fillStyle = '#f2cf7c';
      oval(c, 0, -r * 0.62, 44, 9);
      c.beginPath();
      c.ellipse(0, -r * 0.7, 23, 22, 0, Math.PI, 0);
      c.fill();
      c.fillStyle = '#e4572e';
      c.fillRect(-23, -r * 0.7 - 6, 46, 7);
      break;
    case 3: // Flower
      c.fillStyle = '#ff5fa2';
      for (let i = 0; i < 5; i++) circle(c, -14 + Math.cos(i * 1.257) * 9, -21 + Math.sin(i * 1.257) * 9, 7);
      c.fillStyle = '#ffe14d';
      circle(c, -14, -21, 5.5);
      break;
    case 4: // Sweatband
      c.fillStyle = '#fff';
      c.beginPath();
      c.roundRect(-r - 1, -21, r * 2 + 2, 10, 4);
      c.fill();
      c.fillStyle = '#e5484d';
      c.fillRect(-r - 1, -18, r * 2 + 2, 4);
      break;
    case 5: // Cap
      c.fillStyle = '#2f62d6';
      c.beginPath();
      c.ellipse(0, -12, 27, 21, 0, Math.PI, 0);
      c.fill();
      c.beginPath();
      c.roundRect(4, -16, 40, 7, 4);
      c.fill();
      c.fillStyle = '#ffd43d';
      circle(c, 0, -32, 4);
      break;
    case 6: // Snorkel
      c.strokeStyle = '#ffb31a';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-6, 15);
      c.quadraticCurveTo(-34, 16, -31, -16);
      c.lineTo(-31, -44);
      c.stroke();
      c.strokeStyle = '#ff6a3d';
      c.lineWidth = 4;
      c.beginPath();
      c.roundRect(-12, -14, 42, 18, 8);
      c.stroke();
      c.fillStyle = 'rgb(150 225 255 / 35%)';
      c.fill();
      break;
    case 7: // Party hat
      c.fillStyle = '#8b5cf6';
      shape(c, -19, -17, 17, -19, -4, -66);
      c.fillStyle = '#ffd43d';
      circle(c, -4, -66, 7);
      circle(c, -6, -28, 4);
      circle(c, 4, -36, 3.5);
      break;
    case 8: // Bunny ears
      for (const x of [-13, 9]) {
        c.fillStyle = '#fff';
        oval(c, x, -46, 9, 27, x * 0.012);
        c.fillStyle = '#ffb3cf';
        oval(c, x, -45, 4.5, 19, x * 0.012);
      }
      break;
    case 9: // Pirate hat
      c.fillStyle = '#23262f';
      c.beginPath();
      c.moveTo(-42, -13);
      c.quadraticCurveTo(-26, -20, -23, -39);
      c.quadraticCurveTo(0, -56, 23, -39);
      c.quadraticCurveTo(26, -20, 42, -13);
      c.quadraticCurveTo(0, -25, -42, -13);
      c.fill();
      c.fillStyle = '#ffd43d';
      shape(c, 0, -43, 4, -35, 12, -34, 6, -29, 8, -21, 0, -26, -8, -21, -6, -29, -12, -34, -4, -35);
      break;
    case 10: // Shark fin
      c.fillStyle = '#6b8299';
      c.beginPath();
      c.moveTo(-22, -15);
      c.quadraticCurveTo(-18, -46, 12, -58);
      c.quadraticCurveTo(4, -34, 20, -17);
      c.closePath();
      c.fill();
      c.fillStyle = '#90a6bb';
      shape(c, -10, -20, 1, -44, 2, -22);
      break;
    case 11: // Crown
      c.fillStyle = '#ffcf33';
      shape(c, -24, -15, -28, -46, -13, -31, 0, -52, 13, -31, 28, -46, 24, -15);
      c.fillStyle = '#e5484d';
      circle(c, 0, -25, 4.5);
      c.fillStyle = '#48a6f5';
      circle(c, -13, -23, 3.5);
      circle(c, 13, -23, 3.5);
      break;
  }
}

export type Mood = 'happy' | 'cheer' | 'sad' | 'wow';

/** A blob standing at 0,0 (its feet), facing right if `face` is 1. `squash` -0.5 (stretched) to 0.5 (flat). */
export function drawFigure(c: Ctx, look: Look, face: 1 | -1, o: { size?: number; squash?: number; mood?: Mood; run?: number; blink?: boolean; glow?: number; see?: [number, number] } = {}) {
  const col = COLOURS[look.c];
  const k = o.size ?? 1;
  const sq = o.squash ?? 0;
  c.save();
  c.scale(face * k * (1 + sq * 0.26), k * (1 - sq * 0.26));
  c.translate(0, -BODY_R);
  if (o.glow) {
    const halo = c.createRadialGradient(0, -20, 30, 0, -20, 104);
    halo.addColorStop(0, `rgb(255 190 40 / ${Math.round(75 * o.glow)}%)`);
    halo.addColorStop(1, 'rgb(255 120 0 / 0%)');
    c.fillStyle = halo;
    circle(c, 0, -20, 104);
  }
  // Body and head as one soft shape.
  c.beginPath();
  c.moveTo(-BODY_R, 6);
  c.bezierCurveTo(-BODY_R - 2, -26, -30, -36, -HEAD_R, HEAD_DY - 1);
  c.arc(0, HEAD_DY, HEAD_R, Math.PI, 0);
  c.bezierCurveTo(30, -36, BODY_R + 2, -26, BODY_R, 6);
  c.bezierCurveTo(BODY_R + 1, 38, 30, BODY_R, 0, BODY_R);
  c.bezierCurveTo(-30, BODY_R, -BODY_R - 1, 38, -BODY_R, 6);
  c.closePath();
  const g = c.createLinearGradient(0, HEAD_DY - HEAD_R, 0, BODY_R);
  g.addColorStop(0, col.light);
  g.addColorStop(0.42, col.body);
  g.addColorStop(1, col.dark);
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = col.dark;
  c.stroke();
  c.save();
  c.clip();
  c.fillStyle = 'rgb(255 255 255 / 30%)';
  oval(c, -19, -14, 13, 32, 0.35);
  oval(c, -10, HEAD_DY - 11, 9, 6, -0.4);
  c.fillStyle = 'rgb(255 255 255 / 20%)';
  oval(c, 8, 26, 26, 14);
  c.restore();

  c.translate(o.run ?? 0, HEAD_DY);
  const mood = o.mood ?? 'happy';
  const [lx, ly] = o.see ?? [2, 0];
  for (const ex of [-4, 15]) {
    c.fillStyle = '#fff';
    oval(c, ex, -3, 8.5, o.blink ? 1.5 : 10);
    if (!o.blink) {
      c.fillStyle = '#1e2833';
      circle(c, ex + lx, -3 + ly, 4.6);
      c.fillStyle = '#fff';
      circle(c, ex + lx + 1.5, -5 + ly, 1.6);
    }
  }
  c.strokeStyle = '#1e2833';
  c.fillStyle = '#7a1f2b';
  c.lineWidth = 2.8;
  c.lineCap = 'round';
  c.beginPath();
  if (mood === 'cheer') {
    c.arc(6, 12, 9, 0, Math.PI);
    c.closePath();
    c.fill();
  } else if (mood === 'wow') {
    c.ellipse(6, 16, 5, 7, 0, 0, Math.PI * 2);
    c.fill();
  } else if (mood === 'sad') c.arc(6, 21, 7, 1.15 * Math.PI, 1.85 * Math.PI);
  else c.arc(6, 11, 7, 0.12 * Math.PI, 0.88 * Math.PI);
  c.stroke();
  drawHat(c, look.h);
  c.restore();
}

export function drawBlob(c: Ctx, b: Blob, look: Look, face: 1 | -1, o: Parameters<typeof drawFigure>[3] = {}) {
  c.save();
  c.translate(b.x, b.y + BODY_R * sizeOf(b));
  drawFigure(c, look, face, { size: sizeOf(b), ...o });
  c.restore();
}

/** A ball of radius `r` centred at 0,0. */
export function drawBall(c: Ctx, kind: number, r: number) {
  c.save();
  c.scale(r / 20, r / 20);
  c.beginPath();
  c.arc(0, 0, 20, 0, Math.PI * 2);
  c.fillStyle = '#fff';
  c.fill();
  c.save();
  c.clip();
  const name = BALLS[kind]?.name;
  if (name === 'Watermelon') {
    c.fillStyle = '#4caf50';
    c.fillRect(-20, -20, 40, 40);
    c.strokeStyle = '#1f7a35';
    c.lineWidth = 5;
    for (const x of [-15, 0, 15]) {
      c.beginPath();
      c.moveTo(x * 0.3, -21);
      c.quadraticCurveTo(x * 1.9, 0, x * 0.3, 21);
      c.stroke();
    }
  } else if (name === 'Kiwi slice') {
    c.fillStyle = '#8a5a2b';
    c.fillRect(-20, -20, 40, 40);
    c.fillStyle = '#8fce3c';
    circle(c, 0, 0, 17);
    c.fillStyle = '#f4f8d8';
    circle(c, 0, 0, 6);
    c.fillStyle = '#222';
    for (let i = 0; i < 10; i++) oval(c, Math.cos(i * 0.628) * 10, Math.sin(i * 0.628) * 10, 2.4, 1.3, i * 0.628);
  } else if (name === 'Rainbow') {
    ['#e5484d', '#ff9f1c', '#ffe14d', '#4caf50', '#3aa0f0', '#8b5cf6'].forEach((col, i) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, 22, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3);
      c.fill();
    });
  } else if (name === 'Donut') {
    c.fillStyle = '#e2a45c';
    c.fillRect(-20, -20, 40, 40);
    c.fillStyle = '#ff8cc0';
    circle(c, 0, 0, 16.5);
    ['#fff', '#ffe14d', '#48a6f5', '#7ccb3f'].forEach((col, i) => {
      c.fillStyle = col;
      for (const a of [i * 1.57 + 0.3, i * 1.57 + 1.1]) oval(c, Math.cos(a) * 12, Math.sin(a) * 12, 3, 1.4, a);
    });
    c.fillStyle = '#8a5a2b';
    circle(c, 0, 0, 5.5);
  } else if (name === 'Little planet') {
    c.fillStyle = '#5b6ee1';
    c.fillRect(-20, -20, 40, 40);
    c.fillStyle = '#8f9cff';
    c.fillRect(-20, -9, 40, 6);
    c.fillStyle = '#ffd43d';
    c.fillRect(-20, 2, 40, 4);
    c.fillStyle = '#3f4fb8';
    circle(c, 7, 11, 4);
    circle(c, -9, -13, 3);
  } else {
    ['#ff5a4e', '#fff', '#ffc93c', '#fff', '#2f8fe6', '#fff'].forEach((col, i) => {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(-3, -4);
      c.arc(0, 0, 24, (i * Math.PI) / 3 + 0.2, ((i + 1) * Math.PI) / 3 + 0.2);
      c.fill();
    });
    c.fillStyle = '#fff';
    circle(c, -3, -4, 4);
  }
  c.restore();
  c.strokeStyle = 'rgb(30 40 50 / 45%)';
  c.lineWidth = 1.8;
  c.beginPath();
  c.arc(0, 0, 19.2, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}

/** Points at a ball that has flown off the top of the screen. `y` is the top edge. */
export function drawHighBall(c: Ctx, x: number, y: number, kind: number) {
  c.fillStyle = '#fff';
  shape(c, x, y + 6, x - 17, y + 32, x + 17, y + 32);
  c.save();
  c.translate(x, y + 50);
  drawBall(c, kind, 15);
  c.restore();
}
