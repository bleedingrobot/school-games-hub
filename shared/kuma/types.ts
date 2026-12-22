/**
 * Kuma & Tora (docs/KUMA-PLAN.md): what a level is made of. A level is built from its number and a seed by build.ts, the
 * same on both devices and in the match room, so only what changes is ever sent.
 *
 * Side-on: x goes right, y goes up, in units of about a pixel; times are in ms of play. An animal's place is the middle of
 * its feet. Animal 0 is Kuma the bear, animal 1 is Tora the tiger (either pupil may be either).
 * Pure data and functions: no page, no clock, no Math.random.
 */
export type Who = 0 | 1;
export const KUMA = 0;
export const TORA = 1;

/** Signals that must all be on, in groups: any one group will do. */
export type When = number[][];

export type Look = 'ground' | 'rock' | 'wood' | 'ice' | 'gate' | 'pillar' | 'bridge' | 'raft' | 'lift' | 'plank' | 'lily' | 'crate' | 'crack' | 'log' | 'stump' | 'roof' | 'curb' | 'deck' | 'pan' | 'stone' | 'saw';

export interface Block {
  x0: number; x1: number; y0: number; y1: number;
  look: Look;
  /** Only stood on: jumped through from below. */
  thin?: boolean;
  /** Slides by `move` as this act comes on. */
  act?: number;
  move?: [number, number];
  /** Only there while this act is on (or, with `gone`, while it is off). */
  solid?: number;
  gone?: number;
  /** Goes there and back for ever. */
  slide?: { by: [number, number]; ms: number; phase: number };
  /** Drops a moment after it is stood on, then comes back: its place in the state's list. `light`: Tora is light enough. */
  crumble?: number;
  light?: boolean;
  /** A crate Kuma can push: its place in the state's list. */
  crate?: number;
  ice?: boolean;
}

export type Signal =
  /** On while that animal (or either: null) stands on it. */
  | { kind: 'pad'; who: Who | null; x0: number; x1: number; y: number; label?: string }
  /** On for good once Tora touches it. */
  | { kind: 'lever'; x: number; y: number }
  /** On for good once Kuma stomps on it. */
  | { kind: 'stomp'; x0: number; x1: number; y: number }
  /** On while that crate is on it. */
  | { kind: 'crate'; crate: number; x0: number; x1: number; y: number }
  /** On while that animal stands on that block. */
  | { kind: 'on'; who: Who; block: number }
  /** On once the drums have been hopped on in order. */
  | { kind: 'order'; order: number };

/** `latch`: stays on for good. `hold`: stays on this long after it is let go. */
export interface Act { when: When; ms: number; latch?: boolean; hold?: number }

/** Deep water, `y` its top: Tora can't swim, Kuma can wade up to the chest. `tide`: it goes down to `low` and back. */
export interface Water { x0: number; x1: number; y: number; bed: number; tide?: { low: number; ms: number; phase: number } }
export interface Thorns { x0: number; x1: number; y: number; off?: number }
/** Something that falls from `top` to `y` over and over. */
export interface Drop { x: number; w: number; top: number; y: number; ms: number; phase: number; ice?: boolean }
/** A ball that rolls from x0 to x1 over and over. */
export interface Roller { x0: number; x1: number; y: number; r: number; v: number; ms: number; phase: number }
/** Wind on Tora (Kuma is too heavy): sideways at `vx`, or up. Riding, or just behind Kuma, it can't reach. */
export interface Wind { x0: number; x1: number; y0: number; y1: number; vx?: number; lift?: boolean; act?: number }
/** Kuma's stomp on [x0, x1] throws Tora off [t0, t1]. */
export interface Saw { x0: number; x1: number; t0: number; t1: number; y: number; v: [number, number] }
export interface Order { pads: number[]; order: number[]; sign: [number, number]; see: number }

/** `x`, `y`: the flag; animals come back beside it. */
export interface Flag { x: number; y: number }

/** What the computer's animal (or a test) can see when deciding its next step. */
export interface Ctx {
  sig(i: number): boolean;
  act(i: number): number;
  me: Seen;
  mate: Seen;
  crate(i: number): number;
  order(i: number): number;
  lamp(i: number): boolean;
}
export interface Seen { x: number; y: number; ground: boolean; block: number; ride: boolean; out: boolean; flag: number }
export type Test = (c: Ctx) => boolean;

/** One thing for the computer's animal to do. `skip`: not needed any more. `lamp`: only when it is out to get every lantern. */
export type Step = { skip?: Test; if?: Test; lamp?: number } & (
  /** Walk there, over whatever is in the way. `r`: near enough. `look`: only set off once the next so many ms are safe. */
  | { do: 'go'; x: number; r?: number; look?: number }
  /** Jump to a spot or onto a block (it may be moving). */
  | { do: 'jump'; to: [number, number] | number; tol?: number }
  /** Wait (at a spot) until something is so. */
  | { do: 'stay'; until: Test; x?: number }
  /** Hop on Kuma's head. */
  | { do: 'ride' }
  /** Jump and stomp at a spot until something is so. */
  | { do: 'stomp'; x: number; until: Test }
  /** From the top again. */
  | { do: 'again' }
  | { do: 'push'; crate: number; to: number });

export interface Stage {
  kind: string;
  /** Fall below this and you're gone. */
  kill: number;
  plan: [Step[], Step[]];
  hint: [string, string];
}

export interface Level {
  name: string;
  world: number;
  flags: Flag[];
  stages: Stage[];
  blocks: Block[];
  signals: Signal[];
  acts: Act[];
  crates: [number, number][];
  waters: Water[];
  thorns: Thorns[];
  drops: Drop[];
  rollers: Roller[];
  winds: Wind[];
  saws: Saw[];
  orders: Order[];
  lamps: [number, number][];
  /** Flags with a campfire break (0 is the start). */
  fires: number[];
  crumbles: number;
  trek: boolean;
}
