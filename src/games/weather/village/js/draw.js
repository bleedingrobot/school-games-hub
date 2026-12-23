/** Draws Tiny Weather: the village (painted once), then everything that moves, the clouds, the wishes and the words. */
import { ART, B, BEDS, E, F, HIDE, L, STILL, bed, critter, heart, item, mix, person, star, use } from './art.js';
import { CRITTERS } from './days.js';
import { fx } from './fx.js';
import { CLOUDS } from './things.js';
import { REACH, TALL, UP, WIDE } from './world.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2, INK = '#1f3a5f', sin = Math.sin, cos = Math.cos;
let cv, g, bg, now = 0;
export const view = { K: 1, X: 0, Y: 0, w: 0, h: 0, dr: 1, g: TALL };
const fade = (a, f) => { g.globalAlpha = clamp(a, 0, 1); f(); g.globalAlpha = 1; };
const at = (c) => c.setTransform(view.dr * view.K, 0, 0, view.dr * view.K, view.X * view.dr, view.Y * view.dr);
const pen = (c) => { g = c; use(c, now, use.w); };

export function setup(canvas) { cv = canvas; g = cv.getContext('2d'); bg = document.createElement('canvas'); size(); window.addEventListener('resize', size); }
/** The layout that makes the village biggest beside the buttons: upright on phones, lying down on wide screens. */
export function size() {
  const w = window.innerWidth, h = window.innerHeight, room = (G) => (G.tall ? { x: 0, y: 58, w, h: h - 58 - 104 } : { x: 0, y: 0, w: w - (h < 460 ? 92 : 128), h });
  const fit = (G) => { const r = room(G); return Math.min(r.w / G.W, r.h / G.H); };
  const G = fit(TALL) > fit(WIDE) ? TALL : WIDE, r = room(G), K = fit(G);
  Object.assign(view, { w, h, g: G, K, X: r.x + (r.w - G.W * K) / 2, Y: r.y + (r.h - G.H * K) * (G.tall ? 0.6 : 0.75), dr: Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (w * h))) });
  cv.width = Math.round(w * view.dr); cv.height = Math.round(h * view.dr);
  painted = '';
  document.body.classList.toggle('tall', G.tall);
}
let painted = '';
/** A point of the window as a spot of the village. */
export const spotOf = (x, y) => [(x - view.X) / view.K, (y - view.Y) / view.K];

