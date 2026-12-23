/**
 * Echo Cave's rules, with no drawing and no sound: walls, walking, squeaks, and who wakes up. Seen from above; one square of
 * the map is C across. Everything happens in steps of DT, and the same steps always give the same result, so
 * scripts/echo-solve.mjs can find (and re-check) a way through every cave.
 */
export const C = 40, DT = 1 / 60;
export const SMALL = 150, BIG = 470, RING = 430, HUM = 7, HOLD = 0.85;
export const SPEED = 118, PIP = 9;
const GRUMP = { G: { r: 14, speed: 62, hug: 23 }, H: { r: 22, speed: 84, hug: 31 }, Z: { r: 14, speed: 46, hug: 23 } };

const rnd = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const mid = (c, r) => [c * C + C / 2, r * C + C / 2];
export const isOpen = (w, c, r) => w.grid[r]?.[c] === 0;

/** The map on its side (rows become columns), for wide screens. */
export const turned = (R) => ({ ...R, map: [...R.map[0]].map((_, c) => R.map.map((row) => row[c]).join('')) });
/** The map the other way round, for Moon Run. */
export const mirrored = (R, down) => ({ ...R, map: down ? [...R.map].reverse() : R.map.map((row) => [...row].reverse().join('')) });

export function open(R) {
  const w = { R, rows: R.map.length, cols: R.map[0].length, things: [], rings: [], events: [], t: 0, squeaks: 0, hugs: 0, gem: false, home: false, door: false, won: false, glow: 0, hugT: 0, input: { x: 0, y: 0 }, soft: new Set(), crack: new Set() };
  w.W = w.cols * C; w.H = w.rows * C;
  const steps = {};
  w.grid = R.map.map((row, r) => [...row].map((ch, c) => {
    const [x, y] = mid(c, r), k = r * w.cols + c;
    if (ch === 'S') w.start = [x, y];
    else if (ch === 'm') w.soft.add(k);
    else if (ch === 'n') w.crack.add(k);
    else if (ch >= '1' && ch <= '8') steps[ch] = [x, y];
    else if (ch !== '#' && ch !== '.') w.things.push({ k: ch, x, y, hx: x, hy: y, r: GRUMP[ch]?.r ?? (ch === 'D' ? 27 : ch === '~' ? 17 : 14), lit: 0, st: 'sleep', t: 0, face: 1, seed: c * 7 + r * 3, next: 1 + ((c * 5 + r * 3) % 7) * 0.4 });
    return ch === '#' || ch === 'D' ? 1 : 0;
  }));
  for (const set of ['1234', '5678']) {
    const way = [...set].map((d) => steps[d]).filter(Boolean);
    if (way.length) w.things.push({ k: 'Z', x: way[0][0], y: way[0][1], hx: way[0][0], hy: way[0][1], r: 14, lit: 0, st: 'walk', t: 0, face: 1, seed: +set[0], way, at: 0, next: 0.5 });
  }
  build(w);
  respawn(w);
  return w;
}
function respawn(w) {
  w.pip = { x: w.start[0], y: w.start[1], face: 1, step: 0, pop: 1, sq: 0 };
  w.hugT = 0; w.rings = []; w.trail = [];
  for (const o of w.things) {
    if ('GH'.includes(o.k)) Object.assign(o, { x: o.hx, y: o.hy, st: 'sleep', t: 0, path: null });
    if (o.k === 'p' && !w.home) Object.assign(o, { x: o.hx, y: o.hy, st: 'sleep' });
    if (o.k === 'Z') Object.assign(o, { x: o.hx, y: o.hy, st: 'walk', at: 0, path: null });
  }
  ring(w, w.pip.x, w.pip.y, 120, 'pip', true);
}

// ---------------------------------------------------------------- the walls

