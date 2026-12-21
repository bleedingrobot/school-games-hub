/* Snap Safari art: shaded, jointed animals drawn with canvas paths.
   Coordinates are "units" in each animal's rest pose. A part turns about its pivot and
   carries its children with it. For animation, each part is pre-rendered into a sprite,
   so a frame only moves images around. */
const TAU = Math.PI * 2;

/* ---------- small utilities ---------- */
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smoothstep = p => p * p * (3 - 2 * p);
const mMul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const mRot = (px, py, a) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, px - c * px + s * py, py - s * px - c * py]; };
const mScale = (px, py, sx, sy) => [sx, 0, 0, sy, px - sx * px, py - sy * py];
const mMove = (x, y) => [1, 0, 0, 1, x, y];
const mApply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const P = d => new Path2D(d);
function Pm(d, m) { const p = new Path2D(); p.addPath(new Path2D(d), { a: m[0], b: m[1], c: m[2], d: m[3], e: m[4], f: m[5] }); return p; }
const shiftPath = (d, dx, dy) => Pm(d, [1, 0, 0, 1, dx, dy]);
const mirrorPath = (d, cx) => Pm(d, [-1, 0, 0, 1, cx * 2, 0]);

function lg(g, x0, y0, x1, y1, stops) { const r = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => r.addColorStop(o, c)); return r; }
function rg(g, x0, y0, r0, x1, y1, r1, stops) { const r = g.createRadialGradient(x0, y0, r0, x1, y1, r1); stops.forEach(([o, c]) => r.addColorStop(o, c)); return r; }

/* Catmull-Rom style smooth path through points [x, y, sharpness]. */
function smoothPts(pts, closed = true, tension = 0.9) {
  const n = pts.length, out = [], segs = closed ? n : n - 1;
  const tan = pts.map((p, i) => {
    const a = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)], b = closed ? pts[(i + 1) % n] : pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    return [dx / L, dy / L, 1 - (p[2] || 0)];
  });
  for (let i = 0; i < segs; i++) {
    const j = (i + 1) % n, p1 = pts[i], p2 = pts[j], len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const steps = Math.max(4, Math.min(24, Math.round(len / 3)));
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
      const k1 = tan[i][2] * len * tension, k2 = tan[j][2] * len * tension;
      out.push([h00 * p1[0] + h10 * tan[i][0] * k1 + h01 * p2[0] + h11 * tan[j][0] * k2, h00 * p1[1] + h10 * tan[i][1] * k1 + h01 * p2[1] + h11 * tan[j][1] * k2]);
    }
  }
  if (!closed) out.push([pts[n - 1][0], pts[n - 1][1]]);
  return out;
}
function polyPath(pts, closed = true) { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); if (closed) p.closePath(); return p; }

/* ---------- shading and texture ---------- */
/* Soft shadow inside a shape. Offsets are in device px and do not rotate with the part,
   so light always comes from above. */
function innerShade(g, path, color, blur, ox, oy) {
  g.save();
  g.clip(path);
  g.shadowColor = color; g.shadowBlur = blur; g.shadowOffsetX = ox; g.shadowOffsetY = oy;
  const frame = new Path2D(); frame.rect(-4000, -4000, 8000, 8000); frame.addPath(path);
  g.fillStyle = "#000"; g.fill(frame, "evenodd");
  g.restore();
}
function edge(g, path, color, w) { g.save(); g.lineJoin = "round"; g.strokeStyle = color; g.lineWidth = w; g.stroke(path); g.restore(); }
function sheen(g, path, x, y, r, a = 0.28) {
  g.save(); g.clip(path);
  g.fillStyle = rg(g, x, y, 0, x, y, r, [[0, `rgba(255,255,255,${a})`], [1, "rgba(255,255,255,0)"]]);
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
}
function strokesIn(g, path, o) {
  const r = rng(o.seed || 7), [x0, y0, x1, y1] = o.box;
  g.save(); g.clip(path); g.lineCap = "round";
  for (let i = 0; i < o.n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
    const ang = (typeof o.ang === "function" ? o.ang(x, y) : o.ang) + (r() - 0.5) * (o.jit ?? 0.5);
    const L = o.len * (0.55 + r() * 0.9), bend = (r() - 0.5) * (o.curve ?? 0) * L;
    const dx = Math.cos(ang) * L, dy = Math.sin(ang) * L;
    g.strokeStyle = o.colors[Math.floor(r() * o.colors.length)];
    g.globalAlpha = (o.alpha ?? 0.4) * (0.45 + r() * 0.55);
    g.lineWidth = o.w * (0.7 + r() * 0.6);
    g.beginPath(); g.moveTo(x - dx / 2, y - dy / 2);
    if (bend) g.quadraticCurveTo(x - Math.sin(ang) * bend, y + Math.cos(ang) * bend, x + dx / 2, y + dy / 2);
    else g.lineTo(x + dx / 2, y + dy / 2);
    g.stroke();
  }
  g.restore();
}
function clipHalf(poly, ox, oy, ux, uy) {
  const out = [], side = p => (p[0] - ox) * ux + (p[1] - oy) * uy;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], sa = side(a), sb = side(b);
    if (sa <= 0) out.push(a);
    if ((sa <= 0) !== (sb <= 0)) { const t = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}
function roundPoly(poly) {
  const p = new Path2D(), n = poly.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(poly[0], poly[1]);
  p.moveTo(m0[0], m0[1]);
  for (let i = 1; i <= n; i++) { const a = poly[i % n], m = mid(a, poly[(i + 1) % n]); p.quadraticCurveTo(a[0], a[1], m[0], m[1]); }
  p.closePath();
  return p;
}
/* Giraffe-style patches: a jittered grid of seeds, each cell shrunk to leave pale lines. */
function patches(g, path, o) {
  const r = rng(o.seed || 3), [x0, y0, x1, y1] = o.box, c = o.cell, seeds = [];
  for (let y = y0 - c; y < y1 + c; y += c) for (let x = x0 - c; x < x1 + c; x += c * 1.08) seeds.push([x + (r() - 0.5) * c * 0.85 + ((Math.round(y / c) % 2) * c * 0.5), y + (r() - 0.5) * c * 0.8]);
  g.save(); g.clip(path);
  for (let i = 0; i < seeds.length; i++) {
    const [sx, sy] = seeds[i];
    let poly = [[sx - c * 2, sy - c * 2], [sx + c * 2, sy - c * 2], [sx + c * 2, sy + c * 2], [sx - c * 2, sy + c * 2]];
    for (let j = 0; j < seeds.length && poly.length > 2; j++) {
      if (i === j) continue;
      const [tx, ty] = seeds[j];
      if (Math.abs(tx - sx) > c * 2.4 || Math.abs(ty - sy) > c * 2.4) continue;
      const L = Math.hypot(tx - sx, ty - sy), ux = (tx - sx) / L, uy = (ty - sy) / L;
      poly = clipHalf(poly, (sx + tx) / 2 - ux * o.gap / 2, (sy + ty) / 2 - uy * o.gap / 2, ux, uy);
    }
    if (poly.length < 3) continue;
    g.fillStyle = o.colors[Math.floor(r() * o.colors.length)];
    g.fill(roundPoly(poly));
  }
  g.restore();
}

/* ---------- the rig ---------- */
/* pose: { root: {x, y, rot, sx, sy}, p: { partId: {a, sx, sy, dx, dy, vis} } } */
function worldMatrices(A, pose) {
  const out = {}, root = pose.root || {}, rp = A.rootPivot;
  let rm = mMove(root.x || 0, root.y || 0);
  rm = mMul(rm, mRot(rp[0], rp[1], root.rot || 0));
  rm = mMul(rm, mScale(rp[0], rp[1], root.sx ?? 1, root.sy ?? 1));
  for (const part of A.parts) {
    const q = (pose.p && pose.p[part.id]) || {}, pv = part.pivot;
    let m = part.parent ? out[part.parent] : rm;
    if (part.base) m = mMul(m, part.base);
    if (q.dx || q.dy) m = mMul(m, mMove(q.dx || 0, q.dy || 0));
    if (q.a) m = mMul(m, mRot(pv[0], pv[1], q.a));
    if ((q.sx ?? 1) !== 1 || (q.sy ?? 1) !== 1) m = mMul(m, mScale(pv[0], pv[1], q.sx ?? 1, q.sy ?? 1));
    out[part.id] = m;
  }
  return out;
}
const visible = (part, pose) => { const q = pose.p && pose.p[part.id]; return q && q.vis !== undefined ? q.vis : part.vis !== false; };

/* Draw straight from the part functions: used for still pictures (thumbnails, the puzzle). */
function drawStill(g, A, base, K, pose = { root: {}, p: {} }) {
  if (A.painted) { drawPainted(g, A, base, {}); return; }   // Games Hub: a painted animal is one picture (nz.js)
  const W = worldMatrices(A, pose);
  for (const part of A.parts) {
    if (!visible(part, pose)) continue;
    g.save();
    const m = mMul(base, W[part.id]);
    g.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
    part.draw(g, { K });
    g.restore();
  }
}
/* Pre-render every part at K device px per unit, cropped to what it draws.
   A generator, so the work can be spread over several frames. */
function* spriteJob(A, K, sprites) {
  if (A.painted) return;   // Games Hub: painted animals need no parts
  const [vx0, vy0, vx1, vy1] = A.view, pad = 6;
  const w = Math.ceil((vx1 - vx0 + pad * 2) * K), h = Math.ceil((vy1 - vy0 + pad * 2) * K);
  const tmp = document.createElement("canvas"); tmp.width = w; tmp.height = h;
  const g = tmp.getContext("2d", { willReadFrequently: true });
  for (const part of A.parts) {
    yield;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    g.setTransform(K, 0, 0, K, (pad - vx0) * K, (pad - vy0) * K);
    g.save(); part.draw(g, { K }); g.restore();
    const data = g.getImageData(0, 0, w, h).data;
    let mnx = w, mny = h, mxx = -1, mxy = -1;
    for (let y = 0; y < h; y += 2) { const row = y * w * 4; for (let x = 0; x < w; x += 2) if (data[row + x * 4 + 3] > 4) { if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y < mny) mny = y; if (y > mxy) mxy = y; } }
    if (mxx < 0) continue;
    mnx = Math.max(0, mnx - 3); mny = Math.max(0, mny - 3); mxx = Math.min(w - 1, mxx + 3); mxy = Math.min(h - 1, mxy + 3);
    const c = document.createElement("canvas"); c.width = mxx - mnx + 1; c.height = mxy - mny + 1;
    c.getContext("2d").drawImage(tmp, mnx, mny, c.width, c.height, 0, 0, c.width, c.height);
    sprites[part.id] = { img: c, x: mnx / K - pad + vx0, y: mny / K - pad + vy0, w: c.width / K, h: c.height / K };
  }
}
function buildSprites(A, K) { const sprites = {}; for (const _ of spriteJob(A, K, sprites)) { /* run to the end */ } return sprites; }
function drawSprites(g, A, sprites, base, pose, alpha = 1) {
  const W = worldMatrices(A, pose);
  g.save(); g.globalAlpha = alpha;
  for (const part of A.parts) {
    const s = sprites[part.id];
    if (!s || !visible(part, pose)) continue;
    const m = mMul(base, W[part.id]);
    g.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
    g.drawImage(s.img, s.x, s.y, s.w, s.h);
  }
  g.restore();
  return W;
}

