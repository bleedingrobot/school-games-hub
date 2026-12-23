/** Everything on the canvas: the wall and its light, the shadows, the floor, the toys, the lamps and the paper person. */
import { ANSWERS } from './answers.js';
import { NIGHTS } from './rooms.js';
import { HUNG, PIVOT } from './shapes.js';
import { FRIENDS, LAMPS, lightOf } from './things.js';
import { FLOOR, HH, SMAX, TORCH, W, chalkLine, mothAt, toWall } from './world.js';

const ZK = 0.8;
const INK = '#33143f', CREAM = '#fff3e2', GOLD = '#ffc21f', RED = '#d8433f';
/** Each night's paper, pattern and floor, used until its painting has loaded (and for good if there is none). */
const LOOK = [
  { wall: '#f6a27c', line: '#c9604f', floor: ['#a4553f', '#6d2f3c'] }, { wall: '#7cc9c4', line: '#3f8f94', floor: ['#5f8fa0', '#2f4a68'] },
  { wall: '#efc15f', line: '#bd8433', floor: ['#a96a3a', '#653a2c'] }, { wall: '#b79ac9', line: '#7d5f9c', floor: ['#7d5a72', '#40294e'] },
  { wall: '#9ec283', line: '#5f8d55', floor: ['#9a6a40', '#52382f'] }, { wall: '#8fa3dc', line: '#5669b0', floor: ['#5b5f8c', '#2b2a55'] },
];
const COL = { book: '#2f8f8a', ruler: '#ffd35c', tower: '#c98a5a', dino: '#5fae57', duck: '#ffd035', cloud: '#fff3e2', castle: '#c9b4d8', cat: '#e98a3c', stairs: '#e0726a', pyramid: '#e6bf6a', mug: '#5aa9d6', teapot: '#e0567a', boat: '#e4574a', whale: '#4f8fd0', giraffe: '#f0b84a', umbrella: '#e0567a', table: '#b9784a', hat: '#4b3f6f', slide: '#ff8a5a', banana: '#ffd94a', rocket: '#e8e2f0', kite: '#e8564a', wheel: '#6fb7a8', yoyo: '#8a4bd8', crab: '#e8523c', train: '#3f7fc0', moon: '#ffe27a' };

let g, cv, VW = 0, VH = 0, back = null, backFor = '';
export const view = { K: 1, X0: 0, Y0: 0 };
export const X = (x) => view.X0 + x * view.K, Y = (y) => view.Y0 - y * view.K, FY = (z) => view.Y0 + z * ZK * view.K;
const pics = {};
function pic(night) {
  const id = NIGHTS[night].id;
  if (!pics[id]) { const im = new Image(); pics[id] = im; im.onload = () => { im.ok = true; backFor = ''; }; im.src = `art/walls/${id}.webp`; }
  return pics[id].ok ? pics[id] : null;
}

export function setup(canvas) { cv = canvas; g = cv.getContext('2d'); size(); addEventListener('resize', size); }
export function size() {
  const r = Math.min(devicePixelRatio || 1, 2);
  VW = innerWidth; VH = innerHeight; cv.width = VW * r; cv.height = VH * r;
  const tall = VH > VW * 1.1, pad = tall ? 108 : 6, top = tall ? 128 : 0;
  const K = Math.min(VW / W, (VH - pad - top) / ((tall ? 480 : 500) + FLOOR * ZK));
  view.K = K; view.X0 = (VW - W * K) / 2; view.Y0 = VH - pad - FLOOR * ZK * K;
  if (tall) view.Y0 -= Math.max(0, (view.Y0 - top - 520 * K) * 0.35);
  document.body.classList.toggle('tall', tall);
  document.body.classList.toggle('sides', !tall && view.X0 >= 165);
  document.body.style.setProperty('--side', `${Math.max(0, view.X0)}px`);
  g.setTransform(r, 0, 0, r, 0, 0);
  backFor = '';
}

const path = (c, pts) => { c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };

