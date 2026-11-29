/**
 * The run's flash (docs/NEONJUMP-PLAN.md section 6): sparks, "+1"s, pixel break-ups, dust, light trails and neon
 * fireworks, in world tiles so they scroll with the level. Looks only: nothing here touches the physics. With reduced
 * motion there are far fewer particles, and the play screen turns off shake and flashes.
 */
import { glow } from './look';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  colour: string;
  /** Size in tiles. */
  size: number;
  kind: 'glow' | 'square' | 'streak' | 'char';
  gravity: number;
  char?: string;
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
  /** Radius at the end, tiles. */
  r: number;
}

/** World tiles to screen pixels. */
export interface ToScreen {
  x(wx: number): number;
  y(wy: number): number;
  /** One tile in pixels. */
  T: number;
}

const MAX = 700;

export class Fx {
  particles: Particle[] = [];
  texts: FloatText[] = [];
  rings: Ring[] = [];
  /** The double-jump light trail: recent robot positions with their age. */
  trail: Array<{ x: number; y: number; age: number }> = [];
  trailFor = 0;
  constructor(public reduced = false) {}

  private n(count: number): number {
    return this.reduced ? Math.max(1, Math.round(count / 4)) : count;
  }

  private add(p: Omit<Particle, 'max'>): void {
    if (this.particles.length >= MAX) this.particles.shift();
    this.particles.push({ ...p, max: p.life });
  }

