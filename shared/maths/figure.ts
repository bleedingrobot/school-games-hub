/**
 * A small picture shown above a question (James, 24 Nov 2026: "small pictures from the start" for angle and shape questions).
 *
 * A figure only ever adds to a question: the question's `parts` (and `spoken`) always say everything needed to answer it, so a
 * game that shows only the parts still works, and the server never has to check a picture. Labels are short strings: '50°',
 * '6 cm', '?' (the thing asked, drawn highlighted) or '' (no label).
 *
 * src/maths/Figure.tsx draws these as SVG inside `QuestionModal`.
 */
export type Figure =
  /** A triangle. `angles` are the corner labels, bottom-left, bottom-right, top. `equal` marks equal sides with ticks. */
  | { kind: 'triangle'; angles: [string, string, string]; equal?: 'two' | 'three' }
  /** Angles side by side on a straight line (2 or 3). */
  | { kind: 'line'; angles: string[] }
  /** Angles round a point (3 or 4), adding to 360°. */
  | { kind: 'point'; angles: string[] }
  /** Two straight lines crossing: `angles[0]` and `angles[1]` are vertically opposite. */
  /** `next` puts `angles[1]` in the angle beside `angles[0]` on the same line (they add to 180°), not opposite it. */
  | { kind: 'crossing'; angles: [string, string]; next?: boolean }
  /** A right angle split in two. */
  | { kind: 'right-angle'; angles: [string, string] }
  /** A rectangle (or square) with its side labels, and a label inside (its area, or '?'). */
  | { kind: 'rectangle'; width: string; height: string; inside?: string }
  /** A triangle drawn with its base and dashed height. */
  /** `right` draws it as a right-angled triangle, the height up its left side. */
  | { kind: 'triangle-area'; base: string; height: string; inside?: string; right?: boolean }
  | { kind: 'parallelogram'; base: string; height: string; inside?: string }
  | { kind: 'trapezium'; top: string; bottom: string; height: string; inside?: string }
  /** A box (rectangular prism) or cube; for a cube only `length` is labelled. */
  | { kind: 'cuboid'; length: string; width: string; height: string; cube?: boolean }
  /** A triangular prism. `end` writes the area of its end inside it (then `base` and `height` are ''). */
  | { kind: 'prism'; base: string; height: string; length: string; end?: string }
  | { kind: 'circle'; radius?: string; diameter?: string }
  /** A regular polygon: with a `label`, one exterior angle marked; without, plain, or `cut` into triangles (Help me). */
  | { kind: 'polygon'; sides: number; label?: string; cut?: boolean }
  /** Compass points: the turn from `from` to `to`, clockwise. With no `to`, an arrow shows the way you face (`from`). */
  | { kind: 'compass'; from: string; to?: string }
  /** A plain outline of a named shape; `side` labels its lowest side ("10 cm", for a perimeter question). */
  | { kind: 'shape'; name: ShapeName; side?: string }
  /** A simple line drawing of a solid shape (Year 2 "naming shapes"): hidden edges dashed, no labels. */
  | { kind: 'solid'; name: SolidName }
  /** A small first-quadrant grid (axes numbered from 0, `size` 4-10) with dots. */
  /** `four` draws all four quarters, −size to size both ways. */
  | { kind: 'grid'; size: number; points: { x: number; y: number; label?: string }[]; four?: true }
  /** A circle cut into equal parts, the first `shaded` coloured. */
  /** `colour` fills the shaded parts in that colour (the one the question names); grey without it. */
  | { kind: 'spinner'; parts: number; shaded: number; colour?: SpinnerColour }
  /** One angle, 1° to 359°, opening anticlockwise from a flat arm (Year 5 "kinds of angles"). The box shows a "Help me" button
   *  with every kind of angle and its name beside this picture (James, 26 Nov 2026). */
  | { kind: 'angle'; degrees: number }
  /** An analogue clock face showing `hour` (1-12) and `minute` (0-59, a multiple of 5). */
  | { kind: 'clock'; hour: number; minute: number }
  /** A small graph to read (PAT "Reading pictograms, bar graphs and tables"): the numbers are only in the picture. */
  | GraphFigure
  /** A measuring tool to read (PAT "Reading rulers, jugs and scales"): the reading is only in the picture. */
  | ScaleFigure
  /** A bag of counters to pick from (PAT chance): each colour its own shape, so colour-blind pupils can tell them apart. */
  | BagFigure
  /** Statistics and shape pictures (docs/plans/ladder-gaps/PLAN.md, 23 Dec 2026), drawn by src/maths/GapFigures.tsx. */
  | GapFigure;

