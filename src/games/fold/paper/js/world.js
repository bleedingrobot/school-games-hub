/**
 * Fold's rules, with no drawing (scripts/fold-solve.mjs plays every room with these).
 *
 * The room is one sheet of paper, x 0 to 400 and y 0 to 520 going up. It has a front and a back, both described in the same
 * sheet coordinates (the back is what shows faintly through the front). Pulling a corner C to the point F folds the sheet
 * along the line halfway between them: everything nearer C lifts off and lands mirrored across that line, back side up.
 * Ink is solid, and paper on top covers whatever is under it: ledges, walls, pins and all. A hole goes right through the
 * sheet. Whoever stands on a flap is carried by it.
 */
export const W = 400, H = 520, HW = 9, HH = 34;
export const DT = 1 / 60;
const RUN = 140, JUMP = 372, HOP = 524, SPRING = 600, FALL = 1120, FOLD_SPEED = 900;
export const CORNERS = { TR: [W, H], TL: [0, H], BR: [W, 0], BL: [0, 0] };
const SWAP = { TR: 'TL', TL: 'TR', BR: 'BL', BL: 'BR' };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** The same room the other way round (Paper Chase uses these too). */
export function mirror(R) {
  const f = (x) => W - x, p = (q) => q && [f(q[0]), ...q.slice(1)], rect = ([a, b, c, d]) => [f(c), b, f(a), d];
  const at = (o) => o && { ...o, at: p(o.at), ...(o.up ? { up: [-o.up[0], o.up[1]] } : {}) };
  return {
    ...R, mirrored: !R.mirrored, start: p(R.start), door: at(R.door), star: at(R.star), key: at(R.key),
    corners: R.corners.map((c) => SWAP[c]), front: R.front.map(rect), back: R.back.map(rect), holes: R.holes?.map(p),
    pins: R.pins?.map((o) => ({ ...o, r: rect(o.r), up: [-o.up[0], o.up[1]] })), springs: R.springs?.map(at),
    move: R.move?.map((m) => ({ ...m, r: rect(m.r), d: [-m.d[0], m.d[1]] })), bugs: R.bugs?.map((b) => ({ ...b, a: p(b.a), z: p(b.z) })),
    pic: R.pic && { ...R.pic, c: SWAP[R.pic.c], to: p(R.pic.to), at: p(R.pic.at) },
  };
}

export function open(R) {
  const w = {
    R, t: 0, folds: R.corners.map((c, i) => ({ i, c, C: CORNERS[c], at: [...CORNERS[c]], want: [...CORNERS[c]], M: null, snapped: false })),
    top: [], alive: !!(R.move || R.bugs), off: (R.move ?? []).map(() => [0, 0]), p: null, star: false, key: !R.key, hop: 0,
    falls: 0, moves: 0, won: false, stuck: 0, events: [], whole: false, input: { dir: 0, jump: 0 },
  };
  place(w); spawn(w);
  return w;
}
function spawn(w) { w.p = { x: w.R.start[0], y: w.R.start[1], vy: 0, face: w.R.mirrored ? -1 : 1, air: 0, step: 0, pop: 1, climb: 14 }; }

/** Send a corner somewhere. In rooms with one fold at a time, any other fold opens out first. */
export function aim(w, f, x, y) {
  f.want = [clamp(x, -10, W + 10), clamp(y, 2, H - 2)];
  if (f.C[1] === H) f.want[1] = clamp(y, 2, H + 10); else f.want[1] = clamp(y, -10, H - 2);
  if (!w.R.two) for (const o of w.folds) if (o !== f) o.want = [...o.C];
}
/** Where the corner really heads: flat when nearly home, and dead straight or dead slanted when nearly that. */
export function target(f) {
  const dx = f.want[0] - f.C[0], dy = f.want[1] - f.C[1], d = Math.hypot(dx, dy);
  f.snapped = false;
  if (d < 18) return f.C;
  const a = Math.atan2(dy, dx), s = Math.round(a / (Math.PI / 4)) * (Math.PI / 4);
  if (Math.abs(a - s) > 0.12) return f.want;
  f.snapped = true;
  const k = d * Math.cos(a - s);
  return [f.C[0] + Math.cos(s) * k, f.C[1] + Math.sin(s) * k];
}
function crease(f) {
  const dx = f.C[0] - f.at[0], dy = f.C[1] - f.at[1], d = Math.hypot(dx, dy);
  f.M = d < 0.5 ? null : { x: (f.C[0] + f.at[0]) / 2, y: (f.C[1] + f.at[1]) / 2, a: dx / d, b: dy / d };
}
/** Above 0: this bit of the sheet is folded over by f. */
export const side = (f, x, y) => (f.M ? (x - f.M.x) * f.M.a + (y - f.M.y) * f.M.b : -1);
export const flip = (f, x, y) => { const s = 2 * side(f, x, y); return [x - s * f.M.a, y - s * f.M.b]; };
const onSheet = (x, y) => x >= 0 && x <= W && y >= 0 && y <= H;
const holed = (w, x, y) => { if (w.R.holes) for (const h of w.R.holes) if ((x - h[0]) ** 2 + (y - h[1]) ** 2 < h[2] * h[2]) return true; return false; };

