/** Tiny Weather's drawings: villagers, critters, houses and every place that makes a wish. All drawn in code. */
let g, now = 0, w = null;
export const use = (ctx, time, world) => { g = ctx; now = time; w = world; };
const TAU = Math.PI * 2, INK = '#1f3a5f', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sin = Math.sin, cos = Math.cos;

export const E = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b ?? a), 0, 0, TAU); g.fill(); };
export const B = (x, y, wd, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, wd, h, r); g.fill(); };
export const L = (pts, c, wd) => { g.strokeStyle = c; g.lineWidth = wd; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); };
export const F = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); };
const shade = (x, y, a, b) => E(x, y, a, b, '#1f3a5f2e');
const dome = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, Math.PI, 0); g.fill(); };
const turn = (x, y, a, f) => { g.save(); g.translate(x, y); g.rotate(a); f(); g.restore(); };
const fade = (a, f) => { g.save(); g.globalAlpha *= clamp(a, 0, 1); f(); g.restore(); };
export const mix = (t, a, b) => { const h = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), A = h(a), C = h(b); return `rgb(${A.map((v, i) => Math.round(v * t + C[i] * (1 - t)))})`; };
export function star(x, y, r, a = 0, c = '#ffc933') {
  g.fillStyle = c; g.strokeStyle = '#fff'; g.lineWidth = r * 0.3; g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i < 10; i++) { const q = a + (i * Math.PI) / 5, k = i % 2 ? r * 0.48 : r; g.lineTo(x + sin(q) * k, y - cos(q) * k); }
  g.closePath(); g.stroke(); g.fill();
}
export function heart(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 2, y - r * 0.4, x - r * 0.8, y - r * 1.6, x, y - r * 0.5); g.bezierCurveTo(x + r * 0.8, y - r * 1.6, x + r * 2, y - r * 0.4, x, y + r); g.fill(); }

function face(x, y, s, mood, c = INK) {
  E(x - 3 * s, y, s, 1.3 * s, c); E(x + 3 * s, y, s, 1.3 * s, c);
  g.strokeStyle = c; g.lineWidth = 1.2 * s; g.lineCap = 'round'; g.beginPath();
  if (mood > 0) g.arc(x, y + 1.5 * s, 2.4 * s, 0.2, Math.PI - 0.2); else g.arc(x, y + 5.4 * s, 2.4 * s, Math.PI + 0.3, -0.3);
  g.stroke();
}
const SKIN = { '#e4543f': '#f6cfa6', '#3f7fd0': '#8c5736', '#f2b431': '#b97a4e', '#8a5bc0': '#f6cfa6', '#2f9e8f': '#eebd90', '#e77fa8': '#b97a4e' };
/** A villager, about 26 tall. o: lean, step, hop, sad, wet (umbrella up), cold, hair. */
export function person(x, y, c, o = {}) {
  g.save(); g.translate(x, y); shade(0, 0, 7, 2.4); g.rotate(o.lean || 0);
  if (o.cold > 0) g.translate(sin(now * 55) * 0.8, 0);
  const s = sin(o.step || 0) * 2.6, j = o.hop ? Math.abs(sin(now * 8 + x)) * 6 : 0; g.translate(0, -j);
  L([[-2.5, -6], [-2.5 + s, 0]], INK, 2.6); L([[2.5, -6], [2.5 - s, 0]], INK, 2.6);
  F([[-3.5, -16], [3.5, -16], [6.5, -4], [-6.5, -4]], c);
  if (o.hop) { L([[-4, -13], [-9, -20]], c, 2.4); L([[4, -13], [9, -20]], c, 2.4); }
  E(0, -20, 5.4, 5.4, SKIN[c] || '#eebd90'); B(-5.6, -26, 11.2, 5, o.hair || '#5a3a2a', [5, 5, 1, 1]); face(0, -20, 0.62, o.sad ? -1 : 1);
  if (o.wet > 0) { L([[7, -8], [7, -32]], INK, 1.4); dome(4, -31, 12, c); }
  g.restore();
}
const low = (p) => p.on && p.left / p.full < 0.35;
const mate = (p, dx, dy, c, o) => person(p.x + dx, p.y + dy, c, { sad: low(p) || p.act > 0, hop: p.glow > 0, ...o });

const TINT = {
  frog: ['#6cc24a', '#f2a33c', '#4aa3d8'], cat: ['#f0a04b', '#3d3f55', '#c9b8a4'], owl: ['#a9754a', '#8a7fc0', '#d9dfe8'], penguin: ['#2f3d57', '#3f7fd0', '#7a4fa0'],
  bunny: ['#f6f1ea', '#c9a27a', '#f5b8cc'], fox: ['#e8702a', '#c95a3a', '#f3c98a'], hedgehog: ['#8a6242', '#5f6f8a', '#b06a8a'], duck: ['#ffd84a', '#ffffff', '#5fae7a'],
  mouse: ['#b9bccb', '#e0c4a0', '#8f8fb0'], kiwi: ['#9a6a42', '#7a5a8a', '#c98a4a'], pig: ['#f8a9b8', '#b98a78', '#ffd0a8'], dragon: ['#e4543f', '#2f9e8f', '#7a5bd0'],
};
/** One of the 36 hidden critters, about 30 tall at s = 1. */
export function critter(ctx, who, x, y, s = 1) {
  const old = g; g = ctx;
  const c = TINT[who.kind][who.tint], k = who.kind, dark = '#0000001f';
  g.save(); g.translate(x, y); g.scale(s, s); shade(0, 1, 13, 3);
  const ears = (dx, w2, h, col) => { for (const m of [-1, 1]) F([[m * (dx - w2), -23], [m * (dx + 1), -23 - h], [m * (dx + w2), -20]], col); };
  if (k === 'dragon') { F([[-9, -10], [-22, -20], [-14, -6]], '#ffc933'); F([[9, -10], [22, -20], [14, -6]], '#ffc933'); L([[8, -2], [17, -3], [20, -9]], c, 4); }
  if (k === 'cat' || k === 'mouse') L([[8, -2], [17, -5], [16, -13]], k === 'mouse' ? '#f5b8cc' : c, 3);
  if (k === 'fox') { L([[8, -3], [18, -8]], c, 8); E(20, -10, 4, 4, '#fff'); }
  if (k === 'hedgehog') { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 22; i++) { const a = Math.PI + (i / 22) * Math.PI, r = i % 2 ? 19 : 14; g.lineTo(cos(a) * r, -6 + sin(a) * r * 1.15); } g.fill(); }
  const body = k === 'hedgehog' ? '#f3dcc0' : c;
  E(0, -8, 11, 9.5, body);
  if (['penguin', 'owl', 'cat', 'fox', 'mouse', 'bunny', 'dragon', 'frog'].includes(k)) E(0, -6, 6.5, 6.5, k === 'dragon' ? '#ffe39a' : '#ffffffb0');
  if (k === 'bunny') for (const m of [-1, 1]) { E(m * 4.5, -34, 3.4, 9, c); E(m * 4.5, -34, 1.6, 6, '#f7a8bc'); }
  if (k === 'cat') ears(6.5, 4, 8, c);
  if (k === 'fox') ears(6.5, 4.5, 10, c);
  if (k === 'owl') ears(7, 3.5, 6, c);
  if (k === 'pig') ears(6.5, 3.5, 6, '#e88aa0');
  if (k === 'mouse') for (const m of [-1, 1]) { E(m * 9, -29, 6, 6, c); E(m * 9, -29, 3.5, 3.5, '#f5b8cc'); }
  if (k === 'dragon') for (const m of [-1, 1]) F([[m * 3, -29], [m * 7, -38], [m * 8, -27]], '#ffc933');
  E(0, -21, 10.5, 9.5, body);
  if (k === 'frog') for (const m of [-1, 1]) { E(m * 6, -30, 4.6, 4.6, c); E(m * 6, -30, 2.9, 2.9, '#fff'); E(m * 6, -30, 1.5, 1.7, INK); }
  else if (k === 'owl') for (const m of [-1, 1]) { E(m * 4.2, -22, 4.2, 4.2, '#fff'); E(m * 4.2, -22, 1.7, 2, INK); }
  else { if (k === 'penguin') E(0, -19, 7.5, 7, '#fff'); for (const m of [-1, 1]) { E(m * 4, -22, 1.6, 2.1, INK); E(m * 4 + 0.5, -22.8, 0.6, 0.6, '#fff'); } }
  for (const m of [-1, 1]) E(m * 7, -18, 2.2, 1.5, '#ff8fa3a0');
  if (['owl', 'penguin', 'duck'].includes(k)) F([[-3, -19.5], [3, -19.5], [0, -15]], '#f0812e');
  else if (k === 'kiwi') L([[0, -19], [3, -10]], '#e9c48a', 2.2);
  else if (k === 'pig') { E(0, -18, 4, 3, '#e88aa0'); E(-1.4, -18, 0.7, 1, INK); E(1.4, -18, 0.7, 1, INK); } else {
    if (k !== 'frog') E(0, -19, 1.4, 1.1, k === 'bunny' || k === 'mouse' ? '#e77f98' : INK);
    g.strokeStyle = INK; g.lineWidth = 1.1; g.beginPath(); g.arc(0, -18.5, k === 'frog' ? 4 : 2.4, 0.2, Math.PI - 0.2); g.stroke();
  }
  E(-4, 0, 4, 2, k === 'duck' || k === 'penguin' ? '#f0812e' : dark); E(4, 0, 4, 2, k === 'duck' || k === 'penguin' ? '#f0812e' : dark);
  g.restore(); g = old;
}

