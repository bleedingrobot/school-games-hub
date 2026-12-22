/** Everything in the arena, drawn in code: penguins, snow block walls, snowmen, targets, fish, trees and stand-in bosses. */
import { drawBall, drawHat } from './looks.js';

const TAU = Math.PI * 2;
/** One for each corner. Each fort has its own sign as well as its own colour. */
export const TEAMS = [
  { name: 'Red', body: '#2b3a5c', light: '#465a86', scarf: '#e23c30', tint: '#ffd5cf', edge: '#e79a92', flag: '#e23c30', sign: 'star' },
  { name: 'Blue', body: '#2f68cf', light: '#5c92ec', scarf: '#bfe4ff', tint: '#cfe4ff', edge: '#8db6ea', flag: '#2f68cf', sign: 'dot' },
  { name: 'Yellow', body: '#eab023', light: '#ffd35c', scarf: '#f07a1d', tint: '#fff0c0', edge: '#e2c069', flag: '#eab023', sign: 'tri' },
  { name: 'Green', body: '#2c8a50', light: '#55b679', scarf: '#c2f08d', tint: '#d3f3d6', edge: '#8fcb9b', flag: '#2c8a50', sign: 'box' },
];
const oval = (c, x, y, a, b, fill, turn = 0) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, a, b, turn, 0, TAU); c.fill(); };
export const shadow = (c, x, y, a, b = a * 0.45, by = 0.22) => oval(c, x, y, a, b, `rgba(38,62,104,${by})`);

export function star(c, x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? r * 0.46 : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  c.closePath();
  c.fill();
}
function sign(c, kind, x, y, r) {
  c.fillStyle = '#fff';
  if (kind === 'star') return star(c, x, y, r * 1.2, '#fff');
  c.beginPath();
  if (kind === 'dot') c.arc(x, y, r * 0.85, 0, TAU);
  else if (kind === 'tri') { c.moveTo(x, y - r); c.lineTo(x + r, y + r * 0.8); c.lineTo(x - r, y + r * 0.8); }
  else c.rect(x - r * 0.75, y - r * 0.75, r * 1.5, r * 1.5);
  c.fill();
}

// ---------------------------------------------------------------- a penguin

