// Ported from WYRDLOOM src/fx/damage_popup.ts (MIT, (c) 2026 WYRDLOOM contributors; see shared/deepglow/WYRDLOOM-LICENSE.txt).
/**
 * The cave's flash (docs/DEEPGLOW-PLAN.md section 6): wyrdloom's floating damage numbers (rise 32 px and fade over 0.8 s, a pop
 * bigger and warmer), hit sparks, gem bursts whose gems fly to the hero, rings, puffs, skill swirls and confetti. Everything lives
 * in world iso pixels (iso.ts tileToScreen), so it moves with the camera. Looks only: nothing here touches the rules. With reduced
 * motion there are far fewer particles, and the play screen turns off shake and flashes.
 */
import { gem, sparkle, TAU } from './drawKit';

/** World iso pixels to screen pixels. */
export interface ToScreen {
  x(wx: number): number;
  y(wy: number): number;
  /** Screen pixels to one iso pixel. */
  z: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  colour: string;
  size: number;
  kind: 'glow' | 'dash' | 'smoke' | 'confetti' | 'spark';
  gravity: number;
  spin: number;
}
interface GemFly {
  x: number;
  y: number;
  t: number;
  delay: number;
  vx: number;
  vy: number;
}
/** Wyrdloom's damage popup: rises and fades. */
interface Popup {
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
  /** Squashed flat on the floor (iso). */
  flat: boolean;
}

const MAX = 700;
/** Wyrdloom: LIFETIME_MS 800, RISE_PX 32. */
const POPUP_LIFE = 0.8;
const POPUP_RISE = 32;

export class Fx {
  particles: Particle[] = [];
  gems: GemFly[] = [];
  popups: Popup[] = [];
  rings: Ring[] = [];
  private lastGem = 0;
  /** Gems that reached the hero since the screen last asked (for a little chime). */
  landed = 0;
  constructor(public reduced = false) {}

  private n(count: number): number {
    return this.reduced ? Math.max(1, Math.round(count / 4)) : count;
  }
  private add(p: Omit<Particle, 'max' | 'spin'> & { spin?: number }): void {
    if (this.particles.length >= MAX) this.particles.shift();
    this.particles.push({ spin: 0, ...p, max: p.life });
  }