// ---------------------------------------------------------------- the village, painted once
function paint(w) {
  const { V } = w, G = w.g, T = G.tall, P = (a, b) => G.at(a, b);
  bg.width = cv.width; bg.height = cv.height;
  const keep = g; pen(bg.getContext('2d')); at(g);
  const x0 = -view.X / view.K - 2, x1 = (view.w - view.X) / view.K + 2, y0 = -view.Y / view.K - 2, y1 = (view.h - view.Y) / view.K + 2, wd = x1 - x0, hz = T ? 76 : 88;
  const ramp = (a, b, cs) => { const r = g.createLinearGradient(0, a, 0, b); cs.forEach((c, i) => r.addColorStop(i / (cs.length - 1), c)); return r; };
  const box = (c, a, b) => { g.fillStyle = c; g.fillRect(x0, a, wd, b - a); };
  let q = 7; const rs = () => (q = (q * 16807) % 2147483647) / 2147483647;
  box(ramp(y0, hz, V.sky), y0, hz + 12);
  if (V.night) for (let i = 0; i < 90; i++) E(x0 + rs() * wd, y0 + rs() * (hz - y0 - 20), 0.6 + rs() * 1.1, 0.6 + rs() * 1.1, '#fff');
  else for (let i = 0; i < 5; i++) { const x = x0 + ((i + rs()) / 5) * wd, y = y0 + (0.15 + rs() * 0.4) * (hz - y0); g.globalAlpha = 0.55; for (const [a, b, r] of [[-15, 2, 9], [0, -3, 13], [15, 2, 10]]) E(x + a, y + b, r * 1.4, r * 0.75, '#fff'); g.globalAlpha = 1; }
  // Far away: hills, mountains, rooftops or open sea.
  if (V.peaks) for (let i = 0; i <= wd / 90 + 1; i++) { const x = x0 + i * 90 + rs() * 30, h = 46 + rs() * 34; F([[x - 70, hz + 8], [x, hz - h], [x + 70, hz + 8]], i % 2 ? '#8fa9cc' : '#7b97bf'); F([[x - 24, hz + 8 - (h + 8) * 0.66], [x, hz - h], [x + 24, hz + 8 - (h + 8) * 0.66], [x + 8, hz + 3 - (h + 8) * 0.58], [x - 6, hz + 8 - (h + 8) * 0.68]], '#fff'); }
  if (V.blocks) for (let i = 0; i <= wd / 34 + 1; i++) { const x = x0 + i * 34, h = 22 + rs() * 44; B(x, hz - h, 30, h + 10, ['#c98aa4', '#b67a9c', '#d69aa6'][i % 3], 2); for (let v = hz - h + 6; v < hz - 4; v += 10) for (const u of [6, 18]) if (rs() > 0.4) B(x + u, v, 6, 5, '#ffe6a8', 1); }
  V.hills.length && [...Array(Math.ceil(wd / 150) + 2)].forEach((_, i) => E(x0 + i * 150, hz + 14, 125, V.snow ? 40 : 54, V.hills[i % 2]));
  const sea = ['#5fd0d3', '#37b3c6', '#1f86a8'], dark = ['#3f7fb0', '#2f5f9a', '#24407c'], S = V.night ? dark : sea, sand = V.night ? '#b89ac0' : V.blocks ? '#d9dce4' : '#ffe3a1';
  if (V.island) {
    box(ramp(hz - 10, y1, S), hz - 8, y1);
    g.lineJoin = 'round';
    const [ex, ey] = P(400, 500), box2 = (m, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(-10 - m, hz + 4 - m, ex + (T ? 20 : 8) + m * 2, ey - hz + (T ? 12 : 22) + m * 2, 60); g.fill(); };
    box2(13, '#ffffff99'); box2(8, sand); box2(-6, '#ffd98a'); g.fillStyle = ramp(hz, ey, V.ground); g.beginPath(); g.roundRect(-2, hz + 12, ex + (T ? 4 : -14), ey - hz - (T ? 14 : 6), 52); g.fill();
  } else {
    g.fillStyle = ramp(hz - 20, T ? 500 : 400, V.ground); g.beginPath(); g.moveTo(x0, hz); for (let x = x0; x <= x1 + 10; x += 10) g.lineTo(x, hz - 2 + sin(x / 47) * 6); g.lineTo(x1, y1); g.lineTo(x0, y1); g.fill();
  }
  const land = (x, y) => { const [a, b] = G.back(x, y); return (!V.sea || b < 490) && (!V.island || (a > 12 && a < 388 && b > 90)); };
  for (let i = 0; i < 190; i++) { const x = x0 + rs() * wd, y = hz + 16 + rs() * (y1 - hz); if (land(x, y)) L([[x - 2.5, y - 4], [x, y], [x + 2.5, y - 5]], V.snow ? '#a9c4dc88' : V.night ? '#7fc0a855' : '#3f8a3a44', 1.6); }
  const line = (pts, c, k) => L(pts.map(([a, b]) => P(a, b)), c, k);
  for (const [c, k] of [[V.path[0], 19], [V.path[1], 15]]) {
    for (const a of [138, 262]) line([[a, 150], [a, 498]], c, k);
    for (const b of [160, 272, 385, 482]) line([[138, b], [262, b]], c, k);
    line([[200, 130], [200, 160]], c, k);
    if (!V.island) { line([[T ? x0 : -40, 272], [138, 272]], c, k); line([[262, 385], [T ? x1 : 440, 385]], c, k); }
  }
  if (V.blocks) for (const a of [138, 262]) for (let b = 156; b < 500; b += 14) line([[a, b], [a, b + 6]], '#ffffff88', 1.6);
  if (V.sea && !V.island) {
    // The shore: along the bottom when upright, down the right side when lying down.
    const edge = (off, amp, k, c) => { g.fillStyle = c; g.beginPath(); if (T) { g.moveTo(x0, y1); for (let x = x0; x <= x1 + 8; x += 8) g.lineTo(x, off + sin(x / k) * amp); g.lineTo(x1, y1); } else { const X = P(0, off)[0]; g.moveTo(x1, hz - 6); for (let y = hz - 6; y <= y1 + 8; y += 8) g.lineTo(X + sin(y / k) * amp, y); g.lineTo(x1, y1); } g.fill(); };
    edge(497, 5, 38, sand); edge(512, 4, 29, '#ffffffcc'); edge(517, 4, 29, T ? ramp(515, y1, S) : ramp(hz, y1, S));
  }
  if (V.sea) { // a jetty for the boats
    const [x, y] = P(26, 510);
    if (T) { B(x + 12, y + 14, 4, 60, '#7a4f38'); B(x - 12, y, 22, 66, '#b9835a', 2); for (let v = 8; v < 66; v += 9) L([[x - 11, y + v], [x + 9, y + v]], '#96664a', 1.3); } else { B(x, y - 14, 70, 20, '#b9835a', 2); B(x, y + 6, 70, 5, '#7a4f38'); for (let v = 8; v < 70; v += 9) L([[x + v, y - 13], [x + v, y + 5]], '#96664a', 1.3); }
  }
  const all = V.still.map(([k, a, b, ...o]) => { const [x, y] = P(a, b); return [k === 'lake' ? -1 : y, () => STILL[k](x, y, ...(k === 'lake' ? [!T] : o))]; });
  for (const [y, f] of all.sort((a, b) => a[0] - b[0])) { if (y > -2) f(); }
  for (const p of w.places) if (BEDS.includes(p.id)) bed(p);
  if (V.night) for (const [c, d, e, f] of T ? [[130, 160, 270, 160], [130, 385, 270, 385]] : [[138, 165, 138, 280], [262, 280, 262, 395], [138, 385, 138, 490]]) { const [ax, ay] = P(c, d), [bx, by] = P(e, f); g.strokeStyle = '#ffffff88'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ax, ay - 34); g.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 - 14, bx, by - 34); g.stroke(); for (let i = 0; i <= 8; i++) { const u = i / 8, x = ax + (bx - ax) * u, y = ay - 34 + (by - ay) * u + 40 * u * (1 - u); E(x, y + 3, 6, 6, '#ffe89a44'); E(x, y + 3, 2.8, 2.8, ['#ffd84a', '#ff8fa3', '#8fe0ff'][i % 3]); } for (const [u, v] of [[ax, ay], [bx, by]]) L([[u, v], [u, v - 36]], '#8a6a9e', 2.6); }
  pen(keep);
  painted = `${w.day.village}${G.tall}`;
}

