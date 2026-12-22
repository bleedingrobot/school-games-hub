/** One round of Kitchen Sync as the room keeps it: plain JSON (docs/game-guide/12-two-player-live.md). */
import type { QuestionBreak } from '../duo/break';
import type { Seat } from '../duo/types';
import type { RecipeId } from './food';

export const MAX_ZEST = 6;
export const ZEST_MS = 10_000;
export const SPEED = 3.5;
export const CHOP_MS = 1800;
export const WASH_MS = 1500;
/** Orders waiting at once. */
export const MAX_ORDERS = 4;
export const LAST_MS = 30_000;
export const BELT_MS = 700;

/** Kitchen tools a chef can bring, won with stars (save.ts), by number. */
export const TOOL = { none: 0, shoes: 1, knife: 2, plates: 3, zest: 4, timer: 5, clock: 6 } as const;
export const TOOLS_N = 7;
export const HATS_N = 10;

/** Why a chef would go somewhere next: the hint a pupil sees, and what the computer chef is up to. */
export type Why = 'fetch' | 'chop' | 'cook' | 'take' | 'plate' | 'add' | 'serve' | 'wash' | 'put' | 'bin';
export interface Todo { cell: number; why: Why; tok: string }

export interface Order { id: number; r: RecipeId; left: number; all: number; vip: boolean }
/** Something on (or in) a pan, pot, oven or mixer. `out` once everything is in; done when `ms` reaches the combo's. */
export interface Cooking { in: string[]; out: string; ms: number; all: number }

export interface Bot { goal: Todo | null; way: number[]; wait: number }
export interface Chef {
  x: number; y: number; d: number;
  hold: string;
  /** The board or sink this chef is working at (-1: none), and where they stood when they began. */
  work: number;
  wx: number; wy: number;
  zest: number;
  boost: number;
  /** Goes up each time the room puts this chef somewhere; a device answers with it, so old places are ignored. */
  ep: number;
  bot: Bot | null;
  /** Time since they last did something. */
  idle: number;
  hat: number; tool: number;
  /** New to the game: show what to do next all the time. */
  tip: boolean;
  served: number;
  /** Their pupil has used a bench this go (no stars for only watching the helper). */
  did?: boolean;
}
/** Something that just happened, for sounds and pop-ups: its number, when, what, where, how much and who. */
export type Happening = [n: number, at: number, kind: string, cell: number, val: string | number, seat: Seat];

export interface KitchenState {
  lv: number;
  t: number;
  /** Real time, breaks as well. */
  now: number;
  random: number;
  q: QuestionBreak | null;
  breaks: number;
  /** What is on each bench, board or belt. */
  on: Record<number, string>;
  /** How far each thing on a board is chopped, ms. */
  chop: Record<number, number>;
  cook: Record<number, Cooking>;
  clean: number;
  dirty: number;
  /** Eaten off, on their way back to the sink. */
  away: number[];
  wash: number;
  belt: number;
  orders: Order[];
  next: number;
  ids: number;
  points: number;
  served: number;
  combo: number;
  lost: number;
  chefs: [Chef, Chef];
  /** Dinner Rush: ms on the clock. */
  left: number;
  log: Happening[];
  logs: number;
  done: number;
}

export function rnd(s: { random: number }): number {
  s.random = (s.random + 0x6d2b79f5) >>> 0;
  let t = s.random;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