/* ---------- shared painters ---------- */
function paintSkin(g, R, path, box, c, o = {}) {
  const [x0, y0, x1, y1] = box;
  g.fillStyle = lg(g, 0, y0, 0, y1, [[0, c[0]], [0.55, c[1]], [1, c[2]]]);
  g.fill(path);
  if (o.side) { g.save(); g.clip(path); g.fillStyle = lg(g, x0, 0, x1, 0, o.side); g.fillRect(x0, y0, x1 - x0, y1 - y0); g.restore(); }
  if (o.tex) o.tex();
  innerShade(g, path, o.rim || "rgba(35, 26, 18, 0.5)", (o.blur ?? 7) * R.K, 0, (o.drop ?? 3) * R.K);
  if (o.sheen) sheen(g, path, ...o.sheen);
  if (o.edge !== false) edge(g, path, o.edgeColor || "rgba(35, 26, 18, 0.45)", o.edgeW || 0.8);
}
/* A limb shaded like a cylinder: light down the middle, darker at both sides. */
function paintLimb(g, R, path, box, c, o = {}) {
  const [x0, y0, x1, y1] = box;
  g.fillStyle = lg(g, x0, 0, x1, 0, [[0, c[2]], [0.38, c[0]], [0.62, c[1]], [1, c[2]]]);
  g.fill(path);
  g.save(); g.clip(path); g.fillStyle = lg(g, 0, y0, 0, y1, [[0, "rgba(0,0,0,0)"], [1, o.foot || "rgba(20, 14, 8, 0.25)"]]); g.fillRect(x0 - 5, y0, x1 - x0 + 10, y1 - y0); g.restore();
  if (o.tex) o.tex();
  if (o.edge !== false) {
    g.save();
    if (o.edgeFrom !== undefined) { g.beginPath(); g.rect(x0 - 20, o.edgeFrom, x1 - x0 + 40, 400); g.clip(); }
    edge(g, path, o.edgeColor || "rgba(35, 26, 18, 0.45)", o.edgeW || 0.8);
    g.restore();
  }
}
function eyeBall(g, x, y, r, iris, o = {}) {
  g.fillStyle = o.ring || "rgba(0,0,0,0)"; if (o.ring) { g.beginPath(); g.arc(x, y, r * 1.28, 0, TAU); g.fill(); }
  g.fillStyle = rg(g, x - r * 0.3, y - r * 0.3, 0, x, y, r, [[0, iris[0]], [0.7, iris[1]], [1, iris[2] || "#0D0806"]]);
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  if (o.pupil) { g.fillStyle = "#0A0705"; g.beginPath(); g.arc(x, y, r * o.pupil, 0, TAU); g.fill(); }
  g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(x + r * 0.32, y - r * 0.34, r * 0.28, 0, TAU); g.fill();
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.arc(x - r * 0.35, y + r * 0.35, r * 0.13, 0, TAU); g.fill();
}

/* Legs: a leg is an upper part and a lower part; far legs reuse the near shapes, shifted and darker. */
function legParts(prefix, parent, up, low, shift, dark, painter) {
  const sp = (p) => [p[0] + shift[0], p[1] + shift[1]];
  return [
    { id: prefix + "_u", parent, pivot: sp(up.pivot), draw: (g, R) => { g.translate(shift[0], shift[1]); painter(g, R, "up", dark); } },
    { id: prefix + "_l", parent: prefix + "_u", pivot: sp(low.pivot), foot: sp(low.foot), draw: (g, R) => { g.translate(shift[0], shift[1]); painter(g, R, "low", dark); } },
  ];
}
function walkLegs(p, legs, t, T, A, B, ramp) {
  for (const L of legs) {
    const ph = TAU * (t / T + L.ph);
    p[L.id + "_u"] = { a: -A * (L.ampU ?? 1) * Math.sin(ph) * ramp };
    p[L.id + "_l"] = { a: B * (L.ampL ?? 1) * Math.max(0, Math.cos(ph)) * ramp };
  }
}
function landings(legs, t0, t1, T) {
  const out = [];
  for (const L of legs) {
    const k0 = Math.floor(t0 / T + L.ph - 0.25), k1 = Math.floor(t1 / T + L.ph - 0.25);
    if (k1 > k0 && t1 > 0.3) out.push(L.id + "_l");
  }
  return out;
}