/** The wall and floor don't change while a room is played, so they are painted once. */
function paintBack(night) {
  const im = pic(night), key = `${night} ${VW} ${VH} ${!!im}`;
  if (back && backFor === key) return;
  backFor = key;
  const r = Math.min(devicePixelRatio || 1, 2), L = LOOK[night], K = view.K, y0 = view.Y0;
  back ??= document.createElement('canvas');
  back.width = VW * r; back.height = VH * r;
  const c = back.getContext('2d'); c.scale(r, r);
  c.fillStyle = L.wall; c.fillRect(0, 0, VW, y0);
  if (im) {
    const k = Math.max(VW / im.width, y0 / im.height), w = im.width * k, h = im.height * k;
    c.drawImage(im, (VW - w) / 2, y0 - h, w, h);
  } else {
    const st = 80 * K; c.strokeStyle = L.line; c.globalAlpha = 0.35; c.lineWidth = 1.6 * K;
    for (let x = (view.X0 % st) - st; x < VW + st; x += st) for (let y = y0 - 40 * K, n = 0; y > -st; y -= 70 * K, n++) {
      const a = x + ((n % 2) * st) / 2;
      c.beginPath(); c.moveTo(a, y + 18 * K); c.quadraticCurveTo(a - 15 * K, y, a, y - 18 * K); c.quadraticCurveTo(a + 15 * K, y, a, y + 18 * K); c.moveTo(a, y + 24 * K); c.lineTo(a, y - 10 * K); c.stroke();
    }
    c.globalAlpha = 1;
  }
  c.fillStyle = CREAM; c.fillRect(0, y0, VW, 9 * K); c.fillStyle = '#0003'; c.fillRect(0, y0 + 9 * K, VW, 4 * K);
  const f = c.createLinearGradient(0, y0, 0, FY(FLOOR)); f.addColorStop(0, L.floor[0]); f.addColorStop(1, L.floor[1]);
  c.fillStyle = f; c.fillRect(0, y0 + 12 * K, VW, VH);
  c.strokeStyle = '#2a103033'; c.lineWidth = 2 * K;
  for (let z = 60; z < FLOOR + 400; z += 52) { c.beginPath(); c.moveTo(0, FY(z)); c.lineTo(VW, FY(z)); c.stroke(); }
}