/**
 * The pictures of the 31 gap skills. In all of them the thing to read is only in the picture, like the graphs and rulers above.
 */
export type GapFigure =
  /** Tally marks: bundles of five, then the rest. */
  | { kind: 'tally'; n: number }
  /** A dot plot: a number line of labels with one dot stacked for each child. */
  | { kind: 'dots'; labels: string[]; values: number[]; title: string }
  /** A clustered bar graph: two bars for each label, plain (names[0]) and striped (names[1]), with a key. */
  | { kind: 'bars2'; labels: string[]; a: number[]; b: number[]; names: [string, string]; step: 1 | 2 }
  /** A line graph over time: points joined up, a gridline every `step` from `from`. */
  | { kind: 'linegraph'; labels: string[]; values: number[]; from: number; step: 1 | 2 | 5; unit: string; title: string }
  /** Things to compare, lettered A, B, C (D): pencils lying down (longer) or towers standing up (taller). Sizes 1 to 10. */
  | { kind: 'compare'; thing: 'pencil' | 'tower'; sizes: number[] }
  /** Three emoji: one above the other (`way` 'up', first at the top), or in a row ('across', first at the left). */
  | { kind: 'places'; way: 'up' | 'across'; things: [string, string, string] }
  /** An arrow before and after a turn. `from` is quarter turns clockwise from up, `turn` is 1 to 4 quarter turns. */
  | { kind: 'arrow-turn'; from: number; turn: number; left?: boolean }
  /** A letter-and-number map, `size` squares each way (A across the bottom, 1 at the bottom), with an emoji in some squares. */
  | { kind: 'map'; size: number; things: { at: string; emoji: string }[] }
  /** A flag shape and where it went: flipped over a mirror line, slid along, or turned. `look` 0 to 3 is how it starts. */
  | { kind: 'moved'; move: 'flip' | 'slide' | 'turn'; look: number }
  /** Pairs of lines, one box each, lettered when there are more than one. `tilt` in degrees turns the pair. */
  | { kind: 'line-pairs'; pairs: { type: 'parallel' | 'perpendicular' | 'neither'; tilt: number }[] }
  /** The flat shape a solid folds out to. */
  | { kind: 'net'; solid: NetName };

export type NetName = 'cube' | 'cuboid' | 'triangular-prism' | 'square-pyramid' | 'cylinder';
export const NET_NAMES: readonly NetName[] = ['cube', 'cuboid', 'triangular-prism', 'square-pyramid', 'cylinder'];

/** Bag colours and the shape each is drawn as (the same shape as its emoji on the choices: 🟥 🔷 🟢 ⭐ 💜). */
export const BAG_SHAPES = { red: ['square', '🟥'], blue: ['diamond', '🔷'], green: ['circle', '🟢'], yellow: ['star', '⭐'], purple: ['heart', '💜'] } as const;
export type BagColour = keyof typeof BAG_SHAPES;
/** "🟥 red": a colour choice with its swatch. */
export const bagLabel = (colour: BagColour) => `${BAG_SHAPES[colour][1]} ${colour}`;
/** "🟥 red" back to "red". */
export const bagColourOf = (label: string) => label.split(' ').pop() ?? label;
/** 2 to 5 colours, 1 to 8 counters of each, 16 at most. */
export type BagFigure = { kind: 'bag'; items: { colour: BagColour; n: number }[] };

/**
 * A bar chart (3-5 bars, a gridline every `step`, up to 20), a pictogram (each row `values[i] / each` copies of `symbol`, with
 * a key "Each 🍎 = 2"), or a two-column table (4-6 rows under `head`). `labels` are short (Mon, Ari, Apples).
 */
