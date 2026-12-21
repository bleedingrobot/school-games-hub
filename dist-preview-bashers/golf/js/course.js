// Course geometry and tuning constants.
//
// The board is a fixed world: x runs right, y runs "north" across the board,
// and z is height. Everything here is in world units, never pixels — the view
// transform is the only thing that knows about screen size, so a resize (or a
// zero-sized measurement taken while the surface is hidden) can never corrupt a
// stored position.

export const W = 800;
export const H = 600;
export const WALL = 18;    // thickness of the outer frame
export const WALL_H = 30;  // how tall walls stand off the turf
export const BORDER_H = 36;

export const BALL_R = 9;
export const CUP_R = 14;
export const CUP_DEPTH = 26;

export const MAX_SPEED = 780; // world units / second at full power
export const MAX_DRAG = 170;  // world units of pull-back for full power

// Constant deceleration per surface, world units / second^2. Constant decel
// (rather than exponential drag) gives the ball a definite stopping point,
// which is what makes a putt feel judged rather than floaty.
export const DECEL_GRASS = 540;
export const DECEL_SAND = 2800;

// Downhill acceleration is GRAVITY * slope. Keeping GRAVITY * (steepest slope
// on any hole) below DECEL_GRASS is what guarantees a ball can never accelerate
// forever down a contour; tools/validate.mjs asserts it.
export const GRAVITY = 1300;

export const STOP_SPEED = 9;      // below this the ball is parked
export const CAPTURE_SPEED = 330; // above this the ball lips out of the cup
export const RESTITUTION = 0.62;

export const BORDER = [
  { x: 0, y: 0, w: W, h: WALL },
  { x: 0, y: H - WALL, w: W, h: WALL },
  { x: 0, y: WALL, w: WALL, h: H - 2 * WALL },
  { x: W - WALL, y: WALL, w: WALL, h: H - 2 * WALL },
];

// ---- terrain ---------------------------------------------------------------
//
// The turf is a sum of radial contours. Each one is a raised cosine, which is
// zero at its rim AND has zero gradient there, so contours drop into the
// surrounding ground with no seam however they overlap. That smoothness is not
// cosmetic: a height field with a step in it is a cliff the ball falls off, and
// a ball that leaves the surface needs a whole airborne physics it does not
// otherwise want.

/** Height of the turf under a point. */
export function terrainZ(hole, x, y) {
  let z = 0;
  for (const c of hole.hills) {
    const dx = x - c.x;
    const dy = y - c.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d >= c.r) continue;
    z += c.amp * 0.5 * (1 + Math.cos((Math.PI * d) / c.r));
  }
  return z;
}

/** Slope of the turf under a point, written into `out` to avoid allocating. */
export function terrainGrad(hole, x, y, out = { dx: 0, dy: 0 }) {
  out.dx = 0;
  out.dy = 0;
  for (const c of hole.hills) {
    const dx = x - c.x;
    const dy = y - c.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d >= c.r || d < 1e-6) continue;
    const dzdd = -c.amp * 0.5 * (Math.PI / c.r) * Math.sin((Math.PI * d) / c.r);
    out.dx += dzdd * (dx / d);
    out.dy += dzdd * (dy / d);
  }
  return out;
}

// ---- movers ----------------------------------------------------------------

/** A mover's rectangle at simulated time `t`. */
export function moverRect(m, t) {
  const c = m.base + m.amp * Math.sin((2 * Math.PI * t) / m.period + (m.phase || 0));
  return m.axis === 'x'
    ? { x: c - m.w / 2, y: m.y, w: m.w, h: m.h }
    : { x: m.x, y: c - m.h / 2, w: m.w, h: m.h };
}

/** Signed velocity of a mover along its axis at time `t`. */
export function moverVel(m, t) {
  const v = m.amp * ((2 * Math.PI) / m.period) * Math.cos((2 * Math.PI * t) / m.period + (m.phase || 0));
  return m.axis === 'x' ? { vx: v, vy: 0 } : { vx: 0, vy: v };
}

// ---- holes -----------------------------------------------------------------

const empty = { blocks: [], posts: [], sand: [], water: [], hills: [], movers: [] };
const hole = (def) => ({ ...empty, ...def });

