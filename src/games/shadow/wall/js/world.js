/**
 * Shadow Shift's rules, with no drawing (scripts/shadow-solve.mjs plays every room with these).
 *
 * The wall: x 0 to 640, y is the height above the skirting board. The floor: z is how far from the wall. A lamp sits on the
 * floor, so a toy's shadow is the toy made bigger around the spot on the wall straight behind the lamp:
 * shadow = lamp + (toy - lamp) * s, with s = lampZ / (lampZ - toyZ). A lamp nearer the wall than the toy casts no shadow of it.
 * Only shadows, shelves and the skirting board are solid. Whoever stands on a shadow is carried by it.
 */
import { PIVOT, SHAPES } from './shapes.js';

export const W = 640, FLOOR = 300, SMAX = 5, HW = 9, HH = 46, TORCH = 62;
export const DT = 1 / 60;
const RUN = 155, JUMP = 425, MOON = 590, FALL = 1120;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** The same room the other way round (Candle Run uses these too). */
export function mirror(R) {
  const f = (x) => W - x, p = (q) => q && [f(q[0]), ...q.slice(1)];
  return {
    ...R, mirrored: !R.mirrored, start: p(R.start), door: p(R.door), star: p(R.star), key: p(R.key), torch: p(R.torch),
    lamps: R.lamps.map(p), shelves: R.shelves.map(([a, b, h]) => [f(b), f(a), h]), spots: R.spots?.map((s) => [s[0], f(s[1]), s[2]]),
    moths: R.moths?.map((m) => [f(m[0]), m[1], f(m[2]), m[3], m[4]]), chalk: R.chalk && { ...R.chalk, lamp: p(R.chalk.lamp) },
    swing: R.swing && [-R.swing[0], R.swing[1]],
    toys: R.toys.map((t) => ({ ...t, x: f(t.x), flip: !t.flip, walk: t.walk && -t.walk, spin: t.spin && -t.spin, drag: t.drag && [f(t.drag[1]), f(t.drag[0])] })),
  };
}

function outline(t) {
  const k = t.size ?? 1;
  const poly = SHAPES[t.k].map(([u, v]) => [(t.flip ? -u : u) * k, v * k + (t.lift ?? 0)]);
  return poly;
}
const boxOf = (poly) => { const u = poly.map((q) => q[0]), v = poly.map((q) => q[1]); return [Math.min(...u), Math.min(...v), Math.max(...u), Math.max(...v)]; };

export function open(R) {
  const w = {
    R, t: 0, lamps: R.lamps.map((l) => [...l]), torch: R.torch ? [...R.torch] : null,
    toys: R.toys.map((t) => ({ def: t, x: t.x, poly: outline(t), up: 0, turn: 0, cos: 1, sin: 0 })),
    casts: [], handles: [], alive: !!(R.swing || R.toys.some((t) => t.walk || t.bob || t.spin)), p: null, star: false, key: !R.key, moon: 0, falls: 0, moves: 0, won: false, events: [], chalked: false,
    input: { dir: 0, jump: 0 },
  };
  for (const t of w.toys) { t.box = boxOf(t.poly); if (t.def.spin) t.box = [-t.box[3], -t.box[3], t.box[3], t.box[3] * 2]; }
  for (let l = 0; l < w.lamps.length; l++) for (const t of w.toys) w.casts.push({ t, l, s: 1, on: true });
  if (w.torch) w.handles.push({ kind: 'torch', at: w.torch });
  if (!R.fixed) w.lamps.forEach((at, i) => w.handles.push({ kind: 'lamp', at, i }));
  for (const t of w.toys) if (t.def.drag) w.handles.push({ kind: 'toy', at: [t.x, t.def.z], t });
  for (const h of w.handles) h.want = [...h.at];
  place(w); light(w); spawn(w);
  return w;
}
function spawn(w) { w.p = { x: w.R.start[0], y: w.R.start[1], vy: 0, face: w.R.mirrored ? -1 : 1, air: 0, step: 0, pop: 1 }; }

