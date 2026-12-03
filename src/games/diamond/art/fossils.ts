/**
 * Fossil Dig pictures (docs/DIAMOND-FOSSILS-PLAN.md): stand-ins drawn with code until James's paintings arrive (a bone,
 * a bigger Megalodon bone and a Golden Ammonite in the ground), plus the look of each bed (the beds borrow a level
 * painting with a sandy wash, as the caverns do). Only looks live here: nothing in this file is read by the rules.
 */
import { FIRST_BED, type FossilTier } from '../../../../shared/diamond/config';
import { AMMONITE, FIND_TIER_NAMES, findOf, isFind, parseBone, type FindTier } from '../../../../shared/diamond/fossils';
import { drawPainting, paintFile, paintNow } from './paint';

type Ctx = CanvasRenderingContext2D;

/** Until a bed has its own painting, it borrows the look of a level above it (and a sandy colour wash of its own). */
export const BED_BORROW = [2, 3, 7, 1, 6, 6, 5, 2, 9, 10];
export const BED_TINT = [
  'rgba(120,150,70,0.22)', 'rgba(170,200,230,0.2)', 'rgba(30,20,15,0.3)', 'rgba(230,160,40,0.26)', 'rgba(60,140,170,0.22)',
  'rgba(180,215,240,0.22)', 'rgba(215,190,120,0.26)', 'rgba(210,130,70,0.24)', 'rgba(150,130,120,0.28)', 'rgba(250,235,200,0.2)',
];

/** The borrowed level for a bed with no painting yet. */
export const bedBorrow = (level: number) => (paintFile('levels', String(level)) ? level : BED_BORROW[level - FIRST_BED]);
/** The colour wash over a bed that has no painting of its own. */
export const bedTint = (level: number) => (paintFile('levels', String(level)) ? null : BED_TINT[level - FIRST_BED]);

/** The ring round a bone: rarer ones glow (uncommon green, rare blue, super purple). */
export const FOSSIL_HALO: Record<FossilTier, string | null> = { common: null, uncommon: '#6fd36a', rare: '#4fb3ff', super: '#c07bff' };

/** The colour of a tier's card edge and label on the pages. */
export const FOSSIL_TIER_COLOUR: Record<FossilTier, string> = { common: '#d8d2c4', uncommon: '#6fd36a', rare: '#4fb3ff', super: '#c07bff' };

/** Skeleton pieces lie at a steady slant picked from the bone's name, so the same bone always looks the same. */
function slant(bone: string): number {
  let h = 5;
  for (const ch of bone) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return ((h % 9) - 4) * 0.16;
}

