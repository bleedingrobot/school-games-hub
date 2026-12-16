/**
 * Asteroid Mine pictures (docs/DIAMOND-ASTEROID-PLAN.md): stand-ins drawn with code until James's paintings arrive
 * (docs/diamond-asteroid-art/), as the fossils had before theirs: each space find, the Shooting Star, the Star Heart, the
 * black hole on Black Hole Edge and the meteor shower's streaks, plus the look of each asteroid (it borrows a level
 * painting under a dark space wash until it has its own). Only looks live here: nothing in this file is read by the rules.
 */
import { FIRST_ASTEROID, type SpaceTier } from '../../../../shared/diamond/config';
import { PULL, SHOOTING_STAR, STAR_HEART, spaceName } from '../../../../shared/diamond/space';
import { drawPainting, paintFile, paintNow } from './paint';

type Ctx = CanvasRenderingContext2D;

/** Until an asteroid has its own painting, it borrows a level's look under a dark wash of space colour. */
export const ASTEROID_BORROW = [10, 3, 8, 9, 5, 6, 4, 10, 9, 10];
export const ASTEROID_TINT = [
  'rgba(12,14,48,0.55)', 'rgba(60,60,80,0.5)', 'rgba(20,50,90,0.5)', 'rgba(110,30,20,0.45)', 'rgba(40,20,90,0.45)',
  'rgba(60,50,30,0.5)', 'rgba(90,20,110,0.45)', 'rgba(5,0,20,0.62)', 'rgba(140,60,0,0.4)', 'rgba(30,10,70,0.5)',
];
export const asteroidBorrow = (level: number) => (paintFile('levels', String(level)) ? level : ASTEROID_BORROW[level - FIRST_ASTEROID]);
export const asteroidTint = (level: number) => (paintFile('levels', String(level)) ? null : ASTEROID_TINT[level - FIRST_ASTEROID]);

/** The colour of a tier's glow and card edge. Super rare (the Star Heart) is gold. */
export const SPACE_TIER_COLOUR: Record<SpaceTier, string> = { common: '#cbd5e1', uncommon: '#6fd36a', rare: '#4fb3ff', super: '#ffd54a' };

/** Each find's stand-in: its shape and colours (shapes differ as well as colours, for colour-blind pupils). */
const LOOK: Record<string, { shape: 'lump' | 'round' | 'crystal' | 'shard' | 'star'; fill: string; edge: string; spot?: string }> = {
  ironMeteorite: { shape: 'lump', fill: '#6b7280', edge: '#1f2937', spot: '#d1d5db' },
  moonGlass: { shape: 'round', fill: '#a7f3d0', edge: '#047857', spot: '#ffffff' },
  stardust: { shape: 'lump', fill: '#f0abfc', edge: '#86198f', spot: '#fff7ff' },
  cometIce: { shape: 'shard', fill: '#bae6fd', edge: '#0369a1', spot: '#ffffff' },
  marsRock: { shape: 'lump', fill: '#dc2626', edge: '#7f1d1d', spot: '#fca5a5' },
  pallasite: { shape: 'round', fill: '#d4a017', edge: '#713f12', spot: '#4ade80' },
  ringShard: { shape: 'shard', fill: '#fde68a', edge: '#92400e', spot: '#fffbeb' },
  spaceCrystal: { shape: 'crystal', fill: '#67e8f9', edge: '#155e75', spot: '#ecfeff' },
  nebulaOpal: { shape: 'round', fill: '#c084fc', edge: '#581c87', spot: '#f9a8d4' },
  blackHolePearl: { shape: 'round', fill: '#111827', edge: '#a855f7', spot: '#c4b5fd' },
  sunFragment: { shape: 'crystal', fill: '#fb923c', edge: '#9a3412', spot: '#fef08a' },
  starHeart: { shape: 'star', fill: '#fde047', edge: '#a16207', spot: '#ffffff' },
  [SHOOTING_STAR]: { shape: 'star', fill: '#fef9c3', edge: '#ca8a04', spot: '#ffffff' },
};

function shape(c: Ctx, kind: string, r: number) {
  c.beginPath();
  if (kind === 'round') c.arc(0, 0, r * 0.85, 0, Math.PI * 2);
  else if (kind === 'crystal') {
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; c.lineTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.95); }
    c.closePath();
  } else if (kind === 'shard') {
    c.moveTo(-r * 0.9, r * 0.3); c.lineTo(-r * 0.2, -r * 0.85); c.lineTo(r * 0.9, -r * 0.2); c.lineTo(r * 0.3, r * 0.8); c.closePath();
  } else if (kind === 'star') {
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.45 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath();
  } else {
    // A lumpy rock.
    const bumps = [0.95, 0.8, 1, 0.85, 0.92, 0.78, 0.97, 0.86];
    bumps.forEach((b, i) => { const a = (i * Math.PI) / 4; c.lineTo(Math.cos(a) * r * b, Math.sin(a) * r * b * 0.85); });
    c.closePath();
  }
}

/**
 * A space find (or the Shooting Star, or the Star Heart): James's painting when it has arrived, else the stand-in, with a
 * glow in its tier's colour. `shadow` draws a dark outline only (a Star Chart page not found yet).
 */
