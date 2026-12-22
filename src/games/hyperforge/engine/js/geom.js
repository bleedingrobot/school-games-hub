/**
 * From a finger's scribble to a 3D racetrack, with no page and no pictures. The idea is Hyperforge's (rickey1990, MIT): draw a closed
 * line, and the solver smooths it, banks the bends and lifts one road over the other where they cross. The hub's solver always finds a
 * track (nothing a pupil draws is refused for being too tight or too close), and adds loops, twisters, jumps and boost tunnels.
 *
 * A track definition: { pts: [x, y, x, y, …] round a BOARD, items: [{ k, t }] (t: 0 to 1 round the lap), world, hills }.
 * build(def) gives a Track: samples every STEP metres with a place, a forward, an up and a right, which cars drive along (sim.js)
 * and world.js draws.
 */
export const BOARD = { w: 1000, h: 600 };
/** Half the road's width, metres. */
export const HW = 12;
export const STEP = 4;
/** The most a pupil can draw (board units), and the least that makes a race. */
export const INK = 2900;
export const LEAST = 520;
export const MAX_ITEMS = 8;
/** Metres in a board unit; a small drawing is made bigger so a lap is never over in a blink. */
const SCALE = 1.7;
const SHORTEST_LAP = 1700;
const MIN_RADIUS = 78;
const LOOP_R = 40;
export const JUMP = { ramp: 48, lift: 7, gap: 56 };
export const TWIST_LEN = 230;
export const TUNNEL_LEN = 150;
export const CHARGE_LEN = 170;
/** How far one road passes over another, metres. */
const OVER = 19;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const mod = (a, n) => ((a % n) + n) % n;
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const smoother = (t) => { t = clamp(t, 0, 1); return t * t * t * (10 + t * (-15 + 6 * t)); };
/** The short way round from b to a on a lap of 1 (or n). */
export const gapRound = (a, b, n = 1) => mod(a - b + n / 2, n) - n / 2;

// ---------------------------------------------------------------- the drawing
export const lineLength = (p, closed = false) => {
  let n = 0;
  for (let i = closed ? 0 : 1; i < p.length; i++) { const a = p[mod(i - 1, p.length)], b = p[i]; n += Math.hypot(b.x - a.x, b.y - a.y); }
  return n;
};

/** Evenly spaced points round a closed line. */
export function resample(p, count) {
  const at = [0];
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; at.push(at[i] + Math.hypot(b.x - a.x, b.y - a.y)); }
  const total = at[p.length], out = [];
  for (let k = 0, j = 0; k < count; k++) {
    const d = (total * k) / count;
    while (at[j + 1] < d) j++;
    const f = (d - at[j]) / Math.max(1e-9, at[j + 1] - at[j]), a = p[j], b = p[(j + 1) % p.length];
    out.push({ x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f) });
  }
  return out;
}

const soften = (p, by) => p.map((q, i) => { const a = p[mod(i - 1, p.length)], b = p[(i + 1) % p.length]; return { x: q.x + by * ((a.x + b.x) / 2 - q.x), y: q.y + by * ((a.y + b.y) / 2 - q.y) }; });

