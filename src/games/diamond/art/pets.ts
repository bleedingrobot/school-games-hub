/**
 * Dig Pets, drawn (docs/DIAMOND-PET-PLAN.md). Each pet has three paintings to come (docs/diamond-pet-art/config.json):
 * baby (levels 1-2), grown (3-4) and golden (5), in ./paint/pets/<kind>-<stage>.webp, plus the egg. Until a painting
 * has downloaded, these simple drawn stand-ins show, so nothing ever breaks.
 */
import { MAX_PET_LEVEL, petOf, type PetKind } from '../../../../shared/diamond/pets';
import { drawPainting, paintNow } from './paint';

type Ctx = CanvasRenderingContext2D;
export type PetStage = 'baby' | 'grown' | 'golden';
export type PetMoodLook = 'happy' | 'sleepy' | 'napping';

/** Which painting a pet at this level uses. */
export const petStage = (level: number): PetStage => (level >= MAX_PET_LEVEL ? 'golden' : level >= 3 ? 'grown' : 'baby');

const GOLD: [string, string] = ['#e0a92a', '#fff0b0'];

/** A Dig Pet centred on (x, y), about `size` tall. */
export function drawPet(c: Ctx, kind: PetKind, x: number, y: number, size: number, level: number, time = 0, still = false, mood: PetMoodLook = 'happy') {
  const stage = petStage(level);
  const bob = still || mood === 'napping' ? 0 : Math.sin(time * 3) * size * 0.03;
  if (drawPainting(c, paintNow('pets', `${kind}-${stage}`), x, y + bob, size, size)) {
    if (mood === 'napping') drawZzz(c, x + size * 0.35, y - size * 0.4, size, time, still);
    return;
  }
  const k = size / 100;
  const [body, belly] = stage === 'golden' ? GOLD : petOf(kind).colours;
  const grow = stage === 'baby' ? 0.85 : 1;
  c.save();
  c.translate(x, y + bob);
  c.scale(k * grow, k * grow);
  if (stage === 'golden' && !still) {
    c.globalAlpha = 0.35 + 0.15 * Math.sin(time * 4);
    c.fillStyle = '#ffe680';
    c.beginPath(); c.arc(0, 0, 52, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
  }
  c.lineWidth = 3;
  c.strokeStyle = 'rgba(40,25,10,0.8)';
  const blob = (bx: number, by: number, rx: number, ry: number, fill: string) => {
    c.fillStyle = fill;
    c.beginPath(); c.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  };
  if (kind === 'kiwi') {
    blob(0, 10, 34, 28, body);
    c.beginPath(); c.moveTo(-18, 28); c.lineTo(-22, 44); c.moveTo(10, 30); c.lineTo(12, 44); c.stroke();
    c.strokeStyle = '#e8d090'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(26, 0); c.quadraticCurveTo(48, 6, 56, 22); c.stroke();
  } else if (kind === 'tuatara') {
    blob(-4, 14, 36, 20, body);
    blob(30, 4, 16, 13, body);
    c.fillStyle = belly;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-30 + i * 12, -4); c.lineTo(-24 + i * 12, -14); c.lineTo(-18 + i * 12, -4); c.fill(); }
    c.beginPath(); c.moveTo(-38, 16); c.quadraticCurveTo(-56, 20, -50, 34); c.stroke();
  } else if (kind === 'weta') {
    blob(-10, 12, 30, 18, body);
    blob(22, 6, 14, 12, body);
    c.beginPath();
    c.moveTo(30, -2); c.quadraticCurveTo(44, -40, 60, -44);
    c.moveTo(26, -4); c.quadraticCurveTo(30, -40, 46, -50);
    for (const lx of [-24, -8, 8]) { c.moveTo(lx, 26); c.lineTo(lx - 8, 44); }
    c.stroke();
    c.fillStyle = belly;
    for (let i = 0; i < 3; i++) { c.fillRect(-30 + i * 14, 4, 6, 14); }
  } else {
    blob(0, 8, 26, 34, body);
    blob(4, 14, 16, 24, belly);
    c.fillStyle = '#f2a33a';
    c.beginPath(); c.moveTo(20, -8); c.lineTo(34, -4); c.lineTo(20, 0); c.fill();
    c.beginPath(); c.ellipse(-10, 42, 9, 4, 0, 0, Math.PI * 2); c.ellipse(10, 42, 9, 4, 0, 0, Math.PI * 2); c.fill();
  }
  // The eye: open when happy, a sleepy line otherwise.
  const ex = kind === 'kiwi' ? 16 : kind === 'penguin' ? 10 : kind === 'weta' ? 26 : 34;
  const ey = kind === 'kiwi' ? 0 : kind === 'penguin' ? -10 : kind === 'weta' ? 2 : 0;
  c.fillStyle = '#1a120a';
  c.strokeStyle = '#1a120a';
  if (mood === 'happy') { c.beginPath(); c.arc(ex, ey, 4, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 1.5, ey - 1.5, 1.4, 0, Math.PI * 2); c.fill(); }
  else { c.lineWidth = 2.5; c.beginPath(); c.moveTo(ex - 4, ey); c.lineTo(ex + 4, ey); c.stroke(); }
  c.restore();
  if (mood === 'napping') drawZzz(c, x + size * 0.35, y - size * 0.4, size, time, still);
}