/** The paper on top at this spot: { f (the fold it belongs to, null for the front), x, y on the sheet }, or null for the desk. */
export function layer(w, x, y) {
  for (let i = w.top.length - 1; i >= 0; i--) {
    const f = w.top[i];
    if (!f.M) continue;
    const s = side(f, x, y);
    if (s > 0) continue;
    const u = x - 2 * s * f.M.a, v = y - 2 * s * f.M.b;
    if (onSheet(u, v) && !holed(w, u, v)) return { f, x: u, y: v };
  }
  if (!onSheet(x, y) || holed(w, x, y)) return null;
  for (const f of w.top) if (side(f, x, y) > 0) return null;
  return { f: null, x, y };
}
const within = (r, x, y, dx = 0, dy = 0) => x >= r[0] + dx && x <= r[2] + dx && y >= r[1] + dy && y <= r[3] + dy;
function solid(w, x, y) {
  const l = layer(w, x, y);
  if (!l) return null;
  for (const r of l.f ? w.R.back : w.R.front) if (within(r, l.x, l.y)) return l;
  if (w.R.move) for (let i = 0; i < w.R.move.length; i++) { const m = w.R.move[i]; if (!!m.b === !!l.f && within(m.r, l.x, l.y, w.off[i][0], w.off[i][1])) { l.m = i; return l; } }
  return null;
}
export function free(w, x, y) {
  if (x < HW || x > W - HW) return false;
  for (let v = 0.6; v <= HH; v += 8.35) for (let u = -HW; u <= HW; u += HW) if (solid(w, x + u, y + v)) return false;
  return true;
}
/** What is under the feet. */
export function ground(w) {
  const p = w.p;
  for (const u of [0, -HW, HW]) { const l = solid(w, p.x + u, p.y - 1); if (l) { l.u = u; if (l.m !== undefined) l.o = [...w.off[l.m]]; return l; } }
  return null;
}
/** Where something drawn on the sheet is now ({ at, up }), or null while it is covered or folded away. */
export function seen(w, o, at = o.at) {
  const [x, y] = at;
  if (holed(w, x, y)) return null;
  let q = at, f = null;
  if (o.side === 'b') { f = w.top.find((g) => side(g, x, y) > 0); if (!f) return null; q = flip(f, x, y); }
  const l = layer(w, q[0], q[1]);
  if (!l || l.f !== f) return null;
  let up = o.up ?? [0, 1];
  if (f) { const k = 2 * (up[0] * f.M.a + up[1] * f.M.b); up = [up[0] - k * f.M.a, up[1] - k * f.M.b]; }
  return { at: q, up };
}
function lost(w, why) {
  w.events.push({ e: 'lost', why, x: w.p.x, y: w.p.y });
  w.falls++;
  spawn(w);
  if (free(w, w.p.x, w.p.y) && ground(w)) return;
  // The start is covered up or folded away: the sheet opens out flat.
  for (const f of w.folds) { f.at = [...f.C]; f.want = [...f.C]; f.M = null; }
  w.top = [];
  w.events.push({ e: 'reset' });
}
const WAYS = [[0, 1], [-0.6, 0.8], [0.6, 0.8], [1, 0], [-1, 0]];
function unstick(w) {
  const p = w.p;
  if (free(w, p.x, p.y)) return true;
  for (let r = 0.5; r <= 24; r += r < 6 ? 0.5 : 1) for (const [a, b] of WAYS) {
    if (!free(w, p.x + a * r, p.y + b * r)) continue;
    p.x += a * r; p.y += b * r;
    if (p.vy < 0) p.vy = 0;
    return true;
  }
  return false;
}
/** The part of the sheet f folds over (sign 1) or leaves (sign -1). */
export function part(f, sign, from = [[0, 0], [W, 0], [W, H], [0, H]]) {
  if (!f.M) return sign < 0 ? from : [];
  const out = [];
  from.forEach((a, i) => {
    const b = from[(i + 1) % from.length], u = side(f, a[0], a[1]) * sign, v = side(f, b[0], b[1]) * sign;
    if (u >= 0) out.push(a);
    if (u * v < 0) { const t = u / (u - v); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  });
  return out;
}
const area = (P) => { let a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(a) / 2; };
/** Two folds can't use the same bit of paper, and a fold can't lift paper that has a flap lying on it. */
function clash(w) {
  const on = w.folds.filter((f) => f.M);
  if (on.length < 2) return false;
  const [f, g] = on;
  if (area(part(f, 1, part(g, 1))) > 4) return true;
  for (const [a, b] of [[f, g], [g, f]]) { const flap = part(a, 1).map((q) => flip(a, q[0], q[1])); if (flap.length > 2 && area(part(b, 1, flap)) > 4) return true; }
  return false;
}

/** Everything that moves by itself is worked out from the time. */
function place(w) {
  if (w.R.move) w.R.move.forEach((m, i) => { const k = Math.sin(w.t * m.sp + (m.ph ?? 0)); w.off[i][0] = m.d[0] * k; w.off[i][1] = m.d[1] * k; });
}
export const bugAt = (b, t) => { const k = 0.5 - 0.5 * Math.cos(t * b.sp); return [b.a[0] + (b.z[0] - b.a[0]) * k, b.a[1] + (b.z[1] - b.a[1]) * k]; };

/** The corners and floating ledges move a little at a time, and carry whoever stands on them. */
function shift(w, dt) {
  const go = [];
  let steps = w.R.move ? 2 : 1;
  for (const f of w.folds) {
    const T = target(f), dx = T[0] - f.at[0], dy = T[1] - f.at[1], d = Math.hypot(dx, dy);
    if (d < 0.05) continue;
    if (!w.R.two && w.folds.some((o) => o !== f && o.M)) { if (!f.M) continue; }
    const m = Math.min(1, (FOLD_SPEED * dt) / d), near = Math.max(6, Math.hypot(f.at[0] - f.C[0], f.at[1] - f.C[1]));
    steps = Math.max(steps, Math.min(160, Math.ceil(d * m * Math.max(1, 250 / near))));
    go.push([f, dx * m, dy * m, m === 1 ? T : null]);
    if (!w.top.includes(f)) w.top.push(f);
  }
  w.t += dt;
  if (!go.length && !w.alive) return;
  const t1 = w.t, p = w.p;
  for (let i = 1; i <= steps; i++) {
    const g = p.vy <= 0 ? ground(w) : null, was = [p.x, p.y, p.vy];
    const old = go.map(([f]) => [f.at, f.M]);
    for (const [f, dx, dy, T] of go) { f.at = T && i === steps ? [...T] : [f.at[0] + dx / steps, f.at[1] + dy / steps]; crease(f); }
    if (w.alive) { w.t = t1 - dt + (dt * i) / steps; place(w); }
    if (g && (g.f || g.m !== undefined)) {
      let q = [g.x, g.y];
      if (g.m !== undefined) q = [q[0] + w.off[g.m][0] - g.o[0], q[1] + w.off[g.m][1] - g.o[1]];
      if (!g.f || side(g.f, q[0], q[1]) > 0) {
        if (g.f) q = flip(g.f, q[0], q[1]);
        p.x = clamp(q[0] - g.u, HW, W - HW); p.y = q[1] + 1;
      }
    }
    const bad = go.length && clash(w);
    if (bad || !unstick(w)) {
      if (!go.length) { lost(w, 'squash'); break; }
      go.forEach(([f], k) => { [f.at, f.M] = old[k]; });
      [p.x, p.y, p.vy] = was;
      if (w.stuck <= 0) w.events.push({ e: 'stuck', two: bad });
      w.stuck = 0.3;
      if (!unstick(w)) lost(w, 'squash');
      break;
    }
    if (g && (g.f || g.m !== undefined)) for (let k = 0; k < 12 && !ground(w) && free(w, p.x, p.y - 0.25); k++) p.y -= 0.25; // feet stay on tilting paper
  }
  w.t = t1;
  w.top = w.top.filter((f) => f.M);
}
function walk(w, dt) {
  const p = w.p, dir = w.input.dir, g = p.vy <= 0 ? ground(w) : null;
  if (g) {
    const sp = w.R.springs?.find((o) => { const s = seen(w, o); return s && s.up[1] > 0.8 && Math.abs(p.x - s.at[0]) < 17 && Math.abs(p.y - s.at[1]) < 9; });
    if (sp) { p.vy = w.hop > 0 ? SPRING * 1.15 : SPRING; p.air = 1; w.events.push({ e: 'boing' }); } else {
      if (p.vy < -230) w.events.push({ e: 'land' });
      p.air = 0; p.vy = 0;
    }
  } else p.air += dt;
  w.input.jump -= dt;
  if (w.input.jump > 0 && p.air < 0.1 && p.vy <= 0) { p.vy = w.hop > 0 ? HOP : JUMP; p.air = 1; w.input.jump = 0; w.events.push({ e: 'jump' }); }
  if (dir) {
    p.face = dir; p.step += dt * 12;
    for (let left = RUN * dt; left > 1e-6; left -= 1.5) {
      const d = Math.min(1.5, left), nx = p.x + dir * d, most = p.air < 0.1 && p.vy <= 0 ? p.climb : 1.5;
      let ok = false;
      for (let up = 0; up <= most; up += 0.5) if (free(w, nx, p.y + up)) { p.x = nx; p.y += up; p.climb = Math.min(14, p.climb - up + d * 1.15); ok = true; break; }
      if (!ok) break;
      if (p.air === 0 && !ground(w)) for (let k = 0.5; k <= 5; k += 0.5) if (!free(w, p.x, p.y - k)) { p.y -= k - 0.5; break; } // keep to slopes going down
    }
  } else { p.step = 0; if (g) p.climb = Math.min(14, p.climb + dt * 20); }
  if (p.vy > 0 || !ground(w)) {
    p.vy = Math.max(p.vy - FALL * dt, -560);
    let left = p.vy * dt;
    while (Math.abs(left) > 1e-6) { const d = clamp(left, -1, 1); left -= d; if (free(w, p.x, p.y + d)) p.y += d; else { if (d > 0) p.vy = 0; break; } }
  }
}
function hurt(w) {
  const p = w.p, R = w.R;
  if (R.pins) for (let v = 1; v <= HH - 4; v += 7) for (const u of [-6, 0, 6]) {
    const l = layer(w, p.x + u, p.y + v);
    if (l) for (const o of R.pins) if ((o.side === 'b') === !!l.f && within(o.r, l.x, l.y)) return 'pins';
  }
  if (R.bugs) for (const b of R.bugs) { const s = seen(w, b, bugAt(b, w.t)); if (s && Math.abs(p.x - s.at[0]) < 19 && Math.abs(p.y + 16 - s.at[1]) < 25) return 'bug'; }
  return null;
}

/** One sixtieth of a second. */
export function tick(w) {
  if (w.won) return;
  w.p.pop = Math.max(0, w.p.pop - DT * 3);
  w.hop = Math.max(0, w.hop - DT); w.stuck = Math.max(0, w.stuck - DT);
  shift(w, DT);
  walk(w, DT);
  const p = w.p, R = w.R;
  if (p.y < -70) return lost(w, 'fell');
  const why = hurt(w);
  if (why) return lost(w, why);
  const near = (o) => { const s = seen(w, o); return s && Math.hypot(p.x - s.at[0], p.y + 17 - s.at[1]) < 34 ? s : null; };
  let s;
  if (!w.star && (s = near(R.star))) { w.star = true; w.events.push({ e: 'star', at: s.at }); }
  if (!w.key && (s = near(R.key))) { w.key = true; w.events.push({ e: 'key', at: s.at }); }
  if (R.pic && !w.whole) { const f = w.folds.find((g) => g.c === R.pic.c); if (f.M && Math.hypot(f.at[0] - R.pic.to[0], f.at[1] - R.pic.to[1]) < 7) { w.whole = true; w.events.push({ e: 'whole' }); } }
  if (w.key && (s = seen(w, R.door)) && s.up[1] > 0.8 && Math.abs(p.x - s.at[0]) < 16 && Math.abs(p.y - s.at[1]) < 12 && ground(w)) { w.won = true; w.events.push({ e: 'won', at: s.at }); }
}

/** A copy of everything that changes, and putting it back (for the solver). */
export const snap = (w) => ({ t: w.t, p: { ...w.p }, star: w.star, key: w.key, won: w.won, falls: w.falls, at: w.folds.map((f) => f.at), top: w.top.map((f) => f.i) });
export function restore(w, s) {
  w.t = s.t; w.p = { ...s.p }; w.star = s.star; w.key = s.key; w.won = s.won; w.falls = s.falls; w.events.length = 0; w.input.dir = 0; w.input.jump = 0; w.stuck = 0;
  w.folds.forEach((f, i) => { f.at = [...s.at[i]]; f.want = [...s.at[i]]; crease(f); });
  w.top = s.top.map((i) => w.folds[i]);
  place(w);
}