export type GraphFigure =
  | { kind: 'graph'; type: 'bar'; labels: string[]; values: number[]; step: 1 | 2 | 5; title?: string }
  | { kind: 'graph'; type: 'pictogram'; labels: string[]; values: number[]; symbol: string; each: 1 | 2 }
  | { kind: 'graph'; type: 'table'; head: [string, string]; labels: string[]; values: number[] };

/**
 * A ruler in cm (0 to 15, a mark every half cm) with a pencil or a bar lying from `from` to `to` (whole or half cm); or a jug from
 * 0 to `max` mL, a mark every `step` mL, a number every `label` mL, with water up to `level`.
 */
export type ScaleFigure =
  | { kind: 'scale'; tool: 'ruler'; from: number; to: number; thing?: 'pencil' | 'bar' }
  | { kind: 'scale'; tool: 'jug'; max: number; step: number; label: number; level: number };

export const SPINNER_COLOURS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'] as const;
export type SpinnerColour = (typeof SPINNER_COLOURS)[number];

export type ShapeName =
  | 'square' | 'rectangle' | 'rhombus' | 'kite' | 'parallelogram' | 'trapezium' | 'equilateral'
  | 'isosceles' | 'scalene' | 'right-triangle' | 'pentagon' | 'hexagon' | 'octagon' | 'oval' | 'semicircle';

export type SolidName = 'cone' | 'pyramid' | 'cylinder' | 'cube' | 'sphere' | 'cuboid';

export type FigureKind = Figure['kind'];

/** True when this looks like a figure the box can draw. Anything odd is dropped, never shown half-drawn. */
export function isFigure(value: unknown): value is Figure {
  if (!value || typeof value !== 'object') return false;
  const kind = (value as { kind?: unknown }).kind;
  if (typeof kind !== 'string' || !FIGURE_KINDS.includes(kind as FigureKind)) return false;
  if (kind === 'graph') return goodGraph(value as Record<string, unknown>);
  if (kind === 'scale') return goodScale(value as Record<string, unknown>);
  if (kind === 'bag') {
    const items = (value as { items?: unknown }).items;
    return Array.isArray(items) && items.length >= 2 && items.length <= 5 && items.every((it) => it && typeof it === 'object' && Object.hasOwn(BAG_SHAPES, (it as { colour?: string }).colour ?? '') && whole((it as { n?: unknown }).n, 1, 8)) && items.reduce((a, it) => a + (it as { n: number }).n, 0) <= 16;
  }
  const gap = GAP_CHECKS[kind as GapFigure['kind']];
  return gap ? gap(value as Record<string, unknown>) : true;
}

const num = (n: unknown, lo: number, hi: number): n is number => typeof n === 'number' && Number.isFinite(n) && n >= lo && n <= hi;
const whole = (n: unknown, lo: number, hi: number): n is number => num(n, lo, hi) && Number.isInteger(n);
const shortText = (t: unknown, most: number): t is string => typeof t === 'string' && t.length > 0 && t.length <= most;

/** A graph the box can draw in full: 3-6 short labels, a whole number for each, and every bar or row fitting the picture. */
function goodGraph(g: Record<string, unknown>): boolean {
  const { type, labels, values } = g;
  if (!Array.isArray(labels) || !Array.isArray(values) || labels.length !== values.length || !whole(labels.length, 3, 6)) return false;
  if (!labels.every((l) => shortText(l, 10)) || !values.every((v) => whole(v, 0, 20))) return false;
  if (type === 'bar') return labels.length <= 5 && (g.step === 1 || g.step === 2 || g.step === 5) && (g.title === undefined || shortText(g.title, 24));
  if (type === 'pictogram') {
    const each = g.each;
    return whole(each, 1, 2) && shortText(g.symbol, 4) && values.every((v) => v % each === 0 && v / each <= 10);
  }
  if (type === 'table') return Array.isArray(g.head) && g.head.length === 2 && g.head.every((h) => shortText(h, 10));
  return false;
}

const list = <T>(v: unknown, lo: number, hi: number, ok: (x: unknown) => x is T): v is T[] => Array.isArray(v) && whole(v.length, lo, hi) && v.every((x) => ok(x));
const text = (most: number) => (t: unknown): t is string => shortText(t, most);
const between = (lo: number, hi: number) => (n: unknown): n is number => whole(n, lo, hi);

