// Adapted from neon-fist (https://github.com/developerrutu/neon-fist), MIT licence © 2026 Rutu (developerrutu). See NEON-FIST-LICENSE.txt.
/**
 * Bolt Brawlers' fight scene (docs/BRAWL-PLAN.md section 6): neon arena backdrops per league (Rookie Yard: a scrapyard at
 * sunset; Neon City: a rooftop at night with signs; Sky Tower: an arena above the clouds), drawn in code and replaced by the
 * painting when one exists (art.ts); a floor with neon lines, a camera that zooms in when the robots are close and follows them
 * (neon-fist's dynamic camera), shadows, the robots (sprites.ts), Spark Balls and effects. Drawing only: it reads the fight's
 * state and never changes it.
 */
import { FLOOR_Y, STAGE_H, STAGE_W } from '../../../shared/brawl/config';
import type { FightState } from '../../../shared/brawl/engine';
import { arenaPicture } from './art';
import type { Fx } from './effects';
import { drawRobot, drawSpark, type RobotLook } from './sprites';

export interface SceneDraw {
  state: FightState;
  time: number;
  fx: Fx;
  shakeX: number;
  shakeY: number;
  /** 0..1 white flash over the whole scene (a Super hit, a power-down). */
  flash: number;
  /** Extra zoom for a moment (a Super, a power-down). */
  zoomKick: number;
  looks: readonly [RobotLook, RobotLook];
  /** The loser stays down for good once the match is over. */
  matchOver: boolean;
}

const LEAGUE_FLOOR: Record<number, { top: string; bottom: string; line: string }> = {
  1: { top: '#5a3a52', bottom: '#2a1830', line: '#ffb02a' },
  2: { top: '#2a2260', bottom: '#120c34', line: '#ff3fa4' },
  3: { top: '#c8e6ff', bottom: '#7aa8dc', line: '#ffffff' },
};