// ---------------------------------------------------------------- icons, clouds and wishes
const P2 = typeof Path2D === 'undefined' ? {} : {
  rain: ['#2f86d6', new Path2D('M12 2C8 8 5 11.5 5 15a7 7 0 0 0 14 0c0-3.5-3-7-7-13z'), true],
  wind: ['#23a08c', new Path2D('M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h6a2.3 2.3 0 1 1-2.3 2.5')],
  frost: ['#7a7fe0', new Path2D('M12 2v20M3.3 7l17.4 10M20.7 7L3.300 17M9 3.5l3 3 3-3M9 20.5l3-3 3 3')],
  shade: ['#e08a1e', new Path2D('M7 19a5 5 0 0 1-.6-9.9 6 6 0 0 1 11.5-1A5.5 5.5 0 0 1 17.5 19z'), true],
  zap: ['#e0a100', new Path2D('M13.500 1.500L4.500 13.500h6l-1.5 9 9.5-13h-6.500z'), true],
};
export function icon(c, k, x, y, s, colour) {
  const [col, path, solid] = P2[k];
  c.save(); c.translate(x - 12 * s, y - 12 * s); c.scale(s, s);
  if (solid) { c.fillStyle = colour || col; c.fill(path); } else { c.strokeStyle = colour || col; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke(path); }
  c.restore();
}
const PUFF = [[-30, 4, 17], [-15, -11, 20], [8, -16, 23], [28, -1, 18], [-4, 6, 22], [14, 6, 20]];
function hat(k, lx, ly) {
  if (k === 'bow') { F([[lx + 12, -30], [lx - 3, -40], [lx - 3, -21]], '#e4406f'); F([[lx + 12, -30], [lx + 27, -40], [lx + 27, -21]], '#e4406f'); E(lx + 12, -30, 5, 5, '#ff8fb0'); }
  if (k === 'pirate') { F([[lx - 30, -26], [lx - 14, -46], [lx + 6, -52], [lx + 24, -46], [lx + 38, -26], [lx + 4, -34]], '#33405c'); L([[lx - 28, -27], [lx + 4, -35], [lx + 36, -27]], '#ffc933', 3); E(lx + 5, -42, 5, 4.5, '#fff'); E(lx + 3, -42.5, 1.2, 1.4, '#33405c'); E(lx + 7, -42.5, 1.2, 1.4, '#33405c'); }
  if (k === 'beanie') { g.fillStyle = '#e4543f'; g.beginPath(); g.arc(lx + 4, -30, 19, Math.PI, 0); g.fill(); for (const u of [-9, 1, 11]) L([[lx + 3 + u, -33], [lx + 3 + u * 0.7, -46]], '#ffb09a', 2.4); B(lx - 18, -34, 44, 9, '#fff', 4); E(lx + 4, -51, 6.5, 6.5, '#fff'); }
  if (k === 'shades') { L([[lx - 21, -6 + ly], [lx + 21, -6 + ly]], '#23304a', 3); B(lx - 18, -9 + ly, 16, 11, '#23304a', [3, 3, 7, 7]); B(lx + 2, -9 + ly, 16, 11, '#23304a', [3, 3, 7, 7]); L([[lx - 14, -6 + ly], [lx - 10, -2 + ly]], '#8fb4e0', 2); L([[lx + 6, -6 + ly], [lx + 10, -2 + ly]], '#8fb4e0', 2); }
  if (k === 'bolt') { for (const m of [-1, 1]) F([[lx + 4 + m * 9, -34], [lx + 4 + m * 22, -50], [lx + 4 + m * 17, -41], [lx + 4 + m * 27, -43], [lx + 4 + m * 16, -28]], '#ffd23e'); }
  if (k === 'crown') { F([[lx - 14, -30], [lx - 18, -51], [lx - 5, -41], [lx + 4, -55], [lx + 13, -41], [lx + 26, -51], [lx + 22, -30]], '#ffc933'); B(lx - 14, -33, 36, 6, '#e08a1e', 2); for (const [u, c] of [[-8, '#e4406f'], [4, '#3f9fd8'], [16, '#5fc27a']]) E(lx + u, -36, 2.8, 2.8, c); }
}
/** One of the cloud friends. o: s, water 0-1, power, wind 0-1, look -1 to 1, up, joy, sad, drink. */
function cloudAt(C, x, y, o) {
  g.save(); g.translate(x, y); g.rotate(o.tilt || 0); g.scale(o.sx ?? o.s, o.sy ?? o.s);
  const wind = o.wind || 0, dark = o.power === 'rain' || o.power === 'zap' ? 0.75 : (o.water ?? 0.3) * 0.25, base = o.power === 'frost' ? '#cfe0ff' : mix(1 - dark, C.base, '#6f88b8'), top = mix(1 - dark * 0.6, C.top, '#b8c8e4');
  const shape = (d, c, q = 0) => { g.fillStyle = c; for (const [a, b, r] of PUFF) { g.beginPath(); g.arc(a, b + d + sin(now * 2 + a) * 0.8, r + q, 0, TAU); g.fill(); } };
  shape(0, C.edge, 1.8); shape(0, base);
  g.save(); g.beginPath(); for (const [a, b, r] of PUFF) { g.moveTo(a + r, b); g.arc(a, b, r, 0, TAU); } g.clip(); shape(-7, top); g.restore();
  const lx = (o.look || 0) * 7, ly = (o.up || 0) * 2.5;
  for (const u of [-9, 9]) {
    const ex = u + lx, ey = -4 + ly;
    if (o.joy) { g.strokeStyle = INK; g.lineWidth = 2.8; g.lineCap = 'round'; g.beginPath(); g.arc(ex, ey + 2, 4, Math.PI, 0); g.stroke(); } else if (o.cross) { E(ex, ey, 3.4, 4, '#fff'); E(ex, ey + 0.8, 2, 2.8, INK); L([[ex - 6, ey - (u < 0 ? 9 : 4)], [ex + 6, ey - (u < 0 ? 4 : 9)]], INK, 3.4); } else if (now % 3.7 < 0.13 || wind > 0.5) L([[ex - 3.5, ey + (wind > 0.5 ? Math.sign(u) : 0)], [ex + 3.5, ey - (wind > 0.5 ? Math.sign(u) : 0)]], INK, 2.8); else { E(ex, ey, 3.1, 4.4, INK); E(ex + 1, ey - 1.6, 1.1, 1.4, '#fff'); }
  }
  const ck = 5 + wind * 4.5; E(lx - 17 - wind * 2, 4 + ly, ck, ck * 0.75, C.cheek); E(lx + 17 + wind * 2, 4 + ly, ck, ck * 0.75, C.cheek);
  g.strokeStyle = INK; g.lineWidth = 2.6; g.lineCap = 'round';
  if (wind > 0.4) E(lx, 7 + ly, 3.6 + sin(now * 20) * 0.5, 4.2, INK); else if (o.drink) E(lx, 6 + ly, 3 + sin(now * 12), 3, INK); else if (o.sad || o.cross) { g.beginPath(); g.arc(lx, 11 + ly, 4.5, Math.PI + 0.4, -0.4); g.stroke(); } else { g.beginPath(); g.arc(lx, 2 + ly, o.joy ? 6.5 : 4.8, 0.25, Math.PI - 0.25); if (o.joy) { g.closePath(); g.fillStyle = '#c93d4e'; g.fill(); } g.stroke(); }
  hat(C.hat, lx, ly);
  g.restore();
}
/** A cloud friend on a menu tile. */
export function portrait(c, id, x, y, s) { const keep = g; pen(c); cloudAt(CLOUDS.find((C) => C.id === id), x, y, { s, joy: true }); pen(keep); }

