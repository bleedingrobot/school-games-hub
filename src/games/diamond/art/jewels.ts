/**
 * The Jeweller's Bench pieces, drawn (docs/DIAMOND-JEWELLER-PLAN.md). Stand-ins until James paints them: a painting in
 * ./paint/jewels/<piece id>.webp (docs/diamond-jeweller-art/config.json) is used instead as soon as there is one.
 */
import type { GemId } from '../../../../shared/diamond/config';
import { GEM_LOOK, drawGem } from './draw';
import { drawPainting, paintNow } from './paint';

type Ctx = CanvasRenderingContext2D;
type Kind = 'ring' | 'bangle' | 'earrings' | 'brooch' | 'pendant' | 'bracelet' | 'hairpin' | 'medal' | 'necklace' | 'toki' | 'charm' | 'locket' | 'cufflinks' | 'tiara' | 'crown';

/** Each piece's shape, and the gems set in it (the first is the big one). */
const LOOK: Record<string, { kind: Kind; gems: GemId[]; metal?: 'gold' | 'silver' }> = {
  'quartz-ring': { kind: 'ring', gems: ['quartz'], metal: 'silver' },
  'jade-bangle': { kind: 'bangle', gems: ['jade'] },
  'amethyst-earrings': { kind: 'earrings', gems: ['amethyst', 'quartz'], metal: 'silver' },
  'topaz-brooch': { kind: 'brooch', gems: ['topaz'] },
  'emerald-pendant': { kind: 'pendant', gems: ['emerald', 'jade'] },
  'sapphire-bracelet': { kind: 'bracelet', gems: ['sapphire'], metal: 'silver' },
  'ruby-ring': { kind: 'ring', gems: ['ruby', 'amethyst'] },
  'fire-opal-hairpin': { kind: 'hairpin', gems: ['fireOpal'] },
  'star-sapphire-medal': { kind: 'medal', gems: ['starSapphire', 'topaz'] },
  'rainbow-necklace': { kind: 'necklace', gems: ['quartz', 'jade', 'amethyst', 'topaz', 'emerald', 'sapphire', 'ruby', 'fireOpal', 'starSapphire'] },
  'pounamu-toki': { kind: 'toki', gems: ['jade', 'emerald'] },
  'monster-charm': { kind: 'charm', gems: ['sapphire'], metal: 'silver' },
  'amber-fossil-locket': { kind: 'locket', gems: ['fireOpal'] },
  'meteorite-cufflinks': { kind: 'cufflinks', gems: ['starSapphire'], metal: 'silver' },
  'rare-gem-tiara': { kind: 'tiara', gems: ['moonstone', 'galaxyGem', 'sunstone'], metal: 'silver' },
  'heart-diamond-crown': { kind: 'crown', gems: ['heartDiamond', 'ruby', 'fireOpal', 'starSapphire'] },
};

const METAL = { gold: { fill: '#f2c24b', dark: '#8a5a10' }, silver: { fill: '#dfe6ef', dark: '#6b7787' } };

function band(c: Ctx, x: number, y: number, rx: number, ry: number, w: number, metal: { fill: string; dark: string }) {
  c.lineWidth = w + 3; c.strokeStyle = metal.dark;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.stroke();
  c.lineWidth = w; c.strokeStyle = metal.fill;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.stroke();
}

function chain(c: Ctx, from: [number, number], to: [number, number], sag: number, metal: { fill: string; dark: string }) {
  c.lineWidth = 2; c.strokeStyle = metal.dark;
  c.beginPath(); c.moveTo(...from); c.quadraticCurveTo((from[0] + to[0]) / 2, Math.max(from[1], to[1]) + sag, ...to); c.stroke();
}