/** Follow the edges of the open squares, nudge the corners, then round them: wobbly cave walls. A crack is pinched. */
function build(w) {
  const next = new Map(), add = (a, b, c, d) => { const k = `${a},${b}`; if (!next.has(k)) next.set(k, []); next.get(k).push([c, d]); };
  const tight = (c, r) => w.crack.has(r * w.cols + c);
  for (let r = 0; r < w.rows; r++) for (let c = 0; c < w.cols; c++) if (isOpen(w, c, r)) {
    if (!isOpen(w, c, r - 1)) add(c, r, c + 1, r);
    if (!isOpen(w, c + 1, r)) add(c + 1, r, c + 1, r + 1);
    if (!isOpen(w, c, r + 1)) add(c + 1, r + 1, c, r + 1);
    if (!isOpen(w, c - 1, r)) add(c, r + 1, c, r);
  }
  w.loops = [];
  while (next.size) {
    let q = [...next.keys()][0].split(',').map(Number), from = null;
    const pts = [];
    for (;;) {
      const k = `${q[0]},${q[1]}`, list = next.get(k);
      if (!list) break;
      // Two ways on from one corner: keep to the same square (turn right), so rock only touching at a corner stays shut.
      let i = 0;
      if (list.length > 1 && from) i = Math.max(0, list.findIndex((e) => (q[0] - from[0]) * (e[1] - q[1]) - (q[1] - from[1]) * (e[0] - q[0]) > 0));
      const e = list.splice(i, 1)[0];
      if (!list.length) next.delete(k);
      const dx = e[0] - q[0], dy = e[1] - q[1], m = [(q[0] + e[0]) / 2, (q[1] + e[1]) / 2];
      const cell = [Math.floor(m[0] - dy * 0.5), Math.floor(m[1] + dx * 0.5)], pinch = tight(...cell) ? 9 : 0;
      pts.push([q[0] * C + (rnd(...q) - 0.5) * 11, q[1] * C + (rnd(q[1], q[0] + 9) - 0.5) * 11]);
      if (pinch) for (const f of [0.35, 0.65]) pts.push([(q[0] + dx * f) * C - dy * pinch, (q[1] + dy * f) * C + dx * pinch]);
      else pts.push([m[0] * C + (rnd(...m) - 0.5) * 7, m[1] * C + (rnd(m[1], m[0] + 5) - 0.5) * 7]);
      from = q; q = e;
    }
    let p = pts;
    for (let z = 0; z < 2; z++) p = p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; });
    w.loops.push(p);
  }
  w.segs = []; w.near = Array.from({ length: w.cols * w.rows }, () => []);
  for (const l of w.loops) {
    const s0 = w.segs.length;
    l.forEach((a, i) => {
      const b = l[(i + 1) % l.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const s = { a, b, nx: -(b[1] - a[1]) / L, ny: (b[0] - a[0]) / L, lit: 0, c: 'pip', p: s0 + ((i + l.length - 1) % l.length), q: s0 + ((i + 1) % l.length) };
      w.segs.push(s);
      const c0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) / C)), c1 = Math.min(w.cols - 1, Math.floor(Math.max(a[0], b[0]) / C));
      const r0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) / C)), r1 = Math.min(w.rows - 1, Math.floor(Math.max(a[1], b[1]) / C));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) w.near[r * w.cols + c].push(s);
    });
  }
  w.built = (w.built || 0) + 1; // the drawing paints the cave again when this changes
}

// ---------------------------------------------------------------- rings of sound