/** `p`: a penguin from the rules. Drawn about 1.25 times its real size, so it reads on a phone. */
export function penguin(c, p, { time = 0, hat = null, snow = 'plain', me = false, size = 1.25 } = {}) {
  const team = TEAMS[p.seat], back = Math.sin(p.face) < -0.55, fx = Math.cos(p.face), fy = Math.sin(p.face), dizzy = p.stun > 0;
  c.save();
  c.translate(p.x, p.y + 8);
  shadow(c, 0, 0, 17, 7);
  if (me) { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(0, 0, 21, 10, 0, 0, TAU); c.stroke(); c.strokeStyle = team.scarf; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, 23.5, 11.6, 0, 0, TAU); c.stroke(); }
  c.translate(0, -(p.up ?? 0) * 26);
  c.scale(size, size);
  if (p.super > 0) { const g = c.createRadialGradient(0, -20, 5, 0, -20, 34); g.addColorStop(0, 'rgba(255,220,90,0.85)'); g.addColorStop(1, 'rgba(255,220,90,0)'); c.fillStyle = g; c.fillRect(-36, -56, 72, 72); }
  c.rotate(Math.sin(p.walk ?? 0) * 0.13 + (dizzy ? Math.sin(time * 16) * 0.14 : 0));
  const lift = Math.abs(Math.sin(p.walk ?? 0)) * 2, up = p.packing ? 1 : 0;
  // Feet
  oval(c, -6, -1 - (Math.sin(p.walk ?? 0) > 0 ? 2 : 0), 5.5, 3, '#f08a24');
  oval(c, 6, -1 - (Math.sin(p.walk ?? 0) < 0 ? 2 : 0), 5.5, 3, '#f08a24');
  c.translate(0, -lift);
  const flip = (side) => { c.save(); c.translate(side * 13, -21); c.rotate(side * (up ? -2.5 : p.vx !== undefined && p.cool > 0.12 ? -1.7 : 0.25 + Math.sin((p.walk ?? 0) * 1) * 0.15)); oval(c, 0, 8, 4, 10, team.body); c.restore(); };
  flip(-1); flip(1);
  // Body
  const g = c.createRadialGradient(-5, -28, 3, 0, -18, 24);
  g.addColorStop(0, team.light); g.addColorStop(1, team.body);
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-14, -9); c.bezierCurveTo(-17, -26, -12, -41, 0, -41); c.bezierCurveTo(12, -41, 17, -26, 14, -9); c.bezierCurveTo(11, 1, -11, 1, -14, -9); c.fill();
  if (!back) {
    const sx = fx * 3.5, sy = Math.max(0, fy) * 1.4;
    oval(c, sx * 0.7, -10.5, 10, 10, '#fff');
    oval(c, sx - 4, -28 + sy, 5.8, 6.6, '#fff'); oval(c, sx + 4, -28 + sy, 5.8, 6.6, '#fff');
    if (dizzy) { c.strokeStyle = '#1c2438'; c.lineWidth = 1.8; c.lineCap = 'round'; for (const e of [-4.5, 4.5]) { c.beginPath(); c.moveTo(sx + e - 2, -31); c.lineTo(sx + e + 2, -27); c.moveTo(sx + e + 2, -31); c.lineTo(sx + e - 2, -27); c.stroke(); } }
    else { const blink = Math.sin(time * 1.3 + p.seat * 2) > 0.985 ? 0.2 : 1; for (const e of [-4, 4]) { oval(c, sx * 1.25 + e, -29 + sy, 2.4, 2.9 * blink, '#1c2438'); if (blink === 1) oval(c, sx * 1.25 + e - 0.8, -30.2 + sy, 0.9, 0.9, '#fff'); } }
    c.fillStyle = '#f59a2c'; c.beginPath(); c.ellipse(sx * 1.8, -24.2 + sy, 4.2, up ? 3.4 : 2.5, 0, 0, TAU); c.fill();
    c.fillStyle = '#d97a13'; c.fillRect(sx * 1.8 - 3.2, -24.4 + sy, 6.4, 0.9);
    oval(c, sx - 8.4, -24 + sy, 2.3, 1.5, 'rgba(255,130,130,0.55)'); oval(c, sx + 8.4, -24 + sy, 2.3, 1.5, 'rgba(255,130,130,0.55)');
  }
  // Scarf
  c.fillStyle = team.scarf;
  c.beginPath(); c.roundRect(-13.5, -21, 27, 5.6, 2.8); c.fill();
  c.save(); c.translate(back ? 5 : -9, -17); c.rotate(0.2 - fx * 0.35 + Math.sin(time * 5 + p.seat) * 0.08); c.beginPath(); c.roundRect(-3, 0, 6.4, 12, 2.4); c.fill(); c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(-3, 7.5, 6.4, 2); c.restore();
  if (hat) { c.save(); c.translate(0, -39); drawHat(c, hat, time); c.restore(); }
  if (p.packing) { const r = 5 + p.pack * 8.5 + (p.heavy > 0 || p.super > 0 ? 2.5 : 0); c.save(); c.translate(0, -43 - r - (hat ? 6 : 0) + Math.sin(time * 26) * p.pack * 0.8); drawBall(c, snow, r); if (p.pack >= 0.99) { c.strokeStyle = '#ffd23f'; c.lineWidth = 1.8; c.beginPath(); c.arc(0, 0, r + 2.4, 0, TAU); c.stroke(); } c.restore(); }
  if (dizzy) for (let i = 0; i < 3; i++) star(c, Math.cos(time * 7 + i * 2.1) * 15, -46 + Math.sin(time * 7 + i * 2.1) * 4.5, 4, '#ffd23f');
  if (p.shield > 0) { c.globalAlpha = p.shield < 1.2 ? 0.4 + 0.4 * Math.sin(time * 18) : 0.8; c.strokeStyle = '#7fd8ff'; c.lineWidth = 2.4; c.fillStyle = 'rgba(150,225,255,0.22)'; c.beginPath(); c.ellipse(0, -21, 25, 28, 0, 0, TAU); c.fill(); c.stroke(); c.globalAlpha = 1; }
  if (p.swift > 0 && !dizzy) { c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-fx * 18, -10 - i * 9); c.lineTo(-fx * (28 + (time * 40 + i * 5) % 9), -10 - i * 9); c.stroke(); } }
  c.restore();
}

