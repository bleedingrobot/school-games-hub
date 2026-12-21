import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import type { Scene } from "@babylonjs/core/scene";
import { el } from "./dom";
import { ICONS, type IconName } from "./icons";

export interface Marker {
  key: string;
  position: Vector3;
  kind: "ship" | "cargo" | "page" | "signal" | "lantern";
  label: string;
}

interface Box { l: number; t: number; r: number; b: number }
interface Point { x: number; y: number }
/** x, y: where the sign is. dx, dy: how far it stands from the thing it marks. slot: which place beside it. meters: its distance for ordering. */
interface Entry { node: HTMLElement; text: HTMLElement; label: string; x: number; y: number; dx: number; dy: number; slot: number; meters: number; edge: boolean }

const SYMBOL: Record<Marker["kind"], IconName> = { ship: "ship", cargo: "hold", page: "page", signal: "sonar", lantern: "lantern" };
const RANK: Record<Marker["kind"], number> = { lantern: 0, page: 1, signal: 1, ship: 2, cargo: 3 };
/** What the signs keep clear of. */
const OCCUPIED = ".ds-dials, .ds-hold, .ds-buttons, .ds-prompt, .ds-notes > *, .ds-warn, .oryn-stick-base, .oryn-touch-button";
const SIGN = 14;
const GAP = 36;
const EDGE_CARGO = 2;
const TEXTS = 2;
/** Distances closer than this don't swap two signs' order. */
const ORDER_SLACK = 2;
/** The most a sign moves beside its thing, or along the edge, in one frame. */
const GLIDE = 7;
/** An edge sign with further to go than this fades in at its new place. */
const FADE = 160;

const around = (x: number, y: number, w: number, h: number): Box => ({ l: x - w, t: y - h, r: x + w, b: y + h });
const meet = (a: Box, b: Box) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;

/** Small signs over things in the world. Those out of view sit at the screen's edge; none covers the submarine, the HUD or another sign. */
export class Markers {
  readonly root = el("div", "ds-markers");
  private entries = new Map<string, Entry>();
  private occupied: Box[] = [];
  private frame = 0;