/* ========================================================================== */
/* Elephant                                                                   */
/* ========================================================================== */
const EL = { sk: ["#A49D96", "#8B847E", "#68625C"], dk: ["#8A847E", "#726C66", "#55504B"] };
const EL_SH = {
  body: "M 34 92 C 30 70, 40 54, 58 50 C 80 46, 98 54, 118 50 C 134 46, 150 36, 166 40 C 178 44, 182 62, 178 82 C 176 100, 170 114, 160 122 C 140 130, 104 132, 76 128 C 56 125, 40 114, 34 92 Z",
  hindU: "M 44 88 C 54 84, 74 84, 84 90 C 86 108, 82 124, 78 140 L 50 140 C 46 124, 42 106, 44 88 Z",
  hindL: "M 49 132 L 79 132 C 79 148, 80 160, 82 171 C 82 178, 46 178, 46 171 C 48 160, 49 148, 49 132 Z",
  foreU: "M 132 86 C 142 82, 162 82, 170 88 C 170 108, 168 124, 166 140 L 138 140 C 136 124, 132 106, 132 86 Z",
  foreL: "M 137 132 L 167 132 C 167 148, 168 160, 170 171 C 170 178, 134 178, 134 171 C 136 160, 137 148, 137 132 Z",
  head: "M 160 46 C 164 28, 186 18, 204 24 C 218 30, 224 46, 222 64 C 221 76, 218 84, 212 90 C 204 98, 192 100, 180 96 C 168 92, 160 80, 158 68 C 157 60, 158 52, 160 46 Z",
  ear: "M 172 42 C 158 32, 136 36, 128 54 C 120 72, 124 98, 134 112 C 142 122, 152 124, 158 136 C 165 126, 175 114, 181 100 C 187 82, 187 56, 172 42 Z",
  tail: "M 33 70 C 26 84, 22 102, 22 118 L 26 118 C 27 103, 30 88, 37 74 Z",
  tuft: "M 19 116 L 29 116 L 31 131 L 25 128 L 18 132 Z",
  tusk: "M 202 89 C 209 100, 222 108, 238 105 C 241 103, 237 101, 233 101 C 221 101, 213 95, 209 86 Z",
  eye: "M 190 58 C 193 54, 199 54, 202 58 C 199 61, 193 61, 190 58 Z",
};
const EL_TRUNK = { c: [[212, 78], [218, 97], [221, 116], [222, 134], [224, 150], [228, 163], [237, 170]], w: [27, 23, 19.5, 16.5, 13.5, 11, 8.5] };
function elLeg(kind) {
  return (g, R, part, dark) => {
    const c = dark ? EL.dk : EL.sk, up = kind === "hind";
    const path = P(part === "up" ? (up ? EL_SH.hindU : EL_SH.foreU) : (up ? EL_SH.hindL : EL_SH.foreL));
    const x0 = up ? 44 : 132, x1 = up ? 86 : 172;
    const box = part === "up" ? [x0, 84, x1, 140] : [x0, 130, x1, 178];
    paintLimb(g, R, path, box, c, {
      foot: part === "up" ? "rgba(20, 14, 8, 0.05)" : "rgba(20, 14, 8, 0.3)",
      edgeFrom: part === "up" ? undefined : 138,
      tex: () => {
        strokesIn(g, path, { box, n: part === "up" ? 26 : 34, len: 9, ang: 0, jit: 0.5, curve: 0.5, w: 0.7, alpha: 0.55, colors: ["#4F4944", "#B7B0A9"], seed: part === "up" ? 11 : 12 });
        if (part === "low") {
          g.save(); g.clip(path); g.strokeStyle = "rgba(60,52,46,0.55)"; g.lineWidth = 0.9;
          for (let k = 0; k < 4; k++) { const y = 134 + k * 3.2; g.beginPath(); g.moveTo(x0 + 2, y); g.quadraticCurveTo((x0 + x1) / 2, y + 3, x1 - 2, y); g.stroke(); }
          g.restore();
        }
      },
    });
    if (part === "low") {
      const nx = up ? [52, 61, 70, 78] : [140, 149, 158, 166];
      g.fillStyle = dark ? "#BDB5AA" : "#DDD5C8";
      nx.forEach(x => { g.beginPath(); g.ellipse(x, 174.5, 3.4, 2.2, 0, Math.PI, TAU); g.fill(); });
    }
  };
}
const ELEPHANT = {
  id: "elephant", name: "Elephant", a: "an", went: "walked away", move: "walk",
  view: [8, 8, 260, 182], ground: 176, rootPivot: [110, 176], shadow: [112, 177, 106, 7],
  legs: [{ id: "lNH", ph: 0 }, { id: "lNF", ph: 0.25 }, { id: "lFH", ph: 0.5 }, { id: "lFF", ph: 0.75 }],
  parts: [],
};
(function buildElephant() {
  const A = ELEPHANT, parts = A.parts;
  const hind = { pivot: [64, 96] }, hindLow = { pivot: [64, 136], foot: [64, 176] };
  const fore = { pivot: [151, 96] }, foreLow = { pivot: [152, 136], foot: [152, 176] };
  parts.push(...legParts("lFH", "body", hind, hindLow, [14, -3], true, elLeg("hind")));
  parts.push(...legParts("lFF", "body", fore, foreLow, [-14, -3], true, elLeg("fore")));
  parts.push({ id: "tail", parent: "body", pivot: [34, 74], draw: (g, R) => {
    const p = P(EL_SH.tail); paintLimb(g, R, p, [22, 70, 37, 118], EL.sk);
    g.strokeStyle = "#2C2621"; g.lineCap = "round";
    const r = rng(14);
    for (let i = 0; i < 14; i++) { g.lineWidth = 0.7 + r() * 0.6; g.beginPath(); g.moveTo(22 + r() * 4, 112 + r() * 4); g.quadraticCurveTo(20 + r() * 8, 122, 17 + r() * 12, 128 + r() * 6); g.stroke(); }
  } });
  parts.unshift({ id: "body", parent: null, pivot: [110, 100], draw: (g, R) => {
    const p = P(EL_SH.body), box = [30, 36, 182, 132];
    paintSkin(g, R, p, box, EL.sk, {
      side: [[0, "rgba(30,22,16,0.18)"], [0.35, "rgba(30,22,16,0)"], [0.8, "rgba(30,22,16,0)"], [1, "rgba(30,22,16,0.12)"]],
      sheen: [120, 52, 70, 0.22], blur: 10, drop: 5,
      tex: () => {
        strokesIn(g, p, { box: [36, 60, 176, 128], n: 70, len: 16, ang: 0.15, jit: 0.5, curve: 0.6, w: 0.8, alpha: 0.5, colors: ["#4E4843", "#5A544E"], seed: 21 });
        strokesIn(g, p, { box: [40, 50, 176, 120], n: 40, len: 12, ang: 1.45, jit: 0.4, curve: 0.5, w: 0.7, alpha: 0.35, colors: ["#4E4843", "#B8B1AA"], seed: 22 });
      },
    });
  } });
  parts.push(...legParts("lNH", "body", hind, hindLow, [0, 0], false, elLeg("hind")));
  parts.push(...legParts("lNF", "body", fore, foreLow, [0, 0], false, elLeg("fore")));
  parts.push({ id: "head", parent: "body", pivot: [166, 58], base: mScale(166, 50, 1.14, 1.14), draw: (g, R) => {
    const p = P(EL_SH.head);
    paintSkin(g, R, p, [157, 20, 224, 100], EL.sk, { sheen: [196, 34, 26, 0.25], blur: 7,
      tex: () => strokesIn(g, p, { box: [160, 24, 222, 98], n: 40, len: 9, ang: 0.3, jit: 0.9, curve: 0.6, w: 0.7, alpha: 0.45, colors: ["#4E4843", "#B5AEA7"], seed: 31 }) });
  } });
  const T = EL_TRUNK;
  for (let i = 0; i < T.c.length - 1; i++) {
    parts.push({ id: "trunk" + i, parent: i ? "trunk" + (i - 1) : "head", pivot: T.c[i], draw: (g, R) => {
      const a = T.c[i], b = T.c[i + 1], wa = T.w[i] / 2, wb = T.w[i + 1] / 2;
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
      const p = new Path2D();
      p.moveTo(a[0] + nx * wa, a[1] + ny * wa); p.lineTo(b[0] + nx * wb, b[1] + ny * wb);
      p.lineTo(b[0] - nx * wb, b[1] - ny * wb); p.lineTo(a[0] - nx * wa, a[1] - ny * wa); p.closePath();
      const joint = new Path2D(); joint.arc(b[0], b[1], wb, 0, TAU);
      if (i === 0) joint.arc(a[0], a[1], wa, 0, TAU);
      g.fillStyle = lg(g, a[0] - nx * wa, a[1] - ny * wa, a[0] + nx * wa, a[1] + ny * wa, [[0, EL.sk[2]], [0.3, EL.sk[1]], [0.62, EL.sk[0]], [1, EL.sk[1]]]);
      g.fill(p); g.fill(joint);
      g.save(); g.clip(p); g.lineCap = "round";
      for (let s = 0.12; s < 1; s += 0.17) {
        const cx = a[0] + dx * s, cy = a[1] + dy * s, w = wa + (wb - wa) * s;
        g.strokeStyle = "rgba(60, 52, 46, 0.5)"; g.lineWidth = 0.9;
        g.beginPath(); g.moveTo(cx + nx * w, cy + ny * w); g.quadraticCurveTo(cx + dx / L * 2.4, cy + dy / L * 2.4, cx - nx * w, cy - ny * w); g.stroke();
      }
      g.restore();
      if (i === T.c.length - 2) { g.fillStyle = EL.sk[2]; g.beginPath(); g.ellipse(b[0] + 1.5, b[1] - 1, 3, 4.5, 0.6, 0, TAU); g.fill(); }
    } });
  }
  parts.push({ id: "tusk", parent: "head", pivot: [206, 92], draw: (g) => {
    const p = P(EL_SH.tusk);
    g.fillStyle = lg(g, 0, 86, 0, 108, [[0, "#FBF5E8"], [1, "#D5C7AC"]]); g.fill(p);
    edge(g, p, "rgba(90, 76, 56, 0.55)", 0.8);
  } });
  parts.push({ id: "ear", parent: "head", pivot: [172, 48], draw: (g, R) => {
    const p = P(EL_SH.ear);
    paintSkin(g, R, p, [122, 34, 187, 136], ["#9E968F", "#8A837D", "#6E6862"], {
      side: [[0, "rgba(40,30,22,0.25)"], [0.6, "rgba(40,30,22,0)"], [1, "rgba(255,255,255,0.08)"]], blur: 6, drop: 3,
      tex: () => {
        g.save(); g.clip(p); g.strokeStyle = "rgba(70, 58, 52, 0.45)"; g.lineWidth = 0.9; g.lineCap = "round";
        [[176, 56, 150, 62, 136, 78], [178, 70, 156, 84, 140, 100], [176, 86, 160, 100, 152, 118], [172, 52, 158, 46, 142, 50]].forEach(v => { g.beginPath(); g.moveTo(v[0], v[1]); g.quadraticCurveTo(v[2], v[3], v[4], v[5]); g.stroke(); });
        g.strokeStyle = "rgba(255, 255, 255, 0.22)"; g.lineWidth = 3; g.beginPath(); g.moveTo(180, 52); g.quadraticCurveTo(186, 80, 176, 108); g.stroke();
        g.restore();
      } });
  } });
  parts.push({ id: "eye", parent: "head", pivot: [196, 58], draw: (g) => {
    g.fillStyle = "#3D3530"; g.fill(P(EL_SH.eye));
    eyeBall(g, 196, 57.8, 2.5, ["#6B4A2E", "#2B1C12"]);
    g.strokeStyle = "rgba(50, 42, 36, 0.6)"; g.lineWidth = 0.8;
    [[186, 52, 196, 49, 206, 53], [188, 64, 196, 66, 204, 63]].forEach(v => { g.beginPath(); g.moveTo(v[0], v[1]); g.quadraticCurveTo(v[2], v[3], v[4], v[5]); g.stroke(); });
  } });
  parts.push({ id: "lid", parent: "head", pivot: [196, 54.5], vis: false, draw: (g) => {
    g.fillStyle = EL.sk[1]; g.beginPath(); g.ellipse(196, 58, 7, 4.2, 0, 0, TAU); g.fill();
    g.strokeStyle = "rgba(50,42,36,0.7)"; g.lineWidth = 0.9; g.beginPath(); g.moveTo(189.5, 59); g.quadraticCurveTo(196, 61.5, 202.5, 59); g.stroke();
  } });
  A.trunkN = T.c.length - 1;
})();
ELEPHANT.pose = function (mode, t) {
  const p = {}, root = {};
  if (mode === "alive") {
    const lift = smoothstep(clamp((t - 0.15) / 0.45)) * (1 - smoothstep(clamp((t - 1.05) / 0.4)));
    for (let i = 0; i < this.trunkN; i++) p["trunk" + i] = { a: -lift * (0.22 + i * 0.16) + Math.sin(t * 5 - i * 0.7) * 0.03 };
    p.head = { a: -0.07 * lift };
    p.ear = { a: -0.16 * Math.sin(t * 8) * (1 - clamp(t / 1.4)) };
    p.tail = { a: 0.35 * Math.sin(t * 6) };
    blink(p, t, 0.75);
  } else if (mode === "go") {
    const T = 1.1, ramp = smoothstep(clamp(t / 0.5)), A = 0.3, B = 0.55;
    walkLegs(p, this.legs, t, T, A, B, ramp);
    const ph = TAU * t / T;
    root.x = 92 * t * (0.75 + 0.25 * ramp) - 0;
    root.y = -2.2 * Math.abs(Math.cos(ph * 2)) * ramp;
    p.head = { a: 0.035 * Math.sin(ph * 2 + 1) * ramp };
    p.ear = { a: -0.07 * Math.sin(ph * 2) * ramp };
    p.tail = { a: 0.3 * Math.sin(ph * 1.5) };
    for (let i = 0; i < this.trunkN; i++) p["trunk" + i] = { a: 0.06 * Math.sin(ph - i * 0.6) * ramp };
  }
  return { root, p };
};
ELEPHANT.steps = function (t0, t1) { return landings(this.legs, t0, t1, 1.1); };

function blink(p, t, at) {
  const k = clamp((t - at) / 0.18);
  if (k > 0 && k < 1) p.lid = { vis: true, sy: Math.sin(k * Math.PI) };
}

