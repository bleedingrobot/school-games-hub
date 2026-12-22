/**
 * Boundshot's pictures, all drawn in code after Joshua Garrison's Boundshot (MIT): the places, the ground and the six tanks.
 * Drawn in the game's own units (a 1400 by 720 field).
 */
import { COL, COLS, FIELD_H, FIELD_W, PAINTS, PLACES, TANKS, type Place } from '../../../shared/boundshot/config';
import { groundY } from '../../../shared/boundshot/field';

type Ctx = CanvasRenderingContext2D;
const INK = '#26222e';

function round(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
const shape = (c: Ctx, fill: string, line = 2.2) => {
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = line;
  c.strokeStyle = INK;
  c.stroke();
};
const ball = (c: Ctx, x: number, y: number, r: number, fill: string) => {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
};

export interface TankLook {
  tank: number;
  paint: number;
  /** Degrees: 0 right, 90 up, 180 left. */
  angle: number;
  size: number;
  /** Sooty, with a white flag. */
  out?: boolean;
  flash?: boolean;
  /** Seconds, for wheels, legs and floating. */
  time?: number;
  rolling?: boolean;
}

/** A tank at (0, 0), its middle; its feet are 12 below. */
export function drawTank(c: Ctx, look: TankLook) {
  const t = TANKS[look.tank];
  const paint = PAINTS[look.paint];
  const colour = look.flash ? '#ffffff' : look.out ? '#77737d' : paint.colour ?? t.colour;
  const accent = look.out ? '#4d4a55' : paint.colour ? paint.accent : t.accent;
  const face = look.angle > 90 ? -1 : 1;
  const time = look.time ?? 0;
  c.save();
  // Stand on the ground whatever the size.
  c.translate(0, 12);
  c.scale(1.35 * look.size, 1.35 * look.size);
  c.translate(0, -12);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.22)';
  c.beginPath();
  c.ellipse(0, 12, 22, 4, 0, 0, Math.PI * 2);
  c.fill();
  const lift = t.id === 'wisp' && !look.out ? Math.sin(time * 3) * 1.6 - 2 : 0;
  const top = t.id === 'strider' ? -14 : t.id === 'wisp' ? -7 + lift : -9;
  // The barrel, behind the body.
  c.save();
  c.translate(0, top);
  c.rotate((-(look.out ? (face > 0 ? -12 : 192) : look.angle) * Math.PI) / 180);
  const fat = t.id === 'crater' ? 5 : t.id === 'zipper' ? 3 : 3.8;
  if (t.id === 'zipper') {
    round(c, 0, -5.4, 20, 4.8, 2);
    shape(c, accent);
    round(c, 0, 0.6, 20, 4.8, 2);
    shape(c, accent);
  } else {
    round(c, 0, -fat, 20, fat * 2, 2);
    shape(c, accent);
    round(c, 16, -fat - 1.4, 6, fat * 2 + 2.8, 2);
    shape(c, t.id === 'wisp' ? '#fff3a6' : INK, 1.6);
  }
  c.restore();
  if (t.id === 'strider') {
    c.strokeStyle = INK;
    c.lineWidth = 5.5;
    for (const [i, hip] of [-8, 8].entries()) {
      const step = look.rolling ? Math.sin(time * 12 + i * Math.PI) * 4 : 0;
      c.beginPath();
      c.moveTo(hip, -5);
      c.lineTo(hip - 6 * face, 3);
      c.lineTo(hip + step, 11);
      c.stroke();
      round(c, hip + step - 6, 8.5, 12, 4.5, 2);
      shape(c, accent, 1.6);
    }
    round(c, -16, -23, 32, 20, 7);
    shape(c, colour);
    round(c, -16 * face - 5, -27, 10, 12, 3);
    shape(c, '#9a7240', 1.8);
  } else if (t.id === 'wisp') {
    const glow = c.createRadialGradient(0, 8, 1, 0, 8, 15);
    glow.addColorStop(0, 'rgba(190,255,250,.95)');
    glow.addColorStop(1, 'rgba(190,255,250,0)');
    c.fillStyle = look.out ? 'transparent' : glow;
    c.fillRect(-16, -2, 32, 16);
    c.beginPath();
    c.arc(0, -4 + lift, 12, Math.PI, 0);
    shape(c, colour);
    c.beginPath();
    c.ellipse(0, -2 + lift, 23, 6.5, 0, 0, Math.PI * 2);
    shape(c, accent);
    for (const x of [-15, -5, 5, 15]) ball(c, x, -1 + lift, 1.8, '#fff3a6');
  } else {
    round(c, -21, 0, 42, 12, 6);
    shape(c, '#4a4753');
    for (let i = -1; i <= 1; i++) {
      ball(c, i * 12, 6, 4, '#b8b4c2');
      c.save();
      c.translate(i * 12, 6);
      c.rotate(look.rolling ? time * 9 * face : 0);
      c.fillStyle = '#4a4753';
      c.fillRect(-3, -0.8, 6, 1.6);
      c.restore();
    }
    const wide = t.id === 'crater' ? 19 : t.id === 'zipper' ? 15 : 17;
    round(c, -wide, -12, wide * 2, 15, 6);
    shape(c, colour);
    c.fillStyle = accent;
    c.fillRect(-wide + 2, -2, wide * 2 - 4, 3);
    c.beginPath();
    c.arc(0, -11, t.id === 'crater' ? 11 : 10, Math.PI, 0);
    c.closePath();
    shape(c, colour);
    if (t.id === 'ricochet') {
      c.beginPath();
      c.arc(-9 * face, -14, 3.4, 0, Math.PI * 2);
      shape(c, '#fff3a6', 1.6);
    }
  }
  // Friendly eyes that look where it aims.
  const ey = t.id === 'strider' ? -15 : t.id === 'wisp' ? -8 + lift : -13;
  for (const x of [1, 8]) {
    const ex = (x - 1.5) * face;
    if (look.out) {
      c.strokeStyle = INK;
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(ex - 2, ey - 2);
      c.lineTo(ex + 2, ey + 2);
      c.moveTo(ex + 2, ey - 2);
      c.lineTo(ex - 2, ey + 2);
      c.stroke();
      continue;
    }
    c.beginPath();
    c.arc(ex, ey, 3.6, 0, Math.PI * 2);
    shape(c, '#fff', 1.3);
    const a = (look.angle * Math.PI) / 180;
    ball(c, ex + Math.cos(a) * 1.4, ey - Math.sin(a) * 1.4, 1.7, INK);
  }
  c.fillStyle = 'rgba(255,255,255,.35)';
  c.beginPath();
  c.ellipse(-5 * face, t.id === 'strider' ? -19 : -17, 4, 1.8, -0.4 * face, 0, Math.PI * 2);
  if (!look.out && t.id !== 'wisp') c.fill();
  if (look.out) {
    c.strokeStyle = '#8a6a3a';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-10 * face, -14);
    c.lineTo(-10 * face, -40);
    c.stroke();
    const wave = Math.sin(time * 6) * 2;
    c.beginPath();
    c.moveTo(-10 * face, -40);
    c.quadraticCurveTo(-18 * face, -44 + wave, -28 * face, -39);
    c.lineTo(-28 * face, -27);
    c.quadraticCurveTo(-18 * face, -31 + wave, -10 * face, -27);
    c.closePath();
    shape(c, '#fff', 1.6);
  }
  c.restore();
}

