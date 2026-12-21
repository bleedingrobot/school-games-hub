// ---------------------------------------------------------------------------
// Rugby ball: a prolate spheroid lathed around its long (local Y) axis, with a
// generated panel texture: four seams, a stripe band and a generic mark.
// ---------------------------------------------------------------------------
import * as THREE from 'three';
import { role } from './materials.js';

// Slightly larger than a real ball (~0.28 m) so it reads on a phone
export const BALL_LENGTH = 0.34;
export const BALL_RADIUS_VIS = 0.105;

function ballProfile(segments = 20) {
  const pts = [];
  const half = BALL_LENGTH / 2;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments; // 0 = bottom tip, 1 = top tip
    const y = -half + t * BALL_LENGTH;
    const u = y / half;
    const r = BALL_RADIUS_VIS * Math.pow(Math.max(0, 1 - u * u), 0.62);
    pts.push(new THREE.Vector2(Math.max(r, 0.0015), y));
  }
  return pts;
}

/**
 * School Games Hub: ball designs. `classic` is the original ball and is free; each other one is unlocked in the game
 * with a right answer (src/hub.js). `base` fills the ball, `bands` are the stripes round its middle, `mark` the diamonds.
 */
export const BALLS = [
  { id: 'classic', name: 'Classic', base: '#f5f2ea', bands: ['#c8102e', '#161616', '#161616', '#f2b705'], mark: '#161616' },
  { id: 'night', name: 'Midnight', base: '#1d1d1f', bands: ['#ffffff', '#9aa0a8', '#9aa0a8', '#ffffff'], mark: '#ffffff' },
  { id: 'pohutukawa', name: 'Pōhutukawa', base: '#d42a2a', bands: ['#2f7a3a', '#ffe08a', '#ffe08a', '#2f7a3a'], mark: '#ffe08a' },
  { id: 'kowhai', name: 'Kōwhai', base: '#f6c624', bands: ['#3f7d2c', '#ffffff', '#ffffff', '#3f7d2c'], mark: '#3f7d2c' },
  { id: 'tui', name: 'Tūī', base: '#163f4f', bands: ['#ffffff', '#5fc7c0', '#5fc7c0', '#ffffff'], mark: '#ffffff' },
  { id: 'paua', name: 'Pāua', base: '#1fa6a0', bands: ['#5a3fa8', '#e8f7ff', '#e8f7ff', '#5a3fa8'], mark: '#5a3fa8' },
  { id: 'gold', name: 'Golden', base: '#e8b923', bands: ['#fff3b0', '#8a6410', '#8a6410', '#fff3b0'], mark: '#8a6410' },
];

function drawBall(g, design) {
  g.fillStyle = design.base;
  g.fillRect(0, 0, 512, 256);
  // Stripe bands (u runs around the ball, v along it)
  const rows = [[92, 14], [110, 6], [140, 6], [150, 14]];
  rows.forEach(([y, h], i) => {
    g.fillStyle = design.bands[i];
    g.fillRect(0, y, 512, h);
  });
  // Generic mark on two opposite panels: a simple diamond, no branding
  for (const x of [64, 320]) {
    g.fillStyle = design.mark;
    g.beginPath();
    g.moveTo(x, 40);
    g.lineTo(x + 22, 62);
    g.lineTo(x, 84);
    g.lineTo(x - 22, 62);
    g.fill();
  }
  // Four seams
  g.fillStyle = 'rgba(60, 50, 40, 0.75)';
  for (let k = 0; k < 4; k++) g.fillRect(k * 128 - 1.5, 0, 3, 256);
}

function ballTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  drawBall(c.getContext('2d'), BALLS[0]);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Repaints the ball (its texture's own canvas) in one of BALLS. */
export function paintBall(ball, id) {
  const design = BALLS.find((b) => b.id === id) ?? BALLS[0];
  const tex = ball.userData.map;
  drawBall(tex.image.getContext('2d'), design);
  tex.needsUpdate = true;
}

/** A small flat picture of a ball design, for the ball picker. */
export function ballSwatch(id, size = 72) {
  const design = BALLS.find((b) => b.id === id) ?? BALLS[0];
  const c = document.createElement('canvas');
  c.width = size * 2;
  c.height = size;
  const g = c.getContext('2d');
  g.save();
  g.beginPath();
  g.ellipse(size, size / 2, size * 0.95, size * 0.45, 0, 0, Math.PI * 2);
  g.clip();
  g.scale((size * 2) / 256, size / 256);
  // Turn the texture so the bands run across the swatch's short way, like the ball seen side on.
  g.translate(256, 0);
  g.rotate(Math.PI / 2);
  const t = document.createElement('canvas');
  t.width = 512;
  t.height = 256;
  drawBall(t.getContext('2d'), design);
  g.drawImage(t, 0, 0, 256, 256);
  g.restore();
  g.strokeStyle = 'rgba(0,0,0,0.45)';
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(size, size / 2, size * 0.95 - 1, size * 0.45 - 1, 0, 0, Math.PI * 2);
  g.stroke();
  return c;
}

export function createBall(scene) {
  const geo = new THREE.LatheGeometry(ballProfile(), 32);
  const ball = role(new THREE.Mesh(geo), 'ball');
  ball.castShadow = true;
  ball.userData.outline = true;
  ball.userData.map = ballTexture();
  scene.add(ball);
  return ball;
}

// ---------------------------------------------------------------------------
// Kicking tee: weighted base, short stem, cupped top
// ---------------------------------------------------------------------------
export const TEE_HEIGHT = 0.07;

export function createTee(scene) {
  const profile = [
    [0.0, 0.0], [0.11, 0.0], [0.115, 0.008], [0.1, 0.016], [0.04, 0.026],
    [0.03, 0.05], [0.045, 0.062], [0.06, TEE_HEIGHT], [0.052, TEE_HEIGHT], [0.03, 0.058], [0.0, 0.056],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const tee = role(new THREE.Mesh(new THREE.LatheGeometry(profile, 24)), 'tee');
  tee.castShadow = true;
  scene.add(tee);
  return tee;
}
