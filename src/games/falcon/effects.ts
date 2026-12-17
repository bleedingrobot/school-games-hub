/**
 * The flight's flash (docs/FALCON-PLAN.md section 6): muzzle puffs, sparks on a pop, star sparkles that fly to the plane,
 * floating "+5"s, rings, smoke and confetti, in field units so they scroll with the picture. Looks only: nothing here touches
 * the rules. With reduced motion there are far fewer particles, and the play screen turns off shake and flashes.
 */

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  colour: string;
  /** Size in field units. */
  size: number;
  kind: 'glow' | 'dash' | 'smoke' | 'confetti';
  gravity: number;
  spin: number;
}
interface StarFly {
  x: number;
  y: number;
  t: number;
  delay: number;
  size: number;
}
interface FloatText {
  x: number;
  y: number;
  text: string;
  colour: string;
  life: number;
  max: number;
  big: boolean;
}
interface Ring {
  x: number;
  y: number;
  colour: string;
  life: number;
  max: number;
  r: number;
}

/** Field units to screen pixels. */
export interface ToScreen {
  x(fx: number): number;
  y(fy: number): number;
  /** One field unit in pixels. */
  T: number;
}

const MAX = 600;

export class Fx {
  particles: Particle[] = [];
  starFlies: StarFly[] = [];
  texts: FloatText[] = [];
  rings: Ring[] = [];
  /** Shield crackle: seconds left around the plane. */
  crackle = 0;
  private lastStar = 0;
  constructor(public reduced = false) {}

  private n(count: number): number {
    return this.reduced ? Math.max(1, Math.round(count / 4)) : count;
  }
  private add(p: Omit<Particle, 'max' | 'spin'> & { spin?: number }): void {
    if (this.particles.length >= MAX) this.particles.shift();
    this.particles.push({ spin: 0, ...p, max: p.life });
  }

