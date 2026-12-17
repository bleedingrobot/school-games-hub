// Adapted from neon-fist (https://github.com/developerrutu/neon-fist), MIT licence © 2026 Rutu (developerrutu). See NEON-FIST-LICENSE.txt.
/**
 * Bolt Brawlers' hit sparks, rings, dust, flying bolts and springs (a power-down), confetti and floating words: drawing only,
 * kept out of the fight's state (neon-fist's particle pool, its blood splatter replaced by bolts and gear sparks, so nothing
 * looks hurt). Units are stage units. `reduced` (reduced motion) emits far fewer pieces.
 */
type Kind = 'spark' | 'ring' | 'dust' | 'bolt' | 'spring' | 'gear' | 'confetti' | 'streak';

interface Particle {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  r: number;
  colour: string;
  grav: number;
  drag: number;
  rot: number;
  spin: number;
}

interface Word {
  text: string;
  x: number;
  y: number;
  life: number;
  max: number;
  colour: string;
  size: number;
}

const MAX_PARTS = 260;
const rnd = (a: number, b: number): number => a + Math.random() * (b - a);

export class Fx {
  private parts: Particle[] = [];
  private words: Word[] = [];
  constructor(private reduced = false) {}

  private add(p: Partial<Particle> & { kind: Kind; x: number; y: number; life: number; colour: string }): void {
    if (this.parts.length >= MAX_PARTS) this.parts.shift();
    this.parts.push({ vx: 0, vy: 0, r: 4, grav: 0.4, drag: 0.96, rot: 0, spin: 0, max: p.life, ...p });
  }
  private n(count: number): number {
    return this.reduced ? Math.ceil(count / 3) : count;
  }

  /** A hit's contact point: sparks, a ring; blocked hits are blue and small. */
  hit(x: number, y: number, heavy: boolean, blocked: boolean, dir: number): void {
    const colour = blocked ? '#9fd8ff' : heavy ? '#ffd23a' : '#fff1a8';
    for (let i = 0; i < this.n(blocked ? 8 : heavy ? 22 : 14); i++) {
      const a = rnd(0, Math.PI * 2);
      const s = rnd(1.5, blocked ? 5 : heavy ? 11 : 8);
      this.add({ kind: 'spark', x, y, vx: Math.cos(a) * s + dir * 2, vy: Math.sin(a) * s - 1, life: rnd(12, 24), r: rnd(2, heavy ? 6 : 4), colour, grav: 0.4, drag: 0.95 });
    }
    this.add({ kind: 'ring', x, y, life: blocked ? 10 : 14, r: blocked ? 6 : 8, colour: blocked ? '#bfe4ff' : '#ffffff', grav: 0, drag: 1 });
    if (!blocked) {
      for (let i = 0; i < this.n(heavy ? 5 : 2); i++) {
        this.add({ kind: 'gear', x, y, vx: rnd(-6, 6), vy: rnd(-9, -2), life: rnd(24, 40), r: rnd(5, 8), colour: i % 2 ? '#c9d1d9' : '#ffb02a', grav: 0.55, drag: 0.98, spin: rnd(-0.4, 0.4) });
      }
    }
  }

  /** A robot powers down: bolts, springs and gears fly out, then a puff of smoke. */
  powerDown(x: number, y: number): void {
    for (let i = 0; i < this.n(26); i++) {
      const kind: Kind = i % 3 === 0 ? 'spring' : 'bolt';
      this.add({
        kind, x: x + rnd(-14, 14), y: y - rnd(40, 120), vx: rnd(-7, 7), vy: rnd(-13, -3), life: rnd(50, 90), r: rnd(6, 10),
        colour: i % 4 === 0 ? '#ffd23a' : i % 4 === 1 ? '#c9d1d9' : i % 4 === 2 ? '#ff8a1f' : '#7be0ff', grav: 0.5, drag: 0.99, spin: rnd(-0.35, 0.35),
      });
    }
    this.ring(x, y - 70, '#ffffff', 10);
    for (let i = 0; i < this.n(10); i++) this.add({ kind: 'dust', x: x + rnd(-24, 24), y: y - rnd(20, 100), vx: rnd(-1, 1), vy: rnd(-2.5, -0.6), life: rnd(30, 50), r: rnd(8, 16), colour: '#6a6480', grav: -0.04, drag: 0.97 });
  }

  ring(x: number, y: number, colour = '#ffffff', r = 8): void {
    this.add({ kind: 'ring', x, y, life: 16, r, colour, grav: 0, drag: 1 });
  }

  dust(x: number, y: number, power = 4): void {
    for (let i = 0; i < this.n(4 + power); i++) this.add({ kind: 'dust', x: x + rnd(-16, 16), y: y - 2, vx: rnd(-2.6, 2.6), vy: rnd(-2.2, -0.4), life: rnd(12, 24), r: rnd(3, 7), colour: '#9a8fc0', grav: 0.12, drag: 0.93 });
  }

