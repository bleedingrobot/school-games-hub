/**
 * Falcon Flight's drawn stand-ins (Canvas 2D, bright storybook shapes): the orange falcon plane, the purple Swarm robots with
 * light-blue visors, tanks, boats, turrets, supply crates, your shots, the enemy's round red-orange shots and the three
 * bosses. Every function draws at pixel (x, y) with `T` pixels to a field unit, and uses a painting instead when one has
 * loaded (art.ts). Shapes are never the only clue: enemy shots are round with a dark outline, yours are long pale dashes,
 * crates are yellow squares with a cross (colour-blind safe).
 */
import type { BossKind } from '../../../shared/falcon/config';
import { picture, type SpriteName } from './art';

export const TAU = Math.PI * 2;

/** Draws a painting centred at (x, y), `w` field units wide (keeping its shape), turned by `rot`. True if it was drawn. */
function pic(ctx: CanvasRenderingContext2D, name: SpriteName, x: number, y: number, w: number, T: number, rot = 0): boolean {
  const img = picture(name);
  if (!img) return false;
  const pw = w * T;
  const ph = pw * (img.naturalHeight / img.naturalWidth);
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.drawImage(img, -pw / 2, -ph / 2, pw, ph);
  ctx.restore();
  return true;
}

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
}

function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const OUTLINE = '#2a1550';

// ---- the plane -------------------------------------------------------------------------------------------------------------

