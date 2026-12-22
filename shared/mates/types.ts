/**
 * Magnet Mates (docs/MATES-PLAN.md): what a level is made of. A level is built from its number (and, for a Mate Rush, a
 * seed) by build.ts, the same on both devices and in the match room, so only what changes is ever sent.
 *
 * Forward is +z, right is +x, up is +y, in metres; times are in ms of play. Seat 0 is Zip (orange), seat 1 is Zap (blue).
 * Pure data and functions: no page, no clock, no Math.random.
 */
import type { Seat } from '../duo/types';

export type V3 = [number, number, number];

/** Signals that must all be on (`~n`: signal n is off), in groups: any one group will do. */
export type When = number[][];

export type Look = 'hub' | 'wood' | 'metal' | 'stone' | 'ice' | 'bridge' | 'door' | 'wall' | 'drum' | 'hazard' | 'raft' | 'belt' | 'crumble' | 'beat' | 'swap' | 'glow' | 'saw' | 'post';

export interface Box {
  x: number; y: number; z: number;
  sx: number; sy: number; sz: number;
  look: Look;
  /** Whose colour it is painted. */
  seat?: Seat;
  /** Slides by `move` as this act comes on. */
  act?: number;
  move?: V3;
  /** Only there (solid and seen) while this act is on. */
  solid?: number;
  /** Always solid, seen only while this act is on. */
  seen?: number;
  /** Goes there and back for ever. */
  slide?: { by: V3; ms: number; phase: number };
  /** Turns about its middle, radians a second. */
  spin?: number;
  /** A hammer head hanging `len` below (x, y, z), swinging sideways; `stop`: an act that lifts it out of the way. */
  swing?: { len: number; amp: number; ms: number; phase: number; stop?: number };
  /** There for the first 60% of each beat. */
  beat?: { ms: number; phase: number };
  /** Falls a moment after someone stands on it, then comes back: its place in the state's list. */
  crumble?: number;
  ice?: boolean;
  /** Carries you along z at `v` m/s; the other way while `flip` is on. */
  belt?: { v: number; flip?: number };
  /** Throws you up at this speed. */
  bounce?: number;
  /** Knocks you flying from the side. */
  hazard?: boolean;
  /** Worked out by build.ts: does it ever move or vanish? */
  moves?: boolean;
}

export type Signal =
  /** On while its owner stands on it. */
  | { kind: 'plate'; seat: Seat; x: number; y: number; z: number; glyph?: number }
  /** Pressed once by its owner: on for good, or for `ms`. */
  | { kind: 'button'; seat: Seat; x: number; y: number; z: number; ms?: number }
  /** On for good once signal `of` has been on. */
  | { kind: 'ever'; of: number }
  /** On once that seat has reached that hub. */
  | { kind: 'at'; seat: Seat; hub: number }
  /** On while that seat stands on that box. */
  | { kind: 'ride'; seat: Seat; box: number }
  /** On once the question gate at that hub has been played. */
  | { kind: 'gate'; gate: number }
  /** On once that battery is in its socket. */
  | { kind: 'lock'; item: number }
  /** On once the pads have been stepped on in order. */
  | { kind: 'dance'; dance: number };

export interface Act { when: When; ms: number; latch?: boolean }
/** `back`: how far along a mate comes back to after a fall. */
export interface Hub { x: number; y: number; z: number; w: number; d: number; back: number }
export interface Ring { x: number; y: number; z: number; seat: Seat }
export interface Cannon { x: number; y: number; z: number; seat: Seat; v: V3; to: V3 }
export interface Fan { x: number; y: number; z: number; r: number; top: number; act?: number }
/** Someone landing on one end throws whoever stands on the other. `far` is the end that belongs to `seat`. */
export interface Saw { box: number; seat: Seat; near: V3; far: V3; v: V3 }
export interface Item { x: number; y: number; z: number; seat: Seat; socket: V3 }
/** Lava between two depths: it climbs once someone is past `from`, and drops back when anyone there falls. */
export interface Flood { stage: number; x: number; z0: number; z1: number; w: number; y0: number; y1: number; speed: number; from: number }
export interface Dance { pads: number[]; order: number[]; sign: V3 }

/** What a helper (or a test) can see when deciding its next step. */
export interface Ctx {
  sig(i: number): boolean;
  /** How far on an act is, 0 to 1. */
  act(i: number): number;
  /** Is that box there to stand on now, and for `ms` more? */
  there(box: number, ms?: number): boolean;
  /** Would walking from z to z2 along x, starting now, miss every hazard? */
  clear(x: number, z: number, z2: number, y: number): boolean;
  me: { x: number; y: number; z: number; hub: number; ground: boolean; box: number; item: number };
  mate: { x: number; y: number; z: number; hub: number; ground: boolean; box: number; magnet: boolean };
  danceNext(d: number): number;
}
export type Test = (c: Ctx) => boolean;

/** One thing for the helper to do. Every step may be skipped, or wait (`if`) before starting. */
export type Step = { skip?: Test; if?: Test } & (
  | { do: 'go'; x: number; z: number; r?: number }
  /** Jump to a spot or onto a box (it may be moving). */
  | { do: 'jump'; to: V3 | number; from?: [number, number]; high?: boolean }
  /** Wait at a spot until something is so, perhaps holding the magnet. `first`: get to the spot whatever is so. */
  | { do: 'stay'; until: Test; x?: number; z?: number; magnet?: boolean; first?: boolean }
  /** Stand on `x,z` whenever `want` is so, and on `off` when not, until `until`. */
  | { do: 'work'; x: number; z: number; off: [number, number]; want: Test; until: Test }
  | { do: 'ring'; ring: number }
  | { do: 'land'; to: V3 }
  | { do: 'cannon'; cannon: number }
  /** Hold the magnet to fly to the mate. */
  | { do: 'pull' }
  | { do: 'rise'; x: number; z: number; y: number }
  /** Not done yet: `n` steps back. */
  | { do: 'again'; n: number; when: Test }
  | { do: 'bounce'; drum: number; to: V3 });

export interface Stage {
  kind: string;
  /** Fall below this and you're gone. */
  kill: number;
  /** Moon stages: how heavy you are. */
  gravity: number;
  plan: [Step[], Step[]];
  hint: [string, string];
}

export interface Level {
  name: string;
  world: number;
  hubs: Hub[];
  stages: Stage[];
  boxes: Box[];
  signals: Signal[];
  acts: Act[];
  rings: Ring[];
  cannons: Cannon[];
  fans: Fan[];
  saws: Saw[];
  items: Item[];
  floods: Flood[];
  dances: Dance[];
  coins: V3[];
  /** Hubs with a question gate (0 is the start). */
  gates: number[];
  crumbles: number;
  rush: boolean;
}
