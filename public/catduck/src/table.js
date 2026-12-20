// The table: every wall, bumper, target, rollover, ramp and lane of the
// CatDuck pond, in one place, so the layout can be read and tuned here.
// Units are table units; the table is 480 wide and 800 tall, y grows down.

export const TABLE_WIDTH = 480;
export const TABLE_HEIGHT = 800;
export const BALL_RADIUS = 9;
export const GRAVITY = 1600;
export const MAX_SPEED = 1500;

/** A wall segment: {ax, ay, bx, by, rest, tag, id}. */
function seg(ax, ay, bx, by, rest, tag, id) {
  return { ax, ay, bx, by, rest, tag: tag || 'wall', id: id || null };
}

/** Points of the top arch: a half circle from the left wall to the right. */
function archSegments(cx, cy, r, steps) {
  const out = [];
  let prev = { x: cx - r, y: cy };
  for (let i = 1; i <= steps; i += 1) {
    const a = Math.PI - (i / steps) * Math.PI;
    // Minus: the arch bulges UP, over the table, not down into it.
    const p = { x: cx + Math.cos(a) * r, y: cy - Math.sin(a) * r };
    out.push(seg(prev.x, prev.y, p.x, p.y, 0.15));
    prev = p;
  }
  return out;
}

export function buildTable() {
  const walls = [];

  // Top arch and side walls. Many short segments and a low bounce, so a
  // fast ball rolls along the arch instead of bouncing off it.
  walls.push(...archSegments(240, 200, 200, 32));
  walls.push(seg(40, 200, 40, 690, 0.4)); // left wall
  walls.push(seg(440, 200, 440, 640, 0.4)); // right wall, plunger lane side

  // Plunger lane: divider, a curved roof that turns a launched ball left
  // into play, and the floor the ball rests on. The roof is a quarter
  // circle: each of its short segments meets a rising ball with a normal
  // pointing down-left, so the ball is steered around the corner instead
  // of bouncing straight back down the lane off the arch. (No separate
  // launch guide: one was tried and it made a pocket at the top that
  // spat the ball back down the right side.)
  walls.push(seg(408, 250, 408, 640, 0.4)); // lane divider
  walls.push(seg(440, 170, 436, 154, 0.5)); // lane roof, outer
  walls.push(seg(436, 154, 424, 142, 0.5)); // lane roof, middle
  walls.push(seg(424, 142, 408, 138, 0.5)); // lane roof, inner
  walls.push(seg(408, 712, 440, 712, 0.2)); // plunger floor

  // Bottom funnels: the pit between the flippers drains; the side walls
  // guide everything else there or to a flipper.
  walls.push(seg(40, 690, 150, 772, 0.4)); // left funnel
  walls.push(seg(440, 690, 330, 772, 0.4)); // right funnel

  // Games Hub: a bank across the old left outlane. Nearly nine balls in ten fell down it without ever reaching a flipper;
  // now a ball on the left wall rolls over the bank into the inlane and on to the left flipper.
  walls.push(seg(40, 545, 90, 590, 0.3));
  walls.push(seg(408, 572, 390, 590, 0.3)); // and the thin slot on the right, which dropped a ball past the flipper too

  // Outlane / inlane dividers. The dividers stop above the funnels and
  // meet the inlane guides: a divider that runs down to the funnel makes
  // a V that wedges the ball instead of draining it.
  walls.push(seg(90, 590, 90, 700, 0.4)); // left divider
  walls.push(seg(390, 590, 390, 700, 0.4)); // right divider

  // Inlane guides: shallow diagonals that carry a ball from its inlane
  // onto its flipper's pivot. They slope gently, so the gap to the
  // funnel below WIDENS toward the flipper and the ball cannot wedge.
  // Games Hub: they end level with the top of the flipper, not at its pivot: the step there was a notch a ball sat in for good.
  walls.push(seg(90, 692, 174, 709, 0.4)); // left inlane guide
  walls.push(seg(390, 692, 306, 709, 0.4)); // right inlane guide

  // Slingshot triangles: three faces each; the faces kick on contact.
  // Games Hub: each bottom tip sits well above its inlane guide, so a ball (18 wide) rolls under it to the flipper. In the
  // original the tips nearly touched the guides, which closed the inlanes into pockets that trapped the ball for good.
  const slingshots = [
    {
      id: 'sling-left',
      points: [
        [120, 612],
        [168, 638],
        [145, 674],
      ],
    },
    {
      id: 'sling-right',
      points: [
        [360, 612],
        [312, 638],
        [335, 674],
      ],
    },
  ];
  for (const s of slingshots) {
    const [a, b, c] = s.points;
    walls.push(seg(a[0], a[1], b[0], b[1], 0.6, 'slingshot', s.id));
    walls.push(seg(b[0], b[1], c[0], c[1], 0.6, 'slingshot', s.id));
    walls.push(seg(c[0], c[1], a[0], a[1], 0.6, 'slingshot', s.id));
  }

  // Fish standup targets: three on the left, two ducklings on the lane
  // divider's face. A hit lights one; all five lit is the pond bonus.
  const targets = [
    { id: 'fish-1', ax: 64, ay: 380, bx: 64, by: 414, lit: false, kind: 'fish' },
    { id: 'fish-2', ax: 64, ay: 430, bx: 64, by: 464, lit: false, kind: 'fish' },
    { id: 'fish-3', ax: 64, ay: 480, bx: 64, by: 514, lit: false, kind: 'fish' },
    { id: 'duck-1', ax: 408, ay: 390, bx: 408, by: 424, lit: false, kind: 'duck' },
    { id: 'duck-2', ax: 408, ay: 440, bx: 408, by: 474, lit: false, kind: 'duck' },
  ];
  for (const t of targets) {
    walls.push(seg(t.ax, t.ay, t.bx, t.by, 0.5, 'target', t.id));
  }

  // Pop bumpers: lily pads that throw the ball away.
  const bumpers = [
    { id: 'pad-1', x: 170, y: 250, r: 26, flash: 0 },
    { id: 'pad-2', x: 310, y: 250, r: 26, flash: 0 },
    { id: 'pad-3', x: 240, y: 330, r: 26, flash: 0 },
  ];

  // Top rollovers: light C, A, T. All three lit doubles the score.
  const rollovers = [
    { id: 'roll-c', letter: 'C', x: 150, y: 150, r: 15, lit: false, armed: true },
    { id: 'roll-a', letter: 'A', x: 240, y: 140, r: 15, lit: false, armed: true },
    { id: 'roll-t', letter: 'T', x: 330, y: 150, r: 15, lit: false, armed: true },
  ];

  // Ramps: the ball enters the mouth, rides a raised Bezier track, and
  // comes out at the top on the other side. Each completed ramp lights
  // the next DUCK letter.
  const ramps = [
    {
      id: 'ramp-left',
      mouth: { x: 96, y: 470, r: 30 },
      path: [
        { x: 96, y: 470 },
        { x: 50, y: 280 },
        { x: 150, y: 120 },
        { x: 380, y: 140 },
      ],
      exitSpeed: 520,
    },
    {
      id: 'ramp-right',
      mouth: { x: 384, y: 470, r: 30 },
      path: [
        { x: 384, y: 470 },
        { x: 430, y: 280 },
        { x: 330, y: 120 },
        { x: 100, y: 140 },
      ],
      exitSpeed: 520,
    },
  ];

  // Flipper pivots. Angles are radians, y down: a left flipper at rest
  // points down-right toward the drain, and snaps up when pressed.
  const flippers = {
    left: { side: 'left', px: 176, py: 716, rest: 0.56, active: -0.5 },
    right: { side: 'right', px: 304, py: 716, rest: Math.PI - 0.56, active: Math.PI + 0.5 },
  };

  return {
    walls,
    slingshots,
    bumpers,
    targets,
    rollovers,
    ramps,
    flippers,
    plunger: { x: 424, restY: 703 },
    // Games Hub: a one-way gate at the top of the launch lane, shut once the ball is on the table. Without it, balls off the
    // ramp fell back down the lane and were lost with no flipper near them.
    gate: seg(408, 138, 408, 250, 0.4),
    drainY: 780,
    saveLaneX: 408, // a ball right of this line at the bottom is saved to the plunger
  };
}
