/** Everything that only looks nice: raindrops, snow, puffs, daisies, fallen leaves, villagers out for a walk, sparkles and words. */
import { REACH, UP, over } from './world.js';

const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
const COATS = ['#e4543f', '#3f7fd0', '#f2b431', '#8a5bc0', '#2f9e8f'];
export const fx = { drops: [], bits: [], marks: [], sprouts: [], folk: [], leaves: [], texts: [], bolts: [] };
const NODE = (w, i) => w.g.at(i % 2 ? 262 : 138, [160, 272, 385, 482][i >> 1]);
const spot = () => { const a = rnd(0, TAU), r = Math.sqrt(Math.random()) * 40; return [Math.cos(a) * r, Math.sin(a) * r * 0.8]; };
const near = (w, o, r) => Math.hypot(o.x - w.cl.x, (o.y - w.cl.y) * 1.15) < r;

export function reset(w) {
  for (const k in fx) fx[k] = [];
  fx.folk = [0, 3, 4, 7].map((a, i) => ({ a, b: a ^ 1, t: Math.random(), s: rnd(13, 20), c: COATS[i], step: 0, lean: 0, wet: 0, cold: 0, x: 0, y: 0 }));
  if (!w.V.snow) fx.leaves = Array.from({ length: 16 }, () => { const [x, y] = w.g.at(rnd(20, 380), rnd(150, 500)); return { x, y, vx: 0, vy: 0, a: rnd(0, 6), c: ['#e4843f', '#f4c03c', '#c9542e'][Math.floor(rnd(0, 3))] }; });
}
const grass = (w, x, y) => {
  const [a, b] = w.g.back(x, y);
  return b > 150 && b < 495 && a > 6 && a < 394 && ![138, 262].some((u) => Math.abs(a - u) < 14) && !over(w, x, y) && !w.places.some((p) => Math.hypot(p.x - x, p.y - y) < 46);
};
export const words = (w, x, y, t, c, big = 1) => fx.texts.push({ x: clamp(x, 66, w.g.W - 66), y: Math.max(26, y), t, c, l: 1.7, big });
export function burst(x, y, cs, n, hearts) { for (let i = 0; i < n; i++) fx.bits.push({ x, y, vx: rnd(-80, 80), vy: rnd(-140, -30), g: 150, l: rnd(0.6, 1.2), c: cs[i % cs.length], h: hearts && i % 2 === 0, r: rnd(3, 6) }); }
/** A strike: one crooked bolt that fades. */
export function bolt(x, y) {
  const pts = [];
  for (let i = 0; i <= 6; i++) pts.push([x + (i && i < 6 ? rnd(-11, 11) : 0), y - (UP - 18) * (1 - i / 6)]);
  fx.bolts.push({ pts, l: 0.32 });
  burst(x, y - 4, ['#ffe04d', '#fff'], 9);
}