/* ========================================================================== */
/* Giraffe                                                                    */
/* ========================================================================== */
const GI = { cream: ["#F6E8C9", "#EBD9B4", "#D6C097"], patch: ["#B15E1F", "#A9561B", "#BC6A27", "#9F4F18"], hoof: "#3A2A1E" };
const GI_SH = {
  torso: "M 44 150 C 42 132, 58 122, 86 120 C 112 118, 138 110, 158 102 C 170 98, 180 108, 180 124 C 180 146, 176 166, 164 178 C 138 186, 96 186, 66 180 C 52 176, 44 166, 44 150 Z",
  neck: "M 148 114 C 154 86, 163 58, 175 33 C 179 26, 191 28, 197 34 C 191 60, 186 92, 183 124 C 179 138, 158 138, 148 114 Z",
  mane: "M 151 106 C 156 82, 164 58, 176 34 L 171 31 C 159 54, 150 80, 145 104 Z",
  head: "M 176 30 C 178 18, 192 10, 206 12 C 218 14, 230 22, 236 32 C 239 38, 234 46, 226 46 C 212 47, 198 46, 188 42 C 180 39, 175 35, 176 30 Z",
  ear: "M 188 22 C 180 15, 170 12, 160 14 C 167 21, 177 27, 189 29 Z",
  oss: "M 192 16 C 191 9, 190 3, 192 -1 L 198 -1 C 198 5, 198 10, 199 16 Z",
  foreU: "M 150 166 L 172 166 C 172 190, 170 210, 167 226 L 155 226 C 153 210, 150 190, 150 166 Z",
  foreL: "M 155 224 L 167 224 C 167 250, 167 272, 168 287 L 156 287 C 156 272, 156 250, 155 224 Z",
  hindU: "M 48 152 C 60 146, 76 150, 82 160 C 80 184, 74 204, 70 222 L 58 223 C 56 204, 50 182, 48 152 Z",
  hindL: "M 58 220 L 70 220 C 70 248, 68 270, 68 287 L 58 287 C 59 270, 59 248, 58 220 Z",
  tail: "M 46 138 C 38 160, 34 186, 32 206 L 35 206 C 37 188, 42 162, 50 142 Z",
  tuft: "M 28 204 L 39 204 C 40 214, 38 222, 33 227 C 28 222, 27 212, 28 204 Z",
};
function giPatchSkin(g, R, path, box, cell, gap, seed, dark) {
  g.fillStyle = lg(g, 0, box[1], 0, box[3], [[0, GI.cream[0]], [0.6, GI.cream[1]], [1, GI.cream[2]]]); g.fill(path);
  patches(g, path, { box, cell, gap, seed, colors: dark ? ["#93501C", "#8A4818", "#9C5620"] : GI.patch });
  g.save(); g.clip(path);
  g.fillStyle = lg(g, 0, box[1], 0, box[3], [[0, "rgba(255,240,210,0.12)"], [0.5, "rgba(0,0,0,0)"], [1, "rgba(40,20,5,0.22)"]]);
  g.fillRect(box[0] - 4, box[1] - 4, box[2] - box[0] + 8, box[3] - box[1] + 8);
  if (dark) { g.fillStyle = "rgba(30,15,5,0.18)"; g.fillRect(box[0] - 4, box[1] - 4, box[2] - box[0] + 8, box[3] - box[1] + 8); }
  g.restore();
  innerShade(g, path, "rgba(50, 26, 8, 0.45)", 6 * R.K, 0, 2.5 * R.K);
  edge(g, path, "rgba(70, 40, 16, 0.45)", 0.8);
}
function giLeg(kind) {
  return (g, R, part, dark) => {
    const fore = kind === "fore", up = part === "up";
    const path = P(up ? (fore ? GI_SH.foreU : GI_SH.hindU) : (fore ? GI_SH.foreL : GI_SH.hindL));
    if (up) {
      giPatchSkin(g, R, path, fore ? [148, 164, 174, 228] : [46, 146, 84, 224], fore ? 10 : 12, 1.7, fore ? 41 : 42, dark);
      const kx = fore ? 161 : 64, ky = fore ? 226 : 223;
      g.fillStyle = lg(g, kx - 7, 0, kx + 7, 0, [[0, dark ? "#BFA77E" : "#D9C49E"], [0.5, dark ? "#D9C6A2" : "#F1E2C4"], [1, dark ? "#B39B73" : "#CDB58D"]]);
      g.beginPath(); g.ellipse(kx, ky, 7.2, 8, 0, 0, TAU); g.fill();
    } else {
      const box = fore ? [154, 222, 170, 296] : [56, 218, 72, 296];
      paintLimb(g, R, path, box, dark ? ["#DCCBA8", "#CDB993", "#A99470"] : ["#F4E6C8", "#E6D4B0", "#C2AB84"], {
        tex: () => patches(g, path, { box: [box[0], box[1], box[2], box[1] + 34], cell: 6, gap: 1.6, seed: fore ? 51 : 52, colors: ["rgba(170,90,30,0.55)", "rgba(150,80,25,0.45)"] }) });
      const fx = fore ? 162 : 63;
      g.fillStyle = dark ? "#C8B48E" : "#E6D5B2"; g.beginPath(); g.ellipse(fx, 285, 6, 5, 0, 0, TAU); g.fill();
      const hoof = fore ? "M 154 284 L 170 284 L 172 296 L 152 296 Z" : "M 56 284 L 71 284 L 73 296 L 54 296 Z";
      g.fillStyle = lg(g, 0, 284, 0, 296, [[0, "#4C3A2B"], [1, "#241910"]]); g.fill(P(hoof));
    }
  };
}
const GIRAFFE = {
  id: "giraffe", name: "Giraffe", a: "a", went: "galloped away", move: "gallop",
  view: [20, -8, 244, 300], ground: 296, rootPivot: [110, 296], shadow: [112, 297, 82, 7],
  legs: [{ id: "lNH", ph: 0 }, { id: "lFH", ph: 0.1 }, { id: "lFF", ph: 0.5 }, { id: "lNF", ph: 0.6 }],
  parts: [],
};
(function buildGiraffe() {
  const parts = GIRAFFE.parts;
  const fore = { pivot: [161, 170] }, foreLow = { pivot: [161, 225], foot: [162, 296] };
  const hind = { pivot: [64, 160] }, hindLow = { pivot: [64, 222], foot: [63, 296] };
  parts.push({ id: "torso", parent: null, pivot: [110, 150], draw: () => {} });
  parts.push(...legParts("lFH", "torso", hind, hindLow, [12, -3], true, giLeg("hind")));
  parts.push(...legParts("lFF", "torso", fore, foreLow, [-12, -3], true, giLeg("fore")));
  parts.push({ id: "tail", parent: "torso", pivot: [46, 140], draw: (g, R) => {
    paintLimb(g, R, P(GI_SH.tail), [32, 138, 50, 206], GI.cream);
    g.fillStyle = lg(g, 0, 204, 0, 227, [[0, "#3A2A1E"], [1, "#160F09"]]); g.fill(P(GI_SH.tuft));
  } });
  parts.push({ id: "body", parent: "torso", pivot: [110, 150], draw: (g, R) => {
    const p = P(GI_SH.torso); giPatchSkin(g, R, p, [42, 98, 182, 186], 19, 2.6, 61);
    sheen(g, p, 120, 120, 60, 0.18);
  } });
  parts.push(...legParts("lNH", "torso", hind, hindLow, [0, 0], false, giLeg("hind")));
  parts.push(...legParts("lNF", "torso", fore, foreLow, [0, 0], false, giLeg("fore")));
  parts.push({ id: "neck", parent: "torso", pivot: [164, 122], draw: (g, R) => {
    const p = P(GI_SH.neck); giPatchSkin(g, R, p, [146, 26, 198, 138], 12, 2, 71);
    g.fillStyle = lg(g, 140, 0, 176, 0, [[0, "#5A341A"], [1, "#8A5428"]]); g.fill(P(GI_SH.mane));
    g.save(); g.clip(P(GI_SH.mane)); g.strokeStyle = "rgba(40,22,10,0.55)"; g.lineWidth = 0.7;
    for (let y = 34; y < 106; y += 3) { const x = 176 - (y - 34) * 0.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 1.5); g.stroke(); }
    g.restore();
  } });
  parts.push({ id: "ear", parent: "neck", pivot: [187, 26], draw: (g, R) => {
    const p = P(GI_SH.ear); paintSkin(g, R, p, [160, 12, 190, 30], ["#EADAB6", "#D9C49B", "#B9A278"], { blur: 3, drop: 1 });
  } });
  parts.push({ id: "head", parent: "neck", pivot: [188, 36], draw: (g, R) => {
    const far = shiftPath(GI_SH.oss, -7, 1);
    g.fillStyle = lg(g, 0, 0, 0, 16, [[0, "#6E4E30"], [1, "#B7976B"]]); g.fill(far);
    g.fillStyle = "#1E140C"; g.beginPath(); g.arc(188.5, -1.5, 3.4, 0, TAU); g.fill();
    const p = P(GI_SH.head);
    g.save();
    paintSkin(g, R, p, [175, 10, 239, 47], ["#F4E3C0", "#E3CC9F", "#C6AA7C"], {
      sheen: [204, 18, 18, 0.25], blur: 5, drop: 2,
      tex: () => patches(g, p, { box: [176, 10, 214, 46], cell: 7, gap: 1.4, seed: 81, colors: ["rgba(176,94,31,0.85)", "rgba(160,82,26,0.8)"] }) });
    g.save(); g.clip(p);
    g.fillStyle = rg(g, 232, 36, 0, 232, 36, 12, [[0, "rgba(90,60,40,0.55)"], [1, "rgba(90,60,40,0)"]]); g.fillRect(218, 22, 24, 26);
    g.restore();
    g.restore();
    const oss = P(GI_SH.oss);
    g.fillStyle = lg(g, 0, 0, 0, 16, [[0, "#8A6640"], [1, "#E1C89C"]]); g.fill(oss);
    g.fillStyle = "#24180E"; g.beginPath(); g.arc(195, -1.5, 3.8, 0, TAU); g.fill();
    g.strokeStyle = "rgba(60,40,24,0.7)"; g.lineWidth = 1; g.beginPath(); g.moveTo(228, 33); g.quadraticCurveTo(231, 30, 233, 32); g.stroke();
    g.beginPath(); g.moveTo(222, 42); g.quadraticCurveTo(228, 44, 234, 41); g.stroke();
  } });
  parts.push({ id: "eye", parent: "head", pivot: [205, 24], draw: (g) => {
    eyeBall(g, 205, 24, 3.6, ["#6A4527", "#2A190D"], { ring: "rgba(60,40,22,0.45)" });
    g.strokeStyle = "#2A1B10"; g.lineWidth = 0.8; g.lineCap = "round";
    for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.32; g.beginPath(); g.moveTo(205 + Math.cos(a) * 3.8, 24 + Math.sin(a) * 3.8); g.lineTo(205 + Math.cos(a) * 6.4, 24 + Math.sin(a) * 6.4); g.stroke(); }
  } });
  parts.push({ id: "lid", parent: "head", pivot: [205, 20.5], vis: false, draw: (g) => {
    g.fillStyle = "#D9C29A"; g.beginPath(); g.ellipse(205, 24, 5, 4.6, 0, 0, TAU); g.fill();
    g.strokeStyle = "#2A1B10"; g.lineWidth = 0.9; g.beginPath(); g.moveTo(200, 25.5); g.quadraticCurveTo(205, 28, 210, 25.5); g.stroke();
  } });
})();
GIRAFFE.pose = function (mode, t) {
  const p = {}, root = {};
  if (mode === "alive") {
    p.neck = { a: 0.05 * Math.sin(t * 3.2) };
    p.head = { a: -0.12 * Math.sin(t * 4.4) * (1 - clamp(t / 1.5)) };
    p.ear = { a: 0.25 * Math.max(0, Math.sin(t * 9)) * (t > 0.5 && t < 1 ? 1 : 0) };
    p.tail = { a: 0.3 * Math.sin(t * 6) };
    blink(p, t, 0.6);
  } else if (mode === "go") {
    const T = 0.66, ramp = smoothstep(clamp(t / 0.45)), ph = TAU * t / T;
    walkLegs(p, this.legs, t, T, 0.5, 1.15, ramp);
    root.x = 300 * t * (0.55 + 0.45 * ramp);
    root.y = -9 * Math.max(0, Math.sin(ph)) * ramp;
    root.rot = 0.045 * Math.sin(ph + 0.6) * ramp;
    p.neck = { a: 0.11 * Math.sin(ph + Math.PI) * ramp - 0.05 * ramp };
    p.head = { a: -0.08 * Math.sin(ph + Math.PI) * ramp + 0.08 * ramp };
    p.tail = { a: -0.5 * ramp + 0.2 * Math.sin(ph * 2) };
  }
  return { root, p };
};
GIRAFFE.steps = function (t0, t1) { return landings(this.legs, t0, t1, 0.66); };