// ---------------------------------------------------------------- still things
const DARK = '#2b6b3a44';
export const STILL = {
  tree(x, y) { const c = Math.round(x + y) % 2 ? '#3f9a4b' : '#58ad55'; E(x + 4, y + 1, 14, 4.5, DARK); B(x - 3, y - 13, 6, 14, '#8a5a3a', 2); E(x, y - 24, 13.5, 15, c); E(x - 8, y - 17, 8, 8, c); E(x + 8, y - 17, 8, 8, c); E(x - 4, y - 29, 6, 7, '#ffffff30'); },
  pine(x, y) { E(x + 3, y + 1, 12, 4, '#4a6a8a40'); B(x - 2.5, y - 7, 5, 8, '#7a5238', 1); for (let i = 0; i < 3; i++) { F([[x - 14 + i * 3, y - 5 - i * 10], [x, y - 22 - i * 10], [x + 14 - i * 3, y - 5 - i * 10]], '#3a8068'); F([[x - 6 + i, y - 14.5 - i * 10], [x, y - 22 - i * 10], [x + 6 - i, y - 14.5 - i * 10]], '#fff'); } },
  palm(x, y) { E(x + 6, y + 1, 15, 4, DARK); g.strokeStyle = '#a9784a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 4, y - 20, x + 3, y - 36); g.stroke(); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.62; g.strokeStyle = i % 2 ? '#3f9a4b' : '#58b85a'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 3, y - 37); g.quadraticCurveTo(x + 3 + cos(a) * 14, y - 43 + sin(a) * 12, x + 3 + cos(a) * 21, y - 30 + sin(a) * 9); g.stroke(); } E(x + 1, y - 33, 2.6, 2.6, '#7a4f30'); E(x + 6, y - 33, 2.6, 2.6, '#7a4f30'); },
  house(x, y, wall, roof, wd) {
    const h = wd * 0.62; E(x + 5, y + 1, wd * 0.62, 6, DARK); B(x - wd / 2, y - h, wd, h, wall, 2); B(x + wd * 0.2, y - h - wd * 0.42, wd * 0.14, wd * 0.3, '#a5564a', 1);
    F([[x - wd * 0.6, y - h + 2], [x - wd * 0.36, y - h - wd * 0.38], [x + wd * 0.36, y - h - wd * 0.38], [x + wd * 0.6, y - h + 2]], roof);
    B(x - wd * 0.1, y - h * 0.62, wd * 0.22, h * 0.62, '#6d4a3c', [5, 5, 0, 0]);
    for (const u of [-0.36, 0.24]) { B(x + wd * u, y - h * 0.72, wd * 0.16, wd * 0.16, '#fff', 2); B(x + wd * u + 1.5, y - h * 0.72 + 1.5, wd * 0.16 - 3, wd * 0.16 - 3, '#7fc4e0', 1); }
  },
  church(x, y) { E(x + 5, y + 2, 30, 6, DARK); B(x - 20, y - 40, 40, 42, '#fff7ea', 2); F([[x - 24, y - 38], [x, y - 60], [x + 24, y - 38]], '#4d6fa8'); B(x - 10, y - 74, 20, 34, '#fff7ea', 2); F([[x - 13, y - 72], [x, y - 98], [x + 13, y - 72]], '#4d6fa8'); B(x - 6, y - 68, 12, 16, '#2f4668', [6, 6, 0, 0]); F([[x - 4, y - 54], [x - 2.5, y - 62], [x + 2.5, y - 62], [x + 4, y - 54]], '#ffc933'); B(x - 7, y - 18, 14, 20, '#a5564a', [7, 7, 0, 0]); },
  barn(x, y) { E(x + 5, y + 2, 42, 7, DARK); B(x - 34, y - 34, 68, 36, '#d2432f', 1); F([[x - 38, y - 32], [x - 26, y - 54], [x, y - 66], [x + 26, y - 54], [x + 38, y - 32]], '#8a2f28'); F([[x - 32, y - 33], [x - 22, y - 50], [x, y - 60], [x + 22, y - 50], [x + 32, y - 33]], '#d2432f'); B(x - 13, y - 24, 26, 26, '#fff', 1); B(x - 11, y - 22, 22, 24, '#a83324', 1); L([[x - 11, y - 22], [x + 11, y + 2]], '#fff', 2); L([[x + 11, y - 22], [x - 11, y + 2]], '#fff', 2); E(x, y - 44, 6, 6, '#fff'); E(x, y - 44, 4, 4, '#6a2a24'); },
  lodge(x, y) { E(x + 5, y + 2, 44, 7, '#4a6a8a40'); B(x - 34, y - 28, 68, 30, '#a8683c', 2); for (let i = 1; i < 4; i++) L([[x - 34, y - 28 + i * 7.5], [x + 34, y - 28 + i * 7.5]], '#8a5230', 1.4); F([[x - 44, y - 22], [x, y - 66], [x + 44, y - 22]], '#fff'); F([[x - 34, y - 24], [x, y - 56], [x + 34, y - 24]], '#a8683c'); B(x - 7, y - 18, 14, 20, '#5f3a24', [7, 7, 0, 0]); for (const u of [-24, 14]) B(x + u, y - 18, 11, 10, '#ffd873', 2); E(x, y - 36, 5, 5, '#ffd873'); },
  tower(x, y, c, h) { E(x + 4, y + 2, 19, 5, DARK); B(x - 16, y - h, 32, h + 2, c, 3); B(x - 16, y - h, 32, 5, '#ffffff66', 3); for (let v = y - h + 11; v < y - 10; v += 12) for (const u of [-10, 1]) B(x + u, v, 8, 7, (v + u + x) % 3 < 1 ? '#ffe89a' : '#5f86a8', 1); E(x - 6, y - h, 6, 4, '#58ad55'); E(x + 5, y - h, 7, 5, '#3f9a4b'); },
  towers(x, y) { STILL.tower(x - 38, y, '#ffd9a8', 62); STILL.tower(x + 38, y, '#f4a6b6', 56); STILL.tower(x, y + 1, '#8fd0d8', 84); },
  bigtop(x, y) { E(x + 3, y + 2, 46, 8, '#0d1a3a66'); for (let i = 0; i < 6; i++) F([[x - 40 + i * 13.4, y], [x - 26.6 + i * 13.4, y], [x + (i - 2) * 4, y - 58], [x + (i - 3) * 4, y - 58]], i % 2 ? '#fff4e0' : '#e4543f'); F([[x - 9, y], [x, y - 24], [x + 9, y]], '#5a2438'); L([[x, y - 58], [x, y - 72]], '#fff', 2); F([[x, y - 72], [x + 15, y - 67], [x, y - 62]], '#ffc933'); },
  fence(x, y) { for (let u = -34; u <= 34; u += 17) L([[x + u, y], [x + u, y - 11]], '#c08a58', 3); L([[x - 34, y - 8], [x + 34, y - 8]], '#d9a872', 2.6); L([[x - 34, y - 3.5], [x + 34, y - 3.5]], '#d9a872', 2.6); },
  bale(x, y) { shade(x + 2, y + 1, 13, 4); B(x - 12, y - 14, 24, 15, '#e8bf4f', 4); L([[x - 5, y - 13], [x - 5, y]], '#c99b2f', 1.6); L([[x + 5, y - 13], [x + 5, y]], '#c99b2f', 1.6); },
  lake(x, y, wide) { const a = wide ? 62 : 54, b = wide ? 40 : 38; E(x, y + 3, a + 6, b + 5, '#0000001a'); E(x, y, a + 5, b + 4, w?.V.snow ? '#ffffff' : '#ecd6a0'); E(x, y, a, b, '#3fb2d0'); E(x - 4, y - 4, a - 9, b - 8, '#5fcadd'); },
};
export function bed(p) { B(p.x - 42, p.y - 22, 84, 48, '#c98d55', 7); B(p.x - 39, p.y - 20, 78, 42, '#8f5a3c', 5); for (let i = 1; i < 3; i++) L([[p.x - 33, p.y - 20 + i * 14], [p.x + 33, p.y - 20 + i * 14]], '#7a4931', 2); }
export const BEDS = ['carrots', 'flowers', 'pumpkins', 'corn', 'saplings'];

// ---------------------------------------------------------------- places that make wishes
function plants(p, f) {
  const k = p.glow > 0 ? 1 : p.on ? 0.12 + p.pr * 0.88 : 0.55, dry = p.on ? 1 - p.pr : 0;
  if (!p.on || p.pr > 0.3) fade(p.on ? p.pr * 0.5 : 0.3, () => B(p.x - 39, p.y - 20, 78, 42, '#4e2c20', 5));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) {
    const x = p.x - 29 + i * 14.5, y = p.y - 7 + r * 13;
    g.save();
    if (dry > 0.35) { g.translate(x, y); g.rotate(0.45 * dry); g.translate(-x, -y); }
    f(x, y + (p.glow > 0 ? -Math.abs(sin(now * 7 + i)) * 3 : 0), k, i + r);
    g.restore();
  }
  if (p.act > 0) fade(p.act * 0.6, () => B(p.x - 39, p.y - 20, 78, 42, '#e6f3ff', 5));
}
function fire(p, x, y, size = 1) {
  if (!p.on) return;
  const s = (1 - p.pr) * (1.05 + (1 - p.left / p.full) * 0.5 + p.act * 0.4) * size;
  for (const [c, k] of [['#f2552c', 1], ['#ff9b2f', 0.68], ['#ffe04d', 0.36]]) {
    g.fillStyle = c; g.beginPath(); g.moveTo(x - 13 * s * k, y); g.quadraticCurveTo(x - 15 * s * k, y - 20 * s * k, x + sin(now * 13) * 4, y - (36 + sin(now * 17) * 5) * s * k); g.quadraticCurveTo(x + 15 * s * k, y - 20 * s * k, x + 13 * s * k, y); g.fill();
  }
  smoke(x, y - 32, '#5c677d', 0.45);
}
function smoke(x, y, c, a) { for (let i = 0; i < 4; i++) { const u = (now * 0.5 + i / 4) % 1; fade((1 - u) * a, () => E(x + sin(u * 6 + i) * 8, y - u * 46, 5 + u * 9, 5 + u * 9, c)); } }
const hatAt = (x, y) => { E(x, y, 10, 3, '#e4543f'); B(x - 6, y - 9, 12, 9, '#e4543f', [4, 4, 0, 0]); B(x - 6, y - 4, 12, 3, '#fff'); };
export function flag(p, r = 21) {
  if (!p.on) return;
  const x = p.x + (p.K.sea ? -12 : 15), y = p.y + 2, v = sin(now * 6) * 2;
  L([[x, y], [x, y - 44]], '#fff', 2.6); F([[x, y - 44], [x + 20, y - 38 + v], [x, y - 30]], '#ffc933');
  g.save(); g.strokeStyle = '#ffffffdd'; g.lineWidth = 2.5; g.setLineDash([6, 6]); g.lineDashOffset = -now * 14; g.beginPath(); g.ellipse(p.x, p.y, r, r * 0.6, 0, 0, TAU); g.stroke(); g.restore();
}
function sail(x, y, tilt, pirate) {
  turn(x, y + sin(now * 2.2 + 1) * 1.5, 0, () => {
    E(0, 3, 24, 5, '#ffffff77'); g.rotate(tilt + sin(now * 2) * 0.03);
    F([[-22, -8], [22, -8], [15, 3], [-15, 3]], pirate ? '#8a4f30' : '#e4543f'); B(-22, -9, 44, 3, pirate ? '#ffc933' : '#fff', 1); L([[0, -8], [0, -44]], '#8a5a3a', 2.4);
    if (pirate) { B(-16, -36, 32, 22, '#33405c', 3); E(0, -26, 5, 4.5, '#fff'); E(-2, -27, 1.3, 1.5, '#33405c'); E(2, -27, 1.3, 1.5, '#33405c'); L([[-6, -18], [6, -21]], '#fff', 1.8); L([[-6, -21], [6, -18]], '#fff', 1.8); F([[0, -44], [12, -41], [0, -38]], '#e4543f'); return; }
    const s = tilt * 30; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-2, -41); g.quadraticCurveTo(-20 + s, -26, -19, -12); g.lineTo(-2, -12); g.fill(); g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(2, -37); g.quadraticCurveTo(15 + s, -24, 15, -12); g.lineTo(2, -12); g.fill();
  });
}
function sheep(x, y, hop) { const j = hop ? Math.abs(sin(now * 7 + x)) * 4 : 0; shade(x, y + 1, 11, 3); L([[x - 5, y - 5 - j], [x - 5, y - j]], INK, 2.4); L([[x + 5, y - 5 - j], [x + 5, y - j]], INK, 2.4); for (const [a, b] of [[-6, -9], [0, -12], [6, -9], [0, -7]]) E(x + a, y + b - j, 6.5, 6, '#fff'); E(x + 10, y - 11 - j, 4.5, 5, '#3d3f55'); E(x + 11.5, y - 12 - j, 1, 1.2, '#fff'); }
function turtle(x, y, hop) { const s = sin(now * (hop ? 9 : 4) + x) * 2; shade(x, y + 1, 11, 3); for (const m of [-1, 1]) L([[x + m * 6, y - 3], [x + m * 11, y + s * m]], '#7cc47f', 4); E(x + 10, y - 7, 4.5, 4, '#7cc47f'); E(x + 12, y - 8, 1, 1.2, INK); dome(x, y - 2, 10, '#2f9e6f'); E(x - 3, y - 6, 2.6, 2, '#8fdca0'); E(x + 3.5, y - 6, 2.6, 2, '#8fdca0'); }
function balloonAt(x, y, tilt) { shade(x, y + 3, 10, 3); turn(x, y - 14, tilt, () => { const Q = ['#e4543f', '#ffd84a', '#3f9fd8', '#ffd84a', '#e4543f']; Q.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.ellipse(0, -30, 21 - Math.abs(i - 2) * 0.1 - i * 4.2 + 0, 23, 0, 0, TAU); g.fill(); }); L([[-10, -10], [-5, 2]], '#8a5a3a', 1.3); L([[10, -10], [5, 2]], '#8a5a3a', 1.3); B(-6, 1, 12, 9, '#b9834f', 2); }); }
/** A loose thing on its way home. */
export function item(p, o) {
  const tilt = clamp(o.vx / 260, -0.3, 0.3), hop = Math.hypot(o.vx, o.vy) > 25 || p.glow > 0;
  if (p.id === 'boat' || p.id === 'ship') sail(o.x, o.y, tilt, p.id === 'ship');
  else if (p.id === 'sheep') sheep(o.x, o.y, hop);
  else if (p.id === 'turtles') turtle(o.x, o.y, hop);
  else if (p.id === 'balloon') balloonAt(o.x, o.y, tilt);
  else { shade(o.x, o.y + 3, 8, 2.5); turn(o.x, o.y, o.vx * 0.004 + sin(now * 3) * 0.1, () => hatAt(0, 0)); }
}
const power = (p) => (p.glow > 0 ? 1 : p.on ? p.pr * 0.6 : 0.7); // how lit a machine is
const spark = (p, y) => { if (p.on && sin(now * 9 + p.x) > 0.55) L([[p.x - 4, y - 5], [p.x + 2, y - 1], [p.x - 2, y + 1], [p.x + 4, y + 6]], '#8a8fa8', 1.8); };
const blowing = (p) => w.power === 'wind' && Math.hypot(p.x - w.cl.x, p.y - w.cl.y) < 60;