  /** A burst of sparks. Speed in iso pixels a second. */
  burst(x: number, y: number, colour: string, count = 10, speed = 120, size = 3): void {
    const n = this.n(count);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + Math.random() * 0.5;
      const v = speed * (0.55 + Math.random() * 0.6);
      this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 40, life: 0.35 + Math.random() * 0.3, colour, size, kind: 'glow', gravity: 260 });
    }
  }
  /** A Gloomling pops: sparks in its colours, a puff and a flat ring. */
  pop(x: number, y: number, colours: [string, string], big = false): void {
    this.burst(x, y - 12, colours[0], big ? 22 : 12, big ? 180 : 130, big ? 4 : 3);
    this.burst(x, y - 12, '#ffffff', big ? 10 : 5, 100, 2.4);
    this.ring(x, y, colours[0], big ? 60 : 30, true);
    this.puff(x, y - 8, colours[1], big ? 5 : 3);
  }
  /** Small sparks where a hit landed. */
  hit(x: number, y: number, colour = '#fff3a0'): void {
    const n = this.n(5);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      this.add({ x, y, vx: Math.cos(a) * 110, vy: Math.sin(a) * 70 - 30, life: 0.22, colour, size: 2.6, kind: 'spark', gravity: 0 });
    }
  }
  puff(x: number, y: number, colour: string, count = 3): void {
    const n = this.n(count);
    for (let i = 0; i < n; i++) {
      this.add({ x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 30, vy: -10 - Math.random() * 20, life: 0.6 + Math.random() * 0.4, colour, size: 5 + Math.random() * 4, kind: 'smoke', gravity: 0 });
    }
  }
  /** Dust from the hero's feet while walking. */
  dust(x: number, y: number, colour = 'rgba(255,255,255,0.5)'): void {
    if (this.reduced) return;
    this.add({ x: x + (Math.random() - 0.5) * 8, y, vx: (Math.random() - 0.5) * 20, vy: -8, life: 0.4, colour, size: 3, kind: 'smoke', gravity: 0 });
  }
  /** Gems burst out of a popped critter and then fly to the hero. */
  gemBurst(x: number, y: number, amount: number): void {
    const n = this.n(Math.min(9, 2 + Math.floor(amount / 3)));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      this.gems.push({ x, y: y - 10, t: 0, delay: 0.25 + i * 0.03, vx: Math.cos(a) * 70, vy: Math.sin(a) * 40 - 80 });
    }
    if (this.gems.length > 90) this.gems.splice(0, this.gems.length - 90);
  }
  ring(x: number, y: number, colour: string, r = 40, flat = true): void {
    this.rings.push({ x, y, colour, life: 0.5, max: 0.5, r, flat });
  }
  /** Wyrdloom's damage number. `kind`: a hit on a critter, its last hit (pop), or the hero hurt / healed. */
  damage(x: number, y: number, amount: number, kind: 'hit' | 'pop' | 'hurt' | 'heal' = 'hit'): void {
    if (this.popups.length > 30) this.popups.shift();
    const colour = kind === 'pop' ? '#ff9a3a' : kind === 'hurt' ? '#ff6a8a' : kind === 'heal' ? '#7dffa8' : '#ffe9a0';
    const text = kind === 'hurt' ? `-${amount}` : kind === 'heal' ? `+${amount}` : String(amount);
    this.popups.push({ x: x + (Math.random() - 0.5) * 10, y: y - 8, text, colour, life: POPUP_LIFE, max: POPUP_LIFE, big: kind === 'pop' });
  }
  /** A word floating up (a loot name, "+5 gems", "Stunned!"). */
  text(x: number, y: number, text: string, colour = '#ffffff', big = false): void {
    if (this.popups.length > 30) this.popups.shift();
    this.popups.push({ x, y, text, colour, life: big ? 1.6 : 1.1, max: big ? 1.6 : 1.1, big });
  }
  /** A skill's swirl: a ring of dashes round the hero. */
  swirl(x: number, y: number, colour: string, r = 60): void {
    const n = this.n(20);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      this.add({ x: x + Math.cos(a) * r * 0.3, y: y + Math.sin(a) * r * 0.15, vx: Math.cos(a) * r * 2.4, vy: Math.sin(a) * r * 1.2, life: 0.35, colour, size: 3, kind: 'dash', gravity: 0 });
    }
    this.ring(x, y, colour, r, true);
  }
  firework(x: number, y: number, colour: string): void {
    this.burst(x, y, colour, 26, 220, 4);
    this.ring(x, y, colour, 70, false);
  }
  /** Confetti falling over the screen area round (x, y). */
  confetti(x: number, y: number, colours: readonly string[], count = 50): void {
    const n = this.n(count);
    for (let i = 0; i < n; i++) {
      this.add({ x: x + (Math.random() - 0.5) * 500, y: y - 200 - Math.random() * 120, vx: (Math.random() - 0.5) * 40, vy: 60 + Math.random() * 80, life: 2.5 + Math.random(), colour: colours[i % colours.length], size: 4, kind: 'confetti', gravity: 0, spin: Math.random() * 6 });
    }
  }

  update(dt: number, hero: { x: number; y: number }): void {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      if (p.kind === 'smoke' || p.kind === 'spark') {
        p.vx *= 0.94;
        p.vy *= 0.94;
      }
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const g of this.gems) {
      g.t += dt;
      if (g.delay > 0) {
        g.delay -= dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.vy += 300 * dt;
        continue;
      }
      const k = Math.min(1, dt * 8 + g.t * 0.3);
      g.x += (hero.x - g.x) * k;
      g.y += (hero.y - 20 - g.y) * k;
      if (Math.abs(g.x - hero.x) + Math.abs(g.y - hero.y + 20) < 10 || g.t > 2) {
        g.t = 99;
        this.landed++;
        if (performanceNow() - this.lastGem > 40) {
          this.lastGem = performanceNow();
          this.add({ x: hero.x, y: hero.y - 24, vx: 0, vy: -30, life: 0.3, colour: '#bffff0', size: 5, kind: 'glow', gravity: 0 });
        }
      }
    }
    this.gems = this.gems.filter((g) => g.t < 90);
    for (const t of this.popups) t.life -= dt;
    this.popups = this.popups.filter((t) => t.life > 0);
    for (const r of this.rings) r.life -= dt;
    this.rings = this.rings.filter((r) => r.life > 0);
  }

  /** The world part (under the darkness): rings on the floor. */
  drawFloor(ctx: CanvasRenderingContext2D, v: ToScreen): void {
    ctx.save();
    for (const r of this.rings) {
      if (!r.flat) continue;
      const k = 1 - r.life / r.max;
      ctx.globalAlpha = (1 - k) * 0.9;
      ctx.strokeStyle = r.colour;
      ctx.lineWidth = Math.max(2, 4 * v.z * (1 - k));
      ctx.beginPath();
      ctx.ellipse(v.x(r.x), v.y(r.y), Math.max(1, r.r * k * v.z), Math.max(1, r.r * k * 0.5 * v.z), 0, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Everything else, on top of the darkness so it glows. */
  draw(ctx: CanvasRenderingContext2D, v: ToScreen, time: number): void {
    ctx.save();
    for (const r of this.rings) {
      if (r.flat) continue;
      const k = 1 - r.life / r.max;
      ctx.globalAlpha = (1 - k) * 0.85;
      ctx.strokeStyle = r.colour;
      ctx.lineWidth = Math.max(1.5, 4 * v.z * (1 - k));
      ctx.beginPath();
      ctx.arc(v.x(r.x), v.y(r.y), Math.max(1, r.r * k * v.z), 0, TAU);
      ctx.stroke();
    }
    for (const p of this.particles) {
      const k = Math.max(0, p.life / p.max);
      ctx.globalAlpha = p.kind === 'smoke' ? k * 0.45 : k;
      ctx.fillStyle = p.colour;
      ctx.strokeStyle = p.colour;
      const px = v.x(p.x);
      const py = v.y(p.y);
      const s = p.size * v.z;
      if (p.kind === 'dash') {
        ctx.lineWidth = Math.max(1.5, s);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - p.vx * 0.04 * v.z, py - p.vy * 0.04 * v.z);
        ctx.stroke();
      } else if (p.kind === 'confetti') {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.spin + time * 4);
        ctx.fillRect(-s, -s * 0.5, s * 2, s);
        ctx.restore();
      } else if (p.kind === 'spark') {
        sparkle(ctx, px, py, Math.max(1.5, s * 1.4 * k), p.colour);
      } else {
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1, s * (p.kind === 'smoke' ? 2 - k : 0.5 + k * 0.5)), 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const g of this.gems) gem(ctx, v.x(g.x), v.y(g.y), Math.max(3, 5 * v.z), '#4af0c8');
    for (const t of this.popups) {
      const k = 1 - t.life / t.max;
      ctx.globalAlpha = Math.max(0, 1 - k * k);
      const size = Math.round((t.big ? 20 : 15) * Math.max(0.9, v.z) * (k < 0.12 ? 1 + (0.12 - k) * 3 : 1));
      ctx.font = `900 ${size}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.lineWidth = Math.max(3, size * 0.22);
      ctx.strokeStyle = 'rgba(26, 24, 20, 0.9)';
      ctx.lineJoin = 'round';
      const x = v.x(t.x);
      const y = v.y(t.y) - POPUP_RISE * v.z * k;
      ctx.strokeText(t.text, x, y);
      ctx.fillStyle = t.colour;
      ctx.fillText(t.text, x, y);
    }
    ctx.restore();
  }
}

const performanceNow = (): number => (typeof performance !== 'undefined' ? performance.now() : 0);