export function step(w, dt) {
  const c = w.cl, P = w.power;
  if (c.drink && Math.random() < dt * 24) fx.drops.push({ k: 'mist', x: c.x + rnd(-34, 34), y: c.y + rnd(-12, 12), h: 0, l: 1 });
  if (P === 'rain') for (let n = dt * 150; Math.random() < n; n--) { const s = spot(); fx.drops.push({ k: 'rain', x: c.x + s[0], y: c.y + s[1], h: UP - 14, l: 1, i: Math.floor(rnd(0, 60)) }); }
  if (P === 'frost' && Math.random() < dt * 75) { const s = spot(); fx.drops.push({ k: 'snow', x: c.x + s[0], y: c.y + s[1], h: UP - 14, l: 1, i: rnd(0, 6) }); }
  if (P === 'wind' && Math.random() < dt * 34) fx.drops.push({ k: 'wind', x: c.x, y: c.y, a: rnd(0, TAU), r: rnd(8, 20), l: 1, h: 0 });
  const G = w.grumbo;
  if (G?.raining && Math.random() < dt * 60) { const s = spot(); fx.drops.push({ k: 'dark', x: G.x + s[0] * 0.8, y: G.y + s[1] * 0.6, h: UP - 14, l: 1, i: 0 }); }
  if ((P === 'rain' || P === 'frost') && Math.random() < dt * 9) { const s = spot(); fx.marks.push({ x: c.x + s[0], y: c.y + s[1], k: P, l: P === 'frost' ? 9 : 5, r: rnd(12, 20) }); if (fx.marks.length > 110) fx.marks.shift(); }
  if (P === 'rain' && fx.sprouts.length < 100 && Math.random() < dt * 7) { const s = spot(), x = c.x + s[0], y = c.y + s[1]; if (grass(w, x, y)) fx.sprouts.push({ x, y, t: 0, c: ['#fff', '#ff8fa3', '#ffd84a', '#b79bf0'][Math.floor(rnd(0, 4))], cold: 0, lean: 0 }); }
  for (const s of fx.sprouts) { s.t = Math.min(1, s.t + dt * 1.5); const n = near(w, s, 44); if (P === 'frost' && n) s.cold = 5; else s.cold -= dt; s.lean = P === 'wind' && n ? Math.sign(s.x - c.x) * 7 : s.lean * (1 - dt * 5); }
  for (const d of fx.drops) {
    if (d.k === 'rain' || d.k === 'dark') { d.h -= 330 * dt; if (d.h <= 0) { d.l = 0; if (Math.random() < 0.3) fx.bits.push({ x: d.x, y: d.y, vx: rnd(-22, 22), vy: rnd(-45, -20), g: 200, l: 0.25, c: '#d6f1ff', r: 1.7 }); } } else if (d.k === 'snow') { d.h -= 85 * dt; d.x += Math.sin(w.t * 4 + d.i) * 14 * dt; if (d.h <= 0) d.l = 0; } else if (d.k === 'mist') { d.h += 95 * dt; d.x += (c.x - d.x) * dt * 2.4; if (d.h > UP - 15) d.l = 0; } else { d.r += 125 * dt; d.l -= dt * 1.9; }
  }
  for (const m of fx.marks) m.l -= dt;
  for (const b of fx.bits) { b.l -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.g * dt; }
  for (const t of fx.texts) { t.l -= dt; t.y -= 16 * dt; }
  for (const b of fx.bolts) b.l -= dt;
  for (const k of ['drops', 'marks', 'bits', 'texts', 'bolts']) fx[k] = fx[k].filter((o) => o.l > 0);
  for (const l of fx.leaves) {
    const dx = l.x - c.x, dy = l.y - c.y, d = Math.hypot(dx, dy) || 1;
    if (P === 'wind' && d < 78) { const k = 420 * (1 - (d / 78) * 0.6) * dt; l.vx += (dx / d) * k; l.vy += (dy / d) * k; }
    if (w.day.windy) l.vx += Math.sin(w.t * 0.5) * 60 * dt;
    const f = Math.exp(-dt * 2); l.vx *= f; l.vy *= f; l.x += l.vx * dt; l.y += l.vy * dt; l.a += (Math.abs(l.vx) + Math.abs(l.vy)) * dt * 0.12;
    l.x = (l.x + w.g.W) % w.g.W; l.y = clamp(l.y, w.g.y0 + 30, w.g.y1 - 20);
  }
  for (const f of fx.folk) {
    const p = NODE(w, f.a), q = NODE(w, f.b), d = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, h = near(w, f, REACH - 3);
    f.wet = (h && P === 'rain') || (G?.raining && Math.hypot(G.x - f.x, G.y - f.y) < 44) ? 1.2 : f.wet - dt; f.cold = h && P === 'frost' ? 1.6 : f.cold - dt; f.lean += ((h && P === 'wind' ? Math.sign(f.x - c.x) * 0.5 : 0) - f.lean) * dt * 8;
    const sp = f.s * (f.wet > 0 ? 2 : 1); f.t += (dt * sp) / d; f.step += dt * sp * 0.45;
    if (f.t >= 1) { f.a = f.b; const o = [f.a ^ 1, f.a + 2, f.a - 2].filter((i) => i >= 0 && i < 8); f.b = o[Math.floor(Math.random() * o.length)]; f.t = 0; }
    const a = NODE(w, f.a), b = NODE(w, f.b); f.x = a[0] + (b[0] - a[0]) * f.t; f.y = a[1] + (b[1] - a[1]) * f.t;
  }
}