  /** A Spark Ball's tail. */
  trail(x: number, y: number, colour: string): void {
    this.add({ kind: 'spark', x: x + rnd(-4, 4), y: y + rnd(-6, 6), vx: rnd(-0.6, 0.6), vy: rnd(-1, 0.4), life: rnd(8, 14), r: rnd(3, 6), colour, grav: 0, drag: 0.9 });
  }

  /** The Super's rush: speed streaks behind the robot. */
  streaks(x: number, y: number, dir: number): void {
    for (let i = 0; i < this.n(3); i++) this.add({ kind: 'streak', x: x - dir * rnd(10, 40), y: y - rnd(20, 150), vx: -dir * rnd(6, 12), life: rnd(8, 14), r: rnd(18, 40), colour: i % 2 ? '#ffe680' : '#ff9ad8', grav: 0, drag: 1 });
  }

  confetti(count: number, colours: readonly string[]): void {
    for (let i = 0; i < this.n(count * 6); i++) this.add({ kind: 'confetti', x: rnd(80, 880), y: rnd(-60, 0), vx: rnd(-1.5, 1.5), vy: rnd(1, 4), life: rnd(60, 110), r: rnd(5, 9), colour: colours[i % colours.length], grav: 0.04, drag: 0.995, spin: rnd(-0.2, 0.2) });
  }

  /** A floating word ("3 HITS!"). */
  text(text: string, x: number, y: number, colour = '#ffe680', size = 34): void {
    if (this.words.length > 6) this.words.shift();
    this.words.push({ text, x, y, life: 46, max: 46, colour, size });
  }

  /** One drawing frame at 60 steps a second; `dt` in steps (1 = one step). */
  update(dt: number): void {
    for (const p of this.parts) {
      if (p.kind === 'ring') p.r += 3.4 * dt;
      else if (p.kind === 'streak') p.x += p.vx * dt;
      else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.grav * dt;
        p.vx *= Math.pow(p.drag, dt);
        p.rot += p.spin * dt;
        if ((p.kind === 'bolt' || p.kind === 'spring' || p.kind === 'gear') && p.y > 452 + 6) {
          p.y = 452 + 6;
          p.vy *= -0.35;
          p.vx *= 0.7;
          p.spin *= 0.6;
        }
      }
      p.life -= dt;
    }
    this.parts = this.parts.filter((p) => p.life > 0);
    for (const w of this.words) {
      w.life -= dt;
      w.y -= 0.7 * dt;
    }
    this.words = this.words.filter((w) => w.life > 0);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    for (const p of this.parts) {
      const a = Math.max(0, p.life / p.max);
      ctx.globalAlpha = p.kind === 'dust' ? a * 0.5 : a;
      ctx.fillStyle = p.colour;
      ctx.strokeStyle = p.colour;
      switch (p.kind) {
        case 'ring':
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.stroke();
          break;
        case 'streak':
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - Math.sign(p.vx) * p.r, p.y);
          ctx.stroke();
          break;
        case 'bolt':
        case 'gear':
        case 'confetti': {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          if (p.kind === 'gear') {
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
              const ang = (i / 8) * Math.PI * 2;
              ctx.lineTo(Math.cos(ang) * p.r, Math.sin(ang) * p.r);
              ctx.lineTo(Math.cos(ang + 0.2) * p.r * 0.7, Math.sin(ang + 0.2) * p.r * 0.7);
            }
            ctx.fill();
          } else if (p.kind === 'bolt') {
            ctx.fillRect(-p.r, -p.r * 0.35, p.r * 2, p.r * 0.7);
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            ctx.fillRect(p.r * 0.3, -p.r * 0.35, p.r * 0.25, p.r * 0.7);
            ctx.fillStyle = p.colour;
            ctx.beginPath();
            ctx.arc(-p.r, 0, p.r * 0.55, 0, Math.PI * 2);
            ctx.fill();
          } else ctx.fillRect(-p.r, -p.r * 0.4, p.r * 2, p.r * 0.8);
          ctx.restore();
          break;
        }
        case 'spring': {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (let i = 0; i <= 12; i++) ctx.lineTo(-p.r + (i / 12) * p.r * 2, (i % 2 ? -1 : 1) * p.r * 0.45);
          ctx.stroke();
          ctx.restore();
          break;
        }
        default:
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.5, p.kind === 'dust' ? p.r * (2 - a) : p.r * a), 0, Math.PI * 2);
          ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const w of this.words) {
      const a = Math.min(1, (w.life / w.max) * 2);
      ctx.globalAlpha = a;
      ctx.font = `900 ${w.size}px "Trebuchet MS", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#3a0a58';
      ctx.strokeText(w.text, w.x, w.y);
      ctx.fillStyle = w.colour;
      ctx.fillText(w.text, w.x, w.y);
    }
    ctx.globalAlpha = 1;
  }

  clear(): void {
    this.parts = [];
    this.words = [];
  }
}
