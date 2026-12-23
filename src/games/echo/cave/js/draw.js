/**
 * Draws Echo Cave. The whole cave is painted once with the lights on (`art`), and the rings of sound only ever show slices of
 * it; everything else is black.
 */
import { BIG, C, HUM, SMALL } from './world.js';
import { FRIENDS, LOOK, PUPS, SQUEAKS } from './things.js';

let cv, g, art = null, artFor = null, sharp = 2;
export const view = { K: 1, OX: 0, OY: 0, W: 0, H: 0, D: 1, wide: false, kind: '' };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const soft = document.createElement('canvas');
const M = 170; // rock painted past the edge of the map, so a glow never stops in a straight line
const rnd = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

export function setup(canvas) { cv = canvas; g = cv.getContext('2d'); size(); addEventListener('resize', size); }
function size() {
  view.D = Math.min(window.devicePixelRatio || 1, sharp); view.W = innerWidth; view.H = innerHeight;
  cv.width = view.W * view.D; cv.height = view.H * view.D;
  view.wide = view.W > view.H * 1.02;
  artFor = null;
}
/** A slow device gets a softer picture, so walking stays smooth. */
export function easier() { if (sharp > 1 && view.D > 1) { sharp = 1; size(); } }
/**
 * The cave is as big as it can be. Three layouts (echo.css): `tall`, the cave under the buttons; `sides`, room on both sides
 * of it; `panel`, a short wide phone: the cave on the left and everything else in a strip on the right.
 */
function fit(w) {
  const { W, H } = view, edge = 13; // the rock round the outside may go a little off the screen
  let K = Math.min((W + 2 * edge) / w.W, (H - 112 + edge) / w.H), kind = 'tall';
  const beside = Math.min((W + 2 * edge) / w.W, (H + 2 * edge) / w.H);
  if (view.wide && beside > K * 1.1) { K = beside; kind = (W - w.W * K) / 2 > 150 ? 'sides' : 'panel'; }
  if (kind === 'panel') K = Math.min(K, (W - 190 + edge) / w.W);
  view.K = K;
  view.OX = kind === 'panel' ? -edge : (W - w.W * K) / 2;
  view.OY = kind === 'tall' ? 112 + (H - 112 + edge - w.H * K) / 2 : (H - w.H * K) / 2;
  if (view.kind !== kind) { view.kind = kind; for (const k of ['tall', 'sides', 'panel']) document.body.classList.toggle(k, k === kind); }
  document.body.style.setProperty('--side', `${Math.max(0, kind === 'panel' ? W - w.W * K + edge : view.OX)}px`);
}

