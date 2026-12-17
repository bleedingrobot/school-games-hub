/**
 * The cave on a canvas (docs/DEEPGLOW-PLAN.md section 6): an isometric camera that follows the hero, the map edge to edge at
 * any window shape, wyrdloom's depth sort (south draws over north; walls over actors on the same row), lantern darkness (a dark
 * layer with a soft cut-out round the hero, tiles the hero has seen stay dimly lit and found rooms light up), glow-worm dots,
 * and taps turned back into tiles (iso.ts screenToTile + the camera). It draws a `View` the play screen builds from the run each
 * frame, so it never changes the rules.
 */
import { screenToTile, TILE_H, TILE_W, tileToScreen } from '../../../shared/deepglow/iso';
import type { DungeonMap } from '../../../shared/deepglow/procgen';
import { glow, OUTLINE, sparkle, TAU, type Pose } from './drawKit';
import type { Fx, ToScreen } from './effects';
import { drawGroundItem, type RarityName } from './items';
import { BOSS_SIZE, drawBoss, drawChest, drawCritter, drawHero } from './sprites';
import { drawDoor, drawFloor, drawGlowWorms, drawStairs, drawBackdrop, drawVoid, drawWall, WALL_HEIGHT } from './tiles';

export interface ViewActor {
  id: number;
  kind: string;
  x: number;
  y: number;
  alive: boolean;
  awake: boolean;
  hurt: number;
  facing: number;
  moving: boolean;
  stunned: boolean;
  slowed: boolean;
  /** 0..1 while winding up a hit (it leans in and a ring shows). */
  windup: number;
  /** Rattle-bones lying down. */
  down?: boolean;
}

/** Something about to land: a ring on the floor that fills up (boss moves, hopper jumps, falling rocks). */
export interface ViewRing {
  x: number;
  y: number;
  r: number;
  /** 0 just shown .. 1 about to land. */
  k: number;
  colour: string;
}

export interface View {
  map: DungeonMap;
  cave: number;
  stairs: { tx: number; ty: number };
  stairsShown: boolean;
  chests: ReadonlyArray<{ tx: number; ty: number }>;
  chestsOpen: readonly boolean[];
  doors: ReadonlyArray<{ tx: number; ty: number }>;
  doorsOpen: readonly boolean[];
  doorTries: readonly number[];
  revealed: readonly boolean[];
  /**
   * `attack` is 1 at a swing (or cast) and falls to 0; `aim` is where that swing went (tiles). `hurtFrom` is where the last
   * hit on the hero came from, so the hero is knocked back from it (looks only).
   */
  hero: {
    id: string; x: number; y: number; facing: number; moving: boolean; attack: number; hurt: number; alpha: number;
    aim?: { x: number; y: number } | null; hurtFrom?: { x: number; y: number } | null;
  };
  critters: readonly ViewActor[];
  boss: (ViewActor & { phase: number; under: boolean }) | null;
  /** Enemy pebbles and shards (round, dark outline), the mage's ice bolts (long pale) and imp fire spots. */
  shots: ReadonlyArray<{ x: number; y: number; kind: 'pebble' | 'shard' }>;
  /** `tx`, `ty`: which way the bolt flies (a unit step in tiles), for its tail. */
  bolts: ReadonlyArray<{ x: number; y: number; tx?: number; ty?: number }>;
  fires: ReadonlyArray<{ x: number; y: number; r: number; k: number }>;
  rings: readonly ViewRing[];
  /** The critter the hero is fighting. */
  target: { x: number; y: number } | null;
  /** Where a tap sent the hero (a ring that fades). */
  tapMark: { tx: number; ty: number; age: number } | null;
  /** Loot just found, shown on the floor for a moment (wyrdloom's ground item). */
  drops: ReadonlyArray<{ x: number; y: number; name: string; rarity: RarityName; age: number }>;
  lanternR: number;
  /** Arrows/bounces for the guide: a hand over this tile. */
  point: { tx: number; ty: number } | null;
}

