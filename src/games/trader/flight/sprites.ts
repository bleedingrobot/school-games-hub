/**
 * Stand-in pictures for the flying scenes, drawn in code: rocks, ice comet, magnetic mine, crates, answer gates, the
 * warp gate, beams and the ships seen from above. Each uses its painting (art/paint.ts flightArt) once there is one.
 */
import { SHIPS } from '../../../../shared/trader/config';
import { drawShip } from '../art/ships';
import { flightArt, imageNow, shipTopArt } from '../art/paint';
import { TAU, clamp, mix, rgba } from '../art/util';

/** Draws the painting `name` centred at (x, y), `size` wide. True if it was there. */
export function paintedAt(g: CanvasRenderingContext2D, name: string, x: number, y: number, size: number, rot = 0): boolean {
  const img = imageNow(flightArt(name));
  if (!img) return false;
  const h = (size * img.naturalHeight) / img.naturalWidth;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.drawImage(img, -size / 2, -h / 2, size, h);
  g.restore();
  return true;
}

/** A tumbling rock. `r` is its radius in pixels. */
export function drawRock(g: CanvasRenderingContext2D, x: number, y: number, r: number, spin: number, seed: number): void {
  if (paintedAt(g, 'rock', x, y, r * 2.3, spin)) return;
  g.save();
  g.translate(x, y);
  g.rotate(spin);
  const n = 9;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const k = 0.78 + 0.22 * Math.abs(Math.sin(seed * 7.1 + i * 2.3));
    g.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k);
  }
  g.closePath();
  const grad = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1);
  grad.addColorStop(0, '#a8a29e');
  grad.addColorStop(1, '#44403c');
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = '#1c1917';
  g.lineWidth = 2.5;
  g.stroke();
  g.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.arc(Math.cos(seed + i * 2.1) * r * 0.4, Math.sin(seed * 2 + i * 2.1) * r * 0.4, r * (0.12 + i * 0.04), 0, TAU);
    g.fill();
  }
  g.restore();
}

/** An ice comet: a pale-blue ball with a tail streaming up the screen. */
export function drawIce(g: CanvasRenderingContext2D, x: number, y: number, r: number, t: number): void {
  if (paintedAt(g, 'ice-comet', x, y, r * 2.6)) return;
  g.save();
  g.translate(x, y);
  const tail = g.createLinearGradient(0, 0, 0, -r * 3.4);
  tail.addColorStop(0, 'rgba(186,230,253,0.7)');
  tail.addColorStop(1, 'rgba(186,230,253,0)');
  g.fillStyle = tail;
  g.beginPath();
  g.moveTo(-r * 0.8, 0);
  g.lineTo(0, -r * 3.4);
  g.lineTo(r * 0.8, 0);
  g.closePath();
  g.fill();
  const ball = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  ball.addColorStop(0, '#ffffff');
  ball.addColorStop(0.6, '#7dd3fc');
  ball.addColorStop(1, '#0369a1');
  g.fillStyle = ball;
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.fill();
  g.strokeStyle = 'rgba(224,242,254,0.9)';
  g.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const a = t * 0.8 + (i / 5) * TAU;
    g.beginPath();
    g.moveTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9);
    g.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25);
    g.stroke();
  }
  g.restore();
}

/** A magnetic mine: a dark ball with spikes and a pulsing purple core. */
export function drawMine(g: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, active: boolean): void {
  const pulse = 0.5 + 0.5 * Math.sin(t * (active ? 12 : 5));
  if (paintedAt(g, 'mine', x, y, r * 2.4)) return;
  g.save();
  g.translate(x, y);
  g.rotate(t * 0.6);
  g.strokeStyle = '#6b7280';
  g.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    g.beginPath();
    g.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
    g.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25);
    g.stroke();
  }
  const ball = g.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
  ball.addColorStop(0, '#6b7280');
  ball.addColorStop(1, '#111827');
  g.fillStyle = ball;
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.fill();
  g.fillStyle = rgba('#c084fc', 0.45 + pulse * 0.55);
  g.beginPath();
  g.arc(0, 0, r * 0.38, 0, TAU);
  g.fill();
  g.restore();
}