/** Where a handle may go. */
export function aim(w, h, x, z) {
  const R = w.R;
  if (h.kind === 'torch') h.want = [clamp(x, 0, W), clamp(z, 50, 480)];
  else if (h.kind === 'toy') h.want = [clamp(x, h.t.def.drag[0], h.t.def.drag[1]), h.at[1]];
  else h.want = [R.swing ? h.at[0] : clamp(x, 20, W - 20), clamp(z, R.zmin ?? 140, FLOOR - 5)];
}

/** Everything that moves by itself is worked out from the time. */
function place(w) {
  for (const t of w.toys) {
    const d = t.def;
    if (d.walk) { const lo = d.lo ?? -140, span = (d.hi ?? 780) - lo; t.x = lo + ((((d.x - lo + d.walk * w.t) % span) + span) % span); }
    if (d.bob) t.up = Math.sin(w.t * d.bob[1] + (d.bob[2] ?? 0)) * d.bob[0];
    if (d.spin) { t.turn = d.spin * w.t; t.cos = Math.cos(t.turn); t.sin = Math.sin(t.turn); }
  }
  if (w.R.swing) w.lamps[0][0] = w.R.lamps[0][0] + Math.sin(w.t * w.R.swing[1]) * w.R.swing[0];
}
function light(w) {
  for (const c of w.casts) {
    const lz = w.lamps[c.l][1], d = lz - c.t.def.z;
    c.s = d > 0 ? lz / d : 99;
    c.on = c.s <= SMAX;
  }
}
export function toWall(w, c, u, v) {
  const t = c.t, L = w.lamps[c.l];
  if (t.def.spin) { const a = v - PIVOT; [u, v] = [u * t.cos - a * t.sin, PIVOT + u * t.sin + a * t.cos]; }
  return [L[0] + (t.x + u - L[0]) * c.s, (v + t.up) * c.s];
}
function toToy(w, c, x, y) {
  const t = c.t, L = w.lamps[c.l];
  let u = L[0] + (x - L[0]) / c.s - t.x, v = y / c.s - t.up;
  if (t.def.spin) { const a = v - PIVOT; [u, v] = [u * t.cos + a * t.sin, PIVOT - u * t.sin + a * t.cos]; }
  return [u, v];
}
function inside(poly, x, y) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}
function shadowAt(w, x, y) {
  const T = w.torch;
  if (T && (x - T[0]) ** 2 + (y - T[1]) ** 2 < TORCH * TORCH) return null;
  for (const c of w.casts) {
    if (!c.on) continue;
    const q = toToy(w, c, x, y), b = c.t.box;
    if (q[0] >= b[0] && q[0] <= b[2] && q[1] >= b[1] && q[1] <= b[3] && inside(c.t.poly, q[0], q[1])) return c;
  }
  return null;
}
export function free(w, x, y) {
  if (y < 0 || x < HW + 2 || x > W - HW - 2) return false;
  for (let v = 0.6; v <= HH; v += 9.08) for (let u = -HW; u <= HW; u += HW) if (shadowAt(w, x + u, y + v)) return false;
  return true;
}
const shelfAt = (w, x, lo, hi) => w.R.shelves.find((s) => x > s[0] - 6 && x < s[1] + 6 && s[2] >= lo && s[2] <= hi);

