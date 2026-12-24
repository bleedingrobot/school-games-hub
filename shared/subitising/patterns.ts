/**
 * Draws a picture as plain data: where each dot goes, which natural group it belongs to, and the
 * frame or die it sits in. Pure functions of (type, n, random), so a seed always makes the same
 * picture and the tests can check that dots never touch.
 *
 * All pictures live in a 240 x 140 box. The screen scales it.
 */
import { FRAME_CAPACITY, GAP_FILLED, pairOf, type PictureType } from './config';

export const BOX = { width: 240, height: 140 } as const;
/** Dot radius, and the least gap left between two dots. */
export const DOT_R = 11;
export const MIN_GAP = 6;

export interface Dot {
  x: number;
  y: number;
  /** 0 or 1: the colour used when the dots are split into two colours (scaffolding and two-colour pictures). */
  color: 0 | 1;
  /** Dots with the same group number belong together: the "5 and 3" loops in the help view. */
  group: number;
}

export interface Frame {
  x: number;
  y: number;
  cols: number;
  rows: number;
  cell: number;
}

export interface Die {
  x: number;
  y: number;
  size: number;
  /** Degrees the whole die is turned. */
  turn: number;
}

export interface Hand {
  /** The middle of the wrist end of the palm. */
  x: number;
  y: number;
  /** A left hand has its thumb on the right. */
  left: boolean;
  fingers: [boolean, boolean, boolean, boolean, boolean];
}

export interface Picture {
  type: PictureType;
  n: number;
  /** What a "Same number" picture is drawn as. */
  look?: PictureType;
  dots: Dot[];
  frame?: Frame;
  /** A second ten-frame (numbers past ten, or the right-hand picture of "Which has more?"). */
  frame2?: Frame;
  die?: Die;
  die2?: Die;
  /** Dot radius, when smaller than DOT_R. */
  r?: number;
  /** Strings behind a row of beads. */
  strings?: Array<{ x1: number; x2: number; y: number }>;
  /** Plates under equal groups, and the two cards of "Which has more?". */
  plates?: Array<{ x: number; y: number; r: number }>;
  cards?: Array<{ x: number; y: number; w: number; h: number }>;
  /** Hands with fingers up. `fingers` is thumb to little finger. Their dots sit on the fingertips and only show in the help view. */
  hands?: Hand[];
  /** The colours in the picture are meaningful (a two-colour picture): the screen always shows them. */
  twoColour: boolean;
}

/** A random number between 0 and 1. */
export type Random = () => number;

const pick = <T>(rng: Random, items: readonly T[]): T => items[Math.floor(rng() * items.length)];
const between = (rng: Random, lo: number, hi: number) => lo + rng() * (hi - lo);