/** Draws a piece centred on (x, y), about `size` across (in the caller's units). */
export function drawJewel(c: Ctx, id: string, x: number, y: number, size: number, sparkles = 0, time = 0) {
  const painted = paintNow('jewels', id);
  if (painted) {
    drawPainting(c, painted, x, y, size, size);
  } else {
    const look = LOOK[id];
    if (!look) return;
    const m = METAL[look.metal ?? 'gold'];
    const s = size / 100;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.lineCap = 'round'; c.lineJoin = 'round';
    const [g1, g2 = g1] = look.gems;
    switch (look.kind) {
      case 'ring': band(c, 0, 14, 26, 22, 7, m); drawGem(c, g1, 0, -12, 17); if (g2 !== g1) { drawGem(c, g2, -18, -4, 7); drawGem(c, g2, 18, -4, 7); } break;
      case 'bangle': band(c, 0, 0, 36, 30, 13, { fill: GEM_LOOK[g1].fill, dark: GEM_LOOK[g1].dark }); break;
      case 'earrings': for (const dx of [-20, 20]) { chain(c, [dx, -36], [dx, -20], 0, m); drawGem(c, g2, dx, -22, 6); drawGem(c, g1, dx, 8, 16); } break;
      case 'brooch': for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; drawGem(c, g1, Math.cos(a) * 22, Math.sin(a) * 22, 10); } c.fillStyle = m.fill; c.beginPath(); c.arc(0, 0, 13, 0, Math.PI * 2); c.fill(); drawGem(c, g1, 0, 0, 10); break;
      case 'pendant': chain(c, [-34, -38], [0, -14], 16, m); chain(c, [34, -38], [0, -14], 16, m); drawGem(c, g2, 0, -14, 6); drawGem(c, g1, 0, 12, 20); break;
      case 'bracelet': band(c, 0, 8, 38, 22, 5, m); for (let i = 0; i < 5; i++) drawGem(c, g1, -28 + i * 14, 26 - Math.abs(i - 2) * 3, 7); break;
      case 'hairpin': c.lineWidth = 5; c.strokeStyle = m.dark; c.beginPath(); c.moveTo(-34, 34); c.lineTo(14, -14); c.stroke(); drawGem(c, g1, 18, -18, 18); break;
      case 'medal': c.fillStyle = '#b4417a'; c.beginPath(); c.moveTo(-14, -42); c.lineTo(14, -42); c.lineTo(8, -10); c.lineTo(-8, -10); c.fill(); c.fillStyle = m.fill; c.strokeStyle = m.dark; c.lineWidth = 3; c.beginPath(); c.arc(0, 14, 26, 0, Math.PI * 2); c.fill(); c.stroke(); drawGem(c, g1, 0, 14, 15); break;
      case 'necklace': chain(c, [-40, -34], [40, -34], 56, m); look.gems.forEach((g, i) => { const t = i / (look.gems.length - 1); drawGem(c, g, -36 + t * 72, -26 + Math.sin(t * Math.PI) * 44, 7); }); break;
      case 'toki': chain(c, [-30, -40], [0, -24], 10, METAL.gold); chain(c, [30, -40], [0, -24], 10, METAL.gold); c.fillStyle = GEM_LOOK.jade.fill; c.strokeStyle = GEM_LOOK.jade.dark; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, -24); c.lineTo(12, -24); c.lineTo(18, 34); c.quadraticCurveTo(0, 42, -18, 34); c.closePath(); c.fill(); c.stroke(); break;
      case 'charm': chain(c, [0, -42], [0, -20], 0, m); c.fillStyle = '#7fd0ff'; c.strokeStyle = '#1d5e8a'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 8, 24, 22, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = '#123'; c.beginPath(); c.arc(-8, 4, 4, 0, Math.PI * 2); c.arc(8, 4, 4, 0, Math.PI * 2); c.fill(); drawGem(c, g1, 0, 22, 7); break;
      case 'locket': chain(c, [-30, -40], [0, -22], 12, m); c.fillStyle = m.fill; c.strokeStyle = m.dark; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 8, 24, 28, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,165,40,0.85)'; c.beginPath(); c.ellipse(0, 8, 15, 18, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#5a2c00'; c.lineWidth = 2; c.beginPath(); c.arc(0, 8, 6, 0.3, 5.2); c.stroke(); break;
      case 'cufflinks': for (const dx of [-22, 22]) { c.fillStyle = '#4a4550'; c.strokeStyle = m.dark; c.lineWidth = 3; c.beginPath(); c.arc(dx, 0, 18, 0, Math.PI * 2); c.fill(); c.stroke(); drawGem(c, g1, dx, 0, 9); } break;
      case 'tiara': c.fillStyle = m.fill; c.strokeStyle = m.dark; c.lineWidth = 3; c.beginPath(); c.moveTo(-42, 24); c.quadraticCurveTo(0, 6, 42, 24); c.lineTo(30, -2); c.lineTo(15, 12); c.lineTo(0, -24); c.lineTo(-15, 12); c.lineTo(-30, -2); c.closePath(); c.fill(); c.stroke(); look.gems.forEach((g, i) => drawGem(c, g, [-24, 0, 24][i], [8, -8, 8][i], i === 1 ? 11 : 8)); break;
      case 'crown': c.fillStyle = m.fill; c.strokeStyle = m.dark; c.lineWidth = 3; c.beginPath(); c.moveTo(-40, 34); c.lineTo(40, 34); c.lineTo(44, -14); c.lineTo(22, 6); c.lineTo(0, -30); c.lineTo(-22, 6); c.lineTo(-44, -14); c.closePath(); c.fill(); c.stroke(); look.gems.slice(1).forEach((g, i) => drawGem(c, g, -26 + i * 26, 24, 6)); drawGem(c, g1, 0, 4, 14); break;
    }
    c.restore();
  }
  // Sparkles: little four-pointed stars around a polished piece, twinkling when animated.
  for (let i = 0; i < sparkles; i++) {
    const a = -Math.PI / 2 + (i - 1) * 1.1;
    const r = size * 0.48;
    const k = 0.7 + 0.3 * Math.sin(time * 4 + i * 2);
    star(c, x + Math.cos(a) * r, y + Math.sin(a) * r, size * 0.09 * k);
  }
}

function star(c: Ctx, x: number, y: number, r: number) {
  c.save();
  c.fillStyle = '#fff6b0';
  c.shadowColor = '#ffe066'; c.shadowBlur = r * 2;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const d = i % 2 === 0 ? r : r * 0.35;
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  c.closePath(); c.fill();
  c.restore();
}

/**
 * The piece Nugget wears, small on its chest, drawn over Nugget (drawNugget's x, y and size). A painted overlay
 * (./paint/jewels/<piece id>-worn.webp) replaces the drawn one when there is one.
 */
export function drawWornJewel(c: Ctx, id: string | undefined, x: number, y: number, size: number, facing: 1 | -1 = 1) {
  if (!id || !LOOK[id]) return;
  const at = { x: x + facing * size * 0.12, y: y - size * 0.38 };
  const worn = paintNow('jewels', `${id}-worn`);
  if (worn) { drawPainting(c, worn, at.x, at.y, size * 0.32, size * 0.32); return; }
  drawJewel(c, id, at.x, at.y, size * 0.3);
}
