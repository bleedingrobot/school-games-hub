// Ported from WYRDLOOM src/fx/sprites.ts and src/fx/npc_sprite.ts (MIT, (c) 2026 WYRDLOOM contributors; see shared/deepglow/WYRDLOOM-LICENSE.txt).
/**
 * Deepglow's drawn stand-ins (Canvas 2D in place of wyrdloom's Pixi Graphics placeholders), made friendly and bright: the three
 * heroes (knight, frost mage, guardian; wyrdloom's player sprite), the round Gloomlings with big eyes (its enemy sprites), the
 * three bosses (its Hollow Bishop / Worm Mother / Pact-Bearer silhouettes turned into the Mushroom King, Crystal Wyrm and Ember
 * Golem), and the chest and the Smith (its npc_sprite `stash` and `smith`). Every function draws with its feet at screen pixel
 * (sx, sy) and `z` screen pixels to one iso pixel (a tile is 64 iso pixels wide). A painting (art.ts) replaces the drawing when
 * one has loaded.
 */
import { ball, ellipse, eyes, glow, OUTLINE, paint, pic, poly, rrect, smile, sparkle, TAU, type Pose } from './drawKit';

export interface ActorLook {
  time: number;
  /** -1 faces left, 1 faces right. */
  facing?: number;
  /** 0..1 while swinging or casting. */
  attack?: number;
  /** 0..1 white flash after a hit. */
  hurt?: number;
  moving?: boolean;
  alpha?: number;
  awake?: boolean;
  /** A per-actor number so they don't all bob together. */
  seed?: number;
  /** Stunned (stars spin round its head) or slowed (frosty). */
  stunned?: boolean;
  slowed?: boolean;
  /** This frame's lunge, lean, squash and flash (renderer.ts works it out; looks only). */
  pose?: Pose;
}

/** The soft shadow under everything that stands on the floor. */
export function shadow(ctx: CanvasRenderingContext2D, sx: number, sy: number, z: number, r = 12): void {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ellipse(ctx, sx, sy, r * z, r * 0.5 * z);
  ctx.fill();
}

function hurtFlash(ctx: CanvasRenderingContext2D, sx: number, sy: number, z: number, h: number, r: number): void {
  if (!h) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, sx, sy - r * 0.8 * z, r * 1.3 * z, `rgba(255, 240, 200, ${0.8 * h})`);
  ctx.restore();
}

function stunStars(ctx: CanvasRenderingContext2D, x: number, y: number, z: number, time: number): void {
  for (let i = 0; i < 3; i++) {
    const a = time * 4 + (i / 3) * TAU;
    sparkle(ctx, x + Math.cos(a) * 12 * z, y + Math.sin(a) * 4 * z, 4 * z, '#ffe46a');
  }
}

// ---- heroes ---------------------------------------------------------------------------------------------------------------

export type HeroLook = 'knight' | 'mage' | 'guardian';

export const HERO_COLOURS: Record<HeroLook, { main: string; dark: string; light: string }> = {
  knight: { main: '#3f7be0', dark: '#1f3f8a', light: '#8fc0ff' },
  mage: { main: '#7a5ae8', dark: '#3a2590', light: '#c9b8ff' },
  guardian: { main: '#e08a2a', dark: '#8a4a10', light: '#ffd08a' },
};

