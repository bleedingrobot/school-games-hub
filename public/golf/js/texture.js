// The turf is painted once per hole onto a 2D canvas and used as the ground
// texture. Anything flush with the ground — mown stripes, bunkers, the pond
// basin, the tee marker — is paint. Anything that stands off it is geometry.

import { BALL_R, H, W } from './course.js';

const PX = 2048 / W; // texture pixels per world unit

// R2 low-discrepancy sequence. `i * stride % size` looks random and is not: for
// any stride, consecutive samples step by a constant, so the points land on a
// lattice and the "scatter" shows up as diagonal streaks across a bunker. These
// two irrational constants are the 2D generalisation of the golden ratio and
// fill the unit square without that structure.
const R2X = 0.7548776662466927;
const R2Y = 0.5698402909980532;
const scatter = (i, span, phase) => (((i + 1) * (phase ? R2Y : R2X)) % 1) * span;

const GRASS_A = '#4f9d5c';
const GRASS_B = '#58a566';
const SAND = '#e2c890';
const BASIN = '#123f5c';

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function paintTurf(hole) {
  const cv = document.createElement('canvas');
  cv.width = Math.round(W * PX);
  cv.height = Math.round(H * PX);
  const ctx = cv.getContext('2d');
  ctx.scale(PX, PX);

  ctx.fillStyle = GRASS_A;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = GRASS_B;
  for (let y = 0; y < H; y += 76) ctx.fillRect(0, y, W, 38);

  // Mower texture. One path, one stroke: overlapping blades would otherwise
  // stack into brighter knots. Two irrational strides keep the scatter from
  // settling into a visible lattice.
  ctx.beginPath();
  for (let i = 0; i < 22000; i++) {
    const x = scatter(i, W, 0);
    const y = scatter(i, H, 1);
    const lean = ((i * 0.61803) % 1) * 4 - 2;
    ctx.moveTo(x, y);
    ctx.lineTo(x + lean * 0.35, y + 1.7);
  }
  ctx.strokeStyle = 'rgba(28,66,34,0.10)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Pond basin, painted dark under the translucent water surface.
  for (const r of hole.water) {
    ctx.save();
    roundRect(ctx, r.x, r.y, r.w, r.h, 16);
    ctx.fillStyle = BASIN;
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(8,26,40,0.55)';
    ctx.lineWidth = 14;
    roundRect(ctx, r.x, r.y, r.w, r.h, 16);
    ctx.stroke();
    ctx.restore();
  }

  for (const s of hole.sand) {
    ctx.save();
    roundRect(ctx, s.x, s.y, s.w, s.h, 18);
    ctx.fillStyle = SAND;
    ctx.fill();
    ctx.clip();
    ctx.beginPath();
    for (let i = 0; i < 1400; i++) {
      const sx = s.x + scatter(i, s.w, 0);
      const sy = s.y + scatter(i, s.h, 1);
      ctx.moveTo(sx + 1.2, sy);
      ctx.arc(sx, sy, 1.2, 0, Math.PI * 2);
    }
    ctx.fillStyle = 'rgba(158,124,66,0.42)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,118,62,0.5)';
    ctx.lineWidth = 10;
    roundRect(ctx, s.x, s.y, s.w, s.h, 18);
    ctx.stroke();
    ctx.restore();
  }

  // Tee marker, so the starting point stays readable after the first putt.
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(hole.tee.x, hole.tee.y, BALL_R + 7, 0, Math.PI * 2);
  ctx.stroke();

  return cv;
}

/**
 * Sky dome gradient. Painted bottom-up — row 0 is straight down — and used with
 * `flipY = false`, so which end of the image ends up at the zenith is decided
 * here rather than by a texture default.
 */
export function paintSky() {
  const cv = document.createElement('canvas');
  cv.width = 8;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, '#24402e');   // straight down
  g.addColorStop(0.40, '#3c6446');
  g.addColorStop(0.49, '#c8dcd2');
  g.addColorStop(0.53, '#e2eef6');  // horizon haze
  g.addColorStop(0.72, '#a8cdee');
  g.addColorStop(1, '#5d9ce0');   // zenith
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 8, 256);
  return cv;
}

/** A golf ball's dimples, as a small tiling bump-ish albedo. */
export function paintBall() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fbfcf8';
  ctx.fillRect(0, 0, 256, 256);
  ctx.beginPath();
  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < 16; col++) {
      const x = col * 16 + (row % 2 ? 8 : 0) + 8;
      const y = row * 16 + 8;
      ctx.moveTo(x + 4.6, y);
      ctx.arc(x, y, 4.6, 0, Math.PI * 2);
    }
  }
  ctx.fillStyle = 'rgba(196,204,190,0.75)';
  ctx.fill();
  return cv;
}