/** A bone: a shaft with two knobbly ends, lying along its length. `r` is about half its length. */
export function drawBoneShape(c: Ctx, x: number, y: number, r: number, angle: number, fill = '#f3e6c4', line = '#4a3a22') {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.lineJoin = 'round';
  c.lineWidth = Math.max(1.5, r * 0.1);
  c.strokeStyle = line;
  c.fillStyle = fill;
  const half = r * 1.05, shaft = r * 0.2, knob = r * 0.3;
  c.beginPath();
  c.rect(-half, -shaft, half * 2, shaft * 2);
  c.fill();
  c.stroke();
  for (const end of [-1, 1]) {
    for (const side of [-1, 1]) {
      c.beginPath();
      c.arc(end * half, side * knob * 0.7, knob, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
  }
  // Cover the seams between the knobs and the shaft, then add a highlight.
  c.fillStyle = fill;
  c.fillRect(-half * 0.92, -shaft + c.lineWidth * 0.5, half * 1.84, shaft * 2 - c.lineWidth);
  c.fillStyle = 'rgba(255,255,255,0.45)';
  c.fillRect(-half * 0.7, -shaft * 0.6, half * 1.4, shaft * 0.5);
  c.restore();
}

/** A golden spiral shell. */
export function drawAmmoniteShape(c: Ctx, x: number, y: number, r: number, time: number, still: boolean) {
  c.save();
  c.translate(x, y);
  const glow = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.7);
  glow.addColorStop(0, `rgba(255,215,90,${still ? 0.5 : 0.35 + 0.2 * Math.sin(time * 3)})`);
  glow.addColorStop(1, 'rgba(255,215,90,0)');
  c.fillStyle = glow;
  c.beginPath(); c.arc(0, 0, r * 1.7, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#f5c242'; c.strokeStyle = '#7a4a05'; c.lineWidth = Math.max(1.5, r * 0.09);
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.stroke();
  // The spiral, with ribs across it.
  c.strokeStyle = '#a8690a'; c.lineWidth = Math.max(1.5, r * 0.12);
  c.beginPath();
  for (let a = 0; a <= Math.PI * 5; a += 0.2) {
    const rr = r * (0.12 + (a / (Math.PI * 5)) * 0.82);
    const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
    if (a === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.stroke();
  c.strokeStyle = 'rgba(255,245,200,0.8)'; c.lineWidth = Math.max(1, r * 0.05);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    c.beginPath(); c.moveTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55); c.lineTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95); c.stroke();
  }
  c.restore();
}

/** The colour of a Rare Bone Book find's tier (legendary is a soft white). */
export const FIND_TIER_COLOUR: Record<FindTier, string> = { uncommon: '#6fd36a', rare: '#4fb3ff', epic: '#c07bff', legendary: '#fffbe8' };
export const findTierName = (t: FindTier) => FIND_TIER_NAMES[t];

/**
 * A rare find: James's painting when it has arrived, else a stand-in (a drawn stone with a tier-coloured glow). Uncommon is green,
 * rare blue, epic purple and legendary a soft pulsing white. Every so often a glint sweeps across it (a still one just has a small star).
 */
export function drawFind(c: Ctx, id: string, x: number, y: number, r: number, time: number, still: boolean, shadow = false) {
  const f = findOf(id);
  if (!f) return;
  const colour = FIND_TIER_COLOUR[f.tier];
  c.save();
  if (!shadow) {
    const pulse = f.tier === 'legendary' ? (still ? 0.7 : 0.5 + 0.25 * Math.sin(time * 2.2)) : still ? 0.5 : 0.4 + 0.12 * Math.sin(time * 3);
    const glow = c.createRadialGradient(x, y, r * 0.4, x, y, r * 1.9);
    glow.addColorStop(0, colour);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    c.globalAlpha = pulse;
    c.fillStyle = glow;
    c.beginPath(); c.arc(x, y, r * 1.9, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
  }
  const painted = paintNow('fossils', id);
  if (painted) {
    if (shadow) c.filter = 'brightness(0)';
    drawPainting(c, painted, x, y, r * 2.4);
    c.filter = 'none';
  } else {
    // A stand-in: a rounded stone with a lighter middle.
    c.translate(x, y);
    c.lineWidth = Math.max(1.5, r * 0.1);
    c.strokeStyle = shadow ? '#000' : '#4a3a22';
    c.fillStyle = shadow ? '#000' : f.tier === 'legendary' ? '#fffdf2' : '#e8dcc0';
    c.beginPath(); c.ellipse(0, 0, r * 0.95, r * 0.75, -0.3, 0, Math.PI * 2); c.fill(); c.stroke();
    if (!shadow) {
      c.fillStyle = colour;
      c.globalAlpha = 0.5;
      c.beginPath(); c.ellipse(-r * 0.15, -r * 0.1, r * 0.45, r * 0.3, -0.3, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 1;
    }
    c.translate(-x, -y);
  }
  if (!shadow) {
    // A glint now and then: a small four-point star that grows and fades about every 3 seconds.
    const phase = still ? 0.5 : (time % 3.2) / 0.7;
    if (phase < 1) {
      const k = Math.sin(phase * Math.PI);
      const gx = x + r * 0.45, gy = y - r * 0.4, g = r * 0.55 * k;
      c.fillStyle = '#fff';
      c.globalAlpha = 0.95;
      c.beginPath();
      c.moveTo(gx, gy - g); c.lineTo(gx + g * 0.18, gy - g * 0.18); c.lineTo(gx + g, gy); c.lineTo(gx + g * 0.18, gy + g * 0.18);
      c.lineTo(gx, gy + g); c.lineTo(gx - g * 0.18, gy + g * 0.18); c.lineTo(gx - g, gy); c.lineTo(gx - g * 0.18, gy - g * 0.18);
      c.closePath(); c.fill();
    }
  }
  c.restore();
}

/**
 * A fossil in the ground: a bone (a bigger, darker one with a glow for the deep Megalodon bone) or the Golden Ammonite,
 * with a faint halo for the rarer tiers.
 */
export function drawFossil(c: Ctx, f: { bone: string; tier: FossilTier; deep?: true; find?: true }, x: number, y: number, r: number, time: number, still: boolean) {
  if (f.find || isFind(f.bone)) {
    drawFind(c, f.bone, x, y, r, time, still);
    return;
  }
  if (f.bone === AMMONITE) {
    // James's painting when it has downloaded, else the drawn spiral.
    if (!drawPainting(c, paintNow('fossils', 'ammonite'), x, y, r * 2.3)) drawAmmoniteShape(c, x, y, r, time, still);
    return;
  }
  const halo = FOSSIL_HALO[f.tier];
  if (halo || f.deep) {
    const colour = f.deep ? '#c07bff' : halo!;
    c.save();
    c.globalAlpha = f.deep ? (still ? 0.8 : 0.55 + 0.25 * Math.sin(time * 3)) : 0.38;
    c.strokeStyle = colour;
    c.fillStyle = colour;
    c.lineWidth = f.deep ? 5 : 3;
    c.beginPath(); c.arc(x, y, r * (f.deep ? 1.5 : 1.2), 0, Math.PI * 2);
    if (f.deep) { c.globalAlpha *= 0.35; c.fill(); c.globalAlpha /= 0.35; }
    c.stroke();
    c.restore();
  }
  const painted = paintNow('fossils', f.deep ? 'tooth' : 'bone');
  if (painted) {
    c.save();
    c.translate(x, y);
    if (!f.deep) c.rotate(slant(f.bone));
    drawPainting(c, painted, 0, 0, r * 2.4);
    c.restore();
  } else if (f.deep) drawBoneShape(c, x, y, r * 1.05, slant(f.bone), '#cdbb94', '#2c2012');
  else drawBoneShape(c, x, y, r, slant(f.bone));
}

/** The small label over a buried fossil when the Dig Map shows whose bone it is, e.g. "T. rex 1/8". */
export function drawFossilLabel(c: Ctx, bone: string, x: number, y: number, r: number) {
  const p = parseBone(bone);
  const text = isFind(bone) ? findOf(bone)!.name : bone === AMMONITE ? 'Golden Ammonite' : p ? `${p.skeleton.name} 1/${p.skeleton.bones}` : '';
  if (!text) return;
  c.save();
  c.font = 'bold 15px system-ui, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const w = c.measureText(text).width + 12;
  const ly = y - r - 14;
  c.fillStyle = 'rgba(30,20,10,0.78)';
  c.beginPath();
  c.roundRect?.(x - w / 2, ly - 10, w, 20, 6);
  if (!c.roundRect) c.rect(x - w / 2, ly - 10, w, 20);
  c.fill();
  c.fillStyle = '#fff7dd';
  c.fillText(text, x, ly + 1);
  c.restore();
}

/** What a pupil reads for a fossil: "T. rex bone" or "Golden Ammonite". */
export function fossilName(bone: string): string {
  if (bone === AMMONITE) return 'Golden Ammonite';
  if (isFind(bone)) return findOf(bone)!.name;
  const p = parseBone(bone);
  return p ? `${p.skeleton.name} bone` : 'fossil';
}