/** A hero, feet at (sx, sy): a chibi explorer with a lantern on the belt. */
export function drawHero(ctx: CanvasRenderingContext2D, hero: string, sx: number, sy: number, z: number, o: ActorLook): void {
  const id = (hero in HERO_COLOURS ? hero : 'knight') as HeroLook;
  const f = (o.facing ?? 1) >= 0 ? 1 : -1;
  ctx.save();
  ctx.globalAlpha = o.alpha ?? 1;
  shadow(ctx, sx + (o.pose?.dx ?? 0), sy + (o.pose?.dy ?? 0), z, 13);
  if (pic(ctx, `heroes/${id}`, sx, sy + 2 * z, 54 * z, f < 0, o.pose)) {
    ctx.restore();
    return;
  }
  sx += o.pose?.dx ?? 0;
  sy += o.pose?.dy ?? 0;
  const c = HERO_COLOURS[id];
  const bob = o.moving ? Math.abs(Math.sin(o.time * 12)) * 3 : Math.sin(o.time * 2.4) * 0.8;
  const swing = o.attack ?? 0;
  ctx.translate(sx, sy - bob * z);
  ctx.scale(f * z, z);
  const lw = 1.8;
  // Feet.
  const step = o.moving ? Math.sin(o.time * 12) * 3 : 0;
  ctx.fillStyle = '#4a2f1e';
  ellipse(ctx, -5 + step, -1, 4.5, 3);
  ctx.fill();
  ellipse(ctx, 5 - step, -1, 4.5, 3);
  ctx.fill();
  // Cape (mage robe is long).
  if (id === 'mage') {
    poly(ctx, [-11, -2, 11, -2, 7, -24, -7, -24]);
    paint(ctx, c.main, OUTLINE, lw);
    ctx.fillStyle = c.light;
    poly(ctx, [-11, -2, 11, -2, 10, -6, -10, -6]);
    ctx.fill();
  } else {
    rrect(ctx, -9, -22, 18, 19, 6);
    paint(ctx, c.main, OUTLINE, lw);
    ctx.fillStyle = '#6a4220';
    ctx.fillRect(-9, -11, 18, 3);
    ctx.fillStyle = '#ffd23a';
    ctx.fillRect(-2, -11.5, 4, 4);
  }
  // Lantern on the belt (everyone carries one).
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, -9, -10, 10, 'rgba(255, 210, 110, 0.8)');
  ctx.restore();
  rrect(ctx, -12, -14, 5, 7, 1.5);
  paint(ctx, '#ffe9a0', OUTLINE, 1.2);
  // Head: big and round.
  ball(ctx, 0, -32, 11, '#ffe2c8', '#f2b88e', lw);
  // Eyes look the way the hero faces (the whole sprite is flipped, so look right).
  eyes(ctx, 3, -31, 2.6, 4.2, o.time, 0.6, 1);
  ctx.fillStyle = 'rgba(255, 120, 120, 0.5)';
  ellipse(ctx, 9, -27, 2.2, 1.4);
  ctx.fill();
  smile(ctx, 4, -25.5, 3);
  if (id === 'knight') {
    // Helmet with a plume.
    ctx.beginPath();
    ctx.arc(0, -33, 12, Math.PI * 1.02, Math.PI * 1.98);
    ctx.closePath();
    paint(ctx, '#c8d4e6', OUTLINE, lw);
    ctx.fillStyle = '#ff5a5a';
    ellipse(ctx, -2, -47, 4, 6);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // Sword: up and ready, swung down while attacking.
    ctx.save();
    ctx.translate(11, -16);
    ctx.rotate(-0.9 + swing * 2.2);
    rrect(ctx, -1.6, -22, 3.2, 22, 1.5);
    paint(ctx, '#eef4ff', OUTLINE, 1.4);
    rrect(ctx, -5, -2, 10, 3, 1.5);
    paint(ctx, '#ffd23a', OUTLINE, 1.2);
    ctx.restore();
  } else if (id === 'mage') {
    // Pointy hat with a star.
    poly(ctx, [-13, -36, 13, -36, 2, -60]);
    paint(ctx, c.main, OUTLINE, lw);
    rrect(ctx, -14, -38, 28, 5, 2.5);
    paint(ctx, c.dark, OUTLINE, 1.2);
    sparkle(ctx, 1, -47, 3.5, '#ffe46a');
    // Staff with an ice crystal.
    ctx.save();
    ctx.translate(12, -6);
    ctx.rotate(-0.15 - swing * 0.5);
    rrect(ctx, -1.5, -34, 3, 36, 1.5);
    paint(ctx, '#8a5a30', OUTLINE, 1.2);
    poly(ctx, [0, -46, 5, -38, 0, -31, -5, -38]);
    paint(ctx, '#bff4ff', OUTLINE, 1.2);
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 0, -38, 9 + swing * 8, 'rgba(140, 230, 255, 0.85)');
    ctx.restore();
  } else {
    // Guardian: a round cap, a big shield and a hammer.
    ctx.beginPath();
    ctx.arc(0, -35, 11.5, Math.PI, TAU);
    ctx.closePath();
    paint(ctx, '#3fae6a', OUTLINE, lw);
    ctx.save();
    ctx.translate(13, -18);
    ctx.rotate(-1 + swing * 1.8);
    rrect(ctx, -1.6, -18, 3.2, 20, 1.5);
    paint(ctx, '#8a5a30', OUTLINE, 1.2);
    rrect(ctx, -6, -24, 12, 8, 2);
    paint(ctx, '#aab6c8', OUTLINE, 1.4);
    ctx.restore();
    ellipse(ctx, -9, -15, 8, 10);
    paint(ctx, '#3fae6a', OUTLINE, lw);
    ctx.fillStyle = '#ffd23a';
    poly(ctx, [-9, -21, -5, -15, -9, -9, -13, -15]);
    ctx.fill();
  }
  ctx.restore();
  hurtFlash(ctx, sx, sy, z, o.hurt ?? 0, 22);
}