  /** A ring of sparks bursting out. */
  burst(x: number, y: number, colour: string, count = 10, speed = 4, size = 0.12): void {
    const n = this.n(count);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const v = speed * (0.55 + Math.random() * 0.6);
      this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.35 + Math.random() * 0.3, colour, size, kind: 'glow', gravity: 0 });
    }
  }
  /** A pop: round sparks in the robot's purple and white, plus a puff. */
  pop(x: number, y: number, big = false): void {
    this.burst(x, y, '#c28bff', big ? 18 : 9, big ? 6 : 4.5, big ? 0.17 : 0.12);
    this.burst(x, y, '#ffffff', big ? 10 : 5, big ? 5 : 3.5, 0.09);
    this.ring(x, y, '#e8d4ff', big ? 2.2 : 0.9);
    this.puff(x, y, '#6b3fa0', big ? 4 : 2);
  }
  /** Small sparks where your bullet hit. */
  hit(x: number, y: number): void {
    const n = this.n(3);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      this.add({ x, y, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, life: 0.2, colour: '#fff3a0', size: 0.07, kind: 'glow', gravity: 0 });
    }
  }
  /** Muzzle flash: a short warm puff. */
  muzzle(x: number, y: number): void {
    this.add({ x, y, vx: 0, vy: -1.5, life: 0.1, colour: '#ffe27a', size: 0.2, kind: 'glow', gravity: 0 });
  }
  puff(x: number, y: number, colour: string, count = 3): void {
    const n = this.n(count);
    for (let i = 0; i < n; i++) {
      this.add({ x: x + (Math.random() - 0.5) * 0.3, y: y + (Math.random() - 0.5) * 0.3, vx: (Math.random() - 0.5) * 1.2, vy: (Math.random() - 0.5) * 1.2 + 0.3, life: 0.6 + Math.random() * 0.4, colour, size: 0.14 + Math.random() * 0.14, kind: 'smoke', gravity: 0 });
    }
  }
  /** A small pale puff behind the plane's engine. */
  trail(x: number, y: number): void {
    this.add({ x, y, vx: 0, vy: 1.4, life: 0.3, colour: '#fff0c8', size: 0.1, kind: 'smoke', gravity: 0 });
  }
  /** Stars fly from where something popped to the plane. */
  stars(x: number, y: number, amount: number): void {
    const n = this.n(Math.min(7, 1 + Math.floor(amount / 3)));
    for (let i = 0; i < n; i++) this.starFlies.push({ x: x + (Math.random() - 0.5) * 0.6, y: y + (Math.random() - 0.5) * 0.4, t: 0, delay: i * 0.04, size: 0.28 });
    if (this.starFlies.length > 80) this.starFlies.splice(0, this.starFlies.length - 80);
  }
  /** A sparkle at the plane when a star lands (at most a few a second). */
  sparkle(x: number, y: number, now: number): void {
    if (now - this.lastStar < 0.05) return;
    this.lastStar = now;
    this.add({ x, y, vx: 0, vy: -0.8, life: 0.3, colour: '#fff7c0', size: 0.2, kind: 'glow', gravity: 0 });
  }
  ring(x: number, y: number, colour: string, r = 2): void {
    this.rings.push({ x, y, colour, life: 0.45, max: 0.45, r });
  }
  text(x: number, y: number, text: string, colour = '#ffffff', big = false): void {
    if (this.texts.length > 24) this.texts.shift();
    this.texts.push({ x, y, text, colour, life: big ? 1.3 : 0.8, max: big ? 1.3 : 0.8, big });
  }
  streaks(x: number, y: number, colour: string, count = 12, speed = 7): void {
    const n = this.n(count);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      this.add({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 0.4, colour, size: 0.12, kind: 'dash', gravity: 0 });
    }
  }
  /** Shield crackle around the plane for a moment. */
  shieldCrackle(): void {
    this.crackle = this.reduced ? 0.15 : 0.45;
  }
  firework(x: number, y: number, colour: string): void {
    this.burst(x, y, colour, 22, 6, 0.14);
    this.ring(x, y, colour, 2.6);
  }
  /** Confetti falling over the field (the clear). */
  confetti(w: number, colours: readonly string[], count = 40): void {
    const n = this.n(count);
    for (let i = 0; i < n; i++) {
      this.add({ x: Math.random() * w, y: -0.5 - Math.random() * 2, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 3, life: 2 + Math.random(), colour: colours[i % colours.length], size: 0.14, kind: 'confetti', gravity: 0, spin: Math.random() * 6 });
    }
  }

  update(dt: number, plane: { x: number; y: number }, now: number): void {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      if (p.kind === 'smoke') {
        p.vx *= 0.97;
        p.vy *= 0.97;
      }
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const s of this.starFlies) {
      s.delay -= dt;
      if (s.delay > 0) continue;
      s.t += dt;
      const k = Math.min(1, dt * 7 + s.t * 0.4);
      s.x += (plane.x - s.x) * k;
      s.y += (plane.y - s.y) * k;
      if (Math.abs(s.x - plane.x) + Math.abs(s.y - plane.y) < 0.45 || s.t > 1.2) {
        s.t = 99;
        this.sparkle(plane.x, plane.y - 0.2, now);
      }
    }
    this.starFlies = this.starFlies.filter((s) => s.t < 90);
    for (const t of this.texts) {
      t.life -= dt;
      t.y -= dt * 1.1;
    }
    this.texts = this.texts.filter((t) => t.life > 0);
    for (const r of this.rings) r.life -= dt;
    this.rings = this.rings.filter((r) => r.life > 0);
    this.crackle = Math.max(0, this.crackle - dt);
  }

  draw(ctx: CanvasRenderingContext2D, v: ToScreen, plane: { x: number; y: number }, time: number): void {
    ctx.save();
    for (const r of this.rings) {
      const k = 1 - r.life / r.max;
      ctx.globalAlpha = (1 - k) * 0.85;
      ctx.strokeStyle = r.colour;
      ctx.lineWidth = Math.max(1.5, v.T * 0.07 * (1 - k));
      ctx.beginPath();
      ctx.arc(v.x(r.x), v.y(r.y), Math.max(1, r.r * k * v.T), 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const p of this.particles) {
      const k = Math.max(0, p.life / p.max);
      ctx.globalAlpha = p.kind === 'smoke' ? k * 0.5 : k;
      ctx.fillStyle = p.colour;
      ctx.strokeStyle = p.colour;
      const px = v.x(p.x);
      const py = v.y(p.y);
      if (p.kind === 'dash') {
        ctx.lineWidth = Math.max(1.5, p.size * v.T);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - p.vx * 0.03 * v.T, py - p.vy * 0.03 * v.T);
        ctx.stroke();
      } else if (p.kind === 'confetti') {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.spin + time * 4);
        ctx.fillRect(-p.size * v.T, -p.size * v.T * 0.5, p.size * v.T * 2, p.size * v.T);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1, p.size * v.T * (p.kind === 'smoke' ? 2 - k : 0.5 + k * 0.5)), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (const s of this.starFlies) {
      if (s.delay > 0) continue;
      ctx.globalAlpha = 1;
      star(ctx, v.x(s.x), v.y(s.y), s.size * v.T, time * 3 + s.x);
    }
    if (this.crackle > 0) {
      ctx.globalAlpha = Math.min(1, this.crackle * 3);
      ctx.strokeStyle = '#bff3ff';
      ctx.lineWidth = Math.max(1.5, v.T * 0.05);
      ctx.lineJoin = 'round';
      const cx = v.x(plane.x);
      const cy = v.y(plane.y);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + time * 9;
        const r0 = v.T * 0.55;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx.lineTo(cx + Math.cos(a + 0.2) * r0 * 1.25, cy + Math.sin(a + 0.2) * r0 * 1.25);
        ctx.lineTo(cx + Math.cos(a + 0.08) * r0 * 1.45, cy + Math.sin(a + 0.08) * r0 * 1.45);
        ctx.stroke();
      }
    }
    for (const t of this.texts) {
      const k = t.life / t.max;
      ctx.globalAlpha = Math.min(1, k * 2);
      ctx.font = `900 ${Math.round(v.T * (t.big ? 0.55 : 0.4))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = Math.max(3, v.T * 0.1);
      ctx.strokeStyle = 'rgba(20, 20, 60, 0.85)';
      ctx.lineJoin = 'round';
      ctx.strokeText(t.text, v.x(t.x), v.y(t.y));
      ctx.fillStyle = t.colour;
      ctx.fillText(t.text, v.x(t.x), v.y(t.y));
    }
    ctx.restore();
  }
}

/** A five-point star (the stars you collect). */
export function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot * 0.3);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = '#ffd93b';
  ctx.strokeStyle = '#b87a00';
  ctx.lineWidth = Math.max(1, r * 0.18);
  ctx.lineJoin = 'round';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
