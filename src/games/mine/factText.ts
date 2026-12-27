/** The whole fact for a wrong answer, "7 × 8 = 56", made from what the question showed and the answer the server sent back. */
import { literacyFact } from '../../../shared/literacy/show';
import type { ShownQuestion } from '../../maths/QuestionModal';

export function factText(q: Pick<ShownQuestion, 'parts' | 'choiceLabels' | 'literacy'>, answer: number): string {
  // A literacy sentence may have a real "?" in it, so its gap is filled the literacy way.
  if (q.literacy && q.choiceLabels?.[answer]) return literacyFact(q.parts[0], q.choiceLabels[answer]);
  const money = q.parts.includes('$');
  // A pick-one question's answer is the number of the choice: show the choice itself.
  const shown = q.choiceLabels?.[answer] ?? (money ? answer.toFixed(2) : String(answer));
  return q.parts.map((p) => (p.includes('?') ? p.replace('?', shown) : p)).join(money ? '' : ' ');
}
