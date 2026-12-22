/** Tied Together: what a level and a moment of play are made of (docs/TIED-PLAN.md). Pixels are at 32 to a tile, time in steps of 1/60 s. */

/** 0: Noodle, tall and strong. 1: Bean, small and springy. */
export type Role = 0 | 1;

export type Kind =
  | 'walk' | 'boost' | 'squeeze' | 'doors' | 'bridge' | 'swing' | 'dangle' | 'crate' | 'stairs' | 'ride' | 'spring' | 'perch' | 'crumble' | 'beat' | 'lanes' | 'end';

/** A room as drawn in rooms.ts, set in the level. Columns and rows are the level's. */
export interface Room {
  kind: Kind;
  /** First column, and the first one after it. */
  x0: number;
  x1: number;
  /** The row its first floor tile is in: feet stand at `floor * T`. */
  floor: number;
  /** Lower than this (px) is a fall. */
  low: number;
  hint: readonly [string, string];
  /** Numbered spots in the drawing: column and row. */
  marks: Record<string, [number, number]>;
  buttons: number[];
  crates: number[];
  ferry: number;
  key: number;
}

export interface Button { x: number; y: number; room: number; group: 0 | 1; heavy: boolean; sticky: boolean }
/** A platform that slides between columns `x0` and `x1` (its own width `n` inside them), top at row `y`. */
export interface Ferry { x0: number; x1: number; y: number; n: number }

export interface World {
  name: string;
  w: number;
  h: number;
  /** One text of `w` letters for each row. */
  rows: string[];
  /** The room of each column. */
  col: number[];
  rooms: Room[];
  buttons: Button[];
  crates: [number, number][];
  ferries: Ferry[];
  keys: [number, number][];
  beads: [number, number][];
}

export interface Body {
  /** Middle, and feet. */
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** On the ground (or on something), and what: -1 the level, 0 or 1 a player, 2 and up a crate, 100 and up a ferry. */
  g: number;
  on: number;
  /** Steps left to jump after walking off an edge, and to use an early press. */
  co: number;
  jb: number;
  /** Going up in a jump (letting go makes it a hop). */
  jp: number;
  br: number;
  dir: number;
  face: number;
  /** Floating back on a balloon: steps left, and where to. */
  out: number;
  ox: number;
  oy: number;
}

export interface Sim {
  n: number;
  p: [Body, Body];
  c: Body[];
  /** For each room, the door colours that are open, and those that stay open (a bit each). */
  open: number[];
  stuck: number[];
  /** Crumbly tiles that have been stepped on: tile number and step. */
  crumbs: [number, number][];
  /** -1 where it was found, 0 or 1 carried by that role, 9 used. */
  keys: number[];
  /** Beads got, a bit each. */
  beads: number;
  /** The buttons each role held last step. */
  held: [number, number];
}

/** What a role presses, added up. */
export const KEY = { left: 1, right: 2, jump: 4, brace: 8 } as const;
