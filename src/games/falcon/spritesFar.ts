/**
 * Stand-in drawings for the Far Islands (docs/plans/falcon-areas/PLAN.md stage A.2): the seven new robots and seven bosses,
 * drawn in code until the paintings come (A.6; art.ts lists their file names). Each one has its own silhouette and colours so
 * a child can tell them apart at a glance, and keeps the Swarm's light-blue visor so they still look like Swarm robots.
 * Every function draws around (0, 0) in pixels; the caller has already moved there.
 */
import { ellipse, OUTLINE, rrect, TAU, visor } from './drawKit';

type Ctx = CanvasRenderingContext2D;

const line = (ctx: Ctx, w: number): void => {
  ctx.lineWidth = Math.max(1.5, w);
  ctx.strokeStyle = OUTLINE;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
};

function poly(ctx: Ctx, pts: ReadonlyArray<readonly [number, number]>): void {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
}

/** A star with `n` points (sparks, jewels). */
function sparkle(ctx: Ctx, x: number, y: number, r: number, rot: number, n = 4): void {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * TAU + rot;
    const rr = i % 2 === 0 ? r : r * 0.4;
    if (i === 0) ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    else ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}

const bolt = (ctx: Ctx, x: number, y: number, h: number): void => {
  poly(ctx, [[x + h * 0.12, y - h * 0.5], [x - h * 0.28, y + h * 0.04], [x - h * 0.02, y + h * 0.04], [x - h * 0.14, y + h * 0.5], [x + h * 0.3, y - h * 0.08], [x + h * 0.04, y - h * 0.08]]);
};

// ---- the robots in the air ---------------------------------------------------------------------------------------------------

