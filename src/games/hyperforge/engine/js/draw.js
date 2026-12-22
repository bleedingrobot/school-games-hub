/**
 * The drawing board (the hub's own way of doing Hyperforge's sketch pad): draw one line with a finger or the mouse and it closes up into a
 * track; tap a piece to add it, slide it along the track, tap it to take it off. Only a tiny drawing is refused (geom.js tidies the rest).
 */
import { BOARD, INK, MAX_ITEMS, build, curve, gapRound, mod, pack, tidyStroke, unpack } from './geom.js';
import { PIECE_INFO } from './cups.js';

const COLORS = { pad: '#ffb020', loop: '#ffe14a', charge: '#3aff94', jump: '#ff5a4a', twist: '#ff6ae0', tunnel: '#5ad8ff' };

/** Metres: a shorter lap than this (a flat back-and-forth line) is not a race. */
const SHORTEST = 700;

export class Board {
  /** def: { pts, items } to start from, or null. on.change(T | null, note) is called with the built track each time it changes. */
  constructor(canvas, def, world, on) {
    this.c = canvas; this.g = canvas.getContext('2d'); this.on = on; this.world = world;
    this.pts = def?.pts ?? null; this.items = (def?.items ?? []).map((i) => ({ ...i }));
    this.raw = null; this.id = -1; this.grab = null; this.past = []; this.T = null;
    for (const [k, f] of [['pointerdown', this.down], ['pointermove', this.move], ['pointerup', this.up], ['pointercancel', this.up]]) canvas.addEventListener(k, f.bind(this));
    this.size(); this.redo();
  }
  size() { const r = Math.min(2, devicePixelRatio || 1), b = this.c.getBoundingClientRect(); this.c.width = Math.max(300, b.width * r); this.c.height = this.c.width * 0.6; this.draw(); }
  where(e) { const b = this.c.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width) * BOARD.w, y: ((e.clientY - b.top) / b.height) * BOARD.h }; }
  spot(t) { const n = this.line.length, f = mod(t, 1) * n, a = this.line[Math.floor(f)], b = this.line[(Math.floor(f) + 1) % n], k = f % 1; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; }
  /** The nearest place on the line, preferring to stay near `from` so a piece doesn't hop across a crossing. */
  nearest(p, from = null) { let best = null; this.line.forEach((q, i) => { const t = i / this.line.length, d = Math.hypot(q.x - p.x, q.y - p.y) + (from === null ? 0 : Math.abs(gapRound(t, from)) * 260); if (!best || d < best.d) best = { d, t }; }); return best; }

  keepPast() { this.past.push(JSON.stringify([this.pts, this.items])); if (this.past.length > 20) this.past.shift(); }
  undo() { if (!this.past.length) return; [this.pts, this.items] = JSON.parse(this.past.pop()); this.redo(); }
  clear() { if (!this.pts) return; this.keepPast(); this.pts = null; this.items = []; this.redo(); }
  use(def) { this.keepPast(); this.pts = def.pts; this.items = def.items; this.redo(); }
  setWorld(w) { this.world = w; }
  /** Adds a piece in the roomiest place. */
  add(k) {
    if (!this.pts || this.items.length >= MAX_ITEMS) return false;
    this.keepPast();
    let best = { d: -1, t: 0.5 };
    for (let t = 0.06; t < 0.95; t += 0.01) { const d = Math.min(t, 1 - t, ...this.items.map((o) => Math.abs(gapRound(o.t, t)))); if (d > best.d + 0.004) best = { d, t }; }
    this.items.push({ k, t: Math.round(best.t * 1000) / 1000 });
    this.redo();
    return true;
  }
  def() { return { pts: this.pts, items: this.items, world: this.world }; }

  redo() {
    this.line = this.pts ? curve(unpack(this.pts), 400) : null;
    this.T = this.pts ? build(this.def()) : null;
    // A piece with nowhere to go is shown greyed until it is slid somewhere roomier.
    for (const o of this.items) o.ok = !!this.T?.items.some((q) => q.k === o.k && q.t === o.t);
    this.draw();
    this.on.change(this.T);
  }

  down(e) {
    if (this.id >= 0) return;
    this.id = e.pointerId; this.c.setPointerCapture(e.pointerId); e.preventDefault();
    const p = this.where(e);
    if (!this.pts) { this.raw = [p]; this.ink = INK; this.draw(); return; }
    const hit = this.items.map((o) => { const q = this.spot(o.t); return { o, d: Math.hypot(q.x - p.x, q.y - p.y) }; }).sort((a, b) => a.d - b.d)[0];
    if (hit && hit.d < 52) { this.grab = { o: hit.o, x: p.x, y: p.y, moved: false }; } else this.on.nudge?.();
  }
  move(e) {
    if (e.pointerId !== this.id) return;
    const p = this.where(e);
    if (this.raw) { const l = this.raw.at(-1); const d = Math.hypot(p.x - l.x, p.y - l.y); if (d > 5 && this.ink > 0) { this.raw.push(p); this.ink -= d; this.draw(); if (this.ink <= 0) this.on.dry?.(); } return; }
    const g = this.grab;
    if (!g) return;
    if (!g.moved && Math.hypot(p.x - g.x, p.y - g.y) < 12) return;
    if (!g.moved) { this.keepPast(); g.moved = true; }
    g.o.t = Math.round(this.nearest(p, g.o.t).t * 1000) / 1000; g.o.ok = true;
    this.draw();
  }
  up(e) {
    if (e.pointerId !== this.id) return;
    this.id = -1;
    if (this.raw) {
      const p = tidyStroke(this.raw);
      this.raw = null;
      if (p && build({ pts: pack(p), items: [], world: this.world }).len > SHORTEST) { this.keepPast(); this.pts = pack(p); this.items = []; this.redo(); this.on.drawn?.(); } else { this.draw(); this.on.short?.(); }
      return;
    }
    const g = this.grab;
    this.grab = null;
    if (!g) return;
    if (!g.moved) { this.keepPast(); this.items = this.items.filter((o) => o !== g.o); this.on.removed?.(); }
    this.redo();
  }

  draw() {
    const { g, c } = this, k = c.width / BOARD.w;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = '#0d2148'; g.fillRect(0, 0, BOARD.w, BOARD.h);
    g.strokeStyle = 'rgba(120,190,255,.13)'; g.lineWidth = 1.5; g.beginPath();
    for (let x = 50; x < BOARD.w; x += 50) { g.moveTo(x, 0); g.lineTo(x, BOARD.h); }
    for (let y = 50; y < BOARD.h; y += 50) { g.moveTo(0, y); g.lineTo(BOARD.w, y); }
    g.stroke(); g.lineCap = g.lineJoin = 'round';
    const path = (p, shut) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); if (shut) g.closePath(); };
    if (this.raw) { path(this.raw); g.strokeStyle = '#ffb020'; g.lineWidth = 16; g.stroke(); const a = this.raw[0]; g.beginPath(); g.arc(a.x, a.y, 22, 0, 7); g.fillStyle = '#3aff94'; g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(300, 22, 400, 14); g.fillStyle = this.ink > 500 ? '#ffb020' : '#ff5a4a'; g.fillRect(300, 22, 400 * Math.max(0, this.ink / INK), 14); return; }
    if (!this.line) {
      // Show how: a dashed loop to copy.
      g.setLineDash([18, 22]); g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = 9; g.beginPath(); g.ellipse(500, 300, 330, 190, -0.06, 0, 7); g.stroke(); g.setLineDash([]);
      return;
    }
    drawLine(g, this.line, 30);
    const { cross } = this.T;
    for (const x of cross) { const n = this.line.length, i = Math.round(x.a * n), over = []; for (let d = -9; d <= 9; d++) over.push(this.line[mod(i + d, n)]); path(over); g.strokeStyle = '#ffffff'; g.lineWidth = 38; g.lineCap = 'butt'; g.stroke(); g.strokeStyle = '#5f7fc8'; g.lineWidth = 27; g.stroke(); g.lineCap = 'round'; }
    // The start line, and which way.
    const s = this.line[0], f = this.line[6], a = Math.atan2(f.y - s.y, f.x - s.x);
    g.save(); g.translate(s.x, s.y); g.rotate(a);
    for (let y = -2; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#fff' : '#111'; g.fillRect(x * 8 - 8, y * 9, 8, 9); }
    g.fillStyle = '#3aff94'; g.beginPath(); g.moveTo(24, -15); g.lineTo(50, 0); g.lineTo(24, 15); g.fill(); g.restore();
    for (const o of this.items) {
      const q = this.spot(o.t);
      g.globalAlpha = o.ok ? 1 : 0.5;
      g.beginPath(); g.arc(q.x, q.y, 33, 0, 7); g.fillStyle = o.ok ? COLORS[o.k] : '#8a94a8'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke();
      g.font = '34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#111'; g.fillText(PIECE_INFO[o.k].emoji, q.x, q.y + 3);
      g.globalAlpha = 1;
    }
  }
}

function drawLine(g, line, w) {
  for (const [c, d] of [['rgba(0,0,0,.45)', w + 18], ['#ffffff', w + 8], ['#5f7fc8', w - 3]]) { g.beginPath(); line.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.closePath(); g.strokeStyle = c; g.lineWidth = d; g.stroke(); }
}
/** A small picture of a track, for the lists. */
export function miniMap(canvas, pts) { const g = canvas.getContext('2d'), k = canvas.width / BOARD.w; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, BOARD.w, BOARD.h); g.lineJoin = 'round'; drawLine(g, curve(unpack(pts), 200), 34); }
