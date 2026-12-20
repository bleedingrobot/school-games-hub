import * as THREE from 'three';
import { SIZE } from '../config/balance';
import { OBJECT_TYPES } from '../config/objects';
import { radiusForLevel } from '../core/size';
import { PLOT, type World } from '../core/world';

/** Fit hint of a plot: not a plot (built, rising or off stage), fits now, fits one or two sizes up, too big. */
export const HINT_NONE = 0;
export const HINT_FIT = 1;
export const HINT_NEXT = 2;
export const HINT_BIG = 3;
export type Hint = typeof HINT_NONE | typeof HINT_FIT | typeof HINT_NEXT | typeof HINT_BIG;

/** Colours of the hints, for the outlines and the ghost tint. */
export const HINT_COLORS: Record<Exclude<Hint, 0>, number> = {
  [HINT_FIT]: 0x35f06a,
  [HINT_NEXT]: 0xfff1a8,
  [HINT_BIG]: 0x8f969e,
};

/** Size levels ahead that still count as "next" (a dashed outline: the goal to grow to). */
export const NEXT_LEVELS = 2;

/** A plot's hint from its footprint and the fit limits now and NEXT_LEVELS sizes up. */
export function plotHint(f: number, fitNow: number, fitNext: number): Hint {
  if (f <= fitNow) return HINT_FIT;
  if (f <= fitNext) return HINT_NEXT;
  return HINT_BIG;
}

/** The fit limits plotHint is given: the spout's fit now (Mega Spout included) and NEXT_LEVELS sizes up. */
export function hintLimits(w: World): { fitNow: number; fitNext: number } {
  const h = w.main;
  const mega = h.baseR > 0 ? h.r / h.baseR : 1;
  const fitNow = SIZE.fit * h.r;
  const next = Math.min(h.level + NEXT_LEVELS, w.cfg.maxLevel);
  return { fitNow, fitNext: Math.max(fitNow, SIZE.fit * radiusForLevel(next) * mega) };
}

/** Unit square frame (x, z in -0.5..0.5) of `border` width, with an optional see-through fill. */
function frameGeometry(border: number, fillAlpha: number, dashes = 0): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const quad = (x0: number, z0: number, x1: number, z1: number, a: number) => {
    pos.push(x0, 0, z0, x0, 0, z1, x1, 0, z1, x0, 0, z0, x1, 0, z1, x1, 0, z0);
    for (let i = 0; i < 6; i++) col.push(1, 1, 1, a);
  };
  const o = 0.5;
  const i = 0.5 - border;
  if (dashes > 0) {
    // Each side: `dashes` dashes with gaps between, corners always drawn.
    const seg = 1 / (dashes * 2 - 1);
    for (let k = 0; k < dashes; k++) {
      const a = -o + k * 2 * seg;
      const b = a + seg;
      quad(a, -o, b, -i, 1);
      quad(a, i, b, o, 1);
      quad(-o, a, -i, b, 1);
      quad(i, a, o, b, 1);
    }
  } else {
    quad(-o, -o, o, -i, 1);
    quad(-o, i, o, o, 1);
    quad(-o, -i, -i, i, 1);
    quad(i, -i, o, i, 1);
  }
  if (fillAlpha > 0) quad(-i, -i, i, i, fillAlpha);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  return g;
}

/** The help (arrows over the plots, edge arrows, count) turns on for this share of the round's plots, and at least one. */
export const LAST_PLOTS_SHARE = 0.1;

/** How many plots count as "the last ones" in a round of `total` buildable plots (at least 1). */
export function lastPlotsLimit(total: number): number {
  return Math.max(1, Math.round(total * LAST_PLOTS_SHARE));
}

/** True when `left` unbuilt plots (of `total`) are the last 10%: time to point them out. */
export function inLastPlots(left: number, total: number): boolean {
  return total > 0 && left > 0 && left <= lastPlotsLimit(total);
}

/**
 * Buildable plots still waiting. Only props that count toward the map % do (weight > 0): event
 * props (UFO drops, stampedes) are DORMANT off stage or just visiting, so they never count.
 */
export function countPlotsLeft(w: World): number {
  let left = 0;
  for (const o of w.objects) if (o.state === PLOT && o.w > 0) left++;
  return left;
}

const ARROW_FILES = import.meta.glob<string>('../../art/marks/smoke-arrow.webp', { eager: true, query: '?url', import: 'default' });
/** The painted smoky dark arrow (points straight down): the last-plots marker, in the world and at the screen edge. */
export const SMOKE_ARROW_URL: string = Object.values(ARROW_FILES)[0] ?? '';

/** Glow colours behind the arrow, by fit state (light, so the dark arrow reads on dark ground too). */
const GLOW_COLORS: Record<Exclude<Hint, 0>, number> = { [HINT_FIT]: 0x6dffa0, [HINT_NEXT]: 0xf3e6ff, [HINT_BIG]: 0x9aa0aa };
const ARROW_ASPECT = 192 / 256;
/** Seconds per bounce, and the bounce height in world units. */
const BOUNCE_PERIOD = 0.6;
const BOUNCE_AMP = 1.3;

