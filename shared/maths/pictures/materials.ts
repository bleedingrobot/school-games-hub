/**
 * Classroom materials in Help me (James, 5 Dec 2026 NZ: "images of materials would support understanding, 100's board,
 * ten frame, place value house"; he picked all 14 on the mock-up page https://claude.ai/artifact/H8gtiDA5CdchSaQM3LpfBt).
 *
 * A material is drawn INSIDE a Help me card (HelpCard.material), so it only shows after the pupil taps Help me. Opening
 * Help me already stops the answer counting, so a material may show the question's number as blocks or sticks
 * ("79 = ? tens": 7 rods and 9 cubes). It still never writes the answer: the cell or slot asked for shows '?'.
 * Drawn by src/maths/MaterialPicture.tsx to look like the real thing: wooden Base 10, ice-block sticks, a hundreds board.
 */
import type { Picture } from './types';

/** How many of each Base 10 block. */
/** How many of each Base 10 block; `th` are thousand cubes (Years 4-6 review, 5 Dec 2026). */
export interface Blocks { th?: number; h?: number; t?: number; o?: number }

export type Material =
  /**
   * Base 10 blocks: flats (hundreds), rods (tens), cubes (ones). `add` are more blocks drawn after a '+', in blue.
   * `cross` are blocks of the set crossed out (taken away). `empty` are dashed outlines still to fill (to 1000).
   */
  | { kind: 'blocks'; set: Blocks; add?: Blocks; cross?: Blocks; empty?: Blocks }
  /** Ice-block sticks: bundles of ten with a band round them, and loose sticks. `untie` draws the last bundle untied. */
  | { kind: 'sticks'; bundles: number; loose: number; untie?: boolean }
  /** A place value house: one row of digits per number, under Hundreds / Tens / Ones roofs. `mark` rings one column. */
  | { kind: 'house'; rows: string[]; mark?: number }
  /**
   * A hundreds board: rows of ten from `first` (0 or 1 more than a multiple of ten), `rows` rows. `marks` are coloured,
   * `ask` shows '?' in place of its number, `arrow` goes from one square to another with a label ('+10').
   */
  | { kind: 'board'; first: number; rows: number; marks: number[]; ask?: number; arrow?: { from: number; to: number; label: string } }
  /** An open number line with jumps: `points` are labelled spots ('?' for the one asked), `jumps` arcs between them. */
  | { kind: 'jumps'; points: { at: number; label: string }[]; jumps: { from: number; to: number; label: string }[] }
  /** A bead string of 20 (red and white in fives): `groups` slid across, each a colour, with its size under it. */
  | { kind: 'beads'; groups: number[]; next?: 'on' | 'back' }
  /** Counters in pairs, one picture per number: its ones digit as counters, 2 by 2 (a spare one means odd). */
  | { kind: 'pairs'; items: { label: string; n: number }[] }
  /** A fraction wall: a whole on top, then one strip per fraction cut into `d` parts with `n` shaded. */
  | { kind: 'wall'; strips: { n: number; d: number; label: string }[] }
  /** A teaching clock with a red minute ring (5, 10 … 55, 00); hands at `time` if given; `sweep` shades minutes from 12. */
  | { kind: 'clock-ring'; time?: { hour: number; minute: number }; sweep?: number }
  /** A class calendar strip (the days of the week, or the months with NZ seasons): `from` lit, an arrow `steps` along. */
  | { kind: 'calendar'; cells: string[]; from: number; steps?: number; seasons?: boolean }
  /** A measuring tool to compare with: a 30 cm ruler, kitchen scales to 1 kg, a 1 L jug. */
  | { kind: 'measure'; tool: 'ruler' | 'scales' | 'jug' | 'metre' }
  /**
   * Place value counters on a chart (Years 4-6): one column per heading, `counts` counters in each. `change` is one counter
   * arriving (+1) or leaving (−1) a column, with its value written on it.
   */
  | { kind: 'counters'; headings: string[]; counts: number[]; change?: { col: number; by: 1 | -1; label: string } }
  /** Decimal squares: each item a tenths strip or hundredths square (`hundredths` shaded), with any whole squares first. */
  | { kind: 'decimals'; items: { label: string; wholes: number; hundredths: number }[]; tenthsOnly?: boolean }
  /** A protractor with an angle drawn from 0 (`full` is a whole-turn protractor). `label` goes in the angle ('?' or '40°'); `rest` in the part to 180°. */
  | { kind: 'protractor'; deg: number; full?: boolean; label: string; rest?: string }
  /** A box pulled apart into layers of cubes: `l` by `w` on each layer, `h` layers. */
  | { kind: 'layers'; l: number; w: number; h: number }
  /** Cube towers made fair for the mean: `values` before, and the moves that even them out. */
  | { kind: 'level'; values: number[] }
  /** A month calendar: `weeks` rows of 7 days, each row bracketed "1 week", "2 weeks" … */
  | { kind: 'month'; weeks: number }
  /** A shape with each side numbered, its name under it with the number clue in bold. */
  | { kind: 'sides'; sides: number; name: string; clue: string }
  /** A place value chart with the digits sliding `by` columns left (×) or right (÷); where they land shows '?'. */
  | { kind: 'slide'; headings: string[]; digits: string[]; by: number; dir: 'left' | 'right' }
  /** One of the question pictures (a number line for estimating). */
  | { kind: 'picture'; picture: Picture };

export type MaterialKind = Material['kind'];
