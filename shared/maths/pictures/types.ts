/**
 * Question pictures (docs/plans/help-me/PLAN.md H8; James said yes to all 47 picture ideas, 26 Nov 2026). A picture is
 * worked out in the browser from what the question shows (parts, prompt, choices), like the help cards, and drawn above
 * the question by src/maths/QuestionPicture.tsx. It only ever adds to the question: it shows the numbers in a way a pupil
 * can see (dots, bars, a number line), never the answer itself (no '?' filled in, no answer marked).
 *
 * A question with a figure from its server (shared/maths/figure.ts) keeps that one; a picture is for the rest.
 */
import type { Figure } from '../figure';

/** One colour group of counters. */
export type Shade = 'a' | 'b';

export type Picture =
  /** Five- or ten-frames filled in order: `counts[0]` counters in colour a, then `counts[1]` in colour b. Up to 20 in all.
   * `frames` draws at least that many frames, so there is room up to the total ("4 + ? = 11": a second, empty frame). */
  /** `upTo` marks the empty squares up to the total of "3 + ? = 7", so the squares past it aren't counted. */
  | { kind: 'frames'; size: 5 | 10; counts: number[]; frames?: number; upTo?: number }
  /** `count` berries in rows of 10, fives apart. `plate`: first a covered plate with that many on it (one more beside it). */
  | { kind: 'berries'; count: number; plate?: number }
  /** Rows of dots, one row per number. `fives` leaves a small gap after every 5 dots. */
  | { kind: 'dot-rows'; rows: number[]; fives?: boolean }
  /**
   * A number track: one box per value, '?' boxes drawn highlighted and empty. `arcs` draws a jump arrow over each gap,
   * labelled '+?' or '−?' (the jump size is for the pupil to find), dashed into the missing box.
   */
  | { kind: 'track'; cells: string[]; arcs?: '+' | '−' | '×' }
  /**
   * A number line from `from` to `to` with a tick every `step`; ticks in `labels` get their number. `marks` are points on
   * the line with a short label ('8253', '−3', ''). `words` labels ticks with words instead (chance: impossible…certain).
   */
  /**
   * You, seen from above, in the middle, facing `points[start]`; the other points round you, clockwise from the top
   * (James, 5 Dec 2026: the left/right turn questions were "super confusing for kids, it needs a picture").
   */
  | { kind: 'facing'; points: string[]; start: number }
  /** A stack of cubes, `layers` layers of `per` cubes each, every layer ringed and named (bottom layer is Layer 1). */
  | { kind: 'cube-layers'; layers: number; per: number }
  /** The shape beside a standing mirror (dashed line), and "?" where its reflection goes. `flip` adds an arrow over the line. */
  | { kind: 'mirror'; shape: string; flip?: boolean }
  /** An open number line with jumps (225 + 98: +100 then −2 back to ?), not to scale. Same as the Help me `jumps` material. */
  | { kind: 'jumps'; points: { at: number; label: string }[]; jumps: { from: number; to: number; label: string }[] }
  | { kind: 'number-line'; from: number; to: number; step: number; labels: number[]; marks?: { at: number; label: string; arrow?: boolean }[]; words?: { at: number; label: string }[] }
  /**
   * A hundred square with the first `shaded` squares shaded (row by row). `quarters` (25 or 75 shaded) draws thick lines
   * after column 5 and row 5 and shades 5 × 5 blocks instead, so the 4 equal parts show.
   */
  | { kind: 'hundred'; shaded: number; quarters?: boolean }
  /** A frame of 100 beads (10 by 10) with a `rows` by `cols` block showing at the top left and the rest under a cover (PAT). */
  | { kind: 'bead-frame'; rows: number; cols: number }
  /**
   * Fraction bars, one under another: each cut into `parts` equal parts with `shaded` shaded, from part `start` (0, the
   * left end, when left out). `label` sits over the whole bar ('35', '$40', '').
   * `group`: a thick line after every `group` shaded parts ("25/30 = 5/?": the 25 parts in 5 groups of 5).
   * `fill`: the `parts` are all shaded and take up only this share of the bar; the rest is one unknown piece marked '?'
   * ("5/?" under "25/30": 5 parts as long as the 25, the rest of the bar not yet cut).
   */
  /**
   * `helpOnly`: this bar is drawn in Help me, not above the question (it would show the answer). `redBlue`: the shaded
   * boxes are red counters (a dot in each) and the rest blue (a square in each), as the question's words say.
   */
  | { kind: 'bars'; bars: { parts: number; shaded: number; start?: number; label?: string; shade?: Shade; group?: number; fill?: number; helpOnly?: boolean; redBlue?: boolean }[] }
  /**
   * Whole circles each cut into `parts`, the first `shaded` parts shaded across them all (mixed numbers, ÷ fractions).
   * `packed: false` draws only the `shaded` slices, loose in rows of `parts`, so the pupil makes the full circles.
   */
  | { kind: 'wholes'; count: number; parts: number; shaded: number; packed?: boolean }
  /**
   * An array: `rows` rows of `cols` dots, then `extra` loose dots in colour b (remainders). `groups` rings each row. `squares`
   * draws touching squares (area) instead of dots. `item` (an emoji) draws that thing instead of a dot, each row in its own
   * `holder` (a tub, a plate), for the story groups ("4 tubs with 6 shells in each"). `heap`: a sharing or grouping question, so
   * until Help me is open all the things are drawn in one heap (James, 23 Dec 2026: the finished groups showed the answer);
   * 'share' puts the empty holders beside it, 'group' only the heap.
   */
  | { kind: 'array'; rows: number; cols: number; extra?: number; groups?: boolean; squares?: boolean; item?: string; holder?: string; heap?: 'share' | 'group' }
  /** An area box for 2-digit × 1-digit: the top split into the tens part (20, a value) and the ones part (3), drawn in proportion; the side `by`. No products written. */
  | { kind: 'split-box'; tens: number; ones: number; by: number }
  /** A place-value chart: `headings` (largest first) and the digits under them ('' for an empty column). */
  | { kind: 'place'; headings: string[]; digits: string[] }
  /** A thermometer from `from` to `to` degrees with a marker at `start`. */
  | { kind: 'thermometer'; from: number; to: number; start: number }
  /** Two clock faces (start and end) with labels under them; an end of null is drawn blank with '?'. */
  | { kind: 'clocks'; start: { hour: number; minute: number; label: string }; end: { hour: number; minute: number; label: string } | null }
  /** A 12-hour clock face with the 24-hour numbers (13-24) in a ring outside, its hands at the question's time when there is one. */
  | { kind: 'clock-24'; time?: { hour: number; minute: number } }
  /**
   * A balance: left and right pan labels ('2x + 3', '11'). `leftBlocks` / `rightBlocks` are what sits on each pan: the
   * letter's weight box(es), loose unit squares, and a single labelled block for a number too big to draw in squares.
   */
  | { kind: 'balance'; left: string; right: string; leftBlocks?: BalanceSide; rightBlocks?: BalanceSide }
  /**
   * A place-value strip for 10 with a negative power: the ones column then `places` decimal columns, a 1 in the ones and
   * the point marked, a "÷ 10" arrow over each step. The 1 is never drawn in its last column (that is the answer).
   */
  | { kind: 'place-strip'; places: number }
  /** Bar towers, one per value, labelled with the value. `mark: 'range'` colours only the tallest and shortest. */
  | { kind: 'towers'; values: number[]; mark?: 'range' }
  /**
   * A unit ladder: steps from big to small with the ×/÷ between them ('km', '× 1000', 'm', ...), the two asked highlighted.
   * `direction` is the way the question goes: 'down' (big to small, arrows down, ×) or 'up' (small to big, arrows up, ÷).
   */
  | { kind: 'unit-ladder'; units: string[]; links: string[]; highlight: string[]; direction?: 'up' | 'down' }
  /**
   * New Zealand money (James, 4 Dec 2026: "actual images for the currency"): painted coins and notes in a row, left to
   * right. A `cash` item is one coin or note; `op` is a sign between them ('+', '−', '×', '='); `ask` is the amount the
   * pupil finds ('?'); `tag` is a price tag ('$13.60'); `gap` is a little space between groups (3 lots of a price).
   */
  | { kind: 'money'; items: MoneyItem[] }
  /**
   * A painted everyday thing (James, 4 Dec 2026: "A sugar lump is shaped like a ?" needs a picture of the thing). Only the
   * thing, never the solid's name: no words in the painting, and the file and label name only the thing.
   */
  | { kind: 'thing'; thing: Thing; label: string }
  /** A figure that the server-side figure kinds already draw (angle, compass, grid, clock...). */
  | { kind: 'figure'; figure: Figure };