function wallLight(w, lamp) {
  const K = view.K, y0 = view.Y0, C = lightOf(lamp, w.t);
  g.save(); g.globalCompositeOperation = 'multiply';
  // The light is brightest behind the lamps; two lamps share the middle.
  const lx = X(w.lamps.reduce((n, l) => n + l[0], 0) / w.lamps.length), z = Math.max(...w.lamps.map((l) => l[1]));
  const far = (340 + z * 1.2 + (w.lamps.length > 1 ? 160 : 0)) * K * 1.4, a = g.createRadialGradient(lx, Y(70), 0, lx, Y(70), far);
  a.addColorStop(0, C[0]); a.addColorStop(0.35, C[1]); a.addColorStop(0.72, C[2]); a.addColorStop(1, C[3]);
  g.fillStyle = a; g.fillRect(0, 0, VW, y0); g.restore();
}
function shadows(w) {
  const K = view.K, T = w.torch;
  g.save(); g.beginPath(); g.rect(0, 0, VW, view.Y0);
  if (T) {
    const tx = X(T[0]), ty = Y(T[1]);
    g.save(); g.fillStyle = '#a8ecf4'; g.globalAlpha = 0.6; g.beginPath(); g.arc(tx, ty, TORCH * K, 0, 7); g.fill(); g.restore();
    g.beginPath(); g.rect(0, 0, VW, view.Y0); g.moveTo(tx + TORCH * K, ty); g.arc(tx, ty, TORCH * K, 0, Math.PI * 2, true); g.clip('evenodd');
  } else g.clip();
  g.lineJoin = 'round';
  for (const c of w.casts) {
    if (!c.on) continue;
    path(g, c.t.poly.map(([u, v]) => { const q = toWall(w, c, u, v); return [X(q[0]), Y(q[1])]; }));
    g.globalAlpha = Math.min(1, (SMAX - c.s) * 3 + 0.25);
    g.strokeStyle = '#33143f44'; g.lineWidth = (2 + c.s * 2) * K; g.stroke();
    g.fillStyle = c.l ? '#3d1a5c' : INK; g.fill();
  }
  g.restore();
  if (T) { g.strokeStyle = '#e4fbff'; g.lineWidth = 3 * K; g.beginPath(); g.arc(X(T[0]), Y(T[1]), TORCH * K, 0, 7); g.stroke(); }
}
function star(x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.48 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.closePath(); g.lineJoin = 'round'; g.lineWidth = r * 0.34; g.strokeStyle = CREAM; g.stroke(); g.fillStyle = GOLD; g.fill();
}
function things(w, now) {
  const K = view.K, R = w.R;
  if (R.chalk) {
    path(g, chalkLine(w).map((q) => [X(q[0]), Y(q[1])]));
    g.setLineDash(w.chalked ? [] : [7 * K, 6 * K]); g.lineWidth = 3.4 * K; g.strokeStyle = w.chalked ? GOLD : '#fffdf6dd'; g.stroke(); g.setLineDash([]);
  }
  for (const [a, b, h] of R.shelves) {
    g.fillStyle = '#6b2f2a'; g.fillRect(X(a), Y(h), (b - a) * K, 12 * K); g.fillStyle = '#ffcf8f'; g.fillRect(X(a), Y(h), (b - a) * K, 4 * K);
    g.fillStyle = '#6b2f2a'; for (const q of [a + 20, b - 20]) { path(g, [[X(q - 5), Y(h - 12)], [X(q + 5), Y(h - 12)], [X(q), Y(h - 28)]]); g.fill(); }
  }
  const x = X(R.door[0]), y = Y(R.door[1]);
  const arch = (r) => { g.beginPath(); g.moveTo(x - r * K, y); g.lineTo(x - r * K, y - 41 * K); g.arc(x, y - 41 * K, r * K, Math.PI, 0); g.lineTo(x + r * K, y); g.fill(); };
  g.fillStyle = CREAM; arch(21);
  if (w.won) { g.fillStyle = '#ffe9a8'; arch(16); g.fillStyle = RED; g.fillRect(x - 21 * K, y - 48 * K, 7 * K, 48 * K); }
  else {
    g.fillStyle = w.key ? RED : '#8c7c92'; arch(16);
    g.fillStyle = GOLD; g.beginPath(); g.arc(x + 9 * K, y - 24 * K, 3 * K, 0, 7); g.fill();
    if (!w.key) { g.fillStyle = INK; g.beginPath(); g.arc(x, y - 32 * K, 5 * K, 0, 7); g.fill(); path(g, [[x - 3 * K, y - 32 * K], [x + 3 * K, y - 32 * K], [x + 5 * K, y - 17 * K], [x - 5 * K, y - 17 * K]]); g.fill(); }
  }
  const float = Math.sin(now * 2.5) * 4;
  if (!w.star) star(X(R.star[0]), Y(R.star[1] + float), 15 * K);
  if (!w.key) {
    const kx = X(R.key[0]), ky = Y(R.key[1] + float);
    for (const [c, l] of [[CREAM, 9], [GOLD, 5]]) { g.strokeStyle = c; g.lineWidth = l * K; g.lineCap = 'round'; g.beginPath(); g.arc(kx - 9 * K, ky, 7 * K, 0, 7); g.moveTo(kx - 2 * K, ky); g.lineTo(kx + 16 * K, ky); g.moveTo(kx + 10 * K, ky); g.lineTo(kx + 10 * K, ky + 7 * K); g.moveTo(kx + 16 * K, ky); g.lineTo(kx + 16 * K, ky + 7 * K); g.stroke(); }
  }
  for (const m of R.moths ?? []) {
    const q = mothAt(m, w.t), mx = X(q[0]), my = Y(q[1]), f = Math.abs(Math.sin(now * 14)) * 9 + 6;
    g.fillStyle = CREAM; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(mx + s * f * 0.9 * K, my - 4 * K, f * K, 13 * K, s * 0.5, 0, 7); g.fill(); }
    g.fillStyle = '#b98b6a'; for (const s of [-1, 1]) { g.beginPath(); g.arc(mx + s * f * 0.9 * K, my - 6 * K, 3.4 * K, 0, 7); g.fill(); }
    g.fillStyle = INK; g.beginPath(); g.ellipse(mx, my, 4 * K, 11 * K, 0, 0, 7); g.fill();
  }
}
function water(now) {
  const K = view.K, wave = (x) => Y(17 + Math.sin(x / K / 26 + now * 2) * 4);
  g.beginPath(); g.moveTo(0, view.Y0); for (let x = 0; x <= VW + 8; x += 8) g.lineTo(x, wave(x)); g.lineTo(VW, view.Y0); g.fillStyle = '#3f9fc4e0'; g.fill();
  g.beginPath(); for (let x = 0; x <= VW + 8; x += 8) g.lineTo(x, wave(x)); g.strokeStyle = '#d6f5f7'; g.lineWidth = 2.5 * K; g.stroke();
}