/* ========================================================================== */
/* Rabbit                                                                     */
/* ========================================================================== */
const RB = { fur: ["#A9875F", "#8C6B48", "#664B31"], dk: ["#8E7050", "#74583C", "#54402B"], belly: "#DCC8A8" };
const RB_SH = {
  torso: "M 28 118 C 20 94, 32 70, 60 62 C 84 55, 108 60, 122 70 C 132 78, 138 92, 136 108 C 134 124, 126 136, 112 140 L 52 142 C 38 140, 32 132, 28 118 Z",
  chest: "M 120 78 C 132 86, 137 100, 135 112 C 133 126, 125 136, 113 140 C 112 122, 112 98, 120 78 Z",
  haunch: "M 33 104 C 37 81, 70 77, 87 94 C 95 108, 91 128, 77 137 C 62 143, 40 139, 33 123 Z",
  foot: "M 46 131 C 64 129, 92 130, 108 133 C 117 135, 120 142, 114 145.5 C 100 147.5, 64 147.5, 44 146.5 C 35 145.5, 35 133, 46 131 Z",
  fore: "M 112 98 C 117 95, 123 96, 126 99 C 127 113, 128 125, 130 137 C 132 144, 129 147, 123 147 C 117 147, 113 145, 114 140 C 114 128, 113 112, 112 98 Z",
  head: "M 112 58 C 116 42, 136 34, 152 38 C 166 42, 176 54, 178 64 C 180 74, 172 82, 160 84 C 146 86, 130 84, 120 78 C 112 72, 110 66, 112 58 Z",
  earF: "M 124 46 C 112 30, 104 10, 100 -10 C 98 -22, 108 -26, 114 -14 C 120 0, 126 22, 132 42 Z",
  earN: "M 132 44 C 126 26, 124 6, 128 -16 C 131 -28, 143 -27, 145 -12 C 147 4, 145 24, 143 42 Z",
  earIn: "M 134.5 38 C 131 22, 130 6, 132.5 -10 C 134.5 -19, 140 -19, 141 -9 C 142 7, 141 22, 140 38 Z",
};
const furAng = (x, y) => Math.PI + 0.25 + (y - 90) * 0.004;
function rbFur(g, R, path, box, c, seed, o = {}) {
  paintSkin(g, R, path, box, c, { blur: o.blur ?? 6, drop: o.drop ?? 2.5, edge: true, edgeColor: "rgba(50,34,20,0.35)", sheen: o.sheen,
    tex: () => strokesIn(g, path, { box, n: o.n ?? 160, len: o.len ?? 6, ang: o.ang ?? furAng, jit: 0.45, w: 0.8, alpha: 0.55, colors: ["#4E3824", "#5C4430", "#C4A47E", "#B39066"], seed }) });
}
const RABBIT = {
  id: "rabbit", name: "Rabbit", a: "a", went: "hopped away", move: "hop",
  view: [8, -32, 186, 150], ground: 146, rootPivot: [80, 146], shadow: [82, 147, 64, 5],
  parts: [],
};
(function buildRabbit() {
  const parts = RABBIT.parts;
  parts.push({ id: "torso", parent: null, pivot: [80, 110], draw: () => {} });
  parts.push({ id: "foreF", parent: "torso", pivot: [118, 104], draw: (g, R) => rbFur(g, R, P(RB_SH.fore), [112, 98, 130, 146], RB.dk, 101, { n: 40, len: 4, ang: Math.PI / 2 }) });
  parts.push({ id: "tail", parent: "torso", pivot: [28, 110], draw: (g) => {
    g.fillStyle = rg(g, 17, 101, 0, 19, 105, 13, [[0, "#FFFFFF"], [0.75, "#F3EEE6"], [0.92, "rgba(232,224,212,0.9)"], [1, "rgba(220,210,196,0)"]]);
    g.beginPath(); g.arc(19, 105, 13, 0, TAU); g.fill();
    const tp = new Path2D(); tp.arc(19, 105, 13.5, 0, TAU);
    strokesIn(g, tp, { box: [5, 91, 33, 119], n: 70, len: 4.5, ang: (x, y) => Math.atan2(y - 105, x - 19), jit: 0.6, w: 1, alpha: 0.8, colors: ["#FFFFFF", "#D9D0C2"], seed: 102 });
  } });
  parts.push({ id: "body", parent: "torso", pivot: [80, 110], draw: (g, R) => {
    const p = P(RB_SH.torso); rbFur(g, R, p, [24, 56, 138, 142], RB.fur, 103, { n: 320, blur: 9, drop: 4, sheen: [80, 66, 46, 0.18] });
    const c = P(RB_SH.chest);
    g.save(); g.clip(p); g.fillStyle = lg(g, 112, 0, 136, 0, [[0, "rgba(220,200,168,0)"], [0.5, "rgba(220,200,168,0.7)"], [1, "rgba(210,188,156,0.85)"]]); g.fill(c);
    strokesIn(g, c, { box: [112, 78, 138, 140], n: 60, len: 5, ang: Math.PI / 2 + 0.2, jit: 0.5, w: 0.8, alpha: 0.5, colors: ["#F2E6D2", "#B49A76"], seed: 104 });
    g.restore();
  } });
  parts.push({ id: "thigh", parent: "torso", pivot: [62, 112], draw: (g, R) => rbFur(g, R, P(RB_SH.haunch), [32, 78, 96, 142], RB.fur, 105, { n: 160, sheen: [60, 88, 26, 0.2], ang: (x, y) => Math.atan2(y - 112, x - 62) + Math.PI / 2 }) });
  parts.push({ id: "foot", parent: "thigh", pivot: [56, 138], foot: [78, 146], draw: (g, R) => rbFur(g, R, P(RB_SH.foot), [36, 132, 118, 146], ["#B39370", "#94765A", "#6E553D"], 106, { n: 60, len: 4, ang: Math.PI + 0.05, blur: 4, drop: 2 }) });
  parts.push({ id: "foreN", parent: "torso", pivot: [124, 104], draw: (g, R) => { g.translate(6, 0); rbFur(g, R, P(RB_SH.fore), [112, 98, 130, 146], RB.fur, 107, { n: 40, len: 4, ang: Math.PI / 2 }); } });
  parts.push({ id: "head", parent: "torso", pivot: [126, 76], draw: (g, R) => {
    const p = P(RB_SH.head);
    rbFur(g, R, p, [110, 34, 180, 86], RB.fur, 108, { n: 170, len: 4.5, sheen: [148, 46, 24, 0.22], ang: (x, y) => Math.atan2(y - 66, x - 176) });
    g.save(); g.clip(p);
    g.fillStyle = rg(g, 160, 72, 0, 160, 72, 16, [[0, "rgba(232,216,190,0.85)"], [1, "rgba(232,216,190,0)"]]); g.fillRect(140, 56, 40, 32);
    g.fillStyle = rg(g, 176, 63, 0, 176, 63, 6, [[0, "rgba(120,70,60,0.8)"], [1, "rgba(120,70,60,0)"]]); g.fillRect(168, 56, 14, 14);
    g.restore();
    g.fillStyle = "#6E4436"; g.beginPath(); g.ellipse(177, 63.5, 2.2, 1.6, 0.4, 0, TAU); g.fill();
    g.strokeStyle = "rgba(60,40,28,0.7)"; g.lineWidth = 0.8;
    g.beginPath(); g.moveTo(176, 66); g.quadraticCurveTo(174, 71, 170, 72); g.stroke();
    g.strokeStyle = "rgba(245,240,230,0.85)"; g.lineWidth = 0.45;
    [[168, 68, 192, 62], [168, 69, 194, 70], [167, 70, 190, 77], [166, 67, 186, 56]].forEach(w => { g.beginPath(); g.moveTo(w[0], w[1]); g.quadraticCurveTo((w[0] + w[2]) / 2, (w[1] + w[3]) / 2 - 2, w[2], w[3]); g.stroke(); });
  } });
  parts.push({ id: "earF", parent: "head", pivot: [128, 44], draw: (g, R) => {
    const p = P(RB_SH.earF);
    rbFur(g, R, p, [98, -26, 134, 46], RB.dk, 109, { n: 70, len: 4, ang: -Math.PI / 2 - 0.35, blur: 4, drop: 1.5 });
    g.save(); g.clip(p); g.fillStyle = "rgba(40,28,18,0.75)"; g.beginPath(); g.ellipse(106, -18, 8, 9, 0.4, 0, TAU); g.fill(); g.restore();
  } });
  parts.push({ id: "earN", parent: "head", pivot: [138, 42], draw: (g, R) => {
    const p = P(RB_SH.earN);
    rbFur(g, R, p, [124, -28, 148, 46], RB.fur, 110, { n: 80, len: 4, ang: -Math.PI / 2, blur: 4, drop: 1.5 });
    const ip = P(RB_SH.earIn);
    g.fillStyle = lg(g, 132, 0, 142, 0, [[0, "#C98E80"], [0.5, "#E7B5A6"], [1, "#C98E80"]]); g.fill(ip);
    innerShade(g, ip, "rgba(120,60,50,0.45)", 3 * R.K, 0, 1 * R.K);
    g.save(); g.clip(p); g.fillStyle = "rgba(40,28,18,0.75)"; g.beginPath(); g.ellipse(136.5, -24, 9, 7, 0, 0, TAU); g.fill(); g.restore();
  } });
  parts.push({ id: "eye", parent: "head", pivot: [152, 54], draw: (g) => {
    g.fillStyle = "#E8D9BE"; g.beginPath(); g.ellipse(152, 54, 7.4, 6.6, 0.1, 0, TAU); g.fill();
    eyeBall(g, 152, 54, 5.6, ["#7A4A26", "#2C170A"], { pupil: 0.45 });
  } });
  parts.push({ id: "lid", parent: "head", pivot: [152, 48], vis: false, draw: (g) => {
    g.fillStyle = RB.fur[1]; g.beginPath(); g.ellipse(152, 54, 7.6, 6.8, 0.1, 0, TAU); g.fill();
    g.strokeStyle = "#3A2818"; g.lineWidth = 1; g.beginPath(); g.moveTo(145, 55); g.quadraticCurveTo(152, 58.5, 159, 55); g.stroke();
  } });
})();
RABBIT.pose = function (mode, t) {
  const p = {}, root = {};
  if (mode === "alive") {
    p.earN = { a: t > 0.4 && t < 0.75 ? 0.22 * Math.sin((t - 0.4) / 0.35 * Math.PI) : 0 };
    p.earF = { a: t > 0.9 && t < 1.2 ? -0.15 * Math.sin((t - 0.9) / 0.3 * Math.PI) : 0 };
    p.head = { a: 0.04 * Math.sin(t * 22) * (t < 0.35 ? 1 : 0), dy: -Math.sin(clamp(t / 1.4) * Math.PI) * 2 };
    blink(p, t, 1.0);
  } else if (mode === "go") {
    const T = 0.52, k = t / T, ph = k - Math.floor(k), n = Math.floor(k), ramp = clamp(t / 0.2);
    // 0-0.25 push off, 0.25-0.6 in the air, 0.6-0.8 front paws land, 0.8-1 gather
    const air = ph < 0.12 ? 0 : ph < 0.7 ? Math.sin((ph - 0.12) / 0.58 * Math.PI) : 0;
    root.x = 250 * t * (0.6 + 0.4 * ramp);
    root.y = -air * 52 * ramp;
    root.rot = (ph < 0.4 ? -0.28 * Math.sin(ph / 0.4 * Math.PI / 2) : -0.28 + 0.5 * smoothstep(clamp((ph - 0.4) / 0.35))) * ramp;
    if (ph > 0.75) root.rot = (0.22 - 0.22 * smoothstep((ph - 0.75) / 0.25)) * ramp;
    const push = ph < 0.3 ? smoothstep(ph / 0.3) : ph < 0.62 ? 1 : 1 - smoothstep(clamp((ph - 0.62) / 0.3));
    p.thigh = { a: (0.75 * push - 0.25 * (ph > 0.75 ? smoothstep((ph - 0.75) / 0.25) : 0)) * ramp };
    p.foot = { a: (-0.55 * push) * ramp };
    const reach = ph > 0.3 && ph < 0.8 ? Math.sin((ph - 0.3) / 0.5 * Math.PI) : 0;
    p.foreN = { a: (-0.7 * reach + 0.35 * (ph > 0.8 ? Math.sin((ph - 0.8) / 0.2 * Math.PI) : 0)) * ramp };
    p.foreF = { a: (-0.6 * reach + 0.3 * (ph > 0.82 ? Math.sin((ph - 0.82) / 0.18 * Math.PI) : 0)) * ramp };
    p.head = { a: 0.12 * reach * ramp };
    p.earN = { a: (0.55 * air + 0.1 * Math.sin(t * 20)) * ramp };
    p.earF = { a: (0.45 * air) * ramp };
    p.tail = { a: 0.3 * air };
    p._step = n;
  }
  return { root, p };
};
RABBIT.steps = function (t0, t1) { const T = 0.52; return Math.floor((t1 / T) + 0.3) > Math.floor((t0 / T) + 0.3) && t1 > 0.2 ? ["foot"] : []; };

