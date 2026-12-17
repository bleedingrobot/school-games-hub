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
  /** Font size (iso pixels) and how far it rises. */
  size: number;
  rise: number;
  /** A newer popup with the same tag replaces this one (so "Not ready yet" never stacks). */
  tag?: string;
}
/**
 * A swing drawn in the air (looks only): `arc` a sword's crescent toward `ang`, `spin` a full circle round the hero, `thrust`
 * a shield's wide push toward `ang`, `star` a burst where a hit lands, `line` a streak from (x, y) to (x2, y2) (dash, blink).
 */
interface Slash {
  x: number;
  y: number;
  x2: number;
  y2: number;
  ang: number;
  r: number;
  life: number;
  max: number;
  colour: string;
  kind: 'arc' | 'spin' | 'thrust' | 'star' | 'line';
  /** Sweeps the other way (every other knight swing). */
  back: boolean;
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
  slashes: Slash[] = [];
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
  /**
   * Wyrdloom's damage number. `kind`: a hit on a critter, a big hit (a skill), its last hit (pop), or the hero hurt / healed.
   * Numbers drift a little sideways so a quick run of hits doesn't stack into one blob.
   */
  damage(x: number, y: number, amount: number, kind: 'hit' | 'big' | 'pop' | 'hurt' | 'heal' = 'hit'): void {
    if (this.popups.length > 30) this.popups.shift();
    const colour = kind === 'pop' ? '#ff9a3a' : kind === 'big' ? '#ffb43a' : kind === 'hurt' ? '#ff6a8a' : kind === 'heal' ? '#7dffa8' : '#ffe9a0';
    const text = kind === 'hurt' ? `-${amount}` : kind === 'heal' ? `+${amount}` : kind === 'big' ? `${amount}!` : String(amount);
    const size = kind === 'big' ? 24 : kind === 'pop' || kind === 'hurt' ? 20 : 18;
    this.popups.push({ x: x + (Math.random() - 0.5) * 22, y: y - 8, text, colour, life: POPUP_LIFE, max: POPUP_LIFE, size, rise: POPUP_RISE * (kind === 'big' ? 1.3 : 1) });
  }
  /** A word floating up (a loot name, "+5 gems", "Stunned!"). */
  text(x: number, y: number, text: string, colour = '#ffffff', big = false, tag?: string): void {
    if (tag) this.popups = this.popups.filter((p) => p.tag !== tag);
    if (this.popups.length > 30) this.popups.shift();
    this.popups.push({ x, y, text, colour, life: big ? 1.6 : 1.1, max: big ? 1.6 : 1.1, size: big ? 20 : 16, rise: POPUP_RISE, tag });
  }
  /** A skill's name called out over the hero ("Spin!"): big, pops in, rises slowly. */
  callout(x: number, y: number, text: string, colour: string): void {
    this.popups = this.popups.filter((p) => p.tag !== 'callout' && p.tag !== 'nope');
    this.popups.push({ x, y, text, colour, life: 1.2, max: 1.2, size: 28, rise: 22, tag: 'callout' });
  }
  /** A sword's crescent swung toward `ang` (screen radians), `r` iso pixels out from (x, y). */
  slash(x: number, y: number, ang: number, colour: string, kind: 'arc' | 'spin' | 'thrust' = 'arc', r = 34, back = false): void {
    if (this.slashes.length > 24) this.slashes.shift();
    const life = kind === 'spin' ? 0.38 : kind === 'thrust' ? 0.24 : 0.2;
    this.slashes.push({ x, y, x2: x, y2: y, ang, r, life, max: life, colour, kind, back });
  }
  /** A quick bright burst where a hit lands (bigger for a big hit). */
  star(x: number, y: number, colour = '#ffffff', r = 16): void {
    if (this.slashes.length > 24) this.slashes.shift();
    this.slashes.push({ x, y, x2: x, y2: y, ang: Math.random() * TAU, r, life: 0.16, max: 0.16, colour, kind: 'star', back: false });
  }
  /** A fading streak from one spot to another (the knight's dash, the mage's blink), with sparks along it. */
  streak(x: number, y: number, x2: number, y2: number, colour: string): void {
    this.slashes.push({ x, y, x2, y2, ang: 0, r: 10, life: 0.35, max: 0.35, colour, kind: 'line', back: false });
    const n = this.n(10);
    for (let i = 0; i < n; i++) {
      const k = i / n;
      this.add({ x: x + (x2 - x) * k, y: y + (y2 - y) * k, vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 30, life: 0.3 + Math.random() * 0.3, colour, size: 2.6, kind: 'glow', gravity: 0 });
    }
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
    for (const sl of this.slashes) sl.life -= dt;
    this.slashes = this.slashes.filter((sl) => sl.life > 0);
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
    for (const sl of this.slashes) drawSlash(ctx, v, sl);
    ctx.globalAlpha = 1;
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
      const size = Math.round(t.size * Math.max(0.9, v.z) * (k < 0.12 ? 1 + (0.12 - k) * (t.size >= 24 ? 5 : 3) : 1));
      ctx.font = `900 ${size}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.lineWidth = Math.max(3, size * 0.22);
      ctx.strokeStyle = 'rgba(26, 24, 20, 0.9)';
      ctx.lineJoin = 'round';
      const x = v.x(t.x);
      const y = v.y(t.y) - t.rise * v.z * Math.sqrt(k);
      ctx.strokeText(t.text, x, y);
      ctx.fillStyle = t.colour;
      ctx.fillText(t.text, x, y);
    }
    ctx.restore();
  }
}

/** One swing in the air. Sizes are iso pixels; the swing sits at chest height and is squashed a little (the floor is seen at an angle). */
function drawSlash(ctx: CanvasRenderingContext2D, v: ToScreen, sl: Slash): void {
  const k = 1 - sl.life / sl.max;
  const x = v.x(sl.x);
  const y = v.y(sl.y);
  const r = sl.r * v.z;
  ctx.save();
  ctx.lineCap = 'round';
  if (sl.kind === 'line') {
    ctx.globalAlpha = (1 - k) * 0.8;
    ctx.strokeStyle = sl.colour;
    ctx.lineWidth = Math.max(2, 14 * v.z * (1 - k));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(v.x(sl.x2), v.y(sl.y2));
    ctx.stroke();
    ctx.globalAlpha = (1 - k);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1, 4 * v.z * (1 - k));
    ctx.stroke();
  } else if (sl.kind === 'star') {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 1 - k;
    ctx.fillStyle = sl.colour;
    ctx.translate(x, y);
    ctx.rotate(sl.ang);
    const R = r * (0.6 + k * 0.8);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const rr = i % 2 === 0 ? R : R * 0.28;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  } else {
    // A crescent: thick in the middle and thin at the ends, swept in fast and fading. Light body, white edge, dark rim so it
    // shows on bright floors too.
    const spin = sl.kind === 'spin';
    const half = spin ? Math.PI : sl.kind === 'thrust' ? 0.8 : 1.25;
    const dir = sl.back ? -1 : 1;
    const start = spin ? sl.ang : sl.ang - half * dir;
    const sweep = (spin ? TAU : half * 2) * dir;
    const head = Math.min(1, k * (spin ? 1.7 : 3.2));
    const tail = spin ? Math.max(0, head - 0.85) : 0;
    const reach = sl.kind === 'thrust' ? r * (0.75 + k * 0.45) : r;
    const thick = reach * (sl.kind === 'thrust' ? 0.5 : spin ? 0.3 : 0.38);
    const fade = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45;
    ctx.translate(x, y);
    ctx.scale(1, spin ? 0.5 : 0.72);
    const N = 24;
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i <= N; i++) {
      const u = tail + ((head - tail) * i) / N;
      const a = start + sweep * u;
      // Thickest just behind the leading edge.
      const along = (u - tail) / Math.max(0.001, head - tail);
      const w = thick * Math.sin(Math.PI * Math.min(1, along * 0.85 + 0.08));
      pts.push([a, reach, w]);
    }
    const shape = () => {
      ctx.beginPath();
      for (const [a, rr] of pts) ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      for (let i = pts.length - 1; i >= 0; i--) {
        const [a, rr, w] = pts[i];
        ctx.lineTo(Math.cos(a) * (rr - w), Math.sin(a) * (rr - w));
      }
      ctx.closePath();
    };
    ctx.globalAlpha = fade;
    ctx.lineJoin = 'round';
    shape();
    ctx.strokeStyle = 'rgba(20, 24, 60, 0.55)';
    ctx.lineWidth = Math.max(2, 3.5 * v.z);
    ctx.stroke();
    ctx.fillStyle = sl.colour;
    ctx.fill();
    // The bright edge.
    ctx.beginPath();
    for (const [a, rr] of pts) ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, 3 * v.z);
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = fade * 0.25;
    shape();
    ctx.fillStyle = sl.colour;
    ctx.fill();
  }
  ctx.restore();
}

const performanceNow = (): number => (typeof performance !== 'undefined' ? performance.now() : 0);