// ---- The toys on the floor
function toy(w, t, now) {
  const K = view.K, d = t.def, k = d.size ?? 1, f = d.flip ? -1 : 1, bx = X(t.x), by = FY(d.z);
  const [u0, , u1] = [Math.min(...t.poly.map((q) => q[0])), 0, Math.max(...t.poly.map((q) => q[0]))];
  g.fillStyle = '#2a103055'; g.beginPath(); g.ellipse(bx + ((u0 + u1) / 2) * K, by, ((u1 - u0) / 2) * 0.96 * K, 7 * K, 0, 0, 7); g.fill();
  if (HUNG.has(d.k)) { g.strokeStyle = '#ffffff88'; g.lineWidth = 5 * K; for (const u of d.k === 'ruler' || d.k === 'banana' ? [-30, 30] : [0]) { g.beginPath(); g.moveTo(bx + u * k * K, by); g.lineTo(bx + u * k * K, by - (60 * k + (d.lift ?? 0)) * K); g.stroke(); } }
  g.save();
  g.translate(bx, by - ((d.lift ?? 0) + t.up) * K); g.scale(f * k * K, -k * K);
  if (d.spin) { g.translate(0, PIVOT); g.rotate(f * t.turn); g.translate(0, -PIVOT); }
  const base = f === 1 && k === 1 && !d.lift ? t.poly : t.poly.map(([u, v]) => [(u / k) * f, (v - (d.lift ?? 0)) / k]);
  path(g, base); g.fillStyle = COL[d.k]; g.fill();
  g.save(); g.clip();
  g.fillStyle = '#ffffff33'; g.beginPath(); g.ellipse(-22, 96, 70, 46, 0, 0, 7); g.fill();
  g.fillStyle = '#33143f2e'; g.beginPath(); g.ellipse(50, -8, 90, 34, -0.3, 0, 7); g.fill();
  details(d.k);
  g.restore();
  path(g, base); g.strokeStyle = '#33143f66'; g.lineWidth = 1.6; g.stroke();
  g.restore();
  if (d.drag) {
    const a = 6 + Math.sin(now * 4) * 2;
    g.fillStyle = CREAM; g.strokeStyle = INK; g.lineWidth = 2 * K;
    for (const s of [-1, 1]) { const ax = bx + (s < 0 ? u0 - a : u1 + a) * K, ay = by - 12 * K; path(g, [[ax, ay - 11 * K], [ax + s * 15 * K, ay], [ax, ay + 11 * K]]); g.stroke(); g.fill(); }
  }
}
const dot = (u, v, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(u, v, r, 0, 7); g.fill(); };
const bar = (u, v, w, h, c) => { g.fillStyle = c; g.fillRect(u, v, w, h); };
const line = (pts, c, l = 3) => { g.strokeStyle = c; g.lineWidth = l; g.lineCap = 'round'; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); };
const eye = (u, v, r = 2.8) => { dot(u, v, r, '#24102f'); dot(u - r * 0.3, v + r * 0.35, r * 0.35, '#fff'); };
function details(k) {
  if (k === 'book') { bar(-32, 34, 64, 6, CREAM); line([[-32, 37], [32, 37]], '#cdbba6', 1); bar(-18, 13, 36, 13, '#ffd35c'); }
  else if (k === 'ruler') for (let u = -50; u <= 50; u += 5) bar(u, 78, 1.2, u % 10 ? -3 : -5, '#6b2f2a');
  else if (k === 'tower') for (let v = 0; v < 104; v += 13) { bar(-13, v, 26, 1.6, '#8f5a38'); bar(v % 26 ? -5 : 4, v, 1.6, 13, '#8f5a38'); }
  else if (k === 'dino') { eye(60, 86); for (const [u, v] of [[-20, 32], [0, 38], [14, 30], [-4, 26], [-42, 16]]) dot(u, v, 4, '#3d8a49'); line([[62, 79], [68, 80]], '#2c6a38', 1.6); }
  else if (k === 'duck') { eye(22, 43); g.fillStyle = '#ee7b30'; path(g, [[33, 45], [46, 38], [33, 33]]); g.fill(); g.strokeStyle = '#d99a1a'; g.lineWidth = 3; g.beginPath(); g.arc(-8, 20, 11, 3.4, 6); g.stroke(); }
  else if (k === 'castle') { for (const u of [-54, -8, 38]) { bar(u, 66, 13, 20, '#5a3a6e'); } g.fillStyle = '#5a3a6e'; g.beginPath(); g.moveTo(-15, 0); g.lineTo(-15, 26); g.arc(0, 26, 15, Math.PI, 0, true); g.lineTo(15, 0); g.fill(); for (const v of [20, 50, 94]) line([[-76, v], [-20, v]], '#a58fba', 1.4); }
  else if (k === 'cat') { eye(43, 42, 2.4); eye(54, 42, 2.4); dot(49, 37, 2, RED); for (const u of [-24, -10, 4]) line([[u, 40], [u - 2, 27]], '#b85f22', 4); }
  else if (k === 'stairs') { ['#e0726a', '#f2b45c', '#6fb7a8', '#6a8fd0'].forEach((c, i) => { bar(-48 + i * 24, 0, 24, 78, c); line([[-48 + i * 24, 0], [-48 + i * 24, 78]], '#33143f55', 1.4); }); }
  else if (k === 'pyramid') { for (const v of [20, 42]) line([[-54, v], [54, v]], '#a87f34', 1.6); for (const u of [-34, -10, 14, 36]) line([[u, 0], [u, 20]], '#a87f34', 1.4); for (const u of [-20, 4, 22]) line([[u, 20], [u, 42]], '#a87f34', 1.4); }
  else if (k === 'mug') { bar(-28, 20, 50, 9, CREAM); dot(29, 24, 6, '#2f6f98'); }
  else if (k === 'teapot') { for (const u of [-12, 0, 12]) dot(u, 24, 4, CREAM); line([[-22, 44], [22, 44]], '#a83256', 2); dot(40, 24, 5, '#8f2a4a'); }
  else if (k === 'boat') { bar(-60, 0, 120, 7, '#8f2f2a'); g.fillStyle = CREAM; path(g, [[4, 24], [40, 26], [4, 78]]); g.fill(); bar(-2, 18, 5, 60, '#7a4a2a'); for (const u of [-24, 0, 24]) dot(u, 11, 2.6, CREAM); }
  else if (k === 'whale') { eye(38, 24); line([[44, 12], [54, 15]], '#245a90', 2); g.fillStyle = '#cfe6fa'; g.beginPath(); g.ellipse(18, 0, 34, 9, 0, 0, 7); g.fill(); }
  else if (k === 'giraffe') { eye(32, 104, 2.2); for (const [u, v] of [[-18, 40], [-2, 42], [14, 60], [20, 78], [-10, 34]]) dot(u, v, 5, '#b9762a'); }
  else if (k === 'umbrella') { for (const [u, c] of [[-50, '#ffd35c'], [-16, '#fff3e2'], [16, '#ffd35c']]) { g.fillStyle = c; path(g, [[0, 92], [u, 58], [u + 17, 58]]); g.fill(); } bar(-4, 0, 8, 62, '#7a4a2a'); }
  else if (k === 'table') { line([[-50, 47], [50, 47]], '#7d4a2a', 1.6); bar(-42, 0, 84, 4, '#7d4a2a55'); }
  else if (k === 'hat') { bar(-30, 9, 60, 9, RED); }
  else if (k === 'slide') { line([[-58, 5], [40, 67]], '#ffd35c', 4); for (const v of [14, 28, 42, 54]) line([[52, v], [60, v]], CREAM, 2.4); }
  else if (k === 'banana') { line([[-44, 82], [-28, 71], [0, 63], [28, 71], [44, 82]], '#d9a92a', 2.4); dot(-50, 88, 5, '#7a5a2a'); dot(50, 88, 5, '#7a5a2a'); }
  else if (k === 'rocket') { dot(0, 48, 7, '#4f8fd0'); g.fillStyle = RED; path(g, [[-15, 58], [0, 92], [15, 58]]); g.fill(); path(g, [[-24, 0], [-15, 18], [-15, 0]]); g.fill(); path(g, [[24, 0], [15, 18], [15, 0]]); g.fill(); }
  else if (k === 'kite') { g.fillStyle = '#ffd35c'; path(g, [[0, 40], [0, 98], [34, 74]]); g.fill(); line([[-34, 74], [34, 74]], INK, 1.6); line([[0, 40], [0, 98]], INK, 1.6); }
  else if (k === 'wheel') { for (const [u, v] of [[0, 100], [0, 20], [-40, 60], [40, 60]]) dot(u, v, 5, '#ffd35c'); dot(0, 60, 9, RED); dot(0, 60, 4, CREAM); }
  else if (k === 'yoyo') { dot(0, 60, 15, '#ffd35c'); dot(0, 60, 7, RED); }
  else if (k === 'crab') { eye(-10, 24); eye(10, 24); line([[-8, 14], [0, 10], [8, 14]], '#8f241a', 2.2); }
  else if (k === 'train') { bar(-54, 26, 20, 12, '#cfefff'); bar(-62, 8, 118, 4, '#ffd35c'); for (const u of [-46, -16, 10, 38]) { dot(u, 5, 8, '#24304f'); dot(u, 5, 3, '#ffd35c'); } bar(10, 38, 18, 5, RED); }
  else if (k === 'moon') { dot(-17, 60, 4, '#e0b63f'); dot(-20, 82, 3, '#e0b63f'); eye(-14, 72, 2.4); }
}

