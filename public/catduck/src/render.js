// Rendering: the original drew everything with canvas paths. Games Hub: the pond, cat, duck, lily pads and fish are
// painted pictures (public/catduck/art/table), drawn under steel rails, clear ramps and shaded flippers and ball; the
// original's drawn shapes stand in until the pictures load.

import { TABLE_WIDTH, TABLE_HEIGHT } from './table.js';
import { flipperTip } from './flippers.js';
import { bezierPoint, bezierTangent } from './physics.js';
import { skinOf } from './skins.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCatFace(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#f4f6f8';
  ctx.beginPath();
  ctx.moveTo(-16, -8);
  ctx.lineTo(-12, -24);
  ctx.lineTo(-2, -12);
  ctx.moveTo(16, -8);
  ctx.lineTo(12, -24);
  ctx.lineTo(2, -12);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9aa7b5';
  ctx.beginPath();
  ctx.moveTo(-16, -9);
  ctx.lineTo(-12, -21);
  ctx.lineTo(-4, -12);
  ctx.closePath();
  ctx.moveTo(16, -9);
  ctx.lineTo(12, -21);
  ctx.lineTo(4, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2f6fb2';
  ctx.beginPath();
  ctx.arc(-6, -2, 2.6, 0, Math.PI * 2);
  ctx.arc(6, -2, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e58aa0';
  ctx.beginPath();
  ctx.moveTo(-2.5, 5);
  ctx.lineTo(2.5, 5);
  ctx.lineTo(0, 8.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawDuck(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#ffd93b';
  ctx.beginPath();
  ctx.ellipse(0, 6, 15, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(9, -7, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(17, -9);
  ctx.lineTo(26, -6);
  ctx.lineTo(17, -3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(11, -9, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(-4, -3, 7, 3.5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFish(ctx, x, y, s, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = lit ? '#ff9f43' : '#c97b2e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(-15, -5);
  ctx.lineTo(-15, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(4, -1, 1.4, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    ctx.strokeStyle = 'rgba(255, 200, 80, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
// ---- Games Hub: the painted table. Pictures painted for the Games Hub (public/catduck/art/table) are drawn where they
// have loaded; until then (or with no images, as in the tests) the original's drawn shapes stand in. ----
const ART = {};
const STATIC = { canvas: null, key: '' };
/** The pond's first paintings kept their own names; the other tables' are named by what they are. */
const POND_FILES = { bg: 'pond', left: 'cat', right: 'duck', bumper: 'lilypad', target: 'fish' };
let CUR = null; // the table being drawn (tables.js)
/** A table's painting for one role (bg, left, right, bumper, target), once it has loaded; null until then. */
function pic(role, layout) {
  const t = layout || CUR;
  if (!t || typeof Image === 'undefined') return null;
  const key = `${t.art}/${role}`;
  let img = ART[key];
  if (!img) {
    img = new Image();
    ART[key] = img;
    const file = t.art === 'table' ? POND_FILES[role] : role;
    img.src = new URL(`../art/${t.art}/${file}.webp`, import.meta.url).href;
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

/** The playfield: the top arch and the two side walls, down to the bottom of the table. */
function playfieldPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(40, 800);
  ctx.lineTo(40, 200);
  ctx.arc(240, 200, 200, Math.PI, 0);
  ctx.lineTo(440, 800);
  ctx.closePath();
}

/** A painted wooden cabinet around the pond. */
function drawCabinet(ctx) {
  const [dark, light] = CUR.theme.wood;
  const wood = ctx.createLinearGradient(0, 0, TABLE_WIDTH, 0);
  wood.addColorStop(0, dark);
  wood.addColorStop(0.5, light);
  wood.addColorStop(1, dark);
  ctx.fillStyle = wood;
  ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);
  ctx.strokeStyle = 'rgba(255, 214, 160, 0.06)';
  ctx.lineWidth = 1.5;
  for (let x = 6; x < TABLE_WIDTH; x += 9) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 4, 260, x - 4, 540, x + 3, TABLE_HEIGHT);
    ctx.stroke();
  }
}

function drawPond(ctx) {
  ctx.save();
  playfieldPath(ctx);
  ctx.clip();
  const bg = pic('bg');
  if (bg) {
    ctx.drawImage(bg, 0, 0, TABLE_WIDTH, TABLE_HEIGHT);
    // A wash over the painting keeps the silver ball easy to see.
    ctx.fillStyle = CUR.theme.tint;
    ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);
  } else {
    const [c0, c1, c2] = CUR.theme.water;
    const water = ctx.createRadialGradient(240, 380, 40, 240, 400, 460);
    water.addColorStop(0, c0);
    water.addColorStop(0.6, c1);
    water.addColorStop(1, c2);
    ctx.fillStyle = water;
    ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);
  }
  // A soft shade at the edges, so the pond sits down inside the cabinet.
  const shade = ctx.createRadialGradient(240, 420, 180, 240, 420, 470);
  shade.addColorStop(0, 'rgba(4, 30, 40, 0)');
  shade.addColorStop(1, 'rgba(4, 30, 40, 0.45)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);
  ctx.restore();
  // The cabinet's inner lip.
  ctx.save();
  playfieldPath(ctx);
  ctx.strokeStyle = '#1a0e06';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();
}

/** Wooden aprons below the funnels, the drain between them, and the plunger's channel. */
function drawApron(ctx) {
  ctx.save();
  const wood = ctx.createLinearGradient(0, 690, 0, 800);
  wood.addColorStop(0, '#5b3419');
  wood.addColorStop(1, '#2e190b');
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.moveTo(36, 688);
  ctx.lineTo(152, 774);
  ctx.lineTo(152, 800);
  ctx.lineTo(36, 800);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(444, 688);
  ctx.lineTo(328, 774);
  ctx.lineTo(328, 800);
  ctx.lineTo(444, 800);
  ctx.closePath();
  ctx.fill();
  // Drain.
  const pit = ctx.createLinearGradient(0, 760, 0, 800);
  pit.addColorStop(0, '#0b1a22');
  pit.addColorStop(1, '#020608');
  ctx.fillStyle = pit;
  ctx.beginPath();
  ctx.moveTo(150, 772);
  ctx.lineTo(330, 772);
  ctx.lineTo(330, 800);
  ctx.lineTo(150, 800);
  ctx.closePath();
  ctx.fill();
  // Plunger channel.
  ctx.fillStyle = '#120a04';
  roundRect(ctx, 410, 708, 28, 74, 8);
  ctx.fill();
  ctx.restore();
}

/** Metal rails: a dark edge, a steel body and a bright line along the top. */
function drawRails(ctx, walls) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const pass = (style, width, dx, dy, shadow) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    if (shadow) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 5;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 3;
    } else {
      ctx.shadowColor = 'transparent';
    }
    ctx.beginPath();
    for (const w of walls) {
      ctx.moveTo(w.ax + dx, w.ay + dy);
      ctx.lineTo(w.bx + dx, w.by + dy);
    }
    ctx.stroke();
  };
  pass(CUR.theme.rail[0], 8, 0, 0, true);
  pass(CUR.theme.rail[1], 5.5, 0, 0, false);
  pass('rgba(255, 255, 255, 0.85)', 1.6, -0.8, -1, false);
  ctx.restore();
}

/** Ramps: clear plastic lanes with steel rails, a shadow under them and arrows. */
function rampPath(ctx, ramp) {
  const [p0, p1, p2, p3] = ramp.path;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
}
function drawRamps(ctx, ramps) {
  if (typeof document === 'undefined') return;
  const layer = document.createElement('canvas');
  layer.width = TABLE_WIDTH * 2;
  layer.height = TABLE_HEIGHT * 2;
  const g = layer.getContext('2d');
  g.scale(2, 2);
  g.lineCap = 'round';
  for (const ramp of ramps) {
    rampPath(g, ramp);
    g.strokeStyle = '#e2e8f0';
    g.lineWidth = 32;
    g.stroke();
  }
  g.globalCompositeOperation = 'destination-out';
  for (const ramp of ramps) {
    rampPath(g, ramp);
    g.lineWidth = 26;
    g.stroke();
  }
  g.globalCompositeOperation = 'source-over';
  for (const ramp of ramps) {
    rampPath(g, ramp);
    g.strokeStyle = 'rgba(190, 235, 255, 0.3)';
    g.lineWidth = 26;
    g.stroke();
  }
  // Shadow first, then the lane on top of it.
  ctx.save();
  ctx.translate(5, 9);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(2, 20, 28, 0.25)';
  ctx.lineWidth = 30;
  for (const ramp of ramps) {
    rampPath(ctx, ramp);
    ctx.stroke();
  }
  ctx.restore();
  ctx.drawImage(layer, 0, 0, TABLE_WIDTH, TABLE_HEIGHT);
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  for (const ramp of ramps) {
    const [p0, p1, p2, p3] = ramp.path;
    for (const t of [0.3, 0.5, 0.7, 0.9]) {
      const p = bezierPoint(p0, p1, p2, p3, t);
      const tan = bezierTangent(p0, p1, p2, p3, t);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.atan2(tan.y, tan.x));
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(-4, -5);
      ctx.lineTo(-4, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // The mouth: a dark opening in a steel ring.
    const m = ramp.mouth;
    const hole = ctx.createRadialGradient(m.x, m.y + 4, 2, m.x, m.y, m.r);
    hole.addColorStop(0, 'rgba(4, 20, 28, 0.55)');
    hole.addColorStop(1, 'rgba(4, 20, 28, 0.1)');
    ctx.fillStyle = hole;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  }
  ctx.restore();
}

/** Everything that never moves, drawn once into a picture and redrawn when a painting arrives. */
function staticLayer(table) {
  if (typeof document === 'undefined') return null;
  const key = CUR.art + ['bg', 'left', 'right'].map((n) => (pic(n) ? 1 : 0)).join('');
  if (STATIC.canvas && STATIC.key === key) return STATIC.canvas;
  const layer = document.createElement('canvas');
  layer.width = TABLE_WIDTH * 2;
  layer.height = TABLE_HEIGHT * 2;
  const g = layer.getContext('2d');
  g.scale(2, 2);
  drawCabinet(g);
  drawPond(g);
  drawApron(g);
  // HUD glass at the top of the arch.
  g.fillStyle = 'rgba(6, 24, 34, 0.55)';
  roundRect(g, 120, 16, 240, 76, 22);
  g.fill();
  g.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  g.lineWidth = 1.5;
  g.stroke();
  // Decorations.
  const left = pic('left');
  const right = pic('right');
  if (left) g.drawImage(left, 60, 78, 54, 54);
  else if (CUR.art === 'table') drawCatFace(g, 85, 100, 1);
  if (right) {
    g.save();
    g.translate(386, 108);
    if (CUR.art === 'table') g.scale(-1, 1); // the duck faces into the table
    g.drawImage(right, -26, -26, 52, 52);
    g.restore();
  } else if (CUR.art === 'table') drawDuck(g, 395, 100, 1);
  drawRamps(g, table.ramps);
  drawRails(g, table.walls.filter((w) => w.tag !== 'target' && w.tag !== 'slingshot'));
  STATIC.canvas = layer;
  STATIC.key = key;
  return layer;
}

function drawBumper(ctx, b, index) {
  const glow = b.flash > 0 ? b.flash : 0;
  ctx.save();
  // Steel skirt under the pad.
  const skirt = ctx.createRadialGradient(b.x - 6, b.y - 8, 4, b.x, b.y, b.r + 5);
  skirt.addColorStop(0, '#f8fafc');
  skirt.addColorStop(0.7, '#94a3b8');
  skirt.addColorStop(1, '#334155');
  ctx.shadowColor = glow > 0 ? '#86efac' : 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = glow > 0 ? 24 * glow : 8;
  ctx.shadowOffsetY = glow > 0 ? 0 : 4;
  ctx.fillStyle = skirt;
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r + 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  const grow = 1 + 0.1 * glow;
  const pad = pic('bumper');
  if (pad) {
    const s = (b.r + 3) * 2 * grow;
    ctx.translate(b.x, b.y);
    ctx.rotate(index * 2.1);
    ctx.drawImage(pad, -s / 2, -s / 2, s, s);
    if (glow > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.45 * glow;
      ctx.drawImage(pad, -s / 2, -s / 2, s, s);
    }
  } else {
    const pad = ctx.createRadialGradient(b.x - 8, b.y - 8, 3, b.x, b.y, b.r);
    pad.addColorStop(0, glow > 0 ? '#bbf7d0' : '#6ee7a0');
    pad.addColorStop(1, glow > 0 ? '#22c55e' : '#15803d');
    ctx.fillStyle = pad;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.arc(b.x, b.y, b.r * grow, 0.4, Math.PI * 2 - 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = glow > 0 ? '#fff' : '#f9a8d4';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSlingshot(ctx, s) {
  const [a, b, c] = s.points;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  const body = ctx.createLinearGradient(a[0], a[1], c[0], c[1]);
  body.addColorStop(0, CUR.theme.sling[0]);
  body.addColorStop(1, CUR.theme.sling[1]);
  ctx.fillStyle = body;
  ctx.strokeStyle = '#fff7ed';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.lineTo(c[0], c[1]);
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.stroke();
  // A little paw print in the middle.
  const mx = (a[0] + b[0] + c[0]) / 3;
  const my = (a[1] + b[1] + c[1]) / 3;
  ctx.fillStyle = 'rgba(255, 247, 237, 0.9)';
  ctx.beginPath();
  ctx.ellipse(mx, my + 2, 4.5, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const [dx, dy] of [[-4.5, -3.5], [0, -5.5], [4.5, -3.5]]) {
    ctx.beginPath();
    ctx.arc(mx + dx, my + dy, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFlipper(ctx, f) {
  const tip = flipperTip(f);
  const ang = Math.atan2(tip.y - f.py, tip.x - f.px);
  const len = Math.hypot(tip.x - f.px, tip.y - f.py);
  ctx.save();
  ctx.translate(f.px, f.py);
  ctx.rotate(ang);
  const shape = () => {
    ctx.beginPath();
    ctx.arc(0, 0, 9, Math.PI / 2, (3 * Math.PI) / 2);
    ctx.lineTo(len, -5);
    ctx.arc(len, 0, 5, -Math.PI / 2, Math.PI / 2);
    ctx.closePath();
  };
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 4;
  const body = ctx.createLinearGradient(0, -9, 0, 9);
  body.addColorStop(0, '#fff7ed');
  body.addColorStop(0.5, '#fed7aa');
  body.addColorStop(1, '#fb923c');
  ctx.fillStyle = body;
  shape();
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#ea580c';
  ctx.lineWidth = 3;
  shape();
  ctx.stroke();
  const cap = ctx.createRadialGradient(-1.5, -1.5, 0.5, 0, 0, 5);
  cap.addColorStop(0, '#ffffff');
  cap.addColorStop(1, '#64748b');
  ctx.fillStyle = cap;
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBall(ctx, ball, time, stops) {
  const scale = ball.state === 'ramp' ? 1.12 : 1; // on a ramp it is nearer, so a little bigger
  const r = ball.r * scale;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  const lift = ball.state === 'ramp' ? 9 : 4;
  ctx.ellipse(ball.x + lift * 0.6, ball.y + lift, r * 0.95, r * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  const grad = ctx.createRadialGradient(ball.x - r * 0.35, ball.y - r * 0.45, 1, ball.x, ball.y, r + 2);
  grad.addColorStop(0, stops[0]);
  grad.addColorStop(0.5, stops[1]);
  grad.addColorStop(1, stops[2]);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.ellipse(ball.x - r * 0.38, ball.y - r * 0.45, r * 0.28, r * 0.18, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHud(ctx, game) {
  const s = game.score;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(String(s.score).padStart(6, '0'), 240, 42);
  // Games Hub: the level's target (or Endless) under the score glass.
  const tag = game.mode === 'level' && game.target > 0 ? `Level ${game.level}: ${game.target.toLocaleString('en-NZ')}` : game.mode === 'endless' ? '∞ Endless' : '';
  if (tag && game.screen !== 'title') {
    ctx.font = 'bold 13px system-ui, sans-serif';
    const w = ctx.measureText(tag).width + 20;
    ctx.fillStyle = 'rgba(6, 24, 34, 0.7)';
    roundRect(ctx, 240 - w / 2, 96, w, 22, 11);
    ctx.fill();
    const reached = game.mode === 'level' && s.score >= game.target;
    ctx.fillStyle = reached ? '#86efac' : '#fde047';
    ctx.fillText(tag, 240, 108);
    ctx.font = 'bold 30px system-ui, sans-serif';
  }
  // Balls left, as small balls.
  for (let i = 0; game.mode !== 'endless' && i < Math.max(0, s.ballsLeft); i += 1) {
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(146 + i * 15, 76, 5, 0, Math.PI * 2); // Games Hub: inside the score glass
    ctx.fill();
  }
  // Multiplier.
  if (s.multiplier > 1) {
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`x${s.multiplier}`, 332, 76);
  }
  // DUCK letters.
  for (let i = 0; i < s.rampWord.length; i += 1) {
    const lit = i < s.duckIndex;
    ctx.fillStyle = lit ? '#ffd93b' : 'rgba(255,255,255,0.25)';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(s.rampWord[i], 240 + (i - (s.rampWord.length - 1) / 2) * 20, 76);
  }
  ctx.restore();
}

function drawMessages(ctx, game) {
  const now = game.time;
  const live = game.score.messages.filter((m) => m.until > now);
  if (live.length === 0) return;
  const m = live[live.length - 1];
  ctx.save();
  ctx.font = 'bold 22px system-ui, sans-serif';
  const w = ctx.measureText(m.text).width + 36;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
  roundRect(ctx, 240 - w / 2, 408, w, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(m.text, 240, 431);
  ctx.restore();
}

// Games Hub: the menu (Play, Lucky start, balls, the pond bonus) is the page's own buttons over the table (main.js),
// so the canvas only dims the table and shows the name or the score above them.
function drawTitle(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 20, 30, 0.72)';
  ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);
  if (game.screen !== 'title') {
    ctx.restore();
    return;
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.fillText('CATDUCK PINBALL', 240, 128);
  ctx.restore();
}

function drawGameOver(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 20, 30, 0.72)';
  ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('GAME OVER', 240, 84);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(game.score.score.toLocaleString('en-NZ'), 240, 126);
  ctx.restore();
}

function drawLaunchTip(ctx) {
  ctx.save();
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const text = 'Hold to pull the plunger, let go to launch';
  const w = ctx.measureText(text).width + 28;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
  roundRect(ctx, 240 - w / 2, 470, w, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText(text, 240, 487);
  ctx.restore();
}

/** Draw one frame of the game. game.time drives the animations. */
export function draw(ctx, game) {
  const { table, ball } = game;
  ctx.save();
  ctx.clearRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);

  CUR = table.layout;
  const layer = staticLayer(table);
  if (layer) {
    ctx.drawImage(layer, 0, 0, TABLE_WIDTH, TABLE_HEIGHT);
  } else {
    drawCabinet(ctx);
    drawPond(ctx);
    drawApron(ctx);
    drawRails(ctx, table.walls.filter((w) => w.tag !== 'target' && w.tag !== 'slingshot'));
  }

  if (game.ball.out) {
    // Games Hub: the launch lane's one-way gate, shut behind the ball.
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(table.gate.ax, table.gate.ay);
    ctx.lineTo(table.gate.bx, table.gate.by);
    ctx.stroke();
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  for (const s of table.slingshots) drawSlingshot(ctx, s);
  table.bumpers.forEach((b, i) => drawBumper(ctx, b, i));

  // Targets: fish on the left, ducklings on the divider.
  for (const t of table.targets) {
    const mx = (t.ax + t.bx) / 2;
    const my = (t.ay + t.by) / 2;
    ctx.save();
    if (t.lit) {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(mx - 12, my, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = 'transparent';
    }
    ctx.globalAlpha = t.lit ? 1 : 0.75;
    const sprite = pic('target');
    const onLane = t.ax > 300;
    const cx = onLane ? mx - 14 : mx - 12;
    if (sprite) {
      const w = CUR.art === 'table' ? 28 : 26;
      const h = CUR.art === 'table' ? 21 : 26;
      ctx.translate(cx, my);
      if (onLane && CUR.art === 'table') ctx.scale(-1, 1); // fish on the lane swim into the table
      ctx.drawImage(sprite, -w / 2, -h / 2, w, h);
    } else if (CUR.art === 'table') drawFish(ctx, cx, my, 1, t.lit);
    else {
      ctx.fillStyle = t.lit ? '#fde047' : 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.arc(cx, my, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Rollovers: lamps set into the table, with letters; lit ones glow.
  table.rollovers.forEach((r, place) => {
    r.lit = !!game.score.cat[place];
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r + 3, 0, Math.PI * 2);
    ctx.fill();
    if (r.lit) {
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 16;
    }
    const lamp = ctx.createRadialGradient(r.x - 4, r.y - 5, 1, r.x, r.y, r.r);
    lamp.addColorStop(0, r.lit ? '#fffbeb' : 'rgba(255,255,255,0.45)');
    lamp.addColorStop(1, r.lit ? '#facc15' : 'rgba(148, 197, 220, 0.35)');
    ctx.fillStyle = lamp;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = r.lit ? '#713f12' : '#fff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.letter, r.x, r.y + 1);
    ctx.restore();
  });

  // Plunger: a steel spring that squashes as it charges, a knob, and the charge meter.
  const plunger = table.plunger;
  ctx.save();
  const squash = 1 - 0.45 * (game.charge || 0);
  const top = 718 + 48 * (1 - squash);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  let py = top;
  const step = (12 * squash);
  ctx.moveTo(plunger.x - 8, py);
  for (let i = 0; i < 4; i += 1) {
    ctx.lineTo(plunger.x + 8, py + step / 2);
    ctx.lineTo(plunger.x - 8, py + step);
    py += step;
  }
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  roundRect(ctx, plunger.x - 10, top - 6, 20, 7, 3);
  ctx.fill();
  if (game.charge > 0) {
    const meter = ctx.createLinearGradient(0, 712, 0, 622);
    meter.addColorStop(0, '#facc15');
    meter.addColorStop(1, '#ef4444');
    ctx.fillStyle = meter;
    const h = 90 * game.charge;
    roundRect(ctx, 447, 712 - h, 7, h, 3);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SAVE', 424, 668);
  ctx.restore();

  // Flippers and ball.
  drawFlipper(ctx, game.leftFlipper);
  drawFlipper(ctx, game.rightFlipper);
  if (ball.state !== 'lost') drawBall(ctx, ball, game.time, skinOf(game.skin).stops);

  drawHud(ctx, game);
  drawMessages(ctx, game);
  if (game.screen === 'playing' && ball.state === 'plunger' && !game.charging && game.launches < 2) drawLaunchTip(ctx);

  if (game.screen === 'title' || game.screen === 'rescue' || game.screen === 'cleared' || game.screen === 'endless') drawTitle(ctx, game);
  if (game.screen === 'gameover') drawGameOver(ctx, game);

  ctx.restore();
}