/** Each gap picture that can be drawn in full: sizes that fit the box and short labels. */
const GAP_CHECKS: Record<GapFigure['kind'], (f: Record<string, unknown>) => boolean> = {
  tally: (f) => whole(f.n, 1, 30),
  dots: (f) => list(f.labels, 3, 7, text(4)) && list(f.values, 3, 7, between(0, 8)) && f.labels.length === f.values.length && shortText(f.title, 32),
  bars2: (f) => list(f.labels, 2, 4, text(8)) && list(f.a, 2, 4, between(0, 16)) && list(f.b, 2, 4, between(0, 16)) && f.a.length === f.labels.length && f.b.length === f.labels.length && list(f.names, 2, 2, text(8)) && (f.step === 1 || f.step === 2),
  linegraph: (f) => {
    const step = f.step;
    if (step !== 1 && step !== 2 && step !== 5) return false;
    const from = f.from;
    return whole(from, 0, 100) && list(f.labels, 4, 6, text(6)) && list(f.values, 4, 6, between(from, from + 6 * step)) && f.labels.length === f.values.length && shortText(f.unit, 4) && shortText(f.title, 32);
  },
  compare: (f) => (f.thing === 'pencil' || f.thing === 'tower') && list(f.sizes, 3, 4, between(1, 10)),
  places: (f) => (f.way === 'up' || f.way === 'across') && list(f.things, 3, 3, text(8)),
  'arrow-turn': (f) => whole(f.from, 0, 3) && whole(f.turn, 1, 4),
  map: (f) => {
    const size = f.size;
    const thing = (t: unknown): t is { at: string; emoji: string } => {
      const at = (t as { at?: unknown } | null)?.at;
      return typeof at === 'string' && /^[A-E][1-5]$/.test(at) && at.charCodeAt(0) - 64 <= (size as number) && Number(at[1]) <= (size as number) && shortText((t as { emoji?: unknown }).emoji, 8);
    };
    return whole(size, 3, 5) && list(f.things, 1, 8, thing);
  },
  moved: (f) => (f.move === 'flip' || f.move === 'slide' || f.move === 'turn') && whole(f.look, 0, 3),
  'line-pairs': (f) => {
    const pair = (p: unknown): p is object => !!p && typeof p === 'object' && ['parallel', 'perpendicular', 'neither'].includes((p as { type: string }).type) && num((p as { tilt?: unknown }).tilt, -90, 90);
    return list(f.pairs, 1, 4, pair);
  },
  net: (f) => NET_NAMES.includes(f.solid as NetName),
};

/** A ruler from 0 to 15 cm (whole or half cm), or a jug of at most 20 marks with the water inside it. */
function goodScale(s: Record<string, unknown>): boolean {
  if (s.tool === 'ruler') {
    const { from, to } = s;
    return num(from, 0, 15) && num(to, 0, 15) && from < to && Number.isInteger(from * 2) && Number.isInteger(to * 2) && (s.thing === undefined || s.thing === 'pencil' || s.thing === 'bar');
  }
  if (s.tool === 'jug') {
    const { max, step, label, level } = s;
    return whole(max, 10, 1000) && whole(step, 1, 500) && whole(label, 1, 1000) && whole(level, 0, max as number) && max % step === 0 && max / step <= 20 && label % step === 0 && max % label === 0;
  }
  return false;
}

export const FIGURE_KINDS: readonly FigureKind[] = [
  'bag',
  'triangle',
  'line',
  'point',
  'crossing',
  'right-angle',
  'rectangle',
  'triangle-area',
  'parallelogram',
  'trapezium',
  'cuboid',
  'prism',
  'circle',
  'polygon',
  'compass',
  'shape',
  'solid',
  'grid',
  'spinner',
  'angle',
  'clock',
  'graph',
  'scale',
  'tally',
  'dots',
  'bars2',
  'linegraph',
  'compare',
  'places',
  'arrow-turn',
  'map',
  'moved',
  'line-pairs',
  'net',
];