function lampAt(x, y, k, body, dim) {
  g.fillStyle = '#ffe9b055'; g.beginPath(); g.arc(x, y - 17 * k, 28 * k, 0, 7); g.fill();
  g.fillStyle = '#fffbe6'; g.beginPath(); g.arc(x, y - 17 * k, 14 * k, 0, 7); g.fill();
  const c = dim ? '#8c7c92' : body;
  g.fillStyle = c; path(g, [[x - 17 * k, y + 3 * k], [x - 11 * k, y - 9 * k], [x + 11 * k, y - 9 * k], [x + 17 * k, y + 3 * k]]); g.fill();
  g.strokeStyle = c; g.lineWidth = 3.4 * k; g.beginPath(); g.arc(x, y - 17 * k, 19 * k, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
}
/** Where a handle is on the screen, for picking the nearest to a finger. */
export function handleAt(h) { return h.kind === 'torch' ? [X(h.at[0]), Y(h.at[1])] : [X(h.at[0]), FY(h.at[1]) - 18 * view.K]; }

function lamps(w, lamp, now, hot) {
  const body = LAMPS.find((l) => l.id === lamp)?.body ?? RED, K = view.K * 1.4;
  w.lamps.forEach((l, i) => {
    const x = X(l[0]), y = FY(l[1]);
    if (w.R.swing) { g.strokeStyle = '#24102f99'; g.lineWidth = 3 * view.K; g.beginPath(); g.moveTo(X(w.R.lamps[0][0]), 0); g.lineTo(x, y - 34 * K); g.stroke(); }
    if (!w.R.fixed && (hot === undefined ? !w.moves : w.handles[hot]?.i === i && w.handles[hot].kind === 'lamp')) { g.strokeStyle = CREAM; g.lineWidth = 3 * view.K; g.beginPath(); g.arc(x, y - 14 * K, (24 + Math.sin(now * 4) * 2) * K, 0, 7); g.stroke(); }
    lampAt(x, y, K, i ? '#8a4bd8' : body, w.R.fixed);
  });
}
/** The bright idea: ghost lamps, numbered in the order to go. */
function hints(w, now) {
  const A = ANSWERS[w.room - 1];
  if (!A) return;
  const K = view.K, moves = A.steps.filter((s) => s[0] === 'move'), fx = (x) => (w.R.mirrored ? W - x : x);
  g.save(); g.globalAlpha = 0.72 + Math.sin(now * 5) * 0.22;
  moves.forEach((m, i) => {
    const h = w.handles[m[1]], kind = h.kind, x = X(fx(kind === 'lamp' && w.R.swing ? w.R.lamps[0][0] : m[2])), y = kind === 'torch' ? Y(m[3]) : FY(kind === 'toy' ? h.at[1] : m[3]);
    g.strokeStyle = '#fff36a'; g.lineWidth = 3.5 * K; g.setLineDash([8 * K, 6 * K]); g.beginPath(); g.arc(x, y - (kind === 'torch' ? 0 : 22 * K), 25 * K, 0, 7); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#fff36a'; g.beginPath(); g.arc(x + 20 * K, y - 42 * K, 12 * K, 0, 7); g.fill();
    g.fillStyle = INK; g.font = `800 ${17 * K}px Grandstander, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), x + 20 * K, y - 41 * K);
  });
  g.restore();
}

// ---- The paper people (feet at 0,0, facing right). Also drawn on the Friends page.
export function paper(c, F, o = {}) {
  const s = Math.sin((o.step ?? 0) * 1.4) * 6, air = o.air, wind = Math.sin((o.now ?? 0) * 7) * 3;
  c.lineJoin = c.lineCap = 'round';
  const legs = () => { c.beginPath(); c.moveTo(-4, -14); c.lineTo(air ? -9 : -4 - s, -2); c.moveTo(4, -14); c.lineTo(air ? 8 : 4 + s, -2); c.stroke(); };
  const body = () => path(c, [[-10, -12], [-6, -28], [6, -28], [10, -12]]);
  const heads = {
    plain: [[-10, -29], [-9, -45], [5, -47], [11, -42], [10, -29]], fox: [[-10, -30], [-11, -48], [-5, -42], [4, -42], [9, -49], [11, -38], [17, -33], [9, -28]],
    cat: [[-10, -29], [-11, -49], [-5, -43], [5, -43], [10, -50], [12, -30]], kiwi: [[-9, -29], [-11, -38], [-5, -46], [5, -45], [10, -38], [26, -30], [10, -31], [8, -28]],
    robot: [[-11, -29], [-11, -45], [-2, -45], [-2, -50], [3, -50], [3, -45], [12, -45], [12, -29]], ninja: [[-10, -29], [-12, -38], [-7, -47], [6, -47], [12, -38], [10, -29]],
    space: [[-9, -28], [-13, -35], [-12, -44], [-4, -50], [6, -50], [13, -43], [13, -34], [9, -28]],
  };
  const head = () => path(c, heads[F.head]);
  c.strokeStyle = INK; c.lineWidth = 8; legs(); c.lineWidth = 5; body(); c.stroke(); head(); c.stroke();
  c.strokeStyle = F.paper; c.lineWidth = 4; legs(); c.fillStyle = F.paper; body(); c.fill(); head(); c.fill();
  c.fillStyle = F.shade; path(c, [[0, -28], [-10, -12], [0, -12]]); c.fill();
  if (F.head === 'plain') { path(c, [[5, -47], [11, -42], [4, -41]]); c.fill(); }
  if (F.head === 'fox') { c.fillStyle = CREAM; path(c, [[17, -33], [9, -28], [0, -29], [8, -35]]); c.fill(); }
  if (F.head === 'ninja') { c.fillStyle = CREAM; path(c, [[-6, -41], [12, -41], [12, -34], [-6, -34]]); c.fill(); }
  if (F.head === 'space') { c.fillStyle = '#26306b'; path(c, [[-5, -44], [9, -44], [10, -33], [-6, -33]]); c.fill(); }
  c.fillStyle = F.scarf; c.fillRect(-9, -31, 18, 5); const up = wind - (air ? 6 : 0); path(c, [[-7, -31], [-20, -30 + up], [-18, -24 + up], [-7, -26]]); c.fill();
  c.fillStyle = F.head === 'space' ? '#fff' : INK; for (const u of [1, 7]) { c.beginPath(); c.arc(u, -38, 1.9, 0, 7); c.fill(); }
}
function person(w, friend, now) {
  const p = w.p, K = view.K, pop = 1 - p.pop * 0.6;
  if (w.moon > 0 && (w.moon > 3 || Math.sin(now * 14) > 0)) { g.fillStyle = '#fff6b866'; g.beginPath(); g.arc(X(p.x), Y(p.y + HH / 2), 38 * K, 0, 7); g.fill(); }
  g.save(); g.translate(X(p.x), Y(p.y)); g.scale(p.face * K * pop, K * pop);
  paper(g, FRIENDS.find((f) => f.id === friend) ?? FRIENDS[0], { step: p.step, air: p.vy > 30 || p.air > 0.1, now });
  g.restore();
}

/** o: { night, lamp, friend, now, hint, hot (the handle being dragged), sparks } */
export function draw(w, o) {
  const K = view.K;
  paintBack(o.night);
  g.globalAlpha = 1; g.drawImage(back, 0, 0, VW, VH);
  wallLight(w, o.lamp); shadows(w); things(w, o.now);
  if (w.R.wet) water(o.now);
  person(w, o.friend, o.now);
  for (const s of o.sparks) { g.globalAlpha = Math.min(1, s.t * 3); g.fillStyle = s.c; g.fillRect(X(s.x), Y(s.y), 6 * K, 6 * K); }
  g.globalAlpha = 1;
  g.save(); g.beginPath(); g.rect(0, view.Y0 + 12 * K, VW, VH); g.clip();
  g.fillStyle = '#2a103055'; g.fillRect(0, 0, VW, VH);
  for (const l of w.lamps) {
    const x = X(l[0]), y = FY(l[1]), a = g.createRadialGradient(x, y, 0, x, y, 230 * K); a.addColorStop(0, '#ffe2a6cc'); a.addColorStop(1, '#ffb96a00');
    g.save(); g.translate(0, y * 0.5); g.scale(1, 0.5); g.fillStyle = a; g.fillRect(0, -VH, VW, VH * 4); g.restore();
  }
  g.restore();
  const all = [...w.toys.map((t) => [t.def.z, () => toy(w, t, o.now)]), [Math.min(...w.lamps.map((l) => l[1])), () => lamps(w, o.lamp, o.now, o.hot)]].sort((a, b) => a[0] - b[0]);
  for (const a of all) a[1]();
  if (o.hint) hints(w, o.now);
  if (view.X0 > 1) { // the room ends here
    for (const [x, d] of [[view.X0, -1], [view.X0 + W * K, 1]]) {
      g.fillStyle = '#24102fd9'; g.fillRect(d < 0 ? 0 : x, 0, view.X0 + 1, VH);
      g.fillStyle = '#7a3a4e'; g.fillRect(d < 0 ? x - 7 * K : x, 0, 7 * K, VH);
    }
  }
}