export const HOLES = [
  hole({
    name: 'First Light',
    par: 2,
    tee: { x: 110, y: 300 },
    cup: { x: 690, y: 300 },
    blocks: [{ x: 388, y: 236, w: 34, h: 128 }],
    hills: [
      { x: 250, y: 128, r: 140, amp: 28 },
      { x: 560, y: 470, r: 130, amp: 23 },
    ],
    hint: 'Pull back like a catapult, then let go.',
  }),

  hole({
    name: 'Dogleg',
    par: 3,
    tee: { x: 96, y: 492 },
    cup: { x: 704, y: 112 },
    blocks: [
      { x: 286, y: 18, w: 34, h: 326 },
      { x: 498, y: 246, w: 34, h: 336 },
    ],
    hills: [{ x: 410, y: 300, r: 150, amp: 31 }],
    hint: 'Under the first wall, over the second.',
  }),

  hole({
    name: 'Sand Belt',
    par: 3,
    tee: { x: 96, y: 300 },
    cup: { x: 706, y: 300 },
    sand: [
      { x: 290, y: 18, w: 180, h: 228 },
      { x: 290, y: 352, w: 180, h: 230 },
    ],
    posts: [{ x: 380, y: 300, r: 26 }],
    hills: [{ x: 706, y: 300, r: 120, amp: -14 }],
    hint: 'Sand kills pace. Thread the gap.',
  }),

  hole({
    name: 'Blue Water',
    par: 3,
    tee: { x: 96, y: 500 },
    cup: { x: 704, y: 104 },
    water: [
      { x: 236, y: 18, w: 170, h: 300 },
      { x: 470, y: 296, w: 170, h: 286 },
    ],
    sand: [{ x: 600, y: 150, w: 140, h: 120 }],
    hills: [{ x: 140, y: 210, r: 130, amp: 31 }],
    hint: 'Water costs a stroke. Take the middle.',
  }),

  hole({
    name: 'The Gate',
    par: 3,
    tee: { x: 110, y: 300 },
    cup: { x: 690, y: 300 },
    blocks: [
      { x: 398, y: 18, w: 32, h: 182 },
      { x: 398, y: 420, w: 32, h: 162 },
    ],
    movers: [{ axis: 'y', x: 398, w: 32, h: 70, base: 310, amp: 50, period: 2.4 }],
    hills: [
      { x: 210, y: 150, r: 120, amp: 22 },
      { x: 610, y: 450, r: 120, amp: 22 },
    ],
    hint: 'Time it — the gate never quite closes.',
  }),

  hole({
    name: 'Bumper Alley',
    par: 4,
    tee: { x: 96, y: 300 },
    cup: { x: 706, y: 300 },
    blocks: [
      { x: 250, y: 18, w: 30, h: 140 },
      { x: 250, y: 442, w: 30, h: 140 },
      { x: 520, y: 18, w: 30, h: 140 },
      { x: 520, y: 442, w: 30, h: 140 },
    ],
    posts: [
      { x: 336, y: 300, r: 30 },
      { x: 432, y: 186, r: 24 },
      { x: 432, y: 414, r: 24 },
      { x: 628, y: 300, r: 22 },
    ],
    hills: [
      { x: 380, y: 90, r: 120, amp: 25 },
      { x: 380, y: 510, r: 120, amp: 25 },
    ],
    hint: 'Bumpers give back what you put in.',
  }),

  hole({
    name: 'The Contours',
    par: 3,
    tee: { x: 96, y: 520 },
    cup: { x: 704, y: 90 },
    sand: [{ x: 640, y: 200, w: 142, h: 120 }],
    hills: [
      { x: 330, y: 300, r: 175, amp: 37 },
      { x: 600, y: 320, r: 150, amp: -28 },
      { x: 180, y: 140, r: 120, amp: 20 },
    ],
    hint: 'Over the crown, through the hollow.',
  }),

  hole({
    name: 'The Spiral',
    par: 4,
    tee: { x: 64, y: 60 },
    cup: { x: 400, y: 300 },
    blocks: [
      { x: 120, y: 100, w: 560, h: 24 },
      { x: 656, y: 100, w: 24, h: 400 },
      { x: 120, y: 476, w: 560, h: 24 },
      { x: 120, y: 240, w: 24, h: 260 },
      { x: 240, y: 200, w: 320, h: 24 },
      { x: 240, y: 200, w: 24, h: 200 },
      { x: 240, y: 376, w: 320, h: 24 },
      { x: 536, y: 296, w: 24, h: 104 },
    ],
    hint: 'Left gap, round, then in from the right.',
  }),

  hole({
    name: 'Grand Finale',
    par: 5,
    tee: { x: 96, y: 520 },
    cup: { x: 716, y: 96 },
    blocks: [
      { x: 250, y: 280, w: 34, h: 302 },
      { x: 520, y: 18, w: 34, h: 302 },
      { x: 620, y: 18, w: 30, h: 150 },
      { x: 620, y: 430, w: 30, h: 152 },
    ],
    movers: [{ axis: 'y', x: 620, w: 30, h: 80, base: 299, amp: 62, period: 2.8 }],
    water: [{ x: 300, y: 400, w: 150, h: 150 }],
    sand: [{ x: 660, y: 150, w: 110, h: 110 }],
    posts: [{ x: 400, y: 190, r: 26 }],
    hills: [
      { x: 380, y: 130, r: 130, amp: 28 },
      { x: 716, y: 500, r: 120, amp: 25 },
    ],
    hint: 'Everything at once. Take your time.',
  }),
];

/** Par for the whole round. */
export const TOTAL_PAR = HOLES.reduce((n, h) => n + h.par, 0);