// ---- Gloomlings -----------------------------------------------------------------------------------------------------------

/** The colours of each critter kind (also used for its pop sparks). */
export const CRITTER_COLOUR: Record<string, [string, string]> = {
  slime: ['#8ef07a', '#2f9a4a'],
  bat: ['#c49aff', '#5a3aa8'],
  hopper: ['#ff7a6a', '#b8302a'],
  crab: ['#9fe0ff', '#2f78c8'],
  wisp: ['#e8fbff', '#7ac8ff'],
  imp: ['#ffb05a', '#d0501a'],
  bones: ['#fff8e8', '#bcb4a0'],
  archer: ['#a8f0d0', '#3a8a70'],
};
/** Kinds the screens don't know yet are drawn as a slime in this colour. */
const FALLBACK: [string, string] = ['#ffd96a', '#c08a20'];

export const critterColour = (kind: string): [string, string] => CRITTER_COLOUR[kind] ?? FALLBACK;

/** A Gloomling, feet at (sx, sy). Round, bright, with big eyes. Asleep ones breathe slowly with eyes shut and a "z". */
export function drawCritter(ctx: CanvasRenderingContext2D, kind: string, sx: number, sy: number, z: number, o: ActorLook): void {
  const f = (o.facing ?? 1) >= 0 ? 1 : -1;
  const seed = o.seed ?? 0;
  const t = o.time + seed * 0.37;
  const awake = o.awake !== false;
  ctx.save();
  ctx.globalAlpha = o.alpha ?? 1;
  const flying = kind === 'bat' || kind === 'wisp';
  sx += o.pose?.dx ?? 0;
  sy += o.pose?.dy ?? 0;
  shadow(ctx, sx, sy, z, flying ? 8 : 11);
  if (pic(ctx, `critters/${kind}`, sx, sy + 2 * z, 44 * z, f < 0, o.pose && { ...o.pose, dx: 0, dy: 0 })) {
    if (o.stunned) stunStars(ctx, sx, sy - 34 * z, z, o.time);
    hurtFlash(ctx, sx, sy, z, (o.hurt ?? 0) * 0.6, 16);
    ctx.restore();
    return;
  }
  const [light, dark] = critterColour(kind);
  ctx.translate(sx, sy);
  ctx.scale(f * z, z);
  const lw = 1.8;
  const look = 0.5;
  let headY = -14;
  switch (kind) {
    case 'bat': {
      const hover = -20 + Math.sin(t * 5) * 3;
      const flap = Math.sin(t * (awake ? 18 : 3)) * 0.6;
      for (const d of [-1, 1]) {
        ctx.save();
        ctx.translate(d * 7, hover - 2);
        ctx.rotate(d * flap);
        poly(ctx, [0, 0, d * 16, -8, d * 13, 0, d * 17, 4, d * 8, 5]);
        paint(ctx, dark, OUTLINE, lw);
        ctx.restore();
      }
      ball(ctx, 0, hover, 9, light, dark, lw);
      poly(ctx, [-6, hover - 7, -4, hover - 14, -1, hover - 8]);
      paint(ctx, light, OUTLINE, 1.2);
      poly(ctx, [6, hover - 7, 4, hover - 14, 1, hover - 8]);
      paint(ctx, light, OUTLINE, 1.2);
      eyes(ctx, 1, hover - 1, 2.8, 3.6, t, look, seed, !awake);
      smile(ctx, 1, hover + 4.5, 2.4);
      headY = hover - 8;
      break;
    }
    case 'hopper': {
      const hop = awake ? Math.max(0, Math.sin(t * 6)) * 7 : 0;
      ctx.fillStyle = '#fff2dc';
      rrect(ctx, -7, -14 - hop, 14, 14, 6);
      paint(ctx, '#fff2dc', OUTLINE, lw);
      eyes(ctx, 1, -8 - hop, 2.6, 3.4, t, look, seed, !awake);
      smile(ctx, 1, -3 - hop, 2.2);
      ctx.beginPath();
      ctx.ellipse(0, -15 - hop, 15, 10, 0, Math.PI, TAU);
      ctx.closePath();
      paint(ctx, light, OUTLINE, lw);
      ctx.fillStyle = '#ffffff';
      for (const [x, y, r] of [[-7, -19, 2.4], [2, -22, 2.8], [9, -17, 2]] as const) {
        ctx.beginPath();
        ctx.arc(x, y - hop, r, 0, TAU);
        ctx.fill();
      }
      headY = -26 - hop;
      break;
    }
    case 'crab': {
      const walk = o.moving ? Math.sin(t * 14) * 2 : 0;
      for (const d of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(d * 6, -6);
          ctx.lineTo(d * (12 + i * 2), -2 + i * 1 + (i % 2 ? walk : -walk));
          ctx.stroke();
        }
        ball(ctx, d * 15, -12 + Math.sin(t * 3 + d) * 2, 4.5, light, dark, 1.5);
      }
      ellipse(ctx, 0, -9, 12, 8);
      paint(ctx, light, OUTLINE, lw);
      poly(ctx, [-5, -15, -2, -26, 1, -15]);
      paint(ctx, '#e3a8ff', OUTLINE, 1.2);
      poly(ctx, [1, -15, 5, -23, 7, -14]);
      paint(ctx, '#d4f4ff', OUTLINE, 1.2);
      eyes(ctx, 1, -9, 2.6, 4, t, look, seed, !awake);
      smile(ctx, 1, -4, 2.2);
      headY = -26;
      break;
    }
    case 'wisp': {
      const hover = -18 + Math.sin(t * 3) * 3;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, 0, hover, 22, 'rgba(150, 220, 255, 0.55)');
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(-10, hover);
      ctx.quadraticCurveTo(-11, hover - 16, 0, hover - 20 - Math.sin(t * 8) * 2);
      ctx.quadraticCurveTo(11, hover - 16, 10, hover);
      ctx.quadraticCurveTo(10, hover + 10, 0, hover + 10);
      ctx.quadraticCurveTo(-10, hover + 10, -10, hover);
      paint(ctx, light, '#4a8ad0', lw);
      eyes(ctx, 1, hover - 1, 2.8, 3.8, t, look, seed, !awake);
      smile(ctx, 1, hover + 5, 2.2, true);
      headY = hover - 20;
      break;
    }
    case 'imp': {
      const bounce = awake ? Math.abs(Math.sin(t * 9)) * 3 : 0;
      // Flame tail.
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, -9, -8 - bounce, 10, 'rgba(255, 150, 40, 0.8)');
      ctx.restore();
      ball(ctx, 0, -11 - bounce, 10, light, dark, lw);
      poly(ctx, [-7, -18 - bounce, -9, -26 - bounce, -3, -20 - bounce]);
      paint(ctx, '#ffe07a', OUTLINE, 1.2);
      poly(ctx, [7, -18 - bounce, 9, -26 - bounce, 3, -20 - bounce]);
      paint(ctx, '#ffe07a', OUTLINE, 1.2);
      eyes(ctx, 2, -12 - bounce, 2.8, 3.8, t, look, seed, !awake);
      smile(ctx, 2, -6 - bounce, 2.4);
      headY = -26 - bounce;
      break;
    }
    case 'bones': {
      const rattle = awake ? Math.sin(t * 20) * 0.8 : 0;
      // Little ribcage body and a big round skull.
      rrect(ctx, -6, -16, 12, 12, 4);
      paint(ctx, dark, OUTLINE, lw);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-5, -13 + i * 3.5);
        ctx.lineTo(5, -13 + i * 3.5);
        ctx.stroke();
      }
      for (const d of [-1, 1]) {
        rrect(ctx, d * 7 - 1.5, -15 + rattle * d, 3, 10, 1.5);
        paint(ctx, light, OUTLINE, 1.2);
      }
      ball(ctx, rattle, -25, 10, light, dark, lw);
      eyes(ctx, 2 + rattle, -25, 2.8, 3.8, t, look, seed, !awake);
      ctx.fillStyle = OUTLINE;
      for (let i = -1; i <= 1; i++) ctx.fillRect(1 + i * 2.6 + rattle, -19, 1.5, 2.5);
      headY = -35;
      break;
    }
    case 'archer': {
      const sway = Math.sin(t * 2.5) * 1;
      ball(ctx, 0, -12, 11, light, dark, lw);
      // A hood.
      ctx.beginPath();
      ctx.arc(0, -13, 12, Math.PI * 1.05, Math.PI * 1.95);
      ctx.lineTo(4, -30);
      ctx.closePath();
      paint(ctx, '#3a8a70', OUTLINE, lw);
      eyes(ctx, 2, -11, 2.8, 3.8, t, look, seed, !awake);
      smile(ctx, 2, -5, 2.2);
      // A slingshot.
      ctx.save();
      ctx.translate(12, -12 + sway);
      ctx.strokeStyle = '#8a5a30';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(0, 0);
      ctx.lineTo(-3, -6);
      ctx.moveTo(0, 0);
      ctx.lineTo(3, -6);
      ctx.stroke();
      ctx.restore();
      headY = -30;
      break;
    }
    default: {
      // Slime (and any kind not drawn yet): a wobbly jelly drop.
      const sq = awake ? Math.sin(t * 7) * 0.12 : Math.sin(t * 1.5) * 0.05;
      ctx.save();
      ctx.scale(1 + sq, 1 - sq);
      ctx.beginPath();
      ctx.moveTo(-13, 0);
      ctx.quadraticCurveTo(-14, -18, 0, -21);
      ctx.quadraticCurveTo(14, -18, 13, 0);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, -21, 0, 0);
      g.addColorStop(0, kind in CRITTER_COLOUR ? light : FALLBACK[0]);
      g.addColorStop(1, kind in CRITTER_COLOUR ? dark : FALLBACK[1]);
      paint(ctx, g, OUTLINE, lw);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ellipse(ctx, -6, -14, 3, 2);
      ctx.fill();
      ctx.restore();
      eyes(ctx, 1, -10, 3, 4.4, t, look, seed, !awake);
      smile(ctx, 1, -4, 2.4);
      headY = -22;
    }
  }
  if (!awake) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const k = (o.time * 0.5 + seed) % 1;
    ctx.globalAlpha = (o.alpha ?? 1) * (1 - k);
    ctx.scale(f, 1);
    ctx.fillText('z', f * 10 + k * 6, headY - 2 - k * 10);
    ctx.scale(f, 1);
    ctx.globalAlpha = o.alpha ?? 1;
  }
  if (o.slowed) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 0, headY * 0.5, 18, 'rgba(150, 230, 255, 0.45)');
    ctx.restore();
  }
  if (o.stunned) stunStars(ctx, 0, headY - 4, 1, o.time);
  ctx.restore();
  hurtFlash(ctx, sx, sy, z, o.hurt ?? 0, 14);
}