export function cloud(c: Ctx, x: number, y: number, r: number) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.arc(x + r * 0.95, y + 6, r * 0.72, 0, Math.PI * 2);
  c.arc(x - r * 0.9, y + 8, r * 0.62, 0, Math.PI * 2);
  c.arc(x + r * 0.3, y + 12, r * 0.7, 0, Math.PI * 2);
  c.fill();
}

/** Sky, sun and far hills, from x `left` to `right` and up from `top` (the field may be wider and taller on some screens). */
export function drawPlace(c: Ctx, place: number, left: number, right: number, top: number) {
  const p: Place = PLACES[place];
  const w = right - left;
  const sky = c.createLinearGradient(0, top, 0, 520);
  p.sky.forEach((s, i) => sky.addColorStop(i / 2, s));
  c.fillStyle = sky;
  c.fillRect(left, top, w, FIELD_H - top);
  if (p.id === 'moon') {
    for (let i = 0; i < 130; i++) ball(c, left + ((i * 379.3) % w), top + ((i * 173.7) % (520 - top)), 0.8 + (i % 4) * 0.5, `rgba(255,255,255,${0.35 + (i % 5) * 0.13})`);
    // The Earth.
    ball(c, 1130, 190, 62, '#3b8fe0');
    c.save();
    c.beginPath();
    c.arc(1130, 190, 62, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = '#58b968';
    for (const [x, y, rx, ry] of [[1105, 165, 28, 16], [1150, 205, 22, 26], [1090, 220, 14, 10], [1165, 150, 14, 8]]) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0.4, 0, Math.PI * 2);
      c.fill();
    }
    ball(c, 1165, 215, 66, 'rgba(10,14,50,.28)');
    c.restore();
  } else {
    ball(c, 1080, 170, 62, 'rgba(255,246,190,.45)');
    ball(c, 1080, 170, 44, '#ffe884');
  }
  // Two rows of far hills, in each place's own shape.
  for (const [row, colour] of p.far.entries()) {
    const base = 430 + row * 55;
    c.fillStyle = colour;
    c.beginPath();
    c.moveTo(left, FIELD_H);
    for (let x = left; x <= right + 12; x += 12) {
      let y = base + Math.sin(x * 0.006 + row * 2.4) * 34 + Math.sin(x * 0.015 + row) * 14;
      if (p.id === 'canyon' || p.id === 'windrift') y = base - (Math.sin(x * 0.0085 + row * 3) > 0.15 ? 78 : 0) - (Math.sin(x * 0.021 + row) > 0.7 ? 26 : 0);
      else if (p.id === 'spires') y = base + 30 - Math.abs(((x + 4000 + row * 90) % 230) - 115) * 1.15;
      else if (p.id === 'moon') y = base + 28 + Math.sin(x * 0.009 + row * 2) * 22;
      c.lineTo(x, y);
    }
    c.lineTo(right + 12, FIELD_H);
    c.closePath();
    c.fill();
  }
}