/** The finger's line made into a closed, smooth one (Taubin smoothing: wobbles go, the shape and size stay). Null if it is too small. */
export function tidyStroke(raw) {
  let p = raw.filter((q, i) => !i || Math.hypot(q.x - raw[i - 1].x, q.y - raw[i - 1].y) > 1.5);
  if (p.length < 8 || lineLength(p) < LEAST * 0.75) return null;
  // A finger that carried on past the start: end the lap where the line came nearest to it.
  const from = Math.floor(p.length * 0.7), far = lineLength(p);
  let best = p.length - 1, bd = Infinity;
  for (let i = from; i < p.length; i++) { const d = Math.hypot(p[i].x - p[0].x, p[i].y - p[0].y); if (d < bd) { bd = d; best = i; } }
  if (bd < 40 && lineLength(p.slice(best)) < far * 0.2) p = p.slice(0, best + 1);
  const first = p[0], last = p[p.length - 1], gap = Math.hypot(first.x - last.x, first.y - last.y);
  if (gap > 6) { // Joins the ends with a curve that keeps going the way the finger was going (the original's idea).
    const n = Math.min(6, p.length - 1), a = p[n], b = p[p.length - 1 - n], h = Math.min(gap * 0.42, 130);
    const l0 = Math.hypot(a.x - first.x, a.y - first.y) || 1, l1 = Math.hypot(last.x - b.x, last.y - b.y) || 1;
    const c1 = { x: last.x + ((last.x - b.x) / l1) * h, y: last.y + ((last.y - b.y) / l1) * h }, c2 = { x: first.x - ((a.x - first.x) / l0) * h, y: first.y - ((a.y - first.y) / l0) * h };
    for (let k = 1, m = Math.max(3, Math.ceil(gap / 10)); k < m; k++) {
      const t = k / m, q = 1 - t, w = [q * q * q, 3 * q * q * t, 3 * q * t * t, t * t * t];
      p.push({ x: w[0] * last.x + w[1] * c1.x + w[2] * c2.x + w[3] * first.x, y: w[0] * last.y + w[1] * c1.y + w[2] * c2.y + w[3] * first.y });
    }
  }
  p = resample(p, clamp(Math.round(lineLength(p, true) / 9), 60, 340));
  for (let k = 0; k < 14; k++) { p = soften(p, 0.6); p = soften(p, -0.62); }
  for (let k = 0; k < 3; k++) p = soften(p, 0.5);
  const len = lineLength(p, true);
  if (len < LEAST) return null;
  return resample(p, clamp(Math.round(len / 26), 20, 110)).map((q) => ({ x: Math.round(clamp(q.x, 10, BOARD.w - 10)), y: Math.round(clamp(q.y, 10, BOARD.h - 10)) }));
}

export const pack = (p) => p.flatMap((q) => [q.x, q.y]);
export const unpack = (a) => { const p = []; for (let i = 0; i + 1 < a.length; i += 2) p.push({ x: a[i], y: a[i + 1] }); return p; };

/** A smooth closed curve through the points (Catmull-Rom), evenly spaced. */
export function curve(p, count) {
  const out = [], n = p.length, per = Math.max(6, Math.ceil((count * 1.5) / n));
  for (let i = 0; i < n; i++) {
    const a = p[mod(i - 1, n)], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t, f = (u, v, w, z) => 0.5 * (2 * v + (w - u) * t + (2 * u - 5 * v + 4 * w - z) * t2 + (3 * v - u - 3 * w + z) * t3);
      out.push({ x: f(a.x, b.x, c.x, d.x), y: f(a.y, b.y, c.y, d.y) });
    }
  }
  return resample(out, count);
}

/** Where a closed line crosses itself: [{ a, b, x, y }], a and b from 0 to 1 round the lap, a first. */
export function crossings(p) {
  const n = p.length, out = [];
  for (let i = 0; i < n; i++) {
    const A = p[i], B = p[(i + 1) % n], rx = B.x - A.x, ry = B.y - A.y, x0 = Math.min(A.x, B.x), x1 = Math.max(A.x, B.x), y0 = Math.min(A.y, B.y), y1 = Math.max(A.y, B.y);
    for (let j = i + 3; j < n; j++) {
      if (n - (j - i) < 3) continue;
      const C = p[j], D = p[(j + 1) % n];
      if (Math.min(C.x, D.x) > x1 || Math.max(C.x, D.x) < x0 || Math.min(C.y, D.y) > y1 || Math.max(C.y, D.y) < y0) continue;
      const sx = D.x - C.x, sy = D.y - C.y, den = rx * sy - ry * sx;
      if (Math.abs(den) < 1e-9) continue;
      const qx = C.x - A.x, qy = C.y - A.y, u = (qx * sy - qy * sx) / den, v = (qx * ry - qy * rx) / den;
      if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
      const a = (i + u) / n, b = (j + v) / n;
      if (!out.some((c) => Math.abs(gapRound(c.a, a)) < 0.01 && Math.abs(gapRound(c.b, b)) < 0.01)) out.push({ a, b, x: A.x + rx * u, y: A.y + ry * u });
    }
  }
  return out;
}

