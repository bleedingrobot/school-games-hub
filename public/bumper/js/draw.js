/**
 * Draws a battle: what is around the rink, the rink, everything on it, the cars and the words over them.
 * The cars, splashes and stripes follow Bumper Car Battle by OnceWorlds (MIT); the paintings are the hub's own, and simple shapes stand
 * in until they load.
 */
import { CONFETTI, DEBRIS, DROP, PUFF, SPARK } from './fx.js';
import { FACES } from './data.js';
import { TAU, clamp, radius, wrap } from './sim.js';

const DARK = '#1b1f3b', AIR = 0.5, SINK = 0.45;
const outCubic = (t) => 1 - (1 - clamp(t, 0, 1)) ** 3, outBack = (t) => { t = clamp(t, 0, 1) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };
const shades = new Map();
function shade(hex, k) { const key = hex + k; let v = shades.get(key); if (!v) { const n = parseInt(hex.slice(1), 16), to = k < 0 ? 0 : 255, q = Math.abs(k); v = `rgb(${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(c + (to - c) * q))})`; shades.set(key, v); } return v; }

export function createStage(canvas, art, fx) {
  const ctx = canvas.getContext('2d'); let W = 1, H = 1, pr = 1, S = 30, cx = 0, cy = 0, zoom = 0, lowT = 0; const cam = { x: 0, y: 0 }, shake = { x: 0, y: 0 };
  const px = (n) => n / S;
  const disc = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const line = (w, col) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); };
  const pic = (key, x, y, w, h = w) => { const im = art[key]; if (!im) return false; const k = Math.min(w / im.naturalWidth, h / im.naturalHeight); ctx.drawImage(im, x - (im.naturalWidth * k) / 2, y - (im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k); return true; };
  /** A face from the keyboard's little pictures, until the painted one is there. */
  const face = (who, x, y, size) => { ctx.save(); ctx.translate(x, y); ctx.scale(size / 100, size / 100); ctx.font = '78px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = DARK; ctx.fillText(FACES[who], 0, 6); ctx.restore(); };
  function star(x, y, r, n = 5, k = 0.46, rot = -Math.PI / 2) { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i & 1 ? r * k : r, a = rot + (i * Math.PI) / n; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); }
  function words(t, x, y, size, fill = '#fff', alpha = 1) { if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `${Math.round(size)}px Bungee, Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, size * 0.24); ctx.strokeStyle = DARK; ctx.strokeText(t, x, y); ctx.fillStyle = fill; ctx.fillText(t, x, y); ctx.restore(); }

  function resize() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; pr = Math.min(devicePixelRatio || 1, fx.q < 0.7 ? 1 : 2); canvas.width = Math.round(W * pr); canvas.height = Math.round(H * pr); }
  addEventListener('resize', resize);

  function around(B, t) {
    const im = art[`around-${B.world + 1}`];
    ctx.fillStyle = B.floor.water; ctx.fillRect(0, 0, W, H);
    if (im) {
      const span = (B.R0 * 2 + 9) * S, k = Math.max((W + 60) / im.naturalWidth, (H + 60) / im.naturalHeight, span / Math.min(im.naturalWidth, im.naturalHeight));
      const w = im.naturalWidth * k, h = im.naturalHeight * k; ctx.drawImage(im, clamp(cx - w / 2, W - w, 0), clamp(cy - h / 2, H - h, 0), w, h);
    }
    ctx.save(); ctx.translate(cx, cy); ctx.scale(S, S);
    disc(0, 0, B.R0 + 1.5); ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fill();
    for (let i = 0; i < 3; i++) { const f = (t * 0.16 + i / 3) % 1; disc(0, 0, B.R + 0.8 + f * 6); line(px(2.5), `rgba(255,255,255,${0.35 * (1 - f)})`); }
    ctx.restore();
  }

  function rink(B, t) {
    const R = B.R, w = B.floor, im = art[`floor-${B.world + 1}`];
    disc(0.4, 0.8, R + 0.35); ctx.fillStyle = 'rgba(10,20,70,0.32)'; ctx.fill();
    disc(0, 0.5, R + 0.15); ctx.fillStyle = shade(w.rim[0], -0.45); ctx.fill(); line(px(3.5), DARK);
    ctx.save(); disc(0, 0, R); ctx.clip(); ctx.rotate(B.spin);
    if (im) ctx.drawImage(im, -B.R0, -B.R0, B.R0 * 2, B.R0 * 2);
    else { ctx.fillStyle = w.tile[0]; ctx.fillRect(-R, -R, R * 2, R * 2); ctx.fillStyle = w.tile[1]; for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++) if ((i + j) & 1) ctx.fillRect(i * 2.2, j * 2.2, 2.2, 2.2); }
    ctx.restore();
    if (B.turn) { // which way the floor is turning
      const d = Math.sign(B.turn); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.2; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const a = B.spin + (i * TAU) / 3, e = a + d * 0.55, r = R * 0.72; ctx.beginPath(); ctx.arc(0, 0, r, Math.min(a, e), Math.max(a, e)); ctx.stroke(); ctx.save(); ctx.translate(Math.cos(e) * r, Math.sin(e) * r); ctx.rotate(e + (d * Math.PI) / 2); ctx.beginPath(); ctx.moveTo(-0.35, -0.35); ctx.lineTo(0.1, 0); ctx.lineTo(-0.35, 0.35); ctx.stroke(); ctx.restore(); }
    }
    if (B.rink.gaps) jelly(B, t); else {
      const rc = R - 0.3, n = Math.max(12, Math.round(R * 3.4) & ~1); disc(0, 0, rc); line(0.95 + px(7), DARK); ctx.lineWidth = 0.95; ctx.lineCap = 'butt';
      for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(0, 0, rc, B.spin + (i * TAU) / n, B.spin + ((i + 1) * TAU) / n + 0.012); ctx.strokeStyle = w.rim[i & 1]; ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 0, rc - 0.2, Math.PI * 1.05, Math.PI * 1.45); line(px(4), 'rgba(255,255,255,0.6)');
    }
    if (B.warnTo < R) { ctx.beginPath(); ctx.arc(0, 0, R + 0.25, 0, TAU); ctx.arc(0, 0, B.warnTo, 0, TAU, true); ctx.fillStyle = `rgba(255,30,40,${0.25 + 0.25 * Math.sin(t * 12)})`; ctx.fill(); ctx.setLineDash([px(12), px(9)]); disc(0, 0, B.warnTo); line(px(3.5), '#fff'); ctx.setLineDash([]); }
  }
  function jelly(B, t) {
    const n = B.rink.gaps, half = B.gapHalf, R = B.R;
    for (let i = 0; i < n; i++) {
      const g = B.gapA + (i * TAU) / n, a0 = g + half, a1 = g + TAU / n - half;
      if (a1 > a0) for (const [w, col] of [[1.1 + px(7), '#a3204f'], [1.1, '#ff4f8b'], [0.35, '#ffb3d0']]) { ctx.beginPath(); for (let k = 0; k <= 18; k++) { const a = a0 + ((a1 - a0) * k) / 18, bend = B.wob && Math.abs(wrap(a - B.wob.a)) < 0.5 ? B.wob.k * 0.5 * Math.cos(Math.abs(wrap(a - B.wob.a)) * Math.PI) : 0, r = R + 0.35 + bend + Math.sin(a * 9 + t * 3) * 0.05 - (w < 1 ? 0.2 : 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.lineCap = 'round'; ctx.lineJoin = 'round'; line(w, col); }
      const p = 0.5 + 0.5 * Math.sin(t * 5), r = R - 0.7 + p * 0.5; ctx.save(); ctx.translate(Math.cos(g) * r, Math.sin(g) * r); ctx.rotate(g); ctx.beginPath(); ctx.moveTo(-0.5, -0.5); ctx.lineTo(0.2, 0); ctx.lineTo(-0.5, 0.5); ctx.lineCap = 'round'; line(0.24, '#fff'); ctx.restore();
    }
    ctx.lineCap = 'butt';
  }

  function floorThings(B, t) {
    for (const p of B.portals) { ctx.save(); ctx.translate(p.x, p.y); for (let i = 0; i < 4; i++) { disc(0, 0, 1 - i * 0.24); ctx.fillStyle = ['#3a1f8a', '#7a5cff', '#7df5ff', '#fff'][i]; ctx.fill(); } ctx.rotate(t * 3); ctx.beginPath(); ctx.arc(0, 0, 0.66, 0, 4); line(0.12, '#fff'); ctx.restore(); }
    for (const s of B.soaps) { ctx.globalAlpha = Math.min(1, s.t) * 0.85; ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r, s.r * 0.86, 0, 0, TAU); ctx.fillStyle = '#c9f3ff'; ctx.fill(); line(px(3), '#6cc6ea'); for (let i = 0; i < 5; i++) { disc(s.x + Math.cos(i * 1.3) * 0.8, s.y + Math.sin(i * 1.3) * 0.65, 0.16 + (i % 3) * 0.07); ctx.fillStyle = '#fff'; ctx.fill(); } ctx.globalAlpha = 1; }
    for (const k of B.rocks) { const u = 1 - k.warn / k.max; disc(k.x, k.y, k.r); ctx.fillStyle = 'rgba(255,40,30,0.22)'; ctx.fill(); ctx.setLineDash([0.4, 0.3]); line(px(4), '#ff2d2d'); ctx.setLineDash([]); disc(k.x, k.y, k.r * u); ctx.fillStyle = 'rgba(40,10,10,0.35)'; ctx.fill(); }
    for (const w of B.waves) { ctx.beginPath(); ctx.arc(w.x, w.y, w.r, w.gap + w.half, w.gap + TAU - w.half); ctx.lineCap = 'round'; line(0.75, DARK); line(0.5, '#ffe14a'); ctx.lineCap = 'butt'; }
    for (const b of B.boxes) { const k = outBack(b.t * 3), y = b.y + Math.sin(t * 3 + b.x) * 0.12; ctx.beginPath(); ctx.ellipse(b.x, b.y + 0.6, 0.6, 0.25, 0, 0, TAU); ctx.fillStyle = 'rgba(10,20,70,0.3)'; ctx.fill(); ctx.save(); ctx.translate(b.x, y); ctx.scale(k, k); ctx.rotate(Math.sin(t * 2.2 + b.y) * 0.12); if (!pic('item-gift', 0, 0, 1.6)) gift(); ctx.restore(); }
    for (const s of B.stars) { const k = outBack(s.t * 3) * (1 + Math.sin(t * 5 + s.x) * 0.07); disc(s.x, s.y, 0.95 * k); ctx.fillStyle = 'rgba(255,226,90,0.35)'; ctx.fill(); if (!pic('item-star', s.x, s.y, 1.5 * k)) { star(s.x, s.y, 0.75 * k); ctx.fillStyle = '#ffd21f'; ctx.fill(); line(px(3), DARK); } }
    if (B.kind === 'crown' && !B.crownBy) crown(B.crown.x, B.crown.y + Math.sin(t * 3) * 0.1, 1.7, B.crownFree > 0 ? 0.5 : 1);
    for (const p of B.rink.posts || []) { const v = B.pings?.get(p) || 0, r = 0.62 * (1 + v * 0.35); disc(p[0] + 0.12, p[1] + 0.2, r); ctx.fillStyle = 'rgba(10,20,70,0.3)'; ctx.fill(); if (!pic('item-post', p[0], p[1], r * 2.5)) { disc(p[0], p[1], r); ctx.fillStyle = '#ff5a47'; ctx.fill(); line(px(3.5), DARK); disc(p[0], p[1], r * 0.5); ctx.fillStyle = v > 0.1 ? '#fff' : '#ffe14a'; ctx.fill(); } }
  }
  function gift() { ctx.beginPath(); ctx.roundRect(-0.6, -0.55, 1.2, 1.1, 0.18); ctx.fillStyle = '#ee4dff'; ctx.fill(); line(px(3.2), DARK); ctx.fillStyle = '#ffe14a'; ctx.fillRect(-0.13, -0.53, 0.26, 1.06); ctx.fillRect(-0.58, -0.12, 1.16, 0.24); for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 0.24, -0.65, 0.24, 0.14, s * 0.5, 0, TAU); ctx.fill(); line(px(2.2), DARK); } }
  function crown(x, y, w, a = 1) { ctx.save(); ctx.globalAlpha *= a; if (!pic('item-crown', x, y, w)) { const s = w / 2; ctx.beginPath(); [[-1, 0.5], [-1, -0.35], [-0.5, 0], [0, -0.6], [0.5, 0], [1, -0.35], [1, 0.5]].forEach(([a2, b]) => ctx.lineTo(x + a2 * s * 0.85, y + b * s)); ctx.closePath(); ctx.fillStyle = '#ffd21f'; ctx.fill(); line(px(3), DARK); } ctx.restore(); }

  function car(B, c, t, o = {}) {
    const v = (c.v ||= { sq: 0, sqa: 0, flash: 0, pop: 0 }), r = radius(c) / 0.75, lift = (o.lift || 0) + (c.lift || 0) * 2.2, sc = r * (o.scale || 1) * (1 + 0.3 * v.pop * v.pop), ice = c.frozen > 0;
    ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha; if (c.safe > 0 && !c.boss && Math.floor(t * 9) % 2) ctx.globalAlpha *= 0.55;
    ctx.beginPath(); ctx.ellipse(c.x + 0.14 + lift * 0.3, c.y + 0.28 + lift * 0.4, 0.92 * sc, 0.86 * sc, 0, 0, TAU); ctx.fillStyle = 'rgba(10,20,70,0.32)'; ctx.fill();
    if (c.me && !c.out) { disc(c.x, c.y, 1.12 * r); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill(); line(px(3), '#fff'); if (c.cd > 0) { ctx.beginPath(); ctx.arc(c.x, c.y, 1.28 * r, -Math.PI / 2, -Math.PI / 2 + TAU * B.cdFrac()); ctx.lineCap = 'round'; line(px(6), DARK); line(px(3.5), '#ffe14a'); } }
    if (c.team) { disc(c.x, c.y, 1.06 * r); line(px(5), c.team === 1 ? '#ff3b3b' : '#3d6bff'); }
    ctx.translate(c.x, c.y - lift * 0.55); ctx.scale(sc, sc);
    if (v.sq > 0.02) { ctx.rotate(v.sqa); ctx.scale(1 - 0.26 * v.sq, 1 + 0.2 * v.sq); ctx.rotate(-v.sqa); }
    if (c.rocket > 0 || c.heavy > 0 || c.st === 'dash') { ctx.save(); ctx.rotate(c.a); const L = 1.3 + Math.sin(t * 60) * 0.25 + (c.heavy > 0 ? 0.9 : 0); for (const [k, col] of [[1, '#ff7a1f'], [0.6, '#ffe14a']]) { ctx.beginPath(); ctx.moveTo(-0.5, -0.36 * k); ctx.quadraticCurveTo(-0.5 - L * 0.55 * k, -0.3 * k, -0.5 - L * k, 0); ctx.quadraticCurveTo(-0.5 - L * 0.55 * k, 0.3 * k, -0.5, 0.36 * k); ctx.fillStyle = col; ctx.fill(); } ctx.restore(); }
    ctx.save(); ctx.rotate(c.a);
    disc(0, 0, 0.84); ctx.fillStyle = '#2b2e3d'; ctx.fill(); line(px(3), DARK);
    disc(0, 0, 0.67); ctx.fillStyle = c.colour; ctx.fill(); line(px(2.4), shade(c.colour, -0.5));
    ctx.beginPath(); ctx.arc(0, 0, 0.56, -0.95, 0.95); ctx.lineCap = 'round'; line(px(5), shade(c.colour, 0.45));
    for (const s of [-1, 1]) { disc(0.6, s * 0.28, 0.11); ctx.fillStyle = '#fff7a8'; ctx.fill(); line(px(1.8), DARK); }
    if (c.glove > 0) { ctx.save(); ctx.translate(1.05 + Math.sin(t * 8) * 0.06, 0); ctx.rotate(Math.PI / 2); if (!pic('item-glove', 0, 0, 1)) { disc(0, 0, 0.36); ctx.fillStyle = '#e8283c'; ctx.fill(); line(px(3), DARK); } ctx.restore(); }
    ctx.restore(); ctx.lineCap = 'butt';
    // the driver, always the right way up, looking the way the car goes
    const left = Math.cos(c.a) < -0.15, size = c.boss ? 1.75 : 1.5, y = -0.2 + Math.sin(t * 5 + c.x) * 0.03;
    ctx.save(); if (c.dizzy > 0) ctx.rotate(Math.sin(t * 9) * 0.2); if (left) ctx.scale(-1, 1); if (!pic(`head-${c.head}`, 0, y, size)) face(c.head, 0, y, size); ctx.restore();
    if (c.crown) crown(0, -1.05, 1);
    if (c.ring) { disc(0, 0, 0.98); line(0.2, '#fff'); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, 0, 0.98, i * 1.571 + t, i * 1.571 + t + 0.75); line(0.2, '#ff5a47'); } }
    if (ice) { disc(0, 0, 1); ctx.fillStyle = 'rgba(150,225,255,0.6)'; ctx.fill(); line(px(3), '#fff'); }
    if (c.stun > 0 || c.dizzy > 0) for (let i = 0; i < 4; i++) { const a = t * 5 + (i * TAU) / 4; star(Math.cos(a) * 0.8, -0.95 + Math.sin(a) * 0.24, 0.2); ctx.fillStyle = '#ffe14a'; ctx.fill(); line(px(1.6), DARK); }
    if (v.flash > 0.02) { disc(0, 0, 0.88); ctx.fillStyle = `rgba(255,255,255,${v.flash * 0.6})`; ctx.fill(); }
    ctx.restore();
  }
  function swimmer(c, t, R) { // bumped out for good: bobbing in a rubber ring, watching
    const a = Math.atan2(c.y, c.x) + Math.sin(t * 0.2 + c.r) * 0.05, r = Math.max(R + 1.5, Math.hypot(c.x, c.y)), x = Math.cos(a) * r, y = Math.sin(a) * r + Math.sin(t * 2.6 + a) * 0.08;
    disc(x, y, 0.6); line(0.32 + px(4), DARK); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x, y, 0.6, i * 1.571, i * 1.571 + 1.58); line(0.32, i & 1 ? '#fff' : c.colour); } if (!pic(`head-${c.head}`, x, y - 0.12, 1.15)) face(c.head, x, y - 0.12, 1.15);
  }
  function cars(B, t) {
    const list = B.cars.slice().sort((a, b) => a.y - b.y);
    for (const c of list) if (c.out) {
      const u = c.outT, k = Math.min(u, AIR) * 0.7, at = { ...c, v: c.v, x: c.x + c.vx * k, y: c.y + c.vy * k, me: false };
      if (u < AIR) { const z = Math.sin((Math.PI * u) / AIR); car(B, at, t, { scale: 1 + 0.12 * z, lift: z * 0.9 }); } else if (u < AIR + SINK) { const q = (u - AIR) / SINK; car(B, at, t, { scale: 1 - 0.85 * outCubic(q), alpha: 1 - q }); } else if (c.gone && B.kind !== 'endless' && !c.minion) swimmer(at, t, B.R);
    }
    const boss = B.boss;
    if (boss && !boss.out && boss.st === 'ready') { const u = 1 - boss.stT / boss.tell; ctx.save(); if (boss.now === 'charge' || boss.now === 'triple') { ctx.translate(boss.x, boss.y); ctx.rotate(boss.a); ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 18); ctx.fillStyle = '#ff2d2d'; ctx.beginPath(); ctx.moveTo(1.2, -1); ctx.lineTo(9 * u + 2, -1); ctx.lineTo(9 * u + 3.6, 0); ctx.lineTo(9 * u + 2, 1); ctx.lineTo(1.2, 1); ctx.fill(); } else { disc(boss.x, boss.y, 1.7 + Math.sin(t * 18) * 0.2); line(0.22, '#ff2d2d'); } ctx.restore(); }
    if (boss && boss.st === 'jump' && !boss.out) { disc(boss.to[0], boss.to[1], 3.1); ctx.fillStyle = 'rgba(255,40,30,0.25)'; ctx.fill(); ctx.setLineDash([0.4, 0.3]); line(px(4), '#ff2d2d'); ctx.setLineDash([]); }
    for (const c of list) if (!c.out) car(B, c, t);
    for (const b of B.balls) { disc(b.x + 0.1, b.y + 0.2, 0.5); ctx.fillStyle = 'rgba(10,20,70,0.3)'; ctx.fill(); disc(b.x, b.y, 0.5); ctx.fillStyle = B.world === 6 ? '#e6ecff' : '#fff'; ctx.fill(); line(px(3), DARK); }
    for (const k of B.rocks) if (k.warn < 0.5) { const z = k.warn / 0.5, y = k.y - z * 9; if (!pic('item-rock', k.x, y, 2.6)) { disc(k.x, y, 1.1); ctx.fillStyle = '#6d5548'; ctx.fill(); line(px(4), DARK); } }
  }
  function parts() {
    for (const r of fx.rings) if (r.on) { const u = clamp(r.age / r.life, 0, 1); disc(r.x, r.y, r.r0 + (r.r1 - r.r0) * outCubic(u)); ctx.globalAlpha = 1 - u; line(r.lw * px(1) * (1 - u * 0.6), r.col); }
    ctx.globalAlpha = 1; ctx.lineCap = 'round';
    for (const p of fx.parts) {
      if (!p.on) continue; const u = clamp(p.life / p.max, 0, 1); ctx.globalAlpha = p.kind === PUFF ? u * 0.7 : Math.min(1, u * 3); ctx.fillStyle = p.col;
      if (p.kind === SPARK) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045); line(p.size * (0.4 + u * 0.6) * 1.6, p.col); }
      else if (p.kind === CONFETTI || p.kind === DEBRIS) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); const f = p.kind === CONFETTI ? Math.abs(Math.sin(p.rot * 1.7)) : 1; ctx.fillRect(-p.size / 2, (-p.size / 2) * f, p.size, p.size * f); if (p.kind === DEBRIS) { ctx.lineWidth = px(2.4); ctx.strokeStyle = DARK; ctx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size); } ctx.restore(); }
      else { disc(p.x, p.y, p.size * (p.kind === DROP ? 0.5 + u * 0.5 : 1.6 - u * 0.9)); ctx.fill(); }
    }
    ctx.globalAlpha = 1; ctx.lineCap = 'butt';
  }
  function labels(B, t) {
    const X = (x) => cx + x * S, Y = (y) => cy + y * S, tag = clamp(S * 0.55, 10, 17);
    for (const c of B.cars) {
      if (c.out || c.boss) continue; const y = Y(c.y - 1.35 * radius(c) / 0.75) - (c.crown ? S * 0.5 : 0);
      if (B.kind === 'stars') words(`★${c.stars}`, X(c.x), y, tag * 1.15, c.me ? '#ffe14a' : '#fff');
      if (c.me && B.t < 4) { const b = Math.abs(Math.sin(t * 6)) * 8; words('YOU', X(c.x), y - 22 - b, 20, '#ffe14a'); ctx.beginPath(); ctx.moveTo(X(c.x) - 9, y - 10 - b); ctx.lineTo(X(c.x) + 9, y - 10 - b); ctx.lineTo(X(c.x), y + 2 - b); ctx.closePath(); ctx.fillStyle = '#ffe14a'; ctx.fill(); line(3, DARK); }
    }
    for (const b of fx.bursts) if (b.on) { const u = b.age / b.life, k = outBack(clamp(u * 4, 0, 1)) * (u > 0.7 ? 1 - (u - 0.7) / 0.3 : 1); if (k <= 0.02) continue; const r = (0.7 + b.power * 0.05) * S * k; ctx.save(); ctx.translate(X(b.x), Y(b.y) - S * 0.4 * u); ctx.rotate(b.rot); star(0, 0, r * 1.5, 9, 0.58); ctx.fillStyle = '#ffe14a'; ctx.fill(); line(Math.max(3, r * 0.12), DARK); star(0, 0, r * 1.05, 9, 0.58); ctx.fillStyle = '#fff6b8'; ctx.fill(); if (b.txt) words(b.txt, 0, 0, clamp(r * 0.58, 12, 54), '#e8283c'); ctx.restore(); }
    for (const p of fx.popups) if (p.on && p.age >= 0) { const u = p.age / p.life; words(p.text, clamp(X(p.x), 80, W - 80), Math.max(70, Y(p.y - 1.1 - u * 1.4)), Math.max(6, clamp(S * p.size, 16, 60) * outBack(clamp(p.age * 5, 0, 1))), p.col, u > 0.75 ? (1 - u) / 0.25 : 1); }
    if (B.gust) { // which way the wind goes
      const g = B.gust, on = g.warn <= 0; ctx.save(); ctx.translate(cx, cy); ctx.rotate(g.a); ctx.globalAlpha = on ? 0.85 : 0.45 + 0.35 * Math.sin(t * 14); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = -2; i <= 2; i++) { const x = on ? ((t * 14 + i * 3.1 + 40) % 16) - 8 : -1.2; ctx.beginPath(); ctx.moveTo((x - 1.6) * S, i * 2.6 * S); ctx.lineTo((x + 1.6) * S, i * 2.6 * S); ctx.moveTo((x + 0.7) * S, (i * 2.6 - 0.8) * S); ctx.lineTo((x + 1.6) * S, i * 2.6 * S); ctx.lineTo((x + 0.7) * S, (i * 2.6 + 0.8) * S); line(S * 0.34 + 5, DARK); line(S * 0.34, '#fff'); }
      ctx.restore();
    }
  }

  return {
    resize,
    look(B, now = false) { // the whole rink if it fits; else close enough to see, following the car
      const fit = Math.min(W, H) / (2 * (B.R0 + 1.5)), want = Math.max(21, fit, 0), follow = want > fit + 0.5; S = zoom && !now ? S + (want - S) * 0.1 : want; zoom = 1;
      const m = B.me, slackX = Math.max(0, B.R0 + 1.6 - W / 2 / S), slackY = Math.max(0, B.R0 + 1.6 - H / 2 / S), tx = follow && !m.out ? clamp(m.x + m.vx * 0.15, -slackX, slackX) : cam.x, ty = follow && !m.out ? clamp(m.y + m.vy * 0.15, -slackY, slackY) : cam.y;
      const k = now ? 1 : 0.12; cam.x += ((follow ? tx : 0) - cam.x) * k; cam.y += ((follow ? ty : 0) - cam.y) * k;
    },
    paint(B, t) {
      if (canvas.clientWidth !== W || canvas.clientHeight !== H) resize();
      fx.shakeOffset(shake, 14); cx = W / 2 - cam.x * S + shake.x; cy = H / 2 - cam.y * S + shake.y + (H > W ? 10 : 0);
      ctx.setTransform(pr, 0, 0, pr, 0, 0); around(B, t);
      ctx.save(); ctx.translate(cx, cy); ctx.scale(S, S); ctx.lineJoin = 'round'; rink(B, t); floorThings(B, t); cars(B, t); parts(); ctx.restore(); labels(B, t);
    },
    /** Slow device: fewer sparks and pixels. */
    speed(ms) { lowT = ms > 26 ? lowT + 1 : Math.max(0, lowT - 0.5); if (lowT > 90 && fx.q > 0.5) { fx.q = 0.5; lowT = 0; resize(); } },
    ctx,
  };
}
