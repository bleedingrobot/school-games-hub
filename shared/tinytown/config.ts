/**
 * Every tuning number for Tiny Town, in one place (docs/TINYTOWN-PLAN.md). The screens' How to play, the teacher's About line,
 * the server and the migration's point-rules lines all read these.
 */

/** Bricks every pupil starts with, so the first house goes down before any maths. */
export const START_BRICKS = 40;
/** Questions in one brick cart. */
export const CART_QUESTIONS = 5;
/** Bricks for each right answer in a cart. */
export const BRICKS_PER_RIGHT = 5;
/** Extra bricks when every answer in a cart is right. */
export const PERFECT_BONUS = 5;
/** Bricks a cart gives when the class has maths switched off (no questions). */
export const NO_MATHS_CART = CART_QUESTIONS * BRICKS_PER_RIGHT;
/** Brick carts a day (twice on a Double Turns Day; no limit on an Unlimited day). */
export const CARTS_A_DAY = 6;
/** Hub points come from the first this-many finished carts a day. */
export const POINT_CARTS_A_DAY = 5;
export const POINTS = { cart: 3, perfect: 2 } as const;
/** A town code longer than this is refused (a full 48 x 48 island is far below it). */
export const MAX_TOWN_CODE = 180_000;
/** Achievement goals for town size (pieces built), shared with the migration. */
export const TOWN_SIZES = [1, 50, 200, 500] as const;