// ---------------------------------------------------------------- snow blocks

const cubes = new Map();
const LAYER = 11.5;
/** One rounded snow block, painted once and kept. */
function cube(seat, w, d) {
  const key = `${seat}|${Math.round(w)}|${Math.round(d)}`;
  let pic = cubes.get(key);
  if (pic) return pic;
  const S = 3, team = TEAMS[seat], edge = team?.edge ?? '#9fb9d4', tint = team?.tint ?? '#d9ebf8';
  pic = document.createElement('canvas');
  pic.width = Math.ceil((w + 2) * S); pic.height = Math.ceil((d + LAYER + 2) * S);
  const c = pic.getContext('2d');
  c.scale(S, S);
  c.translate(1, 1);
  c.fillStyle = edge; c.beginPath(); c.roundRect(0, d * 0.4, w, d * 0.6 + LAYER, 3); c.fill();
  const front = c.createLinearGradient(0, d, 0, d + LAYER); front.addColorStop(0, tint); front.addColorStop(1, edge);
  c.fillStyle = front; c.beginPath(); c.roundRect(0.7, d * 0.5, w - 1.4, d * 0.5 + LAYER - 0.8, 2.6); c.fill();
  c.fillStyle = tint; c.beginPath(); c.roundRect(0, 0, w, d + 0.6, 4); c.fill();
  const top = c.createLinearGradient(0, 0, w, d); top.addColorStop(0, '#ffffff'); top.addColorStop(1, team ? '#f6f9fd' : '#eef6fc');
  c.fillStyle = top; c.beginPath(); c.roundRect(0.9, 0.7, w - 1.8, d - 1.2, 3.6); c.fill();
  c.fillStyle = 'rgba(120,150,190,0.16)'; c.beginPath(); c.arc(w * 0.3, d * 0.62, 1.3, 0, TAU); c.arc(w * 0.68, d * 0.3, 1, 0, TAU); c.fill();
  cubes.set(key, pic);
  return pic;
}
/** The blocks of a wall as things to draw, each with the y it stands at. */
export function wallThings(w, seat, out) {
  const wide = w.w >= w.h, n = Math.max(1, Math.round((wide ? w.w : w.h) / 18.5)), cw = wide ? w.w / n : w.w, cd = wide ? w.h : w.h / n;
  const left = Math.ceil((n * 3 * w.hp) / w.max), low = Math.floor(left / n), more = left % n;
  for (let i = 0; i < n; i++) {
    const x = w.x + (wide ? i * cw : 0), y = w.y + (wide ? 0 : i * cd), rows = w.hp <= 0 ? 0 : Math.max(1, low + ((i * 5 + 2) % n < more ? 1 : 0));
    out.push({ y: y + cd, draw: (c) => {
      const j = w.shake > 0 ? Math.sin(w.shake * 30 + i) * w.shake * 2 : 0;
      if (!rows) { oval(c, x + cw / 2, y + cd / 2, cw * 0.42, cd * 0.24, '#e8f2fa'); oval(c, x + cw * 0.3, y + cd * 0.45, 3, 2, TEAMS[seat].edge); return; }
      const pic = cube(seat, cw, cd);
      for (let r = 0; r < rows; r++) c.drawImage(pic, x - 1 + j * (r + 1) * 0.5, y - 1 - LAYER * (r + 1) + LAYER * 0.1, cw + 2, cd + LAYER + 2);
    } });
  }
}
export function flag(c, x, y, seat, time, down = false) {
  const team = TEAMS[seat];
  c.save();
  c.translate(x, y - 24);
  if (down) c.rotate(1.1);
  c.strokeStyle = '#8b6a45'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 6); c.lineTo(0, -40); c.stroke();
  oval(c, 0, -42, 2.8, 2.8, '#ffe9ad');
  const w = Math.sin(time * 4 + seat) * 2.6;
  c.fillStyle = team.flag;
  c.beginPath(); c.moveTo(1, -40); c.quadraticCurveTo(13, -43 + w, 27, -31 + w * 0.4); c.quadraticCurveTo(13, -23 - w, 1, -20); c.fill();
  sign(c, team.sign, 9.5, -31, 4.6);
  c.restore();
}