function groundPath(c: Ctx, g: readonly number[], left: number, right: number) {
  c.moveTo(left, g[0]);
  c.lineTo(0, g[0]);
  for (let i = 1; i < COLS - 1; i++) c.quadraticCurveTo(i * COL, g[i], (i + 0.5) * COL, (g[i] + g[i + 1]) / 2);
  c.lineTo(FIELD_W, g[COLS - 1]);
  c.lineTo(right, g[COLS - 1]);
}

/** The ground as it is now, down to `bottom`. */
export function drawGround(c: Ctx, place: number, g: readonly number[], left: number, right: number, bottom: number) {
  const p = PLACES[place];
  c.save();
  c.beginPath();
  groundPath(c, g, left, right);
  c.lineTo(right, bottom);
  c.lineTo(left, bottom);
  c.closePath();
  const dirt = c.createLinearGradient(0, 300, 0, 720);
  p.dirt.forEach((s, i) => dirt.addColorStop(i / 2, s));
  c.fillStyle = dirt;
  c.fill();
  c.clip();
  // Stones and layers in the dirt stay put as the ground is dug away.
  c.strokeStyle = 'rgba(0,0,0,.1)';
  c.lineWidth = 9;
  for (let row = 0; row < 5; row++) {
    c.beginPath();
    for (let x = left; x <= right + 20; x += 20) c.lineTo(x, 330 + row * 78 + Math.sin(x * 0.008 + row * 1.7) * 18);
    c.stroke();
  }
  for (let i = 0; i < 150; i++) {
    const x = left + ((i * 211.7) % (right - left));
    const y = 300 + ((i * 97.3) % 420);
    c.beginPath();
    c.ellipse(x, y, 4 + (i % 4) * 2.2, 3 + (i % 3) * 1.4, i, 0, Math.PI * 2);
    c.fillStyle = i % 3 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.16)';
    c.fill();
  }
  c.restore();
  c.lineJoin = 'round';
  for (const [line, wide, down] of [[p.tuft, 11, 3], [p.grass, 8, 0]] as const) {
    c.save();
    c.translate(0, down);
    c.beginPath();
    groundPath(c, g, left, right);
    c.strokeStyle = line;
    c.lineWidth = wide;
    c.stroke();
    c.restore();
  }
  if (p.id === 'moon') return;
  c.strokeStyle = p.grass;
  c.lineWidth = 2.4;
  c.lineCap = 'round';
  c.beginPath();
  for (let x = Math.ceil(left / 17) * 17; x < right; x += 17) {
    const y = groundY(g, x);
    const lean = Math.sin(x * 1.7) * 3;
    c.moveTo(x, y);
    c.lineTo(x - 3 + lean, y - 9);
    c.moveTo(x, y);
    c.lineTo(x + 3 + lean, y - 11);
  }
  c.stroke();
}