/* ========================================================================== */
/* Bird (a robin)                                                             */
/* ========================================================================== */
const BD_SH = {
  body: "M 26 78 C 24 58, 48 42, 80 40 C 102 40, 116 50, 120 62 C 124 80, 118 98, 104 106 C 90 114, 62 114, 46 106 C 34 100, 28 90, 26 78 Z",
  belly: "M 46 104 C 66 114, 96 112, 110 100 C 117 92, 118 84, 114 76 C 98 92, 72 100, 46 104 Z",
  breast: "M 108 50 C 122 54, 128 72, 122 90 C 118 98, 112 104, 104 106 C 106 92, 110 78, 104 62 Z",
  tail: "M 38 72 C 24 70, 10 66, -2 63 C -4 70, -2 80, 2 85 C 14 87, 26 88, 40 88 Z",
  wing: "M 96 52 C 80 46, 56 52, 40 66 C 31 74, 33 86, 44 88 C 62 90, 84 80, 97 66 C 101 60, 101 54, 96 52 Z",
  head: "M 98 48 C 100 32, 114 22, 128 22 C 142 22, 152 32, 152 46 C 152 60, 142 68, 128 68 C 114 68, 100 62, 98 48 Z",
  face: "M 124 30 C 140 28, 153 38, 152 48 C 151 60, 142 68, 128 68 C 118 68, 112 61, 115 51 C 117 42, 119 33, 124 30 Z",
  beakU: "M 150 41.5 C 156 42, 162 44, 167 46 C 162 46.5, 156 47, 150 47 Z",
  beakL: "M 150 47 C 155 47, 160 47, 165 47 C 160 48.5, 155 50, 150 51 Z",
  wingX: "M 98 54 C 100 36, 96 14, 90 -2 L 84 -20 L 78 -31 L 72 -22 L 66 -29 L 62 -18 L 56 -23 L 54 -12 L 48 -15 L 49 -4 L 43 -5 L 47 8 C 53 22, 64 36, 78 50 Z",
};
const BIRD = {
  id: "bird", name: "Bird", a: "a", went: "flew away", move: "fly",
  view: [-6, -36, 172, 130], ground: 126, rootPivot: [76, 126], shadow: [76, 127, 38, 4],
  parts: [],
};
(function buildBird() {
  const parts = BIRD.parts;
  const brown = ["#8E7656", "#76603F", "#57452D"];
  const wingX = (dark) => (g, R) => {
    const p = P(BD_SH.wingX);
    g.fillStyle = lg(g, 0, -30, 0, 54, [[0, dark ? "#3D3022" : "#4E3E2C"], [0.45, dark ? "#56442F" : "#6E5940"], [1, dark ? "#6B573E" : "#8A7252"]]);
    g.fill(p);
    g.save(); g.clip(p); g.strokeStyle = "rgba(30,22,14,0.6)"; g.lineWidth = 0.9;
    [[84, -20], [72, -22], [62, -18], [54, -12], [49, -4], [47, 8]].forEach(([x, y]) => { g.beginPath(); g.moveTo(90, 46); g.quadraticCurveTo((x + 90) / 2 + 4, (y + 46) / 2, x, y); g.stroke(); });
    g.strokeStyle = "rgba(210,190,150,0.35)"; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(96, 40); g.quadraticCurveTo(80, 20, 58, 8); g.stroke();
    g.restore();
    innerShade(g, p, "rgba(20,14,8,0.5)", 4 * R.K, 0, 1.5 * R.K);
    edge(g, p, "rgba(30,22,14,0.6)", 0.8);
  };
  parts.push({ id: "body", parent: null, pivot: [76, 80], draw: () => {} });
  parts.push({ id: "legF", parent: "body", pivot: [68, 104], draw: (g) => {
    g.strokeStyle = "#7E6152"; g.lineWidth = 2.6; g.lineCap = "round";
    g.beginPath(); g.moveTo(68, 104); g.lineTo(67, 124); g.moveTo(60, 125.5); g.lineTo(74, 125.5); g.stroke();
  } });
  parts.push({ id: "wingXF", parent: "body", pivot: [92, 54], vis: false, draw: (g, R) => { g.translate(5, 3); wingX(true)(g, R); } });
  parts.push({ id: "tail", parent: "body", pivot: [36, 80], draw: (g, R) => {
    const p = P(BD_SH.tail);
    paintSkin(g, R, p, [-4, 62, 40, 88], ["#6F5B43", "#5E4B35", "#46372A"], { blur: 3, drop: 1, tex: () => {
      g.save(); g.clip(p); g.strokeStyle = "rgba(30,22,14,0.45)"; g.lineWidth = 0.7;
      for (let y = 66; y < 88; y += 4) { g.beginPath(); g.moveTo(38, 80); g.lineTo(-2, y); g.stroke(); }
      g.restore();
    } });
  } });
  parts.push({ id: "torso", parent: "body", pivot: [76, 80], draw: (g, R) => {
    const p = P(BD_SH.body);
    paintSkin(g, R, p, [24, 40, 124, 114], brown, { blur: 8, drop: 3.5, sheen: [80, 52, 34, 0.18],
      tex: () => strokesIn(g, p, { box: [26, 40, 122, 112], n: 160, len: 5, ang: Math.PI + 0.3, jit: 0.5, curve: 0.4, w: 0.8, alpha: 0.45, colors: ["#4A3A28", "#A68D69"], seed: 201 }) });
    g.save(); g.clip(p);
    const b = P(BD_SH.belly); g.fillStyle = lg(g, 0, 80, 0, 112, [[0, "#E9E1D2"], [1, "#CFC5B4"]]); g.fill(b);
    strokesIn(g, b, { box: [46, 76, 118, 112], n: 70, len: 4, ang: Math.PI / 2 + 0.6, jit: 0.6, w: 0.7, alpha: 0.4, colors: ["#FFFFFF", "#BDB2A0"], seed: 202 });
    const br = P(BD_SH.breast); g.fillStyle = lg(g, 104, 0, 126, 0, [[0, "#C9561F"], [1, "#E8742F"]]); g.fill(br);
    strokesIn(g, br, { box: [102, 50, 126, 106], n: 60, len: 4, ang: Math.PI / 2 + 0.3, jit: 0.6, w: 0.7, alpha: 0.45, colors: ["#F39350", "#A9441A"], seed: 203 });
    g.restore();
    innerShade(g, p, "rgba(30,20,10,0.4)", 7 * R.K, 0, 3 * R.K);
  } });
  parts.push({ id: "legN", parent: "body", pivot: [78, 104], draw: (g) => {
    g.strokeStyle = "#9A7563"; g.lineWidth = 2.8; g.lineCap = "round";
    g.beginPath(); g.moveTo(78, 104); g.lineTo(79, 124); g.moveTo(71, 126); g.lineTo(88, 126); g.moveTo(79, 124); g.lineTo(84, 120); g.stroke();
  } });
  parts.push({ id: "wing", parent: "body", pivot: [92, 56], draw: (g, R) => {
    const p = P(BD_SH.wing);
    paintSkin(g, R, p, [32, 46, 102, 90], ["#7C6648", "#655137", "#4A3B28"], { blur: 4, drop: 2, tex: () => {
      g.save(); g.clip(p); g.lineWidth = 0.8;
      for (let i = 0; i < 6; i++) { const x = 46 + i * 9; g.strokeStyle = "rgba(225,205,165,0.45)"; g.beginPath(); g.moveTo(x + 14, 58 + i * 1.5); g.quadraticCurveTo(x, 76, x - 6, 88 - i * 1.5); g.stroke(); g.strokeStyle = "rgba(30,22,14,0.5)"; g.beginPath(); g.moveTo(x + 16, 58 + i * 1.5); g.quadraticCurveTo(x + 2, 76, x - 4, 88 - i * 1.5); g.stroke(); }
      g.strokeStyle = "rgba(235,220,190,0.6)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(92, 58); g.quadraticCurveTo(76, 60, 62, 66); g.stroke();
      g.restore();
    } });
  } });
  parts.push({ id: "wingXN", parent: "body", pivot: [92, 54], vis: false, draw: wingX(false) });
  parts.push({ id: "head", parent: "body", pivot: [110, 56], draw: (g, R) => {
    const p = P(BD_SH.head);
    paintSkin(g, R, p, [98, 22, 152, 68], brown, { blur: 5, drop: 2, sheen: [124, 30, 14, 0.25],
      tex: () => strokesIn(g, p, { box: [98, 22, 152, 68], n: 80, len: 3.5, ang: Math.PI + 0.1, jit: 0.5, w: 0.7, alpha: 0.45, colors: ["#4A3A28", "#A68D69"], seed: 204 }) });
    const f = P(BD_SH.face);
    g.save(); g.clip(p);
    g.strokeStyle = "rgba(150,160,166,0.9)"; g.lineWidth = 3.2; g.stroke(f);
    g.fillStyle = lg(g, 112, 0, 152, 0, [[0, "#C85520"], [0.6, "#E36B2C"], [1, "#EF8443"]]); g.fill(f);
    strokesIn(g, f, { box: [112, 28, 152, 68], n: 60, len: 3.5, ang: Math.PI / 2 + 0.4, jit: 0.6, w: 0.6, alpha: 0.4, colors: ["#F8A066", "#A9441A"], seed: 205 });
    g.restore();
    innerShade(g, p, "rgba(30,20,10,0.4)", 4 * R.K, 0, 2 * R.K);
    g.fillStyle = lg(g, 0, 41, 0, 47, [[0, "#2E2620"], [1, "#4A3E34"]]); g.fill(P(BD_SH.beakU));
    g.fillStyle = "#5A4C40"; g.fill(P(BD_SH.beakL));
  } });
  parts.push({ id: "eye", parent: "head", pivot: [134, 40], draw: (g) => eyeBall(g, 134, 40, 3.9, ["#2A1E16", "#0E0906"]) });
  parts.push({ id: "lid", parent: "head", pivot: [134, 36], vis: false, draw: (g) => {
    g.fillStyle = "#7A6446"; g.beginPath(); g.arc(134, 40, 4.4, 0, TAU); g.fill();
  } });
})();
BIRD.pose = function (mode, t) {
  const p = {}, root = {};
  if (mode === "alive") {
    const hop = t > 0.45 && t < 0.75 ? Math.sin((t - 0.45) / 0.3 * Math.PI) : 0;
    root.y = -hop * 6;
    p.head = { a: [0, -0.18, 0.14, -0.1, 0][Math.min(4, Math.floor(t / 0.28))] };
    p.tail = { a: -0.25 * Math.max(0, Math.sin(t * 14)) * (t < 0.6 ? 1 : 0) };
    blink(p, t, 1.05);
  } else if (mode === "go") {
    const crouch = t < 0.16 ? Math.sin(t / 0.16 * Math.PI) : 0;
    const up = clamp((t - 0.12) / 0.1);
    root.sy = 1 - 0.1 * crouch; root.sx = 1 + 0.06 * crouch;
    // bounding flight: four flaps, then a short glide with wings tucked
    const ft = Math.max(0, t - 0.12), cyc = 0.62, cp = ft % cyc, flapping = cp < 0.46;
    const flap = flapping ? Math.cos(cp / 0.115 * TAU) : 0;
    root.x = up * (ft * 170 + ft * ft * 140);
    const lift = up * (ft * 110 + ft * ft * 60);
    root.y = -lift + (flapping ? 0 : Math.sin((cp - 0.46) / 0.16 * Math.PI) * 7);
    root.rot = -0.22 * up + (flapping ? 0 : 0.08);
    const show = up > 0;
    p.wing = { vis: !show || !flapping };
    p.wingXN = { vis: show && flapping, sy: flap * 0.95 + 0.05 * Math.sign(flap || 1) };
    p.wingXF = { vis: show && flapping, sy: flap * 0.85 };
    p.legN = { vis: !show }; p.legF = { vis: !show };
    p.tail = { a: -0.1 * up, sy: 1 + 0.12 * up };
    p.head = { a: 0.15 * up };
    p._flap = flapping ? Math.floor(cp / 0.115) : -1;
  }
  return { root, p };
};
BIRD.steps = () => [];

