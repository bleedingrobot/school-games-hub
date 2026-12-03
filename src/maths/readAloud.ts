/**
 * Ladder questions read aloud (James, 4 Dec 2026: the device's own voice, no recorded clips). Every question box has a
 * "Hear it" button that reads the question, then the choices when they are words or numbers. Never says the answer.
 */
import { spokenLabel } from '../../shared/maths/banded';
import type { ShownQuestion } from './QuestionModal';

type Sayable = Pick<ShownQuestion, 'parts' | 'prompt' | 'choiceLabels'> & { spoken?: string };

/** The question in words: its spoken line, and the instruction above it when the spoken line isn't itself a question. */
export function questionLine(q: Sayable): string {
  const said = (q.spoken ?? q.parts.join(' ')).replace(/\s+/g, ' ').trim();
  const prompt = q.prompt?.trim();
  if (!prompt || /\?$/.test(said) || said.includes(prompt)) return said;
  return `${said}${/[.?!:]$/.test(said) ? '' : '.'} ${prompt}`;
}

/** A choice worth saying: words, numbers, times. Pictures (🐱 ▲ 🔴) are already named in the question line. */
const sayable = (label: string) => /[A-Za-z0-9]/.test(label);

/** The choices to tap, each in words, or none when they are pictures. */
export function choiceLines(q: Sayable): string[] {
  const labels = q.choiceLabels ?? [];
  if (!labels.length || !labels.every(sayable)) return [];
  return labels.map((l) => `${spokenLabel(l).replace(/\.$/, '')}.`);
}
