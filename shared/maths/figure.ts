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
  | { kind: 'prism'; base: string; height: string; length: string }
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
  | { kind: 'grid'; size: number; points: { x: number; y: number; label?: string }[] }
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
  | BagFigure;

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
  return true;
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
];
