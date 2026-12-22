/** The pelican and its springy bike, drawn with a canvas: Bukati's own drawing, with the garage's colours and hats. */
import { WHEEL_R } from './phys';
import type { Hat, Ride } from './rides';

type C = CanvasRenderingContext2D;
export interface Pose {
  x: number; y: number; angle: number; dir: number;
  /** -1 to 1 while it turns round. */
  face: number;
  rear: { x: number; y: number; rot: number }; front: { x: number; y: number; rot: number };
  pedal: number; flap: number; flapping: boolean; beak: number; neck: number; pouch: number; t: number;
}

const line = (c: C, colour: string, width: number, ...p: [number, number][]) => {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
};
const dot = (c: C, colour: string, x: number, y: number, r: number) => { c.fillStyle = colour; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
const shape = (c: C, colour: string, ...p: [number, number][]) => { c.fillStyle = colour; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };

function wheel(c: C, w: Pose['rear'], hub: string): void {
  c.save();
  c.translate(w.x, w.y);
  c.rotate(w.rot);
  dot(c, '#141b24', 0, 0, WHEEL_R);
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; line(c, '#46566e', 0.09, [Math.cos(a) * (WHEEL_R - 0.1), Math.sin(a) * (WHEEL_R - 0.1)], [Math.cos(a) * WHEEL_R, Math.sin(a) * WHEEL_R]); }
  c.strokeStyle = '#e2e8f0';
  c.lineWidth = 0.09;
  c.beginPath();
  c.arc(0, 0, WHEEL_R * 0.72, 0, Math.PI * 2);
  c.stroke();
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3, r = WHEEL_R * 0.7; line(c, '#94a3b8', 0.045, [-Math.cos(a) * r, -Math.sin(a) * r], [Math.cos(a) * r, Math.sin(a) * r]); }
  dot(c, hub, 0, 0, 0.15);
  c.restore();
}

function spring(c: C, [x1, y1]: [number, number], w: { x: number; y: number }, coils: number, width: number, colour: string): void {
  const dx = w.x - x1, dy = w.y - y1, len = Math.hypot(dx, dy) || 1, n = coils * 2, pts: [number, number][] = [[x1, y1]];
  for (let i = 1; i < n; i++) { const t = i / n, s = i % 2 ? -width : width; pts.push([x1 + dx * t - (dy / len) * s, y1 + dy * t + (dx / len) * s]); }
  line(c, colour, 0.075, ...pts, [w.x, w.y]);
}

