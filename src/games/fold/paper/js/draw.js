/** Everything on the canvas: the desk, the sheet and what is on each side of it, the flaps, and the origami friend. */
import { ANSWERS } from './answers.js';
import { picture } from './pictures.js';
import { BOOKS } from './rooms.js';
import { FRIENDS, PAPERS } from './things.js';
import { CORNERS, H, HH, W, bugAt, flip, part } from './world.js';

const NAVY = '#17324d', CREAM = '#fffdf5', GOLD = '#ffb300', RED = '#d63a2f';
/** Each book's paper, its lines, its ink, and the colour and ink of the back. desk: used until its painting has loaded. */
const LOOK = {
  maths: { front: '#fffdf5', line: '#bfe0ee', ink: '#2f5fc4', edge: '#1c3f8c', back: '#ffd84d', mark: '#f2c232', bink: '#a3275c', desk: ['#13808a', '#0f737d', '#0b5f69'] },
  comic: { front: '#fff4dc', line: '#ffd9a0', ink: '#3b3458', edge: '#1d1833', back: '#6fd0f0', mark: '#52bbe0', bink: '#1d3d8f', desk: ['#d9643f', '#c95634', '#a84427'] },
  music: { front: '#fbf5ff', line: '#d3bfe8', ink: '#6a3fb8', edge: '#432482', back: '#ffb0cb', mark: '#f893b6', bink: '#8f1f5a', desk: ['#7a4a35', '#6e412e', '#57321f'] },
  map: { front: '#f5e2b8', line: '#dcbf85', ink: '#7d5230', edge: '#52331a', back: '#8fd6ac', mark: '#74c294', bink: '#1b6447', desk: ['#2b6a8f', '#25607f', '#1b4c66'] },
  stars: { front: '#212a5c', line: '#3a4688', ink: '#8fb4ff', edge: '#5c84e0', back: '#ffc06a', mark: '#f7aa48', bink: '#8a3a12', desk: ['#4a3a78', '#40316b', '#302352'] },
  origami: { front: '#fff3f0', line: '#f6cfc6', ink: '#1f7f80', edge: '#0f5556', back: '#c3a0f5', mark: '#ad85e8', bink: '#4a1f8a', desk: ['#c9a06a', '#bd935d', '#a07a48'] },
};

let g, cv, VW = 0, VH = 0, DPR = 1, back = null, backFor = '';
export const view = { K: 1, X0: 0, Y0: 0 };
export const X = (x) => view.X0 + x * view.K, Y = (y) => view.Y0 - y * view.K;
const pics = {};
function pic(id) {
  if (!pics[id]) { const im = new Image(); pics[id] = im; im.onload = () => { im.ok = true; backFor = ''; }; im.src = `art/desks/${id}.webp`; }
  return pics[id].ok ? pics[id] : null;
}
export function setup(canvas) { cv = canvas; g = cv.getContext('2d'); size(); addEventListener('resize', size); }
export function size() {
  DPR = Math.min(devicePixelRatio || 1, 2);
  VW = innerWidth; VH = innerHeight; cv.width = VW * DPR; cv.height = VH * DPR;
  const tall = VH > VW * 1.05, pad = tall ? 112 : 12, top = tall ? 160 : 12;
  view.K = Math.min((VW - 8) / (W + 24), (VH - pad - top) / (H + 4));
  view.X0 = (VW - W * view.K) / 2; view.Y0 = top + (VH - pad - top + H * view.K) / 2;
  document.body.classList.toggle('tall', tall);
  document.body.classList.toggle('sides', !tall && view.X0 >= 165);
  document.body.style.setProperty('--side', `${Math.max(0, view.X0)}px`);
  backFor = '';
}
const screenUnits = () => g.setTransform(DPR, 0, 0, DPR, 0, 0);
/** From here on, draw in the sheet's own units with y going up. */
const sheetUnits = () => g.setTransform(view.K * DPR, 0, 0, -view.K * DPR, view.X0 * DPR, view.Y0 * DPR);
const path = (c, pts) => { c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };

/** The desk doesn't change while a room is played, so it is painted once. */
function desk(book) {
  const im = pic(book), key = `${book} ${VW} ${VH} ${!!im}`, L = LOOK[book].desk;
  if (backFor !== key) {
    backFor = key; back ??= document.createElement('canvas'); back.width = VW * DPR; back.height = VH * DPR;
    const c = back.getContext('2d'); c.scale(DPR, DPR); c.fillStyle = L[0]; c.fillRect(0, 0, VW, VH);
    if (im) { const k = Math.max(VW / im.width, VH / im.height), w = im.width * k, h = im.height * k; c.drawImage(im, (VW - w) / 2, (VH - h) / 2, w, h); c.fillStyle = '#0a1a2a30'; c.fillRect(0, 0, VW, VH); } else {
      const h = 84 * view.K; c.strokeStyle = L[2]; c.lineWidth = 1.5;
      for (let y = 0, i = 0; y < VH; y += h, i++) { c.fillStyle = L[i % 2]; c.fillRect(0, y, VW, h); const x = (i * 197 + 60) % VW; c.beginPath(); c.moveTo(0, y); c.lineTo(VW, y); c.moveTo(x, y); c.lineTo(x, y + h); c.stroke(); }
    }
  }
  screenUnits(); g.drawImage(back, 0, 0, VW, VH);
}