function bubble(p) {
  const o = p.items.find((i) => !i.home) || p, moving = o !== p, side = p.x > view.g.W * 0.62 ? -1 : 1, x = clamp(o.x + side * (moving ? 0 : view.g.tall && Math.abs(p.x - 200) < 9 ? 35 : 45), 20, view.g.W - 20);
  const low = p.left / p.full < 0.3, y = o.y - (moving ? (p.K.sea || p.id === 'balloon' ? 62 : 40) : 38) + sin(now * 3 + p.x) * 1.5, r = 17;
  g.save(); g.translate(x + (low ? sin(now * 22) * 1.8 : 0), y); if (low) { const s = 1 + sin(now * 9) * 0.07; g.scale(s, s); }
  if (p.gold) { for (let i = 0; i < 8; i++) { const a = now * 1.2 + (i * TAU) / 8; F([[cos(a - 0.16) * 21, sin(a - 0.16) * 21], [cos(a) * 29, sin(a) * 29], [cos(a + 0.16) * 21, sin(a + 0.16) * 21]], '#ffb300'); } }
  const paper = p.gold ? '#ffe680' : '#fff';
  F([[-5, r - 2], [5, r - 2], [-side * (moving ? 0 : 9), r + 9]], paper); E(0, 0, r + 3.4, r + 3.4, INK + '55'); E(0, 0, r + 2.6, r + 2.6, paper);
  g.save(); g.beginPath(); g.arc(0, 0, r - 2, 0, TAU); g.clip(); g.globalAlpha = 0.3; g.fillStyle = P2[p.K.need][0]; const h = clamp(p.pr, 0, 1) * r * 2; g.fillRect(-r, r - h, r * 2, h); g.restore();
  const f = clamp(p.left / p.full, 0, 1); g.lineWidth = 4; g.lineCap = 'round'; g.strokeStyle = '#dbe3ec'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
  g.strokeStyle = f > 0.55 ? '#4fb75c' : f > 0.3 ? '#f5a623' : '#e4543f'; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + f * TAU); g.stroke();
  icon(g, p.K.need, 0, 0, 0.95); g.restore();
}
const BEANS = ['#e4406f', '#ffc933', '#5fc27a', '#3f9fd8', '#b57be0'];
function drop(d, look) {
  const y = d.y - d.h, c = BEANS[d.i % 5];
  if (d.k === 'dark' || look === 'water') L([[d.x, y], [d.x, y - 9]], d.k === 'dark' ? '#5b5f94' : '#4aa3ea', 2.2);
  else if (d.i % 3) { if (d.i % 3 === 1) L([[d.x, y], [d.x, y - 5]], '#4aa3ea', 1.8); } // the pretty things are bigger, so fewer of them
  else {
    g.save(); g.translate(d.x, y); g.rotate(sin(now * 5 + d.i) * 0.6);
    if (look === 'petals') { E(0, 0, 5, 3, ['#ffb3c9', '#ff8fb0', '#fff'][d.i % 2]); } else if (look === 'hearts') heart(0, 0, 4.5, ['#ff5f8a', '#ff9fc0'][d.i % 2]); else if (look === 'beans') { E(0, 0, 4, 6, c); E(-1.3, -2.4, 1, 1.6, '#ffffffaa'); } else if (look === 'stars') star(0, 0, 5.5, now * 3, ['#ffc933', '#ffe680'][d.i % 2]);
    else if (look === 'fish') { E(0, 0, 4, 7.5, ['#ff9a3d', '#4fb0e8', '#ff7a8a'][d.i % 5 % 3]); F([[0, -6], [-4.5, -12], [4.5, -12]], ['#ff9a3d', '#4fb0e8', '#ff7a8a'][d.i % 5 % 3]); E(1.6, 4, 1.1, 1.1, INK); } else { E(0, 2, 6.5, 4.6, '#ffd23e'); E(3.5, -3.5, 3.8, 3.8, '#ffd23e'); F([[6, -4], [11, -2.5], [6, -1.5]], '#f0812e'); E(4.4, -4.6, 0.8, 0.9, INK); }
    g.restore();
  }
}

