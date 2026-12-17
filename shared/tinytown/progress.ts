/**
 * A pupil's Tiny Town progress as the server saves it (tinytown_saves.progress), and the pure sums on it. The town itself is
 * saved beside it (tinytown_saves.town, Little City's town code) and counted with bricks.ts.
 *
 * Exports (keep stable): Progress, emptyProgress, readProgress, cartBricks, addCart, nextStep, NEXT_STEPS
 */
import { MAP_COUNT } from './maps';
import { BRICKS_PER_RIGHT, CART_QUESTIONS, NO_MATHS_CART, PERFECT_BONUS, START_BRICKS } from './config';

export interface Progress {
  /** Every brick ever earned, the 40 start bricks included. The town may use up to this many. */
  bricksEarned: number;
  /** Brick carts finished. */
  carts: number;
  /** Carts with every answer right. */
  perfect: number;
  /** Right answers in carts, all time. */
  right: number;
  /** The most pieces the saved town has ever had (for the town-size achievements and trophy). */
  piecesBest: number;
  /** The first-go guide has been seen (or skipped). */
  guideDone: boolean;
  /** The highest map open (1 to 5, maps.ts). A map stays open once opened. */
  maps: number;
}

export const emptyProgress = (): Progress => ({ bricksEarned: START_BRICKS, carts: 0, perfect: 0, right: 0, piecesBest: 0, guideDone: false, maps: 1 });

const whole = (v: unknown, min = 0): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.floor(v)) : min);

/** Any saved progress, with every field it should have (junk and old saves come back usable). */
export function readProgress(raw: unknown): Progress {
  const p = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    bricksEarned: whole(p.bricksEarned, START_BRICKS),
    carts: whole(p.carts),
    perfect: whole(p.perfect),
    right: whole(p.right),
    piecesBest: whole(p.piecesBest),
    guideDone: p.guideDone === true,
    maps: Math.min(MAP_COUNT, whole(p.maps, 1)),
  };
}

/** The bricks a finished cart gives: 5 a right answer and 5 more for all right; a whole cart with maths off. */
export function cartBricks(right: number, maths: boolean): number {
  if (!maths) return NO_MATHS_CART;
  const r = Math.max(0, Math.min(CART_QUESTIONS, Math.floor(right)));
  return r * BRICKS_PER_RIGHT + (r === CART_QUESTIONS ? PERFECT_BONUS : 0);
}

export function addCart(p: Progress, right: number, maths: boolean): { progress: Progress; bricks: number; perfect: boolean } {
  const bricks = cartBricks(right, maths);
  const perfect = maths && right >= CART_QUESTIONS;
  return {
    bricks,
    perfect,
    progress: {
      ...p,
      bricksEarned: p.bricksEarned + bricks,
      carts: p.carts + 1,
      perfect: p.perfect + (perfect ? 1 : 0),
      right: p.right + (maths ? Math.max(0, Math.min(CART_QUESTIONS, right)) : 0),
      guideDone: true,
    },
  };
}

/** The next-step line's words (fixed, so Bella has a clip for each). */
export const NEXT_STEPS = {
  first: 'Tap a house on the bottom bar, then tap the island to build.',
  firstCart: 'Tap Get bricks to fill your brick cart with maths.',
  low: 'You are nearly out of bricks. Tap Get bricks!',
  build: 'Keep building! Try putting houses next to each other.',
  noCarts: 'No brick carts left today. Build with the bricks you have!',
} as const;

/** One sentence, one action: what to do next. `used` is bricks in the town now, `cartsLeft` null when unlimited. */
export function nextStep(p: Progress, used: number, cartsLeft: number | null): string {
  const left = p.bricksEarned - used;
  if (used === 0) return NEXT_STEPS.first;
  if (left <= 5) return cartsLeft === 0 ? NEXT_STEPS.noCarts : p.carts === 0 ? NEXT_STEPS.firstCart : NEXT_STEPS.low;
  if (p.carts === 0 && used >= 15) return NEXT_STEPS.firstCart;
  return NEXT_STEPS.build;
}