/** The falcon plane: nose up. `bank` -1 (left) to 1 (right) leans it; `wing` shrinks it for a wingmate; `glow` pulses the engine. */
export function drawFalcon(ctx: CanvasRenderingContext2D, x: number, y: number, T: number, o: { bank?: number; time: number; scale?: number; alpha?: number; wing?: boolean; smoke?: boolean }): void {
  const s = (o.scale ?? 1) * T;
  const bank = o.bank ?? 0;
  ctx.save();
  ctx.globalAlpha = o.alpha ?? 1;
  ctx.translate(x, y);
  ctx.rotate(bank * 0.28);
  if (!o.wing && pic(ctx, bank > 0.35 ? 'hero/falcon-bank' : 'hero/falcon', 0, 0, 1.5 * (o.scale ?? 1), T)) {
    ctx.restore();
    return;
  }
  if (o.wing && pic(ctx, 'hero/wingmate', 0, 0, 1.0 * (o.scale ?? 1), T)) {
    ctx.restore();
    return;
  }
  ctx.scale(1 - Math.abs(bank) * 0.12, 1);
  const body = o.wing ? '#4fb6ff' : '#ff8f24';
  const dark = o.wing ? '#1f6aa8' : '#b8520a';
  const light = o.wing ? '#a9e0ff' : '#ffc46b';
  // Ground shadow.
  ctx.fillStyle = 'rgba(0, 40, 60, 0.18)';
  ellipse(ctx, 0.2 * s, 0.32 * s, 0.5 * s, 0.4 * s);
  ctx.fill();
  // Engine flame.
  const flick = 0.75 + 0.25 * Math.sin(o.time * 40);
  ctx.fillStyle = '#ffe27a';
  ctx.beginPath();
  ctx.moveTo(-0.1 * s, 0.5 * s);
  ctx.quadraticCurveTo(0, (0.5 + 0.55 * flick) * s, 0.1 * s, 0.5 * s);
  ctx.fill();
  ctx.fillStyle = '#ff6a1a';
  ctx.beginPath();
  ctx.moveTo(-0.06 * s, 0.5 * s);
  ctx.quadraticCurveTo(0, (0.5 + 0.32 * flick) * s, 0.06 * s, 0.5 * s);
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(1.5, 0.045 * s);
  ctx.strokeStyle = dark;
  // Tail wings.
  ctx.fillStyle = body;
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0.1 * d * s, 0.28 * s);
    ctx.lineTo(0.36 * d * s, 0.52 * s);
    ctx.lineTo(0.3 * d * s, 0.6 * s);
    ctx.lineTo(0.08 * d * s, 0.5 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Main wings, swept like a falcon's.
  for (const d of [-1, 1]) {
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(0.1 * d * s, -0.14 * s);
    ctx.quadraticCurveTo(0.5 * d * s, -0.08 * s, 0.74 * d * s, 0.3 * s);
    ctx.lineTo(0.5 * d * s, 0.22 * s);
    ctx.lineTo(0.12 * d * s, 0.3 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(0.58 * d * s, 0.08 * s);
    ctx.lineTo(0.74 * d * s, 0.3 * s);
    ctx.lineTo(0.5 * d * s, 0.22 * s);
    ctx.closePath();
    ctx.fill();
  }
  // Body.
  ctx.fillStyle = body;
  ellipse(ctx, 0, 0.05 * s, 0.2 * s, 0.5 * s);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff1d0';
  ellipse(ctx, 0, 0.12 * s, 0.08 * s, 0.28 * s);
  ctx.fill();
  // Head, beak and eyes: a cheerful falcon looking ahead.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, -0.34 * s, 0.2 * s, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd23a';
  ctx.beginPath();
  ctx.moveTo(-0.07 * s, -0.5 * s);
  ctx.lineTo(0, -0.7 * s);
  ctx.lineTo(0.07 * s, -0.5 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  for (const d of [-1, 1]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0.09 * d * s, -0.36 * s, 0.065 * s, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1a1030';
    ctx.beginPath();
    ctx.arc(0.09 * d * s, -0.385 * s, 0.032 * s, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// ---- the Swarm -------------------------------------------------------------------------------------------------------------

const BODY: Record<string, [string, string]> = {
  drone: ['#b27cf0', '#5f2ea8'],
  zig: ['#8f8cf2', '#4a3fb0'],
  diver: ['#c46ae6', '#6a2398'],
  shooter: ['#a56be8', '#53208f'],
  mine: ['#8a55c4', '#3d1a70'],
  carrier: ['#9c64dc', '#4a1c84'],
  kite: ['#ffe27a', '#c08a10'],
  fixer: ['#8ee8a0', '#2f8f50'],
  lantern: ['#fff2a8', '#d09a2a'],
  shieldbot: ['#9fd8ff', '#2a6ab0'],
};

function visor(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, time: number): void {
  ctx.fillStyle = '#a8e6ff';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(1.5, h * 0.12);
  rrect(ctx, x - w / 2, y - h / 2, w, h, h / 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  rrect(ctx, x - w * 0.38, y - h * 0.32, w * 0.34, h * 0.22, h * 0.1);
  ctx.fill();
  // Two eyes inside the visor, looking down the screen.
  ctx.fillStyle = '#1b2b5a';
  const blink = Math.sin(time * 2 + x) > 0.97 ? 0.15 : 1;
  ctx.beginPath();
  ctx.ellipse(x - w * 0.18, y + h * 0.05, w * 0.07, h * 0.2 * blink, 0, 0, TAU);
  ctx.ellipse(x + w * 0.18, y + h * 0.05, w * 0.07, h * 0.2 * blink, 0, 0, TAU);
  ctx.fill();
}

function ball(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: [string, string]): void {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, c[0]);
  g.addColorStop(1, c[1]);
  ctx.fillStyle = g;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.stroke();
}

/** `surface`: a sub's or burrower's cycle (0 under, 1 coming up, 2 up); `shielded`: a shield bot covers it. */
export type FoeLook = { kind: string; r: number; hurt: number; hp: number; maxHp: number; age: number; mode: number; px: number; py: number; surface?: number; shielded?: boolean };

/** An air Swarm robot (drone, zig, diver, shooter, mine, carrier) at pixel (x, y). `r` is its body radius in field units. */
export function drawSwarm(ctx: CanvasRenderingContext2D, x: number, y: number, T: number, f: FoeLook, time: number): void {
  const r = f.r * T * 1.08;
  const name = `enemies/${f.kind}` as SpriteName;
  if (!pic(ctx, name, x, y, f.r * 2.3, T)) {
    ctx.save();
    ctx.translate(x, y);
    const c = BODY[f.kind] ?? BODY.drone;
    const bob = Math.sin(time * 6 + f.age * 0.1) * r * 0.05;
    ctx.translate(0, bob);
    // Little shadow on the ground.
    ctx.fillStyle = 'rgba(0, 40, 60, 0.16)';
    ellipse(ctx, r * 0.35, r * 0.55, r * 0.9, r * 0.5);
    ctx.fill();
    if (f.kind === 'mine') {
      // Spikes, then the ball with a blinking red light.
      ctx.fillStyle = '#4a2a80';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = Math.max(1.5, r * 0.08);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + time * 0.8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a - 0.2) * r * 0.85, Math.sin(a - 0.2) * r * 0.85);
        ctx.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3);
        ctx.lineTo(Math.cos(a + 0.2) * r * 0.85, Math.sin(a + 0.2) * r * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ball(ctx, 0, 0, r, c);
      visor(ctx, 0, r * 0.05, r * 1.15, r * 0.5, time);
      ctx.fillStyle = Math.sin(time * 10 + f.age) > 0 ? '#ff5b2e' : '#7a2a20';
      ctx.beginPath();
      ctx.arc(0, -r * 0.62, r * 0.14, 0, TAU);
      ctx.fill();
    } else if (f.kind === 'carrier') {
      // A big purple blimp-ship with a visor strip, engines and a launch hatch.
      ctx.fillStyle = '#6a3aa8';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = Math.max(2, r * 0.07);
      for (const d of [-1, 1]) {
        rrect(ctx, d * r * 1.05 - r * 0.2, -r * 0.5, r * 0.4, r * 1.1, r * 0.15);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffd27a';
        ctx.beginPath();
        ctx.arc(d * r * 1.05, r * 0.7 + Math.sin(time * 30) * 2, r * 0.1, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#6a3aa8';
      }
      const g = ctx.createLinearGradient(0, -r, 0, r);
      g.addColorStop(0, c[0]);
      g.addColorStop(1, c[1]);
      ctx.fillStyle = g;
      ellipse(ctx, 0, 0, r * 1.1, r * 0.95);
      ctx.fill();
      ctx.stroke();
      visor(ctx, 0, -r * 0.1, r * 1.35, r * 0.5, time);
      ctx.fillStyle = '#2a1550';
      rrect(ctx, -r * 0.3, r * 0.35, r * 0.6, r * 0.3, r * 0.08);
      ctx.fill();
      ctx.fillStyle = f.mode === 1 && Math.sin(time * 8) > 0 ? '#ffd27a' : '#7a5ac0';
      ctx.fillRect(-r * 0.2, r * 0.42, r * 0.4, r * 0.1);
    } else {
      if (f.kind === 'zig') {
        // Swing blades on the sides.
        ctx.fillStyle = '#c8c6ff';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = Math.max(1.5, r * 0.08);
        for (const d of [-1, 1]) {
          ctx.save();
          ctx.translate(d * r * 1.0, -r * 0.1);
          ctx.rotate(d * (0.5 + Math.sin(time * 14) * 0.25));
          ellipse(ctx, 0, 0, r * 0.42, r * 0.16);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
      if (f.kind === 'shooter') {
        ctx.fillStyle = '#3a2a60';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = Math.max(1.5, r * 0.08);
        rrect(ctx, -r * 0.18, r * 0.6, r * 0.36, r * 0.65, r * 0.1);
        ctx.fill();
        ctx.stroke();
        for (const d of [-1, 1]) {
          rrect(ctx, d * r * 1.0 - r * 0.2, -r * 0.2, r * 0.4, r * 0.7, r * 0.15);
          ctx.fill();
          ctx.stroke();
        }
      }
      if (f.kind === 'diver') {
        // A pointed nose cone: it is coming straight down at you.
        ctx.fillStyle = '#ff8a3a';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = Math.max(1.5, r * 0.08);
        ctx.beginPath();
        ctx.moveTo(-r * 0.5, r * 0.5);
        ctx.lineTo(0, r * 1.45);
        ctx.lineTo(r * 0.5, r * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      if (f.kind === 'kite') {
        // A diamond kite sail behind the body, crackling.
        ctx.fillStyle = '#ffd23a';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = Math.max(1.5, r * 0.08);
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.7);
        ctx.lineTo(r * 1.2, -r * 0.2);
        ctx.lineTo(0, r * 0.6);
        ctx.lineTo(-r * 1.2, -r * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      if (f.kind === 'fixer') {
        // A spanner on each side.
        ctx.strokeStyle = '#2f8f50';
        ctx.lineWidth = Math.max(2, r * 0.2);
        for (const d of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(d * r * 0.8, 0);
          ctx.lineTo(d * r * 1.4, r * 0.3 * Math.sin(time * 8));
          ctx.stroke();
        }
      }
      if (f.kind === 'lantern') {
        // A warm glow.
        const g = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.4);
        g.addColorStop(0, 'rgba(255, 230, 140, 0.55)');
        g.addColorStop(1, 'rgba(255, 230, 140, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.4, 0, TAU);
        ctx.fill();
      }
      if (f.kind === 'shieldbot') {
        // Its shield ring, the size of what it covers.
        ctx.strokeStyle = 'rgba(150, 220, 255, 0.55)';
        ctx.lineWidth = Math.max(2, r * 0.1);
        ctx.setLineDash([r * 0.4, r * 0.25]);
        ctx.beginPath();
        ctx.arc(0, 0, T * 2.0, time * 0.5, time * 0.5 + TAU);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      // Antenna.
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = Math.max(1.5, r * 0.08);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.9);
      ctx.lineTo(0, -r * 1.25);
      ctx.stroke();
      ctx.fillStyle = '#ff8fd0';
      ctx.beginPath();
      ctx.arc(0, -r * 1.3, r * 0.14, 0, TAU);
      ctx.fill();
      ball(ctx, 0, 0, r, c);
      visor(ctx, 0, r * 0.08, r * 1.3, r * 0.58, time);
    }
    ctx.restore();
  }
  if (f.hurt < 4) {
    ctx.save();
    ctx.globalAlpha = 0.45 * (1 - f.hurt / 4);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, r * 1.05, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  if (f.shielded) {
    ctx.save();
    ctx.fillStyle = 'rgba(160, 225, 255, 0.25)';
    ctx.strokeStyle = 'rgba(200, 240, 255, 0.9)';
    ctx.lineWidth = Math.max(2, r * 0.1);
    ctx.beginPath();
    ctx.arc(x, y, r * 1.35, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  if ((f.maxHp >= 14 || f.kind === 'fixer' || f.kind === 'shieldbot') && f.hp < f.maxHp) hpBar(ctx, x, y - r * 1.5, r * 1.8, f.hp / f.maxHp, T);
}

/** A robot from below waiting under the bottom edge: a flashing warning chevron at the edge. */
export function drawBelowWarning(ctx: CanvasRenderingContext2D, x: number, yEdge: number, T: number, time: number): void {
  if (Math.floor(time * 6) % 2 === 1) return;
  ctx.save();
  ctx.translate(x, yEdge - T * 0.45);
  ctx.fillStyle = '#ff4a3a';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(2, T * 0.06);
  ctx.beginPath();
  ctx.moveTo(-T * 0.4, T * 0.2);
  ctx.lineTo(0, -T * 0.25);
  ctx.lineTo(T * 0.4, T * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function hpBar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, k: number, T: number): void {
  const h = Math.max(4, T * 0.09);
  ctx.save();
  ctx.fillStyle = 'rgba(30, 10, 60, 0.7)';
  rrect(ctx, x - w / 2 - 1, y - 1, w + 2, h + 2, h / 2);
  ctx.fill();
  ctx.fillStyle = k > 0.35 ? '#7be07b' : '#ffb347';
  rrect(ctx, x - w / 2, y, Math.max(h, w * k), h, h / 2);
  ctx.fill();
  ctx.restore();
}

/** A ground machine: tank, boat or turret. `aim` is the angle (radians, 0 = pointing right) its gun turns toward the plane. */
export function drawGround(ctx: CanvasRenderingContext2D, x: number, y: number, T: number, f: FoeLook, aim: number, time: number): void {
  const r = f.r * T;
  const name = `enemies/${f.kind}` as SpriteName;
  if (!pic(ctx, name, x, y, f.r * 2.4, T, aim - Math.PI / 2)) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = Math.max(2, r * 0.1);
    ctx.fillStyle = 'rgba(0, 40, 30, 0.2)';
    ellipse(ctx, r * 0.25, r * 0.4, r * 1.3, r * 0.9);
    ctx.fill();
    if ((f.kind === 'sub' || f.kind === 'burrower') && (f.surface ?? 2) < 2) {
      // Under the water or sand: only ripples or a mound show; coming up, bubbles or a shaking mound (the warning).
      const up = f.surface === 1;
      const sub = f.kind === 'sub';
      ctx.fillStyle = sub ? `rgba(220, 250, 255, ${up ? 0.7 : 0.25})` : `rgba(190, 120, 70, ${up ? 0.9 : 0.45})`;
      const shake = up ? Math.sin(time * 40) * r * 0.08 : 0;
      for (let i = 0; i < (up ? 5 : 2); i++) {
        ctx.beginPath();
        ctx.arc(shake + Math.sin(i * 2.1 + time * 3) * r * 0.6, Math.cos(i * 1.7 + time * 2) * r * 0.5, r * (sub ? 0.18 : 0.45), 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      return;
    }
    if (f.kind === 'tank' || f.kind === 'skater' || f.kind === 'burrower') {
      ctx.fillStyle = f.kind === 'skater' ? '#bfe8ff' : f.kind === 'burrower' ? '#c0703a' : '#3c3358';
      for (const d of [-1, 1]) {
        rrect(ctx, d * r * 0.85 - r * 0.22, -r * 1.0, r * 0.44, r * 2.0, r * 0.18);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = f.kind === 'skater' ? '#7fb8e0' : f.kind === 'burrower' ? '#a8603a' : '#8f7fb8';
      rrect(ctx, -r * 0.8, -r * 0.85, r * 1.6, r * 1.7, r * 0.3);
      ctx.fill();
      ctx.stroke();
    } else if (f.kind === 'boat' || f.kind === 'sub') {
      const g = ctx.createLinearGradient(0, -r, 0, r);
      g.addColorStop(0, f.kind === 'sub' ? '#f0c64a' : '#d9a066');
      g.addColorStop(1, f.kind === 'sub' ? '#a8801a' : '#a8703a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.35);
      ctx.quadraticCurveTo(r * 1.05, -r * 0.4, r * 0.85, r * 0.95);
      ctx.lineTo(-r * 0.85, r * 0.95);
      ctx.quadraticCurveTo(-r * 1.05, -r * 0.4, 0, -r * 1.35);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8f7fb8';
      rrect(ctx, -r * 0.5, -r * 0.2, r, r * 0.8, r * 0.2);
      ctx.fill();
      ctx.stroke();
      // Foam at the bow.
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = Math.max(2, r * 0.08);
      ctx.beginPath();
      ctx.arc(0, r * 1.15, r * 0.6 + Math.sin(time * 4) * 2, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
    } else {
      // A round bunker with a ring of sandbags.
      ctx.fillStyle = '#c9b48a';
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.15, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7e6fa8';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.85, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    // The gun, turned toward the plane.
    ctx.save();
    ctx.rotate(aim);
    ctx.fillStyle = '#4a3a78';
    ctx.strokeStyle = OUTLINE;
    rrect(ctx, 0, -r * 0.12, r * (f.kind === 'turret' ? 1.2 : 1.0), r * 0.24, r * 0.08);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ball(ctx, 0, 0, r * 0.5, ['#c8a8f8', '#6a3aa8']);
    visor(ctx, 0, 0, r * 0.62, r * 0.28, time);
    ctx.restore();
  }
  if (f.hurt < 4) {
    ctx.save();
    ctx.globalAlpha = 0.4 * (1 - f.hurt / 4);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, r * 1.1, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  if (f.hp < f.maxHp) hpBar(ctx, x, y - r * 1.5, r * 1.8, f.hp / f.maxHp, T);
}

/** A supply crate: a yellow square with a cross, hanging from a little parachute, glowing so it is easy to see. */
export function drawCrate(ctx: CanvasRenderingContext2D, x: number, y: number, T: number, o: { hurt: number; hp: number; maxHp: number; time: number; glow: boolean }): void {
  const s = 0.86 * T;
  ctx.save();
  ctx.translate(x, y);
  if (o.glow) {
    const g = ctx.createRadialGradient(0, 0, s * 0.3, 0, 0, s * 1.5);
    g.addColorStop(0, `rgba(255, 230, 90, ${0.5 + 0.2 * Math.sin(o.time * 5)})`);
    g.addColorStop(1, 'rgba(255, 230, 90, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, s * 1.5, 0, TAU);
    ctx.fill();
  }
  if (!pic(ctx, 'items/crate', 0, 0, 0.9, T)) {
    // Parachute.
    ctx.strokeStyle = '#7a5a1a';
    ctx.lineWidth = Math.max(1, s * 0.03);
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, -s * 0.85);
    ctx.lineTo(-s * 0.35, -s * 0.35);
    ctx.moveTo(s * 0.5, -s * 0.85);
    ctx.lineTo(s * 0.35, -s * 0.35);
    ctx.moveTo(0, -s * 0.95);
    ctx.lineTo(0, -s * 0.4);
    ctx.stroke();
    ctx.fillStyle = '#fff6e0';
    ctx.strokeStyle = '#b89860';
    ctx.lineWidth = Math.max(1.5, s * 0.04);
    ctx.beginPath();
    ctx.arc(0, -s * 0.85, s * 0.55, Math.PI, 0);
    ctx.quadraticCurveTo(0, -s * 0.7, -s * 0.55, -s * 0.85);
    ctx.fill();
    ctx.stroke();
    // The box.
    ctx.fillStyle = '#ffd23a';
    ctx.strokeStyle = '#8a5a00';
    ctx.lineWidth = Math.max(2, s * 0.07);
    rrect(ctx, -s * 0.42, -s * 0.42, s * 0.84, s * 0.84, s * 0.1);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#c68a00';
    ctx.lineWidth = Math.max(3, s * 0.13);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.26, 0);
    ctx.lineTo(s * 0.26, 0);
    ctx.moveTo(0, -s * 0.26);
    ctx.lineTo(0, s * 0.26);
    ctx.stroke();
    ctx.strokeStyle = '#fff3b0';
    ctx.lineWidth = Math.max(1.5, s * 0.05);
    ctx.beginPath();
    ctx.moveTo(-s * 0.26, -s * 0.03);
    ctx.lineTo(s * 0.26, -s * 0.03);
    ctx.moveTo(-s * 0.03, -s * 0.26);
    ctx.lineTo(-s * 0.03, s * 0.26);
    ctx.stroke();
  }
  if (o.hurt < 4) {
    ctx.globalAlpha = 0.5 * (1 - o.hurt / 4);
    ctx.fillStyle = '#ffffff';
    rrect(ctx, -s * 0.42, -s * 0.42, s * 0.84, s * 0.84, s * 0.1);
    ctx.fill();
  }
  ctx.restore();
}

// ---- shots -----------------------------------------------------------------------------------------------------------------

/** An enemy shot: round, red-orange, with a dark outline. */
export function drawEnemyShot(ctx: CanvasRenderingContext2D, x: number, y: number, T: number, time: number, kind?: string): void {
  const r = 0.19 * T * (1 + 0.06 * Math.sin(time * 14 + x * 0.1));
  if (kind === 'spark') {
    // A crackle spark: a yellow star with a dark outline (still round enough to read as a shot).
    ctx.fillStyle = '#fff27a';
    ctx.strokeStyle = '#5a2a00';
    ctx.lineWidth = Math.max(2, r * 0.3);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + time * 9;
      const rr = i % 2 === 0 ? r * 1.15 : r * 0.55;
      if (i === 0) ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      else ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    return;
  }
  ctx.fillStyle = kind === 'snow' ? '#ffffff' : '#ff5a2a';
  ctx.strokeStyle = '#3a0a10';
  ctx.lineWidth = Math.max(2, r * 0.38);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.stroke();
  ctx.fill();
  ctx.fillStyle = '#ffd7a0';
  ctx.beginPath();
  ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.38, 0, TAU);
  ctx.fill();
}

/** Your shot: a long pale-yellow dash along its way (homing sparks are rounder). */
export function drawPlayerShot(ctx: CanvasRenderingContext2D, x: number, y: number, T: number, vx: number, vy: number, kind: string): void {
  const len = Math.sqrt(vx * vx + vy * vy) || 1;
  const L = (kind === 'homing' ? 0.3 : kind === 'wing' ? 0.34 : 0.5) * T;
  const dx = (vx / len) * L;
  const dy = (vy / len) * L;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255, 226, 120, 0.5)';
  ctx.lineWidth = Math.max(4, T * 0.2);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - dx, y - dy);
  ctx.stroke();
  ctx.strokeStyle = '#fff6b8';
  ctx.lineWidth = Math.max(2.5, T * (kind === 'homing' ? 0.17 : 0.11));
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - dx, y - dy);
  ctx.stroke();
}

/** The Sun laser: a bright beam with a white core, from `y1` (the plane's nose) up to `y0`. */
export function drawLaser(ctx: CanvasRenderingContext2D, x: number, yTop: number, yBottom: number, w: number, time: number): void {
  const g = ctx.createLinearGradient(0, yBottom, 0, yTop);
  g.addColorStop(0, 'rgba(255, 244, 150, 0.95)');
  g.addColorStop(1, 'rgba(255, 180, 60, 0.35)');
  ctx.fillStyle = g;
  const flick = 1 + Math.sin(time * 50) * 0.08;
  ctx.fillRect(x - w * flick, yTop, w * 2 * flick, yBottom - yTop);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.fillRect(x - w * 0.35, yTop, w * 0.7, yBottom - yTop);
}

// ---- bosses ----------------------------------------------------------------------------------------------------------------

export interface PartLook {
  id: string;
  x: number;
  y: number;
  r: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  exposed: boolean;
  hurt: number;
}

/** The Far Islands bosses' stand-in colours (light, dark). */
const FAR_BOSS_COLOUR: Partial<Record<BossKind, [string, string]>> = {
  octopus: ['#6ad0d8', '#1d6a80'],
  stormkite: ['#ffe27a', '#6a5ab0'],
  walrus: ['#e0f2ff', '#7a8aa8'],
  drill: ['#e8a060', '#7a3a1a'],
  crane: ['#ffb347', '#6a4a2a'],
  owl: ['#b8a0e8', '#2a1a58'],
  queen: ['#ffe08a', '#8a3ab0'],
};

/** The body of a boss behind its parts. `x, y` is its middle in pixels; `w, h` its size in field units. */
export function drawBossBody(ctx: CanvasRenderingContext2D, kind: BossKind, x: number, y: number, T: number, w: number, h: number, time: number, flash: boolean): void {
  const far = FAR_BOSS_COLOUR[kind];
  if (far) {
    if (pic(ctx, `enemies/${kind}` as SpriteName, x, y, w, T)) return;
    // Stand-in (stage A.2 draws them properly): a rounded body in the area's colours with the Swarm's visor.
    const W = w * T;
    const H = h * T;
    ctx.save();
    ctx.translate(x, y);
    ctx.lineWidth = Math.max(3, T * 0.1);
    ctx.strokeStyle = OUTLINE;
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, far[0]);
    g.addColorStop(1, far[1]);
    ctx.fillStyle = flash ? '#ffffff' : g;
    if (kind === 'stormkite' || kind === 'queen') {
      ctx.beginPath();
      ctx.moveTo(0, -H * 0.5);
      ctx.lineTo(W * 0.45, -H * 0.05);
      ctx.lineTo(0, H * 0.45);
      ctx.lineTo(-W * 0.45, -H * 0.05);
      ctx.closePath();
    } else ellipse(ctx, 0, 0, W * 0.4, H * 0.42);
    ctx.fill();
    ctx.stroke();
    if (kind === 'queen') {
      ctx.fillStyle = '#ffd23a';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * W * 0.06 - W * 0.03, -H * 0.42);
        ctx.lineTo(i * W * 0.06, -H * 0.6);
        ctx.lineTo(i * W * 0.06 + W * 0.03, -H * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    if (kind === 'octopus') {
      ctx.strokeStyle = far[1];
      ctx.lineWidth = Math.max(3, T * 0.18);
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * W * 0.08, H * 0.3);
        ctx.quadraticCurveTo(i * W * 0.12 + Math.sin(time * 3 + i) * T * 0.3, H * 0.55, i * W * 0.1, H * 0.7);
        ctx.stroke();
      }
    }
    if (kind === 'owl') {
      for (const d of [-1, 1]) {
        ctx.fillStyle = '#ffd23a';
        ctx.beginPath();
        ctx.arc(d * W * 0.12, -H * 0.12, T * 0.32, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
    } else visorStrip(ctx, 0, -H * 0.15, W * 0.3, H * 0.12, time);
    ctx.restore();
    return;
  }
  drawHomeBossBody(ctx, kind as 'crab' | 'moa' | 'king', x, y, T, w, h, time, flash);
}

/** The owl's eyes in the dark (its warning before a swoop) and the column it will swoop down. */
export function drawOwlEyes(ctx: CanvasRenderingContext2D, x: number, y: number, T: number, bottom: number, time: number): void {
  ctx.save();
  ctx.fillStyle = `rgba(255, 220, 80, ${0.12 + 0.08 * Math.sin(time * 10)})`;
  ctx.fillRect(x - T * 2.9, y, T * 5.8, bottom - y);
  for (const d of [-1, 1]) {
    ctx.fillStyle = '#ffe24a';
    ctx.strokeStyle = '#2a1550';
    ctx.lineWidth = Math.max(2, T * 0.06);
    ctx.beginPath();
    ctx.arc(x + d * T * 0.6, y, T * 0.34, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1b2b5a';
    ctx.beginPath();
    ctx.arc(x + d * T * 0.6, y + T * 0.06, T * 0.14, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawHomeBossBody(ctx: CanvasRenderingContext2D, kind: 'crab' | 'moa' | 'king', x: number, y: number, T: number, w: number, h: number, time: number, flash: boolean): void {
  if (pic(ctx, `enemies/${kind}` as SpriteName, x, y, w, T)) return;
  const W = w * T;
  const H = h * T;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, T * 0.1);
  ctx.strokeStyle = OUTLINE;
  const body = flash ? '#ffffff' : null;
  if (kind === 'crab') {
    // Legs, a wide shell, and eyes on stalks.
    ctx.strokeStyle = OUTLINE;
    for (const d of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const wob = Math.sin(time * 5 + i * 1.7 + d) * 0.12 * T;
        ctx.fillStyle = '#7d3a9e';
        ctx.beginPath();
        ctx.moveTo(d * W * 0.2, (i - 1) * H * 0.18);
        ctx.lineTo(d * W * 0.42, (i - 1) * H * 0.3 + wob);
        ctx.lineTo(d * W * 0.38, (i - 1) * H * 0.3 + wob + H * 0.1);
        ctx.lineTo(d * W * 0.18, (i - 1) * H * 0.18 + H * 0.12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#b565e8');
    g.addColorStop(1, '#5a2490');
    ctx.fillStyle = body ?? g;
    ellipse(ctx, 0, 0, W * 0.34, H * 0.42);
    ctx.fill();
    ctx.stroke();
    // Rivet plates and a light-blue visor eye-strip like the Swarm's.
    visorStrip(ctx, 0, H * 0.22, W * 0.3, H * 0.15, time);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(i * W * 0.07, -H * 0.3 + Math.abs(i) * H * 0.03, T * 0.06, 0, TAU);
      ctx.fill();
    }
  } else if (kind === 'moa') {
    // A walking bird: round body, a neck and head with a beak pointing down the screen, scrap-feather tail up top.
    ctx.fillStyle = body ?? '#8a4cc8';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * W * 0.05, -H * 0.3);
      ctx.lineTo(i * W * 0.1, -H * 0.58 + Math.abs(i) * H * 0.05);
      ctx.lineTo(i * W * 0.05 + W * 0.04, -H * 0.3);
      ctx.fill();
      ctx.stroke();
    }
    for (const d of [-1, 1]) {
      ctx.fillStyle = '#6a3aa0';
      ctx.beginPath();
      ctx.moveTo(d * W * 0.12, H * 0.1);
      ctx.lineTo(d * W * 0.2, H * 0.44);
      ctx.lineTo(d * W * 0.12, H * 0.5);
      ctx.lineTo(d * W * 0.06, H * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    const g = ctx.createRadialGradient(-W * 0.05, -H * 0.1, W * 0.04, 0, 0, W * 0.3);
    g.addColorStop(0, '#c58cf2');
    g.addColorStop(1, '#5a2490');
    ctx.fillStyle = body ?? g;
    ellipse(ctx, 0, -H * 0.02, W * 0.26, H * 0.36);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = body ?? '#9a5cd8';
    ellipse(ctx, 0, H * 0.3, W * 0.1, H * 0.16);
    ctx.fill();
    ctx.stroke();
    visorStrip(ctx, 0, H * 0.3, W * 0.15, H * 0.09, time);
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(-W * 0.04, H * 0.42);
    ctx.lineTo(0, H * 0.58);
    ctx.lineTo(W * 0.04, H * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // The Scrap King: a flying fortress with a crown of spikes.
    ctx.fillStyle = body ?? '#4a2a78';
    ctx.beginPath();
    ctx.moveTo(-W * 0.46, -H * 0.1);
    ctx.lineTo(-W * 0.3, -H * 0.42);
    ctx.lineTo(W * 0.3, -H * 0.42);
    ctx.lineTo(W * 0.46, -H * 0.1);
    ctx.lineTo(W * 0.34, H * 0.4);
    ctx.lineTo(-W * 0.34, H * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = body ?? '#ffd23a';
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * W * 0.08 - W * 0.035, -H * 0.42);
      ctx.lineTo(i * W * 0.08, -H * 0.58 - (i % 2 === 0 ? H * 0.06 : 0));
      ctx.lineTo(i * W * 0.08 + W * 0.035, -H * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#7a4cc0');
    g.addColorStop(1, '#3a1c68');
    ctx.fillStyle = body ?? g;
    ctx.beginPath();
    ctx.moveTo(-W * 0.38, -H * 0.05);
    ctx.lineTo(-W * 0.24, -H * 0.34);
    ctx.lineTo(W * 0.24, -H * 0.34);
    ctx.lineTo(W * 0.38, -H * 0.05);
    ctx.lineTo(W * 0.26, H * 0.32);
    ctx.lineTo(-W * 0.26, H * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    visorStrip(ctx, 0, H * 0.2, W * 0.34, H * 0.1, time);
  }
  ctx.restore();
}

function visorStrip(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, time: number): void {
  visor(ctx, x, y, w, h, time);
}

/** A boss part: a gun pod, claw, leg, wing or the glowing core. Shielded (not yet its turn) parts sit under a pale bubble. */
export function drawBossPart(ctx: CanvasRenderingContext2D, p: PartLook, x: number, y: number, T: number, aim: number, time: number): void {
  const r = p.r * T;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(2.5, r * 0.1);
  if (!p.alive) {
    // Knocked off: a charred patch and a wisp of smoke.
    ctx.fillStyle = '#2a2038';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(60, 50, 80, 0.5)';
    ctx.beginPath();
    ctx.arc(Math.sin(time * 3 + x) * r * 0.2, -((time * 40) % (r * 1.2)), r * 0.3, 0, TAU);
    ctx.fill();
    ctx.restore();
    return;
  }
  const core = p.id === 'core';
  if (core) {
    const pulse = 0.85 + 0.15 * Math.sin(time * 6);
    const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.2);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.35, p.exposed ? '#ffd23a' : '#9a8cc8');
    g.addColorStop(1, p.exposed ? 'rgba(255, 90, 60, 0.9)' : '#4a3a78');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * pulse, 0, TAU);
    ctx.fill();
    ctx.stroke();
    if (!p.exposed) {
      // Armour plates cover the core until the guns are gone.
      ctx.fillStyle = '#6a5a98';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r * 0.98, (i / 4) * TAU + 0.15, ((i + 1) / 4) * TAU - 0.15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  } else {
    const wing = p.id.startsWith('wing');
    const leg = p.id.startsWith('leg');
    ctx.fillStyle = leg ? '#8a5ac0' : wing ? '#b78af0' : '#c45a4a';
    if (wing) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.2, r * 0.8, 0, 0, TAU);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
    }
    ctx.fill();
    ctx.stroke();
    // The gun barrel, turned toward the plane.
    ctx.save();
    ctx.rotate(aim);
    ctx.fillStyle = '#3a2a60';
    rrect(ctx, 0, -r * 0.18, r * 1.1, r * 0.36, r * 0.1);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#a8e6ff';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  if (!p.exposed) {
    ctx.fillStyle = 'rgba(190, 235, 255, 0.28)';
    ctx.strokeStyle = 'rgba(220, 245, 255, 0.85)';
    ctx.lineWidth = Math.max(2, r * 0.07);
    ctx.setLineDash([r * 0.3, r * 0.2]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.15, 0, TAU);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 + 0.3 * Math.sin(time * 8)})`;
    ctx.lineWidth = Math.max(2, r * 0.07);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.12, -Math.PI / 2, -Math.PI / 2 + TAU * (p.hp / p.maxHp));
    ctx.stroke();
  }
  if (p.hurt < 4) {
    ctx.globalAlpha = 0.5 * (1 - p.hurt / 4);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.05, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** The bouncing arrow above a crate that is waiting to be shot. */
export function drawArrow(ctx: CanvasRenderingContext2D, x: number, y: number, T: number, time: number): void {
  const bob = Math.sin(time * 6) * T * 0.12;
  ctx.save();
  ctx.translate(x, y - T * 1.05 + bob);
  ctx.fillStyle = '#ffd23a';
  ctx.strokeStyle = '#8a5a00';
  ctx.lineWidth = Math.max(2, T * 0.06);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-T * 0.2, -T * 0.25);
  ctx.lineTo(T * 0.2, -T * 0.25);
  ctx.lineTo(T * 0.2, 0);
  ctx.lineTo(T * 0.38, 0);
  ctx.lineTo(0, T * 0.4);
  ctx.lineTo(-T * 0.38, 0);
  ctx.lineTo(-T * 0.2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