// ---------------------------------------------------------------- the rest

export function rock(c, r, place) {
  const mx = r.x + r.w / 2, by = r.y + r.h;
  if (place === 'pines') {
    shadow(c, mx, by - 4, 24, 10);
    c.fillStyle = '#7a5334'; c.fillRect(mx - 4, by - 16, 8, 14);
    for (let i = 0; i < 3; i++) {
      const y = by - 12 - i * 18, w = 27 - i * 6.5;
      c.fillStyle = '#2f7a55'; c.beginPath(); c.moveTo(mx - w, y); c.quadraticCurveTo(mx, y + 7, mx + w, y); c.lineTo(mx, y - 32); c.fill();
      c.fillStyle = '#fbfeff'; c.beginPath(); c.moveTo(mx - w * 0.72, y - 8); c.quadraticCurveTo(mx - w * 0.3, y - 3, mx - w * 0.12, y - 9); c.quadraticCurveTo(mx + w * 0.2, y - 3, mx + w * 0.62, y - 10); c.lineTo(mx, y - 33); c.fill();
    }
    return;
  }
  shadow(c, mx, by - 2, r.w * 0.62, 9);
  if (place === 'cave') {
    for (const [dx, h, w] of [[-9, 30, 9], [8, 38, 10], [0, 50, 11]]) {
      c.fillStyle = '#4fb5d8'; c.beginPath(); c.moveTo(mx + dx - w, by - 3); c.lineTo(mx + dx - w * 0.7, by - h * 0.75); c.lineTo(mx + dx, by - h); c.lineTo(mx + dx + w * 0.8, by - h * 0.7); c.lineTo(mx + dx + w, by - 2); c.fill();
      c.fillStyle = '#c9f4ff'; c.beginPath(); c.moveTo(mx + dx - w * 0.6, by - 6); c.lineTo(mx + dx - w * 0.4, by - h * 0.7); c.lineTo(mx + dx, by - h); c.lineTo(mx + dx, by - 5); c.fill();
    }
    return;
  }
  const n = Math.max(2, Math.round(r.w / 19));
  for (let i = 0; i < n; i++) for (let k = 0; k < (i % 2 ? 1 : 2); k++) c.drawImage(cube(9, r.w / n, r.h), r.x + (i * r.w) / n - 1, r.y - 1 - LAYER * (k + 1), r.w / n + 2, r.h + LAYER + 2);
}

