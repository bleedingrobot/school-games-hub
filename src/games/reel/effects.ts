/** Reel Bay's little effects: splash droplets, ripples on the water, rising words and coins that fly across the screen. Pixels, not rules. */
interface Drop { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; col: string }
interface Ripple { x: number; y: number; r: number; max: number; life: number; w: number }
interface Word { x: number; y: number; text: string; life: number; col: string; size: number }
interface Coin { x: number; y: number; vx: number; vy: number; life: number; spin: number }

export class Fx {
  drops: Drop[] = [];
  ripples: Ripple[] = [];
  words: Word[] = [];
  coins: Coin[] = [];
  constructor(private reduced = false) {}

  /** A splash of water droplets thrown up from (x, y); `big` for a fish leaping or landing. */
  splash(x: number, y: number, size = 1, col = '#ffffff'): void {
    const n = this.reduced ? 4 : Math.round(10 + 14 * size);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
      const v = (90 + Math.random() * 190) * (0.6 + 0.5 * size);
      this.drops.push({ x: x + (Math.random() - 0.5) * 10 * size, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 0.55 + Math.random() * 0.4, r: 1.6 + Math.random() * 2.4 * (0.7 + size * 0.4), col });
    }
    this.ripple(x, y, 26 + 34 * size);
    if (size > 0.8) this.ripple(x, y, 44 + 50 * size, 0.12);
  }

  ripple(x: number, y: number, max = 30, delay = 0): void {
    this.ripples.push({ x, y, r: 2, max, life: -delay, w: 2 });
  }

  word(x: number, y: number, text: string, col = '#ffffff', size = 22): void {
    this.words.push({ x, y, text, life: 0, col, size });
  }

  /** A coin that arcs from (x, y) toward (tx, ty) (the coin counter). */
  coin(x: number, y: number): void {
    this.coins.push({ x, y, vx: (Math.random() - 0.3) * 160, vy: -180 - Math.random() * 160, life: 0, spin: Math.random() * 6 });
  }

  update(dt: number, target?: { x: number; y: number }): void {
    for (const d of this.drops) {
      d.life += dt;
      d.vy += 620 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
    }
    this.drops = this.drops.filter((d) => d.life < d.max);
    for (const r of this.ripples) {
      r.life += dt;
      if (r.life > 0) r.r = 2 + (r.max - 2) * Math.min(1, r.life / 0.9);
    }
    this.ripples = this.ripples.filter((r) => r.life < 0.9);
    for (const w of this.words) {
      w.life += dt;
      w.y -= 34 * dt;
    }
    this.words = this.words.filter((w) => w.life < 1.4);
    for (const c of this.coins) {
      c.life += dt;
      c.vy += 520 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.spin += dt * 12;
      if (target && c.life > 0.55) {
        // Past the top of the arc the coin is pulled to the counter.
        const k = Math.min(1, (c.life - 0.55) * 2.4);
        c.x += (target.x - c.x) * k * 0.2;
        c.y += (target.y - c.y) * k * 0.2;
        if (Math.abs(c.x - target.x) + Math.abs(c.y - target.y) < 18) c.life = 9;
      }
    }
    this.coins = this.coins.filter((c) => c.life < 2.2);
  }

  /** Draw order: ripples under the fish go first (`below`), droplets, words and coins last (`above`). */
  drawBelow(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const r of this.ripples) {
      if (r.life < 0) continue;
      const k = r.life / 0.9;
      ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - k)})`;
      ctx.lineWidth = r.w * (1 - k * 0.6);
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, 6.3);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawAbove(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const d of this.drops) {
      ctx.globalAlpha = Math.max(0, 1 - d.life / d.max);
      ctx.fillStyle = d.col;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, 6.3);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const c of this.coins) {
      const w = Math.abs(Math.cos(c.spin)) * 9 + 2;
      ctx.fillStyle = '#ffd23a';
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, w, 9, 0, 0, 6.3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff3a0';
      ctx.fillRect(c.x - 1, c.y - 4, 2, 8);
    }
    for (const w of this.words) {
      ctx.globalAlpha = Math.max(0, Math.min(1, (1.4 - w.life) * 1.6));
      ctx.font = `900 ${w.size}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(10,40,70,0.75)';
      ctx.strokeText(w.text, w.x, w.y);
      ctx.fillStyle = w.col;
      ctx.fillText(w.text, w.x, w.y);
    }
    ctx.restore();
  }
}
