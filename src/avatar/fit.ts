/**
 * Where the painted pieces sit on each head, in the avatar's 100 × 100 box (docs/AVATAR-PLAN.md). Look at every change on
 * the sheet page: preview/avatar.
 */
export interface HeadFit {
  /** The painted head's own box. Drawn heads have none. */
  box?: { x: number; y: number; size: number };
  /** The middle between the eyes, and how wide glasses are. */
  eyes: { x: number; y: number; w: number };
  /** The middle of the nose (clown nose) and just under it (moustache). */
  nose: number;
  /** Where the bottom of a hat sits, and how wide it is. */
  hat: { x: number; y: number; w: number };
  neck: { x: number; y: number; w: number };
}

export const DRAWN_FIT: HeadFit = { eyes: { x: 50, y: 54, w: 48 }, nose: 62, hat: { x: 50, y: 39, w: 58 }, neck: { x: 50, y: 78, w: 50 } };

/** Painted heads are square pictures in this box, bottom edge on the circle's. */
const BOX = { x: 6, y: 12, size: 88 };

/**
 * [eyes x, eyes y, glasses wide, nose y, hat's brim y, hat wide, neck wear's top y, hat x], measured on the painting in
 * hundredths of its size.
 */
const MEASURED: Record<string, readonly number[]> = {
  'astro-cat': [49, 44, 50, 50, 16, 60, 71],
  bunny: [49, 55, 52, 60, 34, 44, 78],
  dino: [53, 45, 50, 55, 16, 52, 78, 50],
  dragon: [50, 47, 50, 56, 28, 42, 74],
  fox: [50, 49, 52, 56, 26, 46, 73],
  'galaxy-fox': [48.5, 54, 56, 62, 30, 46, 79],
  ginger: [50, 37, 50, 45, 17, 52, 63],
  goblin: [49.5, 43, 56, 52, 21, 52, 69],
  'gold-dragon': [48, 52, 56, 61, 30, 46, 80],
  kiwi: [49, 41, 54, 53, 17, 52, 79],
  lion: [50, 46, 46, 54, 22, 46, 77],
  'ninja-cat': [52, 51, 64, 61, 26, 60, 78],
  owl: [49, 42, 64, 50, 15, 62, 68],
  penguin: [50, 42, 54, 49, 14, 58, 71],
  phoenix: [50, 50, 48, 58, 30, 40, 75],
  'red-panda': [49.5, 47, 50, 53, 20, 58, 75],
  'robo-hero': [49.5, 44, 58, 57, 15, 62, 77],
  shark: [45, 48, 56, 56, 21, 60, 82, 49],
  tiger: [48, 45, 50, 53, 18, 58, 76],
  unicorn: [53, 56, 48, 64, 35, 42, 79],
  wolf: [49, 51, 58, 56, 26, 48, 78],
  yeti: [50, 51, 68, 60, 20, 58, 85],
};

function paintedFit([ex, ey, ew, nose, hy, hw, ny, hx = ex]: readonly number[]): HeadFit {
  const k = BOX.size / 100;
  const X = (x: number) => BOX.x + x * k;
  const Y = (y: number) => BOX.y + y * k;
  return { box: BOX, eyes: { x: X(ex), y: Y(ey), w: ew * k }, nose: Y(nose), hat: { x: X(hx), y: Y(hy), w: hw * k }, neck: { x: 50, y: Y(ny), w: 46 } };
}

const PAINTED_FIT = new Map(Object.entries(MEASURED).map(([kind, m]) => [kind, paintedFit(m)]));
const PAINTED_DEFAULT = paintedFit([50, 47, 54, 56, 22, 52, 76]);

/** With a hat on, everything but the background shrinks this much towards the bottom, so the hat has room above. */
export const HAT_ROOM = 0.84;

export const headFit = (kind: string, drawn: boolean): HeadFit => (drawn ? DRAWN_FIT : (PAINTED_FIT.get(kind) ?? PAINTED_DEFAULT));

/** Some hats are taller, wider or float: how much to scale the width, and how far to move down (in hundredths of the box). */
export const HAT_FIT: Record<string, { w?: number; dy?: number }> = {};

/** Face wear that isn't as wide as glasses, or sits on the nose. */
export const FACE_FIT: Record<string, { w?: number; dy?: number; at?: 'nose' }> = {
  'clown-nose': { w: 0.3, at: 'nose' },
  moustache: { w: 0.75, at: 'nose', dy: 4 },
};