// ---------------------------------------------------------------- the solver
/** Which visit goes over at each crossing: the choice with the least climbing between one crossing and the next. */
function overs(cross) {
  const visits = cross.flatMap((c, i) => [{ t: c.a, i, s: 1 }, { t: c.b, i, s: -1 }]).sort((p, q) => p.t - q.t);
  const cost = (sign) => visits.reduce((sum, v, k) => {
    const w = visits[(k + 1) % visits.length], g = mod(w.t - v.t, 1) || 1;
    return sum + (sign[v.i] * v.s !== sign[w.i] * w.s ? 1 / (g + 0.01) : 0);
  }, 0);
  let sign = cross.map(() => 1), low = cost(sign);
  if (cross.length <= 9) {
    for (let m = 1; m < 1 << cross.length; m++) { const s = cross.map((_, i) => (m & (1 << i) ? -1 : 1)), c = cost(s); if (c < low - 1e-9) { low = c; sign = s; } }
  } else {
    for (let turn = 0; turn < 4; turn++) for (let i = 0; i < cross.length; i++) { const s = [...sign]; s[i] *= -1; const c = cost(s); if (c < low - 1e-9) { low = c; sign = s; } }
  }
  return sign;
}

/** Rounds off any bend tighter than MIN_RADIUS, and leaves the rest alone. */
function easeBends(p) {
  const n = p.length, need = new Float32Array(n);
  for (let turn = 0; turn < 500; turn++) {
    let tight = false;
    need.fill(0);
    for (let i = 0; i < n; i++) {
      const a = p[mod(i - 4, n)], b = p[i], c = p[(i + 4) % n], ab = Math.hypot(b.x - a.x, b.y - a.y), bc = Math.hypot(c.x - b.x, c.y - b.y), ac = Math.hypot(c.x - a.x, c.y - a.y);
      const k = (2 * Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x))) / Math.max(1e-6, ab * bc * ac);
      if (k * MIN_RADIUS > 1) { tight = true; for (let j = -5; j <= 5; j++) need[mod(i + j, n)] = Math.max(need[mod(i + j, n)], 1 - Math.abs(j) / 6); }
    }
    if (!tight) break;
    const q = p.map((o, i) => { const a = p[mod(i - 3, n)], c = p[(i + 3) % n], w = need[i] * 0.5; return { x: o.x + w * ((a.x + c.x) / 2 - o.x), y: o.y + w * ((a.y + c.y) / 2 - o.y) }; });
    p = q;
    if (turn % 20 === 19) p = resample(p, n);
  }
  return p;
}

/** Two roads side by side in the drawing are pushed apart, so they don't overlap when they are full size. */
function spreadOut(p) {
  const n = p.length, near = HW * 2 + 12, far = Math.ceil(150 / STEP);
  for (let turn = 0; turn < 26; turn++) {
    const dx = new Float32Array(n), dy = new Float32Array(n);
    let any = false;
    for (let i = 0; i < n; i += 2) for (let j = i + far; j < n; j += 2) {
      if (n - (j - i) < far) continue;
      const ex = p[j].x - p[i].x, ey = p[j].y - p[i].y, d = Math.hypot(ex, ey);
      if (d > near || d < 1e-3) continue;
      const a = p[(i + 2) % n], b = p[(j + 2) % n], ux = a.x - p[i].x, uy = a.y - p[i].y, vx = b.x - p[j].x, vy = b.y - p[j].y;
      if (Math.abs(ux * vx + uy * vy) < 0.8 * Math.hypot(ux, uy) * Math.hypot(vx, vy)) continue; // They cross: a bridge sorts that out.
      any = true;
      const push = ((near - d) * 0.12) / d;
      dx[i] -= ex * push; dy[i] -= ey * push; dx[j] += ex * push; dy[j] += ey * push;
    }
    if (!any) break;
    for (let k = 0; k < 6; k++) for (const v of [dx, dy]) { let last = v[n - 1]; const v0 = v[0]; for (let i = 0; i < n; i++) { const now = v[i]; v[i] = (last + 2 * now + (i === n - 1 ? v0 : v[i + 1])) / 4; last = now; } }
    p = p.map((q, i) => ({ x: q.x + dx[i], y: q.y + dy[i] }));
  }
  return p;
}

