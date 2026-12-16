/**
 * Burrow Boss pictures (docs/DIAMOND-BOSS-PLAN.md): stand-ins drawn with code until James's paintings arrive
 * (docs/diamond-boss-art/): each boss (front, and dizzy once beaten), its glowing weak spots, the cracked spot, and the
 * lair stone's face on the level map. A painting in `paint/bosses/<id>.webp` (or `<id>-dizzy.webp`) is drawn instead once
 * it is there. Only looks live here: nothing in this file is read by the rules.
 */
import type { BossId } from '../../../../shared/diamond/config';
import { paintNow } from './paint';

type Ctx = CanvasRenderingContext2D;

/** Each boss's stand-in colours (shapes differ too: a mole, a worm, a bone dragon, a crowned mole). */
const LOOK: Record<BossId, { body: string; edge: string; belly: string; eye: string; glow: string }> = {
  grumble: { body: '#7a5230', edge: '#3b2412', belly: '#c49a6c', eye: '#111', glow: '#ffd36b' },
  wriggla: { body: '#b0517f', edge: '#5b1838', belly: '#f2a6c8', eye: '#111', glow: '#ff8fd0' },
  bonejaw: { body: '#e8e0c8', edge: '#6b5d3d', belly: '#c9bb94', eye: '#ff5a2a', glow: '#ffb347' },
  moleKing: { body: '#3e3a55', edge: '#16142a', belly: '#7d76a8', eye: '#ffe14d', glow: '#ff8a3d' },
};
export const BOSS_GLOW = (id: BossId) => LOOK[id].glow;

const circle = (c: Ctx, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };

