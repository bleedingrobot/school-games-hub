/**
 * Everything you see on a ride, on one flat canvas: a painted view (art/backdrops/), the sea, the track and its gadgets, the
 * pelican and your ghost. Only the part of the stage that is on screen is drawn, so the four-kilometre Fish Rush costs the
 * same as a short one. After Bukati's drawing.
 */
import { drawRider, type Pose } from './bird';
import type { GhostPoint } from './ghost';
import { SEA_Y, WHEEL_R, type World } from './phys';
import type { Ride } from './rides';
import { groundAt, WORLDS, type Pt, type Theme } from './stages';

const PICTURES = import.meta.glob<string>(['./art/backdrops/*.webp', '!./art/backdrops/*-800.webp'], { eager: true, query: '?url', import: 'default' });
type C = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const wrap = (n: number, m: number) => ((n % m) + m) % m;
const noise = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

interface Bit { x: number; y: number; vx: number; vy: number; life: number; of: number; size: number; colour: string; feather: boolean }
interface Decor { x: number; y: number; size: number; kind: number }

export class Scene {
  /** Room the touch buttons take off the bottom (CSS pixels): the ride is drawn above them. */
  bottom = 0;
  private c: C;
  private w = 0; private h = 0; private scale = 30; private dpr = 1;
  private cam = { x: 0, y: 0 };
  private bits: Bit[] = [];
  private decor: Decor[] = [];
  private world: World | null = null;
  private look: Ride;
  private theme: Theme = WORLDS[0].theme;
  private picture: HTMLImageElement | null = null;
  private t = 0; private face = 1; private pedal = 0; private flap = 0; private beak = 0; private neck = 0; private shake = 0; private zoom = 1; private full = 30;
  private squash = new Map<number, number>();
  private was = { x: 0, y: 0, angle: 0, rx: 0, ry: 0, fx: 0, fy: 0 };
  private calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(private canvas: HTMLCanvasElement, look: Ride) {
    this.look = look;
    this.c = canvas.getContext('2d', { alpha: false })!;
    this.size();
    window.addEventListener('resize', () => this.size());
  }
  wear(r: Ride): void { this.look = r; }

  size(): void {
    this.dpr = Math.min(2, devicePixelRatio || 1);
    this.w = innerWidth;
    this.h = innerHeight;
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.full = Math.max(17, Math.min(60, Math.min((this.h - this.bottom * 0.5) / 14.5, this.w / 20)));
  }

  show(w: World): void {
    this.world = w;
    const s = w.stage;
    this.theme = WORLDS[s.world].theme;
    this.bits = [];
    this.squash.clear();
    this.face = w.dir;
    this.cam = { x: w.x + 3, y: w.y - 1 };
    this.before();
    const url = PICTURES[`./art/backdrops/${WORLDS[s.world].id}.webp`];
    this.picture = null;
    if (url) { const img = new Image(); img.src = url; img.onload = () => { if (this.world === w) this.picture = img; }; }
    // Trees and rocks stand on the gentle bits, clear of the gadgets.
    this.decor = [];
    let next = 6;
    for (let i = 1; i < s.ground.length - 1; i++) {
      const [x, y] = s.ground[i], [ax, ay] = s.ground[i - 1], [bx, by] = s.ground[i + 1];
      if (x < next || y > SEA_Y - 1.4 || Math.abs((by - ay) / Math.max(0.1, bx - ax)) > 0.55) continue;
      if (Math.abs(x - s.goal[0]) < 5 || s.loops.some(([l, , r]) => Math.abs(l - x) < r + 2) || s.urchins.some(([u]) => Math.abs(u - x) < 3) || s.jellies.some(([j]) => Math.abs(j - x) < 3)) continue;
      const n = noise(i + s.i * 31);
      this.decor.push({ x, y, size: 0.75 + n * 0.7, kind: Math.floor(noise(i * 3.3 + s.i) * 3) });
      next = x + 4 + n * 9;
    }
  }

  /** Call before each physics step: drawing glides between the last two. */
  before(): void {
    const w = this.world;
    if (w) this.was = { x: w.x, y: w.y, angle: w.angle, rx: w.rear.x, ry: w.rear.y, fx: w.front.x, fy: w.front.y };
  }