export const ART = {
  carrots(p) { plants(p, (x, y, k) => { E(x, y - 1, 3.4 * k + 1, 3 * k + 1, '#f0812e'); L([[x, y - 3], [x - 4 * k, y - 5 - 9 * k]], '#3f9a4b', 2); L([[x, y - 3], [x, y - 6 - 11 * k]], '#58ad55', 2); L([[x, y - 3], [x + 4 * k, y - 5 - 9 * k]], '#3f9a4b', 2); }); },
  flowers(p) { plants(p, (x, y, k, i) => { L([[x, y], [x, y - 5 - 10 * k]], '#3f9a4b', 2); const c = ['#ff6f7d', '#fff', '#b57be0'][i % 3], r = 1.5 + 3.2 * k; for (let a = 0; a < 5; a++) E(x + cos(a * 1.257) * r, y - 6 - 10 * k + sin(a * 1.257) * r, r * 0.8, r * 0.8, c); E(x, y - 6 - 10 * k, r * 0.6, r * 0.6, '#ffc933'); }); },
  pumpkins(p) { plants(p, (x, y, k) => { const r = 3 + 5 * k; E(x - r * 0.5, y - r * 0.7, r * 0.7, r * 0.8, '#e87722'); E(x + r * 0.5, y - r * 0.7, r * 0.7, r * 0.8, '#e87722'); E(x, y - r * 0.7, r * 0.6, r * 0.85, '#f79a3c'); L([[x, y - r * 1.4], [x + 2, y - r * 1.9]], '#3f9a4b', 2.4); }); },
  corn(p) { plants(p, (x, y, k) => { const h = 6 + 17 * k; L([[x, y], [x, y - h]], '#4f9e44', 2.6); L([[x, y - h * 0.3], [x - 6 * k - 1, y - h * 0.65]], '#6cb84f', 2.4); L([[x, y - h * 0.4], [x + 6 * k + 1, y - h * 0.75]], '#6cb84f', 2.4); if (k > 0.45) E(x + 1.5, y - h * 0.68, 2.6, 5.5 * k, '#ffd23e'); }); },
  saplings(p) { plants(p, (x, y, k, i) => { const h = 4 + 16 * k, c = i % 2 ? '#3a8068' : '#4f9e70'; F([[x - 2 - 5 * k, y], [x, y - h], [x + 2 + 5 * k, y]], c); if (k > 0.5) F([[x - 4 * k, y - h * 0.42], [x, y - h - 3], [x + 4 * k, y - h * 0.42]], c); }); },
  palms(p) {
    const k = p.glow > 0 ? 1 : p.on ? p.pr : 0.7;
    for (const [dx, dy, s] of [[-24, 4, 1], [22, 0, 0.9], [0, 10, 0.75]]) {
      const x = p.x + dx, y = p.y + dy; shade(x + 4, y, 12, 3); L([[x, y], [x + 2, y - 34 * s]], '#a9784a', 5 * s);
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.62, droop = (1 - k) * 14; g.strokeStyle = mix(k, i % 2 ? '#3f9a4b' : '#58b85a', '#c9a94f'); g.lineWidth = 5.5 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 2, y - 35 * s); g.quadraticCurveTo(x + 2 + cos(a) * 13 * s, y - 41 * s + sin(a) * 11 * s, x + 2 + cos(a) * 20 * s, y - 28 * s + sin(a) * 9 * s + droop); g.stroke(); }
      if (k > 0.8) { E(x, y - 31 * s, 3, 3, '#7a4f30'); E(x + 6, y - 31 * s, 3, 3, '#7a4f30'); }
    }
  },
  barbecue(p) { const { x, y } = p; shade(x, y + 1, 15, 4); L([[x - 5, y - 8], [x - 8, y]], '#333c4d', 2.4); L([[x + 5, y - 8], [x + 8, y]], '#333c4d', 2.4); g.fillStyle = '#333c4d'; g.beginPath(); g.arc(x, y - 14, 12, 0, Math.PI); g.fill(); B(x - 13, y - 16, 26, 3, '#5c677d', 1); for (const u of [-6, 0, 6]) E(x + u, y - 17, 2.6, 1.7, p.on ? '#5b2f22' : '#c9654a'); fire(p, x, y - 16); mate(p, 30, 3, '#2f9e8f', { sad: p.on, cold: p.on ? 1 : 0 }); },
  popcorn(p) { const { x, y } = p; shade(x, y + 3, 20, 5); for (const u of [-10, 10]) E(x + u, y, 6, 6, '#ffc933'); B(x - 17, y - 14, 34, 12, '#e4543f', 3); B(x - 14, y - 38, 28, 25, '#ffffff66', 2); for (let i = 0; i < 12; i++) E(x - 10 + (i % 4) * 6.6, y - 18 - Math.floor(i / 4) * 5 - (p.glow > 0 ? Math.abs(sin(now * 9 + i)) * 12 : 0), 4, 3.6, i % 3 ? '#fff6d0' : '#ffe08a'); B(x - 17, y - 44, 34, 8, '#e4543f', 3); fire(p, x, y - 24, 0.95); mate(p, 32, 4, '#3f7fd0', { sad: p.on }); },
  bonfire(p) { const { x, y } = p; shade(x, y + 2, 20, 5); L([[x - 13, y], [x + 11, y - 8]], '#8a5a3a', 6); L([[x + 13, y], [x - 11, y - 8]], '#a86f46', 6); if (p.on) fire(p, x, y - 4, 1.25); else for (let i = 0; i < 2; i++) turn(x - 18 + i * 36, y - 8, i ? -0.6 : 0.6, () => { L([[0, 6], [0, -12]], '#8a5a3a', 1.8); E(0, -14, 4, 4.5, '#fff'); }); mate(p, 34, 5, '#f2b431', { sad: p.on }); mate(p, -34, 5, '#8a5bc0', { sad: p.on }); },
  chimney(p) { const { x, y } = p; STILL.house(x, y + 8, '#ffe8c8', '#4d6fa8', 46); F([[x - 24, y - 24], [x - 15, y - 41], [x + 15, y - 41], [x + 24, y - 24]], '#ffffffd0'); fire(p, x + 13, y - 38, 0.85); if (!p.on) smoke(x + 13, y - 42, '#ffffff', 0.5); mate(p, 38, 8, '#e77fa8', { sad: p.on }); },
  volcano(p) { const { x, y } = p; E(x + 4, y + 4, 56, 9, DARK); F([[x - 52, y + 3], [x - 15, y - 58], [x + 15, y - 58], [x + 52, y + 3]], '#8a6a5c'); F([[x + 6, y - 58], [x + 15, y - 58], [x + 52, y + 3], [x + 22, y + 3]], '#75574c'); E(x, y - 58, 15, 4.5, p.on ? '#ff7a2f' : '#54403c'); if (p.on) { const k = 1 - p.pr; for (const [u, h] of [[-8, 26], [3, 40], [11, 20]]) L([[x + u, y - 57], [x + u * 1.6, y - 57 + h * k]], '#ff7a2f', 7 * k + 1); smoke(x, y - 66, '#5c4a4a', 0.6); for (let i = 0; i < 4; i++) { const t = (now * 0.9 + i / 4) % 1; fade(k, () => E(x + (i - 1.5) * 22 * t, y - 60 - sin(t * Math.PI) * 28, 3, 3, '#ffb03a')); } }
    const sad = p.on && p.pr < 0.8; if (sad) face(x, y - 30, 2, -1, '#3d2a26'); else { L([[x - 9, y - 30], [x - 3, y - 30]], '#3d2a26', 2); L([[x + 3, y - 30], [x + 9, y - 30]], '#3d2a26', 2); g.strokeStyle = '#3d2a26'; g.beginPath(); g.arc(x, y - 27, 4, 0.3, 2.8); g.stroke(); } },
  washing(p) {
    const { x, y } = p, wet = p.on ? 1 - p.pr : 0; p.flap = (p.flap || 0) + ((blowing(p) ? 1 : 0.12) - (p.flap || 0)) * 0.12;
    for (const u of [-44, 44]) { shade(x + u, y + 1, 4, 2); L([[x + u, y], [x + u, y - 42]], '#8a5a3a', 3.4); } L([[x - 44, y - 40], [x, y - 35], [x + 44, y - 40]], '#fff', 1.6);
    if (p.on || p.glow > 0) {
      const dir = Math.sign(x - w.cl.x) || 1;
      [['#ff8f9d', -34, 17, 22], ['#fff', -13, 26, 27], ['#ffd84a', 17, 18, 19]].forEach(([c, u, wd, h], i) => {
        const f = (k) => sin(now * (6 + p.flap * 8) + i + k * 2) * 4 * p.flap + dir * p.flap * 12 * k, t = y - 37;
        g.beginPath(); g.moveTo(x + u, t); g.lineTo(x + u + wd, t); g.quadraticCurveTo(x + u + wd + f(0.5), t + h * 0.5, x + u + wd + f(1), t + h - p.flap * 5); g.lineTo(x + u + f(1), t + h - p.flap * 5); g.quadraticCurveTo(x + u + f(0.5), t + h * 0.5, x + u, t); g.fillStyle = c; g.fill();
        if (wet > 0.05) { fade(wet * 0.42, () => { g.fillStyle = '#3b6fa8'; g.fill(); }); const d = (now * 0.9 + i * 0.37) % 1; if (!blowing(p)) E(x + u + wd / 2, t + h + d * 12, 1.6, 2.4, '#3f9fe0'); }
      });
    }
    mate(p, 56, 5, '#e4543f');
  },
  windmill(p) { const { x } = p, y = p.y + 6; spin(p, 9); E(x + 4, y, 20, 5, DARK); F([[x - 16, y], [x - 10, y - 44], [x + 10, y - 44], [x + 16, y]], '#fff7ea'); F([[x + 4, y - 44], [x + 10, y - 44], [x + 16, y], [x + 6, y]], '#ecdcc4'); F([[x - 13, y - 43], [x, y - 60], [x + 13, y - 43]], '#e4543f'); B(x - 5, y - 15, 10, 15, '#a5564a', [5, 5, 0, 0]);
    turn(x, y - 45, p.ang, () => { for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); L([[0, 0], [0, -34]], '#8a5a3a', 2.4); B(1, -34, 10, 25, '#fff', 1); L([[1, -26], [11, -26]], '#c9d3df', 1); L([[1, -18], [11, -18]], '#c9d3df', 1); } E(0, 0, 3.6, 3.6, '#8a5a3a'); });
    if (p.glow > 0) for (let i = 0; i < 3; i++) B(x - 44 + i * 3, y - 5 - i * 6, 13, 7, '#d99a4e', 4); mate(p, -28, 9, '#f2b431'); },
  hat(p) { person(p.x, p.y, '#8a5bc0', { sad: low(p), hop: p.glow > 0 || (p.on && !low(p)), hair: '#d8d8e0' }); if (!p.on) hatAt(p.x, p.y - 25 - (p.glow > 0 ? Math.abs(sin(now * 8 + p.x)) * 6 : 0)); flag(p); },
  boat(p) { flag(p); if (!p.on) sail(p.x + 8, p.y, 0, false); },
  ship(p) { flag(p); if (!p.on) sail(p.x + 8, p.y, 0, true); },
  balloon(p) { E(p.x, p.y + 2, 26, 13, '#ffffff66'); flag(p, 24); if (!p.on) balloonAt(p.x, p.y, 0); mate(p, 34, 8, '#e4543f'); },
  sheep(p) { const { x, y } = p; E(x, y + 2, 32, 17, '#8fc24a'); for (let i = 0; i < 9; i++) { const a = Math.PI * (0.95 + i * 0.14), u = x + cos(a) * 34, v = y + 4 + sin(a) * 19; L([[u, v], [u, v - 11]], '#c08a58', 3); } if (p.on) flag(p, 26); else for (let i = 0; i < 3; i++) sheep(x - 13 + i * 13, y + (i % 2) * 5, p.glow > 0); },
  turtles(p) { const { x, y } = p; E(x, y + 2, 34, 19, '#d9b476'); E(x, y + 1, 29, 15, '#3fb2d0'); E(x - 3, y - 1, 21, 10, '#6fd6e4'); for (const [a, r] of [[2.6, 7], [3.6, 6], [5.6, 7]]) E(x + cos(a) * 31, y + sin(a) * 17, r, r * 0.7, '#9a9aa8'); if (p.on) flag(p, 26); else for (let i = 0; i < 3; i++) turtle(x - 14 + i * 13, y + (i % 2) * 5, p.glow > 0); },
  pond(p) {
    const f = p.glow > 0 ? Math.min(1, p.glow) : p.on ? p.pr : 0, { x, y } = p;
    E(x, y + 2, 53, 34, w.V.snow ? '#ffffff' : '#ecd6a0'); E(x, y + 1, 48, 30, '#4cb8d4'); E(x - 4, y - 3, 39, 22, '#66c9de');
    if (f < 0.4) for (let i = 0; i < 2; i++) { const a = now * 0.35 + i * 0.7, u = x + cos(a) * 27, v = y + sin(a) * 14, c = i ? '#fff' : '#f7d04a'; E(u, v + 2, 8, 3, '#ffffff66'); E(u, v - 2, 7, 5, c); E(u - sin(a) * 6, v - 8, 4, 4, c); E(u - sin(a) * 10, v - 7, 2.4, 1.5, '#f0812e'); }
    if (f > 0) fade(f, () => { E(x, y + 1, 48, 30, '#d8f0ff'); E(x - 3, y - 2, 41, 24, '#f1faff'); for (const [a, b, c, d] of [[-26, -6, -8, -10], [4, 10, 26, 4], [-14, 14, -2, 17]]) L([[x + a, y + b], [x + c, y + d]], '#a8d2ec', 1.6); });
    if (p.glow > 0) for (let i = 0; i < 4; i++) { const a = now * 1.7 + i * 1.57; person(x + cos(a) * 30, y + sin(a) * 15 + 4, ['#e4543f', '#3f7fd0', '#f2b431', '#e77fa8'][i], { lean: cos(a + 1.5) * 0.3 }); }
    else if (p.on) { mate(p, 48, 26, '#3f7fd0'); mate(p, -50, 23, '#e77fa8'); }
  },
  snowman(p) {
    const k = p.glow > 0 ? 1 : p.on ? p.pr : 0, { x } = p, y = p.y + 6, ink = w.V.snow ? '#cfe0f0' : '#ffffff';
    if (p.on || p.glow > 0) { E(x, y + 2, 16 + k * 24, 6 + k * 7, ink); if (k > 0.08) { const a = Math.min(1, k * 2), b = clamp(k * 2 - 0.7, 0, 1); E(x, y - 9 * a, 14 * a, 13 * a, '#b9cfe6'); E(x, y - 9 * a, 12.5 * a, 11.5 * a, '#fff'); if (b > 0) { E(x, y - 27 * b - 3, 10 * b, 10 * b, '#b9cfe6'); E(x, y - 27 * b - 3, 8.8 * b, 8.8 * b, '#fff'); if (p.glow > 0) { face(x, y - 32, 0.95, 1); F([[x, y - 29], [x + 10, y - 27], [x, y - 26]], '#f0812e'); B(x - 9, y - 23, 18, 4, '#e4543f', 2); B(x - 7, y - 49, 14, 11, '#333c4d', 1); B(x - 11, y - 40, 22, 3, '#333c4d', 1); } } } }
    mate(p, -30, 8, '#2f9e8f'); mate(p, 31, 10, '#f2b431');
  },
  nana(p) {
    const { x, y } = p; shade(x, y + 3, 28, 7); L([[x - 24, y + 2], [x - 18, y - 9], [x + 8, y - 7], [x + 22, y - 25]], '#4d6fa8', 4); L([[x - 14, y - 9], [x - 12, y + 3]], '#8aa3cc', 2.4); L([[x + 8, y - 7], [x + 10, y + 3]], '#8aa3cc', 2.4);
    L([[x - 20, y - 11], [x - 4, y - 13]], '#f6cfa6', 5); L([[x - 4, y - 13], [x + 9, y - 17]], p.act > 0 ? '#6a8ad0' : '#e77fa8', 11); E(x + 16, y - 27, 7, 7, p.on ? mix(clamp(p.pr, 0, 1), '#f6cfa6', '#ff8a6a') : '#f6cfa6'); E(x + 19, y - 32, 7, 5, '#e8e8f0'); E(x + 23, y - 28, 4, 5, '#e8e8f0'); snooze(p, x + 15, y - 27);
  },
  hammock(p) { const { x, y } = p; for (const m of [-1, 1]) { shade(x + m * 32, y + 1, 7, 2.5); L([[x + m * 32, y], [x + m * 30, y - 34]], '#a9784a', 5); } g.strokeStyle = '#e4543f'; g.lineWidth = 9; g.beginPath(); const s = sin(now * 1.6) * 2; g.moveTo(x - 28, y - 26); g.quadraticCurveTo(x + s, y + 4, x + 28, y - 26); g.stroke(); L([[x - 14 + s, y - 13], [x + 6 + s, y - 12]], '#2f9e8f', 9); E(x + 15 + s, y - 17, 6.5, 6.5, p.on ? mix(clamp(p.pr, 0, 1), '#b97a4e', '#e0563a') : '#b97a4e'); B(x + 9 + s, y - 25, 13, 5, '#ffd84a', 2); snooze(p, x + 15 + s, y - 17); },
  cow(p) { const { x, y } = p, c = p.on ? mix(clamp(p.pr, 0, 1), '#ffffff', '#ffc4b0') : '#fff'; shade(x, y + 2, 27, 6); for (const u of [-14, -7, 8, 14]) B(x + u - 2.5, y - 10, 5, 12, '#fff', 1); B(x - 20, y - 30, 38, 22, c, 9); E(x - 8, y - 23, 7, 5, '#4a4a5a'); E(x + 8, y - 16, 5, 4, '#4a4a5a'); L([[x - 20, y - 26], [x - 27, y - 12 + sin(now * 3) * 3]], '#fff', 2.6); B(x + 12, y - 39, 17, 18, c, 7); B(x + 13, y - 28, 17, 9, '#f8b4c0', 4); E(x + 18, y - 24, 1, 1.4, INK); E(x + 25, y - 24, 1, 1.4, INK); L([[x + 13, y - 38], [x + 9, y - 42]], '#4a4a5a', 3); L([[x + 28, y - 38], [x + 32, y - 42]], '#4a4a5a', 3); if (p.on) { E(x + 17, y - 33, 1.2, 1.6, INK); E(x + 24, y - 33, 1.2, 1.6, INK); const d = (now * 1.1) % 1; E(x + 30, y - 36 + d * 9, 1.8, 2.6, '#3f9fe0'); } else snooze(p, x + 21, y - 33); },
  icecream(p) {
    const { x, y } = p, m = p.on ? (1 - p.pr) * (1 - p.left / p.full) : 0; shade(x, y + 4, 26, 6); for (const u of [-11, 11]) E(x + u, y + 1, 6, 6, '#333c4d'); B(x - 20, y - 20, 40, 19, '#ff9fb2', 5); B(x - 20, y - 11, 40, 4, '#fff'); L([[x + 14, y - 20], [x + 14, y - 46]], '#8a5a3a', 2);
    [['#fff', -12], ['#ffc0cf', -3], ['#a6e3c5', 6]].forEach(([c, u]) => { F([[x + u - 3.5, y - 24], [x + u + 3.5, y - 24], [x + u, y - 15]], '#d99a4e'); E(x + u, y - 27 + m * 5, 4.6 + m * 2.5, 5 - m * 2.4, c); if (m > 0.1) L([[x + u + 3, y - 24], [x + u + 3, y - 24 + m * 15]], c, 2.4); });
    dome(x + 4, y - 42, 21, '#e4543f'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + 4, y - 63); g.quadraticCurveTo(x - 5, y - 54, x - 4, y - 42); g.lineTo(x + 12, y - 42); g.quadraticCurveTo(x + 13, y - 54, x + 4, y - 63); g.fill(); mate(p, -32, 4, '#3f7fd0');
  },
  candyfloss(p) { const { x, y } = p, m = p.on ? (1 - p.pr) * (1 - p.left / p.full) : 0; shade(x, y + 4, 24, 6); B(x - 19, y - 18, 38, 20, '#8a5bc0', 5); B(x - 19, y - 10, 38, 4, '#ffd84a'); for (const [u, c] of [[-13, '#ffb3d1'], [0, '#a8e0ff'], [13, '#ffb3d1']]) { L([[x + u, y - 18], [x + u, y - 32]], '#fff', 2); const r = 9 - m * 5; E(x + u, y - 38 + m * 7, r, r * 1.15, c); E(x + u - 4, y - 34 + m * 6, r * 0.6, r * 0.6, c); E(x + u + 4, y - 42 + m * 8, r * 0.6, r * 0.6, c); } mate(p, 32, 4, '#e77fa8'); mate(p, -32, 5, '#f2b431'); },
  mud(p) { const { x, y } = p, k = p.glow > 0 ? 1 : p.on ? p.pr : 0.35; E(x, y + 3, 46, 24, '#a8794a'); E(x, y + 3, 42, 20, mix(k, '#6b4326', '#c79a66')); if (k < 0.5) for (const [a, b, c, d] of [[-20, 0, -6, 6], [4, -4, 18, 4], [-4, 10, 10, 12]]) L([[x + a, y + b], [x + c, y + d]], '#9a7244', 1.6); for (let i = 0; i < 3; i++) { const u = x - 22 + i * 22, v = y + (i % 2) * 7 - (p.glow > 0 ? Math.abs(sin(now * 7 + i)) * 5 : 0); E(u, v - 6, 10, 7.5, '#f8a9b8'); if (k > 0.8) E(u - 3, v - 3, 7, 4, '#7a4e2e'); E(u + 8, v - 9, 6, 5.5, '#f8a9b8'); E(u + 13, v - 8, 2.6, 3, '#e88aa0'); F([[u + 4, v - 13], [u + 5, v - 18], [u + 9, v - 14]], '#e88aa0'); E(u + 9, v - 10.5, 1, 1.2, INK); } },
  crows(p) { const { x, y } = p; for (let i = 0; i < 4; i++) { const u = x - 33 + i * 22; L([[u, y + 8], [u, y - 14]], '#4f9e44', 2.6); E(u + 2, y - 10, 3, 6, p.on && p.left / p.full < 0.5 && i % 2 ? '#d9c79a' : '#ffd23e'); L([[u, y - 2], [u - 6, y - 9]], '#6cb84f', 2.4); }
    L([[x, y + 8], [x, y - 32]], '#8a5a3a', 3.4); L([[x - 17, y - 21], [x + 17, y - 21]], '#8a5a3a', 3.4); F([[x - 14, y - 26], [x + 14, y - 26], [x + 9, y - 4], [x - 9, y - 4]], '#3f7fd0'); E(x, y - 33, 7, 7, '#f3dcc0'); face(x, y - 33, 0.8, p.on ? -1 : 1); F([[x - 11, y - 37], [x + 11, y - 37], [x + 2, y - 50]], '#c98d55');
    if (p.on) for (let i = 0; i < 5; i++) { const a = now * 1.3 + i * 1.26, r = 26 + p.pr * 26, u = x + cos(a) * r, v = y - 16 + sin(a) * r * 0.5 - p.pr * 14, f = sin(now * 14 + i) * 6; L([[u - 9, v - f], [u, v], [u + 9, v - f]], '#2b2b3d', 3.4); E(u, v, 4, 3, '#2b2b3d'); F([[u + 3, v - 1], [u + 8, v], [u + 3, v + 2]], '#f0a02e'); } },
  apples(p) { const { x, y } = p, s = p.on && blowing(p) ? sin(now * 20) * 2 : 0; E(x + 4, y + 2, 28, 7, DARK); B(x - 4, y - 20, 8, 22, '#8a5a3a', 2); for (const [a, b, r] of [[0, -42, 21], [-16, -32, 14], [16, -32, 14]]) E(x + a + s, y + b, r, r, '#4fa84c'); E(x - 6 + s, y - 49, 8, 7, '#ffffff30'); for (let i = 0; i < 7; i++) { const u = -20 + i * 6.6, v = -34 - (i % 3) * 8, gone = p.glow > 0 || (p.on && p.pr > (i + 1) / 8); E(x + u + (gone ? 0 : s), gone ? y + 3 + (i % 2) * 4 : y + v, 3.7, 3.7, '#e4543f'); } B(x + 25, y - 5, 17, 11, '#c98d55', 3); if (p.glow > 0) for (const u of [29, 34, 38]) E(x + u, y - 6, 3.6, 3.6, '#e4543f'); mate(p, -34, 6, '#e77fa8'); },
  ski(p) { const { x, y } = p, k = p.glow > 0 ? 1 : p.on ? p.pr : 0.75; F([[x - 48, y + 18], [x - 8, y - 46], [x + 12, y - 46], [x + 48, y + 18]], '#9a8a7c'); F([[x - 48, y + 18], [x - 26, y - 17], [x - 12, y + 18]], '#86776a'); fade(k, () => { F([[x - 46, y + 19], [x - 9, y - 47], [x + 13, y - 47], [x + 46, y + 19]], '#ffffff'); L([[x + 2, y - 44], [x - 12, y - 24], [x + 14, y - 4], [x - 8, y + 16]], '#c4dcf0', 3); }); for (const [u, v, c] of [[-16, -22, '#e4543f'], [20, -4, '#3f7fd0']]) { L([[x + u, y + v], [x + u, y + v - 13]], INK, 1.6); F([[x + u, y + v - 13], [x + u + 9, y + v - 10], [x + u, y + v - 7]], c); } if (p.glow > 0) { const t = (now * 0.55) % 1; person(x + 2 + sin(t * 9) * 13, y - 38 + t * 52, '#e4543f', { lean: cos(t * 9) * 0.4 }); } else mate(p, 38, 18, '#e4543f'); mate(p, -40, 20, '#f2b431'); },
  yeti(p) { const { x, y } = p, j = p.glow > 0 ? Math.abs(sin(now * 7)) * 5 : 0, c = '#9fd8ee'; E(x, y + 3, 24, 6, '#4a6a8a40'); E(x, y - 16 - j, 19, 20, '#5fa6c8'); E(x, y - 16 - j, 17.5, 18.5, c); E(x, y - 36 - j, 15, 13, '#5fa6c8'); E(x, y - 36 - j, 13.5, 11.5, c); E(x, y - 34 - j, 9.5, 7, '#eefaff'); face(x, y - 36 - j, 1.35, low(p) || p.act > 0 ? -1 : 1); for (const m of [-1, 1]) { F([[x + m * 8, y - 45 - j], [x + m * 14, y - 53 - j], [x + m * 13, y - 41 - j]], '#fff4d0'); E(x + m * 9, y + 1, 7, 4, '#5fa6c8'); } const b = p.glow > 0 ? 1 : p.on ? p.pr : 0.3; F([[x + 14, y - 14], [x + 40, y - 14], [x + 34, y + 1], [x + 20, y + 1]], '#e4543f'); if (b > 0.05) { E(x + 27, y - 14 - b * 5, 12, 3 + b * 8, '#fff'); if (p.glow > 0) E(x + 27, y - 28, 3, 3, '#ff4f6a'); } },
  kite(p) { const { x, y } = p, up = p.glow > 0 ? 1 : p.on ? p.pr : 0.6, u = x - 16 + sin(now * 1.7) * 9 * up, v = y - 4 - up * 52 + cos(now * 2.1) * 3; mate(p, 20, 6, '#8a5bc0'); g.strokeStyle = '#ffffffcc'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 13, y - 10); g.quadraticCurveTo(x + 6, y - 24 * up, u, v); g.stroke(); turn(u, v, 0.2 + (1 - up) * 1.2, () => { F([[0, -18], [12, 0], [0, 20], [-12, 0]], '#e4543f'); F([[0, -18], [12, 0], [0, 0]], '#ffd84a'); F([[-12, 0], [0, 0], [0, 20]], '#3f9fd8'); for (let i = 0; i < 3; i++) E(sin(now * 6 + i) * 4, 25 + i * 7, 3, 2, ['#ffd84a', '#e4543f', '#3f9fd8'][i]); }); },
  clock(p) { const { x, y } = p, k = power(p); E(x + 4, y + 4, 24, 6, DARK); B(x - 15, y - 66, 30, 70, '#e9b98a', 2); B(x + 6, y - 66, 9, 70, '#d39f70', 1); F([[x - 19, y - 64], [x, y - 90], [x + 19, y - 64]], '#5a4f8a'); E(x, y - 50, 13, 13, '#5a4f8a'); E(x, y - 50, 11, 11, mix(k, '#fff6d0', '#a8a4b4')); const a = p.glow > 0 ? now * 5 : p.on ? 2 : now * 0.3; L([[x, y - 50], [x + sin(a) * 8, y - 50 - cos(a) * 8]], INK, 2); L([[x, y - 50], [x + sin(a / 12) * 5, y - 50 - cos(a / 12) * 5]], INK, 2.4); B(x - 6, y - 16, 12, 20, '#7a4f38', [6, 6, 0, 0]); spark(p, y - 32); mate(p, 30, 6, '#2f9e8f'); },
  tram(p) { const { x, y } = p, k = power(p), s = p.glow > 0 ? sin(now * 2) * 16 : 0; L([[x - 48, y + 7], [x + 48, y + 7]], '#7c8398', 2); L([[x - 48, y - 46], [x + 48, y - 46]], '#5c677d', 1.4); L([[x + s, y - 34], [x + s + 6, y - 46]], '#5c677d', 2); shade(x + s, y + 7, 34, 4); B(x - 32 + s, y - 34, 64, 38, '#e4543f', 7); B(x - 32 + s, y - 10, 64, 5, '#fff4d0'); for (const u of [-26, -8, 10]) B(x + u + s, y - 28, 15, 14, mix(k, '#fff3a8', '#6a7690'), 2); for (const u of [-18, 18]) E(x + u + s, y + 4, 5, 5, INK); E(x + 29 + s, y - 4, 3, 3, mix(k, '#fff3a8', '#8a8f9c')); spark(p, y - 42); mate(p, -42, 20, '#3f7fd0'); mate(p, -30, 22, '#f2b431'); },
  robot(p) { const { x, y } = p, k = power(p), j = p.glow > 0 ? sin(now * 9) * 3 : 0, d = p.on ? 0.24 : 0; shade(x, y + 2, 18, 5); for (const u of [-6, 6]) B(x + u - 3, y - 8, 6, 9, '#5c677d', 1); B(x - 13, y - 30, 26, 23, '#8fb4cc', 4); B(x - 7, y - 25, 14, 10, '#33405c', 2); for (let i = 0; i < 3; i++) E(x - 4 + i * 4, y - 20, 1.6, 1.6, k > (i + 0.5) / 3 ? '#7cf08a' : '#e4543f'); L([[x - 13, y - 25], [x - 21, y - 16 - (p.glow > 0 ? 14 + j : 0)]], '#5c677d', 4); L([[x + 13, y - 25], [x + 21, y - 16 - (p.glow > 0 ? 14 - j : 0)]], '#5c677d', 4); turn(x, y - 31, d + j * 0.03, () => { B(-12, -19, 24, 18, '#a9cade', 5); for (const u of [-5, 5]) { E(u, -11, 3.6, 3.6, '#33405c'); if (p.on && p.pr < 0.5) L([[u - 2, -11], [u + 2, -11]], '#a9cade', 1.4); else E(u, -11, 2, 2, '#7cf0e0'); } L([[-3, -5], [3, -5]], '#33405c', 1.6); L([[0, -19], [0, -26]], '#5c677d', 2); E(0, -27, 3, 3, mix(k, '#ffe04d', '#8a8f9c')); }); spark(p, y - 58); },
  fountain(p) { const { x, y } = p, k = p.glow > 0 ? 1 : p.on ? p.pr : 0.6; E(x, y + 6, 38, 18, '#9aa3b5'); E(x, y + 3, 38, 17, '#dfe4ec'); E(x, y + 3, 32, 13, mix(k, '#4cb8d4', '#b9ad9a')); B(x - 5, y - 26, 10, 30, '#cfd6e2', 2); E(x, y - 26, 16, 5, '#dfe4ec'); E(x, y - 27, 12, 3, mix(k, '#4cb8d4', '#b9ad9a')); if (k > 0.3) for (const m of [-1, 0, 1]) { g.strokeStyle = '#bfeaf8'; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(x, y - 30); g.quadraticCurveTo(x + m * 12, y - 30 - 26 * k, x + m * 25, y + 2); g.stroke(); } mate(p, 44, 12, '#e77fa8'); },
  lighthouse(p) { const { x, y } = p, k = power(p); E(x + 3, y + 4, 26, 7, DARK); E(x, y + 2, 24, 8, '#9a9aa8'); F([[x - 14, y], [x - 9, y - 60], [x + 9, y - 60], [x + 14, y]], '#fff'); for (const i of [0, 1, 2]) F([[x - 13.4 + i * 1.7, y - 6 - i * 20], [x - 12.6 + i * 1.7, y - 16 - i * 20], [x + 12.6 - i * 1.7, y - 16 - i * 20], [x + 13.4 - i * 1.7, y - 6 - i * 20]], '#e4543f'); B(x - 12, y - 62, 24, 4, '#33405c', 1); B(x - 7, y - 74, 14, 12, mix(k, '#fff3a8', '#7c8398'), 1); F([[x - 10, y - 73], [x, y - 84], [x + 10, y - 73]], '#e4543f'); if (p.glow > 0) { const a = sin(now * 1.6) * 0.7; for (const m of [0, Math.PI]) turn(x, y - 68, a + m, () => fade(0.5, () => F([[0, 0], [72, -16], [72, 16]], '#fff3a8'))); } spark(p, y - 50); mate(p, -30, 8, '#8a5bc0'); },
  iceslide(p) { const { x, y } = p, k = p.glow > 0 ? 1 : p.on ? p.pr : 0.4, c = mix(k, '#d8f0ff', '#8fb8c8'); shade(x, y + 6, 42, 7); for (const u of [-30, -14]) L([[x + u, y + 4], [x + u, y - 40]], '#5866b8', 3); for (let i = 0; i < 5; i++) L([[x - 30, y - i * 9], [x - 14, y - i * 9]], '#7a7fe0', 2.4); g.strokeStyle = '#7a7fe0'; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 18, y - 42); g.quadraticCurveTo(x + 2, y - 2, x + 38, y + 3); g.stroke(); g.strokeStyle = c; g.lineWidth = 11; g.stroke(); if (p.glow > 0) { const t = (now * 0.7) % 1; person(x - 18 + t * 56, y - 40 + sqrt(t) * 44, ['#e4543f', '#f2b431', '#3f7fd0'][Math.floor(now * 0.7) % 3], { lean: 0.5 - t * 0.5 }); } mate(p, -42, 8, '#e77fa8'); },
  fireworks(p) { const { x, y } = p; shade(x, y + 3, 26, 5); B(x - 23, y - 6, 46, 9, '#7a5238', 2); [['#e4543f', -15], ['#ffd84a', 0], ['#3f9fd8', 15]].forEach(([c, u], i) => { if (p.glow <= 0) { B(x + u - 4, y - 28, 8, 23, c, 1); F([[x + u - 6, y - 27], [x + u, y - 38], [x + u + 6, y - 27]], '#fff'); } else { const t = (now * 0.8 + i / 3) % 1, h = 50 + i * 16, r = t < 0.4 ? 0 : (t - 0.4) * 52; if (!r) E(x + u, y - 10 - (t / 0.4) * h, 3, 5, c); else fade(1.5 - t * 1.5, () => { for (let k = 0; k < 12; k++) { const a = (k * TAU) / 12; L([[x + u * 1.8 + cos(a) * r * 0.6, y - 10 - h + sin(a) * r * 0.6], [x + u * 1.8 + cos(a) * r, y - 10 - h + sin(a) * r]], c, 3); } }); } }); spark(p, y - 40); mate(p, 36, 8, '#f2b431'); mate(p, -36, 8, '#e77fa8'); },
  ferris(p) { const { x, y } = p, k = power(p); spin(p, 1.4, 'zap'); shade(x, y + 6, 30, 6); L([[x - 20, y + 5], [x, y - 38], [x + 20, y + 5]], '#c9b4e8', 4); g.strokeStyle = mix(k, '#ffd84a', '#7c7aa0'); g.lineWidth = 3; g.beginPath(); g.arc(x, y - 38, 34, 0, TAU); g.stroke(); for (let i = 0; i < 8; i++) { const a = p.ang + (i * TAU) / 8, u = x + cos(a) * 34, v = y - 38 + sin(a) * 34; L([[x, y - 38], [u, v]], '#c9b4e8', 1.6); dome(u, v + 3, 6, ['#e4543f', '#3f9fd8', '#ffd84a', '#5fc27a'][i % 4]); B(u - 5, v + 3, 10, 5, '#fff', 2); if (k > 0.6) E(x + cos(a + 0.39) * 34, y - 38 + sin(a + 0.39) * 34, 2.2, 2.2, '#fff6c0'); } E(x, y - 38, 5, 5, '#e77fa8'); spark(p, y - 38); mate(p, 34, 12, '#3f7fd0'); },
  bouncy(p) { const { x, y } = p, k = p.glow > 0 ? 1 : p.on ? 0.25 + p.pr * 0.75 : 0.85, h = 34 * k; shade(x, y + 5, 40, 7); B(x - 36, y - 10 * k, 72, 13 * k + 4, '#e77fa8', 8 * k); for (const m of [-1, 1]) { B(x + m * 28 - 8, y - h, 16, h, '#8a5bc0', 7); F([[x + m * 28 - 10, y - h + 2], [x + m * 28 + (1 - k) * 12 * m, y - h - 17 * k], [x + m * 28 + 10, y - h + 2]], '#ffd84a'); } B(x - 22, y - h * 0.75, 44, h * 0.55, '#c9a0ea', 6); for (const m of [-1, 0, 1]) person(x + m * 14, y - 7 * k - (p.glow > 0 ? Math.abs(sin(now * 6 + m)) * 17 : 0), ['#e4543f', '#3f7fd0', '#f2b431'][m + 1], { sad: p.on && p.pr < 0.6 }); },
  lanterns(p) { const { x, y } = p, k = p.glow > 0 ? 1 : p.on ? p.pr : 0.25; for (let i = 0; i < 6; i++) { const u = x - 32 + i * 13 + sin(now * 1.3 + i) * 4 * k, v = y + 2 - k * (26 + (i % 3) * 15) + cos(now * 1.7 + i) * 2 - (i % 2) * 4; E(u, v - 6, 12, 14, '#ffb03a33'); B(u - 6, v - 14, 12, 15, i % 2 ? '#ff8a4a' : '#ffc04a', 4); B(u - 3, v - 5, 6, 5, '#fff3a8', 2); } mate(p, 38, 9, '#2f9e8f'); mate(p, -40, 9, '#e4543f'); },
};
const sqrt = Math.sqrt;
function snooze(p, x, y) {
  if (p.on) { E(x - 3, y, 1, 1.4, INK); E(x + 3, y, 1, 1.4, INK); L([[x - 2, y + 5], [x + 2, y + 5]], INK, 1.2); const d = (now * 1.1) % 1; E(x - 7, y - 4 + d * 9, 1.6, 2.3, '#3f9fe0'); return; }
  L([[x - 4, y], [x - 1.5, y]], INK, 1.3); L([[x + 1.5, y], [x + 4, y]], INK, 1.3);
  const z = (now * 0.4) % 1; fade(1 - z, () => { g.fillStyle = INK; g.font = '800 11px Baloo, sans-serif'; g.fillText('z', x - 14 - z * 6, y - 8 - z * 14); });
}
function spin(p, top, by = 'wind') {
  const dt = clamp(now - (p.spunAt ?? now), 0, 0.1); p.spunAt = now; p.spin ??= 0.3;
  if (p.glow > 0 || (by === 'wind' && blowing(p))) p.spin = Math.min(top, p.spin + dt * top); else p.spin = Math.max(p.on && by === 'zap' ? 0 : 0.3, p.spin - dt * 2);
  p.ang = (p.ang || 0) + p.spin * dt;
}