// ---- bosses ---------------------------------------------------------------------------------------------------------------

/** How big each boss is (tiles across), for hit flashes and its title card. */
export const BOSS_SIZE: Record<string, number> = { king: 1.9, wyrm: 2.2, golem: 2.2 };

/** A boss, feet at (sx, sy), about twice a hero's size. */
export function drawBoss(ctx: CanvasRenderingContext2D, kind: string, sx: number, sy: number, z: number, o: ActorLook & { phase?: number; under?: boolean }): void {
  const f = (o.facing ?? 1) >= 0 ? 1 : -1;
  const t = o.time;
  ctx.save();
  ctx.globalAlpha = o.alpha ?? 1;
  shadow(ctx, sx, sy, z, 30);
  const k = kind.includes('wyrm') ? 'wyrm' : kind.includes('golem') ? 'golem' : 'king';
  if (o.under) {
    // The wyrm burrowed: a rumbling mound of rubble.
    ctx.translate(sx, sy);
    ctx.scale(z, z);
    const r = Math.sin(t * 20) * 1;
    for (let i = 0; i < 6; i++) {
      ball(ctx, -16 + i * 6 + r, -4 - (i % 2) * 4, 6, '#9fb8e0', '#4a5a8a', 1.5);
    }
    ctx.restore();
    return;
  }
  if (pic(ctx, `bosses/${k}`, sx, sy + 4 * z, 120 * z, f < 0, o.pose)) {
    if (o.stunned) stunStars(ctx, sx, sy - 100 * z, z * 2, t);
    hurtFlash(ctx, sx, sy, z, (o.hurt ?? 0) * 0.6, 50);
    ctx.restore();
    return;
  }
  ctx.translate(sx, sy);
  ctx.scale(f * z, z);
  const lw = 2.5;
  let top = -90;
  if (k === 'king') {
    // The Mushroom King: a giant round mushroom with a crown and a little cape.
    const breathe = Math.sin(t * 2) * 2;
    rrect(ctx, -20, -44, 40, 44, 16);
    paint(ctx, '#fff0d8', OUTLINE, lw);
    poly(ctx, [-22, -4, 22, -4, 18, -36, -18, -36]);
    paint(ctx, '#7a3ac8', OUTLINE, lw);
    eyes(ctx, 2, -30, 5.5, 8, t, 0.4, 9);
    smile(ctx, 2, -18, 5);
    ctx.beginPath();
    ctx.ellipse(0, -46 - breathe, 44, 30, 0, Math.PI, TAU);
    ctx.closePath();
    paint(ctx, '#ff5a4a', OUTLINE, lw);
    ctx.fillStyle = '#ffffff';
    for (const [x, y, r] of [[-26, -56, 6], [-6, -68, 7], [18, -60, 6], [32, -50, 4]] as const) {
      ctx.beginPath();
      ctx.arc(x, y - breathe, r, 0, TAU);
      ctx.fill();
    }
    poly(ctx, [-16, -74 - breathe, -16, -90 - breathe, -8, -82 - breathe, 0, -94 - breathe, 8, -82 - breathe, 16, -90 - breathe, 16, -74 - breathe]);
    paint(ctx, '#ffd23a', '#8a5a00', 2);
    sparkle(ctx, 0, -84 - breathe, 4, '#ffffff');
    top = -96;
  } else if (k === 'wyrm') {
    // The Crystal Wyrm: a coiled blue serpent with crystal spikes (wyrdloom's Worm Mother segments).
    for (let i = 3; i >= 0; i--) {
      const y = -10 - i * 16 + Math.sin(t * 3 + i) * 2;
      const x = Math.sin(t * 1.6 + i * 1.3) * 6;
      ellipse(ctx, x, y, 28 - i * 3, 14);
      paint(ctx, i % 2 ? '#5a8ae8' : '#6aa0ff', OUTLINE, lw);
      poly(ctx, [x - 8, y - 12, x - 3, y - 26, x + 2, y - 12]);
      paint(ctx, '#d4f4ff', OUTLINE, 1.5);
    }
    const hy = -78 + Math.sin(t * 3) * 3;
    ball(ctx, 8, hy, 20, '#a8d0ff', '#3a6ad0', lw);
    poly(ctx, [-4, hy - 16, 0, hy - 34, 6, hy - 18]);
    paint(ctx, '#e3a8ff', OUTLINE, 1.5);
    poly(ctx, [12, hy - 18, 20, hy - 32, 22, hy - 14]);
    paint(ctx, '#bff4ff', OUTLINE, 1.5);
    eyes(ctx, 12, hy - 2, 5, 7.5, t, 0.5, 4);
    smile(ctx, 14, hy + 10, 5, (o.phase ?? 0) > 0);
    top = hy - 36;
  } else {
    // The Ember Golem: a big friendly rock person with glowing seams (wyrdloom's Pact-Bearer bulk).
    const sway = Math.sin(t * 1.8) * 2;
    for (const d of [-1, 1]) {
      rrect(ctx, d * 14 - 8, -20, 16, 20, 6);
      paint(ctx, '#7a5a50', OUTLINE, lw);
    }
    rrect(ctx, -30, -66 + sway, 60, 50, 18);
    paint(ctx, '#8a6458', OUTLINE, lw);
    for (const d of [-1, 1]) {
      ball(ctx, d * 36, -40 + sway - d * Math.sin(t * 2) * 3, 12, '#a07a6a', '#5c3a32', lw);
    }
    ball(ctx, 0, -78 + sway, 18, '#a07a6a', '#5c3a32', lw);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-18, -58 + sway);
    ctx.lineTo(-6, -44 + sway);
    ctx.lineTo(-12, -28 + sway);
    ctx.moveTo(14, -60 + sway);
    ctx.lineTo(8, -40 + sway);
    ctx.stroke();
    glow(ctx, 0, -44 + sway, 22, 'rgba(255, 140, 40, 0.7)');
    ctx.restore();
    eyes(ctx, 4, -80 + sway, 4.5, 7, t, 0.5, 6);
    smile(ctx, 4, -70 + sway, 4);
    top = -98;
  }
  if (o.stunned) stunStars(ctx, 0, top - 6, 2, t);
  ctx.restore();
  hurtFlash(ctx, sx, sy, z, o.hurt ?? 0, 48);
}