/** A New Zealand coin (10c to $2) or note ($5 to $100), written as the questions write it. */
export type Cash = '10c' | '20c' | '50c' | '$1' | '$2' | '$5' | '$10' | '$20' | '$50' | '$100';
export const COINS: readonly Cash[] = ['10c', '20c', '50c', '$1', '$2'];
export const NOTES: readonly Cash[] = ['$5', '$10', '$20', '$50', '$100'];

/** The everyday things in "A ball is shaped like a ?" (Year 1 shp1:solid), one painting each in src/maths/things/. */
export const THINGS = ['dice', 'sugar-lump', 'toy-block', 'ball', 'orange', 'marble', 'tin-can', 'candle', 'drink-bottle', 'party-hat', 'ice-cream', 'witch-hat'] as const;
export type Thing = (typeof THINGS)[number];

/** One thing in a money picture. */
export type MoneyItem = { cash: Cash } | { op: string } | { ask: string } | { tag: string } | { gap: true };

/** What sits on one pan of a balance. */
export interface BalanceSide {
  /** The letter's weight box (a letter, or 's ÷ 9'), drawn `letters` times (1 when left out). */
  letter?: string;
  letters?: number;
  /** Small unit squares (up to 30). */
  units?: number;
  /** Unit squares shown as taken away (dashed outlines), for "n − 2". */
  gone?: number;
  /** One labelled block for a number too big to draw in squares ('72'). */
  block?: string;
}

export type PictureKind = Picture['kind'];

/** What a picture rule can see of a question: what the pupil sees. */
export interface PictureQuestion {
  parts: readonly string[];
  prompt?: string;
  choices?: readonly number[];
  choiceLabels?: readonly string[];
  figure?: unknown;
}

export type PictureRule = (q: PictureQuestion) => Picture | null;