export function drawSpaceFind(c: Ctx, id: string, tier: SpaceTier, x: number, y: number, r: number, time: number, still: boolean, shadow = false) {
  const look = LOOK[id] ?? LOOK.ironMeteorite;
  const heart = id === STAR_HEART;
  const shooting = id === SHOOTING_STAR;
  c.save();
  if (!shadow) {
    const colour = shooting ? '#fff3a0' : SPACE_TIER_COLOUR[tier];
    const pulse = still ? 0.5 : 0.4 + 0.15 * Math.sin(time * 3 + x);
    const g = c.createRadialGradient(x, y, r * 0.3, x, y, r * (heart ? 2.4 : 1.8));
    g.addColorStop(0, colour); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.globalAlpha = heart ? Math.min(1, pulse + 0.3) : tier === 'common' ? pulse * 0.6 : pulse;
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r * (heart ? 2.4 : 1.8), 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
    if (shooting && !still) {
      // Its sparkling tail.
      const tail = c.createLinearGradient(x, y, x - r * 3, y - r * 1.4);
      tail.addColorStop(0, 'rgba(255,245,180,0.9)'); tail.addColorStop(1, 'rgba(255,245,180,0)');
      c.strokeStyle = tail; c.lineWidth = r * 0.6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - r * 3, y - r * 1.4); c.stroke();
    }
  }
  const painted = paintNow('space', id);
  if (painted) {
    if (shadow) c.filter = 'brightness(0)';
    drawPainting(c, painted, x, y, r * 2.4);
    c.filter = 'none';
  } else {
    c.translate(x, y);
    if (!still && (heart || shooting)) c.rotate(Math.sin(time * 2) * 0.12);
    c.lineJoin = 'round';
    c.lineWidth = Math.max(1.5, r * 0.1);
    c.fillStyle = shadow ? '#000' : look.fill;
    c.strokeStyle = shadow ? '#000' : look.edge;
    shape(c, look.shape, r);
    c.fill(); c.stroke();
    if (!shadow && look.spot) {
      c.fillStyle = look.spot;
      c.globalAlpha = 0.8;
      if (id === 'pallasite') for (const [px, py] of [[-0.3, -0.2], [0.25, 0.1], [-0.05, 0.35], [0.3, -0.35]]) { c.beginPath(); c.arc(px * r, py * r, r * 0.14, 0, Math.PI * 2); c.fill(); }
      else if (id === 'blackHolePearl') { c.strokeStyle = look.spot; c.lineWidth = r * 0.12; c.beginPath(); c.ellipse(0, 0, r * 1.1, r * 0.3, -0.3, 0, Math.PI * 2); c.stroke(); }
      else if (id === 'ringShard') { c.strokeStyle = '#b45309'; c.lineWidth = r * 0.08; for (const k of [-0.3, 0, 0.3]) { c.beginPath(); c.moveTo(-r * 0.6, k * r + r * 0.2); c.lineTo(r * 0.6, k * r - r * 0.2); c.stroke(); } }
      else { c.beginPath(); c.ellipse(-r * 0.25, -r * 0.25, r * 0.28, r * 0.16, -0.6, 0, Math.PI * 2); c.fill(); }
      c.globalAlpha = 1;
    }
  }
  c.restore();
}

/** The small label over a buried find when the Star Scanner is on, e.g. "Moon glass". */
export function drawSpaceLabel(c: Ctx, id: string, x: number, y: number, r: number) {
  const text = spaceName(id);
  c.save();
  c.font = 'bold 15px system-ui, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const w = c.measureText(text).width + 12;
  const ly = y - r - 14;
  c.fillStyle = 'rgba(8,12,40,0.8)';
  c.beginPath();
  c.roundRect?.(x - w / 2, ly - 10, w, 20, 6);
  if (!c.roundRect) c.rect(x - w / 2, ly - 10, w, 20);
  c.fill();
  c.fillStyle = '#e0f2fe';
  c.fillText(text, x, ly + 1);
  c.restore();
}

/** Black Hole Edge: a dark swirl in the middle that finds slide towards. Drawn under everything. */
export function drawBlackHole(c: Ctx, time: number, still: boolean) {
  const { x, y } = PULL;
  c.save();
  const g = c.createRadialGradient(x, y, 6, x, y, 90);
  g.addColorStop(0, '#000'); g.addColorStop(0.35, 'rgba(20,0,40,0.95)'); g.addColorStop(0.7, 'rgba(140,60,255,0.35)'); g.addColorStop(1, 'rgba(140,60,255,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, 90, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(200,160,255,0.55)';
  c.lineWidth = 2;
  const spin = still ? 0 : time * 0.8;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    for (let a = 0; a < Math.PI * 1.4; a += 0.1) {
      const rr = 30 + a * 22;
      const px = x + Math.cos(a + spin + (i * Math.PI) / 2) * rr, py = y + Math.sin(a + spin + (i * Math.PI) / 2) * rr * 0.55;
      if (a === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke();
  }
  c.restore();
}

/** A meteor shower sweeping through: bright streaks falling across the field. `k` runs 0 to 1 over the shower. */
export function drawShower(c: Ctx, k: number, still: boolean, w: number, h: number) {
  c.save();
  const n = still ? 6 : 14;
  for (let i = 0; i < n; i++) {
    const lane = (i * 0.137 + 0.05) % 1;
    const p = still ? 0.5 : (k * 1.6 + i * 0.09) % 1.2;
    const x = lane * w * 1.2 - w * 0.1 + p * 260;
    const y = -40 + p * (h + 80);
    const tail = c.createLinearGradient(x, y, x - 70, y - 120);
    tail.addColorStop(0, 'rgba(255,240,200,0.95)'); tail.addColorStop(1, 'rgba(255,120,40,0)');
    c.strokeStyle = tail; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 70, y - 120); c.stroke();
    c.fillStyle = '#fff7d6';
    c.beginPath(); c.arc(x, y, 4.5, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

/** The Asteroid Mine's sign on the map: a little meteorite. */
export const drawAsteroidSign = (c: Ctx, size: number) => drawSpaceFind(c, 'ironMeteorite', 'common', 50, 50, size, 0, true);