function rotate(points: ReadonlyArray<readonly [number, number]>, degrees: number): Array<[number, number]> {
  const a = (degrees * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return points.map(([x, y]) => [x * c - y * s, x * s + y * c]);
}

const place = (points: ReadonlyArray<readonly [number, number]>, cx: number, cy: number, color: 0 | 1, group: number): Dot[] =>
  points.map(([x, y]) => ({ x: cx + x, y: cy + y, color, group }));

/** Small tidy arrangements of 1 to 5 dots, the way a person would place them. */
const TEMPLATES: Record<number, ReadonlyArray<readonly [number, number]>> = {
  1: [[0, 0]],
  2: [[-14, -10], [14, 10]],
  3: [[-18, 12], [18, 12], [0, -16]],
  4: [[-15, -15], [15, -15], [-15, 15], [15, 15]],
  5: [[-20, -20], [20, -20], [0, 0], [-20, 20], [20, 20]],
};

const cluster = (k: number, cx: number, cy: number, color: 0 | 1, group: number, flip = false): Dot[] => {
  const base = TEMPLATES[k].map(([x, y]): [number, number] => [flip ? -x : x, y]);
  return place(base, cx, cy, color, group);
};

/** Two clusters side by side, with a clear gap between them: "4 and 3". */
function twoClusters(a: number, b: number, rng: Random, twoColour: boolean): Dot[] {
  const flip = rng() < 0.5;
  const left = cluster(a, 62, 70 + between(rng, -6, 6), 0, 0, flip);
  const right = cluster(b, 178, 70 + between(rng, -6, 6), twoColour ? 1 : 0, 1, !flip);
  return [...left, ...right];
}

/** Pip positions on a die face, on a 3 x 3 grid (-1, 0 or 1 each way), with the group each pip is in. */
const PIPS: Record<number, ReadonlyArray<readonly [number, number, number]>> = {
  1: [[0, 0, 0]],
  2: [[-1, -1, 0], [1, 1, 0]],
  3: [[-1, -1, 0], [0, 0, 0], [1, 1, 0]],
  4: [[-1, -1, 0], [1, -1, 0], [-1, 1, 1], [1, 1, 1]],
  5: [[-1, -1, 0], [1, -1, 0], [0, 0, 1], [-1, 1, 0], [1, 1, 0]],
  6: [[-1, -1, 0], [-1, 0, 0], [-1, 1, 0], [1, -1, 1], [1, 0, 1], [1, 1, 1]],
};
const PIP_GAP = 30;
/** A die turned 45 degrees is drawn smaller so its corners stay well inside the box. */
const TURNED_PIP_GAP = DOT_R * 2 + MIN_GAP;
const TURNED_DIE_SIZE = 87;

function dieFace(n: number, turn: number, cx = BOX.width / 2): { dots: Dot[]; die: Die } {
  const turned = turn % 90 !== 0;
  const gap = turned ? TURNED_PIP_GAP : PIP_GAP;
  const rotated = rotate(PIPS[n].map(([x, y]) => [x * gap, y * gap] as const), turn);
  const dots = rotated.map(([x, y], i) => ({
    x: cx + x,
    y: BOX.height / 2 + y,
    color: 0 as const,
    group: PIPS[n][i][2],
  }));
  return { dots, die: { x: cx, y: BOX.height / 2, size: turned ? TURNED_DIE_SIZE : 2 * PIP_GAP + 2 * DOT_R + 14, turn } };
}

/** A frame of `cols` x `rows` squares, centred in the box. */
function frameOf(cols: number, rows: number, cell: number): Frame {
  return { x: (BOX.width - cols * cell) / 2, y: (BOX.height - rows * cell) / 2, cols, rows, cell };
}
const cellCentre = (f: Frame, col: number, row: number) => ({ x: f.x + (col + 0.5) * f.cell, y: f.y + (row + 0.5) * f.cell });

/**
 * Which squares of a frame hold a counter. Rows: left to right along the top, then the bottom.
 * Pairs: down each column, top then bottom, then the next column. Mixed: squares picked at random.
 */
function filledCells(type: PictureType, n: number, rng: Random): Array<[number, number]> {
  if (type === 'five') return Array.from({ length: n }, (_, i) => [i, 0] as [number, number]);
  if (type === 'ten' || type === 'tenfive') return Array.from({ length: n }, (_, i) => [i % 5, Math.floor(i / 5)] as [number, number]);
  if (type === 'tenpair') return Array.from({ length: n }, (_, i) => [Math.floor(i / 2), i % 2] as [number, number]);
  const all: Array<[number, number]> = [];
  for (let row = 0; row < 2; row++) for (let col = 0; col < 5; col++) all.push([col, row]);
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, n);
}

function framePicture(type: PictureType, n: number, rng: Random): Picture {
  const rows = type === 'five' ? 1 : 2;
  const cols = 5;
  const frame = frameOf(cols, rows, type === 'five' ? 44 : 40);
  const dots = filledCells(type, n, rng).map(([col, row]) => ({ ...cellCentre(frame, col, row), color: 0 as const, group: row }));
  return { type, n, dots, frame, twoColour: false };
}

/** Splits n into two parts, the bigger first, both at least 1 and at most 5. */
function split(n: number, rng: Random): [number, number] {
  const options: Array<[number, number]> = [];
  for (let a = 1; a <= 5; a++) {
    const b = n - a;
    if (b >= 1 && b <= a) options.push([a, b]);
  }
  return pick(rng, options);
}

// ---- The pond and moonlight gardens (24 Dec 2026) ----

/** Where fingertips are, from the wrist, thumb to little finger, on a right hand (thumb on the left). Also used to draw the hand. */
export const FINGERTIPS: ReadonlyArray<readonly [number, number]> = [[-46, -58], [-23, -97], [-5, -104], [13, -98], [29, -82]];

/** The ways a hand shows a number (thumb first), so a child learns the number and not one shape. */
const FINGERS: Record<number, ReadonlyArray<Hand['fingers']>> = {
  1: [[false, true, false, false, false], [true, false, false, false, false]],
  2: [[false, true, true, false, false], [true, true, false, false, false]],
  3: [[false, true, true, true, false], [true, true, true, false, false]],
  4: [[false, true, true, true, true]],
  5: [[true, true, true, true, true]],
};