/** A boss at (x, y), body size r, facing `dir`. Dizzy: eyes spin and stars go round its head (it has been beaten). */
export function drawBoss(c: Ctx, id: BossId, x: number, y: number, r: number, time: number, still: boolean, dir: 1 | -1 = 1, dizzy = false, hurt = 0) {
  const t = still ? 0 : time;
  const img = paintNow('bosses', dizzy ? `${id}-dizzy` : id) ?? paintNow('bosses', id);
  c.save();
  // A burrow of loose earth under it.
  c.fillStyle = 'rgba(30,18,8,0.55)';
  c.beginPath(); c.ellipse(x, y + r * 0.85, r * 1.5, r * 0.35, 0, 0, Math.PI * 2); c.fill();
  const bob = still ? 0 : Math.sin(t * 3) * 3;
  // A red flash for a moment after a hit.
  if (hurt > 0 && !still) { c.shadowColor = 'rgba(255,60,60,0.9)'; c.shadowBlur = 30 * hurt; }
  if (img) {
    const size = r * 2.6;
    c.translate(x, y + bob);
    if (dir < 0) c.scale(-1, 1);
    c.drawImage(img, -size / 2, -size / 2, size, size);
    c.restore();
    if (dizzy) drawDizzy(c, x, y - r * 1.05 + bob, r, t);
    return;
  }
  const L = LOOK[id];
  c.translate(x, y + bob);
  if (dir < 0) c.scale(-1, 1);
  c.lineWidth = 4; c.strokeStyle = L.edge; c.fillStyle = L.body;
  if (id === 'wriggla') {
    // A worm: a row of round segments curling up, the head on top with a little crown.
    for (let i = 4; i >= 1; i--) {
      const sx = -r * 0.9 + i * r * 0.18, sy = r * 0.3 - i * 0.02 * r + Math.sin(t * 4 + i) * 3;
      c.fillStyle = i % 2 ? L.body : L.belly; circle(c, sx - r * 0.5, sy, r * 0.42); c.fill(); c.stroke();
    }
    c.fillStyle = L.body; circle(c, 0, 0, r * 0.85); c.fill(); c.stroke();
    c.fillStyle = '#ffd54a'; c.beginPath();
    c.moveTo(-r * 0.4, -r * 0.7); c.lineTo(-r * 0.3, -r * 1.05); c.lineTo(-r * 0.1, -r * 0.8); c.lineTo(0, -r * 1.1); c.lineTo(r * 0.1, -r * 0.8); c.lineTo(r * 0.3, -r * 1.05); c.lineTo(r * 0.4, -r * 0.7); c.closePath(); c.fill(); c.stroke();
  } else if (id === 'bonejaw') {
    // A bone dragon's skull: long jaw with teeth, horns, a dark eye hole with a fiery eye.
    c.beginPath(); c.ellipse(0, 0, r, r * 0.75, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(r * 0.5, r * 0.1); c.lineTo(r * 1.25, r * 0.25); c.lineTo(r * 1.2, r * 0.55); c.lineTo(r * 0.4, r * 0.55); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff';
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(r * (0.5 + i * 0.18), r * 0.25); c.lineTo(r * (0.58 + i * 0.18), r * 0.42); c.lineTo(r * (0.66 + i * 0.18), r * 0.25); c.fill(); }
    c.fillStyle = L.body;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-r * 0.2 + s * r * 0.25, -r * 0.6); c.lineTo(-r * 0.5 + s * r * 0.3, -r * 1.25); c.lineTo(s * r * 0.15, -r * 0.65); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = L.edge;
    for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-r * 0.7, i * r * 0.2); c.lineTo(-r * 0.25, i * r * 0.18); c.lineWidth = 3; c.stroke(); }
  } else {
    // A mole: a round furry body, a pink star nose, big digging paws. The Mole King wears a meteor crown.
    c.beginPath(); c.ellipse(0, 0, r, r * 0.88, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = L.belly; c.beginPath(); c.ellipse(r * 0.1, r * 0.25, r * 0.6, r * 0.5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f39ab2'; c.strokeStyle = '#a03a5a'; c.lineWidth = 3;
    circle(c, r * 0.85, r * 0.02, r * 0.2); c.fill(); c.stroke();
    c.fillStyle = '#f2c9a0'; c.strokeStyle = L.edge;
    for (const s of [-1, 1]) {
      c.beginPath(); c.ellipse(r * 0.35 + s * r * 0.45, r * 0.72, r * 0.32, r * 0.2, s * 0.3, 0, Math.PI * 2); c.fill(); c.stroke();
    }
    if (id === 'moleKing') {
      c.fillStyle = '#ff8a3d'; c.strokeStyle = '#7a2e00';
      for (let i = -1; i <= 1; i++) { circle(c, i * r * 0.3, -r * 0.95 - (i === 0 ? r * 0.15 : 0), r * 0.17); c.fill(); c.stroke(); }
      c.fillStyle = '#ffd54a'; c.fillRect(-r * 0.5, -r * 0.92, r, r * 0.18);
    }
  }
  // Eyes (spirals when dizzy).
  c.fillStyle = L.eye; c.strokeStyle = L.eye; c.lineWidth = 2.5;
  const ex = id === 'bonejaw' ? r * 0.15 : r * 0.38, ey = id === 'wriggla' ? -r * 0.15 : -r * 0.3;
  for (const s of id === 'bonejaw' ? [0] : [-1, 1]) {
    const cx = ex + s * r * 0.2;
    if (dizzy) {
      c.beginPath();
      for (let k = 0; k < 14; k++) { const a = k * 0.9 + t * 6, rr = (k / 14) * r * 0.14; c.lineTo(cx + Math.cos(a) * rr, ey + Math.sin(a) * rr); }
      c.stroke();
    } else { circle(c, cx, ey, r * 0.08); c.fill(); }
  }
  c.restore();
  if (dizzy) drawDizzy(c, x, y - r * 1.05 + bob, r, t);
}

/** Little stars going round a dizzy boss's head. */
function drawDizzy(c: Ctx, x: number, y: number, r: number, t: number) {
  c.save();
  c.fillStyle = '#ffe14d';
  for (let i = 0; i < 4; i++) {
    const a = t * 3 + (i * Math.PI) / 2;
    const sx = x + Math.cos(a) * r * 0.7, sy = y + Math.sin(a) * r * 0.18;
    c.beginPath();
    for (let k = 0; k < 10; k++) { const rr = k % 2 ? 3 : 7, aa = (k * Math.PI) / 5; c.lineTo(sx + Math.cos(aa) * rr, sy + Math.sin(aa) * rr); }
    c.closePath(); c.fill();
  }
  c.restore();
}

/** A weak spot: a glowing, pulsing target. Drawn as big as the claw can touch it from, so what you see is what counts. */
export function drawWeakSpot(c: Ctx, id: BossId, x: number, y: number, reach: number, time: number, still: boolean) {
  const t = still ? 0 : time;
  const pulse = still ? 1 : 0.85 + 0.15 * Math.sin(t * 6);
  const glow = LOOK[id].glow;
  c.save();
  const img = paintNow('bosses', 'weak-spot');
  if (img) {
    const size = reach * 2.4 * pulse;
    c.drawImage(img, x - size / 2, y - size / 2, size, size);
  } else {
    const g = c.createRadialGradient(x, y, 0, x, y, reach * 1.4 * pulse);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, glow); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; circle(c, x, y, reach * 1.4 * pulse); c.fill();
  }
  // A ring and a cross: a target, so it reads without colour too.
  c.strokeStyle = '#fff'; c.lineWidth = 2.5;
  circle(c, x, y, reach * 0.8); c.stroke();
  c.beginPath(); c.moveTo(x - reach * 0.5, y); c.lineTo(x + reach * 0.5, y); c.moveTo(x, y - reach * 0.5); c.lineTo(x, y + reach * 0.5); c.stroke();
  c.restore();
}

/** A lair stone's face (and the Boss Hall's pictures): the boss's head in a 100-unit box. Grey and asleep while locked. */
export function drawBossFace(c: Ctx, id: BossId, time: number, locked = false, still = false) {
  c.save();
  if (locked) c.globalAlpha = 0.45;
  drawBoss(c, id, 50, 58, 30, time, still || locked, 1);
  c.restore();
}
