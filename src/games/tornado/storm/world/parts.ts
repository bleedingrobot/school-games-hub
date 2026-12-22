// Games Hub: the shapes everything is made of, without the drawing, so places can be built (and played by the pretend pupils in
// scripts/tornado-play.mjs) with no screen.
export type Shape =
  | "siding" | "shingle" | "metal" | "brick" | "concrete" | "wood" | "paint" | "window" | "windowLit"
  | "gable" | "gableWood" | "gableMetal" | "cyl" | "pipe" | "cone" | "dome"
  | "sedan" | "pickup" | "tractor" | "bale" | "tree" | "pine" | "bush";

export interface PlainBatch {
  readonly name: Shape;
  matrices: Float32Array;
  dirty: boolean;
  /** Half size of the shape at scale 1. */
  readonly half: [number, number, number];
  add(color: { r: number; g: number; b: number }): number;
  clear(): void;
  finish(): void;
}
export type PlainBatches = Record<Shape, PlainBatch>;

const cache = new Map<string, { r: number; g: number; b: number }>();
/** A hex colour as linear light, which the materials want. */
export function linear(hex: string) {
  let c = cache.get(hex);
  if (!c) {
    const at = (i: number) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2;
    cache.set(hex, (c = { r: at(1), g: at(3), b: at(5) }));
  }
  return c;
}