/** The backdrop of a league painted once into its own canvas (STAGE_W x STAGE_H). */
function makeBackdrop(league: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = STAGE_W;
  c.height = STAGE_H;
  const g = c.getContext('2d');
  if (!g) return null;
  const rnd = seeded(league * 977);
  if (league === 1) {
    const sky = g.createLinearGradient(0, 0, 0, FLOOR_Y);
    sky.addColorStop(0, '#3b1d6e');
    sky.addColorStop(0.45, '#c2467c');
    sky.addColorStop(0.8, '#ff9a4a');
    sky.addColorStop(1, '#ffd36a');
    g.fillStyle = sky;
    g.fillRect(0, 0, STAGE_W, STAGE_H);
    g.fillStyle = '#ffe9a0';
    g.beginPath();
    g.arc(700, 330, 90, Math.PI, 0);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 4; i++) g.fillRect(560 + i * 20, 250 + i * 30, 280, 6);
    // Piles of scrap, a crane and tyre stacks.
    g.fillStyle = '#3a1c3e';
    g.beginPath();
    g.moveTo(0, FLOOR_Y);
    for (let x = 0; x <= STAGE_W; x += 40) g.lineTo(x, FLOOR_Y - 60 - rnd() * 90 * (x < 300 || x > 700 ? 1 : 0.5));
    g.lineTo(STAGE_W, FLOOR_Y);
    g.fill();
    g.fillStyle = '#26122c';
    g.fillRect(120, 130, 14, FLOOR_Y - 130);
    g.fillRect(120, 130, 220, 12);
    g.fillRect(330, 130, 4, 90);
    g.fillRect(310, 214, 44, 26);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = i % 2 ? '#50284f' : '#3a1c3e';
      g.beginPath();
      g.ellipse(820 + (i % 2) * 14, FLOOR_Y - 20 - i * 26, 40, 14, 0, 0, Math.PI * 2);
      g.fill();
    }
  } else if (league === 2) {
    const sky = g.createLinearGradient(0, 0, 0, FLOOR_Y);
    sky.addColorStop(0, '#0a0628');
    sky.addColorStop(0.6, '#2a1066');
    sky.addColorStop(1, '#7a2a9a');
    g.fillStyle = sky;
    g.fillRect(0, 0, STAGE_W, STAGE_H);
    g.fillStyle = '#fff6d8';
    g.beginPath();
    g.arc(160, 100, 34, 0, Math.PI * 2);
    g.fill();
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.6})`;
      g.fillRect(rnd() * STAGE_W, rnd() * 200, 2, 2);
    }
    // Skyline with lit windows and neon signs (no words: just glowing shapes).
    const signs = ['#ff3fa4', '#2fe6ff', '#ffe14a', '#8cff5a'];
    for (let x = -10, i = 0; x < STAGE_W; i++) {
      const w = 70 + rnd() * 70;
      const h = 150 + rnd() * 190;
      g.fillStyle = i % 2 ? '#150a3a' : '#1c0f4a';
      g.fillRect(x, FLOOR_Y - h, w, h);
      for (let wy = FLOOR_Y - h + 14; wy < FLOOR_Y - 20; wy += 22) {
        for (let wx = x + 8; wx < x + w - 10; wx += 16) {
          if (rnd() > 0.55) {
            g.fillStyle = rnd() > 0.5 ? '#ffe9a0' : '#7be0ff';
            g.fillRect(wx, wy, 8, 11);
          }
        }
      }
      if (i % 3 === 0) {
        const col = signs[i % signs.length];
        g.save();
        g.shadowColor = col;
        g.shadowBlur = 22;
        g.fillStyle = col;
        g.fillRect(x + 10, FLOOR_Y - h - 14, w - 20, 8);
        g.fillRect(x + w / 2 - 3, FLOOR_Y - h - 56, 6, 44);
        g.restore();
      }
      x += w + 6;
    }
  } else {
    const sky = g.createLinearGradient(0, 0, 0, STAGE_H);
    sky.addColorStop(0, '#3a7bd5');
    sky.addColorStop(0.55, '#a8d8ff');
    sky.addColorStop(1, '#fff2e0');
    g.fillStyle = sky;
    g.fillRect(0, 0, STAGE_W, STAGE_H);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath();
    g.arc(790, 110, 46, 0, Math.PI * 2);
    g.fill();
    // Tower spires far away and rings of cloud.
    for (const [x, h, w] of [[100, 260, 26], [210, 190, 20], [800, 280, 30], [900, 200, 22]] as const) {
      g.fillStyle = '#c8dcf5';
      g.fillRect(x - w / 2, FLOOR_Y - h, w, h);
      g.fillStyle = '#ff7ad0';
      g.beginPath();
      g.arc(x, FLOOR_Y - h - 6, 7, 0, Math.PI * 2);
      g.fill();
    }
    for (let layer = 0; layer < 3; layer++) {
      g.fillStyle = `rgba(255,255,255,${0.5 + layer * 0.2})`;
      for (let x = -40; x < STAGE_W + 60; x += 70 + rnd() * 40) {
        const y = FLOOR_Y - 20 + layer * 22 - rnd() * 40;
        g.beginPath();
        g.ellipse(x, y, 70 + rnd() * 40, 26 + rnd() * 14, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  return c;
}

/** A tiny repeatable random sequence (drawing only: the same backdrop every time). */
function seeded(seed: number): () => number {
  let x = seed | 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 100000) / 100000;
  };
}

export class Scene {
  w = 960;
  h = 540;
  dpr = 1;
  private back: HTMLCanvasElement | null;
  private zoom = 1;
  private camX = STAGE_W / 2;
  private camY = 300;
  private last = -1;

  constructor(private league: number) {
    this.back = makeBackdrop(league);
  }

  resize(w: number, h: number, dpr: number): void {
    this.w = w;
    this.h = h;
    this.dpr = dpr;
  }

  /** The base scale: the 960 x 540 stage fits inside the canvas. */
  get base(): number {
    return Math.min(this.w / STAGE_W, this.h / STAGE_H);
  }

  draw(ctx: CanvasRenderingContext2D, d: SceneDraw): void {
    const { state: s } = d;
    const { w, h } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    // The camera: close robots zoom in, and it follows them (clamped to the stage).
    const a = s.fighters[0];
    const b = s.fighters[1];
    const dist = Math.abs(a.x - b.x);
    const targetZoom = Math.max(1, Math.min(1.32, 1.55 - dist / 520)) + d.zoomKick;
    const dt = this.last < 0 ? 1 : Math.min(3, Math.max(0.2, (d.time - this.last) * 60));
    this.last = d.time;
    const k = 1 - Math.pow(0.88, dt);
    this.zoom += (targetZoom - this.zoom) * k;
    const viewW = STAGE_W / this.zoom;
    const viewH = STAGE_H / this.zoom;
    const wantX = (a.x + b.x) / 2;
    // The floor sits about four fifths of the way down the picture.
    const wantY = FLOOR_Y - viewH * 0.32;
    this.camX += (Math.max(viewW / 2, Math.min(STAGE_W - viewW / 2, wantX)) - this.camX) * k;
    this.camY += (Math.max(viewH / 2, Math.min(STAGE_H - viewH / 2, wantY)) - this.camY) * k;

    // Backdrop: covers the whole canvas, with a slow parallax.
    const painted = arenaPicture(this.league);
    const par = (this.camX - STAGE_W / 2) * -0.06;
    const cover = Math.max(w / STAGE_W, h / STAGE_H) * 1.06 * (1 + (this.zoom - 1) * 0.25);
    ctx.save();
    ctx.translate(w / 2 + par * this.base, h / 2);
    ctx.scale(cover, cover);
    if (painted) ctx.drawImage(painted, -STAGE_W / 2, -STAGE_H / 2, STAGE_W, STAGE_H);
    else if (this.back) ctx.drawImage(this.back, -STAGE_W / 2, -STAGE_H / 2, STAGE_W, STAGE_H);
    ctx.restore();

    // The stage under the camera.
    ctx.save();
    const sc = this.base * this.zoom;
    ctx.translate(w / 2 + d.shakeX, h / 2 + d.shakeY);
    ctx.scale(sc, sc);
    ctx.translate(-this.camX, -this.camY);
    this.floor(ctx, d.time);
    // Shadows.
    for (const f of s.fighters) {
      const lift = Math.max(0, Math.min(1, (FLOOR_Y - f.y) / 220));
      ctx.fillStyle = `rgba(0,0,0,${0.32 * (1 - lift * 0.6)})`;
      ctx.beginPath();
      ctx.ellipse(f.x, FLOOR_Y + 4, 54 * (1 - lift * 0.4), 11 * (1 - lift * 0.4), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fighters: the one that is hitting is drawn in front.
    const order = a.move && !b.move ? [1, 0] : [0, 1];
    for (const i of order) {
      const f = s.fighters[i];
      // Hit stop: the robot that was hit shakes while everything is frozen.
      const struck = s.hitstop > 0 && (f.state === 'hitstun' || f.state === 'airstun' || f.state === 'blockstun');
      const jolt = struck ? (s.hitstop % 2 ? 1 : -1) * (f.state === 'blockstun' ? 2 : 5) : 0;
      drawRobot(ctx, {
        x: f.x + jolt, y: f.y, face: f.face, anim: f.anim, animFrame: f.animFrame, move: f.move, moveFrame: f.moveFrame, flash: f.flash,
        invuln: f.move === 'super', time: d.time, look: d.looks[i], down: d.matchOver && f.anim === 'ko',
      });
    }
    for (const p of s.projectiles) drawSpark(ctx, p.x, p.y, p.vx, p.owner, d.time);
    d.fx.draw(ctx);
    ctx.restore();

    if (d.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${Math.min(0.85, d.flash)})`;
      ctx.fillRect(0, 0, w, h);
    }
    // A soft vignette.
    const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.max(w, h) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  private floor(ctx: CanvasRenderingContext2D, time: number): void {
    const f = LEAGUE_FLOOR[this.league] ?? LEAGUE_FLOOR[1];
    const g = ctx.createLinearGradient(0, FLOOR_Y, 0, STAGE_H + 400);
    g.addColorStop(0, f.top);
    g.addColorStop(1, f.bottom);
    ctx.fillStyle = g;
    ctx.fillRect(-1800, FLOOR_Y, STAGE_W + 3600, 900);
    ctx.save();
    ctx.shadowColor = f.line;
    ctx.shadowBlur = 14;
    ctx.strokeStyle = f.line;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-1800, FLOOR_Y);
    ctx.lineTo(STAGE_W + 1800, FLOOR_Y);
    ctx.stroke();
    ctx.restore();
    // Receding grid lines.
    ctx.strokeStyle = this.league === 3 ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    for (let i = -20; i <= 30; i++) {
      ctx.beginPath();
      ctx.moveTo(STAGE_W / 2 + i * 60, FLOOR_Y);
      ctx.lineTo(STAGE_W / 2 + i * 190, FLOOR_Y + 160);
      ctx.stroke();
    }
    for (let j = 1; j < 4; j++) {
      ctx.beginPath();
      ctx.moveTo(-1800, FLOOR_Y + j * j * 9);
      ctx.lineTo(STAGE_W + 1800, FLOOR_Y + j * j * 9);
      ctx.stroke();
    }
    void time;
  }
}