const trace = (q, loops, y = 0) => { q.beginPath(); for (const l of loops) { l.forEach((a, i) => (i ? q.lineTo(a[0], a[1] + y) : q.moveTo(a[0], a[1] + y))); q.closePath(); } };
function paint(w, L) {
  const { W, H } = w, k = view.K * view.D;
  art = document.createElement('canvas'); art.width = Math.ceil((W + 2 * M) * k); art.height = Math.ceil((H + 2 * M) * k);
  const q = art.getContext('2d'), blob = (x, y, a, b, t = 0) => { q.beginPath(); q.ellipse(x, y, a, b, t, 0, 7); q.fill(); };
  q.scale(k, k); q.translate(M, M);
  q.fillStyle = L.rock; q.fillRect(-M, -M, W + 2 * M, H + 2 * M);
  for (let i = 0; i < 600; i++) { q.globalAlpha = 0.5; q.fillStyle = i % 2 ? L.face : L.dark; blob(rnd(i, 1) * (W + 2 * M) - M, rnd(i, 2) * (H + 2 * M) - M, 4 + rnd(i, 3) * 13, 3 + rnd(i, 4) * 7, rnd(i, 5) * 3); }
  q.globalAlpha = 1; q.lineJoin = 'round';
  trace(q, w.loops); q.strokeStyle = L.rim; q.lineWidth = 7; q.stroke();
  q.save(); q.clip('evenodd');
  q.fillStyle = L.face; q.fillRect(0, 0, W, H); // the walls' faces, seen under each top edge
  q.fillStyle = L.line; for (let x = 0; x < W; x += 9) q.fillRect(x + rnd(x, 8) * 5, 0, 2.5, H);
  trace(q, w.loops, 13); q.fillStyle = L.floor; q.fill('evenodd'); q.clip('evenodd');
  for (let i = 0; i < 420; i++) { const s = 2 + rnd(i, 13) * 7; q.fillStyle = L.marks[i % 3]; blob(rnd(i, 11) * W, rnd(i, 12) * H, s * 1.7, s); }
  for (let i = 0; i < 120; i++) { const x = rnd(i, 21) * W, y = rnd(i, 22) * H, s = 1.5 + rnd(i, 23) * 3; q.fillStyle = L.deep; blob(x + 1, y + s * 0.6, s * 1.3, s * 0.7); q.fillStyle = L.stone; blob(x, y, s * 1.2, s * 0.8); }
  for (const k2 of w.soft) { // moss: soft bright cushions
    const x = (k2 % w.cols) * C + C / 2, y = Math.floor(k2 / w.cols) * C + C / 2;
    for (let i = 0; i < 26; i++) { q.fillStyle = ['#3f8f3f', '#5cb04c', '#86d262'][Math.min(2, Math.floor(i / 9))]; blob(x + (rnd(i, k2) - 0.5) * 42, y + (rnd(k2, i) - 0.5) * 42 - i * 0.12, 8 - i * 0.16, 6 - i * 0.12); }
  }
  for (const k2 of w.crack) { // cracks: two dark scratches, so they look tight
    const c = k2 % w.cols, r = Math.floor(k2 / w.cols), up = w.grid[r][c - 1] === 1 && w.grid[r][c + 1] === 1, x = c * C + C / 2, y = r * C + C / 2;
    q.strokeStyle = L.deep; q.lineWidth = 2; q.beginPath();
    for (const s of [-5, 0, 5]) { if (up) { q.moveTo(x + s, y - 13); q.lineTo(x + s + 2, y + 13); } else { q.moveTo(x - 13, y + s); q.lineTo(x + 13, y + s + 2); } }
    q.stroke();
  }
  trace(q, w.loops, 13); q.globalAlpha = 0.6; q.strokeStyle = L.deep; q.lineWidth = 7; q.stroke();
  q.restore();
}