// ---- props ----------------------------------------------------------------------------------------------------------------

/** A treasure chest (wyrdloom npc_sprite `stash`, much shinier). Shut ones sparkle; open ones show a glowing inside. */
export function drawChest(ctx: CanvasRenderingContext2D, sx: number, sy: number, z: number, time: number, open: boolean): void {
  shadow(ctx, sx, sy, z, 14);
  if (!open) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, sx, sy - 10 * z, 26 * z * (0.85 + 0.15 * Math.sin(time * 4)), 'rgba(255, 210, 80, 0.55)');
    ctx.restore();
  }
  if (pic(ctx, open ? 'props/chest-open' : 'props/chest', sx, sy + 2 * z, 36 * z)) return;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(z, z);
  rrect(ctx, -14, -16, 28, 16, 3);
  paint(ctx, '#b8742e', OUTLINE, 2);
  ctx.fillStyle = '#8a5220';
  ctx.fillRect(-14, -9, 28, 2);
  ctx.fillStyle = '#ffd23a';
  ctx.fillRect(-9, -16, 3, 16);
  ctx.fillRect(6, -16, 3, 16);
  if (open) {
    // The lid flips back; the inside glows.
    poly(ctx, [-14, -16, 14, -16, 12, -30, -12, -30]);
    paint(ctx, '#c8843a', OUTLINE, 2);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 0, -18, 16, 'rgba(255, 240, 160, 0.8)');
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.moveTo(-14, -16);
    ctx.quadraticCurveTo(0, -30, 14, -16);
    ctx.closePath();
    paint(ctx, '#c8843a', OUTLINE, 2);
    rrect(ctx, -3.5, -14, 7, 7, 1.5);
    paint(ctx, '#ffe46a', OUTLINE, 1.2);
    const k = (time * 0.8) % 1;
    sparkle(ctx, -8 + k * 16, -26 + Math.sin(k * 6) * 2, 3 * (1 - Math.abs(k - 0.5) * 2), '#fffbe0');
  }
  ctx.restore();
}

