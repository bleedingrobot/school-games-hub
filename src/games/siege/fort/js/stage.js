/**
 * The picture and the controls. The whole arena is always in view; the ground painting runs on past its edges to fill the
 * window. Three ways to play, all at once:
 *   mouse      WASD or arrows move, hold the button to pack and let go to throw; it lands where you point
 *   keys       hold Space: it aims at the nearest good thing
 *   touch      left side is a stick; hold the right side to pack, slide to aim, let go to throw
 * With two players each has half: WASD + Space and arrows + Enter, or their own side of the glass (stick on the outside).
 */
import { H, RING, W } from './rules.js';
import { boss, fish, flag, hill, hillFlag, penguin, power, rock, shadow, snowman, target, wallThings } from './art.js';
import { POWDER, drawBall } from './looks.js';

const TAU = Math.PI * 2;
const pics = (glob) => Object.fromEntries(Object.entries(glob).map(([path, url]) => [path.match(/([\w-]+)\.webp$/)[1], url]));
const GROUNDS = pics(import.meta.glob('../art/grounds/*.webp', { eager: true, query: '?url', import: 'default' }));
const BOSSES = pics(import.meta.glob('../art/bosses/*.webp', { eager: true, query: '?url', import: 'default' }));
const loaded = new Map();
function picture(url) {
  if (!url) return null;
  let img = loaded.get(url);
  if (!img) { img = new Image(); img.src = url; loaded.set(url, img); }
  return img.complete && img.naturalWidth ? img : null;
}
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const MOVE = [{ KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] }, { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }];
const PACK = [['Space', 'KeyF'], ['Enter', 'Slash', 'ShiftRight', 'NumpadEnter']];
const STICK = 56;

