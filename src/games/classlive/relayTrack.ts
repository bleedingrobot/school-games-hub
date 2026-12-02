/**
 * Toon Flap Relay's big screen race track (docs/RELAY-PLAN.md, "Big screen track", 2 Dec 2026 NZ). One canvas for the
 * whole race: the painted sky course, one sky lane a team, each team's bird flying from the start pole to its nest, the
 * perks and troubles waiting on each lane, and the fun bits (sparkle trails, a crown for the leader, dizzy stars on a
 * bump, confetti at the nest). It replaced one full Toon Flap copy a team, which made the big screen lag.
 *
 * Everything here is drawn from plain numbers each frame (no React), so a slow school laptop only draws one picture.
 * Every painted picture has a drawn stand-in (James paints them; docs/relay-art/config.json).
 */
import { FX_WORDS, isTrouble, type Effect, type FxKind } from '../../../shared/classlive/relay';
import { painted } from './paintedArt';

type Ctx = CanvasRenderingContext2D;

const imgs = new Map<string, HTMLImageElement>();
function pic(src: string | null): HTMLImageElement | null {
  if (!src) return null;
  let img = imgs.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    imgs.set(src, img);
  }
  return img.complete && img.naturalWidth ? img : null;
}

export interface TrackTeam {
  /** TEAM_WORDS name ('Red') and colour. */
  name: string;
  colour: string;
  /** How far along, 0 (start) to 1 (nest). */
  frac: number;
  /** The bird's height in its lane, 0 (bottom) to 1 (top). */
  height: number;
  /** Climbing speed (Toon Flap units a step): a flap shows as a wing beat. */
  vy: number;
  flying: boolean;
  dizzy: boolean;
  atNest: boolean;
  leader: boolean;
  /** The flyer's name (only when names are shown). */
  flyer: string | null;
  /** Effects on the team, as fractions of the course. */
  effects: { id: number; kind: FxKind; f0: number; f1: number }[];
}

/** Lane layout shared with the DOM labels (fractions of the canvas). */
export const TRACK = { startX: 0.17, finishX: 0.86, top: 0.22, bottom: 0.96 } as const;

export const laneBox = (i: number, n: number, h: number) => {
  const top = TRACK.top * h;
  const lh = ((TRACK.bottom - TRACK.top) * h) / Math.max(1, n);
  return { y: top + i * lh, h: lh, mid: top + (i + 0.5) * lh };
};

interface Bit { x: number; y: number; vx: number; vy: number; life: number; max: number; colour: string; size: number; kind: 'spark' | 'confetti' | 'star' }

/** One per screen: remembers the smoothed birds, the sparkles and the clouds between frames. */
export class TrackPainter {
  private bits: Bit[] = [];
  private shown: number[] = [];
  private dizzyT: number[] = [];
  private nestT: number[] = [];
  private wasNest: boolean[] = [];
  private wasDizzy: boolean[] = [];
  private back: { key: string; cv: HTMLCanvasElement } | null = null;

  /** Call when a new race starts: the birds go back to the start pole. */
  reset() {
    this.bits = [];
    this.shown = [];
    this.dizzyT = [];
    this.nestT = [];
    this.wasNest = [];
    this.wasDizzy = [];
  }

