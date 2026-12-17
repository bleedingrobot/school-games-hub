/**
 * Falcon Flight's picture (Canvas 2D, no three.js): bright storybook islands seen from above, scrolling with the engine's
 * `scrollOf`, a sea gradient with sparkles, clouds drifting faster than the ground (parallax), then the flyers on top. Everything is
 * drawn in field units (9 wide, 16 tall, y down) and scaled to the window: the field is fitted whole, and on a tall phone the
 * picture carries on above and below it so it always fills the screen edge to edge. On a wide screen the picture is clipped
 * to the field and the side panels sit beside it. Shapes live in sprites.ts; a painting replaces a stand-in when one has loaded.
 *
 * The scenery is made from a seeded hash of the wave and the chunk of ground, so a wave always looks the same. Nothing here
 * touches the rules: the engine's state is only read.
 */
import { BOSSES, ENEMIES, FIELD_H, FIELD_W } from '../../../shared/falcon/config';
import { bossBox, bossParts, laserBeam, planeSafe, wingPositions, type FlightState } from '../../../shared/falcon/engine';
import type { Course } from '../../../shared/falcon/waves';
import { groundUrl, picture } from './art';
import type { Fx, ToScreen } from './effects';
import { star } from './effects';
import { drawArrow, drawBossBody, drawBossPart, drawCrate, drawEnemyShot, drawFalcon, drawGround, drawLaser, drawPlayerShot, drawSwarm, hpBar, TAU, type FoeLook } from './sprites';

/** A side panel needs at least this many pixels beside the field. */
export const PANEL_MIN = 150;

export interface Layout {
  w: number;
  h: number;
  T: number;
  ox: number;
  oy: number;
  /** Wide enough for side panels beside the field (the picture is clipped to the field). */
  panels: boolean;
}

export function layoutFor(w: number, h: number): Layout {
  const T = Math.max(1, Math.min(w / FIELD_W, h / FIELD_H));
  const ox = (w - FIELD_W * T) / 2;
  const oy = (h - FIELD_H * T) / 2;
  return { w, h, T, ox, oy, panels: ox >= PANEL_MIN };
}