/** Spark Kite, Fix-it Drone, Lantern Drone and Shield Bot. `r` is the body radius in pixels. */
export function drawFarAir(ctx: Ctx, kind: string, r: number, time: number): void {
  line(ctx, r * 0.09);
  if (kind === 'kite') {
    // A diamond kite with a wavy ribbon tail streaming behind it (up the screen) and sparks crackling round it.
    ctx.strokeStyle = '#7a4ac0';
    ctx.lineWidth = Math.max(2, r * 0.1);
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.5);
    for (let i = 1; i <= 6; i++) ctx.lineTo(Math.sin(time * 9 + i) * r * 0.35, -r * 1.5 - i * r * 0.36);
    ctx.stroke();
    for (const i of [2, 4, 6]) {
      ctx.fillStyle = i === 4 ? '#ff8fd0' : '#7be0ff';
      ctx.beginPath();
      ctx.arc(Math.sin(time * 9 + i) * r * 0.35, -r * 1.5 - i * r * 0.36, r * 0.17, 0, TAU);
      ctx.fill();
    }
    line(ctx, r * 0.09);
    const g = ctx.createLinearGradient(0, -r * 1.5, 0, r * 1.2);
    g.addColorStop(0, '#fff27a');
    g.addColorStop(1, '#e89a10');
    ctx.fillStyle = g;
    poly(ctx, [[0, -r * 1.5], [r * 1.25, -r * 0.1], [0, r * 1.25], [-r * 1.25, -r * 0.1]]);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#7a4ac0';
    ctx.lineWidth = Math.max(1.5, r * 0.07);
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.5);
    ctx.lineTo(0, r * 1.25);
    ctx.moveTo(-r * 1.25, -r * 0.1);
    ctx.lineTo(r * 1.25, -r * 0.1);
    ctx.stroke();
    line(ctx, r * 0.08);
    ctx.fillStyle = '#ffffff';
    sparkle(ctx, r * 0.95, -r * 1.15 + Math.sin(time * 12) * r * 0.1, r * 0.3, time * 6);
    ctx.fill();
    sparkle(ctx, -r * 1.0, r * 0.7 + Math.cos(time * 11) * r * 0.1, r * 0.26, -time * 7);
    ctx.fill();
    visor(ctx, 0, -r * 0.1, r * 1.0, r * 0.5, time);
    ctx.fillStyle = '#7a4ac0';
    bolt(ctx, 0, r * 0.62, r * 0.7);
    ctx.fill();
    return;
  }
  if (kind === 'fixer') {
    // A green hex-shaped helper with a spinning rotor, a spanner on each side and a white plus on its belly.
    ctx.fillStyle = '#9aa8b8';
    for (let i = 0; i < 2; i++) {
      ctx.save();
      ctx.translate(0, -r * 1.05);
      ctx.rotate(time * 18 + i * Math.PI);
      ellipse(ctx, r * 0.7, 0, r * 0.7, r * 0.1);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#4a5260';
    ctx.beginPath();
    ctx.arc(0, -r * 1.05, r * 0.14, 0, TAU);
    ctx.fill();
    ctx.stroke();
    for (const d of [-1, 1]) {
      ctx.save();
      ctx.translate(d * r * 1.0, r * 0.05);
      ctx.rotate(d * (0.7 + Math.sin(time * 7 + d) * 0.25));
      ctx.fillStyle = '#d8dde4';
      rrect(ctx, -r * 0.09, -r * 0.7, r * 0.18, r * 0.9, r * 0.06);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -r * 0.72, r * 0.24, 0.5, TAU - 0.5);
      ctx.stroke();
      ctx.restore();
    }
    const g = ctx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, '#8ee8a0');
    g.addColorStop(1, '#2f8f50');
    ctx.fillStyle = g;
    poly(ctx, [[-r * 0.5, -r * 0.95], [r * 0.5, -r * 0.95], [r * 1.0, 0], [r * 0.5, r * 0.95], [-r * 0.5, r * 0.95], [-r * 1.0, 0]]);
    ctx.fill();
    ctx.stroke();
    visor(ctx, 0, -r * 0.3, r * 1.15, r * 0.5, time);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-r * 0.1, r * 0.2, r * 0.2, r * 0.56);
    ctx.fillRect(-r * 0.28, r * 0.38, r * 0.56, r * 0.2);
    return;
  }
  if (kind === 'lantern') {
    // A glowing paper lantern with a cap, ribs and a tassel, little wings, and a soft light around it.
    const halo = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.6);
    halo.addColorStop(0, 'rgba(255, 232, 140, 0.6)');
    halo.addColorStop(1, 'rgba(255, 232, 140, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.6, 0, TAU);
    ctx.fill();
    line(ctx, r * 0.09);
    for (const d of [-1, 1]) {
      ctx.fillStyle = '#fff2c0';
      ctx.save();
      ctx.translate(d * r * 0.95, -r * 0.2);
      ctx.rotate(d * (0.4 + Math.sin(time * 16) * 0.3));
      ellipse(ctx, 0, 0, r * 0.55, r * 0.2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = '#a0521a';
    ctx.lineWidth = Math.max(2, r * 0.1);
    ctx.beginPath();
    ctx.moveTo(0, r * 0.95);
    ctx.lineTo(0, r * 1.35);
    ctx.stroke();
    ctx.fillStyle = '#ff6a3a';
    ctx.beginPath();
    ctx.arc(0, r * 1.4, r * 0.15, 0, TAU);
    ctx.fill();
    line(ctx, r * 0.09);
    const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.1);
    g.addColorStop(0, '#fffbe0');
    g.addColorStop(0.55, '#ffd24a');
    g.addColorStop(1, '#f08a20');
    ctx.fillStyle = g;
    ellipse(ctx, 0, 0, r * 0.82, r * 1.0);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(160, 82, 26, 0.7)';
    ctx.lineWidth = Math.max(1.5, r * 0.06);
    for (const k of [-0.5, 0, 0.5]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.82 * Math.abs(k) + 0.01, r * 1.0, 0, 0, TAU);
      ctx.stroke();
    }
    line(ctx, r * 0.09);
    ctx.fillStyle = '#b8402a';
    rrect(ctx, -r * 0.5, -r * 1.12, r, r * 0.26, r * 0.08);
    ctx.fill();
    ctx.stroke();
    visor(ctx, 0, r * 0.05, r * 1.0, r * 0.46, time);
    return;
  }
  if (kind === 'shieldbot') {
    // A blue bot wearing a big hexagon shield: steel rim, rivets and a star badge. A dashed ring shows how far its shield reaches.
    line(ctx, r * 0.09);
    ctx.fillStyle = '#5a7aa8';
    poly(ctx, [[0, -r * 1.45], [r * 1.25, -r * 0.72], [r * 1.25, r * 0.72], [0, r * 1.45], [-r * 1.25, r * 0.72], [-r * 1.25, -r * 0.72]]);
    ctx.fill();
    ctx.stroke();
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.2);
    g.addColorStop(0, '#d6f0ff');
    g.addColorStop(1, '#2a6ab0');
    ctx.fillStyle = g;
    poly(ctx, [[0, -r * 1.15], [r * 1.0, -r * 0.58], [r * 1.0, r * 0.58], [0, r * 1.15], [-r * 1.0, r * 0.58], [-r * 1.0, -r * 0.58]]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e8f4ff';
    for (const [x, y] of [[0, -r * 1.3], [r * 1.12, -r * 0.65], [r * 1.12, r * 0.65], [0, r * 1.3], [-r * 1.12, r * 0.65], [-r * 1.12, -r * 0.65]] as const) {
      ctx.beginPath();
      ctx.arc(x, y, r * 0.09, 0, TAU);
      ctx.fill();
    }
    visor(ctx, 0, -r * 0.25, r * 1.2, r * 0.52, time);
    ctx.fillStyle = '#ffd23a';
    sparkle(ctx, 0, r * 0.55, r * 0.3, 0, 5);
    ctx.fill();
    ctx.stroke();
  }
}