/** A salvage crate (the good's little picture on its lid when there is one). */
export function drawCrate(g: CanvasRenderingContext2D, x: number, y: number, s: number, good: string | undefined, t: number): void {
  g.save();
  g.translate(x, y + Math.sin(t * 3 + x) * 3);
  g.shadowColor = 'rgba(253,224,71,0.8)';
  g.shadowBlur = 14;
  if (!paintedAt(g, 'crate', 0, 0, s * 2)) {
    g.fillStyle = '#c28a3b';
    g.fillRect(-s, -s, s * 2, s * 2);
    g.shadowBlur = 0;
    g.strokeStyle = '#6b4416';
    g.lineWidth = 3;
    g.strokeRect(-s, -s, s * 2, s * 2);
    g.beginPath();
    g.moveTo(-s, -s);
    g.lineTo(s, s);
    g.moveTo(s, -s);
    g.lineTo(-s, s);
    g.stroke();
  }
  g.shadowBlur = 0;
  const img = good ? imageNow(good) : undefined;
  if (img) g.drawImage(img, -s * 0.6, -s * 0.6, s * 1.2, s * 1.2);
  g.restore();
}

/** One arch of an answer gate, `w` wide, with its number or word on it. */
export function drawArch(g: CanvasRenderingContext2D, x: number, y: number, w: number, label: string, t: number, glow = 0): void {
  g.save();
  g.translate(x, y);
  const h = w * 0.62;
  if (!paintedAt(g, 'gate', 0, 0, w * 1.05)) {
    const lit = 0.55 + 0.25 * Math.sin(t * 4) + glow;
    g.lineCap = 'round';
    g.strokeStyle = rgba('#38bdf8', 0.25 * lit);
    g.lineWidth = 22;
    arch(g, w, h);
    g.strokeStyle = mix('#0ea5e9', '#ffffff', clamp(lit - 0.3, 0, 0.6));
    g.lineWidth = 9;
    arch(g, w, h);
    g.fillStyle = 'rgba(14,165,233,0.14)';
    g.fillRect(-w * 0.42, -h * 0.5, w * 0.84, h);
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const size = Math.min(w * 0.4, (w * 0.8) / Math.max(2, label.length * 0.55));
  g.font = `900 ${size}px system-ui, sans-serif`;
  g.lineJoin = 'round';
  g.lineWidth = size / 5;
  g.strokeStyle = 'rgba(2,6,23,0.95)';
  g.strokeText(label, 0, 0);
  g.fillStyle = '#fff';
  g.fillText(label, 0, 0);
  g.restore();
}

function arch(g: CanvasRenderingContext2D, w: number, h: number): void {
  g.beginPath();
  g.moveTo(-w * 0.42, h * 0.5);
  g.lineTo(-w * 0.42, -h * 0.1);
  g.quadraticCurveTo(-w * 0.42, -h * 0.55, 0, -h * 0.55);
  g.quadraticCurveTo(w * 0.42, -h * 0.55, w * 0.42, -h * 0.1);
  g.lineTo(w * 0.42, h * 0.5);
  g.stroke();
}

/** The warp gate at the end of a run or chase: glowing rings. `open` 0 to 1 widens it for the flourish. */
export function drawWarpGate(g: CanvasRenderingContext2D, x: number, y: number, w: number, t: number, open = 0): void {
  if (paintedAt(g, 'warp-gate', x, y, w * (1 + open))) return;
  g.save();
  g.translate(x, y);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const r = (w / 2) * (1 - i * 0.18) * (1 + open * 0.6);
    g.strokeStyle = rgba(i % 2 ? '#a78bfa' : '#5eead4', 0.85 - i * 0.15);
    g.lineWidth = 8 - i;
    g.beginPath();
    g.ellipse(0, 0, r, r * 0.55, 0, 0, TAU);
    g.stroke();
  }
  const core = g.createRadialGradient(0, 0, 2, 0, 0, w * 0.4);
  core.addColorStop(0, rgba('#ffffff', 0.5 + 0.3 * Math.sin(t * 6) + open * 0.4));
  core.addColorStop(1, rgba('#7c3aed', 0));
  g.fillStyle = core;
  g.beginPath();
  g.ellipse(0, 0, w * 0.5, w * 0.28, 0, 0, TAU);
  g.fill();
  g.restore();
}