/** What is under the feet. */
export function ground(w) {
  const p = w.p;
  if (p.y <= 0.01) return { k: 'floor' };
  if (shelfAt(w, p.x, p.y - 0.6, p.y + 0.6)) return { k: 'shelf' };
  for (const u of [0, -HW, HW]) {
    const c = shadowAt(w, p.x + u, p.y - 1.2);
    if (c) return { k: 'shadow', c, u, q: toToy(w, c, p.x + u, p.y - 0.2) };
  }
  return null;
}
function lost(w) {
  w.events.push({ e: 'lost', x: w.p.x, y: w.p.y });
  w.falls++;
  spawn(w);
  if (free(w, w.p.x, w.p.y)) return;
  // A shadow is over the start: the lamps go back to where the room began.
  w.R.lamps.forEach((l, i) => { w.lamps[i][0] = l[0]; w.lamps[i][1] = l[1]; });
  if (w.torch) [w.torch[0], w.torch[1]] = w.R.torch;
  for (const t of w.toys) if (t.def.drag) t.x = t.def.x;
  for (const h of w.handles) { if (h.kind === 'toy') h.at[0] = h.t.x; h.want = [...h.at]; }
  w.events.push({ e: 'reset' });
  light(w);
}
const WAYS = [[0, 1], [-0.6, 0.8], [0.6, 0.8], [1, 0], [-1, 0], [0, -1]];
function unstick(w) {
  const p = w.p;
  if (free(w, p.x, p.y)) return true;
  for (let r = 0.5; r <= 26; r += r < 6 ? 0.5 : 1) {
    for (const [a, b] of WAYS) {
      if (!free(w, p.x + a * r, p.y + b * r)) continue;
      p.x += a * r; p.y += b * r;
      if (b > 0 && p.vy < 0) p.vy = 0;
      return true;
    }
  }
  lost(w);
  return false;
}

/** The lights and toys move a little at a time, and carry whoever stands on their shadows. */
function shift(w, dt) {
  const go = [];
  let far = 0;
  for (const h of w.handles) {
    const sp = h.kind === 'torch' ? 230 : h.kind === 'toy' ? 200 : 420;
    let dx = w.R.swing && h.kind === 'lamp' ? 0 : h.want[0] - h.at[0], dy = h.want[1] - h.at[1];
    const d = Math.hypot(dx, dy);
    if (d < 0.05) continue;
    const m = Math.min(1, (sp * dt) / d);
    go.push([h, dx * m, dy * m]);
    far = Math.max(far, d * m);
  }
  const alive = w.alive;
  w.t += dt;
  if (!go.length && !alive) return;
  const steps = Math.max(alive ? 2 : 1, Math.ceil(far / 0.7)), t1 = w.t;
  for (let i = 1; i <= steps; i++) {
    const p = w.p, g = p.vy <= 0 ? ground(w) : null, oldY = p.y;
    for (const [h, dx, dy] of go) { h.at[0] += dx / steps; h.at[1] += dy / steps; if (h.kind === 'toy') h.t.x = h.at[0]; }
    if (alive) { w.t = t1 - dt + (dt * i) / steps; place(w); }
    light(w);
    if (g && g.k === 'shadow' && g.c.on && !(w.torch && go.length)) {
      const q = toWall(w, g.c, g.q[0], g.q[1]);
      p.x = clamp(q[0] - g.u, HW + 2, W - HW - 2);
      p.y = Math.max(0, q[1] + 0.2);
      const sh = w.R.shelves.find((s) => p.x > s[0] - 6 && p.x < s[1] + 6 && oldY >= s[2] - 0.1 && p.y < s[2]);
      if (sh) p.y = sh[2];
    }
    if (!unstick(w)) break;
  }
  w.t = t1;
}
function walk(w, dt) {
  const p = w.p, dir = w.input.dir, g = p.vy <= 0 ? ground(w) : null;
  if (g) { if (p.vy < -250) w.events.push({ e: 'land' }); p.air = 0; p.vy = 0; } else p.air += dt;
  w.input.jump -= dt;
  if (w.input.jump > 0 && p.air < 0.1 && p.vy <= 0) { p.vy = w.moon > 0 ? MOON : JUMP; p.air = 1; w.input.jump = 0; w.events.push({ e: 'jump' }); }
  if (dir) {
    p.face = dir; p.step += dt * 11;
    for (let left = RUN * dt; left > 0; left -= 1.5) {
      const nx = p.x + dir * Math.min(1.5, left);
      let ok = false;
      for (let up = 0, most = p.vy <= 0 && p.air < 0.1 ? 4 : 1.5; up <= most; up += 0.5) if (free(w, nx, p.y + up)) { p.x = nx; p.y += up; ok = true; break; }
      if (!ok) break;
      if (p.air === 0) { // keep to slopes going down, and step up onto shelves
        const sh = shelfAt(w, p.x, p.y - 3, p.y + 10);
        if (sh) p.y = sh[2];
        else if (!ground(w)) for (let k = 0.5; k <= 4; k += 0.5) if (!free(w, p.x, p.y - k)) { p.y -= k - 0.5; break; }
      }
    }
  } else p.step = 0;
  if (p.vy > 0 || !ground(w)) {
    p.vy = Math.max(p.vy - FALL * dt, -620);
    let left = p.vy * dt;
    while (left) {
      const d = clamp(left, -1, 1);
      left = Math.abs(left - d) < 1e-6 ? 0 : left - d;
      if (d < 0) { const sh = shelfAt(w, p.x, p.y + d, p.y + 0.05); if (sh) { p.y = sh[2]; break; } }
      if (free(w, p.x, p.y + d)) p.y += d;
      else { if (d > 0) p.vy = 0; else if (p.y < 1) p.y = 0; break; }
    }
  }
}
export const mothAt = (m, t) => { const k = 0.5 - 0.5 * Math.cos(t * m[4]); return [m[0] + (m[2] - m[0]) * k, m[1] + (m[3] - m[1]) * k + Math.sin(t * 5) * 5]; };