/** Shows the painted cave inside a shape that reaches `far` from x, y. */
function lightUp(x, y, far, a, shape) {
  const k = view.K * view.D, x0 = Math.max(0, x - far + M), y0 = Math.max(0, y - far + M), x1 = Math.min(art.width / k, x + far + M), y1 = Math.min(art.height / k, y + far + M);
  g.save(); g.globalAlpha = a; g.beginPath(); shape(); g.clip(); g.drawImage(art, x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, x0 - M, y0 - M, x1 - x0, y1 - y0); g.restore();
}
function patch(c, x, y, r) {
  const k = view.K * view.D, n = Math.ceil(r * 2 * k), q = c.getContext('2d');
  if (c.width !== n) c.width = c.height = n;
  q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, n, n);
  q.drawImage(art, (r - x - M) * k, (r - y - M) * k);
  q.globalCompositeOperation = 'destination-in';
  const m = q.createRadialGradient(n / 2, n / 2, n * 0.12, n / 2, n / 2, n / 2);
  m.addColorStop(0, '#000'); m.addColorStop(1, '#0000'); q.fillStyle = m; q.fillRect(0, 0, n, n);
  return c;
}
function glow(x, y, r, a, still = null) { // `still`: something that never moves, so its patch is only made once
  let c = soft;
  if (still) { if (still.patch?.art !== art) still.patch = Object.assign(patch(document.createElement('canvas'), x, y, r), { art }); c = still.patch; } else patch(soft, x, y, r);
  g.globalAlpha = a; g.drawImage(c, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1;
}

/** A bat, about 44 wide, feet at +11. Used for Pip, the friends' cards and the pups. */
export function bat(q, F, o = {}) {
  const { step = 0, mouth = 0, asleep = false } = o, f = Math.sin(step) * 5, w = Math.abs(f), b = Math.abs(Math.sin(step)) * 2;
  const oval = (x, y, a, c, t = 0) => { q.beginPath(); q.ellipse(x, y, a, c, t, 0, 7); q.fill(); };
  q.save();
  q.fillStyle = '#0006'; oval(0, 11, 11, 3.5);
  q.translate(0, -b);
  if (F.extra === 'ghost') q.globalAlpha *= 0.85;
  for (const k of [-1, 1]) {
    q.fillStyle = F.wing; q.beginPath(); q.moveTo(k * 5, -5); q.lineTo(k * 17, -13 + w); q.quadraticCurveTo(k * 23, -6 + w, k * 24, 4 + w * 0.6); q.quadraticCurveTo(k * 19, w * 0.6, k * 17, 7 + w * 0.4); q.quadraticCurveTo(k * 13, 2 + w * 0.3, k * 5, 8); q.fill();
    q.strokeStyle = F.ear; q.lineWidth = 1.3; q.beginPath(); q.moveTo(k * 7, -4); q.lineTo(k * 17, -13 + w); q.lineTo(k * 17, 7 + w * 0.4); q.stroke();
    q.fillStyle = F.fur; q.beginPath(); q.moveTo(k * 2, -8); q.quadraticCurveTo(k * 3, -20, k * 8, -19); q.quadraticCurveTo(k * 13, -14, k * 9, -4); q.fill();
    q.fillStyle = F.ear; oval(k * 7.3, -12, 1.9, 4.5, k * 0.2);
  }
  q.fillStyle = F.fur; oval(0, 0, 10, 10.5);
  q.fillStyle = F.belly; oval(1, 4, 6, 5);
  if (asleep) { q.strokeStyle = '#2a1020'; q.lineWidth = 1.5; for (const x of [-2.5, 5]) { q.beginPath(); q.arc(x, -3.6, 2.2, 0, Math.PI); q.stroke(); } } else {
    q.fillStyle = F.extra === 'robot' ? '#8ff0ff' : '#fff'; oval(-2.5, -3, 3, 3); oval(5, -3, 3, 3);
    q.fillStyle = '#2a1020'; oval(-1.8, -3, 1.7, 1.7); oval(5.7, -3, 1.7, 1.7);
  }
  q.fillStyle = '#2a1020'; oval(1.8, 2.8, 1.6 + mouth * 1.4, 1 + mouth * 2);
  if (F.extra === 'crown') { q.fillStyle = '#ffd35c'; q.beginPath(); [[-6, -8], [-7, -16], [-3, -12], [1, -18], [4, -12], [9, -16], [8, -8]].forEach((v) => q.lineTo(...v)); q.fill(); }
  if (F.extra === 'bow') { q.fillStyle = '#ffe066'; q.beginPath(); q.moveTo(1, -10); q.lineTo(-6, -14); q.lineTo(-6, -7); q.lineTo(1, -10); q.lineTo(8, -14); q.lineTo(8, -7); q.fill(); }
  if (F.extra === 'leaf') { q.fillStyle = '#2f8a4a'; oval(1, -13, 2.6, 5, 0.5); }
  if (F.extra === 'goggles') { q.strokeStyle = '#ffd35c'; q.lineWidth = 1.6; for (const x of [-2.5, 5]) { q.beginPath(); q.arc(x, -3, 4, 0, 7); q.stroke(); } }
  if (F.extra === 'robot') { q.strokeStyle = '#6d7f92'; q.lineWidth = 1.4; q.beginPath(); q.moveTo(1, -10); q.lineTo(1, -17); q.stroke(); q.fillStyle = '#ff5d6e'; oval(1, -18, 2.2, 2.2); }
  q.restore();
}

/** Everything the caves hold. `now` is the clock, for wobbles. */
function thing(w, o, now, NEAR) {
  const p = w.pip, far = Math.hypot(p.x - o.x, p.y - o.y), near = Math.max(0, 1 - far / NEAR), wob = calm ? 0 : 1;
  const circ = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, oval = (x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
  const on = 'WC'.includes(o.k) && (o.t > 0 || o.done), grump = 'GHZ'.includes(o.k), dozy = grump && o.st === 'doze', asleep = grump && (o.st === 'sleep' || dozy), awake = grump && !asleep && o.k !== 'Z';
  let a = Math.max(Math.min(1, o.lit * 1.6), Math.min(1, near * 1.7));
  if (o.k === 'E' && o.seen) a = Math.max(a, 0.55);
  if (o.k === '*' && o.seen) a = Math.max(a, 0.4);
  if (on || (o.k === 'B' && o.t > 0) || (o.k === 'p' && o.st === 'follow')) a = 1;
  if (awake || dozy) a = Math.max(a, 0.4);
  if (asleep && far < 160) for (let i = 0; i < 3; i++) { // z z z
    const u = (now * 0.45 + i / 3) % 1, s = o.k === 'H' ? 1.6 : 1;
    g.globalAlpha = (1 - u) * Math.min(0.75, (160 - far) / 60); g.fillStyle = '#d9b8e8'; g.font = `800 ${(8 + u * 9) * s}px Grandstander, sans-serif`; g.fillText('z', o.x + (7 + u * 13) * s, o.y - (14 + u * 24) * s);
  }
  if (a <= 0.01) { g.globalAlpha = 1; return; }
  g.save(); g.globalAlpha = a; g.translate(o.x, o.y);
  if (o.k === 'E') {
    const R = 34 + wob * Math.sin(now * 3) * 2, m = g.createRadialGradient(0, 0, 3, 0, 0, R);
    m.addColorStop(0, '#fffbe9'); m.addColorStop(0.45, '#ffeeb8cc'); m.addColorStop(1, '#ffeeb800'); g.fillStyle = m; circ(0, 0, R);
    g.fillStyle = '#fffdf2'; circ(0, 0, 11); g.fillStyle = '#f3dc9b'; circ(3, -2, 3); circ(-4, 3, 2);
  } else if (o.k === '*' && !w.gem) {
    g.translate(0, wob * Math.sin(now * 2.5) * 2);
    for (const [c, ...v] of [['#ff5d86', [-10, -3], [-5, -9], [5, -9], [10, -3], [0, 11]], ['#ffc0cf', [-10, -3], [-5, -9], [-3, -3]], ['#ff9ab0', [-3, -3], [3, -3], [0, 11]], ['#d93d6b', [5, -9], [10, -3], [3, -3]]]) { g.fillStyle = c; g.beginPath(); v.forEach((q) => g.lineTo(...q)); g.fill(); }
  } else if (o.k === '~') {
    g.fillStyle = '#154b63'; oval(0, 3, 17, 12); g.fillStyle = '#3fa9bf'; oval(0, 2, 15, 10);
    g.strokeStyle = '#c5f2f0'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(-3, 0, 7, 3.5, 0, 3.3, 5.6); g.stroke();
  } else if (o.k === 'd') {
    g.fillStyle = '#3fa9bf'; oval(0, 8, 9, 4); g.fillStyle = '#9fe9f0';
    const y = -34 + Math.min(1, Math.max(0, 1 - o.next / 0.5)) * 40;
    g.beginPath(); g.moveTo(0, y - 7); g.quadraticCurveTo(5, y, 0, y + 3); g.quadraticCurveTo(-5, y, 0, y - 7); g.fill();
  } else if (o.k === 'B') {
    g.fillStyle = '#ffeeda'; g.fillRect(-3.5, -3, 7, 14); g.translate(0, -2); if (o.t > 0) g.rotate(wob * Math.sin(now * 34) * 0.16 * (o.t / 2.4));
    g.fillStyle = '#e2456c'; g.beginPath(); g.moveTo(-16, 2); g.quadraticCurveTo(-12, -17, 0, -17); g.quadraticCurveTo(12, -17, 16, 2); g.fill();
    g.fillStyle = '#a82c50'; oval(0, 2, 16, 4); g.fillStyle = '#ffeeda'; for (const q of [[-6, -7, 3], [4, -11, 2.4], [8, -3, 2.4]]) circ(...q); g.fillStyle = '#ffc64a'; circ(0, 5, 3.4);
  } else if (o.k === 'P') {
    const big = o.t > 0 ? 0.55 + 0.45 * (1 - o.t / 10) : 1, u = o.t > 8.6 ? (10 - o.t) / 1.4 : 0;
    if (u) { g.fillStyle = '#f6e9ff'; for (let i = 0; i < 14; i++) { g.globalAlpha = a * (1 - u) * 0.7; const v = (i / 14) * 6.283, d = (30 + rnd(i, 3) * 62) * Math.sqrt(u); circ(Math.cos(v) * d, Math.sin(v) * d, 9 + u * 12); } g.globalAlpha = a; }
    g.fillStyle = '#cdb9a2'; g.fillRect(-4, 2, 8, 9); g.fillStyle = '#e6dcf4'; circ(0, -4, 14 * big); g.fillStyle = '#fbf6ff'; circ(-3, -7, 9 * big); g.fillStyle = '#b9a3d8'; for (const q of [[5, -5], [-1, 1], [7, 1]]) circ(q[0] * big, q[1] * big - 2, 1.8);
  } else if (o.k === 'W') for (let i = 0; i < 6; i++) {
    const x = -15 + i * 6, y = -16 + rnd(i, o.seed) * 4, h = 8 + rnd(i, 3) * 15, s = wob * Math.sin(now * 1.6 + i) * 1.5;
    g.strokeStyle = '#b9f7d8aa'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y + h); g.stroke(); g.fillStyle = on ? '#c9ffdd' : '#5f8f7c'; circ(x + s, y + h, on ? 2.8 : 2);
  } else if (o.k === 'C') {
    if (on) { g.fillStyle = '#ffd0a855'; circ(0, 0, 20 + wob * Math.sin(now * 9) * 2); if (!o.done) { g.strokeStyle = '#ffd9b0'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 23, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * o.t) / HUM); g.stroke(); } }
    for (const [x, h, s, t] of [[-7, 14, 5, -0.35], [7, 12, 5, 0.4], [0, 20, 6, 0]]) {
      g.save(); g.translate(x, 10); g.rotate(t);
      for (const [k, c1, c2] of [[-1, '#ffb07a', '#a8637e'], [1, '#ffe3c2', '#d39ab0']]) { g.fillStyle = on ? c1 : c2; g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s, -h); g.lineTo(0, -h - 7); g.lineTo(0, 0); g.fill(); }
      g.restore();
    }
  } else if (o.k === 'D' && !o.open) {
    g.fillStyle = '#4d2430'; g.beginPath(); g.roundRect(-22, -21, 44, 42, 9); g.fill(); g.fillStyle = '#a86a5a'; g.beginPath(); g.roundRect(-20, -21, 40, 36, 9); g.fill();
    const cs = w.things.filter((t) => t.k === 'C'); cs.forEach((c, i) => { g.fillStyle = c.t > 0 ? '#ffe3c2' : '#5e2a34'; circ((i - (cs.length - 1) / 2) * 9.5, -3, 3.8); });
  } else if (o.k === 'p') {
    g.scale(0.68 * o.face, 0.68); bat(g, w.pup ?? PUPS[0], { step: o.st === 'follow' ? now * 13 : 0, asleep: o.st === 'sleep' });
  } else if (grump) furry(o, now, asleep, wob, circ, oval);
  g.restore();
  if (awake && o.st !== 'hug') {
    const s = o.k === 'H' ? 1.55 : 1, e = (o.st === 'stir' ? 4.6 : 6) * s, x = o.x + o.face * 2, y = o.y - 5 * s;
    if ((now * 0.5 + o.seed) % 1 < 0.95) { g.fillStyle = '#fff2b0'; circ(x - e, y, e * 0.72); circ(x + e, y, e * 0.72); g.fillStyle = '#2a1020'; circ(x - e * 0.9, y, e * 0.32); circ(x + e * 1.1, y, e * 0.32); }
    if (o.st === 'stir' || o.st === 'sniff') { g.fillStyle = '#fff2b0'; g.font = '800 20px Grandstander, sans-serif'; g.textAlign = 'center'; g.fillText(o.st === 'stir' ? '!' : '?', o.x, o.y - 27 * s); g.textAlign = 'start'; }
  }
}
const FUR = { G: ['#8a5bb0', '#b58ad6', '#6d4391', '#4a2a63'], H: ['#6b7fa8', '#c8d4ea', '#4d5f88', '#2c3a58'], Z: ['#c9824a', '#efc08c', '#96592c', '#5c3418'] };
function furry(o, now, asleep, wob, circ, oval) {
  const [fur, belly, ear, shade] = FUR[o.k], hug = o.hugging, b = wob * Math.sin(now * (asleep ? 2 : 7)) * 0.045, big = (o.k === 'H' ? 1.55 : 1) * (hug ? 1.18 : 1);
  g.scale(o.face * big * (1 - b), big * (1 + b));
  g.fillStyle = shade; oval(0, 14, 16, 5);
  if (o.k === 'Z') { g.fillStyle = fur; const s = Math.sin(now * 5) * 2; circ(15, 1 + s, 4.5); circ(13, 5 - s, 4.5); }
  g.fillStyle = fur; g.beginPath(); for (let i = 0; i <= 44; i++) { const t = (i / 44) * Math.PI * 2, r = i % 2 ? 16.5 : 20; g.lineTo(Math.cos(t) * r, Math.sin(t) * r * 0.95); } g.fill();
  g.fillStyle = belly; oval(0, 5, 10, 8); g.fillStyle = ear; circ(-11, -15, 5); circ(11, -15, 5);
  if (o.k === 'Z') { g.fillStyle = '#6fc0e8'; g.beginPath(); g.moveTo(-13, -13); g.quadraticCurveTo(0, -24, 13, -13); g.lineTo(-20, -30); g.fill(); g.fillStyle = '#fff'; circ(-20, -30, 4); }
  if (asleep || hug || o.k === 'Z') { g.strokeStyle = '#2a1020'; g.lineWidth = 2; g.lineCap = 'round'; for (const x of [-6, 6]) { g.beginPath(); g.arc(x, -4, 3.2, hug ? Math.PI : 0, hug ? 0 : Math.PI); g.stroke(); } }
  if (o.k === 'H') { g.fillStyle = '#fff'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(k * 7, 1, k * 11, 7); g.quadraticCurveTo(k * 5, 7, 0, 4.5); g.fill(); } }
  g.fillStyle = '#ff9ab0'; oval(0, 1, 2.8, 2); g.strokeStyle = '#2a1020'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, hug ? 4 : 6, 3, 0.2, 2.9); g.stroke();
}

