/**
 * The shape of the two maths assessments (y5.json, y6.json): James's Year 5 and Year 6 progress-marker booklets turned into
 * data (docs/ASSESSMENTS-PLAN.md). Content only: no pupil data ever goes in these files.
 *
 * A booklet question has lettered parts, (a), (b)… The PART is the unit for showing, typing, marking and choosing. A part
 * can hold several answer BOXES ("area and perimeter", a table with gaps): each box is marked on its own, and the part's
 * mark comes from its boxes (all right = Correct, some = Partly, none = Not yet).
 */

/** How a part is answered and marked. */
export type PartMode =
  /** One or more typed answers the app checks against the key. */
  | 'auto'
  /** Multiple choice, marked at once; every wrong option names the misconception it catches. */
  | 'choice'
  /** Typed, but the teacher marks it ("Explain…", "Do you agree?", "Make up your own…"). */
  | 'teacher'
  /** Done on the printed paper sheet (drawing, shading, plotting, ruler, protractor); the teacher enters the mark. */
  | 'paper';

/** What sort of answer a typed box takes, so the marker (stage 3) knows how to compare it with the key. */
export type BoxKind =
  | 'number' // a whole number: spaces and commas ignored ("406 250" = "406,250")
  | 'decimal' // ".45" = "0.45"
  | 'fraction' // "7/8"; equivalent fractions only when `equivalent` is set
  | 'percent'
  | 'probability' // a fraction, decimal or percentage, equal in value to the key
  | 'money' // "$16.25" = "16.25"
  | 'time' // a clock time ("1:20 pm")
  | 'duration' // "1 h 35 min" = "1 hour 35 minutes" = "95 minutes"
  | 'measure' // a number with a unit ("650 mL", "1 kg 750 g" = "1.75 kg")
  | 'word' // one word or phrase from a fixed set ("hexagon", "likely")
  | 'list' // several items, any order unless `ordered` ("1, 2, 3, 4, 5, 6")
  | 'equation' // a number sentence such as "48 ÷ 6 = 8"; × and x, ÷ and / are the same
  | 'pairs' // factor pairs or outcome pairs, in any order
  | 'choice' // pick one option (see `options`)
  | 'text'; // free writing, marked by the teacher

/** One option of a multiple-choice box. Exactly one option per box is correct. */
export interface ChoiceOption {
  /** What the pupil sees. Keep every option of a box the same length and style. */
  text: string;
  /** A picture instead of (or beside) the text, drawn from the diagram set. */
  diagram?: DiagramRef;
  correct?: true;
  /** Wrong options only: the misconception picking it shows, in teacher words. */
  misconception?: string;
}

/** One answer box. */
export interface AnswerBox {
  /** Unique within the part, e.g. "area", "c3" (a table cell). */
  id: string;
  /** Short label shown before the box ("Area", "Step 10", "Shape P: number of sides"). */
  label?: string;
  kind: BoxKind;
  /** The key's answer and every accepted alternative, in plain text. The first is the main answer. */
  accept?: string[];
  /** For `list`: the order matters. */
  ordered?: boolean;
  /** For `fraction`/`probability`: any fraction equal in value is right (only where the key accepts equivalents). */
  equivalent?: boolean;
  /** For numbers read from a scale or protractor: accept anything from min to max. */
  range?: [number, number];
  /** The unit the answer is in. Optional for the pupil unless `unitRequired`. */
  unit?: string;
  unitRequired?: boolean;
  /** For `word`/`list`/`pairs`: when any answer from a set is right ("two letters with perpendicular lines"). */
  anyOf?: string[];
  /** For `list`/`pairs`: how many items the answer needs. */
  count?: number;
  /** For `choice`: the options (3 or 4), shuffled per pupil. */
  options?: ChoiceOption[];
  /** Typed answers that show a known misconception, flagged on the marking screen: answer → why. */
  misconceptions?: Record<string, string>;
}

/** A picture drawn as SVG from src/assessments/diagrams (never an image from the PDF). */
export interface DiagramRef {
  id: string;
  /** Settings for that drawing, e.g. how many squares are shaded. */
  props?: Record<string, unknown>;
}

/** A table shown with a question. A cell is text, or the id of one of the question's boxes the pupil types into (box ids are unique within a question). */
export interface QuestionTable {
  /** First row, shown bold. */
  head?: string[];
  rows: (string | { box: string })[][];
  /** Lay it out with the first column as headings, the booklet's sideways tables ("Step | 1 | 2 | 3"). */
  sideways?: boolean;
  /** Sentences in the cells: left-aligned (a list of events). */
  wide?: boolean;
}

/** What the printed paper sheet gives a `paper` part to work in, beside its diagram. */
export interface PaperSpace {
  /** Ruled answer lines under the diagram. */
  lines?: number;
  /** Extra blank height in mm for working. */
  blank?: number;
}

/**
 * A rule for a part whose answer the pupil makes up (James, 1 Dec 2026: the app checks these, the teacher can override).
 * `sequence`: every box is `step` more than the one before. `rectangle`: boxes len + wid = halfPerimeter, not the pair in
 * `not` (either way round), and the area box = len × wid.
 */
export type PartCheck = { kind: 'sequence'; step: number } | { kind: 'rectangle'; halfPerimeter: number; not: [number, number] };

export interface Part {
  /** e.g. "Y5.Q3b"; "Y5.Q7" for a question with no letters. */
  id: string;
  /** "a", "b"… or "" when the question has one part. */
  letter: string;
  text: string;
  /** The booklet's own wording, used on the paper sheet when the on-screen text was reworded for typing or choosing. */
  paperText?: string;
  mode: PartMode;
  /** Other modes the teacher may switch this part to (stage 2), e.g. a choice part that can be typed instead. */
  alt?: PartMode[];
  /** The answer as the key writes it, for the teacher. */
  key: string;
  boxes: AnswerBox[];
  /** The boxes may be answered in any order (two division facts, two capital letters). */
  anyOrder?: boolean;
  /** "Make your own" parts with many right answers, marked by a rule instead of a list (the teacher can override). */
  check?: PartCheck;
  /** A picture for this part only (the ruler in Y5 Q13a). */
  diagram?: DiagramRef;
  /** The key's marking notes for this part. */
  notes?: string;
  paper?: PaperSpace;
}

export interface Question {
  /** The booklet's question number. */
  n: number;
  /** e.g. "MA.Y5.3". */
  marker: string;
  /** Text shown above every part ("The number line goes from 0 to 1."). */
  stem?: string;
  /** Pictures shown above every part. */
  diagrams?: DiagramRef[];
  table?: QuestionTable;
  /** The key's linked curriculum items (codes only). */
  curriculum: string[];
  parts: Part[];
}

export interface Assessment {
  id: 'y5' | 'y6';
  title: string;
  year: 5 | 6;
  /** The booklet's opening instructions. */
  instructions: string;
  /** Each marker with its two questions, in the key's order. */
  markers: { id: string; questions: number[] }[];
  questions: Question[];
}

export type Strand = 'Number' | 'Algebra' | 'Measurement' | 'Geometry' | 'Statistics' | 'Probability';