/** What a critter hides in, by the weather that finds it. k: 0 hidden to 1 found. */
export const HIDE = {
  rain(x, y, k) { shade(x, y + 1, 13, 4); F([[x - 12, y - 15], [x + 12, y - 15], [x + 9, y], [x - 9, y]], '#c9654a'); B(x - 14, y - 18, 28, 5, '#e07a5c', 2); E(x, y - 17, 10, 2.6, '#5b3a28'); if (k > 0 && k < 1) { L([[x, y - 17], [x, y - 17 - 16 * k]], '#3f9a4b', 3); E(x - 5, y - 17 - 9 * k, 5 * k, 3 * k, '#58ad55'); E(x + 5, y - 17 - 13 * k, 5 * k, 3 * k, '#58ad55'); } },
  wind(x, y, k) { const s = k > 0 ? sin(now * 40) * 2 : 0, h = 30 * (1 - k * 0.5); shade(x + 2, y + 1, 19, 5); g.fillStyle = '#e8a23a'; g.beginPath(); g.moveTo(x - 18, y); g.quadraticCurveTo(x - 14 + s, y - h, x + s, y - h); g.quadraticCurveTo(x + 14 + s, y - h, x + 18, y); g.fill(); for (let i = 0; i < 9; i++) turn(x - 12 + (i % 5) * 6 + s, y - 5 - (i * 7) % (h - 6), i, () => E(0, 0, 4.5, 2.4, ['#e4543f', '#f4c03c', '#d9772e'][i % 3])); },
  frost(x, y, k) { shade(x, y + 1, 12, 4); B(x - 3, y - 14, 6, 14, '#c3cad6', 1); E(x, y - 15, 15, 5, '#dfe4ec'); E(x, y - 16, 11, 3.2, k > 0 ? mix(clamp(k, 0, 1), '#f4fbff', '#5fd0d3') : '#5fd0d3'); },
  shade(x, y, k) { shade(x, y + 2, 19, 5); B(x - 18, y - 15, 36, 17, '#8a5a3a', 8); E(x + 15, y - 6.5, 5, 8, '#d9a872'); E(x + 15, y - 6.5, 3, 5, '#4b3324'); E(x - 7, y - 15, 9, 3.5, '#58ad55'); if (!k) { const z = (now * 0.4) % 1; fade(1 - z, () => { g.fillStyle = INK; g.font = '800 12px Baloo, sans-serif'; g.fillText('z', x + 8 + z * 6, y - 18 - z * 14); }); } },
  zap(x, y, k) { shade(x, y + 2, 14, 4); B(x - 12, y - 24, 24, 26, '#5c677d', 3); B(x - 9, y - 21, 18, 13, k > 0 ? '#7cf0e0' : '#33405c', 2); F([[x + 2, y - 7], [x - 4, y - 2], [x, y - 2], [x - 2, y + 1], [x + 4, y - 4], [x, y - 4]], '#ffc933'); if (sin(now * 8) > 0.6) L([[x - 5, y - 28], [x, y - 32], [x - 1, y - 27], [x + 5, y - 31]], '#ffc933', 1.8); },
};
