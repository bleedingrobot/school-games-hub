// Rendering: everything is drawn with canvas paths, no image assets.
// The pond theme is a teal table, lily-pad bumpers, fish targets, a cat
// face and a duck for decoration, and a silver ball. Lit things glow.

import { TABLE_WIDTH, TABLE_HEIGHT } from './table.js';
import { flipperTip } from './flippers.js';
import { bezierPoint, bezierTangent } from './physics.js';
import { DUCK_LETTERS } from './scoring.js';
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

function drawBumper(ctx, b, time) {
  const glow = b.flash > 0 ? b.flash : 0;
  ctx.save();
  if (glow > 0) {
    ctx.shadowColor = '#7ee787';
    ctx.shadowBlur = 18 * glow;
  }
  // Lily pad.
  ctx.fillStyle = glow > 0 ? '#4ade80' : '#2f9e5f';
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d7a44';
  ctx.beginPath();
  ctx.moveTo(b.x, b.y);
  ctx.lineTo(b.x + b.r * 0.9, b.y - b.r * 0.35);
  ctx.arc(b.x, b.y, b.r, -0.37, 0.37);
  ctx.closePath();
  ctx.fill();
  // Flower centre.
  ctx.fillStyle = glow > 0 ? '#fff' : '#f9a8d4';
  ctx.beginPath();
  ctx.arc(b.x, b.y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRamp(ctx, ramp) {
  const [p0, p1, p2, p3] = ramp.path;
  ctx.save();
  // Raised track: a wide translucent band with rails.
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.35)';
  ctx.lineWidth = 30;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(219, 234, 254, 0.9)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 10]);
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
  ctx.stroke();
  ctx.setLineDash([]);
  // Direction chevrons.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (const t of [0.35, 0.6, 0.85]) {
    const p = bezierPoint(p0, p1, p2, p3, t);
    const tan = bezierTangent(p0, p1, p2, p3, t);
    const a = Math.atan2(tan.y, tan.x);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(-4, -5);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Mouth ring.
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(ramp.mouth.x, ramp.mouth.y, ramp.mouth.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawFlipper(ctx, f) {
  const tip = flipperTip(f);
  ctx.save();
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  ctx.beginPath();
  ctx.moveTo(f.px, f.py);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#fff7ed';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(f.px, f.py);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#7c2d12';
  ctx.beginPath();
  ctx.arc(f.px, f.py, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBall(ctx, ball, time, stops) {
  const scale = ball.state === 'ramp' ? 0.85 : 1;
  ctx.save();
  if (ball.state === 'ramp') {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(ball.x + 5, ball.y + 9, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const grad = ctx.createRadialGradient(
    ball.x - 3 * scale, ball.y - 4 * scale, 1,
    ball.x, ball.y, ball.r * scale + 2,
  );
  grad.addColorStop(0, stops[0]);
  grad.addColorStop(0.5, stops[1]);
  grad.addColorStop(1, stops[2]);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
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
  // Balls left, as small balls.
  for (let i = 0; i < Math.max(0, s.ballsLeft); i += 1) {
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(66 + i * 18, 42, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Multiplier.
  if (s.multiplier > 1) {
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(`x${s.multiplier}`, 424, 42);
  }
  // DUCK letters.
  for (let i = 0; i < DUCK_LETTERS.length; i += 1) {
    const lit = i < s.duckIndex;
    ctx.fillStyle = lit ? '#ffd93b' : 'rgba(255,255,255,0.25)';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(DUCK_LETTERS[i], 210 + i * 20, 76);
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
  if (game.screen === 'rescue') {
    ctx.restore();
    return;
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText('CATDUCK', 240, 170);
  ctx.fillText('PINBALL', 240, 220);
  ctx.restore();
}

function drawGameOver(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 20, 30, 0.72)';
  ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText('GAME OVER', 240, 160);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(String(game.score.score), 240, 212);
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
  const { table, ball, score } = game;
  ctx.save();
  ctx.clearRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);

  // Pond: teal water with soft ripples.
  const water = ctx.createLinearGradient(0, 0, 0, TABLE_HEIGHT);
  water.addColorStop(0, '#0e7490');
  water.addColorStop(0.5, '#155e75');
  water.addColorStop(1, '#164e63');
  ctx.fillStyle = water;
  roundRect(ctx, 8, 8, TABLE_WIDTH - 16, TABLE_HEIGHT - 16, 28);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  for (const [x, y, r] of [[120, 600, 46], [360, 580, 54], [240, 440, 60], [150, 180, 40]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Drain pit at the bottom centre.
  ctx.fillStyle = '#0b1520';
  roundRect(ctx, 150, 756, 180, 36, 14);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DRAIN', 240, 776);

  // Decorations.
  drawCatFace(ctx, 85, 100, 1);
  drawDuck(ctx, 395, 100, 1);

  // Ramps sit above the water, below the ball.
  for (const ramp of table.ramps) drawRamp(ctx, ramp);

  // Walls.
  ctx.save();
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  for (const w of table.walls) {
    if (w.tag === 'target') continue; // targets draw as fish
    ctx.beginPath();
    ctx.moveTo(w.ax, w.ay);
    ctx.lineTo(w.bx, w.by);
    ctx.stroke();
  }
  if (game.ball.out) {
    // Games Hub: the launch lane's one-way gate, shut behind the ball.
    ctx.strokeStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(table.gate.ax, table.gate.ay);
    ctx.lineTo(table.gate.bx, table.gate.by);
    ctx.stroke();
  }
  ctx.restore();

  // Slingshot bodies, from the table's own points.
  for (const s of table.slingshots) {
    ctx.save();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(s.points[0][0], s.points[0][1]);
    ctx.lineTo(s.points[1][0], s.points[1][1]);
    ctx.lineTo(s.points[2][0], s.points[2][1]);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff7ed';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('▲', (s.points[0][0] + s.points[1][0] + s.points[2][0]) / 3, (s.points[0][1] + s.points[1][1] + s.points[2][1]) / 3 + 4);
    ctx.restore();
  }

  // Bumpers.
  for (const b of table.bumpers) drawBumper(ctx, b, game.time);

  // Targets: fish on the left, ducklings on the divider.
  for (const t of table.targets) {
    const mx = (t.ax + t.bx) / 2;
    const my = (t.ay + t.by) / 2;
    if (t.kind === 'fish') drawFish(ctx, mx - 12, my, 1, t.lit);
    else drawDuck(ctx, mx - 12, my, 0.55, t.lit);
    if (t.lit) {
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(mx - 12, my, 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Rollovers: rings with letters; lit ones glow.
  for (const r of table.rollovers) {
    ctx.save();
    if (r.lit) {
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 14;
    }
    ctx.fillStyle = r.lit ? '#fde047' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = r.lit ? '#713f12' : '#fff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.letter, r.x, r.y + 1);
    ctx.restore();
  }

  // Plunger: spring and charge meter.
  const plunger = table.plunger;
  ctx.save();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  let py = 722;
  ctx.moveTo(plunger.x - 8, py);
  for (let i = 0; i < 4; i += 1) {
    ctx.lineTo(plunger.x + 8, py + 6);
    ctx.lineTo(plunger.x - 8, py + 12);
    py += 12;
  }
  ctx.stroke();
  if (game.charge > 0) {
    ctx.fillStyle = '#f97316';
    const h = 90 * game.charge;
    ctx.fillRect(448, 712 - h, 6, h);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = '10px system-ui, sans-serif';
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

  if (game.screen === 'title' || game.screen === 'rescue') drawTitle(ctx, game);
  if (game.screen === 'gameover') drawGameOver(ctx, game);

  ctx.restore();
}