function handPicture(type: PictureType, n: number, rng: Random): Picture {
  // Two hands show a full five and the rest (what makes 6 to 10 quick to see); which side the five is on varies.
  const counts = n > 5 ? (rng() < 0.5 ? [5, n - 5] : [n - 5, 5]) : [n];
  const hands: Hand[] = counts.map((k, i) => ({
    x: counts.length === 1 ? BOX.width / 2 : i === 0 ? 66 : 174,
    y: 126,
    left: counts.length === 1 ? rng() < 0.5 : i === 0,
    fingers: pick(rng, FINGERS[k]),
  }));
  const dots = hands.flatMap((h, group) =>
    FINGERTIPS.flatMap(([x, y], i) => (h.fingers[i] ? [{ x: h.x + (h.left ? -x : x), y: h.y + y, color: 0 as const, group: counts.length === 1 ? 0 : counts[group] === 5 && group === counts.indexOf(5) ? 0 : 1 }] : [])),
  );
  return { type, n, dots, hands, r: 5, twoColour: false };
}

const BEAD_R = 9.5;
const BEAD_STEP = 21;
/** `k` beads pushed to the left of a string: five of one colour, then five of the other (or `split` of the first). */
function beadRow(k: number, y: number, group: number, split = 5): Dot[] {
  return Array.from({ length: k }, (_, i) => ({ x: 25.5 + i * BEAD_STEP, y, color: (i < split ? 0 : 1) as 0 | 1, group }));
}
const stringAt = (y: number) => ({ x1: 6, x2: BOX.width - 6, y });

function twoStrings(type: PictureType, n: number, a: number, b: number): Picture {
  return { type, n, dots: [...beadRow(a, 45, 0), ...beadRow(b, 95, 1)], strings: [stringAt(45), stringAt(95)], r: BEAD_R, twoColour: true };
}

/** Dots anywhere, never touching: random tries, keeping each that is far enough from the rest. */
function scatter(n: number, rng: Random): Array<[number, number]> {
  for (;;) {
    const out: Array<[number, number]> = [];
    for (let tries = 0; tries < 200 && out.length < n; tries++) {
      const x = between(rng, 40, BOX.width - 40);
      const y = between(rng, 20, BOX.height - 20);
      if (out.every(([p, q]) => Math.hypot(p - x, q - y) >= 2 * DOT_R + MIN_GAP + 4)) out.push([x, y]);
    }
    if (out.length === n) return out;
  }
}

/** Two ten-frames, one above the other: the first always filled first. */
const TWENTY_CELL = 29;
function twentyPicture(type: PictureType, n: number, rng: Random): Picture {
  const width = 5 * TWENTY_CELL;
  const x = (BOX.width - width) / 2;
  const frame: Frame = { x, y: 8, cols: 5, rows: 2, cell: TWENTY_CELL };
  const frame2: Frame = { x, y: BOX.height - 8 - 2 * TWENTY_CELL, cols: 5, rows: 2, cell: TWENTY_CELL };
  const pairs = type === 'teenpair' || type === 'bigpair' || type === 'twentyp';
  const fill: PictureType = pairs ? 'tenpair' : type === 'mixteen' ? 'tenmix' : 'ten';
  const at = (f: Frame, k: number, how: PictureType, group: number) =>
    filledCells(how, k, rng).map(([col, row]) => ({ ...cellCentre(f, col, row), color: 0 as const, group }));
  return { type, n, dots: [...at(frame, 10, 'ten', 0), ...at(frame2, n - 10, fill, 1)], frame, frame2, twoColour: false };
}

/** Bigger numbers of dots in a small space, for one side of "Which has more?": fives and the rest, drawn small. */
const SMALL_R = 7.5;
function sideDots(k: number, cx: number, group: number, rng: Random): Dot[] {
  const parts = k > 5 ? (rng() < 0.5 ? [5, k - 5] : [k - 5, 5]) : [k];
  return parts.flatMap((p, i) =>
    TEMPLATES[p].map(([x, y]) => ({ x: cx + x * 0.72, y: 70 + (parts.length === 1 ? 0 : i === 0 ? -31 : 31) + y * 0.72, color: 0 as const, group })),
  );
}