/** The Smith at camp (wyrdloom npc_sprite `smith`: anvil + figure): a cheerful weta in an apron with a hammer. */
export function drawSmith(ctx: CanvasRenderingContext2D, sx: number, sy: number, z: number, time: number, hammer = 0): void {
  shadow(ctx, sx, sy, z, 22);
  // The painted Smith (props/smith: the weta with the anvil), nodding with each hammer blow, sparks at the top of a blow.
  if (pic(ctx, 'props/smith', sx + 8 * z, sy + 2 * z, 84 * z, false, { sy: 1 - hammer * 0.04, sx: 1 + hammer * 0.02, rot: -hammer * 0.03 })) {
    if (hammer > 0.85) sparkle(ctx, sx + 28 * z, sy - 22 * z, 4 * z, '#ffd65a');
    return;
  }
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(z, z);
  // Anvil.
  poly(ctx, [10, -2, 34, -2, 30, -10, 38, -14, 38, -20, 8, -20, 8, -14, 14, -10]);
  paint(ctx, '#5a6478', OUTLINE, 2);
  // Body and apron.
  ellipse(ctx, -6, -18, 14, 16);
  paint(ctx, '#a0683a', OUTLINE, 2);
  rrect(ctx, -14, -22, 16, 20, 5);
  paint(ctx, '#3a4a6a', OUTLINE, 1.6);
  ball(ctx, -4, -40, 12, '#c48a50', '#8a5228', 2);
  // Long weta feelers.
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-8, -50);
  ctx.quadraticCurveTo(-20, -74, -2, -80 + Math.sin(time * 2) * 2);
  ctx.moveTo(0, -50);
  ctx.quadraticCurveTo(6, -74, 22, -76 + Math.sin(time * 2 + 1) * 2);
  ctx.stroke();
  eyes(ctx, -2, -41, 3, 5, time, 0.5, 3);
  smile(ctx, -2, -34, 3);
  // Hammer arm.
  ctx.save();
  ctx.translate(6, -26);
  ctx.rotate(-0.6 + hammer * 1.2);
  rrect(ctx, -1.5, -20, 3, 22, 1.5);
  paint(ctx, '#8a5a30', OUTLINE, 1.2);
  rrect(ctx, -6, -26, 12, 8, 2);
  paint(ctx, '#aab6c8', OUTLINE, 1.4);
  ctx.restore();
  ctx.restore();
}