const blur = (v, times, wrap = true) => {
  const n = v.length;
  for (let k = 0; k < times; k++) { const o = Float32Array.from(v); for (let i = 0; i < n; i++) v[i] = (o[wrap ? mod(i - 1, n) : Math.max(0, i - 1)] + 2 * o[i] + o[wrap ? (i + 1) % n : Math.min(n - 1, i + 1)]) / 4; }
  return v;
};

const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** How long each piece is, and how much straight-ish road it wants. */
const ROOM = { loop: 90, twist: TWIST_LEN, jump: JUMP.ramp + JUMP.gap + 90, tunnel: TUNNEL_LEN, charge: CHARGE_LEN, pad: 30 };
export const PIECES = ['pad', 'loop', 'charge', 'jump', 'twist', 'tunnel'];

export function build(def) {
  const pts = unpack(def.pts), drawn = lineLength(pts, true);
  const scale = Math.max(SCALE, SHORTEST_LAP / drawn), flat = def.mirror ? -1 : 1;
  let n = Math.round((drawn * scale) / STEP);
  let plan = curve(pts.map((p) => ({ x: (p.x - BOARD.w / 2) * scale * flat, y: (p.y - BOARD.h / 2) * scale })), n);
  plan = easeBends(plan);
  plan = resample(spreadOut(plan), Math.round(lineLength(plan, true) / STEP));
  plan = easeBends(plan);
  n = Math.round(lineLength(plan, true) / STEP);
  plan = resample(plan, n);

  // Hills, then a bridge at each crossing: the two roads are eased apart until one clears the other.
  const cross = crossings(plan), sign = overs(cross), h = new Float32Array(n), hills = def.hills ?? 9;
  const seed = pts.reduce((a, p) => (a * 31 + p.x * 7 + p.y) % 9973, 17);
  for (let i = 0; i < n; i++) { const u = (i / n) * Math.PI * 2; h[i] = hills * (Math.sin(u * 2 + seed) + 0.6 * Math.sin(u * 3 + seed * 1.7) + 0.35 * Math.sin(u * 5 + seed * 2.3)); }
  const lift = (at, by) => { const c = at * n, reach = Math.min(300 / STEP, n * 0.22), top = 34 / STEP; for (let k = -Math.ceil(reach); k <= reach; k++) { const i = mod(Math.round(c + k), n); h[i] += by * smoother(1 - Math.max(0, Math.abs(k) - top) / (reach - top)); } };
  for (let turn = 0; turn < 60 && cross.length; turn++) {
    let worst = 0;
    cross.forEach((c, k) => {
      const have = (h[Math.round(c.a * n) % n] - h[Math.round(c.b * n) % n]) * sign[k], short = OVER - have;
      if (short > 0.3) { worst = Math.max(worst, short); lift(c.a, short * 0.4 * sign[k]); lift(c.b, -short * 0.4 * sign[k]); }
    });
    if (worst < 0.4) break;
  }
  blur(h, 4);

  // How much the road turns, and so how far it leans.
  const turn = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = plan[mod(i - 3, n)], b = plan[i], c = plan[(i + 3) % n], ab = Math.hypot(b.x - a.x, b.y - a.y), bc = Math.hypot(c.x - b.x, c.y - b.y), ac = Math.hypot(c.x - a.x, c.y - a.y);
    turn[i] = (2 * ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x))) / Math.max(1e-6, ab * bc * ac); // More than 0: turning right (y goes down the board).
  }
  blur(turn, 8);
  const bank = blur(Float32Array.from(turn, (k) => clamp(k * 52, -0.62, 0.62)), 6);

  // The pieces: each slides along to the straightest road nearby, clear of the start line and of the others.
  const placed = [], total = n * STEP;
  for (const it of [...(def.items ?? [])].slice(0, MAX_ITEMS + 6).sort((a, b) => (a.k === 'pad') - (b.k === 'pad') || a.t - b.t)) {
    const room = ROOM[it.k];
    if (!room) continue;
    const want = mod(it.t * n, n), reach = Math.round(it.k === 'pad' ? 0 : 150 / STEP), half = Math.ceil(room / 2 / STEP) + (it.k === 'pad' ? 0 : 6);
    let best = null;
    for (let d = -reach; d <= reach; d++) {
      const mid = mod(Math.round(want + d), n), m = mid * STEP;
      if (Math.min(m, total - m) < half * STEP + (it.k === 'pad' ? 30 : 60)) continue;
      if (placed.some((o) => Math.abs(gapRound(o.mid, mid, n)) < o.half + half)) continue;
      let bend = 0;
      for (let k = -half; k <= half; k += 2) bend = Math.max(bend, Math.abs(turn[mod(mid + k, n)]));
      // A loop or a jump under or over a bridge would go through it.
      const by = it.k === 'loop' || it.k === 'jump' ? cross.reduce((s, c) => s + [c.a, c.b].filter((t) => Math.abs(gapRound(t * n, mid, n)) < half + 14).length, 0) : 0;
      const cost = bend * 900 + Math.abs(d) * 0.05 + by * 30;
      if (!best || cost < best.cost) best = { cost, mid };
    }
    if (best) placed.push({ k: it.k, mid: best.mid, half, side: it.side ?? 0, t: it.t });
  }

  // Samples: place, up guide, how far the road's own surface is lifted (a jump's ramp) and where it is missing.
  const P = [], G = [], raise = [], hole = [], spins = [];
  const loops = (i) => placed.filter((o) => o.k === 'loop').map((o) => ({ o, d: gapRound(i, o.mid, n) }));
  const shift = HW * 2 + 5;
  const right2 = (i) => { const a = plan[mod(i - 1, n)], b = plan[(i + 1) % n], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [(a.y - b.y) / l, (b.x - a.x) / l]; };
  const newAt = new Float32Array(n + 1);
  for (let i = 0; i < n; i++) {
    newAt[i] = P.length;
    const [rx, rz] = right2(i);
    // Beside a loop the road moves over, so going up and coming down don't meet.
    let over = 0;
    for (const { d } of loops(i)) { const r = 170 / STEP; if (Math.abs(d) < r) over += (d <= 0 ? -1 : 1) * (shift / 2) * smoother(1 - Math.abs(d) / r); }
    const base = [plan[i].x + rx * over, h[i], plan[i].y + rz * over], b = bank[i], up = [rx * Math.sin(b), Math.cos(b), rz * Math.sin(b)];
    P.push(base); G.push(up); raise.push(0); hole.push(0);
    const loop = placed.find((o) => o.k === 'loop' && o.mid === i);
    if (loop) {
      const f = [rz, 0, -rx], steps = Math.round((Math.PI * 2 * LOOP_R) / STEP);
      loop.at = P.length - 1;
      G[P.length - 1] = [0, 1, 0];
      for (let k = 1; k <= steps; k++) {
        const th = (k / steps) * Math.PI * 2, s = Math.sin(th), c = Math.cos(th), side = shift * smoother(k / steps);
        P.push([base[0] + f[0] * LOOP_R * s + rx * side, base[1] + LOOP_R * (1 - c), base[2] + f[2] * LOOP_R * s + rz * side]);
        G.push([-f[0] * s, c, -f[2] * s]); raise.push(0); hole.push(0);
      }
      loop.end = P.length - 1;
    }
  }
  newAt[n] = P.length;
  const N = P.length;
  for (const o of placed) if (o.k !== 'loop') o.at = Math.round(newAt[o.mid]);
  for (const o of placed) {
    if (o.k === 'twist') spins.push(o);
    if (o.k === 'jump') {
      const r = Math.round(JUMP.ramp / STEP), g = Math.round(JUMP.gap / STEP), a = o.at - Math.round((r + g) / 2);
      for (let k = 0; k <= r; k++) raise[mod(a + k, N)] = JUMP.lift * (k / r) ** 1.5;
      for (let k = 1; k <= g; k++) hole[mod(a + r + k, N)] = 1;
      o.lip = mod(a + r, N); o.land = mod(a + r + g + 1, N);
    }
  }

  const px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N), s = new Float32Array(N + 1);
  for (let i = 0; i < N; i++) { px[i] = P[i][0]; py[i] = P[i][1]; pz[i] = P[i][2]; }
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; s[i + 1] = s[i] + Math.hypot(px[j] - px[i], py[j] - py[i], pz[j] - pz[i]); }
  const T = { def, N, len: s[N], s, px, py, pz, raise: Float32Array.from(raise), hole: Uint8Array.from(hole), cross, scale };
  for (const k of ['tx', 'ty', 'tz', 'ux', 'uy', 'uz', 'rx', 'ry', 'rz', 'k']) T[k] = new Float32Array(N);
  const tw = Math.round(TWIST_LEN / STEP);
  for (let i = 0; i < N; i++) {
    const a = mod(i - 1, N), b = (i + 1) % N, t = unit([px[b] - px[a], py[b] - py[a], pz[b] - pz[a]]);
    let r = unit(cross3(t, G[i])), u = cross3(r, t);
    for (const o of spins) {
      const d = gapRound(i, o.at, N);
      if (Math.abs(d) > tw / 2) continue;
      const th = Math.PI * 2 * smoother(d / tw + 0.5), c = Math.cos(th), q = Math.sin(th), r0 = r, u0 = u;
      r = r0.map((v, e) => v * c - u0[e] * q); u = u0.map((v, e) => v * c + r0[e] * q);
    }
    T.tx[i] = t[0]; T.ty[i] = t[1]; T.tz[i] = t[2]; T.ux[i] = u[0]; T.uy[i] = u[1]; T.uz[i] = u[2]; T.rx[i] = r[0]; T.ry[i] = r[1]; T.rz[i] = r[2];
  }
  for (let i = 0; i < n; i++) T.k[Math.round(newAt[i])] = turn[i];
  for (const o of placed) if (o.k === 'loop' || o.k === 'twist') {
    const from = o.k === 'loop' ? o.at : o.at - tw / 2, to = o.k === 'loop' ? o.end : o.at + tw / 2;
    for (let i = Math.floor(from); i <= to; i++) T.k[mod(i, N)] = 0;
  }
  // The bend coming up (for drivers): the sharpest in the next 120 m.
  T.ahead = new Float32Array(N);
  for (let i = 0; i < N; i++) { let m = 0; for (let k = 2; k <= 30; k += 2) { const v = T.k[(i + k) % N]; if (Math.abs(v) > Math.abs(m)) m = v; } T.ahead[i] = m; }
  T.items = placed.map((o) => ({ k: o.k, i: o.at, s: s[o.at], side: o.side, lip: o.lip, land: o.land, end: o.end, t: o.t }));
  // New place of a point 0 to 1 round the drawing, and back (for the little map).
  T.fromPlan = (t) => s[Math.round(newAt[Math.floor(mod(t, 1) * n)])];
  const planOf = new Float32Array(N);
  for (let i = 0, k = 0; i < N; i++) { while (k < n - 1 && newAt[k + 1] <= i) k++; planOf[i] = k; }
  T.plan = plan; T.planAt = (i) => plan[planOf[i]];
  T.index = (d) => { d = mod(d, T.len); let i = Math.min(N - 1, Math.floor((d / T.len) * N)); while (s[i] > d) i--; while (s[i + 1] <= d && i < N - 1) i++; return i; };
  /** Everything about the road at distance d, x metres to the right and y metres up from it, into `o`. */
  T.at = (d, x, y, o) => {
    d = mod(d, T.len);
    const i = T.index(d), j = (i + 1) % N, f = (d - s[i]) / (s[i + 1] - s[i]), m = (v) => v[i] + (v[j] - v[i]) * f;
    o.i = i; o.tx = m(T.tx); o.ty = m(T.ty); o.tz = m(T.tz); o.ux = m(T.ux); o.uy = m(T.uy); o.uz = m(T.uz); o.rx = m(T.rx); o.ry = m(T.ry); o.rz = m(T.rz);
    o.x = m(px) + o.rx * x + o.ux * y; o.y = m(py) + o.ry * x + o.uy * y; o.z = m(pz) + o.rz * x + o.uz * y;
    return o;
  };
  T.floor = (i, f = 0) => { const j = (i + 1) % N; return hole[i] && hole[j] ? -Infinity : hole[j] ? T.raise[i] : lerp(T.raise[i], T.raise[j], f); };
  dress(T);
  return T;
}