// ---- What is printed on the paper
function rows(c, w, step, f) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let k = step; k < H; k += step) f(k); g.stroke(); }
function print(book) {
  const L = LOOK[book];
  if (book === 'maths') { rows(L.line, 0.8, 20, (k) => { g.moveTo(0, k); g.lineTo(W, k); if (k < W) { g.moveTo(k, 0); g.lineTo(k, H); } }); } else if (book === 'comic') {
    g.fillStyle = L.line; g.beginPath(); for (let y = 8, i = 0; y < H; y += 14, i++) for (let x = i % 2 ? 7 : 14; x < W; x += 14) { const r = 0.8 + (3 * y) / H; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fill();
  } else if (book === 'music') { rows(L.line, 1, 104, (k) => { for (let j = 0; j < 5; j++) { g.moveTo(0, k - 60 + j * 9); g.lineTo(W, k - 60 + j * 9); } }); } else if (book === 'map') {
    rows(L.line, 1.4, 58, (k) => { for (let x = 0; x <= W; x += 10) { const y = k + Math.sin(x / 38 + k) * 9; if (x) g.lineTo(x, y); else g.moveTo(x, y); } });
    g.strokeStyle = L.line; g.lineWidth = 2; g.beginPath(); for (const r of [26, 20]) { g.moveTo(340 + r, 455); g.arc(340, 455, r, 0, 7); } g.moveTo(340, 420); g.lineTo(340, 490); g.moveTo(305, 455); g.lineTo(375, 455); g.stroke();
  } else if (book === 'stars') {
    g.fillStyle = '#aab8f0'; g.beginPath(); for (let i = 0; i < 90; i++) { const x = (i * 157.3) % W, y = (i * 91.7) % H, r = 0.7 + (i % 5) * 0.35; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fill();
    g.strokeStyle = L.line; g.lineWidth = 1.3; g.beginPath(); for (const s of [[[40, 470], [90, 490], [140, 460], [190, 480], [180, 430]], [[290, 200], [330, 240], [370, 210], [350, 160], [300, 150], [290, 200]], [[60, 230], [100, 260], [150, 240]]]) s.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke();
  } else { rows(L.line, 1.2, 22, (k) => { const n = Math.round(k / 22) % 2; for (let x = n ? 0 : 22; x < W + 22; x += 44) for (const r of [20, 13, 6]) { g.moveTo(x + r, k - 22); g.arc(x, k - 22, r, 0, Math.PI); } }); }
}
/** The back's paper: the book's own, or one from the shop. */
const backOf = (book, paper) => { const P = PAPERS.find((p) => p.id === paper); return P?.back ? P : { id: 'own', back: LOOK[book].back, mark: LOOK[book].mark, ink: LOOK[book].bink }; };
export function pattern(c, P, w = W, h = H) {
  c.fillStyle = P.back; c.fillRect(0, 0, w, h); c.fillStyle = c.strokeStyle = P.mark; c.lineWidth = 1;
  if (P.id === 'own') { c.beginPath(); for (let k = 20; k < Math.max(w, h); k += 20) { c.moveTo(k, 0); c.lineTo(k, h); c.moveTo(0, k); c.lineTo(w, k); } c.stroke(); } else if (P.id === 'dots') { c.beginPath(); for (let y = 12, i = 0; y < h; y += 22, i++) for (let x = i % 2 ? 12 : 26; x < w; x += 28) { c.moveTo(x + 6, y); c.arc(x, y, 6, 0, 7); } c.fill(); } else if (P.id === 'stripes') { c.lineWidth = 9; c.beginPath(); for (let k = -h; k < w; k += 26) { c.moveTo(k, 0); c.lineTo(k + h, h); } c.stroke(); } else if (P.id === 'waves') { c.lineWidth = 3; c.beginPath(); for (let y = 10; y < h; y += 20) for (let x = 0; x <= w; x += 6) { const v = y + Math.sin(x / 9) * 5; if (x) c.lineTo(x, v); else c.moveTo(x, v); } c.stroke(); } else if (P.id === 'stars') { for (let i = 0; i < (w * h) / 1500; i++) { const x = (i * 97.3) % w, y = (i * 61.9) % h; path(c, [0, 1, 2, 3, 4, 5, 6, 7].map((j) => { const r = j % 2 ? 2 : 6, a = (j * Math.PI) / 4; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; })); c.fill(); } } else if (P.id === 'gold') { for (let i = 0; i < (w * h) / 900; i++) { const x = (i * 71.7) % w, y = (i * 43.1) % h; c.globalAlpha = 0.5; path(c, [[x, y], [x + 14, y + 4], [x + 5, y + 13]]); c.fill(); } c.globalAlpha = 1; } else { ['#ff9d9d', '#ffcf8a', '#fff29a', '#b0ecab', '#a5dcff', '#cfb8ff'].forEach((q, i) => { c.fillStyle = q; for (let k = -h + i * 22; k < w; k += 132) { path(c, [[k, 0], [k + 22, 0], [k + 22 + h, h], [k + h, h]]); c.fill(); } }); }
}

function ledge(r, col, edge) {
  const [x0, y0, x1, y1] = r, w = x1 - x0, h = y1 - y0;
  g.fillStyle = col; g.fillRect(x0, y0, w, h);
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  g.strokeStyle = '#ffffff30'; g.lineWidth = 3; g.beginPath(); for (let k = x0 - h; k < x1; k += 13) { g.moveTo(k, y0); g.lineTo(k + h, y1); } g.stroke();
  g.strokeStyle = edge; g.lineWidth = 5; g.strokeRect(x0, y0, w, h); g.restore();
}
const turned = (at, up, f) => { g.save(); g.translate(at[0], at[1]); g.rotate(Math.atan2(up[1], up[0]) - Math.PI / 2); f(); g.restore(); };
function door(won, key, last) {
  const arch = (w, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w, h); g.arc(0, h, w, Math.PI, 0, true); g.lineTo(w, 0); g.fill(); };
  arch(19, 30, NAVY); arch(16, 30, CREAM);
  if (won) { arch(13, 29, '#ffe9a8'); g.fillStyle = RED; g.fillRect(-19, 0, 6, 36); return; }
  const c = !key ? '#8c93a8' : last ? '#ffc21f' : RED;
  arch(13, 29, c); g.strokeStyle = '#0003'; g.lineWidth = 2; g.strokeRect(-6, 24, 12, 9);
  if (key) { g.fillStyle = last ? RED : '#ffd23f'; g.beginPath(); g.arc(7, 18, 2.6, 0, 7); g.fill(); } else { g.fillStyle = NAVY; g.beginPath(); g.arc(0, 17, 4.5, 0, 7); g.fill(); path(g, [[-2.5, 16], [2.5, 16], [4.5, 5], [-4.5, 5]]); g.fill(); }
}
function star(x, y, r) {
  g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.5 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.closePath(); g.lineJoin = 'round'; g.strokeStyle = NAVY; g.lineWidth = r * 0.46; g.stroke(); g.fillStyle = GOLD; g.fill(); g.strokeStyle = '#fff3c0'; g.lineWidth = 1.5; g.stroke();
}
function halfPicture(w, onBack) {
  const P = w.R.pic, C = CORNERS[P.c], d = Math.hypot(C[0] - P.to[0], C[1] - P.to[1]);
  const f = { M: { x: (C[0] + P.to[0]) / 2, y: (C[1] + P.to[1]) / 2, a: (C[0] - P.to[0]) / d, b: (C[1] - P.to[1]) / d } };
  g.save();
  if (onBack) { path(g, part(f, 1)); g.clip(); turnOver(f); } else {
    g.beginPath(); part(f, -1).forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.clip();
    g.beginPath(); g.rect(-900, -900, 2400, 2400); part(f, 1).map((q) => flip(f, ...q)).forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.clip('evenodd');
  }
  g.translate(P.at[0], P.at[1]);
  g.globalAlpha *= w.whole ? 1 : 0.62;
  picture(g, P.kind);
  g.restore();
}
/** Draw the back as if the sheet were flat, and have it land where the fold puts it. */
function turnOver(f) { const { x, y, a, b } = f.M, c = 2 * (x * a + y * b); g.transform(1 - 2 * a * a, -2 * a * b, -2 * a * b, 1 - 2 * b * b, c * a, c * b); }

/** Everything on one side of the sheet. */
function sideOf(w, b, book, P, now) {
  const R = w.R, L = LOOK[book], col = b ? P.ink : L.ink, edge = b ? '#0000004d' : L.edge, here = (o) => (o.side === 'b') === b;
  if (R.pic) halfPicture(w, b);
  for (const r of b ? R.back : R.front) ledge(r, col, edge);
  R.move?.forEach((m, i) => { if (!!m.b === b) { const [x, y] = w.off[i], r = [m.r[0] + x, m.r[1] + y, m.r[2] + x, m.r[3] + y]; ledge(r, col, edge); g.fillStyle = '#fff'; g.beginPath(); for (const q of [r[0] + 12, r[2] - 12]) { g.moveTo(q + 3.4, r[1] + 6); g.arc(q, r[1] + 6, 3.4, 0, 7); } g.fill(); } });
  for (const o of R.pins ?? []) if (here(o)) {
    const [x0, y0, x1, y1] = o.r, n = Math.max(2, Math.round((x1 - x0) / 13)), s = (x1 - x0) / n, foot = o.up[1] > 0 ? y0 : y1, tip = o.up[1] > 0 ? y1 : y0;
    for (let i = 0; i < n; i++) { const x = x0 + i * s; path(g, [[x + 1, foot], [x + s / 2, tip], [x + s - 1, foot]]); g.fillStyle = '#e5484d'; g.fill(); g.strokeStyle = '#7f1d22'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.stroke(); path(g, [[x + s * 0.3, foot + (tip - foot) * 0.3], [x + s / 2, foot + (tip - foot) * 0.85], [x + s / 2, foot + (tip - foot) * 0.3]]); g.fillStyle = '#ffb0a8'; g.fill(); }
  }
  for (const o of R.springs ?? []) if (here(o)) turned(o.at, o.up, () => { g.strokeStyle = NAVY; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); [[-9, 0], [9, 2], [-9, 5], [9, 7]].forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); g.fillStyle = '#2fbf6a'; g.strokeStyle = '#0f6a35'; g.lineWidth = 1.6; g.beginPath(); g.rect(-15, 7, 30, 5); g.fill(); g.stroke(); });
  if (here(R.door)) turned(R.door.at, R.door.up, () => door(w.won, w.key, w.room === 36));
  const float = Math.sin(now * 2.5) * 2.5;
  if (!w.key && here(R.key)) { g.save(); g.translate(R.key.at[0], R.key.at[1] + float); for (const [c, l] of [[NAVY, 9], [GOLD, 4.6]]) { g.strokeStyle = c; g.lineWidth = l; g.lineCap = 'round'; g.beginPath(); g.arc(-8, 0, 6, 0, 7); g.moveTo(-2, 0); g.lineTo(13, 0); g.moveTo(8, 0); g.lineTo(8, -6); g.moveTo(13, 0); g.lineTo(13, -6); g.stroke(); } g.restore(); }
  if (!w.star && here(R.star)) star(R.star.at[0], R.star.at[1] + float, 13);
  for (const o of R.bugs ?? []) if (here(o)) {
    const q = bugAt(o, w.t), n = bugAt(o, w.t + 0.05), s = n[0] >= q[0] ? 1 : -1, k = Math.sin(now * 18) * 2;
    g.save(); g.translate(q[0], q[1]); g.scale(s, 1); g.strokeStyle = NAVY; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); for (const u of [-7, 0, 7]) { g.moveTo(u, -6); g.lineTo(u + k, -14); } g.moveTo(11, 5); g.lineTo(18, 13); g.stroke();
    g.fillStyle = '#33275c'; g.beginPath(); g.arc(11, 0, 8, 0, 7); g.fill(); g.fillStyle = '#9be34a'; g.beginPath(); g.ellipse(-2, 1, 13, 10.5, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#33275c'; for (const [u, v] of [[-7, 4], [1, 6], [-2, -3]]) { g.beginPath(); g.arc(u, v, 2.4, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(13, 2, 3.2, 0, 7); g.fill(); g.fillStyle = NAVY; g.beginPath(); g.arc(14, 2, 1.6, 0, 7); g.fill(); g.restore();
  }
}
const holesIn = (R, f) => { for (const h of R.holes ?? []) { const q = f ? flip(f, h[0], h[1]) : h; g.moveTo(q[0] + h[2], q[1]); g.arc(q[0], q[1], h[2], 0, Math.PI * 2, true); } };
/** Draw only on this piece of paper, and not in its holes (one may hang over the edge). */
function keepTo(pts, R, f) { path(g, pts); g.clip(); if (R.holes) { g.beginPath(); g.rect(-900, -900, 2400, 2400); holesIn(R, f); g.clip('evenodd'); } }
const wash = (c) => { g.fillStyle = c; g.fillRect(-900, -900, 2400, 2400); };
function rims(R, f) { g.strokeStyle = '#6b3a12'; g.lineWidth = 4; for (const h of R.holes ?? []) { if (f && !part(f, 1, [[h[0] - 1, h[1] - 1], [h[0] + 1, h[1] - 1], [h[0], h[1] + 1]]).length) continue; const q = f ? flip(f, h[0], h[1]) : h; g.beginPath(); g.arc(q[0], q[1], h[2] + 1, 0, 7); g.stroke(); } }