function morePicture(type: PictureType, code: number, rng: Random): Picture {
  const [a, b] = pairOf(code);
  const cards = [{ x: 8, y: 8, w: 104, h: 124 }, { x: 128, y: 8, w: 104, h: 124 }];
  if (type === 'more') return { type, n: code, dots: [...sideDots(a, 60, 0, rng), ...sideDots(b, 180, 1, rng)], cards, r: SMALL_R, twoColour: false };
  // Ten-frames standing up, so two fit side by side: five down each side, filled in pairs or one side at a time.
  const cell = 22;
  const frame: Frame = { x: 60 - cell, y: 15, cols: 2, rows: 5, cell };
  const frame2: Frame = { ...frame, x: 180 - cell };
  const side = (f: Frame, k: number, group: number) => {
    const pairs = rng() < 0.5;
    return Array.from({ length: k }, (_, i) => ({ ...cellCentre(f, pairs ? i % 2 : Math.floor(i / 5), pairs ? Math.floor(i / 2) : i % 5), color: 0 as const, group }));
  };
  return { type, n: code, dots: [...side(frame, a, 0), ...side(frame2, b, 1)], cards, frame, frame2, r: SMALL_R, twoColour: false };
}

function groupsPicture(code: number): Picture {
  const [a, b] = pairOf(code);
  const centres: ReadonlyArray<readonly [number, number]> =
    a === 2 ? [[70, 70], [170, 70]] : a === 3 ? [[43, 70], [120, 70], [197, 70]] : [[78, 36], [162, 36], [78, 104], [162, 104]];
  const dots = centres.flatMap(([cx, cy], group) => TEMPLATES[b].map(([x, y]) => ({ x: cx + x * 0.74, y: cy + y * 0.74, color: 0 as const, group })));
  return { type: 'groups', n: code, dots, plates: centres.map(([x, y]) => ({ x, y, r: 31 })), r: SMALL_R, twoColour: false };
}

function rowsPicture(code: number): Picture {
  const [a, b] = pairOf(code);
  const dots = Array.from({ length: a * b }, (_, i) => {
    const row = Math.floor(i / b);
    return { x: BOX.width / 2 + ((i % b) - (b - 1) / 2) * 32, y: BOX.height / 2 + (row - (a - 1) / 2) * 25, color: 0 as const, group: row };
  });
  return { type: 'rows', n: code, dots, r: 9, twoColour: false };
}

/** The kinds of picture "Same number" mixes: the one that flashes and the ones to choose from never look alike. */
const MATCH_LOOKS: readonly PictureType[] = ['tenpair', 'beads', 'hands', 'scat'];
const canShow = (type: PictureType, n: number) => (type === 'hands' ? n >= 6 : type !== 'scat' || n <= 6);

/** The answer cards for "Same number": one picture for each number, each in a different look from the flashed one. */
export function matchCards(numbers: readonly number[], flashed: Picture, rng: Random): Picture[] {
  return numbers.map((n) => makePicture(pick(rng, MATCH_LOOKS.filter((t) => t !== flashed.look && canShow(t, n))), n, rng));
}