/** Boost pads, tunnel rings, charge strips and lines of sparks: things to drive over, each { s, x, w, l }. */
function dress(T) {
  const { items, len } = T;
  T.pads = []; T.rings = []; T.strips = []; T.sparks = [];
  let side = 1;
  for (const it of items) {
    if (it.k === 'pad') { T.pads.push({ s: it.s, x: (it.side || side) * HW * 0.42, w: 4.6, l: 13 }); side = -side; }
    if (it.k === 'jump') T.pads.push({ s: mod(T.s[it.lip] - JUMP.ramp - 62, len), x: 0, w: 6.5, l: 13, jump: true });
    if (it.k === 'loop') T.pads.push({ s: mod(it.s - 62, len), x: 0, w: 6.5, l: 13 });
    if (it.k === 'tunnel') for (let k = 0; k < 5; k++) T.rings.push({ s: mod(it.s + (k - 2) * (TUNNEL_LEN / 5), len) });
    if (it.k === 'charge') { T.strips.push({ s: it.s, x: side * HW * 0.55, w: 4.4, l: CHARGE_LEN }); side = -side; }
  }
  const groups = Math.max(5, Math.round(len / 430));
  for (let g = 0; g < groups; g++) {
    const at = (len * (g + 0.5)) / groups, lane = [-0.55, 0.5, 0, 0.6, -0.4][g % 5] * HW;
    for (let k = 0; k < 5; k++) {
      const d = mod(at + (k - 2) * 15, len), i = T.index(d);
      if (T.hole[i] || T.raise[i] || T.hole[(i + 3) % T.N]) continue;
      T.sparks.push({ s: d, x: lane + Math.sin(k * 0.9 + g) * 1.6 });
    }
  }
}