export function snowman(c, s, time) {
  const k = s.r / 15, hop = Math.abs(Math.sin(time * (s.kind === 'quick' ? 9 : 5) + s.t)) * 5;
  c.save();
  c.translate(s.x, s.y + 8);
  shadow(c, 0, 0, 16 * k, 7 * k);
  c.translate((s.push ?? 0) * 4 * Math.sign((s.goal?.x ?? s.x) - s.x), -hop);
  c.scale(k, k * (1 - s.hurt * 0.15));
  c.rotate(Math.sin(time * 5 + s.t) * 0.07);
  const ball = (y, r) => { const g = c.createRadialGradient(-r * 0.35, y - r * 0.4, 2, 0, y, r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#bcd2ea'); c.fillStyle = g; c.beginPath(); c.arc(0, y, r, 0, TAU); c.fill(); };
  c.strokeStyle = '#7a5334'; c.lineWidth = 2.4; c.lineCap = 'round';
  const arm = s.kind === 'thrower' ? -14 : -4;
  c.beginPath(); c.moveTo(-12, -20); c.lineTo(-23, -24 + arm * 0.4); c.moveTo(12, -20); c.lineTo(23, -24 + arm); c.stroke();
  ball(-11, 14); ball(-31, 10.5);
  oval(c, 0, -12, 1.6, 1.6, '#39415a'); oval(c, 0, -18, 1.6, 1.6, '#39415a');
  oval(c, -3.8, -34, 1.9, 2.3, '#2b2433'); oval(c, 3.8, -34, 1.9, 2.3, '#2b2433');
  c.strokeStyle = '#2b2433'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(-7, -38.5); c.lineTo(-2, -36.8); c.moveTo(7, -38.5); c.lineTo(2, -36.8); c.stroke();
  c.fillStyle = '#f5842a'; c.beginPath(); c.moveTo(-1.5, -32); c.lineTo(9, -29.4); c.lineTo(-1.5, -28); c.fill();
  if (s.kind === 'quick') { c.fillStyle = '#e8513f'; c.beginPath(); c.ellipse(0, -38, 10.5, 9, 0, Math.PI, TAU); c.fill(); oval(c, 0, -48, 3.4, 3.4, '#fff'); }
  if (s.kind === 'big') { oval(c, 0, -40, 13, 3.6, '#2b3048'); c.fillStyle = '#39415f'; c.fillRect(-8, -56, 16, 16); c.fillStyle = '#e8513f'; c.fillRect(-8, -45, 16, 4); }
  if (s.kind === 'thrower') { c.fillStyle = '#8b5bd0'; c.beginPath(); c.roundRect(-10, -24.5, 20, 5, 2.5); c.fill(); c.translate(23, -44); drawBall(c, 'plain', 6); }
  c.restore();
  if (s.max > 1 && s.hp < s.max) { c.fillStyle = 'rgba(30,45,80,0.5)'; c.fillRect(s.x - 16, s.y - 62 * k, 32, 6); c.fillStyle = '#6ee06e'; c.fillRect(s.x - 15, s.y - 62 * k + 1, (30 * s.hp) / s.max, 4); }
}

export function target(c, t) {
  c.save();
  c.translate(t.x, t.y + 10);
  shadow(c, 0, 0, 15 * t.up, 6);
  c.scale(1, t.up);
  if (t.hit) c.rotate((1 - t.up) * 0.9);
  c.fillStyle = '#9a6d42'; c.fillRect(-3, -26, 6, 26);
  const rings = t.gold ? ['#c98a08', '#ffd23f', '#fff1b0', '#ffd23f'] : ['#b32d24', '#ef4b3e', '#fff', '#ef4b3e'];
  [21, 19.5, 13, 7].forEach((r, i) => oval(c, 0, -40, r, r, rings[i]));
  if (t.gold) star(c, 0, -40, 9, '#c98a08');
  c.restore();
}

export function fish(c, f) {
  const hop = Math.abs(Math.sin(f.t * 5)) * 9;
  c.save();
  c.translate(f.x, f.y);
  shadow(c, 0, 5, 15, 5);
  c.translate(0, -8 - hop);
  c.rotate(Math.sin(f.t * 10) * 0.3);
  c.fillStyle = '#ff8b3d'; c.beginPath(); c.moveTo(9, 0); c.lineTo(20, -8); c.lineTo(20, 8); c.fill();
  oval(c, 0, 0, 14, 8, '#ff9f4f'); oval(c, -1, 2.6, 11, 4.4, '#ffd2a0');
  oval(c, -8, -1.6, 2.4, 2.4, '#fff'); oval(c, -8.4, -1.6, 1.3, 1.3, '#26304c');
  c.strokeStyle = '#e06f22'; c.lineWidth = 1.5; c.beginPath(); c.arc(-3.5, 0, 6, -0.8, 0.8); c.stroke();
  c.restore();
}

const MARKS = { swift: '👟', fortify: '🧱', heavy: '💪', shield: '🛡️' };
export function power(c, u) {
  const bob = Math.sin(u.t * 3.4) * 3, ending = u.t > 12.5 && Math.sin(u.t * 16) > 0.2;
  if (ending) return;
  shadow(c, u.x, u.y + 8, 14, 6);
  c.save();
  c.translate(u.x, u.y - 14 + bob);
  const g = c.createRadialGradient(-5, -7, 2, 0, 0, 19); g.addColorStop(0, 'rgba(255,255,255,0.98)'); g.addColorStop(1, 'rgba(255,214,90,0.96)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, 18, 0, TAU); c.fill();
  c.strokeStyle = '#a86f00'; c.lineWidth = 2.4; c.stroke();
  if (u.type === 'triple') for (const [x, y] of [[-6, 4], [6, 4], [0, -6]]) { c.save(); c.translate(x, y); drawBall(c, 'plain', 5.4); c.strokeStyle = '#7f9cc0'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, 5.4, 0, TAU); c.stroke(); c.restore(); }
  else { c.font = '19px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#222'; c.fillText(MARKS[u.type], 0, 1.5); }
  c.restore();
}

/** The flag in the middle of the ring, going up as it fills. */
export function hill(c, ring, full, inside, time) {
  c.save();
  c.translate(ring.x, ring.y);
  c.fillStyle = inside ? 'rgba(255,210,63,0.34)' : 'rgba(255,255,255,0.4)';
  c.beginPath(); c.arc(0, 0, ring.r, 0, TAU); c.fill();
  c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,0.95)'; c.setLineDash([16, 11]); c.lineDashOffset = -time * (inside ? 22 : 6); c.stroke(); c.setLineDash([]);
  c.strokeStyle = '#f0a500'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, ring.r, -Math.PI / 2, -Math.PI / 2 + full * TAU); c.stroke();
  c.restore();
}
export function hillFlag(c, ring, full, time) {
  const { x, y } = ring;
  shadow(c, x, y, 9, 4);
  c.strokeStyle = '#8b6a45'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 84); c.stroke();
  oval(c, x, y - 87, 4, 4, '#ffd23f');
  const fy = y - 26 - full * 40, w = Math.sin(time * 4) * 3;
  c.fillStyle = TEAMS[0].flag; c.beginPath(); c.moveTo(x + 2, fy - 14); c.quadraticCurveTo(x + 20, fy - 18 + w, x + 40, fy - 6 + w); c.quadraticCurveTo(x + 20, fy + 12 - w, x + 2, fy + 12); c.fill();
  star(c, x + 14, fy - 2, 7, '#fff');
}