/** A picture of `n` things in the style of `type`. Throws for a number the type can't make. */
export function makePicture(type: PictureType, n: number, rng: Random): Picture {
  switch (type) {
    case 'line': {
      const dots = Array.from({ length: n }, (_, i) => ({ x: BOX.width / 2 + (i - (n - 1) / 2) * 44, y: BOX.height / 2, color: 0 as const, group: 0 }));
      return { type, n, dots, twoColour: false };
    }
    case 'clus': {
      const jitter = between(rng, -4, 4);
      return { type, n, dots: place(TEMPLATES[n].map(([x, y]) => [x * 1.4, y * 1.4 + jitter] as const), BOX.width / 2, BOX.height / 2, 0, 0), twoColour: false };
    }
    case 'angl': {
      const turn = pick(rng, [-50, -35, -20, 20, 35, 50]);
      const along: ReadonlyArray<readonly [number, number]> = n === 1 ? [[0, 0]] : n === 2 ? [[-26, 0], [26, 0]] : [[-44, 0], [0, 0], [44, 0]];
      return { type, n, dots: place(rotate(along, turn), BOX.width / 2, BOX.height / 2, 0, 0), twoColour: false };
    }
    case 'dice':
    case 'dicet': {
      const { dots, die } = dieFace(n, type === 'dicet' ? 45 : 0);
      return { type, n, dots, die, twoColour: false };
    }
    case 'dots': {
      const [a, b] = split(n, rng);
      return { type, n, dots: twoClusters(a, b, rng, false), twoColour: false };
    }
    case 'pair': {
      const [a, b] = split(n, rng);
      return { type, n, dots: twoClusters(a, b, rng, true), twoColour: true };
    }
    case 'fiveplus': {
      const five = place(TEMPLATES[5], 72, 70, 0, 0);
      const extra = place(TEMPLATES[n - 5], 176, 70, 1, 1);
      return { type, n, dots: [...five, ...extra], twoColour: true };
    }
    case 'five':
    case 'tenfive':
    case 'ten':
    case 'tenpair':
    case 'tenmix':
      return framePicture(type, n, rng);
    case 'hand':
    case 'hands':
      return handPicture(type, n, rng);
    case 'more':
    case 'moreten':
      return morePicture(type, n, rng);
    case 'beads': {
      const y = BOX.height / 2;
      const dots = beadRow(n, y, 0).map((d) => ({ ...d, group: d.color }));
      return { type, n, dots, strings: [stringAt(y)], r: BEAD_R, twoColour: true };
    }
    case 'beadtwo': {
      const [a, b] = split(n, rng);
      return twoStrings(type, n, a, b);
    }
    case 'rack':
      return twoStrings(type, n, 10, n - 10);
    case 'racktwo':
      return twoStrings(type, n, Math.ceil(n / 2), Math.floor(n / 2));
    case 'scat':
      return { type, n, dots: scatter(n, rng).map(([x, y]) => ({ x, y, color: 0 as const, group: 0 })), twoColour: false };
    case 'scattwo': {
      // The colours sit on the left and the right, so the two parts can be seen at a glance.
      const first = split(n, rng)[rng() < 0.5 ? 0 : 1];
      const dots = scatter(n, rng).sort((p, q) => p[0] - q[0]).map(([x, y], i) => ({ x, y, color: (i < first ? 0 : 1) as 0 | 1, group: i < first ? 0 : 1 }));
      return { type, n, dots, twoColour: true };
    }
    case 'parts': {
      const [a, b] = pairOf(n);
      return { type, n, dots: [...cluster(a, 62, 70, 0, 0), ...cluster(b, 178, 70, 1, 1, true)], twoColour: true };
    }
    case 'partbead': {
      const [a, b] = pairOf(n);
      const y = BOX.height / 2;
      const dots = beadRow(a + b, y, 0, a).map((d) => ({ ...d, group: d.color }));
      return { type, n, dots, strings: [stringAt(y)], r: BEAD_R, twoColour: true };
    }
    case 'twodice':
    case 'doubles': {
      const [a, b] = type === 'doubles' ? [n / 2, n / 2] : twoDice(n, rng);
      const [one, two] = [dieFace(a, 0, 64), dieFace(b, 0, 176)];
      return {
        type, n, die: one.die, die2: two.die, twoColour: false,
        dots: [...one.dots.map((d) => ({ ...d, group: 0 })), ...two.dots.map((d) => ({ ...d, group: 1 }))],
      };
    }
    case 'match': {
      const look = pick(rng, MATCH_LOOKS.filter((t) => canShow(t, n)));
      return { ...makePicture(look, n, rng), type, look };
    }
    case 'groups':
      return groupsPicture(n);
    case 'rows':
      return rowsPicture(n);
    case 'teen':
    case 'teenpair':
    case 'big':
    case 'bigpair':
    case 'twenty':
    case 'twentyp':
    case 'mixteen':
      return twentyPicture(type, n, rng);
  }
}

/** Two dice (2 to 6 each) that make n. */
function twoDice(n: number, rng: Random): [number, number] {
  const lo = Math.max(2, n - 6);
  const a = lo + Math.floor(rng() * (Math.min(6, n - 2) - lo + 1));
  return [a, n - a];
}

/** For Missing Spots: a frame with `filled` counters in it. */
export function makeGapPicture(type: PictureType, filled: number, rng: Random): Picture {
  const capacity = FRAME_CAPACITY[type];
  const range = GAP_FILLED[type];
  if (!capacity || !range || filled < range[0] || filled > range[1]) throw new Error(`No Missing Spots picture for ${type} with ${filled}`);
  return capacity === 20 ? twentyPicture(type, filled, rng) : framePicture(type, filled, rng);
}

/** Smallest distance between two dot centres (Infinity for fewer than two dots). */
export function closestPair(dots: readonly Dot[]): number {
  let best = Infinity;
  for (let i = 0; i < dots.length; i++) {
    for (let j = i + 1; j < dots.length; j++) best = Math.min(best, Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y));
  }
  return best;
}

/** The sizes of the natural groups, biggest first: [5, 3] for "5 and 3". */
export function groupSizes(picture: Picture): number[] {
  const counts = new Map<number, number>();
  for (const d of picture.dots) counts.set(d.group, (counts.get(d.group) ?? 0) + 1);
  return [...counts.values()].sort((a, b) => b - a);
}