// ---- the ground robots ------------------------------------------------------------------------------------------------------

/** Bubble Sub (yellow submarine), Ice Skater (blue skater with a scarf and two blades), Burrower (a drill rising out of a sand crater). */
export function drawFarGround(ctx: Ctx, kind: string, r: number, aim: number, time: number, hp: number): void {
  line(ctx, r * 0.1);
  if (kind === 'sub') {
    // Bubbles round the hull, a propeller at the back, a periscope and a round hatch with the visor.
    for (let i = 0; i < 4; i++) {
      const k = (time * 0.7 + i * 0.25) % 1;
      ctx.fillStyle = 'rgba(230, 250, 255, 0.55)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = Math.max(1.5, r * 0.05);
      ctx.beginPath();
      ctx.arc(Math.sin(i * 2.3) * r * 0.95, -r * 0.4 - k * r * 1.3, r * (0.12 + i * 0.03), 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    line(ctx, r * 0.1);
    ctx.fillStyle = '#7a8aa0';
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(0, -r * 1.35);
      ctx.rotate(time * 14 + (i * TAU) / 3);
      ellipse(ctx, 0, -r * 0.28, r * 0.11, r * 0.3);
      ctx.fill();
      ctx.restore();
    }
    const g = ctx.createLinearGradient(-r, 0, r, 0);
    g.addColorStop(0, '#f6d860');
    g.addColorStop(1, '#c8921a');
    ctx.fillStyle = g;
    rrect(ctx, -r * 0.72, -r * 1.25, r * 1.44, r * 2.5, r * 0.7);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120, 70, 10, 0.8)';
    ctx.lineWidth = Math.max(2, r * 0.08);
    for (const y of [-0.8, 0.8]) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, y * r);
      ctx.lineTo(r * 0.7, y * r);
      ctx.stroke();
    }
    line(ctx, r * 0.1);
    ctx.fillStyle = '#dde6ee';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, TAU);
    ctx.fill();
    ctx.stroke();
    visor(ctx, 0, 0, r * 0.95, r * 0.42, time);
    ctx.fillStyle = '#e04a3a';
    rrect(ctx, r * 0.55, -r * 0.95, r * 0.14, r * 0.5, r * 0.05);
    ctx.fill();
    ctx.stroke();
    return;
  }
  if (kind === 'skater') {
    // A pale-blue skater: two long silver blades, a round body with a flying red scarf and ice sparkles.
    for (const d of [-1, 1]) {
      ctx.fillStyle = '#e8eef6';
      rrect(ctx, d * r * 0.95 - r * 0.1, -r * 1.35, r * 0.2, r * 2.7, r * 0.1);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(d * r * 0.95, -r * 1.35);
      ctx.quadraticCurveTo(d * r * 0.95, -r * 1.65, d * r * 0.75, -r * 1.6);
      ctx.stroke();
    }
    ctx.fillStyle = '#d83a4a';
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, -r * 0.2);
    ctx.quadraticCurveTo(-r * 1.0 + Math.sin(time * 10) * r * 0.15, -r * 0.9, -r * 1.35, -r * 0.35 + Math.sin(time * 12) * r * 0.12);
    ctx.lineTo(-r * 0.95, r * 0.05);
    ctx.quadraticCurveTo(-r * 0.7, -r * 0.2, -r * 0.3, r * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const g = ctx.createRadialGradient(-r * 0.25, -r * 0.35, r * 0.1, 0, 0, r * 1.05);
    g.addColorStop(0, '#f2fbff');
    g.addColorStop(1, '#4a9ad8');
    ctx.fillStyle = g;
    ellipse(ctx, 0, 0, r * 0.85, r * 1.0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    sparkle(ctx, r * 1.25, -r * 0.9, r * 0.22, time * 3);
    ctx.fill();
    sparkle(ctx, -r * 1.3, r * 0.9, r * 0.18, -time * 3);
    ctx.fill();
    visor(ctx, 0, -r * 0.05, r * 1.15, r * 0.5, time);
    ctx.save();
    ctx.rotate(aim);
    ctx.fillStyle = '#35507a';
    rrect(ctx, 0, -r * 0.1, r * 0.95, r * 0.2, r * 0.08);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (kind === 'burrower') {
    // A crater of piled sand with a striped drill cone poking out of it, spinning, and the Swarm's visor on top.
    ctx.fillStyle = '#b8793e';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 1.0, Math.sin(a) * r * 0.85, r * 0.34, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#5a3418';
    ellipse(ctx, 0, 0, r * 0.95, r * 0.8);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, r * 0.25);
    ctx.lineTo(0, -r * 1.2);
    ctx.lineTo(r * 0.62, r * 0.25);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#d8a26a';
    ctx.fillRect(-r, -r * 1.3, r * 2, r * 1.7);
    ctx.fillStyle = '#8a4a1c';
    for (let i = -3; i < 4; i++) {
      const o = (((time * 1.6 + i * 0.4) % 2.8) - 1.4) * r;
      poly(ctx, [[-r, o], [r, o - r * 0.5], [r, o - r * 0.2], [-r, o + r * 0.3]]);
      ctx.fill();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, r * 0.25);
    ctx.lineTo(0, -r * 1.2);
    ctx.lineTo(r * 0.62, r * 0.25);
    ctx.closePath();
    ctx.stroke();
    visor(ctx, 0, r * 0.12, r * 0.95, r * 0.4, time);
    if (hp <= 0) return;
  }
}

