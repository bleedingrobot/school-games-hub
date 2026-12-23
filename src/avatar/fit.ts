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
  /** Just under the chin, where neck wear starts. */
  neck: number;
}

export const DRAWN_FIT: HeadFit = { eyes: { x: 50, y: 54, w: 48 }, nose: 62, hat: { x: 50, y: 41, w: 62 }, neck: 78 };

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
  return { box: BOX, eyes: { x: X(ex), y: Y(ey), w: ew * k }, nose: Y(nose), hat: { x: X(hx), y: Y(hy), w: hw * k }, neck: Y(ny) };
}

const PAINTED_FIT = new Map(Object.entries(MEASURED).map(([kind, m]) => [kind, paintedFit(m)]));
const PAINTED_DEFAULT = paintedFit([50, 47, 54, 56, 22, 52, 76]);

/** With a hat on, everything but the background shrinks this much towards the bottom, until the hat's top fits inside. */
export function hatRoom(drawn: boolean, fit: HeadFit, hat: string) {
  const h = HAT_FIT[hat];
  if (!h) return 1;
  const top = fit.hat.y + fit.hat.w * ((h.dy ?? 0) - h.w * h.tall);
  return Math.min(drawn ? 0.84 : 0.8, 98 / (100 - top));
}

export const headFit = (kind: string, drawn: boolean): HeadFit => (drawn ? DRAWN_FIT : (PAINTED_FIT.get(kind) ?? PAINTED_DEFAULT));

/**
 * Each hat, in head widths: how wide the painting is, how tall (in its own widths), and how far its bottom edge sits below the brim line. `behind`: a
 * headband whose hoop goes behind the head. `hair`: narrow or open, so hair still shows round it.
 */
export const HAT_FIT: Record<string, { w: number; tall: number; dy?: number; behind?: true; hair?: true }> = {
  party: { w: 0.62, tall: 1.41, hair: true },
  sunhat: { w: 1.4, tall: 0.61 },
  flowers: { w: 1.15, tall: 0.95, dy: 0.62, behind: true, hair: true },
  chef: { w: 0.88, tall: 1.04, hair: true },
  pirate: { w: 1.3, tall: 0.5 },
  'frog-hat': { w: 1.08, tall: 0.84 },
  cowboy: { w: 1.38, tall: 0.66, dy: 0.04 },
  viking: { w: 1.25, tall: 0.96, dy: 0.32 },
  wizard: { w: 1.2, tall: 0.8 },
  detective: { w: 1.12, tall: 0.93, dy: 0.32 },
  'cat-ears': { w: 1.2, tall: 0.95, dy: 0.52, behind: true, hair: true },
  propeller: { w: 1.08, tall: 0.84 },
  jester: { w: 1.38, tall: 0.66 },
  'top-hat': { w: 1.22, tall: 0.75 },
  'uni-horn': { w: 1, tall: 1.31, dy: 0.52, behind: true, hair: true },
  halo: { w: 0.85, tall: 0.3, dy: -0.4, hair: true },
  graduate: { w: 1.2, tall: 0.8, hair: true },
  miner: { w: 1.2, tall: 0.73 },
  laurel: { w: 1.12, tall: 0.44, dy: 0.12, hair: true },
  mushroom: { w: 1.2, tall: 0.61 },
  santa: { w: 1.08, tall: 0.94 },
  'dragon-horns': { w: 1.35, tall: 0.97, dy: 0.62, behind: true, hair: true },
  'ice-crown': { w: 1.02, tall: 0.7 },
  'gold-crown': { w: 0.98, tall: 0.88 },
};

/** Neck wear: how wide, and whether it hangs from the chin or its bottom (a pendant) sits at the foot of the circle. */
export const NECK_FIT: Record<string, { w: number; from: 'chin' | 'foot'; up?: number }> = {
  'bow-tie': { w: 36, from: 'chin' },
  scarf: { w: 44, from: 'chin', up: 9 },
  cape: { w: 62, from: 'chin' },
  lei: { w: 46, from: 'foot' },
  medal: { w: 25, from: 'foot' },
  gem: { w: 42, from: 'foot' },
  chain: { w: 38, from: 'foot' },
  'fur-cloak': { w: 58, from: 'foot' },
};

/** Face wear that isn't as wide as glasses, or sits on the nose. */
export const FACE_FIT: Record<string, { w?: number; dy?: number; at?: 'nose' }> = {
  'clown-nose': { w: 0.3, at: 'nose' },
  moustache: { w: 0.75, at: 'nose', dy: 4 },
};