  burst(x: number, y: number, n: number, colour: string, fast = 5, feather = false): void {
    for (let i = 0; i < n && this.bits.length < 140; i++) {
      const a = Math.random() * TAU, v = fast * (0.35 + Math.random() * 0.65), life = 0.45 + Math.random() * 0.6;
      this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life, of: life, size: 0.08 + Math.random() * 0.12, colour, feather });
    }
  }
  gulp(): void { this.beak = 1; }
  bump(hard: number): void { this.neck = -Math.min(0.5, hard * 0.06); if (!this.calm) this.shake = Math.min(0.35, hard * 0.02); }
  bounce(x: number): void { const w = this.world; if (w) { const i = w.stage.jellies.findIndex(([j]) => Math.abs(j - x) < 3); if (i >= 0) this.squash.set(i, 1); } }

  /** `u`: how far between the last two steps we are. `ghost`: where your best ride is now. `aim`: what the arrow points at. */
  frame(dt: number, u: number, o: { ghost: GhostPoint | null; aim: Pt | null; still: boolean }): void {
    const w = this.world, c = this.c;
    if (!w) return;
    this.t += dt;
    const mix = (a: number, b: number) => a + (b - a) * u, b = this.was, jumped = Math.hypot(w.x - b.x, w.y - b.y) > 1.5;
    if (jumped) this.before();
    const x = mix(this.was.x, w.x), y = mix(this.was.y, w.y);
    this.face += (w.dir - this.face) * Math.min(1, dt * 14);
    this.pedal += dt * w.vx * 1.4;
    this.flap += dt * 26;
    this.beak = Math.max(0, this.beak - dt * 2.6);
    this.neck += (Math.max(-0.35, Math.min(0.35, -w.vy * 0.02)) * w.dir - this.neck) * Math.min(1, dt * 8);
    this.shake = Math.max(0, this.shake - dt * 1.2);

    // The camera looks ahead of the bike; high up it pulls back and looks down, so you can see where you will land.
    const up = Math.max(0, Math.min(groundAt(w.stage.ground, x), SEA_Y) - y - 4), high = Math.min(1, up / 12);
    this.zoom += (1 - high * 0.3 - this.zoom) * Math.min(1, dt * 2.2);
    this.scale = this.full * this.zoom;
    const wide = this.w / this.scale, tx = x + Math.max(-wide * 0.2, Math.min(wide * 0.2, w.vx * 0.42)) + (o.still ? wide * 0.1 : 0), ty = y - 0.4 + Math.max(-2, Math.min(3, w.vy * 0.12)) + high * ((this.h - this.bottom) / this.scale) * 0.24;
    const far = Math.hypot(tx - this.cam.x, ty - this.cam.y) > 40;
    this.cam.x += (tx - this.cam.x) * (far ? 1 : Math.min(1, dt * 3.4));
    this.cam.y += (ty - this.cam.y) * (far ? 1 : Math.min(1, dt * 4.2));
    const cx = this.cam.x + (Math.random() - 0.5) * this.shake, cy = this.cam.y + (Math.random() - 0.5) * this.shake, mid = (this.h - this.bottom) * 0.53;

    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.view(c, cx, cy);
    c.setTransform(this.dpr * this.scale, 0, 0, this.dpr * this.scale, this.dpr * (this.w / 2 - cx * this.scale), this.dpr * (mid - cy * this.scale));
    const x0 = cx - wide / 2 - 2, x1 = cx + wide / 2 + 2, y1 = cy + (this.h - mid) / this.scale + 1;
    this.water(c, x0, x1, y1, 0.5, 0.75);
    this.winds(c, x0, x1);
    this.scenery(c, x0, x1);
    this.ground(c, x0, x1, y1);
    this.track(c, x0, x1);
    this.things(c, x0, x1);
    if (o.ghost) this.ghost(c, o.ghost);
    this.trail(w, dt);
    this.particles(c, dt);
    if (!(w.safeFor > 0 && w.status === 'riding' && Math.floor(this.t * 10) % 2)) {
      const p: Pose = {
        x, y, angle: mix(this.was.angle, w.angle), dir: w.dir, face: this.face,
        rear: { x: mix(this.was.rx, w.rear.x), y: mix(this.was.ry, w.rear.y), rot: w.rear.rot }, front: { x: mix(this.was.fx, w.front.x), y: mix(this.was.fy, w.front.y), rot: w.front.rot },
        pedal: this.pedal, flap: this.flap, flapping: w.flapping, beak: this.beak, neck: this.neck, pouch: Math.min(7, w.caught), t: this.t,
      };
      // Turning swaps the wheels over: draw each where it is, never sliding across.
      if (Math.abs(this.was.rx - w.rear.x) > 1.2) { p.rear = { ...w.rear }; p.front = { ...w.front }; }
      drawRider(c, p, this.look);
    }
    this.water(c, x0, x1, y1, 0, 0.55);
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (o.aim) this.arrow(c, o.aim, w, cx, cy, mid);
  }

  /** The painting slides along slowly, every other copy the other way round so the edges meet. */
  private view(c: C, cx: number, cy: number): void {
    const { sky, far, mid } = this.theme, w = this.w, h = this.h;
    if (this.picture) {
      const img = this.picture, high = Math.max(h * 1.14, w * 0.42), wide = (img.width / img.height) * high;
      const up = Math.max(high - h > 0 ? h - high : 0, Math.min(0, (h - high) * 0.5 - cy * 2.2)), from = wrap(cx * 3.2, wide * 2);
      for (let k = 0; k * wide - from < w; k++) {
        const left = k * wide - from;
        if (left + wide < 0) continue;
        if (k % 2) { c.save(); c.translate(left + wide, 0); c.scale(-1, 1); c.drawImage(img, 0, up, wide + 1, high); c.restore(); } else c.drawImage(img, left, up, wide + 1, high);
      }
      c.fillStyle = 'rgba(255,255,255,.07)';
      c.fillRect(0, 0, w, h);
      return;
    }
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, sky[0]);
    g.addColorStop(1, sky[1]);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (const [colour, base, tall, slow, k] of [[far, 0.5, 130, 4.5, 0.0032], [mid, 0.66, 90, 8.5, 0.0045]] as const) {
      c.fillStyle = colour;
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w + 30; x += 30) { const at = x + cx * slow; c.lineTo(x, h * base - Math.abs(Math.sin(at * k)) * tall - Math.cos(at * k * 2.5) * 30 - cy * 1.6); }
      c.lineTo(w, h);
      c.fill();
    }
  }

  private water(c: C, x0: number, x1: number, y1: number, lift: number, alpha: number): void {
    if (y1 < SEA_Y - 1) return;
    const a = Math.floor(x0), top = (x: number) => SEA_Y - lift + Math.sin(x * 0.45 + this.t * 1.6 + lift * 5) * 0.2 + Math.cos(x * 0.22 - this.t * 1.1) * 0.1;
    c.globalAlpha = alpha;
    c.fillStyle = this.theme.sea;
    c.beginPath();
    c.moveTo(a, Math.max(y1, SEA_Y + 2));
    for (let x = a; x <= x1 + 1; x += 1.25) c.lineTo(x, top(x));
    c.lineTo(x1 + 2, Math.max(y1, SEA_Y + 2));
    c.fill();
    c.globalAlpha = lift ? 0.5 : 0.85;
    c.strokeStyle = this.theme.seaTop;
    c.lineWidth = 0.14;
    c.beginPath();
    for (let x = a; x <= x1 + 1; x += 1.25) if (x === a) c.moveTo(x, top(x)); else c.lineTo(x, top(x));
    c.stroke();
    c.globalAlpha = 1;
  }

  /** The points of a line between x0 and x1, with one spare each side. */
  private part(pts: readonly Pt[], x0: number, x1: number): readonly Pt[] {
    let a = 0, b = pts.length - 1;
    while (a < pts.length - 2 && pts[a + 1][0] < x0) a++;
    while (b > a + 1 && pts[b - 1][0] > x1) b--;
    return pts.slice(a, b + 1);
  }
  private path(c: C, pts: readonly Pt[], dy = 0): void { c.beginPath(); for (let i = 0; i < pts.length; i++) if (i) c.lineTo(pts[i][0], pts[i][1] + dy); else c.moveTo(pts[i][0], pts[i][1] + dy); }

  private ground(c: C, x0: number, x1: number, y1: number): void {
    const th = this.theme, all = this.world!.stage.ground, pts = this.part(all, x0, x1);
    if (pts.length < 2) return;
    const g = c.createLinearGradient(0, -14, 0, SEA_Y + 10), floor = Math.max(y1, SEA_Y + 4) + 2, a = pts[0], b = pts[pts.length - 1];
    g.addColorStop(0, th.soil);
    g.addColorStop(1, th.deep);
    this.path(c, pts);
    c.lineTo(Math.max(b[0], x1), floor);
    if (b === all[all.length - 1]) { c.lineTo(b[0] + 60, floor); c.lineTo(b[0] + 60, b[1] - 40); c.lineTo(b[0], b[1]); c.lineTo(b[0], floor); }
    c.lineTo(Math.min(a[0], x0), floor);
    if (a === all[0]) { c.lineTo(a[0] - 60, floor); c.lineTo(a[0] - 60, a[1] - 40); }
    c.closePath();
    c.fillStyle = g;
    c.fill();
    // Stripes in the soil, stones, then the turf on top.
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(0,0,0,.13)';
    c.lineWidth = 0.5;
    this.path(c, pts, 1.7);
    c.stroke();
    c.fillStyle = 'rgba(255,240,215,.13)';
    for (let x = Math.floor(x0 / 3) * 3; x < x1; x += 3) {
      const n = noise(x), p = pts.find((q) => q[0] >= x);
      if (!p) break;
      c.beginPath();
      c.ellipse(x + n, p[1] + 2.4 + n * 4, 0.3 + n * 0.45, 0.2 + n * 0.2, n * 3, 0, TAU);
      c.fill();
    }
    c.strokeStyle = 'rgba(0,0,0,.22)';
    c.lineWidth = 0.75;
    this.path(c, pts, 0.32);
    c.stroke();
    c.strokeStyle = th.turf;
    c.lineWidth = 0.52;
    this.path(c, pts, 0.22);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.4)';
    c.lineWidth = 0.1;
    this.path(c, pts, 0.04);
    c.stroke();
  }

  private scenery(c: C, x0: number, x1: number): void {
    for (const d of this.decor) {
      if (d.x < x0 - 4 || d.x > x1 + 4) continue;
      c.save();
      c.translate(d.x, d.y + 0.25);
      c.scale(d.size, d.size);
      PLANTS[WORLDS[this.world!.stage.world].id](c, d.kind, this.t + d.x);
      c.restore();
    }
  }

  private track(c: C, x0: number, x1: number): void {
    const th = this.theme, w = this.world!, s = w.stage;
    for (const d of s.decks) {
      const a = d[0], b = d[d.length - 1], thick = 0.6;
      if (b[0] < x0 || a[0] > x1) continue;
      for (const [x, y] of [d[2], d[d.length - 3]]) { c.strokeStyle = 'rgba(60,36,18,.55)'; c.lineWidth = 0.26; c.beginPath(); c.moveTo(x, y + thick); c.lineTo(x, y + 4.2); c.stroke(); }
      this.path(c, d);
      for (let i = d.length - 1; i >= 0; i--) c.lineTo(d[i][0], d[i][1] + thick);
      c.closePath();
      c.fillStyle = 'rgba(45,28,16,.92)';
      c.fill();
      c.strokeStyle = 'rgba(255,225,180,.28)';
      c.lineWidth = 0.07;
      c.beginPath();
      for (let x = a[0] + 1; x < b[0]; x += 1.4) { const p = d.find((q) => q[0] >= x)!; c.moveTo(x, p[1]); c.lineTo(x, p[1] + thick); }
      c.stroke();
      c.strokeStyle = th.deck;
      c.lineWidth = 0.32;
      this.path(c, d, 0.14);
      c.stroke();
    }
    s.loops.forEach(([cx, cy, r], i) => {
      if (cx + r < x0 || cx - r > x1) return;
      for (const side of [0, 1] as const) {
        const near = Math.abs(w.x - cx) < r + 2, dim = near && w.loopOpen(i, side) && !w.loopOpen(i, side ? 0 : 1);
        c.globalAlpha = dim ? 0.35 : 1;
        c.beginPath();
        c.arc(cx, cy, r + 0.2, side ? -Math.PI / 2 : Math.PI / 2, side ? Math.PI / 2 : Math.PI * 1.5);
        c.strokeStyle = 'rgba(16,28,48,.85)';
        c.lineWidth = 0.7;
        c.stroke();
        c.strokeStyle = th.turf;
        c.lineWidth = 0.34;
        c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.75)';
        c.lineWidth = 0.1;
        c.setLineDash([0.6, 0.9]);
        c.stroke();
        c.setLineDash([]);
      }
      c.globalAlpha = 1;
    });
    for (const [x, y, d] of s.strips) {
      if (x < x0 || x > x1) continue;
      c.save();
      c.translate(x, y - 0.06);
      c.fillStyle = '#10233f';
      c.fillRect(-1.9, -0.05, 3.8, 0.42);
      for (let k = 0; k < 3; k++) {
        c.fillStyle = Math.floor(this.t * 8 + 3 - k * d) % 3 === 0 ? '#fff6b0' : '#ffb627';
        c.beginPath();
        const at = -1.2 + k * 1.2;
        c.moveTo(at - 0.4 * d, -0.62);
        c.lineTo(at + 0.35 * d, -0.22);
        c.lineTo(at - 0.4 * d, 0.18);
        c.lineTo(at - 0.1 * d, -0.22);
        c.fill();
      }
      c.restore();
    }
  }

  private winds(c: C, x0: number, x1: number): void {
    for (const [x, y, wide, high] of this.world!.stage.winds) {
      if (x + wide < x0 || x - wide > x1) continue;
      const g = c.createLinearGradient(0, y - high, 0, y);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(255,255,255,.3)');
      c.fillStyle = g;
      c.fillRect(x - wide / 2, y - high, wide, high);
      c.strokeStyle = 'rgba(255,255,255,.8)';
      c.lineWidth = 0.12;
      c.lineCap = 'round';
      for (let k = 0; k < 7; k++) {
        const f = wrap(this.t * 0.55 + k / 7 + noise(k), 1), at = y - f * high, sx = x + (noise(k * 5) - 0.5) * wide * 0.75;
        c.globalAlpha = Math.sin(f * Math.PI);
        c.beginPath();
        c.moveTo(sx, at);
        c.bezierCurveTo(sx + 0.5, at - 0.7, sx - 0.5, at - 1.4, sx, at - 2.2);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
  }

  private things(c: C, x0: number, x1: number): void {
    const w = this.world!, s = w.stage, t = this.t, seen = (x: number) => x > x0 - 2 && x < x1 + 2;
    if (seen(s.start[0] - 3)) sign(c, s.start[0] - 2.6, s.start[1] + 1.5, t);
    if (!w.endless && seen(s.goal[0])) nest(c, s.goal[0], s.goal[1], t, w.caught >= s.fish.length);
    for (let i = 0; i < s.jellies.length; i++) if (seen(s.jellies[i][0])) {
      const q = this.squash.get(i) ?? 0;
      if (q > 0) this.squash.set(i, Math.max(0, q - 0.05));
      jelly(c, s.jellies[i][0], s.jellies[i][1], t + i, q);
    }
    for (const [x, y] of s.urchins) if (seen(x)) urchin(c, x, y, t);
    for (let i = 0; i < s.fish.length; i++) if (!w.fish[i] && seen(s.fish[i][0])) fish(c, s.fish[i][0], s.fish[i][1] + Math.sin(t * 4.2 + i) * 0.22, t + i);
  }

  private ghost(c: C, g: GhostPoint): void {
    c.save();
    c.globalAlpha = 0.42;
    c.translate(g.x, g.y);
    c.rotate(g.angle);
    c.scale(g.dir, 1);
    c.strokeStyle = '#ffffff';
    c.fillStyle = '#d8f4ff';
    c.lineWidth = 0.14;
    for (const x of [-1.22, 1.22]) { c.beginPath(); c.arc(x, 0.8, WHEEL_R * 0.9, 0, TAU); c.stroke(); }
    c.beginPath();
    c.moveTo(-1.22, 0.8);
    c.lineTo(-0.3, -0.2);
    c.lineTo(1.22, 0.8);
    c.stroke();
    c.beginPath();
    c.ellipse(-0.2, -0.5, 0.55, 0.36, -0.2, 0, TAU);
    c.fill();
    c.beginPath();
    c.arc(0, -1.35, 0.27, 0, TAU);
    c.fill();
    c.beginPath();
    c.moveTo(0.1, -1.45);
    c.lineTo(1, -1.32);
    c.lineTo(0.1, -1.1);
    c.fill();
    c.restore();
  }

  private trail(w: World, dt: number): void {
    if (this.calm || w.speed < 12 || Math.random() > dt * 45) return;
    const c = this.look.trail === 'rainbow' ? `hsl(${(this.t * 220) % 360} 95% 65%)` : this.look.trail, n = this.bits.length;
    this.burst(w.rear.x, w.rear.y + (w.grounded ? 0.5 : 0), 1, c, 1.2);
    if (this.bits[n]) this.bits[n].size = 0.2;
  }

  private particles(c: C, dt: number): void {
    this.bits = this.bits.filter((b) => (b.life -= dt) > 0);
    for (const b of this.bits) {
      b.vy += (b.feather ? 3 : 13) * dt;
      if (b.feather) { b.vx *= 1 - 2 * dt; b.vy *= 1 - 2 * dt; }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      c.globalAlpha = Math.min(1, (b.life / b.of) * 1.4);
      c.fillStyle = b.colour;
      c.beginPath();
      if (b.feather) c.ellipse(b.x, b.y, b.size * 2.2, b.size * 0.8, b.life * 7, 0, TAU); else c.arc(b.x, b.y, b.size, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  /** Which way to go when the next fish, or the nest, is off the screen. */
  private arrow(c: C, [ax, ay]: Pt, w: World, cx: number, cy: number, mid: number): void {
    const sx = this.w / 2 + (ax - cx) * this.scale, sy = mid + (ay - cy) * this.scale, m = 46, high = this.h - this.bottom;
    if (sx > m && sx < this.w - m && sy > 70 && sy < high - m) return;
    const px = Math.max(m, Math.min(this.w - m, sx)), py = Math.max(118, Math.min(high - (this.bottom || (px > 200 && px < this.w - 220) ? m + 20 : 200), sy)), nest = !w.endless && w.caught >= w.stage.fish.length;
    c.save();
    c.translate(px, py);
    c.fillStyle = 'rgba(12,30,62,.9)';
    c.strokeStyle = nest ? '#5dffa0' : '#ffd23f';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, 26, 0, TAU);
    c.fill();
    c.stroke();
    c.save();
    c.rotate(Math.atan2(sy - py, sx - px));
    c.fillStyle = c.strokeStyle;
    c.beginPath();
    c.moveTo(40, 0);
    c.lineTo(28, -10);
    c.lineTo(28, 10);
    c.fill();
    c.restore();
    c.scale(20, 20);
    if (nest) nestBowl(c, 0, 0.1, 0.62); else fish(c, 0, 0, this.t, false);
    c.restore();
  }
}

// ---------------------------------------------------------------- the things on the track

function fish(c: C, x: number, y: number, t: number, glow = true): void {
  c.save();
  c.translate(x, y);
  if (glow) { c.fillStyle = 'rgba(255,225,110,.3)'; c.beginPath(); c.arc(0, 0, 1 + Math.sin(t * 4) * 0.1, 0, TAU); c.fill(); }
  c.rotate(Math.sin(t * 5) * 0.16);
  c.fillStyle = '#ff8a2b';
  c.beginPath();
  c.moveTo(-0.45, 0);
  c.lineTo(-0.95, -0.4);
  c.lineTo(-0.8, 0);
  c.lineTo(-0.95, 0.4);
  c.fill();
  c.beginPath();
  c.moveTo(-0.15, -0.3);
  c.lineTo(0.1, -0.58);
  c.lineTo(0.3, -0.26);
  c.fill();
  c.fillStyle = '#ffd23f';
  c.strokeStyle = '#e8801c';
  c.lineWidth = 0.07;
  c.beginPath();
  c.ellipse(0.05, 0, 0.62, 0.38, 0, 0, TAU);
  c.fill();
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,.65)';
  c.beginPath();
  c.ellipse(0.02, -0.17, 0.32, 0.09, -0.1, 0, TAU);
  c.fill();
  c.fillStyle = '#17202e';
  c.beginPath();
  c.arc(0.38, -0.07, 0.085, 0, TAU);
  c.fill();
  c.restore();
}

function urchin(c: C, x: number, y: number, t: number): void {
  c.save();
  c.translate(x, y);
  c.rotate(Math.sin(t * 1.5) * 0.12);
  const r = 1 + Math.sin(t * 5) * 0.05;
  c.fillStyle = '#e0245e';
  c.strokeStyle = '#fff';
  c.lineWidth = 0.07;
  c.beginPath();
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, d = i % 2 ? 0.5 : r; if (i) c.lineTo(Math.cos(a) * d, Math.sin(a) * d); else c.moveTo(Math.cos(a) * d, Math.sin(a) * d); }
  c.closePath();
  c.stroke();
  c.fill();
  c.fillStyle = '#7a1140';
  c.beginPath();
  c.arc(0, 0, 0.5, 0, TAU);
  c.fill();
  for (const s of [-1, 1]) {
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(s * 0.18, -0.04, 0.14, 0, TAU);
    c.fill();
    c.fillStyle = '#17202e';
    c.beginPath();
    c.arc(s * 0.16, -0.01, 0.07, 0, TAU);
    c.fill();
    c.strokeStyle = '#17202e';
    c.lineWidth = 0.07;
    c.beginPath();
    c.moveTo(s * 0.34, -0.28);
    c.lineTo(s * 0.06, -0.16);
    c.stroke();
  }
  c.restore();
}

function jelly(c: C, x: number, y: number, t: number, squash: number): void {
  c.save();
  c.translate(x, y + 0.25);
  const s = 1 + Math.sin(t * 3) * 0.04;
  c.scale(1.05 + squash * 0.35, s * (1 - squash * 0.5));
  c.strokeStyle = 'rgba(255,150,225,.85)';
  c.lineWidth = 0.14;
  c.lineCap = 'round';
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 0.5, 0); c.quadraticCurveTo(i * 0.5 + Math.sin(t * 4 + i) * 0.25, 0.5, i * 0.5, 0.95); c.stroke(); }
  const g = c.createLinearGradient(0, -1.3, 0, 0.1);
  g.addColorStop(0, '#ffc2f1');
  g.addColorStop(1, '#e14bbd');
  c.fillStyle = g;
  c.strokeStyle = '#fff';
  c.lineWidth = 0.09;
  c.beginPath();
  c.moveTo(-1.5, 0.05);
  c.bezierCurveTo(-1.5, -1.5, 1.5, -1.5, 1.5, 0.05);
  c.quadraticCurveTo(0.75, 0.32, 0, 0.05);
  c.quadraticCurveTo(-0.75, 0.32, -1.5, 0.05);
  c.fill();
  c.stroke();
  c.fillStyle = '#4a1040';
  for (const e of [-0.35, 0.35]) { c.beginPath(); c.arc(e, -0.42, 0.11, 0, TAU); c.fill(); }
  c.strokeStyle = '#4a1040';
  c.lineWidth = 0.08;
  c.beginPath();
  c.arc(0, -0.34, 0.2, 0.2, Math.PI - 0.2);
  c.stroke();
  c.restore();
}