/** What a tap hit: a critter, the boss, a chest, a door, the stairs, or a floor tile. The tile is what the rules are sent. */
export interface TapHit {
  kind: 'critter' | 'boss' | 'chest' | 'door' | 'stairs' | 'tile';
  tx: number;
  ty: number;
  index?: number;
}

export interface Look {
  time: number;
  shakeX: number;
  shakeY: number;
  fx: Fx;
  /** 0..1 red edge after the hero is hurt. */
  hurt: number;
  /** 0..1 white flash (a boss slam, a right answer). */
  flash: number;
  reduced: boolean;
}

/** Actors are drawn this much bigger than wyrdloom's tile-sized placeholders, so a child can tap them. */
const ACTOR = 1.35;

/** How far each hero leans into a swing (iso pixels), and how much it tips (radians). The mage only leans a little to cast. */
const LUNGE: Record<string, { reach: number; tip: number; squash: number }> = {
  knight: { reach: 11, tip: 0.2, squash: 0.04 },
  mage: { reach: 4, tip: 0.1, squash: 0 },
  guardian: { reach: 14, tip: 0.12, squash: 0.08 },
};

/** A swing's shape over time: snaps forward in the first fifth, eases back over the rest (0..1, from `attack` 1 → 0). */
export function lungeCurve(attack: number): number {
  if (attack <= 0) return 0;
  const t = 1 - Math.min(1, attack);
  if (t < 0.2) return t / 0.2;
  const u = (t - 0.2) / 0.8;
  return 1 - u * u * (3 - 2 * u);
}

/** The unit screen direction from a to b (tile positions), or (0, 0). */
function screenDir(ax: number, ay: number, bx: number, by: number): { x: number; y: number } {
  const a = tileToScreen(ax, ay);
  const b = tileToScreen(bx, by);
  const dx = b.sx - a.sx;
  const dy = b.sy - a.sy;
  const d = Math.sqrt(dx * dx + dy * dy);
  return d > 0.001 ? { x: dx / d, y: dy / d } : { x: 0, y: 0 };
}

export class Scene {
  w = 1;
  h = 1;
  dpr = 1;
  /** Screen pixels to one iso pixel. */
  z = 1;
  camX = 0;
  camY = 0;
  private camReady = false;
  private dark: HTMLCanvasElement | null = null;
  private darkCtx: CanvasRenderingContext2D | null = null;
  /** Tiles the lantern has shown (they stay dimly lit). */
  readonly seen: Uint8Array;

  constructor(readonly map: DungeonMap) {
    this.seen = new Uint8Array(map.w * map.h);
  }

  resize(w: number, h: number, dpr: number): void {
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    // About 9 tiles across a phone, 12 to 14 across a laptop: big enough to tap, small enough to see a room.
    const across = Math.max(5.5, Math.min(14, w / 100));
    this.z = Math.max(0.85, Math.min(1.9, w / (TILE_W * across), (h / (TILE_H * 9))));
    if (typeof document !== 'undefined') {
      this.dark ??= document.createElement('canvas');
      this.dark.width = Math.max(1, Math.round(w * dpr));
      this.dark.height = Math.max(1, Math.round(h * dpr));
      this.darkCtx = this.dark.getContext('2d');
    }
  }

  /** Where the camera looks, in world iso pixels (the hero sits a little below the middle, so more of what's ahead shows). */
  follow(x: number, y: number, dt: number, snap = false): void {
    const p = tileToScreen(x, y);
    const tx = p.sx;
    const ty = p.sy - 14;
    if (!this.camReady || snap) {
      this.camX = tx;
      this.camY = ty;
      this.camReady = true;
      return;
    }
    const k = Math.min(1, dt * 7);
    this.camX += (tx - this.camX) * k;
    this.camY += (ty - this.camY) * k;
  }