/** One sixtieth of a second. */
export function tick(w) {
  if (w.won) return;
  const p0 = w.p;
  p0.pop = Math.max(0, p0.pop - DT * 3);
  w.moon = Math.max(0, w.moon - DT);
  shift(w, DT);
  walk(w, DT);
  const p = w.p, R = w.R;
  if (R.wet && p.y < 20) return lost(w);
  if (R.moths) for (const m of R.moths) { const q = mothAt(m, w.t); if (Math.abs(p.x - q[0]) < 21 && Math.abs(p.y + 23 - q[1]) < 32) return lost(w); }
  const near = (q) => Math.hypot(p.x - q[0], p.y + 23 - q[1]) < 32;
  if (!w.star && near(R.star)) { w.star = true; w.events.push({ e: 'star' }); }
  if (!w.key && near(R.key)) { w.key = true; w.events.push({ e: 'key' }); }
  if (R.chalk && !w.chalked) {
    const L = w.lamps[0], C = R.chalk.lamp, t = w.toys[R.chalk.toy ?? 0];
    if (Math.abs(L[0] - C[0]) < 7 && Math.abs(L[1] - C[1]) < 5 && Math.abs(t.x - t.def.x) < 7) { w.chalked = true; w.events.push({ e: 'chalk' }); }
  }
  if (w.key && Math.abs(p.x - R.door[0]) < 16 && Math.abs(p.y - R.door[1]) < 12 && ground(w)) { w.won = true; w.events.push({ e: 'won' }); }
}

/** A copy of everything that changes, and putting it back (for the solver). */
export const snap = (w) => ({ t: w.t, p: { ...w.p }, star: w.star, key: w.key, won: w.won, falls: w.falls, at: w.handles.map((h) => [...h.at]) });
export function restore(w, s) {
  w.t = s.t; w.p = { ...s.p }; w.star = s.star; w.key = s.key; w.won = s.won; w.falls = s.falls; w.events.length = 0; w.input.dir = 0; w.input.jump = 0;
  w.handles.forEach((h, i) => { h.at[0] = s.at[i][0]; h.at[1] = s.at[i][1]; h.want = [...h.at]; if (h.kind === 'toy') h.t.x = h.at[0]; });
  place(w); light(w);
}

/** The chalk drawing's outline on the wall: the toy's shadow with the lamp in just the right place. */
export function chalkLine(w) {
  const C = w.R.chalk, t = w.toys[C.toy ?? 0], s = C.lamp[1] / (C.lamp[1] - t.def.z);
  return t.poly.map(([u, v]) => [C.lamp[0] + (t.def.x + u - C.lamp[0]) * s, v * s]);
}