export class Stage {
  constructor(canvas, looks) {
    this.canvas = canvas;
    this.c = canvas.getContext('2d', { alpha: false });
    this.looks = looks;
    this.run = null;
    this.live = false; // taking a go's controls
    this.time = 0;
    this.shake = 0;
    this.bits = [];
    this.keys = new Set();
    this.fingers = new Map();
    this.mouse = null; // { x, y, down } in the window
    this.touch = matchMedia('(pointer: coarse)').matches;
    this.flakes = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, v: 0.03 + Math.random() * 0.05 }));
    new ResizeObserver(() => this.size()).observe(canvas);
    this.size();
    this.listen();
  }

  size() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight;
    this.wide = w; this.high = h; this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    // A little of the arena's empty edge may go off the window; the bar over a go keeps the top.
    // A wide window has room beside the arena for the buttons (style.css has the same 3:2); a squarer one has it above.
    const bar = w / h > 1.5 ? 26 : 56, scale = Math.min(w / (W - 24), (h - bar) / (H - 18));
    this.scale = scale;
    this.left = (w - W * scale) / 2;
    this.top = bar + (h - bar - H * scale) / 2;
    this.ground = null;
  }
  toArena(x, y) { return { x: (x - this.left) / this.scale, y: (y - this.top) / this.scale }; }
  onScreen(at) { return { x: this.left + at.x * this.scale, y: this.top + at.y * this.scale }; }

  // ---------------------------------------------------------------- controls

  listen() {
    const { canvas } = this;
    addEventListener('keydown', (e) => {
      if (!this.live || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof HTMLButtonElement && (e.code === 'Space' || e.code === 'Enter')) e.target.blur();
      this.keys.add(e.code);
      if (/^(Arrow|Space|Enter|Slash)/.test(e.code)) e.preventDefault();
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.letGo());
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('pointerdown', (e) => {
      if (!this.live) return;
      e.preventDefault();
      try { canvas.setPointerCapture(e.pointerId); } catch { /* a made-up pointer (tests) */ }
      if (e.pointerType === 'mouse') { if (e.button === 0) this.mouse = { x: e.clientX, y: e.clientY, down: true }; return; }
      this.touch = true;
      const f = e.clientX / this.wide, two = this.run?.humans === 2, seat = two && f > 0.5 ? 1 : 0;
      const stick = two ? f < 0.25 || f > 0.75 : f < 0.45;
      this.fingers.set(e.pointerId, { seat, stick, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY });
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') { this.mouse = { x: e.clientX, y: e.clientY, down: this.mouse?.down ?? false }; return; }
      const f = this.fingers.get(e.pointerId);
      if (!f) return;
      f.x = e.clientX; f.y = e.clientY;
      // The stick follows a thumb that wanders off.
      const d = Math.hypot(f.x - f.x0, f.y - f.y0);
      if (f.stick && d > STICK * 1.3) { f.x0 = f.x - ((f.x - f.x0) / d) * STICK * 1.3; f.y0 = f.y - ((f.y - f.y0) / d) * STICK * 1.3; }
    });
    const up = (e) => { if (e.pointerType === 'mouse') { if (this.mouse) this.mouse.down = false; } else this.fingers.delete(e.pointerId); };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
  }
  letGo() { this.keys.clear(); this.fingers.clear(); if (this.mouse) this.mouse.down = false; }

  /** What the player in `seat` wants this moment. */
  input(seat) {
    const { run } = this, p = run.players[seat], two = run.humans === 2, out = { mx: 0, my: 0, pack: false, aim: null };
    for (const set of two ? [MOVE[seat]] : MOVE) for (const [code, [x, y]] of Object.entries(set)) if (this.keys.has(code)) { out.mx += x; out.my += y; }
    out.mx = Math.max(-1, Math.min(1, out.mx)); out.my = Math.max(-1, Math.min(1, out.my));
    let hand = null; // aiming by hand: { angle, dist }
    if ((two ? PACK[seat] : PACK.flat()).some((code) => this.keys.has(code))) out.pack = true;
    if (!two && this.mouse?.down) {
      const at = this.toArena(this.mouse.x, this.mouse.y);
      out.pack = true;
      hand = { angle: Math.atan2(at.y - p.y, at.x - p.x), dist: Math.max(40, Math.hypot(at.x - p.x, at.y - p.y)) };
    }
    for (const f of this.fingers.values()) {
      if (f.seat !== seat) continue;
      const dx = f.x - f.x0, dy = f.y - f.y0, d = Math.hypot(dx, dy);
      if (f.stick) { if (d > 7) { const k = Math.min(1, d / STICK) / d; out.mx = dx * k; out.my = dy * k; } }
      else {
        out.pack = true;
        if (d > 20) { const angle = Math.atan2(dy, dx), near = run.aimFor(p, angle); hand = near ? { angle: angle + turnTo(angle, near.angle) * 0.7, dist: near.dist } : { angle, dist: null }; }
      }
    }
    if (out.pack) {
      if (hand) out.aim = hand;
      else {
        const near = run.aimFor(p);
        out.aim = near && near.dist < 460 ? near : null;
      }
      p.lastAim = out.aim;
    } else if (p.packing) out.aim = p.lastAim ?? null; // lets go where it was aimed
    return out;
  }

  // ---------------------------------------------------------------- bits of snow

  burst(at, n, { colour = '#fff', fast = 90, big = 4, up = 60 } = {}) {
    if (calm.matches) n = Math.ceil(n / 3);
    if (this.bits.length > 260) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = fast * (0.3 + Math.random());
      this.bits.push({ x: at.x, y: at.y, z: 8 + Math.random() * 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, vz: up * (0.5 + Math.random()), r: big * (0.4 + Math.random() * 0.8), t: 0, long: 0.4 + Math.random() * 0.45, colour: Array.isArray(colour) ? colour[i % colour.length] : colour });
    }
  }
  powder(seat) { return seat === 0 ? POWDER[this.looks().snow] ?? '#fff' : '#fff'; }

  // ---------------------------------------------------------------- drawing

  paintGround(place) {
    const pic = picture(GROUNDS[`ground-${place}`]), key = `${place}${pic ? 1 : 0}`;
    if (this.ground?.key === key) return this.ground.pic;
    const g = document.createElement('canvas');
    g.width = this.canvas.width; g.height = this.canvas.height;
    const c = g.getContext('2d', { alpha: false });
    if (pic) {
      const k = Math.max(g.width / pic.naturalWidth, g.height / pic.naturalHeight), w = pic.naturalWidth * k, h = pic.naturalHeight * k;
      c.drawImage(pic, (g.width - w) / 2, (g.height - h) / 2, w, h);
    } else {
      const [a, b, d] = { bay: ['#f3faff', '#d3e8f7', '#bcd9ee'], pines: ['#fbf8ff', '#e6def2', '#cfc3e4'], cave: ['#d8f6fb', '#a9e1ee', '#7cc8de'], lights: ['#c3cdf5', '#98a6e2', '#7383c9'] }[place], s = g.width / 1100;
      const wash = c.createRadialGradient(g.width / 2, g.height / 2, 40, g.width / 2, g.height / 2, g.width * 0.62);
      wash.addColorStop(0, a); wash.addColorStop(1, b);
      c.fillStyle = wash; c.fillRect(0, 0, g.width, g.height);
      c.fillStyle = d;
      c.globalAlpha = 0.28;
      for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(((i * 367) % 1100) * s, ((i * 211) % 700) * s, (26 + (i % 5) * 13) * s, (6 + (i % 3) * 3) * s, 0, 0, TAU); c.fill(); }
      c.globalAlpha = 1;
    }
    this.ground = { key, pic: g };
    return g;
  }

  draw(real) {
    const { c, run, dpr, scale } = this;
    this.time += real;
    const { time } = this, place = run?.job.place ?? this.place ?? 'bay';
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.paintGround(place), 0, 0);
    this.shake = Math.max(0, this.shake - real * 2.4);
    const j = calm.matches ? 0 : this.shake * 7;
    c.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * (this.left + Math.sin(time * 61) * j), dpr * (this.top + Math.cos(time * 53) * j));
    if (run) this.arena(c, run, time);
    this.drawBits(c, real);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!calm.matches) {
      c.fillStyle = 'rgba(255,255,255,0.85)';
      for (const f of this.flakes) { f.y = (f.y + f.v * real) % 1; f.x = (f.x + Math.sin(time + f.r * 9) * 0.0004 + 1) % 1; c.beginPath(); c.arc(f.x * this.wide, f.y * this.high, f.r, 0, TAU); c.fill(); }
    }
    if (run && this.live && this.touch) this.pads(c, run);
  }

  arena(c, run, time) {
    const { hat, snow } = this.looks(), things = [];
    if (run.job.kind === 'hill') hill(c, RING, run.have / run.need, run.inRing, time);
    if (run.job.kind === 'targets') { c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 5; c.setLineDash([18, 12]); c.beginPath(); c.moveTo(60, 312); c.lineTo(900, 312); c.stroke(); c.setLineDash([]); }
    // Where something heavy will land.
    for (const { mark } of run.balls) if (mark) ring(c, mark.x, mark.y, mark.r, mark.t / mark.long);
    if (run.boss?.ring) ring(c, run.boss.ring.x, run.boss.ring.y, run.boss.ring.r, 0.5 + 0.5 * Math.sin(time * 14));
    for (const b of run.balls) shadow(c, b.x, b.y, b.r * 1.15, b.r * 0.6, 0.25);

    for (const r of run.rocks) things.push({ y: r.y + r.h, draw: () => rock(c, r, run.job.place) });
    const seen = new Set();
    for (const p of run.players) {
      if (!p) continue;
      if (!seen.has(p.walls)) { seen.add(p.walls); for (const w of p.walls) wallThings(w, p.seat, things); }
      if (p.flag) things.push({ y: p.flag[1] + 9, draw: () => flag(c, p.flag[0], p.flag[1], p.seat, time, p.out) });
      if (p.out) { things.push({ y: p.y + 8, draw: () => { c.globalAlpha = 0.55; penguin(c, { ...p, stun: 1, packing: false, shield: 0, super: 0 }, { time }); c.globalAlpha = 1; } }); continue; }
      const human = p.seat < run.humans;
      things.push({ y: p.y + 8, draw: () => penguin(c, p, { time, me: human, hat: p.seat === 0 ? hat : null, snow: p.seat === 0 ? snow : 'plain' }) });
      if (p.patching) things.push({ y: p.y + 99, draw: () => { c.font = '18px sans-serif'; c.textAlign = 'center'; c.fillText('🔨', p.x + 22, p.y - 26 + Math.abs(Math.sin(time * 10)) * -7); } });
    }
    for (const s of run.snowmen) things.push({ y: s.y + 8, draw: () => snowman(c, s, time) });
    for (const t of run.targets) things.push({ y: t.y + 10, draw: () => target(c, t) });
    for (const f of run.fish) things.push({ y: f.y + 5, draw: () => fish(c, f) });
    for (const u of run.powers) things.push({ y: u.y + 8, draw: () => power(c, u) });
    if (run.job.kind === 'hill') things.push({ y: RING.y, draw: () => hillFlag(c, RING, run.have / run.need, time) });
    if (run.boss && !run.boss.gone) things.push({ y: run.boss.y + 36, draw: () => boss(c, run.boss, picture(BOSSES[run.boss.kind]), time) });
    for (const b of run.balls) things.push({ y: b.y + 2, draw: () => { c.save(); c.translate(b.x, b.y - b.z); drawBall(c, b.seat === 0 ? snow : 'plain', b.r + 2, b.age * 9); c.restore(); } });
    things.sort((a, b) => a.y - b.y);
    for (const t of things) t.draw(c);

    // Where your own ball will land, while you pack.
    for (const p of run.players.slice(0, run.humans)) {
      if (!p?.packing || p.out) continue;
      const { points, land } = run.landing(p);
      c.fillStyle = '#fff';
      c.strokeStyle = 'rgba(30,50,95,0.75)';
      c.lineWidth = 1.4;
      for (let i = 3; i < points.length; i += 5) { const q = points[i]; c.beginPath(); c.arc(q.x, q.y - q.z, 3.1, 0, TAU); c.fill(); c.stroke(); }
      c.lineWidth = 7; c.strokeStyle = 'rgba(30,50,95,0.7)'; c.beginPath(); c.ellipse(land.x, land.y, 19, 14, 0, 0, TAU); c.stroke();
      c.lineWidth = 3.6; c.strokeStyle = '#ffd23f'; c.stroke();
    }
  }

  drawBits(c, real) {
    for (const b of this.bits) {
      b.t += real;
      b.x += b.vx * real; b.y += b.vy * real; b.z = Math.max(0, b.z + b.vz * real); b.vz -= 260 * real;
      c.globalAlpha = Math.max(0, 1 - b.t / b.long);
      c.fillStyle = b.colour;
      c.beginPath(); c.arc(b.x, b.y - b.z, b.r, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
    this.bits = this.bits.filter((b) => b.t < b.long);
  }

  /** The thumb stick and throw button, shown where the thumbs are (or should go). */
  pads(c, run) {
    const y = this.high - Math.min(104, this.high * 0.25), two = run.humans === 2, w = this.wide;
    const spots = two ? [[0, 78, 0.36 * w], [1, w - 78, 0.64 * w]] : [[0, w / this.high > 1.8 ? 72 : 92, w - (w / this.high > 1.8 ? 60 : 92)]];
    for (const [seat, sx, tx] of spots) {
      const p = run.players[seat], held = [...this.fingers.values()].filter((f) => f.seat === seat), st = held.find((f) => f.stick), th = held.find((f) => !f.stick);
      const bx = st ? st.x0 : sx, by = st ? st.y0 : y;
      c.globalAlpha = st ? 0.9 : 0.6;
      disc(c, bx, by, STICK, 'rgba(30,50,95,0.38)', '#fff');
      const d = st ? Math.hypot(st.x - bx, st.y - by) || 1 : 1, k = st ? Math.min(1, STICK / d) : 0;
      disc(c, bx + (st ? (st.x - bx) * k : 0), by + (st ? (st.y - by) * k : 0), 25, 'rgba(255,255,255,0.92)', '#1e325f');
      const hx = th ? th.x0 : tx, hy = th ? th.y0 : y;
      c.globalAlpha = th ? 0.9 : 0.75;
      disc(c, hx, hy, 46, 'rgba(226,60,48,0.8)', '#fff');
      c.strokeStyle = '#ffd23f'; c.lineWidth = 7; c.beginPath(); c.arc(hx, hy, 46, -Math.PI / 2, -Math.PI / 2 + p.pack * TAU); c.stroke();
      if (th && Math.hypot(th.x - hx, th.y - hy) > 20) disc(c, hx + Math.cos(p.face) * 46, hy + Math.sin(p.face) * 46, 13, '#ffd23f', '#1e325f');
      c.save(); c.translate(hx, hy - (th ? 0 : 8)); drawBall(c, 'plain', 15 + p.pack * 9); c.restore();
      if (!th) { c.fillStyle = '#fff'; c.font = '700 15px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('Hold', hx, hy + 30); }
      c.globalAlpha = 1;
    }
  }
}

const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
function disc(c, x, y, r, fill, line) { c.fillStyle = fill; c.strokeStyle = line; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); }
function ring(c, x, y, r, full) {
  c.fillStyle = 'rgba(226,40,40,0.2)'; c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(226,40,40,0.32)'; c.beginPath(); c.ellipse(x, y, r * full, r * 0.8 * full, 0, 0, TAU); c.fill();
  c.strokeStyle = '#d6202a'; c.lineWidth = 3.6; c.setLineDash([9, 6]); c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, 0, TAU); c.stroke(); c.setLineDash([]);
}