/** A boss: its painting when there is one, a drawn stand-in when there isn't. */
export function boss(c, b, pic, time) {
  const squash = 1 - b.hurt * 0.07, breath = 1 + Math.sin(time * 2.6) * 0.018, gone = b.hp <= 0;
  shadow(c, b.x, b.y + 34, 62 * (1 - b.z / 380), 19 * (1 - b.z / 380), 0.28);
  c.save();
  c.translate(b.x + (b.hurt > 0 ? Math.sin(time * 70) * 3 * b.hurt : 0), b.y + 40 - b.z);
  if (gone) c.rotate(0.5);
  c.rotate((b.lean ?? 0) * 0.07 * Math.sin(time * 5));
  c.scale((2 - squash) * breath, squash * (2 - breath) * (1 + (b.act && !b.act.down ? 0.04 * Math.sin(time * 12) : 0)));
  if (pic) {
    const h = 176, w = (h * pic.naturalWidth) / pic.naturalHeight, k = w > 200 ? 200 / w : 1;
    c.drawImage(pic, (-w * k) / 2, -h * k, w * k, h * k);
  } else {
    const [body, belly, extra] = { walrus: ['#9b7462', '#c9a48d', '#ff8c3a'], yeti: ['#9fd0f2', '#e4f5ff', '#ff8c3a'], blower: ['#d6402f', '#ffe9c4', '#5a6275'], dragon: ['#8fb7f5', '#e3dcff', '#f7c531'] }[b.kind];
    oval(c, -52, -66, 15, 32, body, 0.5); oval(c, 52, -66, 15, 32, body, -0.5);
    oval(c, 0, -56, 56, 58, body); oval(c, 0, -106, 38, 33, body); oval(c, 0, -46, 38, 40, belly);
    for (const e of [-13, 13]) { oval(c, e, -112, 7.5, 9, '#fff'); oval(c, e, -110, 3.8, 4.8, '#23283a'); }
    if (b.kind === 'walrus') { oval(c, -10, -94, 13, 10, belly); oval(c, 10, -94, 13, 10, belly); c.fillStyle = '#fffbe9'; c.beginPath(); c.roundRect(-13, -90, 7, 20, 3); c.roundRect(6, -90, 7, 20, 3); c.fill(); }
    else { c.strokeStyle = '#23283a'; c.lineWidth = 3; c.beginPath(); c.arc(0, -100, 12, 0.3, 2.8); c.stroke(); }
    c.fillStyle = extra; c.beginPath(); c.moveTo(-18, -134); c.lineTo(-20, -154); c.lineTo(-8, -143); c.lineTo(0, -158); c.lineTo(8, -143); c.lineTo(20, -154); c.lineTo(18, -134); c.fill();
  }
  c.restore();
}