function sheet(w, book, P, now, lift) {
  const R = w.R, L = LOOK[book];
  sheetUnits();
  g.setLineDash([7, 7]); g.strokeStyle = '#ffffff66'; g.lineWidth = 1.6; g.strokeRect(0, 0, W, H); g.setLineDash([]);
  let stay = [[0, 0], [W, 0], [W, H], [0, H]];
  for (const f of w.top) if (f.M) stay = part(f, -1, stay);
  if (stay.length > 2) {
    g.save(); g.translate(3, -6); keepTo(stay, R); wash('#0a1a2a66'); g.restore();
    g.save(); keepTo(stay, R); wash(L.front); print(book);
    // The back shows faintly through; dark paper needs it lighter to be seen.
    g.globalAlpha = book === 'stars' ? 0.5 : 0.28; sideOf(w, true, book, book === 'stars' ? { ink: P.back } : P, now); g.globalAlpha = 1; sideOf(w, false, book, P, now); rims(R); g.restore();
  }
  for (const f of w.top) {
    if (!f.M) continue;
    const flap = part(f, 1).map((q) => flip(f, q[0], q[1]));
    if (flap.length < 3) continue;
    const o = 4 + (lift === f ? 9 : 0);
    for (const k of [1, 0.55]) { g.save(); g.translate(o * k * 0.6, -o * k); keepTo(flap, R, f); wash('#0a1a2a30'); g.restore(); }
    g.save(); keepTo(flap, R, f);
    g.save(); turnOver(f); pattern(g, P); g.globalAlpha = 0.06; sideOf(w, false, book, P, now); g.globalAlpha = 1; sideOf(w, true, book, P, now); g.restore();
    const { x, y, a, b } = f.M, s = g.createLinearGradient(x, y, x - a * 70, y - b * 70);
    s.addColorStop(0, '#5a300060'); s.addColorStop(0.12, '#ffffff80'); s.addColorStop(0.35, '#ffffff00'); s.addColorStop(1, '#ffffff00');
    g.fillStyle = s; g.fillRect(-900, -900, 2400, 2400); rims(R, f); g.restore();
    path(g, flap); g.strokeStyle = '#0000003d'; g.lineWidth = 1.5; g.lineJoin = 'round'; g.stroke();
  }
}
/** The corners you can pull. */
function corners(w, P, now, hot, folds) {
  const pu = Math.sin(now * 4);
  for (const f of w.folds) {
    const [x, y] = f.C, s = x ? -1 : 1, v = y ? -1 : 1;
    if (!f.M) {
      if (w.top.some((o) => o.M && part(o, 1, [[x, y], [x + s, y], [x, y + v]]).length)) continue; // under another fold
      const k = 27 + pu * 3;
      path(g, [[x + s * k, y], [x + s * k, y + v * k], [x, y + v * k]]); g.fillStyle = P.back; g.fill(); g.strokeStyle = '#0000004d'; g.lineWidth = 1.5; g.stroke();
      if (!folds || hot === f.i) { g.strokeStyle = RED; g.lineWidth = 3; g.beginPath(); g.arc(x + s * 16, y + v * 16, 30 + pu * 3, 0, 7); g.stroke(); }
    } else { g.fillStyle = w.stuck || f.snapped ? RED : CREAM; g.strokeStyle = NAVY; g.lineWidth = 2.5; g.beginPath(); g.arc(f.at[0] + (w.stuck ? Math.sin(now * 60) * 2 : 0), f.at[1], hot === f.i ? 12 : 9, 0, 7); g.fill(); g.stroke(); }
  }
}
/** Room 1 shows the pull once. */
function showMe(w, now) {
  const C = w.folds[0].C, a = w.R.show, t = (now * 0.55) % 1, at = (k) => [C[0] - 20 + (a[0] - C[0] + 20) * k, C[1] - 16 - Math.sin(k * Math.PI) * 46];
  g.setLineDash([9, 8]); g.strokeStyle = RED; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let k = 0.08; k <= 1; k += 0.04) g.lineTo(...at(k)); g.stroke(); g.setLineDash([]);
  const e = at(1), s = Math.sign(a[0] - C[0]); path(g, [[e[0] + s * 14, e[1] + 2], [e[0] - s * 8, e[1] + 12], [e[0] - s * 5, e[1] - 13]]); g.fillStyle = RED; g.fill(); g.beginPath(); g.arc(...at(t), 9, 0, 7); g.fill();
}
/** Where a corner is on the screen, for picking the nearest to a finger. */
export const handleAt = (f) => [X(f.at[0]), Y(f.at[1])];
/** The bright idea: where to pull the corners, numbered in the order to go. */
function hints(w, now) {
  const A = ANSWERS[w.room - 1];
  if (!A) return;
  const moves = A.steps.filter((s) => s[0] === 'move'), spots = [];
  moves.forEach((m, i) => { const q = [w.R.mirrored ? W - m[2] : m[2], m[3]], o = spots.find((s) => Math.hypot(s.q[0] - q[0], s.q[1] - q[1]) < 14); if (o) o.n.push(i + 1); else spots.push({ q, n: [i + 1] }); });
  g.save(); g.globalAlpha = 0.8 + Math.sin(now * 5) * 0.18;
  for (const s of spots) {
    const x = Math.max(8, Math.min(W - 8, s.q[0])), y = Math.max(8, Math.min(H - 8, s.q[1])), text = s.n.join(' '), r = 14 + (s.n.length - 1) * 5;
    g.strokeStyle = NAVY; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 21, 0, 7); g.stroke(); g.strokeStyle = '#fff36a'; g.lineWidth = 3; g.stroke();
    const tx = Math.max(r, Math.min(W - r, x + (x > W / 2 ? -34 : 34)));
    g.fillStyle = '#fff36a'; g.strokeStyle = NAVY; g.lineWidth = 2; g.beginPath(); g.ellipse(tx, y, r, 14, 0, 0, 7); g.fill(); g.stroke();
    g.save(); g.translate(tx, y); g.scale(1, -1); g.fillStyle = NAVY; g.font = '800 19px Grandstander, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 1); g.restore();
  }
  g.restore();
}