// ---------------------------------------------------------------- the whole picture
export function draw(w, o) {
  now = o.now; use.w = w; use(g, now, w);
  if (painted !== `${w.day.village}${w.g.tall}`) paint(w);
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); at(g);
  const c = w.cl, G = w.g, V = w.V, u = w.day.len ? clamp(w.t / w.day.len, 0, 1) : (w.t / 90) % 1;
  // The sun (or the moon) crosses the sky as the day goes by.
  const sx = 36 + u * (G.W - 72), sy = (G.tall ? 34 : 44) - sin(u * Math.PI) * 24, S = V.night ? ['#fff6d0', '#fff6d0'] : ['#ffe58a', u > 0.85 && w.day.len ? '#ff8f3f' : '#ffc933'];
  fade(0.35, () => E(sx, sy, 24 + sin(now * 2), 24 + sin(now * 2), S[0])); E(sx, sy, 15, 15, S[1]); if (V.night) E(sx + 5, sy - 3, 12, 12, V.sky[0]);
  if (w.bow > 0) fade(Math.min(1, w.bow) * 0.75, () => { ['#ff5f6d', '#ff9f43', '#ffd84a', '#5fc27a', '#4fa8e8', '#8a6fd8'].forEach((k, i) => { g.strokeStyle = k; g.lineWidth = 7; g.beginPath(); g.ellipse(G.W / 2, G.tall ? 300 : 330, G.W * 0.47 - i * 7, (G.tall ? 280 : 300) - i * 7, 0, Math.PI, 0); g.stroke(); }); });
  if (V.sea) { g.strokeStyle = '#d6f7f588'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 26; i++) { const a = (i * 67) % 400, b = 534 + ((i * 41) % 5) * (G.tall ? 17 : 12), [x, y] = G.at(a, b), X = x + sin(now * 0.8 + i) * 8; g.moveTo(X, y); g.quadraticCurveTo(X + 7, y - 4, X + 14, y); } g.stroke(); }
  for (const m of fx.marks) fade(Math.min(1, m.l / 2) * (m.k === 'frost' ? 0.6 : 0.2), () => E(m.x, m.y, m.r, m.r * 0.6, m.k === 'frost' ? '#fff' : '#1d5a78'));
  for (const s of fx.sprouts) { const k = s.t, l = s.lean; L([[s.x, s.y], [s.x + l * 0.6, s.y - 8 * k]], '#3f9a4b', 1.6); E(s.x + l * 0.6, s.y - 9 * k, 3.4 * k, 3.4 * k, s.cold > 0 ? '#dcecff' : s.c); E(s.x + l * 0.6, s.y - 9 * k, 1.3 * k, 1.3 * k, '#e08a1e'); }
  for (const l of fx.leaves) { g.save(); g.translate(l.x, l.y); g.rotate(l.a); E(0, 0, 4, 2, l.c); g.restore(); }
  // Where the weather lands.
  const r = 30 + c.water * 15; fade(0.24, () => E(c.x, c.y, r, r * 0.62, '#16324f'));
  fade(0.9, () => { g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.setLineDash([7, 7]); g.lineDashOffset = -now * 6; g.beginPath(); g.ellipse(c.x, c.y, REACH, REACH * 0.72, 0, 0, TAU); g.stroke(); g.setLineDash([]); });
  const GR = w.grumbo; if (GR) fade(0.3, () => E(GR.x, GR.y, 38, 22, '#2b2450'));
  const all = [...w.places.map((p) => [p.id === 'pond' || p.id === 'mud' ? p.y - 30 : p.y, () => ART[p.id](p)]), ...fx.folk.map((f) => [f.y, () => person(f.x, f.y, f.c, f)])];
  for (const p of w.places) if (p.on) for (const i of p.items) all.push([i.y, () => item(p, i)]);
  const s = w.secret; if (s) all.push([s.y, () => { HIDE[s.need](s.x, s.y, s.done ? 1 : clamp(s.pr, 0, 0.99)); if (s.done) critter(g, CRITTERS[s.who - 1], s.x + 24, s.y + 4 - Math.abs(sin(now * 6)) * 5, 0.95); }]);
  for (const a of all.sort((a, b) => a[0] - b[0])) a[1]();
  if (s && !s.done) { const t = (now % 3.4) / 0.9; if (t < 1) star(s.x + 12, s.y - 30, 8 * sin(t * Math.PI), t * 2); }
  for (const d of fx.drops) {
    if (d.k === 'rain' || d.k === 'dark') drop(d, o.rain); else if (d.k === 'snow') { E(d.x, d.y - d.h, 3, 3, '#a9bfe0'); E(d.x, d.y - d.h, 2.3, 2.3, '#fff'); } else if (d.k === 'mist') fade(0.75, () => E(d.x, d.y - d.h, 3.4, 4, '#e8fbff'));
    else fade(d.l * 0.95, () => { for (const [k, col] of [[4.4, '#2f8f8a66'], [2.6, '#fff']]) { g.strokeStyle = col; g.lineWidth = k; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 5; i++) { const q = d.r + i * 5, a = d.a + i * 0.09; g.lineTo(d.x + cos(a) * q, d.y + sin(a) * q * 0.75); } g.stroke(); } });
  }
  for (const b of fx.bolts) fade(b.l * 5, () => { L(b.pts, '#ffb300', 8); L(b.pts, '#fff8c0', 3.4); });
  if (GR) cloudAt({ top: '#8d86b8', base: '#5a5488', edge: '#2d2850', cheek: '#b56fa0', hat: '' }, GR.x + (GR.fear > 0 ? sin(now * 40) * 2 : 0), GR.y - UP + sin(now * 1.7) * 3, { s: 0.86, cross: !(GR.fear > 0), sad: true, look: clamp(GR.vx / 40, -1, 1) });
  const sq = clamp(Math.hypot(c.vx, c.vy) / 300, 0, 1) * 0.09, S1 = 0.62 + c.water * 0.42, y = c.y - UP + sin(now * 2.1) * 3, C = CLOUDS.find((k) => k.id === o.cloud);
  if (w.full > 0) fade(0.5, () => E(c.x, y, 56, 40, '#8fe0ff'));
  cloudAt(C, c.x, y, { sx: S1 * (1 + sq + c.blow * 0.07), sy: S1 * (1 - sq + c.blow * 0.09), tilt: clamp(c.vx / 300, -1, 1) * 0.13, water: c.water, power: w.power, wind: c.blow, look: c.look, up: clamp(c.vy / 200, -1, 1), joy: c.joy > 0, sad: c.sad > 0 || c.dry > 0, drink: c.drink });
  if (c.zap > 0) for (let i = 0; i < 3; i++) { const a = now * 9 + i * 2.1, k = 26 + c.zap * 12; L([[c.x + cos(a) * k, y + sin(a) * k * 0.6], [c.x + cos(a + 0.25) * (k + 7), y + sin(a + 0.25) * (k + 7) * 0.6], [c.x + cos(a + 0.4) * k, y + sin(a + 0.4) * k * 0.6]], '#ffd23e', 2.6); }
  for (const p of w.places) if (p.on) bubble(p);
  g.textAlign = 'center';
  if (c.water < 0.14 && !c.drink && !w.over) { const b = sin(now * 6) * 2, v = Math.max(y - 55 + b, 2); B(c.x - 41, v, 82, 23, '#fff', 11); g.fillStyle = '#1b6f8b'; g.font = '800 14px Baloo, sans-serif'; g.fillText('Thirsty!', c.x, v + 16.5); }
  for (const b of fx.bits) fade(b.l * 2.5, () => (b.h ? heart(b.x, b.y, b.r, b.c) : E(b.x, b.y, b.r * 0.8, b.r * 0.8, b.c)));
  for (const t of fx.texts) fade(t.l * 2, () => { g.font = `800 ${22 * t.big}px Baloo, sans-serif`; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeText(t.t, t.x, t.y); g.fillStyle = t.c; g.fillText(t.t, t.x, t.y); });
  g.textAlign = 'left';
  if (u > 0.78 && w.day.len && !V.night) { g.setTransform(1, 0, 0, 1, 0, 0); fade((u - 0.78) * 0.9, () => { g.fillStyle = '#ff7a3c'; g.fillRect(0, 0, cv.width, cv.height); }); }
}
