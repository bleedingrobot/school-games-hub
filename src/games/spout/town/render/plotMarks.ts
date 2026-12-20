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

/** The help (beams, edge arrows, count) turns on for this share of the round's plots, and at least one. */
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

/** Tapered open tube, 1 high, bright at the foot and fading to nothing at the top (vertex alpha). */
function beamGeometry(): THREE.BufferGeometry {
  const sides = 10;
  const pos: number[] = [];
  const col: number[] = [];
  const ring = (k: number, y: number, r: number) => [Math.cos((k / sides) * Math.PI * 2) * r, y, Math.sin((k / sides) * Math.PI * 2) * r];
  const vert = (k: number, top: boolean) => {
    pos.push(...ring(k, top ? 1 : 0, top ? 0.55 : 1));
    col.push(1, 1, 1, top ? 0 : 0.6);
  };
  for (let k = 0; k < sides; k++) {
    const n = k + 1;
    vert(k, false);
    vert(n, false);
    vert(n, true);
    vert(k, false);
    vert(n, true);
    vert(k, true);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  return g;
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
  /** The last-10% help is on: beams are drawn and the HUD shows arrows and the count. */
  helping = false;
  /** Only in a real round (not the hub's demo). Set by the renderer each frame. */
  helpAllowed = false;
  /** Low graphics or reduced motion: beams stay, but do not pulse. */
  calm = false;
  private lastAllowed = false;
  private beams: THREE.InstancedMesh;
  private beamMat: THREE.MeshBasicMaterial;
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
    this.beamMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    this.beams = new THREE.InstancedMesh(beamGeometry(), this.beamMat, 1);
    this.beams.count = 0;
    this.beams.frustumCulled = false;
    this.beams.renderOrder = 2;
    this.group.add(this.beams);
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
    const nb = Math.max(1, w.objects.length);
    if (this.beams.instanceMatrix.count < nb) {
      const old = this.beams;
      this.beams = new THREE.InstancedMesh(old.geometry, this.beamMat, nb);
      this.beams.frustumCulled = false;
      this.beams.renderOrder = old.renderOrder;
      this.beams.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.group.remove(old);
      old.dispose();
      this.group.add(this.beams);
    }
    this.beams.count = 0;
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
    // Beams breathe too (slower), unless graphics are low or motion is reduced.
    this.beamMat.opacity = this.calm ? 0.65 : 0.6 + 0.2 * Math.sin(time * 2.4);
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
    let nBeams = 0;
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
        // A soft column of light over the plot, taller for bigger plots so it clears the rooftops.
        const r = Math.max(0.8, Math.min(sx, sz) * 0.32);
        _p.set(o.x, 0, o.z);
        _s.set(r, 12 + Math.max(sx, sz) * 0.8, r);
        _m.compose(_p, _q.identity(), _s);
        this.beams.setMatrixAt(nBeams, _m);
        this.beams.setColorAt(nBeams, _c.setHex(HINT_COLORS[hint as 1 | 2 | 3]));
        nBeams++;
      }
    }
    this.beams.count = nBeams;
    this.beams.visible = nBeams > 0;
    this.beams.instanceMatrix.needsUpdate = true;
    if (this.beams.instanceColor) this.beams.instanceColor.needsUpdate = true;
    for (let k = 0; k < 3; k++) {
      const mesh = this.meshes[k];
      mesh.count = counts[k];
      mesh.visible = counts[k] > 0;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    return true;
  }

  dispose(): void {
    for (const m of this.meshes) {
      m.geometry.dispose();
      m.dispose();
    }
    for (const m of this.mats) m.dispose();
    this.beams.geometry.dispose();
    this.beams.dispose();
    this.beamMat.dispose();
  }
}