// ---- The origami friends (feet at 0,0, facing right, y up). Also drawn on the Friends page.
export function paper(c, F, o = {}) {
  const st = (o.step ?? 0) * 1.5, s = Math.sin(st) * 4, wag = Math.sin((o.now ?? 0) * 5) * 2 + (o.air ? 5 : 0), { a, b, c: l, d } = F;
  const legs4 = [[[[-8, 9], [-6 - s, 0], [-2 - s, 0], [-3, 10]], b], [[[6, 9], [5 + s, 0], [9 + s, 0], [10, 11]], b]];
  const legs4b = [[[[-10, 9], [-9 + s, 0], [-5 + s, 0], [-4, 9]], a], [[[4, 9], [4 - s, 0], [8 - s, 0], [10, 9]], a]];
  const body4 = [[[[-11, 8], [-9, 19], [9, 21], [10, 8]], a], [[[-11, 8], [10, 8], [0, 15]], b]];
  const feet = [[[[-8, 4], [-8 - s, 0], [0 - s, 0], [-1, 4]], '#ffab2e'], [[[1, 4], [1 + s, 0], [9 + s, 0], [8, 4]], '#ffab2e']];
  let eyes = [[9, 27, 1.8]], nose = null, P;
  const head = [[[[1, 31], [14, 31], [21, 21], [8, 17], [1, 21]], l], [[[1, 21], [8, 17], [21, 21], [10, 24]], d]];
  if (F.id === 'fox') { P = [...legs4, [[[-7, 11], [-22, 14 + wag], [-24, 27 + wag], [-13, 20]], a], [[[-24, 27 + wag], [-22, 14 + wag], [-17, 22.5 + wag * 0.7]], d], ...body4, ...legs4b, [[[1, 31], [3, 40], [8, 33]], b], [[[8, 33], [13, 40], [14, 30]], a], ...head]; nose = [20.5, 21.3]; } else if (F.id === 'cat') { P = [...legs4, [[[-9, 12], [-20, 20 + wag], [-17, 34 + wag], [-14, 33 + wag], [-15, 21 + wag], [-6, 17]], a], ...body4, ...legs4b, [[[0, 29], [0, 40], [7, 33]], b], [[[9, 33], [16, 40], [16, 29]], a], [[[0, 31], [16, 31], [18, 22], [9, 16], [0, 21]], l], [[[4, 21], [9, 16], [15, 20], [10, 24]], d]]; eyes = [[6, 26, 1.8], [13, 26, 1.8]]; nose = [10.5, 22]; } else if (F.id === 'rabbit') { P = [...legs4, [[[-8, 11], [-16, 11], [-17, 18], [-9, 19]], d], ...body4, ...legs4b, [[[2, 29], [-5, 41 + wag * 0.4], [0, 43 + wag * 0.4], [8, 31]], b], [[[7, 30], [6, 44 + wag * 0.4], [12, 43 + wag * 0.4], [13, 30]], a], [[[1, 31], [14, 31], [19, 23], [10, 17], [1, 21]], l], [[[8, 20], [10, 17], [19, 23], [12, 24]], d]]; nose = [18.4, 23.4]; } else if (F.id === 'dragon') { P = [...legs4, [[[-7, 10], [-21, 8 + wag], [-30, 18 + wag], [-20, 14 + wag], [-10, 19]], a], [[[-28, 14 + wag], [-35, 20 + wag], [-27, 22 + wag]], d], ...body4, [[[-10, 9], [9, 9], [6, 13], [-8, 13]], d], ...legs4b, [[[-6, 19], [-17, 37 + wag], [-5, 33 + wag], [4, 38 + wag], [5, 20]], l], [[[-6, 19], [-17, 37 + wag], [-5, 33 + wag]], b], [[[3, 31], [-1, 39], [7, 34]], d], ...head.slice(0, 1), [[[4, 20], [8, 17], [21, 21], [10, 23]], b]]; nose = [19, 22.5]; } else if (F.id === 'frog') { const k = o.air ? -5 : 0; P = [[[[-9, 10], [-17, 14], [-13 - s, 1 + k], [-5 - s, 0 + k], [-4, 6]], b], [[[-11, 6], [-10, 21], [10, 23], [14, 8], [2, 4]], a], [[[-6, 6], [2, 4], [14, 8], [6, 14]], d], [[[2, 8], [4 + s, 0 + k], [12 + s, 0 + k], [9, 9]], a], [[[-6, 21], [-3, 32], [4, 27]], a], [[[4, 27], [12, 33], [14, 22]], a], [[[-7, 21], [3, 28], [18, 22], [14, 14], [-4, 15]], l]]; eyes = [[-2, 27.4, 2], [11, 28, 2]]; nose = null; } else { // penguin and owl stand up
    P = [...feet, [[[-11, 4], [-13, 22], [-6, 34], [8, 34], [13, 22], [11, 4]], a], [[[-11, 4], [-13, 22], [-5, 12]], b], [[[-5, 4], [-4, 20], [4, 27], [11, 20], [10, 4]], d], [[[-12, 22], [-19 - wag * 0.4, 9 + wag], [-10, 12]], b]];
    if (F.id === 'penguin') P.push([[[10, 28], [20, 25], [10, 23]], '#ffab2e']); else P.push([[[-6, 32], [-8, 41], [2, 34]], b], [[[4, 34], [13, 41], [12, 30]], l], [[[-3, 32], [4, 34], [12, 31], [11, 22], [4, 20], [-3, 23]], d], [[[3, 26], [9, 26], [6, 21]], '#ffab2e']);
    eyes = F.id === 'penguin' ? [[7, 28.5, 1.9]] : [[1, 28, 2.3], [9, 28, 2.3]];
  }
  c.save(); if (!o.air) c.translate(0, Math.abs(Math.sin(st)) * 1.5);
  c.lineJoin = 'round'; c.strokeStyle = NAVY; c.lineWidth = 4; for (const q of P) { path(c, q[0]); c.stroke(); }
  c.lineWidth = 0.6; for (const q of P) { path(c, q[0]); c.fillStyle = q[1]; c.fill(); c.strokeStyle = q[1]; c.stroke(); }
  c.fillStyle = NAVY; for (const [x, y, r] of eyes) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } if (nose) { c.beginPath(); c.arc(nose[0], nose[1], 1.9, 0, 7); c.fill(); }
  c.restore();
}
function friend(w, id, now) {
  const p = w.p, pop = 1 - p.pop * 0.6;
  if (w.hop > 0 && (w.hop > 3 || Math.sin(now * 14) > 0)) { g.fillStyle = '#7dffb0a0'; g.beginPath(); g.arc(p.x, p.y + HH / 2, 29, 0, 7); g.fill(); }
  g.save(); g.translate(p.x, p.y); g.scale(p.face * pop, pop);
  paper(g, FRIENDS.find((f) => f.id === id) ?? FRIENDS[0], { step: p.step, air: p.vy > 30 || p.air > 0.1, now });
  g.restore();
}

/** o: { book (number), paper, friend, now, hint, hot (the corner being pulled), held, sparks } */
export function draw(w, o) {
  const book = BOOKS[o.book].id, P = backOf(book, o.paper);
  g.globalAlpha = 1; desk(book); sheet(w, book, P, o.now, o.held ? w.folds[o.hot] : null); corners(w, P, o.now, o.hot, w.moves);
  if (w.R.show && !w.moves && !o.hint) showMe(w, o.now);
  if (o.hint) hints(w, o.now);
  friend(w, o.friend, o.now);
  for (const s of o.sparks) { g.globalAlpha = Math.min(1, s.t * 3); g.fillStyle = s.c; path(g, [[s.x - 4, s.y - 3], [s.x + 4, s.y - 3], [s.x, s.y + 5]]); g.fill(); }
  g.globalAlpha = 1; screenUnits();
}