const hash = (a: number, b: number): number => {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

interface Island {
  cx: number;
  /** World distance up the course. */
  wy: number;
  r: number;
  rad: number[];
  trees: Array<{ dx: number; dy: number; s: number; tone: number }>;
  feature: 'none' | 'river' | 'hills' | 'snow' | 'volcano';
  riverTilt: number;
}
interface Palette {
  seaTop: string;
  seaBottom: string;
  halo: string;
  sand: string;
  grass: string;
  grassDark: string;
  bush: string;
  bushLight: string;
  rock: string;
}
const PALETTES: Record<number, Palette> = {
  1: { seaTop: '#3fc6e6', seaBottom: '#2a95d0', halo: 'rgba(210, 255, 250, 0.55)', sand: '#f6e4a4', grass: '#92d95c', grassDark: '#6fbf45', bush: '#3f9d3a', bushLight: '#62bb4a', rock: '#a89f90' },
  2: { seaTop: '#38b3c2', seaBottom: '#1f86a6', halo: 'rgba(200, 245, 235, 0.5)', sand: '#e8dca0', grass: '#6fc24f', grassDark: '#559e3e', bush: '#2d8038', bushLight: '#4ea34a', rock: '#8f9a86' },
  3: { seaTop: '#2c8dba', seaBottom: '#1b5a90', halo: 'rgba(215, 235, 250, 0.45)', sand: '#d9ccbd', grass: '#8f8a78', grassDark: '#6e6a5d', bush: '#5d7a45', bushLight: '#7a9658', rock: '#6c5a52' },
};

const CH = 9;
const CLOUD_CH = 13;
const SPARK_CH = 7;

export class Scene {
  layout: Layout = layoutFor(390, 844);
  dpr = 1;
  private islands = new Map<number, Island[]>();
  private sector: 1 | 2 | 3;
  private seed: number;
  private pal: Palette;
  constructor(course: Course) {
    this.sector = course.def.sector;
    this.seed = course.def.n * 7919;
    this.pal = PALETTES[this.sector];
  }

  resize(w: number, h: number, dpr: number): void {
    this.layout = layoutFor(w, h);
    this.dpr = dpr;
  }
  get T(): number {
    return this.layout.T;
  }
  /** Field point to canvas pixel and back. */
  toScreen(): ToScreen {
    const { ox, oy, T } = this.layout;
    return { x: (fx) => ox + fx * T, y: (fy) => oy + fy * T, T };
  }
  toField(px: number, py: number): { x: number; y: number } {
    const { ox, oy, T } = this.layout;
    return { x: (px - ox) / T, y: (py - oy) / T };
  }

  private chunk(k: number): Island[] {
    let list = this.islands.get(k);
    if (list) return list;
    list = [];
    const s = this.seed;
    const count = 1 + (hash(k, s + 1) < 0.65 ? 1 : 0) + (hash(k, s + 2) < 0.3 ? 1 : 0);
    // The start of the course (below world 0) is open sea, so the first screen is calm.
    if (k < 0) {
      this.islands.set(k, list);
      return list;
    }
    for (let i = 0; i < count; i++) {
      const r = (this.sector === 3 ? 1.4 : 1.1) + hash(k, s + 30 + i) * 1.9;
      const n = 11;
      const rad: number[] = [];
      for (let j = 0; j < n; j++) rad.push(0.8 + hash(k * 13 + j, s + 40 + i) * 0.42);
      const trees: Island['trees'] = [];
      const nt = 5 + Math.floor(hash(k, s + 50 + i) * 6);
      for (let t = 0; t < nt; t++) {
        const a = hash(k * 31 + t, s + 60 + i) * TAU;
        const d = Math.sqrt(hash(k * 17 + t, s + 70 + i)) * 0.62;
        trees.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d, s: 0.14 + hash(k + t, s + 80 + i) * 0.14, tone: hash(k + t * 3, s + 90 + i) });
      }
      const roll = hash(k, s + 100 + i);
      const feature: Island['feature'] =
        this.sector === 1 ? 'none'
          : this.sector === 2 ? (roll < 0.5 ? 'river' : 'hills')
            : roll < 0.45 ? 'volcano' : 'snow';
      list.push({ cx: hash(k, s + 10 + i) * 10 - 0.5, wy: (k + hash(k, s + 20 + i)) * CH, r, rad, trees, feature, riverTilt: hash(k, s + 110 + i) - 0.5 });
    }
    this.islands.set(k, list);
    return list;
  }

  draw(ctx: CanvasRenderingContext2D, f: Frame): void {
    const { w, h, T, ox, panels } = this.layout;
    const s = f.state;
    const v = this.toScreen();
    const scroll = s.scroll;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(f.shakeX, f.shakeY);
    this.drawSea(ctx, w, h, scroll, f.time, v);
    if (panels) {
      // Wide screens: the islands carry on past both sides of the field so the whole window is the sky, a little dimmed
      // outside the field (where nothing flies) with a soft glowing edge. Each side copy is shifted up the course so the
      // pattern doesn't repeat side by side, and every other painted strip is mirrored so its edges meet.
      const span = FIELD_W * T;
      if (!this.drawSideStrips(ctx, scroll, v, h)) {
        const cols = Math.ceil(ox / span);
        for (let n = -cols; n <= cols; n++) {
          if (n === 0) continue;
          const dx = n * span;
          const shift = n * 5.3;
          const sv: ToScreen = { x: (fx) => v.x(fx) + dx, y: v.y, T };
          this.drawGroundLayer(ctx, scroll + shift, sv, w, h);
          this.drawClouds(ctx, scroll + shift, sv, 1.35, 0.6, f.time, false);
        }
      }
      ctx.fillStyle = 'rgba(4, 22, 44, 0.34)';
      ctx.fillRect(-20, -20, ox + 20, h + 40);
      ctx.fillRect(ox + span, -20, w - ox - span + 20, h + 40);
      for (const ex of [ox, ox + span]) {
        const g = ctx.createLinearGradient(ex - T * 0.35, 0, ex + T * 0.35, 0);
        g.addColorStop(0, 'rgba(255, 255, 255, 0)');
        g.addColorStop(0.5, 'rgba(255, 255, 255, 0.28)');
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(ex - T * 0.35, -20, T * 0.7, h + 40);
      }
      ctx.beginPath();
      ctx.rect(ox, -20, span, h + 40);
      ctx.clip();
    }
    this.drawGroundLayer(ctx, scroll, v, w, h);
    this.drawClouds(ctx, scroll, v, 1.35, 0.6, f.time, false);

    // Ground machines roll on the land and the water.
    for (const foe of s.foes) {
      const def = ENEMIES[foe.kind];
      if (!def.ground) continue;
      const p = { x: v.x(foe.x), y: v.y(foe.y) };
      if (p.y < -T * 2 || p.y > h + T * 2) continue;
      drawGround(ctx, p.x, p.y, T, look(foe), Math.atan2(s.y - foe.y, s.x - foe.x), f.time);
    }

    // The Swarm in the air.
    let crateSeen = false;
    for (const foe of s.foes) {
      const def = ENEMIES[foe.kind];
      if (def.ground) continue;
      const px = v.x(foe.x);
      const py = v.y(foe.y);
      if (foe.kind === 'crate') {
        drawCrate(ctx, px, py, T, { hurt: foe.hurt, hp: foe.hp, maxHp: foe.maxHp, time: f.time, glow: true });
        if (f.arrowCrate && !crateSeen && foe.y > 0.2) {
          crateSeen = true;
          drawArrow(ctx, px, py, T, f.time);
        }
        continue;
      }
      drawSwarm(ctx, px, py, T, look(foe), f.time);
    }

    this.drawBoss(ctx, s, v, f);

    // Your shots and the laser sit under the plane; the enemy's round shots over everything so they are easy to see.
    const beam = laserBeam(s);
    if (beam) drawLaser(ctx, v.x(beam.x), v.y(beam.y0), v.y(beam.y1), beam.w * T, f.time);
    for (const b of s.bullets) drawPlayerShot(ctx, v.x(b.x), v.y(b.y), T, b.vx, b.vy, b.kind);

    // The plane and its wingmates.
    const wing = wingPositions(s);
    const alive = s.outcome !== 'limped' || f.limp !== null;
    if (alive) {
      const flicker = planeSafe(s) && s.outcome === 'flying' && Math.floor(f.time * 14) % 2 === 0 ? 0.5 : 1;
      const py = s.y + (f.limp ?? 0) * 2.2;
      for (const wm of wing) drawFalcon(ctx, v.x(wm.x), v.y(wm.y + (f.limp ?? 0) * 2.2), T, { bank: f.bank, time: f.time, scale: 0.55, wing: true, alpha: flicker });
      drawFalcon(ctx, v.x(s.x), v.y(py), T, { bank: f.limp !== null ? Math.sin(f.limp * 6) * 0.7 : f.bank, time: f.time, alpha: flicker });
    }

    for (const sh of s.shots) drawEnemyShot(ctx, v.x(sh.x), v.y(sh.y), T, f.time);
    f.fx.draw(ctx, v, { x: s.x, y: s.y }, f.time);

    this.drawClouds(ctx, scroll, v, 2.1, 0.16, f.time, true);

    // The shield shows as a soft ring just after a hit and when you pick one up.
    if (s.outcome === 'flying' && planeSafe(s)) {
      ctx.save();
      ctx.strokeStyle = 'rgba(190, 240, 255, 0.55)';
      ctx.lineWidth = Math.max(2, T * 0.05);
      ctx.beginPath();
      ctx.arc(v.x(s.x), v.y(s.y), T * 0.62, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    if (f.hurt > 0) {
      ctx.save();
      const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
      g.addColorStop(0, 'rgba(255, 60, 40, 0)');
      g.addColorStop(1, `rgba(255, 60, 40, ${0.45 * f.hurt})`);
      ctx.fillStyle = g;
      ctx.fillRect(-20, -20, w + 40, h + 40);
      ctx.restore();
    }
    if (f.bombWhite > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.9, f.bombWhite)})`;
      ctx.fillRect(-20, -20, w + 40, h + 40);
    }
    ctx.restore();
  }

  // ---- the ground ----------------------------------------------------------------------------------------------------------

  private drawSea(ctx: CanvasRenderingContext2D, w: number, h: number, scroll: number, time: number, v: ToScreen): void {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, this.pal.seaTop);
    g.addColorStop(1, this.pal.seaBottom);
    ctx.fillStyle = g;
    ctx.fillRect(-20, -20, w + 40, h + 40);
    // Sparkles on the water.
    const top = Math.floor((scroll - (h - this.layout.oy) / this.T - 2) / SPARK_CH);
    const bottom = Math.ceil((scroll + this.layout.oy / this.T + 2) / SPARK_CH);
    ctx.lineCap = 'round';
    for (let k = top; k <= bottom; k++) {
      for (let i = 0; i < 7; i++) {
        const wy = (k + hash(k, this.seed + 200 + i)) * SPARK_CH;
        const x = hash(k, this.seed + 210 + i) * (w / this.T + 2) - 1 - this.layout.ox / this.T;
        const a = 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(time * 2 + i * 1.7 + k));
        ctx.strokeStyle = `rgba(255, 255, 255, ${a})`;
        ctx.lineWidth = Math.max(1.5, this.T * 0.045);
        const px = v.x(x);
        const py = v.y(scroll - wy);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + this.T * 0.3, py);
        ctx.stroke();
      }
    }
  }

  /**
   * Wide screens with a painted ground: each side shows ONE copy of the strip, mirrored at the field's edge (so the land
   * carries straight on across the edge) and drawn SIDE_ZOOM times bigger and softly blurred, like land seen out of focus.
   * The river or coast never repeats side by side (James, 17 Dec 2026: River Valley looked tiled). False: nothing painted.
   */
  private drawSideStrips(ctx: CanvasRenderingContext2D, scroll: number, v: ToScreen, h: number): boolean {
    const img = picture(`ground/${['sunny-bay', 'bush-ranges', 'fire-mountain'][this.sector - 1]}` as never);
    if (!img || !groundUrl(this.sector)) return false;
    const Z = 2.4;
    const T = this.T;
    const span = FIELD_W * T;
    const tileW = span * Z;
    const tileH = (img.naturalHeight / img.naturalWidth) * tileW;
    const x0 = v.x(0);
    const off = (((scroll * T) % tileH) + tileH) % tileH;
    ctx.save();
    if ('filter' in ctx) ctx.filter = `blur(${Math.max(2, Math.round(T * 0.12))}px)`;
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.beginPath();
      if (side < 0) ctx.rect(-20, -20, x0 + 20, h + 40);
      else ctx.rect(x0 + span, -20, this.layout.w - x0 - span + 20, h + 40);
      ctx.clip();
      // Mirror about the field edge: the edge column of the copy matches the field's edge column.
      const edge = side < 0 ? x0 : x0 + span;
      ctx.translate(edge, 0);
      ctx.scale(-1, 1);
      const sx = side < 0 ? 0 : -tileW;
      for (let y = -tileH + off - tileH; y < h + tileH; y += tileH) ctx.drawImage(img, sx, y, tileW, tileH + 1);
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  private drawGroundLayer(ctx: CanvasRenderingContext2D, scroll: number, v: ToScreen, w: number, h: number): void {
    const img = picture(`ground/${['sunny-bay', 'bush-ranges', 'fire-mountain'][this.sector - 1]}` as never);
    if (img && groundUrl(this.sector)) {
      // A painted strip, 9 units wide and tall enough to repeat.
      const tileH = (img.naturalHeight / img.naturalWidth) * FIELD_W;
      const off = ((scroll % tileH) + tileH) % tileH;
      const x0 = v.x(0);
      const span = FIELD_W * this.T;
      for (let y = -tileH + off; y < FIELD_H + (h - this.layout.oy) / this.T + tileH; y += tileH) {
        ctx.drawImage(img, x0, v.y(y), span, tileH * this.T + 1);
      }
      return;
    }
    const T = this.T;
    const wyTop = scroll + this.layout.oy / T + 4;
    const wyBottom = scroll - (h - this.layout.oy) / T - 4;
    const k0 = Math.floor(wyBottom / CH) - 1;
    const k1 = Math.ceil(wyTop / CH);
    void w;
    for (let k = k0; k <= k1; k++) for (const isl of this.chunk(k)) this.drawIsland(ctx, isl, v, scroll);
  }

  private blob(ctx: CanvasRenderingContext2D, isl: Island, scale: number): void {
    const n = isl.rad.length;
    const pts = isl.rad.map((rr, j) => {
      const a = (j / n) * TAU;
      return [Math.cos(a) * rr * isl.r * scale, Math.sin(a) * rr * isl.r * scale * 0.9] as const;
    });
    ctx.beginPath();
    const mid = (a: readonly [number, number], b: readonly [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
    const m0 = mid(pts[n - 1], pts[0]);
    ctx.moveTo(m0[0], m0[1]);
    for (let j = 0; j < n; j++) {
      const m = mid(pts[j], pts[(j + 1) % n]);
      ctx.quadraticCurveTo(pts[j][0], pts[j][1], m[0], m[1]);
    }
    ctx.closePath();
  }

  private drawIsland(ctx: CanvasRenderingContext2D, isl: Island, v: ToScreen, scroll: number): void {
    const T = v.T;
    const px = v.x(isl.cx);
    const py = v.y(scroll - isl.wy);
    if (py < -isl.r * T * 2 || py > this.layout.h + isl.r * T * 2) return;
    const p = this.pal;
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(T, T);
    ctx.lineJoin = 'round';
    // Shallow water, then sand, then land.
    ctx.fillStyle = p.halo;
    this.blob(ctx, isl, 1.32);
    ctx.fill();
    ctx.fillStyle = p.sand;
    this.blob(ctx, isl, 1.12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160, 120, 50, 0.45)';
    ctx.lineWidth = 0.04;
    ctx.stroke();
    ctx.fillStyle = p.grass;
    this.blob(ctx, isl, 0.95);
    ctx.fill();
    ctx.fillStyle = p.grassDark;
    ctx.globalAlpha = 0.45;
    ctx.save();
    ctx.translate(0.12 * isl.r, 0.14 * isl.r);
    this.blob(ctx, isl, 0.62);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;

    if (isl.feature === 'river') {
      ctx.strokeStyle = '#6fd0ee';
      ctx.lineWidth = 0.22;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-isl.r * 0.9, -isl.r * 0.4 + isl.riverTilt);
      ctx.bezierCurveTo(-isl.r * 0.3, isl.r * 0.4, isl.r * 0.2, -isl.r * 0.5, isl.r * 0.9, isl.r * 0.35 + isl.riverTilt);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 0.05;
      ctx.stroke();
    } else if (isl.feature === 'hills') {
      for (let i = 0; i < 3; i++) {
        const hx = (i - 1) * isl.r * 0.35;
        ctx.fillStyle = i === 1 ? '#7fd05f' : '#5fb24a';
        ctx.beginPath();
        ctx.ellipse(hx, -0.05 * isl.r, isl.r * 0.28, isl.r * 0.2, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.beginPath();
        ctx.ellipse(hx - 0.08, -0.12 * isl.r, isl.r * 0.12, isl.r * 0.07, 0, 0, TAU);
        ctx.fill();
      }
    } else if (isl.feature === 'snow') {
      for (let i = 0; i < 3; i++) {
        const mx = (i - 1) * isl.r * 0.38;
        const mh = isl.r * (0.62 - Math.abs(i - 1) * 0.12);
        const my = isl.r * 0.1;
        ctx.fillStyle = p.rock;
        ctx.beginPath();
        ctx.moveTo(mx - mh * 0.7, my);
        ctx.lineTo(mx, my - mh);
        ctx.lineTo(mx + mh * 0.7, my);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(mx - mh * 0.28, my - mh * 0.6);
        ctx.lineTo(mx, my - mh);
        ctx.lineTo(mx + mh * 0.28, my - mh * 0.6);
        ctx.lineTo(mx + mh * 0.1, my - mh * 0.5);
        ctx.lineTo(mx - mh * 0.08, my - mh * 0.62);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.beginPath();
        ctx.moveTo(mx, my - mh);
        ctx.lineTo(mx + mh * 0.7, my);
        ctx.lineTo(mx + mh * 0.1, my);
        ctx.closePath();
        ctx.fill();
      }
    } else if (isl.feature === 'volcano') {
      const vh = isl.r * 0.8;
      ctx.fillStyle = '#6a463a';
      ctx.beginPath();
      ctx.moveTo(-vh * 0.95, isl.r * 0.2);
      ctx.lineTo(-vh * 0.3, -vh * 0.55);
      ctx.lineTo(vh * 0.3, -vh * 0.55);
      ctx.lineTo(vh * 0.95, isl.r * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath();
      ctx.moveTo(vh * 0.3, -vh * 0.55);
      ctx.lineTo(vh * 0.95, isl.r * 0.2);
      ctx.lineTo(vh * 0.2, isl.r * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ff6a2a';
      ctx.beginPath();
      ctx.ellipse(0, -vh * 0.55, vh * 0.3, vh * 0.12, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffd23a';
      ctx.beginPath();
      ctx.ellipse(0, -vh * 0.55, vh * 0.16, vh * 0.06, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(90, 80, 90, 0.5)';
      ctx.beginPath();
      ctx.arc(vh * 0.1, -vh * 0.85, vh * 0.2, 0, TAU);
      ctx.arc(vh * 0.3, -vh * 1.1, vh * 0.26, 0, TAU);
      ctx.fill();
    }
    // Bush: round bumps with a light top-left.
    for (const t of isl.trees) {
      const tx = t.dx * isl.r;
      const ty = t.dy * isl.r;
      const rr = t.s * (this.sector === 3 ? 0.8 : 1);
      ctx.fillStyle = 'rgba(0,50,20,0.22)';
      ctx.beginPath();
      ctx.arc(tx + 0.05, ty + 0.07, rr, 0, TAU);
      ctx.fill();
      ctx.fillStyle = t.tone > 0.5 ? p.bush : p.bushLight;
      ctx.beginPath();
      ctx.arc(tx, ty, rr, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.arc(tx - rr * 0.3, ty - rr * 0.3, rr * 0.42, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawClouds(ctx: CanvasRenderingContext2D, scroll: number, v: ToScreen, par: number, alpha: number, time: number, haze: boolean): void {
    const T = v.T;
    const ps = scroll * par;
    const kk = haze ? CLOUD_CH * 1.5 : CLOUD_CH;
    const k0 = Math.floor((ps - (this.layout.h - this.layout.oy) / T - 4) / kk);
    const k1 = Math.ceil((ps + this.layout.oy / T + 4) / kk);
    ctx.save();
    for (let k = k0; k <= k1; k++) {
      const n = haze ? 1 : 2;
      for (let i = 0; i < n; i++) {
        const sd = this.seed + (haze ? 500 : 300) + i;
        if (hash(k, sd + 9) < 0.25) continue;
        const wy = (k + hash(k, sd)) * kk;
        const cx = hash(k, sd + 1) * 11 - 1.5 + Math.sin(time * 0.1 + k) * 0.2;
        const size = (haze ? 3 : 0.75) + hash(k, sd + 2) * (haze ? 2.4 : 0.9);
        const px = v.x(cx);
        const py = v.y(ps - wy);
        if (py < -T * size * 3 || py > this.layout.h + T * size * 3) continue;
        if (!haze) {
          // Its shadow on the ground.
          ctx.fillStyle = 'rgba(0, 70, 90, 0.1)';
          this.puffs(ctx, px + T * 0.7, py + T * 1.0, T * size, 1);
        }
        ctx.fillStyle = haze ? `rgba(255,255,255,${alpha})` : `rgba(255,255,255,${alpha})`;
        this.puffs(ctx, px, py, T * size, haze ? 1.6 : 1);
      }
    }
    ctx.restore();
  }

  private puffs(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, stretch: number): void {
    ctx.beginPath();
    ctx.arc(x - s * 0.5 * stretch, y + s * 0.1, s * 0.42, 0, TAU);
    ctx.arc(x, y - s * 0.12, s * 0.55, 0, TAU);
    ctx.arc(x + s * 0.55 * stretch, y + s * 0.08, s * 0.44, 0, TAU);
    ctx.arc(x + s * 0.1, y + s * 0.2, s * 0.4, 0, TAU);
    ctx.fill();
  }

  // ---- the boss ------------------------------------------------------------------------------------------------------------

  private drawBoss(ctx: CanvasRenderingContext2D, s: FlightState, v: ToScreen, f: Frame): void {
    const box = bossBox(s);
    if (!box || !s.boss) return;
    const T = v.T;
    const parts = bossParts(s);
    const flash = parts.some((p) => p.hurt < 2 && p.exposed);
    drawBossBody(ctx, s.boss.kind, v.x(box.x), v.y(box.y), T, box.w, box.h, f.time, false);
    for (const p of parts) {
      drawBossPart(ctx, p, v.x(p.x), v.y(p.y), T, Math.atan2(s.y - p.y, s.x - p.x), f.time);
    }
    void flash;
    // The boss's health bar across the top: this phase's parts.
    if (!s.boss.beaten) {
      const def = BOSSES[s.boss.kind];
      const now = parts.filter((p) => p.phase === box.phase);
      const hp = now.reduce((n, p) => n + Math.max(0, p.hp), 0);
      const max = now.reduce((n, p) => n + p.maxHp, 0) || 1;
      const bx = v.x(FIELD_W / 2);
      const by = v.y(0) + T * 0.2;
      ctx.save();
      ctx.font = `900 ${Math.round(T * 0.34)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = Math.max(3, T * 0.08);
      ctx.strokeStyle = 'rgba(30, 10, 60, 0.85)';
      ctx.fillStyle = '#ffffff';
      const label = `${def.name}${box.phases > 1 ? `  ·  ${box.phase}/${box.phases}` : ''}`;
      ctx.strokeText(label, bx, by + T * 0.3);
      ctx.fillText(label, bx, by + T * 0.3);
      hpBar(ctx, bx, by + T * 0.4, T * 5, hp / max, T);
      ctx.restore();
    }
  }
}

function look(foe: { kind: string; hurt: number; hp: number; maxHp: number; age: number; mode: number; x: number; y: number }): FoeLook {
  return { kind: foe.kind, r: ENEMIES[foe.kind as keyof typeof ENEMIES].r, hurt: foe.hurt, hp: foe.hp, maxHp: foe.maxHp, age: foe.age, mode: foe.mode, px: foe.x, py: foe.y };
}

/** What the screen hands the scene each frame, besides the engine's state. */
export interface Frame {
  state: FlightState;
  time: number;
  shakeX: number;
  shakeY: number;
  fx: Fx;
  /** The plane's lean, -1 to 1. */
  bank: number;
  /** Point an arrow at the first crate in view (the guide, and the first crate any pupil sees). */
  arrowCrate: boolean;
  /** White bomb flash, 0 to 1 (already off with reduced motion). */
  bombWhite: number;
  /** A red edge glow after a hit, 0 to 1. */
  hurt: number;
  /** Seconds since the plane limped (null: not limping). */
  limp: number | null;
}

export { star };