/** Where a straight line of sound stops: [how far, the wall it hit (null: moss, or nothing)]. Goes square by square. */
function hit(w, x, y, dx, dy, max) {
  let c = Math.floor(x / C), r = Math.floor(y / C), best = max, wall = null;
  const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, ix = Math.abs(C / (dx || 1e-12)), iy = Math.abs(C / (dy || 1e-12));
  let tx = Math.abs(((dx > 0 ? c + 1 : c) * C - x) / (dx || 1e-12)), ty = Math.abs(((dy > 0 ? r + 1 : r) * C - y) / (dy || 1e-12)), at = 0;
  const first = r * w.cols + c;
  for (let n = 0; n < 60 && at < best; n++) {
    const k = r * w.cols + c;
    if (c < 0 || r < 0 || c >= w.cols || r >= w.rows) break;
    for (const s of w.near[k]) {
      const ex = s.b[0] - s.a[0], ey = s.b[1] - s.a[1], den = dx * ey - dy * ex;
      if (den < 1e-9 && den > -1e-9) continue;
      const ax = s.a[0] - x, ay = s.a[1] - y, t = (ax * ey - ay * ex) / den;
      if (t < 0.01 || t >= best) continue;
      const u = (ax * dy - ay * dx) / den;
      if (u >= 0 && u <= 1) { best = t; wall = s; }
    }
    if (k !== first && w.soft.has(k) && at + 9 < best) return [at + 9, null];
    if (tx < ty) { at = tx; tx += ix; c += sx; } else { at = ty; ty += iy; r += sy; }
  }
  return [best, wall];
}
/** Sends out a ring: rays that bounce off the walls. What they reach lights up; unless hushed, it may wake, ring or hum too. */
export function ring(w, x, y, range, who, hush = false) {
  if (w.soft.has(Math.floor(y / C) * w.cols + Math.floor(x / C))) range = Math.min(range, 72);
  const many = range < 135 ? 150 : 300, rays = [], ev = [], touch = new Map();
  for (let i = 0; i < many; i++) {
    const a = (i / many) * Math.PI * 2, legs = [];
    let dx = Math.cos(a), dy = Math.sin(a), px = x, py = y, d = 0;
    for (let b = 0; b < 4 && d < range - 2; b++) {
      const [t, s] = hit(w, px, py, dx, dy, range - d);
      legs.push([px, py, dx, dy, d, d + t]);
      for (const o of w.things) {
        const ox = o.x - px, oy = o.y - py, al = ox * dx + oy * dy, dd = ox * ox + oy * oy, off = dd - al * al;
        let e = 0;
        if (dd >= o.r * o.r) { if (off > o.r * o.r || al < 0) continue; e = al - Math.sqrt(o.r * o.r - off); }
        if (e <= t + (o.k === 'D' ? 8 : 0) && d + e < (touch.get(o) ?? 1e9)) touch.set(o, d + e);
      }
      d += t;
      if (!s) break;
      ev.push([d, s, [1, 0.8, 0.55, 0.35][b]]);
      px += dx * t; py += dy * t;
      let nx = s.nx, ny = s.ny, k = dx * nx + dy * ny;
      if (k > 0) { nx = -nx; ny = -ny; k = -k; }
      dx -= 2 * k * nx; dy -= 2 * k * ny; px += nx * 0.6; py += ny * 0.6;
    }
    rays.push(legs);
  }
  for (const [o, d] of touch) ev.push([d, o, 0]);
  ev.sort((a, b) => a[0] - b[0]);
  w.rings.push({ x, y, range, who, hush, rays, ev, i: 0, d: 0, age: 0, fade: range < 135 ? 1.7 : 3.8 });
}
export function squeak(w, power) {
  if (w.won || w.hugT > 0) return;
  w.squeaks++; w.pip.sq = 1;
  ring(w, w.pip.x, w.pip.y, SMALL + (BIG - SMALL) * power, 'pip');
  w.events.push({ e: 'squeak', power });
}
function reach(w, o, r) {
  o.lit = 1;
  if ('E*'.includes(o.k)) o.seen = true;
  if (r.hush) return;
  if (o.k === 'B' && r.who !== 'bell' && !(o.t > 0)) { o.t = 2.4; ring(w, o.x, o.y, 300, 'bell'); w.events.push({ e: 'bell' }); }
  else if (o.k === 'W') { if (!(o.t > 0)) w.events.push({ e: 'worms' }); o.t = 9; }
  else if (o.k === 'C' && !o.done) {
    if (!(o.t > 0)) w.events.push({ e: 'hum', n: w.things.filter((t) => t.k === 'C').indexOf(o) });
    o.t = HUM;
    const all = w.things.filter((t) => t.k === 'C'), d = w.things.find((t) => t.k === 'D');
    if (d && !d.open && all.every((c) => c.t > 0)) {
      d.open = true; w.door = true;
      for (const c of all) c.done = true;
      w.grid[Math.floor(d.y / C)][Math.floor(d.x / C)] = 0;
      build(w);
      w.events.push({ e: 'door', x: d.x, y: d.y });
    }
  } else if (o.k === 'P' && !(o.t > 0)) {
    o.t = 10; w.events.push({ e: 'puff', x: o.x, y: o.y });
    for (const g of w.things) if ('GHZ'.includes(g.k) && Math.hypot(g.x - o.x, g.y - o.y) < 92) { g.st = 'doze'; g.t = 8; g.path = null; }
  } else if (o.k === 'p' && o.st === 'sleep' && r.who === 'pip') { o.st = 'follow'; w.events.push({ e: 'pup', x: o.x, y: o.y }); }
  else if ('GH'.includes(o.k) && o.st !== 'doze') {
    if (o.st === 'sleep') { o.st = 'stir'; o.t = 0.7; w.events.push({ e: 'stir' }); } else if (o.st !== 'stir') o.st = 'go';
    o.want = [r.x, r.y]; o.path = null;
  }
}

// ---------------------------------------------------------------- Grumps