  update(scene: Scene, markers: Marker[], from: Vector3) {
    const camera = scene.activeCamera!;
    const width = this.root.clientWidth || 1;
    const height = this.root.clientHeight || 1;
    const view = camera.getViewMatrix();
    const lens = camera.getProjectionMatrix().m;
    if (this.frame++ % 15 === 0) this.measure();
    const toScreen = (p: Vector3) => ({ x: (0.5 + (p.x * lens[0]) / p.z / 2) * width, y: (0.5 - (p.y * lens[5]) / p.z / 2) * height });

    const own = Vector3.TransformCoordinates(from, view);
    const at = toScreen(own);
    const size = (lens[5] * height) / Math.max(own.z, 2);
    const sub = around(at.x, at.y, size * 1.3, size * 0.95);
    const safe: Box = { l: SIGN + 12, t: SIGN + 12, r: width - SIGN - 12, b: height - SIGN - 12 };
    const blocks = [...this.occupied, sub];
    const taken: Box[] = [];
    const free = (x: number, y: number) => {
      const box = around(x, y, SIGN, SIGN);
      const wide = around(x, y, GAP - SIGN, GAP - SIGN);
      return !blocks.some((block) => meet(box, block)) && !taken.some((other) => meet(wide, other));
    };

    const sorted = markers.map((marker) => {
      const meters = Vector3.Distance(marker.position, from);
      const entry = this.entries.get(marker.key);
      if (entry && Math.abs(entry.meters - meters) > ORDER_SLACK) entry.meters = meters;
      return { marker, meters, order: entry ? entry.meters : meters };
    }).sort((a, b) => RANK[a.marker.kind] - RANK[b.marker.kind] || a.order - b.order);
    const shown: { marker: Marker; meters: number; x: number; y: number }[] = [];
    let edgeCargo = 0;
    for (const { marker, meters } of sorted) {
      const p = Vector3.TransformCoordinates(marker.position, view);
      const entry = this.entries.get(marker.key);
      let spot: Point | undefined;
      let thing: Point | undefined;
      let slot = 0;
      if (p.z > 0.5) {
        const s = toScreen(p);
        const inset = entry?.edge ? SIGN : 0;
        if (s.x > safe.l + inset && s.x < safe.r - inset && s.y > safe.t + inset && s.y < safe.b - inset) {
          const found = beside(s, sub, free, entry && !entry.edge ? entry.slot : 0);
          if (found) [spot, slot, thing] = [found.spot, found.slot, s];
          else if (marker.kind === "cargo") continue;
        }
      }
      if (!spot) {
        if (marker.kind === "cargo" && edgeCargo >= EDGE_CARGO) continue;
        const flat = Math.hypot(p.x, p.z);
        const u = (Math.atan2(p.x, p.z) / Math.atan(1 / lens[0])) * (flat / (p.length() || 1));
        const v = Math.atan2(p.y, flat) / Math.atan(1 / lens[5]);
        spot = slide(safe, u, v, free);
        if (!spot) continue;
        if (marker.kind === "cargo") edgeCargo++;
      }
      const placed = this.place(marker, meters, spot, slot, thing);
      taken.push(around(placed.x, placed.y, SIGN, SIGN));
      shown.push({ marker, meters, ...placed });
    }

    const texts = [...shown].sort((a, b) => a.meters - b.meters).slice(0, TEXTS);
    for (const item of shown) {
      const entry = this.entries.get(item.marker.key)!;
      const meters = `${Math.round(item.meters)} m`;
      const around = [...blocks, ...taken.filter((box) => box.l > item.x || box.r < item.x || box.t > item.y || box.b < item.y)];
      let side = "";
      let label = "";
      if (texts.includes(item)) for (label of [`${item.marker.label}  ${meters}`, meters]) if ((side = this.side(item, label, width, around, taken, entry))) break;
      if (side && entry.label !== label) entry.text.textContent = entry.label = label;
      entry.node.classList.toggle("is-silent", !side);
      entry.node.classList.toggle("is-right", side === "left");
    }
    const keys = new Set(shown.map(({ marker }) => marker.key));
    for (const [key, entry] of this.entries) if (!keys.has(key)) {
      entry.node.remove();
      this.entries.delete(key);
    }
  }

  private measure() {
    const origin = this.root.getBoundingClientRect();
    this.occupied = [...document.querySelectorAll(OCCUPIED)].map((node) => node.getBoundingClientRect()).filter((rect) => rect.width > 4 && rect.height > 4).map((rect) => ({ l: rect.left - origin.left - 10, t: rect.top - origin.top - 10, r: rect.right - origin.left + 10, b: rect.bottom - origin.top + 10 }));
  }

  /** On which side of a sign its text fits, if any, the side it is on first; a placed text takes its room. */
  private side(item: { x: number; y: number }, label: string, width: number, blocks: Box[], taken: Box[], entry: Entry) {
    const length = label.length * 7.4 + 28;
    const right = { l: item.x + SIGN, t: item.y - 13, r: item.x + SIGN + length, b: item.y + 13 };
    const left = { ...right, l: item.x - SIGN - length, r: item.x - SIGN };
    const before = entry.node.classList.contains("is-silent") ? "" : entry.node.classList.contains("is-right") ? "left" : "right";
    const order = (before ? before === "right" : item.x > width / 2) ? [["right", right], ["left", left]] as const : [["left", left], ["right", right]] as const;
    for (const [name, box] of order) if (box.l > 6 && box.r < width - 6 && !blocks.some((block) => meet(box, block))) {
      taken.push(box);
      return name;
    }
    return "";
  }