// ---------------------------------------------------------------- "Give me an idea"
/** A made-up drawing: a wobbly ring, sometimes with a curl that crosses itself. `r`: a random number maker. */
export function idea(r = Math.random) {
  for (let tries = 0; tries < 30; tries++) {
    const curls = Math.floor(r() * 3), m = 8 + Math.floor(r() * 4), ctrl = [];
    for (let i = 0; i < m; i++) { const a = (i / m) * Math.PI * 2, d = 0.62 + r() * 0.38; ctrl.push({ x: 500 + Math.cos(a) * 415 * d, y: 300 + Math.sin(a) * 240 * d }); }
    for (let c = 0; c < curls; c++) { // A little extra ring hung on the big one.
      const at = Math.floor(r() * ctrl.length), p = ctrl[at], dx = 500 - p.x, dy = 300 - p.y, l = Math.hypot(dx, dy) || 1, w = 105 + r() * 40, cx = p.x + (dx / l) * w, cy = p.y + (dy / l) * w, a0 = Math.atan2(p.y - cy, p.x - cx);
      ctrl.splice(at + 1, 0, ...[1, 2, 3, 4].map((k) => ({ x: cx + Math.cos(a0 + (k / 4) * Math.PI * 1.75 + 0.3) * w * 0.85, y: cy + Math.sin(a0 + (k / 4) * Math.PI * 1.75 + 0.3) * w * 0.85 })));
    }
    const p = tidyStroke(curve(ctrl.map((q) => ({ x: clamp(q.x, 40, 960), y: clamp(q.y, 40, 560) })), 240));
    if (p && lineLength(p, true) < INK && crossings(curve(p, 300)).length <= 5) return p;
  }
  return tidyStroke(curve([{ x: 120, y: 300 }, { x: 300, y: 90 }, { x: 700, y: 110 }, { x: 890, y: 300 }, { x: 680, y: 500 }, { x: 300, y: 480 }], 240));
}
