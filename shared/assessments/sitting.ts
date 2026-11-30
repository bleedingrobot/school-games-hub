/**
 * Maths Assessments stage 2 (docs/ASSESSMENTS-PLAN.md): the rules of a teacher's pick and of a pupil's sitting, kept pure
 * so the picker, the teacher screen and the pupil screen agree. Nothing here is marked: marking is stage 3.
 */
import { allParts, modeIn, type PartRef, type Selection } from './index';
import type { AnswerBox, Assessment, ChoiceOption, Part, PartMode } from './types';

/** The picker's two switches (James's spec, section 2). */
export interface LeaveOut {
  /** "Leave out questions I'd have to mark": every teacher-marked and paper part. */
  marking: boolean;
  /** Paper parts on their own. */
  paper: boolean;
}

/** Is this part left out by the switches, in the mode it is used in? */
export function leftOut(selection: Selection, part: Part, leave: LeaveOut): boolean {
  const mode = modeIn(selection, part);
  return (leave.marking && (mode === 'teacher' || mode === 'paper')) || (leave.paper && mode === 'paper');
}

/** The pick as it will run: the ticked parts less any the switches leave out. */
export function effectiveSelection(a: Assessment, selection: Selection, leave: LeaveOut): Selection {
  const chosen = new Set(allParts(a).filter(({ part }) => selection.chosen.has(part.id) && !leftOut(selection, part, leave)).map((r) => r.part.id));
  return { chosen, modes: tidyModes(a, chosen, selection.modes ?? {}) };
}

/** Only the switches that change a chosen part's mode (what gets saved and sent). */
export function tidyModes(a: Assessment, chosen: ReadonlySet<string>, modes: Readonly<Record<string, PartMode>>): Record<string, PartMode> {
  const out: Record<string, PartMode> = {};
  for (const { part } of allParts(a)) {
    if (!chosen.has(part.id)) continue;
    const m = modeIn({ chosen, modes }, part);
    if (m !== part.mode) out[part.id] = m;
  }
  return out;
}

export interface PickSummary {
  parts: number;
  /** Marked by the app: typed-and-checked plus multiple choice. */
  auto: number;
  choice: number;
  /** Typed parts the teacher marks. */
  teacher: number;
  paper: number;
  /** Markers none of whose parts are chosen: no evidence from this sitting. */
  noEvidence: string[];
}

/** The running summary under the picker. */
export function pickSummary(a: Assessment, selection: Selection): PickSummary {
  const out: PickSummary = { parts: 0, auto: 0, choice: 0, teacher: 0, paper: 0, noEvidence: [] };
  for (const { part } of allParts(a)) {
    if (!selection.chosen.has(part.id)) continue;
    out.parts++;
    out[modeIn(selection, part)]++;
  }
  out.noEvidence = a.markers
    .filter((m) => !a.questions.some((q) => m.questions.includes(q.n) && q.parts.some((p) => selection.chosen.has(p.id))))
    .map((m) => m.id);
  return out;
}

/** The parts of a sitting in booklet order: what a pupil steps through. */
export function sittingParts(a: Assessment, selection: Selection): PartRef[] {
  return allParts(a).filter(({ part }) => selection.chosen.has(part.id));
}

/** A pupil's answer to one part, as saved: each box's text (a choice saves its option's text), or "done on paper". */
export interface PartAnswer {
  boxes?: Record<string, string>;
  paper?: true;
}

/** Does a choice box show as a pop-up card (true) or a typed box? Typed only when the teacher switched the part to typed. */
export const isChoiceCard = (box: AnswerBox, mode: PartMode) => box.kind === 'choice' && mode !== 'auto';

/** Has the pupil done something with this part? Paper: tapped "Done on paper". Otherwise: every box filled in. */
export function partDone(part: Part, mode: PartMode, answer: PartAnswer | undefined): boolean {
  if (mode === 'paper') return answer?.paper === true;
  return part.boxes.every((b) => (answer?.boxes?.[b.id] ?? '').trim() !== '');
}

/** The check screen: the parts still blank or half done, in order. */
export function blankParts(parts: PartRef[], selection: Selection, answers: Readonly<Record<string, PartAnswer>>): PartRef[] {
  return parts.filter(({ part }) => !partDone(part, modeIn(selection, part), answers[part.id]));
}

/** The hand-in list: every paper part, whatever the pupil tapped. */
export function paperParts(parts: PartRef[], selection: Selection): PartRef[] {
  return parts.filter(({ part }) => modeIn(selection, part) === 'paper');
}

/** A small seeded random (mulberry32) from a string, so a pupil's order is the same every time they come back. */
function seeded(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A box's options shuffled for one pupil (spec: shuffle per pupil). Same pupil and box, same order. */
export function shuffledOptions(options: readonly ChoiceOption[], seed: string): ChoiceOption[] {
  const out = [...options];
  const rand = seeded(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Read a saved answers object from the server, dropping anything that isn't text. */
export function readAnswers(raw: unknown): Record<string, PartAnswer> {
  const out: Record<string, PartAnswer> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') continue;
    const a = v as { boxes?: unknown; paper?: unknown };
    const answer: PartAnswer = {};
    if (a.paper === true) answer.paper = true;
    if (a.boxes && typeof a.boxes === 'object') {
      answer.boxes = {};
      for (const [b, text] of Object.entries(a.boxes as Record<string, unknown>)) if (typeof text === 'string') answer.boxes[b] = text.slice(0, 300);
    }
    out[id] = answer;
  }
  return out;
}
