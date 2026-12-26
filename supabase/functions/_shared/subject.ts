/**
 * Maths or Literacy, for the games that have both (docs/plans/ladder-literacy/PLAN.md). A game uses these two in place of
 * calling `space_maths_context` itself; `subject_context` answers with the literacy records when the player picked Literacy and
 * may use it (teachers only for now, `literacy_open_to` in the database), and with exactly the maths context otherwise.
 */
import { literacyFocus, refreshQuestions } from '../../../shared/literacy/pack';
import { parseFocus, type MathsFocus } from '../../../shared/maths/focus';
import type { FactStats } from '../../../shared/maths/leitner';
import type { Question } from '../../../shared/maths/skillPack';
import type { MathsQuestionSettings } from '../../../shared/space/mathsQuestion';

type Call = <T>(name: string, args: Record<string, unknown>) => Promise<T | 'busy'>;

export interface SubjectContext {
  facts: FactStats[];
  focus: MathsFocus;
  settings: MathsQuestionSettings;
}

interface Row {
  subject?: string;
  facts?: FactStats[];
  settings?: { enabledTables?: number[]; division?: boolean; missingFactor?: boolean | null; multipleChoice?: boolean };
  focus?: unknown;
}

/** What to ask this player from: their records, focus and question settings, or their literacy ladder. */
export async function subjectContext(call: Call, player: string): Promise<SubjectContext | 'busy'> {
  const context = await call<Row | null>('subject_context', { player });
  if (context === 'busy' || !context) return 'busy';
  if (context.subject === 'literacy') return { facts: context.facts ?? [], focus: literacyFocus(), settings: {} };
  const { enabledTables, division, missingFactor, multipleChoice } = context.settings ?? {};
  return {
    facts: context.facts ?? [],
    // Anything odd counts as no focus: the questions are then the times-table step.
    focus: parseFocus(context.focus),
    settings: { enabledTables, division, multipleChoice, ...(typeof missingFactor === 'boolean' ? { missingFactor } : {}) },
  };
}

/** True when this player's questions are literacy now. If it can't be read, maths, as always. */
export async function onLiteracy(call: Call, player: string): Promise<boolean> {
  return (await call<boolean>('literacy_on', { player })) === true;
}

/** The open visit with today's literacy words, or null (so a fresh one starts) if a question in it is gone from the bank. */
export function freshVisit<V extends { questions: Question[] }>(visit: V | null | 'busy'): V | null | 'busy' {
  if (!visit || visit === 'busy') return visit;
  const questions = refreshQuestions(visit.questions);
  return questions && { ...visit, questions };
}