  /** A ring of sparks bursting out. */
  burst(x: number, y: number, colour: string, count = 10, speed = 4, size = 0.22): void {
    const n = this.n(count);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      const v = speed * (0.6 + Math.random() * 0.6);
      this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.45 + Math.random() * 0.35, colour, size, kind: 'glow', gravity: 2 });
    }
  }

  /** Streaks flying out (chips, gears, boss hits). */
  streaks(x: number, y: number, colour: string, count = 14, speed = 9): void {
    const n = this.n(count);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.5 + Math.random() * 0.7);
      this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + Math.random() * 0.4, colour, size: 0.5, kind: 'streak', gravity: 6 });
    }
  }

  /** Square pixels breaking off (a bump) or cube shards (a boss hit). */
  pixels(x: number, y: number, colours: readonly string[], count = 28, speed = 6, size = 0.16): void {
    const n = this.n(count);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * Math.random();
      this.add({ x: x + (Math.random() - 0.5) * 0.6, y: y - Math.random() * 0.9, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 0.6 + Math.random() * 0.5, colour: colours[i % colours.length], size: size * (0.6 + Math.random() * 0.8), kind: 'square', gravity: 14 });
    }
  }

  /** Dust puffing out sideways from the feet. */
  dust(x: number, y: number, colour = '#9fe8ff'): void {
    const n = this.n(8);
    for (let i = 0; i < n; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      this.add({ x: x + side * 0.2, y: y - 0.05, vx: side * (1.5 + Math.random() * 2), vy: -Math.random() * 1.2, life: 0.35 + Math.random() * 0.2, colour, size: 0.12, kind: 'square', gravity: 0 });
    }
  }

  /** A trail particle behind Bit Bot (the Workshop trails). */
  trailBit(kind: string, x: number, y: number, colour: string): void {
    if (this.reduced && Math.random() < 0.6) return;
    const char = kind === 'trail-code' ? (Math.random() < 0.5 ? '0' : '1') : undefined;
    this.add({
      x: x + (Math.random() - 0.5) * 0.2, y: y + (Math.random() - 0.5) * 0.3,
      vx: (Math.random() - 0.5) * 0.6, vy: kind === 'trail-flames' ? -1.5 : kind === 'trail-code' ? 1.5 : (Math.random() - 0.5) * 0.6,
      life: 0.5, colour, size: kind === 'trail-pixels' ? 0.16 : 0.14, kind: char ? 'char' : kind === 'trail-pixels' ? 'square' : 'glow', gravity: kind === 'trail-sparks' ? 5 : 0, char,
    });
  }

  /** A neon firework of light lines. */
  firework(x: number, y: number, colour: string): void {
    this.streaks(x, y, colour, 18, 7);
    this.burst(x, y, '#ffffff', 6, 2, 0.3);
  }

  text(x: number, y: number, text: string, colour = '#ffffff', big = false): void {
    if (this.texts.length > 30) this.texts.shift();
    this.texts.push({ x, y, text, colour, life: big ? 1.4 : 0.8, max: big ? 1.4 : 0.8, big });
  }

  ring(x: number, y: number, colour: string, r = 2, life = 0.5): void {
    this.rings.push({ x, y, colour, r, life, max: life });
  }

  /** Starts the double-jump light trail. */
  lightTrail(): void {
    this.trailFor = 0.45;
  }

  update(dt: number, bot: { x: number; y: number }): void {
    for (const p of this.particles) {
      p.life -= dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const t of this.texts) {
      t.life -= dt;
      t.y -= dt * (t.big ? 0.6 : 1.4);
    }
    this.texts = this.texts.filter((t) => t.life > 0);
    for (const r of this.rings) r.life -= dt;
    this.rings = this.rings.filter((r) => r.life > 0);
    for (const t of this.trail) t.age += dt;
    this.trail = this.trail.filter((t) => t.age < 0.35);
    if (this.trailFor > 0) {
      this.trailFor -= dt;
      this.trail.push({ x: bot.x, y: bot.y - 0.5, age: 0 });
    }
  }

  draw(ctx: CanvasRenderingContext2D, v: ToScreen): void {
    const T = v.T;
    // The double-jump light trail.
    if (this.trail.length > 1) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 1; i < this.trail.length; i++) {
        const a = this.trail[i - 1];
        const b = this.trail[i];
        const k = 1 - b.age / 0.35;
        ctx.strokeStyle = `rgba(62, 240, 255, ${0.55 * k})`;
        ctx.lineWidth = T * 0.55 * k;
        ctx.beginPath();
        ctx.moveTo(v.x(a.x), v.y(a.y));
        ctx.lineTo(v.x(b.x), v.y(b.y));
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.7 * k})`;
        ctx.lineWidth = T * 0.12 * k;
        ctx.stroke();
      }
      ctx.restore();
    }
    for (const r of this.rings) {
      const k = 1 - r.life / r.max;
      ctx.strokeStyle = r.colour;
      ctx.globalAlpha = 1 - k;
      ctx.lineWidth = Math.max(1, T * 0.12 * (1 - k));
      ctx.beginPath();
      ctx.arc(v.x(r.x), v.y(r.y), r.r * T * (0.2 + 0.8 * k), 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    for (const p of this.particles) {
      const k = p.life / p.max;
      const x = v.x(p.x);
      const y = v.y(p.y);
      if (p.kind === 'glow') glow(ctx, p.colour, x, y, p.size * T * (0.6 + k), k);
      else if (p.kind === 'square') {
        ctx.globalAlpha = Math.min(1, k * 1.5);
        ctx.fillStyle = p.colour;
        const s = p.size * T;
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
        ctx.globalAlpha = 1;
      } else if (p.kind === 'char') {
        ctx.globalAlpha = k;
        ctx.fillStyle = p.colour;
        ctx.font = `700 ${Math.round(T * 0.35)}px ui-monospace, monospace`;
        ctx.fillText(p.char ?? '0', x, y);
        ctx.globalAlpha = 1;
      } else {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = p.colour;
        ctx.globalAlpha = k;
        ctx.lineWidth = Math.max(1.5, T * 0.07);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - p.vx * T * 0.05, y - p.vy * T * 0.05);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const t of this.texts) {
      const k = t.life / t.max;
      const pop = t.big ? 1 + Math.max(0, (k - 0.85) * 3) : 1;
      ctx.globalAlpha = Math.min(1, k * 2);
      ctx.font = `900 ${Math.round(T * (t.big ? 0.75 : 0.5) * pop)}px system-ui, sans-serif`;
      ctx.lineWidth = Math.max(2, T * 0.1);
      ctx.strokeStyle = 'rgba(8, 4, 24, 0.85)';
      ctx.strokeText(t.text, v.x(t.x), v.y(t.y));
      ctx.fillStyle = t.colour;
      ctx.fillText(t.text, v.x(t.x), v.y(t.y));
      ctx.globalAlpha = 1;
    }
  }
}