/** On its head, with the head's middle at 0, 0 and the beak to the right. */
function hat(c: C, kind: Hat, colour: string, t: number): void {
  c.lineWidth = 0.05;
  if (kind === 'helmet' || kind === 'viking' || kind === 'ninja' || kind === 'astro') {
    c.fillStyle = colour;
    c.strokeStyle = kind === 'ninja' ? '#8dff5a' : '#ffffff';
    c.beginPath();
    c.arc(-0.06, -0.1, 0.27, Math.PI * 0.85, Math.PI * 2.08);
    c.closePath();
    c.fill();
    c.stroke();
    if (kind === 'viking') { shape(c, '#fff4d6', [-0.3, -0.18], [-0.52, -0.5], [-0.2, -0.3]); shape(c, '#fff4d6', [0.12, -0.26], [0.36, -0.54], [0.2, -0.16]); }
    if (kind === 'ninja') shape(c, '#8dff5a', [-0.3, -0.1], [-0.62, -0.22 + Math.sin(t * 11) * 0.06], [-0.6, -0.04 + Math.sin(t * 11) * 0.06]);
    if (kind === 'astro') { c.strokeStyle = 'rgba(160,230,255,.95)'; c.fillStyle = 'rgba(160,230,255,.28)'; c.beginPath(); c.arc(0.02, -0.08, 0.42, 0, Math.PI * 2); c.fill(); c.stroke(); }
  } else if (kind === 'cap') { c.fillStyle = colour; c.beginPath(); c.arc(-0.06, -0.14, 0.26, Math.PI, Math.PI * 2); c.fill(); shape(c, colour, [-0.3, -0.16], [-0.58, -0.08], [-0.3, -0.06]); } else if (kind === 'cowboy') {
    c.fillStyle = colour;
    c.beginPath();
    c.ellipse(-0.06, -0.24, 0.48, 0.09, -0.06, 0, Math.PI * 2);
    c.fill();
    shape(c, colour, [-0.28, -0.26], [-0.24, -0.58], [-0.06, -0.5], [0.12, -0.6], [0.18, -0.26]);
    line(c, '#ffd23f', 0.05, [-0.27, -0.33], [0.17, -0.34]);
  } else if (kind === 'pirate') { shape(c, colour, [-0.46, -0.16], [-0.3, -0.52], [0.0, -0.62], [0.24, -0.5], [0.36, -0.16]); dot(c, '#fff', -0.04, -0.38, 0.09); line(c, '#ffd23f', 0.05, [-0.45, -0.17], [0.35, -0.17]); } else if (kind === 'crown') {
    shape(c, colour, [-0.3, -0.2], [-0.34, -0.58], [-0.18, -0.4], [-0.05, -0.64], [0.08, -0.4], [0.24, -0.58], [0.2, -0.2]);
    dot(c, '#ff4757', -0.05, -0.3, 0.06);
  } else if (kind === 'wizard') { shape(c, colour, [-0.42, -0.18], [-0.3, -0.98], [0.3, -0.2]); dot(c, '#ffe14a', -0.14, -0.44, 0.06); dot(c, '#ffe14a', -0.24, -0.7, 0.04); } else if (kind === 'chef') {
    c.fillStyle = colour;
    c.fillRect(-0.28, -0.42, 0.44, 0.24);
    for (const [x, y, r] of [[-0.24, -0.5, 0.17], [-0.06, -0.58, 0.2], [0.14, -0.5, 0.17]]) dot(c, colour, x, y, r);
    line(c, '#d6dde8', 0.04, [-0.28, -0.24], [0.16, -0.24]);
  } else if (kind === 'party') { shape(c, colour, [-0.24, -0.24], [-0.1, -0.86], [0.14, -0.28]); line(c, '#ffe14a', 0.06, [-0.18, -0.46], [0.05, -0.5]); dot(c, '#fff', -0.1, -0.86, 0.08); } else {
    for (let i = 0; i < 5; i++) dot(c, colour, -0.12 + Math.cos(i * 1.257) * 0.11, -0.3 + Math.sin(i * 1.257) * 0.11, 0.085);
    dot(c, '#ff8a2b', -0.12, -0.3, 0.07);
  }
}