  sx(wx: number): number {
    return (wx - this.camX) * this.z + this.w / 2;
  }
  sy(wy: number): number {
    return (wy - this.camY) * this.z + this.h / 2;
  }
  /** A tile (or float position) to screen pixels. */
  toScreen(tx: number, ty: number): { x: number; y: number } {
    const p = tileToScreen(tx, ty);
    return { x: this.sx(p.sx), y: this.sy(p.sy) };
  }
  /** Screen pixels (relative to the canvas) to the nearest tile. */
  toTile(px: number, py: number): { tx: number; ty: number } {
    const wx = (px - this.w / 2) / this.z + this.camX;
    const wy = (py - this.h / 2) / this.z + this.camY;
    const t = screenToTile(wx, wy);
    return { tx: Math.round(t.tx), ty: Math.round(t.ty) };
  }
  /** For the effects: world iso pixels to screen. */
  get view(): ToScreen {
    return { x: (wx) => this.sx(wx), y: (wy) => this.sy(wy), z: this.z };
  }

  /** What's under a tap: sprites first (their bodies stand up above their tile), then the floor tile. */
  hit(v: View, px: number, py: number): TapHit {
    const z = this.z;
    let best: TapHit | null = null;
    let bestD = Infinity;
    const consider = (hit: TapHit, x: number, y: number, halfW: number, height: number) => {
      const p = this.toScreen(x, y);
      if (px < p.x - halfW * z || px > p.x + halfW * z || py > p.y + 10 * z || py < p.y - height * z) return;
      const d = Math.abs(px - p.x) + Math.abs(py - (p.y - (height * z) / 2)) * 0.6;
      if (d < bestD) {
        bestD = d;
        best = hit;
      }
    };
    v.critters.forEach((c, i) => {
      if (c.alive) consider({ kind: 'critter', tx: Math.round(c.x), ty: Math.round(c.y), index: i }, c.x, c.y, 22 * ACTOR, 44 * ACTOR);
    });
    if (v.boss && v.boss.alive && !v.boss.under) {
      const s = BOSS_SIZE[v.boss.kind] ?? 2;
      consider({ kind: 'boss', tx: Math.round(v.boss.x), ty: Math.round(v.boss.y) }, v.boss.x, v.boss.y, 26 * s * ACTOR, 50 * s * ACTOR);
    }
    if (best) return best;
    v.chests.forEach((c, i) => {
      if (!v.chestsOpen[i]) consider({ kind: 'chest', tx: c.tx, ty: c.ty, index: i }, c.tx, c.ty, 22 * ACTOR, 36 * ACTOR);
    });
    v.doors.forEach((d, i) => {
      if (!v.doorsOpen[i]) consider({ kind: 'door', tx: d.tx, ty: d.ty, index: i }, d.tx, d.ty, 28, WALL_HEIGHT * 1.3);
    });
    if (best) return best;
    const t = this.toTile(px, py);
    if (v.stairsShown && t.tx === v.stairs.tx && t.ty === v.stairs.ty) return { kind: 'stairs', ...t };
    return { kind: 'tile', ...t };
  }

  private isWall(tx: number, ty: number): boolean {
    const m = this.map;
    if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return true;
    return m.tiles[ty * m.w + tx] === 0;
  }
  /** Wyrdloom's isExposedWall: a wall with a floor beside it (the rest is never seen). */
  private exposed(tx: number, ty: number): boolean {
    return !this.isWall(tx + 1, ty) || !this.isWall(tx - 1, ty) || !this.isWall(tx, ty + 1) || !this.isWall(tx, ty - 1)
      || !this.isWall(tx + 1, ty + 1) || !this.isWall(tx - 1, ty - 1) || !this.isWall(tx + 1, ty - 1) || !this.isWall(tx - 1, ty + 1);
  }

  /** The tiles on screen (with a margin for tall walls). */
  private bounds(): { x0: number; x1: number; y0: number; y1: number } {
    const pad = 2;
    const corners = [this.toTile(0, -WALL_HEIGHT * this.z * 2), this.toTile(this.w, -WALL_HEIGHT * this.z * 2), this.toTile(0, this.h + 40), this.toTile(this.w, this.h + 40)];
    const xs = corners.map((c) => c.tx);
    const ys = corners.map((c) => c.ty);
    return {
      x0: Math.max(0, Math.min(...xs) - pad), x1: Math.min(this.map.w - 1, Math.max(...xs) + pad),
      y0: Math.max(0, Math.min(...ys) - pad), y1: Math.min(this.map.h - 1, Math.max(...ys) + pad),
    };
  }

