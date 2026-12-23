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

const painted = (box: [x: number, y: number, size: number], eyes: [y: number, w: number], nose: number, hat: [y: number, w: number], neck: [y: number, w: number], x = 50): HeadFit => ({
  box: { x: box[0], y: box[1], size: box[2] },
  eyes: { x, y: eyes[0], w: eyes[1] },
  nose,
  hat: { x, y: hat[0], w: hat[1] },
  neck: { x: 50, y: neck[0], w: neck[1] },
});

const PAINTED_DEFAULT = painted([6, 12, 88], [55, 48], 65, [36, 52], [82, 46]);

const PAINTED_FIT: Record<string, HeadFit> = {};

export const headFit = (kind: string, drawn: boolean): HeadFit => (drawn ? DRAWN_FIT : (PAINTED_FIT[kind] ?? PAINTED_DEFAULT));

/** Some hats are taller, wider or float: how much to scale the width, and how far to move down (in hundredths of the box). */
export const HAT_FIT: Record<string, { w?: number; dy?: number }> = {};

/** Face wear that isn't as wide as glasses, or sits on the nose. */
export const FACE_FIT: Record<string, { w?: number; dy?: number; at?: 'nose' }> = {
  'clown-nose': { w: 0.3, at: 'nose' },
  moustache: { w: 0.75, at: 'nose', dy: 4 },
};