/** The pupil's ship seen from above, nose up, with its engine flame (the painting if there is one, else the drawn ship). */
export function drawPlayerShip(g: CanvasRenderingContext2D, ship: number, x: number, y: number, len: number, tilt: number, t: number, thrust: number, flash = 0, damage = 0): void {
  const top = imageNow(shipTopArt(SHIPS[ship]?.name ?? ''));
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  flame(g, len, t, thrust);
  g.restore();
  if (top) {
    const h = (len * top.naturalHeight) / top.naturalWidth;
    g.save();
    g.translate(x, y);
    g.rotate(-Math.PI / 2 + tilt);
    g.drawImage(top, -len / 2, -h / 2, len, h);
    if (flash > 0) {
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = `rgba(255,255,255,${clamp(flash, 0, 1) * 0.5})`;
      g.beginPath();
      g.ellipse(0, 0, len * 0.5, h * 0.5, 0, 0, TAU);
      g.fill();
    }
    g.restore();
  } else {
    drawShip(g, { side: 'trader', index: ship }, x, y, len / 100, { thrust: 0, t, tilt: -Math.PI / 2 + tilt, flash, damage });
  }
}

/** Engine flame trailing below a ship that points up. */
function flame(g: CanvasRenderingContext2D, len: number, t: number, thrust: number): void {
  const l = len * (0.35 + 0.3 * thrust) * (0.85 + 0.15 * Math.sin(t * 40));
  g.save();
  g.globalCompositeOperation = 'lighter';
  const grad = g.createLinearGradient(0, len * 0.42, 0, len * 0.42 + l);
  grad.addColorStop(0, 'rgba(186,230,253,0.95)');
  grad.addColorStop(0.4, 'rgba(56,189,248,0.6)');
  grad.addColorStop(1, 'rgba(56,189,248,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(-len * 0.1, len * 0.4);
  g.lineTo(0, len * 0.42 + l);
  g.lineTo(len * 0.1, len * 0.4);
  g.closePath();
  g.fill();
  g.restore();
}

/** A pirate ship seen from above, nose down. `art` names a flight painting to try first (rustbeard-1, raider). */
export function drawPirateTop(g: CanvasRenderingContext2D, tier: number, x: number, y: number, len: number, t: number, flash = 0, art?: string, up = false): void {
  if (art) {
    const img = imageNow(flightArt(art));
    if (img) {
      const h = (len * img.naturalHeight) / img.naturalWidth;
      g.save();
      g.translate(x, y);
      if (up) g.rotate(Math.PI);
      g.drawImage(img, -len / 2, -h / 2, len, h);
      g.restore();
      return;
    }
  }
  drawShip(g, { side: 'pirate', index: tier }, x, y, len / 100, { thrust: 0.6, t, tilt: up ? -Math.PI / 2 : Math.PI / 2, flash });
}

/** A meter bar with a label. */
export function drawMeter(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, frac: number, colour: string, label: string, back = '#0f172a'): void {
  g.save();
  g.fillStyle = rgba(back, 0.75);
  g.beginPath();
  g.roundRect(x, y, w, h, h / 2);
  g.fill();
  const f = clamp(frac, 0, 1);
  if (f > 0) {
    g.fillStyle = colour;
    g.beginPath();
    g.roundRect(x, y, Math.max(h, w * f), h, h / 2);
    g.fill();
  }
  g.strokeStyle = 'rgba(226,232,240,0.55)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.roundRect(x, y, w, h, h / 2);
  g.stroke();
  g.font = `800 ${Math.round(h * 0.72)}px system-ui, sans-serif`;
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 3;
  g.strokeStyle = 'rgba(2,6,23,0.9)';
  g.strokeText(label, x + h * 0.5, y + h / 2 + 1);
  g.fillStyle = '#fff';
  g.fillText(label, x + h * 0.5, y + h / 2 + 1);
  g.restore();
}