/** `o`: place, friend, squeak, now, trail (dots to follow), sparks, charge (0 to 1 or null), coach (words under Pip). */
export function draw(w, o) {
  const L = LOOK[o.place], now = o.now, Q = SQUEAKS.find((s) => s.id === o.squeak) ?? SQUEAKS[0], p = w.pip;
  fit(w);
  const key = `${w.built}|${o.place}|${view.K}`;
  if (artFor !== w || art.key !== key) { paint(w, L); art.key = key; artFor = w; }
  const mine = Q.ring[Math.floor(now * 3) % Q.ring.length], tint = { pip: mine, bell: '#ff9ab0', wet: '#8fe6e2', step: '#c9a9e8' };
  g.setTransform(view.D, 0, 0, view.D, 0, 0); g.globalAlpha = 1; g.fillStyle = '#0c080b'; g.fillRect(0, 0, view.W, view.H);
  g.translate(view.OX, view.OY); g.scale(view.K, view.K);
  for (const r of w.rings) {
    const a = (r.who === 'pip' ? 0.95 : 0.6) * Math.max(0, 1 - r.age / r.fade) ** 1.4;
    if (a > 0.01) lightUp(r.x, r.y, r.d + 12, a, () => { for (const l of r.rays) { const q = l[0]; if (!q) continue; const d = r.d < q[5] ? r.d : q[5] + (l[1] ? 11 : 0); g.lineTo(q[0] + q[2] * d, q[1] + q[3] * d); } });
  }
  for (const t of w.things) if ('WC'.includes(t.k) && (t.t > 0 || t.done)) glow(t.x, t.y, t.k === 'W' ? 112 : 66, t.done ? 0.7 : Math.min(1, t.t / 2), t);
  const shine = Math.min(1, w.glow), NEAR = 62 + shine * 120;
  glow(p.x, p.y, 60 + shine * 125, 0.75 + shine * 0.25);
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const s of w.segs) if (s.lit > 0.02) { g.globalAlpha = Math.min(1, s.lit * s.lit * 1.1); g.strokeStyle = tint[s.c]; g.lineWidth = 1.2 + s.lit * 2.6; g.beginPath(); g.moveTo(...s.a); g.lineTo(...s.b); g.stroke(); }
  g.globalAlpha = 1;
  if (o.trail) o.trail.forEach(([x, y], i) => { // fireflies along the way out
    if (i > 14) return;
    const u = 0.5 + 0.5 * Math.sin(now * 5 - i * 0.9); g.globalAlpha = 0.25 + 0.75 * u; g.fillStyle = '#ffe66b88'; g.beginPath(); g.arc(x, y + Math.sin(now * 3 + i) * 3, 7 + u * 3, 0, 7); g.fill(); g.fillStyle = '#fffbd0'; g.beginPath(); g.arc(x, y + Math.sin(now * 3 + i) * 3, 3, 0, 7); g.fill();
  });
  g.globalAlpha = 1;
  const flat = (t) => ('~Ed'.includes(t.k) ? 0 : 1);
  for (const t of [...w.things].sort((a, b) => flat(a) - flat(b) || a.y - b.y)) { t.hugging = w.hugT > 0 && w.hugger === t; thing(w, t, now, NEAR); }
  for (const r of w.rings) if (r.d < r.range) {
    const a = 1 - (r.d / r.range) * 0.75, n = r.rays.length, own = r.who === 'pip';
    g.strokeStyle = tint[r.who]; g.globalAlpha = own ? a : a * 0.8; g.lineWidth = own ? 3.2 : 2.4;
    if (own && Q.dots) g.setLineDash(Q.dots);
    g.beginPath(); let on = false;
    for (let i = 0; i <= n; i++) { const q = r.rays[i % n][0]; if (q && q[5] > r.d) { const x = q[0] + q[2] * r.d, y = q[1] + q[3] * r.d; if (on) g.lineTo(x, y); else g.moveTo(x, y); on = true; } else on = false; }
    g.stroke(); g.setLineDash([]);
    g.globalAlpha = a * 0.4; g.lineWidth = 2; g.beginPath();
    for (const l of r.rays) for (let j = 1; j < l.length; j++) { const q = l[j]; if (r.d > q[4] && r.d < q[5]) { const u = r.d - q[4], v = Math.max(0, u - 12); g.moveTo(q[0] + q[2] * v, q[1] + q[3] * v); g.lineTo(q[0] + q[2] * u, q[1] + q[3] * u); } }
    g.stroke();
  }
  g.globalAlpha = 1;
  if (!(w.won && o.gone)) {
    const s = (1 - p.pop * 0.6) * (1 + p.sq * 0.16);
    g.save(); g.translate(p.x, p.y);
    if (shine) { g.globalAlpha = 0.35 * shine; g.fillStyle = '#a9b8ff'; g.beginPath(); g.arc(0, 0, 25 + Math.sin(now * 6) * 2, 0, 7); g.fill(); g.globalAlpha = 1; }
    g.scale(p.face * s, s); bat(g, FRIENDS.find((f) => f.id === o.friend) ?? FRIENDS[0], { step: p.step, mouth: p.sq || (o.charge !== null ? 1 : 0) }); g.restore();
  }
  for (const s of o.sparks) { g.globalAlpha = Math.min(1, s.t * 2.5); g.fillStyle = s.c; g.beginPath(); g.arc(s.x, s.y, 2.8, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  if (o.charge !== null) { g.setLineDash([5, 8]); g.strokeStyle = mine; g.globalAlpha = 0.65; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, w.soft.has(Math.floor(p.y / C) * w.cols + Math.floor(p.x / C)) ? 72 : SMALL + (BIG - SMALL) * o.charge, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
  if (o.coach) {
    g.fillStyle = '#ffeeda'; g.strokeStyle = '#0c080b'; g.lineWidth = 5; g.font = '800 20px Grandstander, sans-serif'; g.textAlign = 'center';
    const half = g.measureText(o.coach).width / 2 + 24, x = Math.max(half, Math.min(w.W - half, p.x)), y = p.y + (p.y > w.H - 70 ? -26 : 38);
    g.strokeText(o.coach, x, y); g.fillText(o.coach, x, y); g.textAlign = 'start';
    const u = (now * 0.8) % 1; g.strokeStyle = '#ffeeda'; g.lineWidth = 2; g.globalAlpha = 1 - u; g.beginPath(); g.arc(p.x, p.y, 16 + u * 26, 0, 7); g.stroke(); g.globalAlpha = 1;
  }
  if (o.stick) { g.setTransform(view.D, 0, 0, view.D, 0, 0); g.fillStyle = '#ffeeda1c'; g.beginPath(); g.arc(o.stick.x, o.stick.y, 46, 0, 7); g.fill(); g.fillStyle = '#ffeeda66'; g.beginPath(); g.arc(o.stick.x + w.input.x * 30, o.stick.y + w.input.y * 30, 20, 0, 7); g.fill(); }
}