/* ========================================================================== */
/* Butterfly (a monarch), seen from above                                     */
/* ========================================================================== */
const BF_FW = [[124, 66, 1], [150, 42, 0], [190, 20, 0], [230, 12, 0.6], [239, 26, 0], [233, 46, 0], [220, 64, 0], [196, 84, 0], [162, 95, 0], [140, 91, 0], [124, 78, 1]];
const BF_HW = [[124, 82, 1], [146, 86, 0], [172, 96, 0], [192, 110, 0], [201, 130, 0], [193, 149, 0], [172, 161, 0], [150, 159, 0], [136, 145, 0], [128, 121, 0], [124, 96, 1]];
function bfWing(pts, base, isFore) {
  return (g, R) => {
    const outline = smoothPts(pts), p = polyPath(outline);
    g.fillStyle = rg(g, base[0], base[1], 4, base[0], base[1], 120, [[0, "#C55A16"], [0.35, "#EE8A2B"], [0.8, "#F5A443"], [1, "#E98A2E"]]);
    g.fill(p);
    g.save(); g.clip(p);
    // veins
    g.strokeStyle = "#1A1310"; g.lineCap = "round";
    const n = outline.length, step = isFore ? 9 : 8;
    for (let i = 3; i < n - 3; i += step) {
      const q = outline[i], mx = (q[0] + base[0]) / 2, my = (q[1] + base[1]) / 2;
      g.lineWidth = 2.2; g.beginPath(); g.moveTo(base[0], base[1]); g.quadraticCurveTo(mx + (q[1] - base[1]) * 0.06, my - (q[0] - base[0]) * 0.06, q[0], q[1]); g.stroke();
    }
    if (isFore) { g.lineWidth = 2; g.beginPath(); g.moveTo(140, 70); g.quadraticCurveTo(175, 58, 205, 40); g.stroke(); g.beginPath(); g.moveTo(150, 84); g.quadraticCurveTo(180, 74, 214, 62); g.stroke(); }
    else { g.lineWidth = 2; g.beginPath(); g.moveTo(140, 104); g.quadraticCurveTo(160, 112, 176, 128); g.stroke(); }
    // black margin and wing tip
    g.lineWidth = 15; g.strokeStyle = "#17110E"; g.stroke(p);
    if (isFore) { g.fillStyle = "#17110E"; g.beginPath(); g.moveTo(186, 14); g.quadraticCurveTo(206, 38, 240, 40); g.lineTo(242, 6); g.closePath(); g.fill(); }
    // white dots in the margin, two rows
    const cx = isFore ? 178 : 160, cy = isFore ? 56 : 122;
    g.fillStyle = "#F7F2E8";
    outline.forEach((q, i) => {
      if (i % 3 || (q[0] < 130 && q[1] < 100)) return;
      const dx = cx - q[0], dy = cy - q[1], L = Math.hypot(dx, dy);
      g.beginPath(); g.arc(q[0] + dx / L * 3.4, q[1] + dy / L * 3.4, 1.35, 0, TAU); g.fill();
      if (i % 6 === 0) { g.beginPath(); g.arc(q[0] + dx / L * 6.4, q[1] + dy / L * 6.4, 1, 0, TAU); g.fill(); }
    });
    if (isFore) [[214, 24, 2.6], [222, 32, 2.2], [206, 30, 2.2], [216, 42, 1.8], [198, 24, 1.8]].forEach(([x, y, r]) => { g.fillStyle = r > 2.4 ? "#F2B05A" : "#F7F2E8"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); });
    g.restore();
    sheen(g, p, base[0] + 40, base[1] - 20, 60, 0.12);
    edge(g, p, "#120D0A", 0.9);
  };
}
const BUTTERFLY = {
  id: "butterfly", name: "Butterfly", a: "a", went: "fluttered away", move: "flutter",
  view: [0, -6, 242, 166], ground: null, rootPivot: [120, 90], shadow: null,
  parts: [],
};
(function buildButterfly() {
  const parts = BUTTERFLY.parts, cx = 120, mirror = (g) => { g.translate(cx * 2, 0); g.scale(-1, 1); };
  parts.push({ id: "body", parent: null, pivot: [120, 90], draw: () => {} });
  parts.push({ id: "hwR", parent: "body", pivot: [122, 86], draw: bfWing(BF_HW, [124, 86], false) });
  parts.push({ id: "hwL", parent: "body", pivot: [118, 86], draw: (g, R) => { mirror(g); bfWing(BF_HW, [124, 86], false)(g, R); } });
  parts.push({ id: "fwR", parent: "body", pivot: [122, 72], draw: bfWing(BF_FW, [124, 72], true) });
  parts.push({ id: "fwL", parent: "body", pivot: [118, 72], draw: (g, R) => { mirror(g); bfWing(BF_FW, [124, 72], true)(g, R); } });
  parts.push({ id: "thorax", parent: "body", pivot: [120, 90], draw: (g) => {
    g.fillStyle = lg(g, 113, 0, 127, 0, [[0, "#0E0A08"], [0.5, "#3A2E28"], [1, "#0E0A08"]]);
    g.beginPath(); g.ellipse(120, 74, 6.4, 15, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(120, 106, 4.6, 24, 0, 0, TAU); g.fill();
    g.fillStyle = "#F4EFE6"; [[117, 66], [123, 66], [116.5, 74], [123.5, 74], [118, 82], [122, 82]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.1, 0, TAU); g.fill(); });
    g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 0.8;
    for (let y = 88; y < 128; y += 5) { g.beginPath(); g.moveTo(116, y); g.quadraticCurveTo(120, y + 2, 124, y); g.stroke(); }
    g.fillStyle = "#15100D"; g.beginPath(); g.arc(120, 54, 6.6, 0, TAU); g.fill();
    g.fillStyle = "#F4EFE6"; g.beginPath(); g.arc(117, 51, 1, 0, TAU); g.arc(123, 51, 1, 0, TAU); g.fill();
    g.strokeStyle = "#15100D"; g.lineWidth = 1.5; g.lineCap = "round";
    g.beginPath(); g.moveTo(117, 49); g.quadraticCurveTo(108, 26, 99, 2); g.moveTo(123, 49); g.quadraticCurveTo(132, 26, 141, 2); g.stroke();
    g.fillStyle = "#15100D"; g.beginPath(); g.ellipse(98.5, 1, 2.6, 4, -0.4, 0, TAU); g.ellipse(141.5, 1, 2.6, 4, 0.4, 0, TAU); g.fill();
  } });
})();
BUTTERFLY.pose = function (mode, t) {
  const p = {}, root = {};
  let open = 1;
  if (mode === "alive") open = 0.55 + 0.45 * Math.cos(Math.min(t, 1.3) / 1.3 * TAU * 2);
  if (mode === "go") {
    const f = 8.5, c = Math.cos(t * f * TAU);
    open = 0.1 + 0.9 * (0.5 + 0.5 * c);
    const k = t;
    root.x = 70 * k + 26 * Math.sin(k * 3.1);
    root.y = -(60 * k + 110 * k * k) + 6 * Math.sin(t * f * TAU + Math.PI);
    root.rot = 0.18 * Math.sin(k * 2.6);
    root.sx = root.sy = 1 - 0.18 * clamp(k / 1.5);
  }
  const lag = mode === "go" ? 0.92 + 0.08 * Math.cos(t * 8.5 * TAU - 0.6) : 1;
  const fo = open, ho = Math.max(0.08, open * lag);
  p.fwR = { sx: fo, dy: -6 * (1 - fo) }; p.fwL = { sx: fo, dy: -6 * (1 - fo) };
  p.hwR = { sx: ho, dy: -4 * (1 - ho) }; p.hwL = { sx: ho, dy: -4 * (1 - ho) };
  return { root, p };
};
BUTTERFLY.steps = () => [];