function sign(c: C, x: number, y: number, t: number): void {
  c.fillStyle = '#7c4d25';
  c.fillRect(x - 0.16, y - 2.9, 0.32, 3.2);
  c.fillStyle = '#ff8524';
  c.beginPath();
  c.moveTo(x, y - 2.8);
  c.lineTo(x + 1.7, y - 2.3 + Math.sin(t * 6) * 0.08);
  c.lineTo(x, y - 1.8);
  c.fill();
  c.lineWidth = 0.26;
  c.strokeStyle = '#fff';
  c.beginPath();
  c.arc(x, y - 1.1, 0.42, 0, TAU);
  c.stroke();
  c.strokeStyle = '#ff4757';
  for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x, y - 1.1, 0.42, k * 1.57, k * 1.57 + 0.7); c.stroke(); }
}

function nestBowl(c: C, x: number, y: number, s: number): void {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = '#fff6df';
  for (const e of [-0.55, 0, 0.55]) { c.beginPath(); c.ellipse(e, -0.18, 0.32, 0.42, e * 0.3, 0, TAU); c.fill(); }
  c.fillStyle = '#a4703a';
  c.beginPath();
  c.moveTo(-1.45, -0.05);
  c.quadraticCurveTo(0, 0.3, 1.45, -0.05);
  c.quadraticCurveTo(1.15, 0.95, 0, 0.95);
  c.quadraticCurveTo(-1.15, 0.95, -1.45, -0.05);
  c.fill();
  c.strokeStyle = '#6b431b';
  c.lineWidth = 0.09;
  c.lineCap = 'round';
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 0.38 - 0.25, 0.22 + (i & 1) * 0.12); c.lineTo(i * 0.32 + 0.3, 0.55 - (i & 1) * 0.2); c.stroke(); }
  c.restore();
}
function nest(c: C, x: number, y: number, t: number, open: boolean): void {
  if (open) {
    const r = 3.4 + Math.sin(t * 5) * 0.3, g = c.createRadialGradient(x, y, 0.3, x, y, r);
    g.addColorStop(0, 'rgba(120,255,170,.75)');
    g.addColorStop(1, 'rgba(120,255,170,0)');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  c.strokeStyle = '#eef3fa';
  c.lineWidth = 0.13;
  c.beginPath();
  c.moveTo(x + 1.5, y + 1.6);
  c.lineTo(x + 1.5, y - 2.6);
  c.stroke();
  c.fillStyle = open ? '#38e58b' : '#ffd147';
  c.beginPath();
  c.moveTo(x + 1.5, y - 2.6);
  c.lineTo(x + 3.2, y - 2.1 + Math.sin(t * 6) * 0.1);
  c.lineTo(x + 1.5, y - 1.5);
  c.fill();
  nestBowl(c, x, y + 0.75, 1);
}

const blob = (c: C, colour: string, x: number, y: number, rx: number, ry = rx) => { c.fillStyle = colour; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };
const spike = (c: C, colour: string, x: number, wide: number, high: number, tip = 0) => { c.fillStyle = colour; c.beginPath(); c.moveTo(x - wide, 0.1); c.lineTo(x + tip, -high); c.lineTo(x + wide, 0.1); c.fill(); };
const tuft = (c: C, colour: string) => { for (const [x, tip, h] of [[-0.25, -0.35, 0.7], [0, 0.05, 1], [0.25, 0.4, 0.75]]) spike(c, colour, x, 0.13, h, tip); };

/** What grows in each world, standing on y = 0. `kind` 0 to 2. */
const PLANTS: Record<string, (c: C, kind: number, t: number) => void> = {
  bay(c, kind) {
    if (kind === 1) return tuft(c, '#2fae55');
    c.fillStyle = '#6b4426';
    c.fillRect(-0.17, -2.2, 0.34, 2.4);
    for (const [x, y, r] of [[-0.9, -2.5, 0.95], [0.9, -2.6, 1], [0, -3.2, 1.2]]) blob(c, '#1f7d48', x, y, r, r * 0.8);
    for (let i = 0; i < 11; i++) blob(c, i % 3 ? '#e8263f' : '#ff6a5c', Math.cos(i * 2.4) * (0.4 + (i % 4) * 0.36), -2.95 + Math.sin(i * 2.4) * 0.75, 0.2);
  },
  canyon(c, kind) {
    if (kind === 1) { blob(c, '#8a4028', 0, -0.2, 1, 0.6); blob(c, '#b45a36', -0.15, -0.35, 0.7, 0.4); return; }
    c.strokeStyle = '#3c9a5a';
    c.lineCap = 'round';
    c.lineJoin = 'round';
    for (const [wide, colour] of [[0.62, '#2f7d49'], [0.42, '#49b06a']] as const) {
      c.lineWidth = wide;
      c.strokeStyle = colour;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -3);
      c.moveTo(0, -1.2);
      c.lineTo(0.95, -1.2);
      c.lineTo(0.95, -2.2);
      if (kind) { c.moveTo(0, -1.7); c.lineTo(-0.9, -1.7); c.lineTo(-0.9, -2.5); }
      c.stroke();
    }
    blob(c, '#ff6ea7', 0, -3.3, 0.24);
  },
  reef(c, kind, t) {
    const [a, b] = kind === 0 ? ['#7af7ff', '#38b8e8'] : kind === 1 ? ['#ffa8e8', '#d95cc0'] : ['#c9ff9a', '#4fd08a'];
    c.globalAlpha = 0.92;
    for (const [x, w, h, tip] of [[-0.6, 0.34, 1.5, -0.4], [0.6, 0.36, 1.8, 0.45], [0, 0.45, 2.8, 0]]) { spike(c, b, x, w, h, tip); spike(c, a, x - w * 0.35, w * 0.45, h * 0.86, tip); }
    c.globalAlpha = 1;
    blob(c, 'rgba(255,255,255,.85)', 0.1, -1.7 - Math.sin(t * 2) * 0.2, 0.09);
  },
  fjord(c, kind) {
    if (kind === 1) { blob(c, '#56657a', 0, -0.2, 1, 0.7); blob(c, '#eef6ff', -0.05, -0.62, 0.7, 0.28); return; }
    c.fillStyle = '#4a2e18';
    c.fillRect(-0.15, -1.2, 0.3, 1.4);
    for (const [y, w] of [[-0.8, 1.4], [-2, 1.15], [-3.1, 0.85]]) {
      c.fillStyle = '#24693d';
      c.beginPath();
      c.moveTo(-w, y);
      c.lineTo(0, y - 1.7);
      c.lineTo(w, y);
      c.fill();
      c.fillStyle = '#f2f8ff';
      c.beginPath();
      c.moveTo(-w * 0.42, y - 1);
      c.lineTo(0, y - 1.7);
      c.lineTo(w * 0.42, y - 1);
      c.quadraticCurveTo(0, y - 0.7, -w * 0.42, y - 1);
      c.fill();
    }
  },
  atoll(c, kind, t) {
    if (kind === 1) return tuft(c, '#3fbf5c');
    c.strokeStyle = '#a9713a';
    c.lineWidth = 0.34;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(0.2, -2.2, 0.8, -3.6);
    c.stroke();
    c.translate(0.8, -3.6);
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI + (i / 5) * Math.PI + Math.sin(t * 1.4) * 0.05, ex = Math.cos(a) * 1.9, ey = Math.sin(a) * 0.9 + 0.55;
      c.fillStyle = i % 2 ? '#2f9e4f' : '#45c066';
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(ex * 0.6, ey - 1, ex, ey);
      c.quadraticCurveTo(ex * 0.5, ey - 0.45, 0, 0.12);
      c.fill();
    }
    blob(c, '#7a4a22', -0.12, 0.18, 0.18);
    blob(c, '#7a4a22', 0.2, 0.2, 0.18);
  },
  volcano(c, kind, t) {
    if (kind === 1) { for (const [x, w, h, tip] of [[-0.4, 0.3, 1.4, -0.3], [0.35, 0.36, 2, 0.35]]) { spike(c, '#8a4be0', x, w, h, tip); spike(c, '#d9b3ff', x - w * 0.3, w * 0.4, h * 0.85, tip); } return; }
    c.fillStyle = '#2c1c45';
    c.beginPath();
    c.moveTo(-1.2, 0.1);
    c.lineTo(-0.8, -1);
    c.lineTo(0.1, -1.5);
    c.lineTo(0.9, -0.8);
    c.lineTo(1.2, 0.1);
    c.fill();
    c.strokeStyle = `rgba(255,${140 + Math.round(Math.sin(t * 3) * 40)},60,.95)`;
    c.lineWidth = 0.13;
    c.beginPath();
    c.moveTo(-0.6, -0.1);
    c.lineTo(-0.2, -0.6);
    c.lineTo(0.1, -0.5);
    c.lineTo(0.3, -1.1);
    c.stroke();
  },
};