  /** Signs over something move with it and glide to another place beside it; those at the edge glide along it. */
  private place(marker: Marker, meters: number, spot: Point, slot: number, thing?: Point) {
    let entry = this.entries.get(marker.key);
    if (!entry) {
      const symbol = el("span", "ds-marker-sign");
      symbol.innerHTML = ICONS[SYMBOL[marker.kind]];
      const text = el("span", "ds-marker-text");
      const node = el("div", `ds-marker is-${marker.kind} is-silent`, [symbol, text]);
      this.root.append(node);
      entry = { node, text, label: "", ...spot, dx: thing ? spot.x - thing.x : 0, dy: thing ? spot.y - thing.y : 0, slot, meters, edge: !thing };
      this.entries.set(marker.key, entry);
    }
    if (thing) {
      if (entry.edge) Object.assign(entry, { dx: entry.x - thing.x, dy: entry.y - thing.y });
      const offset = glide({ x: entry.dx, y: entry.dy }, { x: spot.x - thing.x, y: spot.y - thing.y });
      Object.assign(entry, { dx: offset.x, dy: offset.y, x: thing.x + offset.x, y: thing.y + offset.y });
    } else if (Math.hypot(spot.x - entry.x, spot.y - entry.y) > FADE) {
      Object.assign(entry, spot);
      entry.node.animate?.([{ opacity: 0 }, { opacity: 1 }], 350);
    } else Object.assign(entry, glide(entry, spot));
    entry.slot = slot;
    entry.edge = !thing;
    entry.node.classList.toggle("is-edge", entry.edge);
    entry.node.style.transform = `translate(${entry.x.toFixed(1)}px, ${entry.y.toFixed(1)}px)`;
    return { x: entry.x, y: entry.y };
  }
}

/** One frame's step from a point towards another. */
function glide(from: Point, to: Point): Point {
  const far = Math.hypot(to.x - from.x, to.y - from.y);
  if (far < 0.5) return { x: to.x, y: to.y };
  const step = Math.min(far * 0.2, GLIDE) / far;
  return { x: from.x + (to.x - from.x) * step, y: from.y + (to.y - from.y) * step };
}

/** The spot itself, or a free one beside the submarine or the next sign. A sign keeps its place while that stays free, and goes back over its thing once there is room to spare. */
function beside(s: Point, sub: Box, free: (x: number, y: number) => boolean, slot: number) {
  const ring = [[0, -GAP], [GAP, 0], [-GAP, 0], [0, GAP]].map(([x, y]) => ({ x: s.x + x, y: s.y + y }));
  const spots = [s, ...ring, { x: s.x, y: sub.t - SIGN - 1 }, { x: sub.l - SIGN - 1, y: s.y }, { x: sub.r + SIGN + 1, y: s.y }];
  const order = spots.map((spot, i) => ({ spot, slot: i, far: Math.hypot(spot.x - s.x, spot.y - s.y) })).sort((a, b) => a.far - b.far);
  const kept = order.find((place) => place.slot === slot)!;
  const roomy = [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]].every(([x, y]) => free(s.x + x, s.y + y));
  if (roomy) return order[0];
  if (kept.far < GAP * 3 && free(kept.spot.x, kept.spot.y)) return kept;
  return order.find(({ spot }) => free(spot.x, spot.y));
}

/** The point on the frame towards (u, v), or the next free one along it. */
function slide(frame: Box, u: number, v: number, free: (x: number, y: number) => boolean) {
  const w = frame.r - frame.l;
  const h = frame.b - frame.t;
  const k = 1 / Math.max(Math.abs(u), Math.abs(v), 1e-4);
  const x = (0.5 + (u * k) / 2) * w;
  const y = (0.5 - (v * k) / 2) * h;
  const start = y <= 0.01 ? x : x >= w - 0.01 ? w + y : y >= h - 0.01 ? w + h + (w - x) : 2 * w + h + (h - y);
  const around = 2 * (w + h);
  for (let i = 0; i < around / 6; i++) {
    const t = (start + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 6 + around * 2) % around;
    const spot = t < w ? { x: t, y: 0 } : t < w + h ? { x: w, y: t - w } : t < 2 * w + h ? { x: 2 * w + h - t, y: h } : { x: 0, y: around - t };
    if (free(frame.l + spot.x, frame.t + spot.y)) return { x: frame.l + spot.x, y: frame.t + spot.y };
  }
  return undefined;
}