/** The way from one spot to another, square by square; if there is none, to the closest square that can be reached. */
export function route(w, x, y, tx, ty, big = false, shut = null) {
  const at = (a, b) => Math.floor(b / C) * w.cols + Math.floor(a / C), from = at(x, y), to = at(tx, ty);
  const prev = new Map([[from, -1]]), q = [from];
  let best = from, far = Infinity;
  for (const k of q) {
    const c = k % w.cols, r = (k - c) / w.cols, [mx, my] = mid(c, r), d = k === to ? -1 : Math.hypot(mx - tx, my - ty);
    if (d < far) { far = d; best = k; }
    if (k === to) break;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const j = (r + b) * w.cols + c + a;
      if (!prev.has(j) && isOpen(w, c + a, r + b) && !(big && w.crack.has(j)) && !shut?.has(j)) { prev.set(j, k); q.push(j); }
    }
  }
  const out = [];
  for (let k = best; k !== from; k = prev.get(k)) out.unshift(mid(k % w.cols, Math.floor(k / w.cols)));
  return Object.assign(out, { there: best === to });
}
function go(o, dt, speed) { // along o.path; true when it gets to the end
  let left = speed * dt;
  while (left > 0) {
    if (!o.path.length) return true;
    const [x, y] = o.path[0], d = Math.hypot(x - o.x, y - o.y);
    if (d <= left) { o.x = x; o.y = y; o.path.shift(); left -= d; } else {
      o.x += ((x - o.x) / d) * left; o.y += ((y - o.y) / d) * left;
      if (Math.abs(x - o.x) > 1) o.face = x < o.x ? -1 : 1;
      left = 0;
    }
  }
  return false;
}
function grump(w, o) {
  const G = GRUMP[o.k];
  if (o.st === 'doze') { if ((o.t -= DT) <= 0) { o.st = o.k === 'Z' ? 'walk' : 'home'; o.path = null; } return; }
  if (o.k === 'Z') {
    o.path ??= route(w, o.x, o.y, ...o.way[(o.at + 1) % o.way.length], true);
    if (go(o, DT, G.speed)) { o.at = (o.at + 1) % o.way.length; o.path = null; }
    if ((o.next -= DT) <= 0) { o.next = 1; ring(w, o.x, o.y, 84, 'step', true); w.events.push({ e: 'step', far: Math.hypot(o.x - w.pip.x, o.y - w.pip.y) }); }
    return;
  }
  if (o.k === 'H' && o.st === 'sleep' && (o.next -= DT) <= 0) { o.next = 4.2; ring(w, o.x, o.y, 125, 'step', true); w.events.push({ e: 'snore', far: Math.hypot(o.x - w.pip.x, o.y - w.pip.y) }); }
  if (o.st === 'sleep') return;
  if (o.st === 'stir') { if ((o.t -= DT) <= 0) o.st = 'go'; return; }
  if (o.st === 'sniff') { if ((o.t -= DT) <= 0) { o.st = 'home'; o.path = null; } return; }
  o.path ??= route(w, o.x, o.y, ...(o.st === 'go' ? o.want : [o.hx, o.hy]), true);
  if (go(o, DT, o.st === 'go' ? G.speed : G.speed * 0.8)) {
    if (o.st === 'go') { o.st = 'sniff'; o.t = 2.2; w.events.push({ e: 'sniff' }); } else o.st = 'sleep';
  }
}

// ---------------------------------------------------------------- every step