  draw(c: Ctx, w: number, h: number, time: number, dt: number, teams: TrackTeam[], reduced: boolean) {
    const n = teams.length;
    this.drawBack(c, w, h, time, reduced);
    const x0 = TRACK.startX * w, x1 = TRACK.finishX * w;
    const xOf = (f: number) => x0 + Math.max(0, Math.min(1, f)) * (x1 - x0);

    // Distance posts at a quarter, half and three quarters.
    const top = TRACK.top * h, bottom = TRACK.bottom * h;
    c.save();
    c.setLineDash([6, 10]);
    c.lineWidth = 2;
    c.strokeStyle = 'rgba(255,255,255,0.55)';
    for (const f of [0.25, 0.5, 0.75]) {
      const x = xOf(f);
      c.beginPath();
      c.moveTo(x, top - 6);
      c.lineTo(x, bottom);
      c.stroke();
    }
    c.restore();
    c.font = `900 ${Math.round(Math.max(12, h * 0.022))}px system-ui, sans-serif`;
    c.textAlign = 'center';
    c.fillStyle = 'rgba(255,255,255,0.9)';
    c.strokeStyle = 'rgba(15,23,42,0.5)';
    c.lineWidth = 3;
    for (const [f, t] of [[0.25, '¼'], [0.5, '½'], [0.75, '¾']] as const) {
      c.strokeText(t, xOf(f), top - 10);
      c.fillText(t, xOf(f), top - 10);
    }

    // The lanes: a soft ribbon each, the team's colour trailing behind its bird.
    teams.forEach((tm, i) => {
      const L = laneBox(i, n, h);
      const pad = Math.min(8, L.h * 0.08);
      const ry = L.y + pad, rh = L.h - pad * 2;
      const r = Math.min(rh / 2, 26);
      c.fillStyle = 'rgba(255,255,255,0.18)';
      round(c, x0 - r, ry, x1 - x0 + r * 2, rh, r);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.45)';
      c.lineWidth = 2;
      c.stroke();
      // The trail so far.
      const target = tm.frac;
      const prev = this.shown[i] ?? target;
      const shown = reduced || Math.abs(target - prev) > 0.25 ? target : prev + (target - prev) * Math.min(1, dt * 6);
      this.shown[i] = shown;
      const bx = xOf(shown);
      if (bx > x0) {
        const g = c.createLinearGradient(x0, 0, bx, 0);
        g.addColorStop(0, hexA(tm.colour, 0.05));
        g.addColorStop(1, hexA(tm.colour, 0.6));
        c.fillStyle = g;
        round(c, x0 - r, ry, bx - x0 + r, rh, r);
        c.fill();
      }
      // The middle line.
      c.save();
      c.setLineDash([14, 12]);
      c.lineDashOffset = reduced ? 0 : -time * 40;
      c.strokeStyle = 'rgba(255,255,255,0.6)';
      c.lineWidth = Math.max(2, rh * 0.03);
      c.beginPath();
      c.moveTo(Math.max(bx, x0), L.mid);
      c.lineTo(x1, L.mid);
      c.stroke();
      c.restore();
      // Perks and troubles waiting ahead on the lane.
      for (const e of tm.effects) {
        if (e.f0 <= shown || e.kind === 'clear') continue;
        const ex = xOf(e.f0);
        const s = Math.min(rh * 0.5, 54);
        const bob = reduced ? 0 : Math.sin(time * 3 + e.id) * s * 0.08;
        c.fillStyle = isTrouble(e.kind) ? 'rgba(220,38,38,0.9)' : 'rgba(22,163,74,0.9)';
        c.beginPath();
        c.arc(ex, L.mid + bob, s * 0.55, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#fff';
        c.lineWidth = 3;
        c.stroke();
        icon(c, e.kind, ex, L.mid + bob, s * 0.82);
      }
    });

    // The finish: a chequered line and a nest at the end of each lane.
    const fw = Math.max(10, w * 0.009);
    const cells = Math.ceil((bottom - top) / fw);
    for (let k = 0; k < cells; k++) {
      for (let j = 0; j < 2; j++) {
        c.fillStyle = (k + j) % 2 ? '#111827' : '#ffffff';
        c.fillRect(x1 + j * fw / 2 - fw / 2, top + k * fw, fw / 2, Math.min(fw, bottom - top - k * fw));
      }
    }
    const nest = pic(painted('relay', 'nest'));
    teams.forEach((tm, i) => {
      const L = laneBox(i, n, h);
      const s = Math.min(L.h * 0.95, w * 0.085);
      const nx = x1 + fw + s * 0.55, ny = L.mid + s * 0.12;
      const glow = this.nestT[i] !== undefined ? Math.max(0, 1 - (time - this.nestT[i]) / 2.5) : 0;
      if (tm.atNest || glow > 0) {
        const g = c.createRadialGradient(nx, ny, 0, nx, ny, s * 0.9);
        g.addColorStop(0, `rgba(253,224,71,${0.65 * Math.max(glow, tm.atNest ? 0.6 : 0)})`);
        g.addColorStop(1, 'rgba(253,224,71,0)');
        c.fillStyle = g;
        c.fillRect(nx - s, ny - s, s * 2, s * 2);
      }
      if (nest) drawFit(c, nest, nx, ny, s * 0.9);
      else {
        c.font = `${Math.round(s * 0.7)}px system-ui, sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('🪺', nx, ny);
        c.textBaseline = 'alphabetic';
      }
    });

    // The birds (sparkles behind them first).
    const pos: { x: number; y: number; s: number }[] = [];
    teams.forEach((tm, i) => {
      const L = laneBox(i, n, h);
      const shown = this.shown[i] ?? tm.frac;
      const size = Math.min(L.h * 0.62, w * 0.075, 150);
      let bx = xOf(shown);
      let by = L.mid + (0.5 - tm.height) * (L.h - size) * 0.8;
      if (tm.atNest) {
        bx = x1 + Math.max(10, w * 0.009) + Math.min(L.h * 0.95, w * 0.085) * 0.55;
        by = L.mid - size * 0.12 - (reduced ? 0 : Math.abs(Math.sin(time * 5 + i)) * size * 0.18);
      } else if (!tm.flying && !reduced) by += Math.sin(time * 2.4 + i * 1.3) * size * 0.08;
      if (!this.wasNest[i] && tm.atNest) {
        this.nestT[i] = time;
        if (!reduced) this.burst(bx, by, tm.colour, size, 'confetti', 46);
      }
      this.wasNest[i] = tm.atNest;
      if (tm.dizzy && !this.wasDizzy[i]) this.dizzyT[i] = time;
      this.wasDizzy[i] = tm.dizzy;
      if (tm.flying && !reduced && Math.random() < dt * 22) {
        this.bits.push({ x: bx - size * 0.35, y: by + (Math.random() - 0.5) * size * 0.3, vx: -40 - Math.random() * 40, vy: (Math.random() - 0.5) * 30, life: 0, max: 0.7 + Math.random() * 0.4, colour: Math.random() < 0.5 ? tm.colour : '#fff7ae', size: size * (0.06 + Math.random() * 0.06), kind: 'spark' });
      }
      pos[i] = { x: bx, y: by, s: size };
    });
    this.drawBits(c, dt);
    teams.forEach((tm, i) => this.drawBird(c, tm, i, pos[i].x, pos[i].y, pos[i].s, time, reduced));
  }

  private drawBird(c: Ctx, tm: TrackTeam, i: number, x: number, y: number, size: number, time: number, reduced: boolean) {
    const active = (k: FxKind) => tm.effects.some((e) => e.kind === k && (this.shown[i] ?? 0) >= e.f0 && (this.shown[i] ?? 0) <= e.f1);
    const mini = active('mini');
    const s = size * (mini ? 0.65 : 1);
    // Tailwind: speed lines; wind: swirls.
    if (active('tailwind') && !reduced) {
      c.strokeStyle = 'rgba(255,255,255,0.9)';
      c.lineWidth = Math.max(2, s * 0.04);
      c.lineCap = 'round';
      for (let k = 0; k < 5; k++) {
        const yy = y + (k - 2) * s * 0.16;
        const len = s * (0.5 + ((time * 3 + k * 0.37) % 1) * 0.6);
        c.beginPath();
        c.moveTo(x - s * 0.55, yy);
        c.lineTo(x - s * 0.55 - len, yy);
        c.stroke();
      }
    }
    if (active('wind') && !reduced) {
      c.strokeStyle = 'rgba(226,232,240,0.85)';
      c.lineWidth = Math.max(2, s * 0.035);
      for (let k = 0; k < 3; k++) {
        const a = time * 4 + k * 2.1;
        c.beginPath();
        c.arc(x + Math.cos(a) * s * 0.6, y + Math.sin(a) * s * 0.45, s * 0.18, a, a + Math.PI * 1.3);
        c.stroke();
      }
    }
    // The leader's glow.
    if (tm.leader && !tm.atNest) {
      const g = c.createRadialGradient(x, y, s * 0.2, x, y, s * 0.95);
      g.addColorStop(0, 'rgba(255,240,150,0.55)');
      g.addColorStop(1, 'rgba(255,240,150,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, s * 0.95, 0, Math.PI * 2);
      c.fill();
    }
    // The bird: tilts with its climb, squashes on each wing beat.
    const tilt = tm.atNest ? 0 : Math.max(-0.45, Math.min(0.45, -tm.vy * 0.12));
    const beat = tm.flying && !reduced ? 1 + Math.max(0, tm.vy) * 0.03 * Math.sin(time * 30) : 1;
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.scale(1, beat);
    if (active('ghost')) c.globalAlpha = 0.55;
    const img = pic(painted('relay', `bird-${tm.name.toLowerCase()}`));
    if (img) drawFit(c, img, 0, 0, s);
    else drawnBird(c, s, tm.colour, time, reduced);
    c.restore();
    c.globalAlpha = 1;
    // Shield bubble.
    if (active('shield')) {
      c.strokeStyle = 'rgba(125,211,252,0.95)';
      c.fillStyle = 'rgba(186,230,253,0.25)';
      c.lineWidth = Math.max(2, s * 0.05);
      c.beginPath();
      c.arc(x, y, s * (0.62 + (reduced ? 0 : Math.sin(time * 6) * 0.03)), 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    // Fog: grey puffs round the bird.
    if (active('fog')) {
      c.fillStyle = 'rgba(226,232,240,0.75)';
      for (let k = 0; k < 5; k++) {
        const a = k * 1.25 + (reduced ? 0 : time * 0.6);
        c.beginPath();
        c.arc(x + Math.cos(a) * s * 0.45, y + Math.sin(a) * s * 0.3, s * 0.3, 0, Math.PI * 2);
        c.fill();
      }
    }
    // Dizzy stars after a bump.
    const dz = this.dizzyT[i];
    if (tm.dizzy || (dz !== undefined && time - dz < 1.2)) {
      c.font = `${Math.round(s * 0.24)}px system-ui, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (let k = 0; k < 3; k++) {
        const a = (reduced ? 0 : time * 5) + (k * Math.PI * 2) / 3;
        c.fillText('⭐', x + Math.cos(a) * s * 0.42, y - s * 0.5 + Math.sin(a) * s * 0.12);
      }
      c.textBaseline = 'alphabetic';
    }
    // The leader's crown.
    if (tm.leader) {
      c.font = `${Math.round(s * 0.34)}px system-ui, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('👑', x + s * 0.05, y - s * 0.6 - (reduced ? 0 : Math.abs(Math.sin(time * 3)) * s * 0.06));
      c.textBaseline = 'alphabetic';
    }
    // Perks and troubles on the bird right now.
    const on = tm.effects.filter((e) => e.kind !== 'clear' && (this.shown[i] ?? 0) >= e.f0 && (this.shown[i] ?? 0) <= e.f1);
    on.slice(-3).forEach((e, k) => {
      const ix = x + s * 0.55 + k * s * 0.3, iy = y + s * 0.42;
      c.fillStyle = isTrouble(e.kind) ? 'rgba(220,38,38,0.92)' : 'rgba(22,163,74,0.92)';
      c.beginPath();
      c.arc(ix, iy, s * 0.15, 0, Math.PI * 2);
      c.fill();
      icon(c, e.kind, ix, iy, s * 0.24);
    });
    // The flyer's name under the bird.
    if (tm.flyer && !tm.atNest) {
      const fs = Math.round(Math.max(13, Math.min(26, s * 0.2)));
      c.font = `800 ${fs}px system-ui, sans-serif`;
      c.textAlign = 'center';
      const tw = c.measureText(tm.flyer).width + fs;
      const ty = y + s * 0.5 + fs * 0.2;
      c.fillStyle = 'rgba(15,23,42,0.72)';
      round(c, x - tw / 2, ty, tw, fs * 1.45, fs * 0.72);
      c.fill();
      c.fillStyle = '#fff';
      c.fillText(tm.flyer, x, ty + fs * 1.08);
    }
  }

  private burst(x: number, y: number, colour: string, size: number, kind: Bit['kind'], count: number) {
    const cols = [colour, '#fde047', '#ffffff', '#f472b6', '#60a5fa'];
    for (let k = 0; k < count; k++) {
      const a = Math.random() * Math.PI * 2, sp = 120 + Math.random() * 260;
      this.bits.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 160, life: 0, max: 1.4 + Math.random() * 0.8, colour: cols[k % cols.length], size: size * (0.05 + Math.random() * 0.05), kind });
    }
  }

  private drawBits(c: Ctx, dt: number) {
    const keep: Bit[] = [];
    for (const b of this.bits) {
      b.life += dt;
      if (b.life >= b.max) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.kind === 'confetti') b.vy += 380 * dt;
      const a = 1 - b.life / b.max;
      c.globalAlpha = a;
      c.fillStyle = b.colour;
      if (b.kind === 'confetti') {
        c.save();
        c.translate(b.x, b.y);
        c.rotate(b.life * 9 + b.x);
        c.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
        c.restore();
      } else {
        c.beginPath();
        c.arc(b.x, b.y, b.size * (0.5 + a * 0.5), 0, Math.PI * 2);
        c.fill();
      }
      keep.push(b);
    }
    c.globalAlpha = 1;
    this.bits = keep.length > 400 ? keep.slice(-400) : keep;
  }

  /** The painted sky course (cover-fitted once a size), with clouds drifting past. */
  private drawBack(c: Ctx, w: number, h: number, time: number, reduced: boolean) {
    const img = pic(painted('relay', 'race-wide')) ?? pic(painted('relay', 'back'));
    const key = `${w}x${h}:${img?.src ?? ''}`;
    if (!this.back || this.back.key !== key) {
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(w));
      cv.height = Math.max(1, Math.round(h));
      const b = cv.getContext('2d');
      if (b) {
        if (img) {
          const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
          const iw = img.naturalWidth * k, ih = img.naturalHeight * k;
          b.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
        } else {
          const g = b.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, '#38bdf8');
          g.addColorStop(0.7, '#bae6fd');
          g.addColorStop(1, '#86efac');
          b.fillStyle = g;
          b.fillRect(0, 0, w, h);
          b.fillStyle = '#4ade80';
          b.beginPath();
          b.moveTo(0, h);
          for (let x = 0; x <= w; x += w / 8) b.quadraticCurveTo(x + w / 16, h * 0.86, x + w / 8, h * 0.94);
          b.lineTo(w, h);
          b.fill();
        }
        // A soft wash so the lanes and names read on any painting.
        b.fillStyle = 'rgba(255,255,255,0.08)';
        b.fillRect(0, 0, w, h);
      }
      // Only keep it once the painting has loaded (or there is none).
      this.back = img || !painted('relay', 'race-wide') ? { key, cv } : null;
      if (!this.back) { c.drawImage(cv, 0, 0, w, h); return this.clouds(c, w, h, time, reduced); }
    }
    c.drawImage(this.back.cv, 0, 0, w, h);
    this.clouds(c, w, h, time, reduced);
  }

  private clouds(c: Ctx, w: number, h: number, time: number, reduced: boolean) {
    const cloud = pic(painted('relay', 'cloud'));
    for (let k = 0; k < 4; k++) {
      const speed = 10 + k * 7;
      const cw = w * (0.12 + (k % 3) * 0.04);
      const span = w + cw * 2;
      const x = (((reduced ? k * 300 : time * speed + k * span * 0.29) % span) + span) % span;
      const cx = w + cw - x, cy = h * (0.18 + ((k * 0.23) % 0.7));
      c.globalAlpha = 0.55;
      if (cloud) drawFit(c, cloud, cx, cy, cw);
      else {
        c.fillStyle = '#ffffff';
        for (const [dx, dy, r] of [[-0.25, 0.05, 0.22], [0, -0.06, 0.3], [0.27, 0.04, 0.2]]) {
          c.beginPath();
          c.arc(cx + dx * cw, cy + dy * cw, r * cw * 0.6, 0, Math.PI * 2);
          c.fill();
        }
      }
    }
    c.globalAlpha = 1;
  }
}

/** Effects as fractions of the course, for TrackTeam. */
export const fxFrac = (effects: readonly Omit<Effect, 'by'>[], nestX: number) =>
  effects.map((e) => ({ id: e.id, kind: e.kind, f0: e.x0 / nestX, f1: e.x1 / nestX }));

function drawFit(c: Ctx, img: HTMLImageElement, x: number, y: number, size: number) {
  const k = size / Math.max(img.naturalWidth, img.naturalHeight);
  const iw = img.naturalWidth * k, ih = img.naturalHeight * k;
  c.drawImage(img, x - iw / 2, y - ih / 2, iw, ih);
}

function icon(c: Ctx, kind: FxKind, x: number, y: number, size: number) {
  const img = pic(painted('relay', `fx-${kind}`));
  if (img) drawFit(c, img, x, y, size);
  else {
    c.font = `${Math.round(size * 0.6)}px system-ui, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(FX_WORDS[kind].emoji, x, y);
    c.textBaseline = 'alphabetic';
  }
}

/** The stand-in bird until the team birds are painted: a round body, a beating wing, an eye and a beak. */
function drawnBird(c: Ctx, s: number, colour: string, time: number, reduced: boolean) {
  const r = s * 0.36;
  c.fillStyle = colour;
  c.strokeStyle = '#fff';
  c.lineWidth = Math.max(2, s * 0.04);
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  const flap = reduced ? 0 : Math.sin(time * 14) * 0.6;
  c.save();
  c.translate(-r * 0.15, -r * 0.05);
  c.rotate(-0.4 + flap);
  c.fillStyle = 'rgba(255,255,255,0.75)';
  c.beginPath();
  c.ellipse(-r * 0.35, -r * 0.2, r * 0.55, r * 0.28, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(r * 0.4, -r * 0.25, r * 0.26, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#111827';
  c.beginPath();
  c.arc(r * 0.48, -r * 0.25, r * 0.12, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#f59e0b';
  c.beginPath();
  c.moveTo(r * 0.85, -r * 0.05);
  c.lineTo(r * 1.3, r * 0.08);
  c.lineTo(r * 0.85, r * 0.22);
  c.closePath();
  c.fill();
}

function round(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath();
  c.moveTo(x + rr, y);
  c.arcTo(x + w, y, x + w, y + h, rr);
  c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr);
  c.arcTo(x, y, x + w, y, rr);
  c.closePath();
}

function hexA(hex: string, a: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const v = parseInt(m[1], 16);
  return `rgba(${(v >> 16) & 255},${(v >> 8) & 255},${v & 255},${a})`;
}