function haloTexture(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  grad.addColorStop(0.7, 'rgba(200,170,255,0.18)');
  grad.addColorStop(1, 'rgba(200,170,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** One bouncing arrow over a plot: the glow sprite behind and the arrow sprite in front. */
interface ArrowSlot {
  glow: THREE.Sprite;
  arrow: THREE.Sprite;
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _c = new THREE.Color();
const _up = new THREE.Vector3(0, 1, 0);

/**
 * Flat outlines on the ground under every unbuilt plot, one instanced mesh per hint: fits now
 * (solid green frame with a see-through green fill, gently pulsing), fits one or two sizes up
 * (pale dashed frame: the next goal) and too big (thin grey frame). Rebuilt only when a plot
 * changes (built, moved, arrived) or the fit limits move.
 */
export class PlotMarks {
  readonly group = new THREE.Group();
  /** Hint per object id (World.objects index). */
  hint = new Uint8Array(0);
  /** A plot changed since the last rebuild. */
  dirty = true;
  private meshes: THREE.InstancedMesh[] = [];
  private mats: THREE.MeshBasicMaterial[] = [];
  private lastFit = -1;
  private lastNext = -1;
  /** Buildable plots in the round, and how many are still unbuilt (as of the last rebuild). */
  total = 0;
  left = 0;
  /** The last-10% help is on: arrows are drawn over the plots and the HUD shows arrows and the count. */
  helping = false;
  /** Only in a real round (not the hub's demo). Set by the renderer each frame. */
  helpAllowed = false;
  /** Low graphics or reduced motion: arrows stay, but do not bounce or pulse. */
  calm = false;
  private lastAllowed = false;
  /** Bouncing smoky arrows (camera-facing sprites) over the plots left in the last 10%. */
  private slots: ArrowSlot[] = [];
  private targets: { x: number; z: number; h: number; size: number; hint: Hint }[] = [];
  private arrowTex: THREE.Texture | null = null;
  private haloTex: THREE.Texture | null = null;
  /** Camera distance / normal distance: keeps the arrows a readable size on screen when zoomed out. Set by the renderer. */
  viewScale = 1;
  /** Where each plot was drawn at the last rebuild (NaN: not drawn), to spot plots that moved. */
  private px = new Float32Array(0);
  private pz = new Float32Array(0);

  constructor() {
    const geos = [frameGeometry(0.12, 0.28), frameGeometry(0.1, 0, 3), frameGeometry(0.07, 0.08)];
    const alphas = [1, 0.85, 0.55];
    for (let k = 0; k < 3; k++) {
      const mat = new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: alphas[k],
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const mesh = new THREE.InstancedMesh(geos[k], mat, 1);
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.renderOrder = 0;
      this.mats.push(mat);
      this.meshes.push(mesh);
      this.group.add(mesh);
    }
  }

  /** New round: sizes the meshes for every prop of the world. */
  setWorld(w: World): void {
    const n = Math.max(1, w.objects.length);
    for (let k = 0; k < 3; k++) {
      const old = this.meshes[k];
      if (old.instanceMatrix.count < n) {
        const mesh = new THREE.InstancedMesh(old.geometry, this.mats[k], n);
        mesh.frustumCulled = false;
        mesh.renderOrder = old.renderOrder;
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.group.remove(old);
        old.dispose();
        this.meshes[k] = mesh;
        this.group.add(mesh);
      }
      this.meshes[k].count = 0;
    }
    this.targets.length = 0;
    this.showArrows(0);
    this.total = 0;
    for (const o of w.objects) if (o.w > 0) this.total++;
    this.left = this.total;
    this.helping = false;
    this.hint = new Uint8Array(w.objects.length);
    this.px = new Float32Array(w.objects.length).fill(NaN);
    this.pz = new Float32Array(w.objects.length).fill(NaN);
    this.dirty = true;
    this.lastFit = -1;
  }

  /** A plot is not where its outline was drawn (it walked, dropped in, or just arrived). */
  moved(o: { id: number; x: number; z: number }): boolean {
    return o.id >= this.px.length || this.px[o.id] !== Math.fround(o.x) || this.pz[o.id] !== Math.fround(o.z);
  }

  /**
   * Re-sorts the plots into the three outline meshes when something changed. Returns true when
   * it did (so the ghosts can pick up their new hint colours).
   */
  update(w: World, time: number): boolean {
    // Green outlines breathe so they read as "go here" on a busy phone screen.
    this.mats[0].opacity = 0.8 + 0.2 * Math.sin(time * 5);
    this.animateArrows(time);
    const { fitNow, fitNext } = hintLimits(w);
    const flipped = this.helpAllowed !== this.lastAllowed;
    this.lastAllowed = this.helpAllowed;
    const moved = Math.abs(fitNow - this.lastFit) > this.lastFit * 0.004 || Math.abs(fitNext - this.lastNext) > this.lastNext * 0.004;
    if (!this.dirty && !moved && !flipped) return false;
    this.dirty = false;
    this.lastFit = fitNow;
    this.lastNext = fitNext;
    if (this.hint.length !== w.objects.length) {
      this.hint = new Uint8Array(w.objects.length);
      this.px = new Float32Array(w.objects.length);
      this.pz = new Float32Array(w.objects.length);
    }
    const counts = [0, 0, 0];
    const objs = w.objects;
    this.left = countPlotsLeft(w);
    this.helping = this.helpAllowed && inLastPlots(this.left, this.total);
    this.targets.length = 0;
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (o.state !== PLOT) {
        this.hint[i] = HINT_NONE;
        this.px[i] = this.pz[i] = NaN;
        continue;
      }
      this.px[i] = o.x;
      this.pz[i] = o.z;
      const hint = plotHint(o.f, fitNow, fitNext);
      this.hint[i] = hint;
      const mesh = this.meshes[hint - 1];
      const def = OBJECT_TYPES[o.t];
      const sx = Math.max(0.7, def.w * o.s * 1.04);
      const sz = Math.max(0.7, def.d * o.s * 1.04);
      _q.setFromAxisAngle(_up, o.rot);
      _p.set(o.x, 0.02, o.z);
      _s.set(sx, 1, sz);
      _m.compose(_p, _q, _s);
      const k = counts[hint - 1]++;
      mesh.setMatrixAt(k, _m);
      mesh.setColorAt(k, _c.setHex(HINT_COLORS[hint as 1 | 2 | 3]));
      if (this.helping && !o.event) {
        // A big smoky arrow over the plot, a bit bigger and higher for bigger plots so it clears the rooftops.
        const big = Math.max(sx, sz);
        this.targets.push({ x: o.x, z: o.z, h: 1.4 + big * 0.12, size: 2.7 + Math.min(1.5, big * 0.1), hint });
      }
    }
    this.showArrows(this.targets.length);
    this.animateArrows(time);
    for (let k = 0; k < 3; k++) {
      const mesh = this.meshes[k];
      mesh.count = counts[k];
      mesh.visible = counts[k] > 0;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    return true;
  }

  /** Makes sure `n` arrow slots exist and only the first `n` show. */
  private showArrows(n: number): void {
    if (n > 0 && typeof document !== 'undefined') {
      if (!this.arrowTex) {
        this.arrowTex = new THREE.TextureLoader().load(SMOKE_ARROW_URL);
        this.arrowTex.colorSpace = THREE.SRGBColorSpace;
        this.haloTex = haloTexture();
      }
      while (this.slots.length < n) {
        const gm = new THREE.SpriteMaterial({ map: this.haloTex, transparent: true, depthTest: false, depthWrite: false, opacity: 0.9 });
        const am = new THREE.SpriteMaterial({ map: this.arrowTex, transparent: true, depthTest: false, depthWrite: false });
        const glow = new THREE.Sprite(gm);
        const arrow = new THREE.Sprite(am);
        arrow.center.set(0.5, 0); // the tip is the anchor
        glow.renderOrder = 20;
        arrow.renderOrder = 21;
        glow.frustumCulled = arrow.frustumCulled = false;
        this.group.add(glow, arrow);
        this.slots.push({ glow, arrow });
      }
    }
    for (let i = 0; i < this.slots.length; i++) this.slots[i].glow.visible = this.slots[i].arrow.visible = i < n && i < this.slots.length;
  }

  /** Bounce every arrow (a smooth hop with a little squash and a breathing glow); static when calm. */
  private animateArrows(time: number): void {
    const n = Math.min(this.targets.length, this.slots.length);
    for (let i = 0; i < n; i++) {
      const t = this.targets[i];
      const sl = this.slots[i];
      // Phase is offset per arrow so a row of them does not hop in lockstep.
      const ph = this.calm ? 0.25 : (time / BOUNCE_PERIOD + i * 0.17) % 1;
      const hop = this.calm ? 0.5 : Math.abs(Math.sin(ph * Math.PI)); // 0 on the ground, 1 at the top
      const k = this.viewScale;
      const hgt = t.size * k;
      const squash = this.calm ? 1 : 1 + 0.08 * (1 - hop) * (1 - hop);
      sl.arrow.position.set(t.x, t.h + hop * BOUNCE_AMP * k, t.z);
      sl.arrow.scale.set(hgt * ARROW_ASPECT * (2 - squash), hgt * squash, 1);
      sl.glow.position.set(t.x, sl.arrow.position.y + hgt * 0.5, t.z);
      const g = hgt * 1.45;
      sl.glow.scale.set(g, g, 1);
      const m = sl.glow.material as THREE.SpriteMaterial;
      m.color.setHex(GLOW_COLORS[t.hint as 1 | 2 | 3]);
      m.opacity = this.calm ? 0.95 : 0.85 + 0.15 * Math.sin(time * 5 + i);
    }
  }

  dispose(): void {
    for (const m of this.meshes) {
      m.geometry.dispose();
      m.dispose();
    }
    for (const m of this.mats) m.dispose();
    for (const sl of this.slots) {
      this.group.remove(sl.glow, sl.arrow);
      sl.glow.material.dispose();
      sl.arrow.material.dispose();
    }
    this.slots.length = 0;
    this.arrowTex?.dispose();
    this.haloTex?.dispose();
  }
}