export function tick(w) {
  const p = w.pip;
  p.pop = Math.max(0, p.pop - DT * 3); p.sq = Math.max(0, p.sq - DT * 4);
  for (const s of w.segs) if (s.lit > 0) s.lit = Math.max(0, s.lit - DT / 3.8);
  for (const o of w.things) { if (o.lit > 0) o.lit = Math.max(0, o.lit - DT / 3.8); if ('BWCP'.includes(o.k) && o.t > 0 && !o.done) o.t -= DT; }
  for (const r of [...w.rings]) {
    if (r.d >= r.range) r.age += DT;
    r.d = Math.min(r.range, r.d + RING * DT);
    while (r.i < r.ev.length && r.ev[r.i][0] <= r.d) {
      const [, o, v0] = r.ev[r.i++], v = r.fade < 2 ? v0 * 0.6 : v0;
      if (!v) reach(w, o, r);
      else {
        if (v >= o.lit) { o.lit = v; o.c = r.who; }
        for (const k of [o.p, o.q]) { const m = w.segs[k]; if (m && v * 0.8 > m.lit) { m.lit = v * 0.8; m.c = r.who; } }
      }
    }
  }
  w.rings = w.rings.filter((r) => r.age < r.fade);
  if (w.won) return;
  if (w.hugT > 0) { if ((w.hugT -= DT) <= 0) respawn(w); return; }
  w.t += DT; w.glow = Math.max(0, w.glow - DT);
  walk(w);
  for (const o of w.things) {
    const d = Math.hypot(p.x - o.x, p.y - o.y);
    if (GRUMP[o.k]) {
      grump(w, o);
      if (o.st !== 'doze' && Math.hypot(p.x - o.x, p.y - o.y) < GRUMP[o.k].hug) {
        w.hugs++; w.hugT = 1.5; o.lit = 1; w.hugger = o;
        w.events.push({ e: 'hug', x: o.x, y: o.y, k: o.k });
        return;
      }
    } else if (o.k === '~') {
      o.cool = Math.max(0, (o.cool || 0) - DT);
      if (d < 18 && (w.input.x || w.input.y) && !o.cool) { o.cool = 1.1; o.lit = 1; ring(w, p.x, p.y, 190, 'wet'); w.events.push({ e: 'splash', x: p.x, y: p.y }); }
    } else if (o.k === 'd') { if ((o.next -= DT) <= 0) { o.next = 3; o.lit = 1; ring(w, o.x, o.y, 125, 'wet', true); w.events.push({ e: 'drip', far: d }); } }
    else if (o.k === '*' && !w.gem && d < 21) { w.gem = true; w.events.push({ e: 'gem', x: o.x, y: o.y }); }
    else if (o.k === 'p' && o.st === 'follow') follow(w, o);
    else if (o.k === 'E' && d < 17) { w.won = true; w.home = w.things.some((t) => t.k === 'p' && t.st === 'follow'); w.events.push({ e: 'won', x: o.x, y: o.y }); return; }
  }
}
/** A pup walks where Pip walked, a little behind. */
function follow(w, o) {
  const tr = w.trail, p = w.pip, last = tr[tr.length - 1];
  if (!last) { tr.push(...route(w, o.x, o.y, p.x, p.y)); tr.push([p.x, p.y]); }
  else if (Math.hypot(p.x - last[0], p.y - last[1]) > 5) tr.push([p.x, p.y]);
  let len = 0;
  for (let i = tr.length - 1, a = [p.x, p.y]; i >= 0; a = tr[i--]) len += Math.hypot(a[0] - tr[i][0], a[1] - tr[i][1]);
  if (tr.length) len += Math.hypot(tr[0][0] - o.x, tr[0][1] - o.y);
  let left = Math.min(len - 24, SPEED * 1.7 * DT);
  while (left > 0 && tr.length) {
    const [x, y] = tr[0], d = Math.hypot(x - o.x, y - o.y);
    if (d <= left) { o.x = x; o.y = y; tr.shift(); left -= d; } else { o.x += ((x - o.x) / d) * left; o.y += ((y - o.y) / d) * left; if (Math.abs(x - o.x) > 1) o.face = x < o.x ? -1 : 1; left = 0; }
  }
}
function walk(w) {
  const p = w.pip;
  let { x, y } = w.input;
  const m = Math.hypot(x, y);
  if (m > 1) { x /= m; y /= m; }
  if (m < 0.05) { p.step = 0; return; }
  if (Math.abs(x) > 0.15) p.face = x > 0 ? 1 : -1;
  p.step += DT * 13;
  for (let i = 0; i < 2; i++) {
    p.x += (x * SPEED * DT) / 2; p.y += (y * SPEED * DT) / 2;
    for (let z = 0; z < 2; z++) {
      const c = Math.floor(p.x / C), r = Math.floor(p.y / C);
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) for (const s of w.near[(r + b) * w.cols + c + a] ?? []) {
        const ex = s.b[0] - s.a[0], ey = s.b[1] - s.a[1], u = Math.max(0, Math.min(1, ((p.x - s.a[0]) * ex + (p.y - s.a[1]) * ey) / (ex * ex + ey * ey || 1)));
        const qx = p.x - s.a[0] - ex * u, qy = p.y - s.a[1] - ey * u, d = Math.hypot(qx, qy);
        if (d < PIP && d > 0) { p.x += (qx / d) * (PIP - d); p.y += (qy / d) * (PIP - d); }
      }
    }
  }
}
