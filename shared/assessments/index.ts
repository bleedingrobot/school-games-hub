/**
 * The two maths assessments (docs/ASSESSMENTS-PLAN.md): load them, and find their parts and markers. The content lives in
 * y5.json and y6.json; marker wording and strands come from the progress-marker report's own list, so the two never differ.
 */
import { PROGRESS_MARKERS, type ProgressMarker } from '../report/ladderMarkers';
import type { Assessment, Part, PartMode, Question, Strand } from './types';
import y5 from './y5.json';
import y6 from './y6.json';

export type * from './types';

export const ASSESSMENTS: readonly Assessment[] = [y5 as Assessment, y6 as Assessment];

export function getAssessment(id: string): Assessment | undefined {
  return ASSESSMENTS.find((a) => a.id === id);
}

/** A part with the question it belongs to. */
export interface PartRef {
  question: Question;
  part: Part;
}

/** Every part of an assessment, in booklet order. */
export function allParts(a: Assessment): PartRef[] {
  return a.questions.flatMap((question) => question.parts.map((part) => ({ question, part })));
}

/** The booklet's name for a part: "Question 5(a)", or "Question 7" when the question has no letters. */
export function partLabel(question: Question, part: Part): string {
  return part.letter ? `Question ${question.n}(${part.letter})` : `Question ${question.n}`;
}

/** The marker's wording and strand, from the progress-marker report. */
export function markerInfo(id: string): ProgressMarker | undefined {
  return PROGRESS_MARKERS.find((m) => m.id === id);
}

export function strandOf(question: Question): Strand {
  return (markerInfo(question.marker)?.strand ?? 'Number') as Strand;
}

/** The modes a teacher may pick for a part: its own first, then the switches the content allows. */
export function modesFor(part: Part): PartMode[] {
  return [part.mode, ...(part.alt ?? [])];
}

/** Parts that can go on the paper sheet: paper by default, or switchable to paper. */
export function canBePaper(part: Part): boolean {
  return modesFor(part).includes('paper');
}

/** The box ids a question's table points at, so a part can show the table with its own boxes in place. */
export function tableBoxIds(question: Question): string[] {
  return (question.table?.rows ?? []).flat().flatMap((cell) => (typeof cell === 'string' ? [] : [cell.box]));
}

/** What a teacher picked for one sitting: the parts to use, and any part switched to another of its modes. */
export interface Selection {
  chosen: ReadonlySet<string>;
  modes?: Readonly<Record<string, PartMode>>;
}

/** The mode a part is used in for this sitting. */
export function modeIn(selection: Selection, part: Part): PartMode {
  const picked = selection.modes?.[part.id];
  return picked && modesFor(part).includes(picked) ? picked : part.mode;
}

/** The paper sheet for a sitting: only the chosen parts that are done on paper, in booklet order. */
export function paperSheetParts(a: Assessment, selection: Selection): PartRef[] {
  return allParts(a).filter(({ part }) => selection.chosen.has(part.id) && modeIn(selection, part) === 'paper');
}
