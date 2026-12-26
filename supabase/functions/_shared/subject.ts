/**
 * Maths or Literacy, for the games that have both (docs/plans/ladder-literacy/PLAN.md). A game uses these two in place of
 * calling `space_maths_context` and its own open set itself; `subject_context` answers with the literacy records when the player picked Literacy and
 * may use it (teachers only for now, `literacy_open_to` in the database), and with exactly the maths context otherwise.
 */
import { parseLiteracyFocus } from '../../../shared/literacy/focus';
import { literacyFocus, refreshQuestions } from '../../../shared/literacy/pack';
import { otherSubject } from '../../../shared/literacy/visit';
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
  if (context.subject === 'literacy') return { facts: context.facts ?? [], focus: literacyFocus(parseLiteracyFocus(context.focus)), settings: {} };
  const { enabledTables, division, missingFactor, multipleChoice } = context.settings ?? {};
  return {
    facts: context.facts ?? [],
    // Anything odd counts as no focus: the questions are then the times-table step.
    focus: parseFocus(context.focus),
    settings: { enabledTables, division, multipleChoice, ...(typeof missingFactor === 'boolean' ? { missingFactor } : {}) },
  };
}

/**
 * Reads a game's open set of questions (`<id>_open_visit`) for the subject picked now: null (so a fresh one starts) when it asks
 * the other subject, or when a literacy question in it is gone from the bank. A literacy set gets today's help and recorded
 * lines. If the subject can't be read, the set stays as it is.
 */
export async function openForSubject<V extends { questions: Question[] }>(call: Call, player: string, name: string, args: Record<string, unknown> = { player }): Promise<V | null | 'busy'> {
  const [visit, literacy] = await Promise.all([call<V | null>(name, args), call<boolean>('literacy_on', { player })]);
  if (!visit || visit === 'busy') return visit;
  if (literacy !== 'busy' && otherSubject(visit.questions, literacy === true)) return null;
  const questions = refreshQuestions(visit.questions);
  return questions && { ...visit, questions };
}