function drawZzz(c: Ctx, x: number, y: number, size: number, time: number, still: boolean) {
  c.save();
  c.fillStyle = '#ffffff';
  c.font = `bold ${Math.round(size * 0.22)}px system-ui, sans-serif`;
  const rise = still ? 0 : (time * 0.6) % 1;
  c.globalAlpha = still ? 0.9 : 1 - rise;
  c.fillText('z', x, y - rise * size * 0.2);
  c.font = `bold ${Math.round(size * 0.16)}px system-ui, sans-serif`;
  c.fillText('z', x + size * 0.12, y - size * 0.15 - rise * size * 0.2);
  c.restore();
}

/** The Pet Egg, centred on (x, y), about `size` tall; it wobbles when ready to hatch. */
export function drawPetEgg(c: Ctx, x: number, y: number, size: number, time = 0, still = false) {
  const wobble = still ? 0 : Math.sin(time * 6) * 0.08 * Math.max(0, Math.sin(time * 1.3));
  if (paintNow('pets', 'egg')) {
    c.save(); c.translate(x, y); c.rotate(wobble);
    drawPainting(c, paintNow('pets', 'egg'), 0, 0, size, size);
    c.restore();
    return;
  }
  const k = size / 100;
  c.save();
  c.translate(x, y + 8 * k);
  c.rotate(wobble);
  c.scale(k, k);
  const g = c.createLinearGradient(-30, -45, 30, 45);
  g.addColorStop(0, '#fff7e0'); g.addColorStop(1, '#e8c98a');
  c.fillStyle = g;
  c.strokeStyle = 'rgba(80,50,20,0.8)';
  c.lineWidth = 3;
  c.beginPath(); c.ellipse(0, 0, 32, 44, 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#7fb3d9';
  for (const [sx, sy, r] of [[-12, -18, 6], [10, -4, 8], [-6, 18, 5], [14, 22, 4]]) { c.beginPath(); c.arc(sx, sy, r, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

/** The glow round a buried thing the pet sniffed out (fades over its last second). */
export function drawSniffGlow(c: Ctx, x: number, y: number, r: number, time: number, fade: number, still: boolean) {
  c.save();
  const pulse = still ? 1 : 1 + 0.15 * Math.sin(time * 8);
  c.globalAlpha = Math.max(0, Math.min(1, fade)) * 0.85;
  c.strokeStyle = '#fff3a0';
  c.lineWidth = 4;
  c.shadowColor = '#ffe066';
  c.shadowBlur = 18;
  c.beginPath(); c.arc(x, y, (r + 10) * pulse, 0, Math.PI * 2); c.stroke();
  c.restore();
}