export function drawRider(c: C, p: Pose, r: Ride): void {
  c.lineCap = 'round';
  c.lineJoin = 'round';
  wheel(c, p.rear, r.hub);
  wheel(c, p.front, r.hub);
  const cos = Math.cos(p.angle), sin = Math.sin(p.angle);
  const at = (x: number, y: number): [number, number] => [p.x + x * p.face * cos - y * sin, p.y + x * p.face * sin + y * cos];
  const post = at(-0.32, -0.32), top = at(0.62, -0.38);
  line(c, '#94a3b8', 0.13, at(-0.35, 0.22), [p.rear.x, p.rear.y]);
  spring(c, post, p.rear, 6, 0.13, r.spring);
  line(c, '#cbd5e1', 0.14, top, [p.front.x, p.front.y]);
  spring(c, at(0.72, 0.08), p.front, 5, 0.11, r.spring);
  line(c, r.frame, 0.18, post, top, at(-0.05, 0.32), post);
  line(c, '#e2e8f0', 0.1, top, at(0.52, -0.62));

  c.save();
  c.translate(p.x, p.y);
  c.rotate(p.angle);
  c.scale(p.face || 0.01, 1);
  const px = -0.05 + Math.cos(p.pedal) * 0.18, py = 0.32 + Math.sin(p.pedal) * 0.18;
  line(c, '#e06d1b', 0.1, [-0.32, -0.35], [-0.08, 0.02], [px, py]);
  shape(c, '#dfe5ee', [-0.65, -0.38], [-1.05, -0.58], [-0.98, -0.35], [-1.08, -0.22], [-0.62, -0.22]);
  c.fillStyle = r.body;
  c.strokeStyle = 'rgba(70,90,120,.45)';
  c.lineWidth = 0.05;
  c.beginPath();
  c.ellipse(-0.22, -0.52, 0.52, 0.34, -0.22, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  line(c, '#ff8a2b', 0.11, [-0.28, -0.36], [-0.02 + Math.cos(p.pedal) * 0.06, -0.08 + Math.sin(p.pedal) * 0.06], [px, py]);
  shape(c, '#ff7b1c', [px, py], [px + 0.24, py + 0.06], [px + 0.18, py - 0.08]);

  // The neck, the pouch (fuller with every fish) and the beak.
  c.save();
  c.translate(0.04, -0.76);
  c.rotate(p.neck);
  c.strokeStyle = r.body;
  c.lineWidth = 0.24;
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(-0.18, -0.28, -0.05, -0.52);
  c.stroke();
  c.translate(-0.05, -0.56);
  const swell = 0.2 + p.pouch * 0.05 + p.beak * 0.14;
  c.fillStyle = '#ff922b';
  c.strokeStyle = '#d9650f';
  c.lineWidth = 0.05;
  c.beginPath();
  c.moveTo(0.08, -0.04);
  c.quadraticCurveTo(0.45, 0.4 + swell, 0.92, -0.06 + p.beak * 0.12);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#ffb82b';
  c.strokeStyle = '#e07a16';
  c.beginPath();
  c.moveTo(0.05, -0.14);
  c.lineTo(0.96, -0.12 - p.beak * 0.1);
  c.quadraticCurveTo(1.04, -0.04, 0.92, -0.02 - p.beak * 0.08);
  c.lineTo(0.05, -0.03);
  c.closePath();
  c.fill();
  c.stroke();
  dot(c, r.body, -0.04, -0.06, 0.25);
  hat(c, r.hat, r.hatColour, p.t);
  dot(c, '#fff', 0.09, -0.12, 0.085);
  dot(c, '#17202e', 0.115, -0.115, 0.05);
  c.restore();

  const wave = Math.sin(p.t * 12) * 0.1;
  c.fillStyle = r.scarf;
  c.beginPath();
  c.moveTo(0.05, -0.86);
  c.quadraticCurveTo(-0.45, -0.99 + wave, -0.92, -0.82 - wave);
  c.lineTo(-0.86, -0.66 - wave);
  c.quadraticCurveTo(-0.4, -0.8 + wave, 0.05, -0.72);
  c.closePath();
  c.fill();

  // The wing: tucked on the handlebar, or up and beating.
  c.fillStyle = r.body;
  c.strokeStyle = 'rgba(70,90,120,.7)';
  c.lineWidth = 0.05;
  c.beginPath();
  if (p.flapping) {
    const up = Math.sin(p.flap) * 0.85;
    c.moveTo(0.12, -0.62);
    c.quadraticCurveTo(-0.1, -0.7 - up * 0.9, -0.75, -0.72 - up * 1.25);
    c.quadraticCurveTo(-0.55, -0.5 - up * 0.45, -0.42, -0.42);
  } else {
    c.moveTo(-0.18, -0.62);
    c.quadraticCurveTo(0.15, -0.9, 0.52, -0.62);
    c.quadraticCurveTo(0.12, -0.36, -0.25, -0.45);
  }
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();
}

/** Standing still, for the garage. */
export function rideCanvas(r: Ride): HTMLCanvasElement {
  const el = document.createElement('canvas');
  el.width = 300;
  el.height = 250;
  const c = el.getContext('2d')!;
  c.translate(142, 158);
  c.scale(66, 66);
  drawRider(c, { x: 0, y: 0, angle: -0.05, dir: 1, face: 1, rear: { x: -1.22, y: 0.7, rot: 0.3 }, front: { x: 1.22, y: 0.6, rot: 0.1 }, pedal: 1, flap: 0, flapping: false, beak: 0.2, neck: 0, pouch: 1, t: 0.4 }, r);
  return el;
}