/* ========================================================================== */
/* Fish (a goldfish)                                                          */
/* ========================================================================== */
const FS_SH = {
  body: "M 224 76 C 220 54, 186 40, 146 40 C 108 40, 76 52, 54 66 C 50 69, 48 72, 48 76 C 48 80, 50 83, 54 86 C 76 100, 108 112, 146 112 C 186 112, 220 98, 224 76 Z",
  tail: "M 56 68 C 36 52, 16 32, 4 20 C 14 42, 22 62, 18 76 C 22 90, 14 110, 4 132 C 16 120, 36 100, 56 84 Z",
  dorsal: "M 104 46 C 112 26, 132 14, 156 16 C 164 24, 166 36, 162 44 Z",
  pect: "M 172 88 C 162 96, 152 108, 148 118 C 158 116, 170 106, 178 94 Z",
  pelvic: "M 134 106 C 128 116, 122 124, 118 130 C 128 128, 138 120, 142 110 Z",
  anal: "M 96 102 C 88 112, 78 118, 70 120 C 74 112, 80 104, 88 98 Z",
};
function finPaint(d, base, tips) {
  return (g, R) => {
    const p = P(d);
    g.fillStyle = lg(g, base[0], base[1], tips[0], tips[1], [[0, "rgba(236,120,36,0.92)"], [0.6, "rgba(246,160,70,0.7)"], [1, "rgba(255,206,140,0.45)"]]);
    g.fill(p);
    g.save(); g.clip(p); g.strokeStyle = "rgba(170,70,20,0.45)"; g.lineWidth = 0.8;
    const r = rng(base[0] * 7 + base[1]);
    for (let i = 0; i < 14; i++) { const a = Math.atan2(tips[1] - base[1], tips[0] - base[0]) + (i / 13 - 0.5) * 2.2; g.beginPath(); g.moveTo(base[0], base[1]); g.lineTo(base[0] + Math.cos(a) * 90, base[1] + Math.sin(a) * 90 + (r() - 0.5) * 4); g.stroke(); }
    g.restore();
    edge(g, p, "rgba(170,70,20,0.45)", 0.7);
  };
}
const FISH = {
  id: "fish", name: "Fish", a: "a", went: "swam away", move: "swim",
  view: [0, 10, 230, 136], ground: null, rootPivot: [130, 76], shadow: null,
  parts: [],
};
(function buildFish() {
  const parts = FISH.parts;
  parts.push({ id: "root", parent: null, pivot: [130, 76], draw: () => {} });
  parts.push({ id: "tail", parent: "root", pivot: [54, 76], draw: finPaint(FS_SH.tail, [54, 76], [6, 76]) });
  parts.push({ id: "dorsal", parent: "root", pivot: [132, 44], draw: finPaint(FS_SH.dorsal, [132, 46], [140, 14]) });
  parts.push({ id: "anal", parent: "root", pivot: [90, 100], draw: finPaint(FS_SH.anal, [90, 100], [70, 120]) });
  parts.push({ id: "pelvic", parent: "root", pivot: [138, 108], draw: finPaint(FS_SH.pelvic, [138, 108], [118, 130]) });
  parts.push({ id: "body", parent: "root", pivot: [130, 76], draw: (g, R) => {
    const p = P(FS_SH.body);
    g.fillStyle = lg(g, 0, 40, 0, 112, [[0, "#C9481A"], [0.3, "#EE7A24"], [0.62, "#F7A23C"], [1, "#FFD892"]]);
    g.fill(p);
    g.save(); g.clip(p);
    g.fillStyle = lg(g, 48, 0, 224, 0, [[0, "rgba(160,50,10,0.35)"], [0.3, "rgba(160,50,10,0)"], [0.85, "rgba(255,230,180,0)"], [1, "rgba(255,230,180,0.25)"]]);
    g.fillRect(46, 38, 180, 76);
    const sz = 9;
    for (let row = 0, y = 44; y < 110; y += sz * 0.62, row++) {
      for (let x = 60 + (row % 2) * sz / 2; x < 182; x += sz * 0.95) {
        g.strokeStyle = "rgba(255,226,170,0.55)"; g.lineWidth = 0.9;
        g.beginPath(); g.arc(x, y, sz * 0.58, Math.PI * 0.62, Math.PI * 1.38); g.stroke();
        g.strokeStyle = "rgba(150,50,12,0.28)"; g.lineWidth = 0.8;
        g.beginPath(); g.arc(x + 1.2, y, sz * 0.58, Math.PI * 0.62, Math.PI * 1.38); g.stroke();
      }
    }
    g.restore();
    innerShade(g, p, "rgba(120,40,8,0.5)", 9 * R.K, 0, 4 * R.K);
    sheen(g, p, 170, 54, 46, 0.35);
    g.strokeStyle = "rgba(150,52,16,0.55)"; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(186, 50); g.quadraticCurveTo(177, 72, 185, 101); g.stroke();
    g.strokeStyle = "rgba(255,225,170,0.6)"; g.lineWidth = 1; g.beginPath(); g.moveTo(189, 52); g.quadraticCurveTo(180, 72, 188, 98); g.stroke();
    g.strokeStyle = "rgba(120,40,10,0.7)"; g.lineWidth = 1; g.beginPath(); g.moveTo(224, 78); g.quadraticCurveTo(219, 81, 215, 80); g.stroke();
    edge(g, p, "rgba(140,46,12,0.5)", 0.8);
  } });
  parts.push({ id: "pect", parent: "root", pivot: [173, 90], draw: finPaint(FS_SH.pect, [173, 90], [148, 118]) });
  parts.push({ id: "eye", parent: "root", pivot: [200, 66], draw: (g) => {
    g.fillStyle = rg(g, 200, 66, 3, 200, 66, 8.6, [[0, "#E9B24A"], [1, "#B9741F"]]); g.beginPath(); g.arc(200, 66, 8.6, 0, TAU); g.fill();
    eyeBall(g, 200, 66, 5.6, ["#2A2420", "#080605"]);
  } });
})();
FISH.pose = function (mode, t) {
  const p = {}, root = {};
  const beat = mode === "go" ? 3.6 : 1.4, amp = mode === "go" ? 1 : mode === "alive" ? 0.45 : 0;
  const s = Math.sin(t * beat * TAU);
  p.tail = { sx: 1 - 0.42 * amp * (0.5 + 0.5 * s), a: 0.1 * amp * Math.sin(t * beat * TAU + 0.6) };
  p.pect = { a: -0.35 * amp * Math.sin(t * beat * 1.3 * TAU) };
  p.dorsal = { a: 0.05 * amp * Math.sin(t * beat * TAU + 1.2), sx: 1 - 0.05 * amp * (0.5 + 0.5 * s) };
  p.pelvic = { a: 0.12 * amp * Math.sin(t * beat * TAU + 2) };
  p.anal = { a: 0.08 * amp * Math.sin(t * beat * TAU + 2.4) };
  if (mode === "go") {
    root.x = 80 * t + 170 * t * t;
    root.y = 8 * Math.sin(t * 2.2 * TAU) * clamp(t / 0.6);
    root.rot = 0.035 * Math.sin(t * beat * TAU + 2);
  } else if (mode === "alive") root.y = 2 * Math.sin(t * 3);
  return { root, p };
};
FISH.steps = () => [];

const ANIMALS = [FISH, BIRD, RABBIT, BUTTERFLY, ELEPHANT, GIRAFFE];

/* Bounds of an animal in units (from its view box), used to fit it on screen. */
function animalBox(A) { const [x0, y0, x1, y1] = A.view; return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; }