// ---- the bosses ------------------------------------------------------------------------------------------------------------

/** The body behind a Far Islands boss's parts. `W`, `H` are its size in pixels; `flash` paints it white (a hit). */
export function drawFarBoss(ctx: Ctx, kind: string, W: number, H: number, time: number, flash: boolean, T: number): void {
  line(ctx, Math.max(3, T * 0.1));
  const fill = (a: string, b: string): CanvasGradient | string => {
    if (flash) return '#ffffff';
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  };
  if (kind === 'octopus') {
    // An iron dome head with rivets and a ring of pipes (the arms come out of it), seaweed hanging off.
    ctx.fillStyle = fill('#7fe0e6', '#1d6a80');
    ctx.beginPath();
    ctx.ellipse(0, H * 0.05, W * 0.36, H * 0.42, 0, Math.PI, 0);
    ctx.lineTo(W * 0.36, H * 0.12);
    ctx.quadraticCurveTo(0, H * 0.3, -W * 0.36, H * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    for (const [x, y] of [[-0.22, -0.18], [0.22, -0.18], [-0.3, 0.0], [0.3, 0.0], [0, -0.32]] as const) {
      ctx.beginPath();
      ctx.arc(W * x, H * y, T * 0.1, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = '#2f8a50';
    ctx.lineWidth = Math.max(3, T * 0.1);
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(d * W * 0.3, -H * 0.2);
      ctx.quadraticCurveTo(d * W * 0.42 + Math.sin(time * 2 + d) * T * 0.2, -H * 0.05, d * W * 0.38, H * 0.18);
      ctx.stroke();
    }
    return;
  }
  if (kind === 'stormkite') {
    // A big diamond kite of purple cloud with a yellow frame, thunder clouds puffing at its sides.
    ctx.fillStyle = flash ? '#ffffff' : '#9a8ad8';
    for (const [x, y, k] of [[-0.42, -0.02, 0.2], [0.42, -0.02, 0.2], [-0.3, 0.2, 0.15], [0.3, 0.2, 0.15], [0, -0.35, 0.16]] as const) {
      ctx.beginPath();
      ctx.arc(W * x, H * y, H * k, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = fill('#ffe97a', '#6a5ab0');
    poly(ctx, [[0, -H * 0.5], [W * 0.38, -H * 0.04], [0, H * 0.42], [-W * 0.38, -H * 0.04]]);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#5a3ab0';
    ctx.lineWidth = Math.max(2, T * 0.08);
    ctx.beginPath();
    ctx.moveTo(0, -H * 0.5);
    ctx.lineTo(0, H * 0.42);
    ctx.moveTo(-W * 0.38, -H * 0.04);
    ctx.lineTo(W * 0.38, -H * 0.04);
    ctx.stroke();
    return;
  }
  if (kind === 'walrus') {
    // A fat blue-grey walrus: flippers, a snow plough blade across the bottom and puffs of snow.
    ctx.fillStyle = fill('#c9d8ec', '#6a7aa0');
    for (const d of [-1, 1]) {
      ctx.save();
      ctx.translate(d * W * 0.42, H * 0.08);
      ctx.rotate(d * 0.5);
      ellipse(ctx, 0, 0, W * 0.1, H * 0.2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ellipse(ctx, 0, -H * 0.04, W * 0.38, H * 0.4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = flash ? '#ffffff' : '#e8f6ff';
    poly(ctx, [[-W * 0.5, H * 0.34], [-W * 0.34, H * 0.2], [W * 0.34, H * 0.2], [W * 0.5, H * 0.34], [W * 0.38, H * 0.48], [-W * 0.38, H * 0.48]]);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#8aa8d0';
    ctx.lineWidth = Math.max(2, T * 0.06);
    for (const x of [-0.25, 0, 0.25]) {
      ctx.beginPath();
      ctx.moveTo(W * x, H * 0.24);
      ctx.lineTo(W * x, H * 0.44);
      ctx.stroke();
    }
    return;
  }
  if (kind === 'drill') {
    // A big drill cone pointing down with spinning stripes, a round brown cab on top and treads.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-W * 0.3, -H * 0.05);
    ctx.lineTo(0, H * 0.52);
    ctx.lineTo(W * 0.3, -H * 0.05);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = flash ? '#ffffff' : '#e0a468';
    ctx.fillRect(-W, -H, W * 2, H * 2);
    if (!flash) {
      ctx.fillStyle = '#8a4a1c';
      for (let i = -3; i < 5; i++) {
        const o = H * 0.14 * (i + ((time * 2.2) % 1));
        poly(ctx, [[-W, o], [W, o + H * 0.16], [W, o + H * 0.26], [-W, o + H * 0.1]]);
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(-W * 0.3, -H * 0.05);
    ctx.lineTo(0, H * 0.52);
    ctx.lineTo(W * 0.3, -H * 0.05);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = fill('#b8743a', '#6a3a18');
    rrect(ctx, -W * 0.36, -H * 0.5, W * 0.72, H * 0.5, H * 0.18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3a2a2a';
    for (const d of [-1, 1]) {
      rrect(ctx, d * W * 0.34 - W * 0.05, -H * 0.4, W * 0.1, H * 0.34, W * 0.03);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#7be0ff';
    rrect(ctx, -W * 0.14, -H * 0.38, W * 0.28, H * 0.14, H * 0.06);
    ctx.fill();
    ctx.stroke();
    return;
  }
  if (kind === 'crane') {
    // A yellow crane: wide chassis with hazard stripes, treads, a cab and a tall boom the wrecking ball hangs from.
    ctx.fillStyle = '#3a3238';
    for (const d of [-1, 1]) {
      rrect(ctx, d * W * 0.42 - W * 0.07, -H * 0.38, W * 0.14, H * 0.86, W * 0.04);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = fill('#ffc84a', '#d88a10');
    rrect(ctx, -W * 0.38, -H * 0.32, W * 0.76, H * 0.7, H * 0.1);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    rrect(ctx, -W * 0.38, H * 0.2, W * 0.76, H * 0.18, H * 0.05);
    ctx.clip();
    ctx.fillStyle = '#2a2428';
    for (let i = -8; i < 9; i++) {
      poly(ctx, [[i * W * 0.1, H * 0.2], [i * W * 0.1 + W * 0.05, H * 0.2], [i * W * 0.1 - W * 0.02, H * 0.38], [i * W * 0.1 - W * 0.07, H * 0.38]]);
      ctx.fill();
    }
    ctx.restore();
    rrect(ctx, -W * 0.38, H * 0.2, W * 0.76, H * 0.18, H * 0.05);
    ctx.stroke();
    ctx.fillStyle = flash ? '#ffffff' : '#e8a010';
    poly(ctx, [[-W * 0.06, -H * 0.3], [W * 0.06, -H * 0.3], [W * 0.04, -H * 0.58], [-W * 0.04, -H * 0.58]]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#a8e6ff';
    rrect(ctx, -W * 0.12, -H * 0.2, W * 0.24, H * 0.18, H * 0.05);
    ctx.fill();
    ctx.stroke();
    return;
  }
  if (kind === 'owl') {
    // A round feathery owl-bot with ear tufts, a scale pattern and a small hooked beak.
    ctx.fillStyle = fill('#c0a8f0', '#2a1a58');
    poly(ctx, [[-W * 0.28, -H * 0.32], [-W * 0.2, -H * 0.58], [-W * 0.08, -H * 0.34]]);
    ctx.fill();
    ctx.stroke();
    poly(ctx, [[W * 0.28, -H * 0.32], [W * 0.2, -H * 0.58], [W * 0.08, -H * 0.34]]);
    ctx.fill();
    ctx.stroke();
    ellipse(ctx, 0, 0, W * 0.34, H * 0.46);
    ctx.fill();
    ctx.stroke();
    if (!flash) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = Math.max(1.5, T * 0.04);
      for (let row = 0; row < 3; row++) {
        for (let k = -2; k <= 2; k++) {
          ctx.beginPath();
          ctx.arc(k * W * 0.1 + (row % 2) * W * 0.05, H * (0.12 + row * 0.11), W * 0.05, 0, Math.PI);
          ctx.stroke();
        }
      }
    }
    line(ctx, Math.max(3, T * 0.1));
    for (const d of [-1, 1]) {
      ctx.fillStyle = '#ffe24a';
      ctx.beginPath();
      ctx.arc(d * W * 0.13, -H * 0.12, T * 0.34, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1b2b5a';
      ctx.beginPath();
      ctx.arc(d * W * 0.13, -H * 0.1, T * 0.14, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#ff9a2a';
    poly(ctx, [[-W * 0.04, -H * 0.02], [W * 0.04, -H * 0.02], [0, H * 0.1]]);
    ctx.fill();
    ctx.stroke();
    return;
  }
  if (kind === 'queen') {
    // The Swarm Queen: a gold and purple body with a fan cape and a five-spike crown with jewels.
    ctx.fillStyle = flash ? '#ffffff' : 'rgba(180, 90, 220, 0.75)';
    poly(ctx, [[-W * 0.48, H * 0.1], [-W * 0.3, -H * 0.28], [W * 0.3, -H * 0.28], [W * 0.48, H * 0.1], [W * 0.3, H * 0.42], [-W * 0.3, H * 0.42]]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = fill('#ffe69a', '#9a40c0');
    ellipse(ctx, 0, H * 0.02, W * 0.34, H * 0.4);
    ctx.fill();
    ctx.stroke();
    if (!flash) {
      ctx.strokeStyle = 'rgba(120, 50, 150, 0.5)';
      ctx.lineWidth = Math.max(1.5, T * 0.04);
      for (let row = -1; row <= 1; row++) {
        for (let k = -2; k <= 2; k++) {
          ctx.beginPath();
          for (let a = 0; a < 6; a++) ctx.lineTo(k * W * 0.1 + (row % 2) * W * 0.05 + Math.cos((a / 6) * TAU) * W * 0.04, H * (0.04 + row * 0.12) + Math.sin((a / 6) * TAU) * W * 0.04);
          ctx.closePath();
          ctx.stroke();
        }
      }
    }
    line(ctx, Math.max(3, T * 0.1));
    ctx.fillStyle = '#ffd23a';
    poly(ctx, [[-W * 0.2, -H * 0.36], [-W * 0.22, -H * 0.62], [-W * 0.1, -H * 0.46], [0, -H * 0.68], [W * 0.1, -H * 0.46], [W * 0.22, -H * 0.62], [W * 0.2, -H * 0.36]]);
    ctx.fill();
    ctx.stroke();
    for (const [x, y, c] of [[-0.22, -0.62, '#ff5a9a'], [0, -0.68, '#7be0ff'], [0.22, -0.62, '#ff5a9a']] as const) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(W * x, H * y, T * 0.1, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    visor(ctx, 0, -H * 0.2, W * 0.26, H * 0.12, time);
  }
}

/**
 * A Far Islands boss part (not the plain red gun pods the Home Islands use). `r` is its radius in pixels, `exposed` whether
 * your shots can hurt it now. Returns true when it drew the part.
 */
export function drawFarPart(ctx: Ctx, boss: string, id: string, r: number, exposed: boolean, aim: number, time: number): boolean {
  line(ctx, Math.max(2.5, r * 0.1));
  const core = id === 'core';
  if (boss === 'octopus') {
    if (core) {
      // A big iron eye.
      ctx.fillStyle = '#fffbe8';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = exposed ? '#ff5a3a' : '#5a6a8a';
      ctx.beginPath();
      ctx.arc(Math.cos(aim) * r * 0.2, Math.sin(aim) * r * 0.2, r * 0.55, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1a1030';
      ctx.beginPath();
      ctx.arc(Math.cos(aim) * r * 0.28, Math.sin(aim) * r * 0.28, r * 0.24, 0, TAU);
      ctx.fill();
      return true;
    }
    // An arm: a curling tentacle up to the head, suckers, a claw ball at the tip. Under the water it is only ripples.
    if (!exposed) {
      ctx.strokeStyle = 'rgba(220, 250, 255, 0.8)';
      ctx.lineWidth = Math.max(2, r * 0.07);
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, r * (0.35 + i * 0.22 + 0.06 * Math.sin(time * 3 + i)), 0, TAU);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(20, 90, 120, 0.45)';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.6, 0, TAU);
      ctx.fill();
      return true;
    }
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = r * 0.78;
    ctx.beginPath();
    ctx.moveTo(0, -r * 2.2);
    ctx.quadraticCurveTo(Math.sin(time * 3) * r * 0.9, -r * 1.1, 0, 0);
    ctx.stroke();
    ctx.strokeStyle = '#3fb8c0';
    ctx.lineWidth = r * 0.56;
    ctx.beginPath();
    ctx.moveTo(0, -r * 2.2);
    ctx.quadraticCurveTo(Math.sin(time * 3) * r * 0.9, -r * 1.1, 0, 0);
    ctx.stroke();
    ctx.fillStyle = '#e8fbff';
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(Math.sin(time * 3) * r * 0.45 * (1 - i / 4) * 2 * (i / 3), -r * (2.2 - i * 0.6), r * 0.1, 0, TAU);
      ctx.fill();
    }
    line(ctx, Math.max(2.5, r * 0.1));
    ctx.fillStyle = '#c45a4a';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.rotate(aim);
    ctx.fillStyle = '#3a2a60';
    rrect(ctx, 0, -r * 0.14, r * 0.95, r * 0.28, r * 0.08);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return true;
  }
  if (boss === 'stormkite') {
    if (core) {
      // A storm orb with a bolt.
      const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.5, exposed ? '#ffe24a' : '#b8a8e8');
      g.addColorStop(1, exposed ? '#d89a10' : '#5a3ab0');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5a3ab0';
      bolt(ctx, 0, 0, r * 1.5);
      ctx.fill();
      return true;
    }
    if (id === 'tail') {
      // A zigzag ribbon with a bow.
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = r * 0.5;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.4);
      for (let i = 1; i <= 4; i++) ctx.lineTo(Math.sin(time * 6 + i) * r * 0.5, -r * 1.4 + i * r * 0.5);
      ctx.stroke();
      ctx.strokeStyle = '#ffe24a';
      ctx.lineWidth = r * 0.3;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.4);
      for (let i = 1; i <= 4; i++) ctx.lineTo(Math.sin(time * 6 + i) * r * 0.5, -r * 1.4 + i * r * 0.5);
      ctx.stroke();
      line(ctx, Math.max(2.5, r * 0.1));
      ctx.fillStyle = '#ff7ab8';
      poly(ctx, [[0, 0], [-r * 0.7, -r * 0.4], [-r * 0.7, r * 0.4]]);
      ctx.fill();
      ctx.stroke();
      poly(ctx, [[0, 0], [r * 0.7, -r * 0.4], [r * 0.7, r * 0.4]]);
      ctx.fill();
      ctx.stroke();
      return true;
    }
    // A wing: a triangle sail with a bolt and a gun port.
    const d = id.endsWith('-l') ? -1 : 1;
    ctx.fillStyle = '#ffe97a';
    poly(ctx, [[-d * r * 0.9, -r * 0.9], [d * r * 1.25, 0], [-d * r * 0.9, r * 0.9]]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7a4ac0';
    bolt(ctx, 0, 0, r * 1.3);
    ctx.fill();
    ctx.fillStyle = '#c45a4a';
    ctx.beginPath();
    ctx.arc(d * r * 0.85, 0, r * 0.22, 0, TAU);
    ctx.fill();
    ctx.stroke();
    return true;
  }
  if (boss === 'walrus') {
    if (core) {
      // The walrus's face: a tan muzzle with whiskers and a big wet nose, the visor over its eyes.
      ctx.fillStyle = exposed ? '#d8b088' : '#a89888';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4a3a3a';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.25, r * 0.3, r * 0.2, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#fff4e0';
      ctx.lineWidth = Math.max(1.5, r * 0.05);
      for (const d of [-1, 1]) for (const k of [-0.1, 0.1, 0.3]) {
        ctx.beginPath();
        ctx.moveTo(d * r * 0.22, r * (0.32 + k * 0.3));
        ctx.lineTo(d * r * 0.8, r * (0.4 + k));
        ctx.stroke();
      }
      visor(ctx, 0, -r * 0.35, r * 1.2, r * 0.45, time);
      return true;
    }
    // A tusk: a white curved horn pointing down, with an ice-blue gun port at its base.
    const d = id.endsWith('-l') ? -1 : 1;
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.7);
    ctx.quadraticCurveTo(-r * 0.7, r * 0.7, d * r * 0.5, r * 1.4);
    ctx.quadraticCurveTo(r * 0.6, r * 0.5, r * 0.5, -r * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7bd0ff';
    ctx.beginPath();
    ctx.arc(0, -r * 0.45, r * 0.3, 0, TAU);
    ctx.fill();
    ctx.stroke();
    return true;
  }
  if (boss === 'drill') {
    if (core) {
      // The drill bit: a spinning striped cone pointing down.
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, -r * 0.8);
      ctx.lineTo(0, r * 1.25);
      ctx.lineTo(r * 0.95, -r * 0.8);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = exposed ? '#f0d49a' : '#a89878';
      ctx.fillRect(-r, -r, r * 2, r * 2.4);
      ctx.fillStyle = exposed ? '#c8601a' : '#6a5a4a';
      for (let i = -3; i < 5; i++) {
        const o = r * 0.5 * (i + ((time * 2.4) % 1)) - r * 0.6;
        poly(ctx, [[-r, o], [r, o + r * 0.5], [r, o + r * 0.85], [-r, o + r * 0.35]]);
        ctx.fill();
      }
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, -r * 0.8);
      ctx.lineTo(0, r * 1.25);
      ctx.lineTo(r * 0.95, -r * 0.8);
      ctx.closePath();
      ctx.stroke();
      return true;
    }
    // A grey gun pod with an exhaust pipe and a little flame.
    ctx.fillStyle = '#8a8f98';
    rrect(ctx, -r * 0.55, -r * 0.9, r * 1.1, r * 1.8, r * 0.3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = `rgba(255, ${140 + Math.sin(time * 30) * 40}, 40, 0.9)`;
    poly(ctx, [[-r * 0.25, -r * 0.9], [r * 0.25, -r * 0.9], [0, -r * 1.45 - Math.sin(time * 30) * r * 0.1]]);
    ctx.fill();
    ctx.fillStyle = '#c45a4a';
    ctx.beginPath();
    ctx.arc(0, r * 0.2, r * 0.42, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.rotate(aim);
    ctx.fillStyle = '#3a2a60';
    rrect(ctx, 0, -r * 0.14, r * 0.95, r * 0.28, r * 0.08);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return true;
  }
  if (boss === 'crane') {
    if (core) {
      // The cab: a yellow box with a window, a lamp and a pulsing red light.
      ctx.fillStyle = exposed ? '#ffd23a' : '#b8a060';
      rrect(ctx, -r, -r * 0.85, r * 2, r * 1.7, r * 0.3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#a8e6ff';
      rrect(ctx, -r * 0.7, -r * 0.55, r * 1.4, r * 0.7, r * 0.2);
      ctx.fill();
      ctx.stroke();
      visor(ctx, 0, -r * 0.2, r * 1.1, r * 0.42, time);
      ctx.fillStyle = Math.sin(time * 8) > 0 ? '#ff4a3a' : '#7a2a20';
      ctx.beginPath();
      ctx.arc(0, -r * 0.98, r * 0.16, 0, TAU);
      ctx.fill();
      return true;
    }
    // A hazard-striped gun pod.
    ctx.fillStyle = '#ffc84a';
    rrect(ctx, -r * 0.9, -r * 0.7, r * 1.8, r * 1.4, r * 0.3);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    rrect(ctx, -r * 0.9, r * 0.3, r * 1.8, r * 0.4, r * 0.1);
    ctx.clip();
    ctx.fillStyle = '#2a2428';
    for (let i = -4; i < 5; i++) {
      poly(ctx, [[i * r * 0.45, r * 0.3], [i * r * 0.45 + r * 0.22, r * 0.3], [i * r * 0.45 - r * 0.1, r * 0.7], [i * r * 0.45 - r * 0.32, r * 0.7]]);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#c45a4a';
    ctx.beginPath();
    ctx.arc(0, -r * 0.1, r * 0.4, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.rotate(aim);
    ctx.fillStyle = '#3a2a60';
    rrect(ctx, 0, -r * 0.14, r * 1.0, r * 0.28, r * 0.08);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return true;
  }
  if (boss === 'owl') {
    if (core) {
      // A pale belly shield with a glowing chest light.
      const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
      g.addColorStop(0, exposed ? '#ffffff' : '#d8d0f0');
      g.addColorStop(0.5, exposed ? '#ffd23a' : '#8a7ac0');
      g.addColorStop(1, exposed ? '#ff7a3a' : '#3a2a78');
      ctx.fillStyle = g;
      ellipse(ctx, 0, 0, r * 0.95, r);
      ctx.fill();
      ctx.stroke();
      sparkle(ctx, 0, 0, r * 0.55, time * 1.5, 4);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fill();
      return true;
    }
    // A wing: a fan of feathers.
    const d = id.endsWith('-l') ? -1 : 1;
    ctx.fillStyle = '#9a7ae0';
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate(d * (-0.5 + i * 0.35 + Math.sin(time * 2 + i) * 0.04));
      ellipse(ctx, 0, r * 0.2, r * 0.28, r * 1.15);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#c45a4a';
    ctx.beginPath();
    ctx.arc(0, -r * 0.35, r * 0.34, 0, TAU);
    ctx.fill();
    ctx.stroke();
    return true;
  }
  if (boss === 'queen') {
    if (core) {
      // A big pink jewel in a gold setting.
      ctx.fillStyle = '#ffd23a';
      sparkle(ctx, 0, 0, r * 1.15, time * 0.5, 8);
      ctx.fill();
      ctx.stroke();
      const g = ctx.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.05, 0, 0, r * 0.8);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.4, exposed ? '#ff7ac0' : '#b8a0d0');
      g.addColorStop(1, exposed ? '#a0207a' : '#5a3a8a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, TAU);
      ctx.fill();
      ctx.stroke();
      return true;
    }
    if (id.startsWith('spin')) {
      // A spinning three-blade turbine.
      ctx.fillStyle = '#d050c0';
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate(time * 5 * (id.endsWith('-l') ? 1 : -1) + (i * TAU) / 3);
        poly(ctx, [[0, 0], [r * 1.05, -r * 0.3], [r * 1.0, r * 0.3]]);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#ffd23a';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.32, 0, TAU);
      ctx.fill();
      ctx.stroke();
      return true;
    }
    // A hexagon shield plate in gold with a purple gem.
    ctx.fillStyle = '#ffd23a';
    poly(ctx, [[0, -r * 1.0], [r * 0.9, -r * 0.5], [r * 0.9, r * 0.5], [0, r * 1.0], [-r * 0.9, r * 0.5], [-r * 0.9, -r * 0.5]]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9a40c0';
    poly(ctx, [[0, -r * 0.6], [r * 0.52, -r * 0.3], [r * 0.52, r * 0.3], [0, r * 0.6], [-r * 0.52, r * 0.3], [-r * 0.52, -r * 0.3]]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-r * 0.12, -r * 0.14, r * 0.1, 0, TAU);
    ctx.fill();
    return true;
  }
  return false;
}