  /** Marks what the lantern shows. */
  private light(v: View): void {
    const r = v.lanternR * 0.85;
    const r2 = r * r;
    const m = this.map;
    for (let ty = Math.max(0, Math.floor(v.hero.y - r)); ty <= Math.min(m.h - 1, Math.ceil(v.hero.y + r)); ty++) {
      for (let tx = Math.max(0, Math.floor(v.hero.x - r)); tx <= Math.min(m.w - 1, Math.ceil(v.hero.x + r)); tx++) {
        const dx = tx - v.hero.x;
        const dy = ty - v.hero.y;
        if (dx * dx + dy * dy <= r2) this.seen[ty * m.w + tx] = 1;
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, v: View, look: Look): void {
    const { time, fx } = look;
    const z = this.z;
    this.light(v);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    drawVoid(ctx, this.w, this.h, v.cave);
    ctx.save();
    ctx.translate(look.shakeX, look.shakeY);
    const b = this.bounds();
    const m = this.map;
    const inRoom = (tx: number, ty: number): number => {
      for (let i = 0; i < m.rooms.length; i++) {
        const r = m.rooms[i];
        if (tx >= r.x && ty >= r.y && tx < r.x + r.w && ty < r.y + r.h) return i;
      }
      return -1;
    };

    // 1. The floor.
    for (let ty = b.y0; ty <= b.y1; ty++) {
      for (let tx = b.x0; tx <= b.x1; tx++) {
        if (this.isWall(tx, ty)) continue;
        const p = this.toScreen(tx, ty);
        if (p.x < -TILE_W * z || p.x > this.w + TILE_W * z || p.y < -TILE_H * z || p.y > this.h + TILE_H * z * 2) continue;
        drawFloor(ctx, p.x, p.y, z, v.cave, tx, ty);
      }
    }

    // 2. Things flat on the floor: the stairs, fire spots, warning rings, the tap mark, the target ring.
    const sp = this.toScreen(v.stairs.tx, v.stairs.ty);
    drawStairs(ctx, sp.x, sp.y, z, time, v.stairsShown);
    for (const f of v.fires) {
      const p = this.toScreen(f.x, f.y);
      ctx.save();
      ctx.globalAlpha = 0.5 + 0.5 * (1 - f.k);
      glow(ctx, p.x, p.y, f.r * TILE_W * z * 0.8, 'rgba(255, 120, 30, 0.8)');
      ctx.fillStyle = `rgba(255, 210, 90, ${0.6 * (1 - f.k)})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, f.r * TILE_W * 0.45 * z, f.r * TILE_H * 0.45 * z, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    for (const r of v.rings) {
      const p = this.toScreen(r.x, r.y);
      const rx = r.r * (TILE_W / 2) * z * 1.41;
      const ry = r.r * (TILE_H / 2) * z * 1.41;
      ctx.save();
      ctx.strokeStyle = r.colour;
      ctx.fillStyle = r.colour;
      ctx.lineWidth = Math.max(2, 3 * z);
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, rx, ry, 0, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = 0.18 + 0.3 * r.k;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, rx * r.k, ry * r.k, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    if (v.tapMark && v.tapMark.age < 0.8) {
      const p = this.toScreen(v.tapMark.tx, v.tapMark.ty);
      const k = v.tapMark.age / 0.8;
      ctx.save();
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(2, 3 * z);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, (12 + 14 * k) * z, (6 + 7 * k) * z, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    if (v.target) {
      const p = this.toScreen(v.target.x, v.target.y);
      ctx.save();
      ctx.strokeStyle = '#ff6a8a';
      ctx.lineWidth = Math.max(2, 2.5 * z);
      ctx.setLineDash([6 * z, 5 * z]);
      ctx.lineDashOffset = -time * 30;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 20 * z, 10 * z, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    fx.drawFloor(ctx, this.view);

    // 3. Everything that stands up, sorted by depth (wyrdloom depthFor: south over north; a wall over actors on its row).
    type Thing = { d: number; draw: () => void };
    const things: Thing[] = [];
    const hx = v.hero.x;
    const hy = v.hero.y;
    for (let ty = b.y0; ty <= b.y1; ty++) {
      for (let tx = b.x0; tx <= b.x1; tx++) {
        if (!this.isWall(tx, ty) || !this.exposed(tx, ty)) continue;
        const p = this.toScreen(tx, ty);
        if (p.x < -TILE_W * z || p.x > this.w + TILE_W * z || p.y < -TILE_H * z || p.y > this.h + WALL_HEIGHT * z * 2) continue;
        // A wall in front of the hero (or a critter near the hero) goes see-through, so nobody is ever hidden.
        const ahead = tx + ty - (hx + hy);
        const across = Math.abs(tx - ty - (hx - hy));
        const front = ahead > 0 && ahead < 4 && across < 2.6;
        // A wall with floor just north of it would hide that floor: it is drawn as a low wall (a ledge), so rooms stay open to see.
        const low = !this.isWall(tx - 1, ty) || !this.isWall(tx, ty - 1) || !this.isWall(tx - 1, ty - 1);
        things.push({ d: tx + ty + 0.7, draw: () => drawWall(ctx, p.x, p.y, z, v.cave, tx, ty, front && !low ? 0.45 : 1, low) });
      }
    }
    v.doors.forEach((d, i) => {
      const p = this.toScreen(d.tx, d.ty);
      const across = this.isWall(d.tx, d.ty - 1) || this.isWall(d.tx, d.ty + 1);
      // An opened rune door leaves nothing behind: the way is simply clear.
      if (v.doorsOpen[i] === true) return;
      things.push({ d: d.tx + d.ty + 0.5, draw: () => drawDoor(ctx, p.x, p.y, z, time, v.doorsOpen[i] === true, across, v.doorTries[i] ?? 0) });
    });
    v.chests.forEach((c, i) => {
      const p = this.toScreen(c.tx, c.ty);
      things.push({ d: c.tx + c.ty, draw: () => drawChest(ctx, p.x, p.y, z * ACTOR, time + i, v.chestsOpen[i] === true) });
    });
    for (const c of v.critters) {
      if (!c.alive) continue;
      const p = this.toScreen(c.x, c.y);
      things.push({
        d: c.x + c.y,
        draw: () => {
          if (c.windup > 0) {
            ctx.save();
            ctx.globalAlpha = 0.35 + 0.5 * c.windup;
            ctx.strokeStyle = '#ff5a5a';
            ctx.lineWidth = Math.max(2, 2.5 * z);
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, 16 * z, 8 * z, 0, 0, TAU);
            ctx.stroke();
            ctx.restore();
          }
          const lean = c.windup > 0 ? Math.sin(c.windup * Math.PI) * 4 * z * c.facing : 0;
          drawCritter(ctx, c.kind, p.x + lean, p.y + (c.down ? 6 * z : 0), z * ACTOR * (c.down ? 0.8 : 1), {
            time, facing: c.facing, awake: c.awake, hurt: c.hurt, moving: c.moving, seed: c.id, stunned: c.stunned, slowed: c.slowed, alpha: c.down ? 0.6 : 1,
            pose: this.hitPose(v, c.x, c.y, c.hurt, 8, look.reduced) ?? (c.moving && !look.reduced ? { dy: -Math.abs(Math.sin(time * 10 + c.id)) * 2.5 * z, sx: 1 + Math.sin(time * 20 + c.id) * 0.03, sy: 1 - Math.sin(time * 20 + c.id) * 0.03 } : undefined),
          });
        },
      });
    }
    if (v.boss && v.boss.alive) {
      const bo = v.boss;
      const p = this.toScreen(bo.x, bo.y);
      const pose = this.hitPose(v, bo.x, bo.y, bo.hurt, 4, look.reduced);
      things.push({ d: bo.x + bo.y, draw: () => drawBoss(ctx, bo.kind, p.x, p.y, z * ACTOR, { time, facing: bo.facing, hurt: bo.hurt, stunned: bo.stunned, phase: bo.phase, under: bo.under, moving: bo.moving, pose }) });
    }
    {
      const p = this.toScreen(hx, hy);
      const pose = this.heroPose(v, look.reduced, time);
      things.push({ d: hx + hy + 0.01, draw: () => drawHero(ctx, v.hero.id, p.x, p.y, z * ACTOR, { time, facing: v.hero.facing, moving: v.hero.moving, attack: v.hero.attack, hurt: v.hero.hurt, alpha: v.hero.alpha, pose }) });
    }
    for (const s of v.shots) {
      const p = this.toScreen(s.x, s.y);
      things.push({
        d: s.x + s.y,
        draw: () => {
          const r = 6 * z;
          ctx.save();
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, r, r * 0.5, 0, 0, TAU);
          ctx.fill();
          ctx.globalCompositeOperation = 'lighter';
          glow(ctx, p.x, p.y - 16 * z, 14 * z, s.kind === 'shard' ? 'rgba(160, 220, 255, 0.8)' : 'rgba(255, 220, 120, 0.8)');
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = s.kind === 'shard' ? '#bfe9ff' : '#ffcf5a';
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = Math.max(1.5, 2 * z);
          ctx.beginPath();
          ctx.arc(p.x, p.y - 16 * z, r, 0, TAU);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        },
      });
    }
    for (const bolt of v.bolts) {
      const p = this.toScreen(bolt.x, bolt.y);
      things.push({
        d: bolt.x + bolt.y,
        draw: () => {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          // A frosty tail behind the bolt, pointing back the way it came.
          const dir = bolt.tx !== undefined && bolt.ty !== undefined ? screenDir(0, 0, bolt.tx, bolt.ty) : { x: 0, y: 0 };
          const ang = Math.atan2(dir.y, dir.x);
          const by = p.y - 20 * z;
          if (dir.x || dir.y) {
            const g = ctx.createLinearGradient(p.x, by, p.x - dir.x * 46 * z, by - dir.y * 46 * z);
            g.addColorStop(0, 'rgba(190, 245, 255, 0.95)');
            g.addColorStop(1, 'rgba(120, 200, 255, 0)');
            ctx.strokeStyle = g;
            ctx.lineCap = 'round';
            ctx.lineWidth = 9 * z;
            ctx.beginPath();
            ctx.moveTo(p.x, by);
            ctx.lineTo(p.x - dir.x * 46 * z, by - dir.y * 46 * z);
            ctx.stroke();
          }
          glow(ctx, p.x, by, 22 * z, 'rgba(150, 230, 255, 0.95)');
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(p.x, by, 10 * z, 5 * z, ang, 0, TAU);
          ctx.fill();
          sparkle(ctx, p.x, by, 9 * z, '#dffaff');
          ctx.restore();
        },
      });
    }
    things.sort((a, c) => a.d - c.d);
    for (const t of things) t.draw();
    for (const d of v.drops) {
      const p = this.toScreen(d.x, d.y);
      drawGroundItem(ctx, d.name, d.rarity, p.x, p.y, z, d.age);
    }

    // 4. The darkness, with the lantern's light, seen tiles and found rooms cut out of it.
    const dc = this.darkCtx;
    if (dc && this.dark) {
      dc.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      dc.globalCompositeOperation = 'source-over';
      dc.clearRect(0, 0, this.w, this.h);
      dc.fillStyle = 'rgba(2, 4, 14, 0.94)';
      dc.fillRect(0, 0, this.w, this.h);
      drawBackdrop(dc, this.w, this.h, v.cave, this.camX, this.camY, 0.5);
      dc.globalCompositeOperation = 'destination-out';
      dc.translate(look.shakeX, look.shakeY);
      const seenPath = new Path2D();
      const roomPath = new Path2D();
      const hw = (TILE_W / 2) * z;
      const hh = (TILE_H / 2) * z;
      for (let ty = b.y0; ty <= b.y1; ty++) {
        for (let tx = b.x0; tx <= b.x1; tx++) {
          const room = inRoom(tx, ty);
          const lit = room >= 0 && v.revealed[room];
          const seen = this.seen[ty * m.w + tx] === 1;
          if (!lit && !seen) continue;
          const p = this.toScreen(tx, ty);
          const wall = this.isWall(tx, ty);
          const top = wall ? WALL_HEIGHT * z : 0;
          // A whole column (floor diamond, or a wall's faces and top), slightly fat so the cut-outs join without seams.
          const path = lit ? roomPath : seenPath;
          path.moveTo(p.x, p.y - hh - top - 1);
          path.lineTo(p.x + hw + 1, p.y - top);
          path.lineTo(p.x + hw + 1, p.y);
          path.lineTo(p.x, p.y + hh + 1);
          path.lineTo(p.x - hw - 1, p.y);
          path.lineTo(p.x - hw - 1, p.y - top);
          path.closePath();
        }
      }
      dc.fillStyle = 'rgba(0,0,0,0.5)';
      dc.fill(seenPath);
      dc.fillStyle = 'rgba(0,0,0,0.82)';
      dc.fill(roomPath);
      // The lantern: an oval (the floor is seen at an angle) that is fully clear in the middle.
      const hp = this.toScreen(hx, hy);
      const R = v.lanternR * (TILE_W / 2) * z * 1.25;
      const flicker = look.reduced ? 1 : 1 + Math.sin(time * 9) * 0.015 + Math.sin(time * 23) * 0.01;
      dc.save();
      dc.translate(hp.x, hp.y - 12 * z);
      dc.scale(1, 0.72);
      const g = dc.createRadialGradient(0, 0, R * 0.25, 0, 0, R * flicker);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.6, 'rgba(0,0,0,0.85)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      dc.fillStyle = g;
      dc.beginPath();
      dc.arc(0, 0, R * flicker, 0, TAU);
      dc.fill();
      dc.restore();
      // Little lights where something glows, so it can be found in the dark: shut chests, rune doors, the stairs.
      const spot = (tx: number, ty: number, r: number, a: number) => {
        const p = this.toScreen(tx, ty);
        const rr = r * TILE_W * z;
        const sg = dc.createRadialGradient(p.x, p.y - 10 * z, 0, p.x, p.y - 10 * z, rr);
        sg.addColorStop(0, `rgba(0,0,0,${a})`);
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        dc.fillStyle = sg;
        dc.beginPath();
        dc.arc(p.x, p.y - 10 * z, rr, 0, TAU);
        dc.fill();
      };
      v.chests.forEach((c, i) => !v.chestsOpen[i] && this.seenAt(c.tx, c.ty) && spot(c.tx, c.ty, 0.9, 0.7));
      v.doors.forEach((d, i) => !v.doorsOpen[i] && this.seenAt(d.tx, d.ty) && spot(d.tx, d.ty, 1, 0.75));
      if (v.stairsShown) spot(v.stairs.tx, v.stairs.ty, 1.3, 0.85);
      ctx.restore();
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(this.dark, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.translate(look.shakeX, look.shakeY);
    }

    // 5. Light on top: the lantern's warm glow, glow-worms on the walls, glowing loot and effects.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const hp = this.toScreen(hx, hy);
    glow(ctx, hp.x, hp.y - 14 * z, v.lanternR * 18 * z, 'rgba(255, 190, 110, 0.16)');
    for (let ty = b.y0; ty <= b.y1; ty++) {
      for (let tx = b.x0; tx <= b.x1; tx++) {
        if (!this.isWall(tx, ty) || !this.exposed(tx, ty)) continue;
        const p = this.toScreen(tx, ty);
        if (p.x < -TILE_W * z || p.x > this.w + TILE_W * z || p.y < -TILE_H * z || p.y > this.h + WALL_HEIGHT * z * 2) continue;
        drawGlowWorms(ctx, p.x, p.y, z, v.cave, tx, ty, time);
      }
    }
    ctx.restore();
    fx.draw(ctx, this.view, time);

    // The guide's pointing hand.
    if (v.point) {
      const p = this.toScreen(v.point.tx, v.point.ty);
      const bob = look.reduced ? 0 : Math.abs(Math.sin(time * 4)) * 10 * z;
      ctx.save();
      ctx.font = `${Math.round(34 * Math.max(1, z * 0.8))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 6;
      ctx.fillText('👇', p.x, p.y - 34 * z - bob);
      ctx.restore();
    }
    ctx.restore();

    // Screen edges: red when hurt, a white flash on a slam or a right answer.
    if (look.hurt > 0) {
      const g = ctx.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * 0.35, this.w / 2, this.h / 2, Math.max(this.w, this.h) * 0.75);
      g.addColorStop(0, 'rgba(255, 40, 80, 0)');
      g.addColorStop(1, `rgba(255, 40, 80, ${0.45 * look.hurt})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.w, this.h);
    }
    if (look.flash > 0) {
      ctx.fillStyle = `rgba(255, 255, 240, ${0.5 * look.flash})`;
      ctx.fillRect(0, 0, this.w, this.h);
    }
  }

  /**
   * A critter or boss just hit: knocked back a few pixels away from the hero, squashed, and washed white (looks only; with
   * reduced motion only a softer flash).
   */
  private hitPose(v: View, x: number, y: number, hurt: number, push: number, reduced: boolean): Pose | undefined {
    if (hurt <= 0) return undefined;
    if (reduced) return { tint: '#ffffff', tintA: hurt * 0.5 };
    const d = screenDir(v.hero.x, v.hero.y, x, y);
    const k = hurt * hurt;
    return { dx: d.x * push * k * this.z, dy: d.y * push * k * this.z * 0.6, sx: 1 + 0.16 * k, sy: 1 - 0.12 * k, tint: '#ffffff', tintA: Math.min(0.9, hurt * 1.1) };
  }

  /** The hero's swing (a lunge and lean toward the target) and hurt (a red wash and a push back from the hit). */
  private heroPose(v: View, reduced: boolean, time: number): Pose | undefined {
    const h = v.hero;
    const look = LUNGE[h.id] ?? LUNGE.knight;
    const pose: Pose = {};
    const l = h.aim ? lungeCurve(h.attack) : 0;
    if (l > 0 && h.aim && !reduced) {
      const d = screenDir(h.x, h.y, h.aim.x, h.aim.y);
      pose.dx = d.x * look.reach * l * this.z;
      pose.dy = d.y * look.reach * l * this.z * 0.6;
      pose.rot = (d.x >= 0 ? 1 : -1) * look.tip * l;
      pose.sx = 1 + look.squash * l;
      pose.sy = 1 - look.squash * l;
    }
    // The paintings don't walk, so a walking hero hops a little and rocks side to side.
    if (h.moving && !reduced) {
      const ph = time * 12;
      pose.dy = (pose.dy ?? 0) - Math.abs(Math.sin(ph)) * 3 * this.z;
      pose.rot = (pose.rot ?? 0) + Math.sin(ph) * 0.05;
    }
    if (h.hurt > 0) {
      pose.tint = '#ff2a4a';
      pose.tintA = Math.min(0.5, h.hurt * 0.55);
      if (!reduced && h.hurtFrom) {
        const d = screenDir(h.hurtFrom.x, h.hurtFrom.y, h.x, h.y);
        const k = h.hurt * h.hurt;
        pose.dx = (pose.dx ?? 0) + d.x * 6 * k * this.z + Math.sin(time * 70) * 1.5 * k * this.z;
        pose.dy = (pose.dy ?? 0) + d.y * 4 * k * this.z;
      }
    }
    return pose.tintA || pose.dx || pose.dy || pose.rot ? pose : undefined;
  }

  /** The lantern (or a found room) has shown this tile. */
  seenAt(tx: number, ty: number): boolean {
    if (tx < 0 || ty < 0 || tx >= this.map.w || ty >= this.map.h) return false;
    return this.seen[ty * this.map.w + tx] === 1;
  }
}
