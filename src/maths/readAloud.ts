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

/** Help me read aloud for Years 1-3 pupils (James, 4 Dec 2026): pupils in these school years get 🔊 buttons on the cards. */
export const HELP_READ_UP_TO = 3;

/** Maths signs in words, so every device's voice says them the same way. */
export const sayMaths = (text: string) =>
  text
    .replace(/×/g, ' times ')
    .replace(/÷/g, ' divided by ')
    .replace(/(\d)\s*−\s*(?=\d)/g, '$1 take away ')
    .replace(/\s*=\s*/g, ' equals ')
    .replace(/(^|\s)\?(?=\s|$|[.,])/g, '$1what') // the blank: "10 + 3 = ?" is "10 + 3 equals what"
    .replace(/\s+/g, ' ')
    .trim();

/** About how much one 🔊 button reads: a long card gets several buttons, each reading a few steps. */
const CHUNK_CHARS = 110;

/**
 * A Help me card cut into parts to hear, by step: each part starts at a step (`from`) and reads its steps; the title is read
 * with the first part.
 */
export function helpChunks(card: { title: string; steps: readonly string[] }): { from: number; text: string }[] {
  const out: { from: number; text: string[]; length: number }[] = [];
  card.steps.forEach((step, i) => {
    const last = out[out.length - 1];
    if (last && last.length + step.length <= CHUNK_CHARS) {
      last.text.push(step);
      last.length += step.length;
    } else out.push({ from: i, text: [step], length: step.length });
  });
  if (out[0]) out[0].text.unshift(`${card.title}.`);
  return out.map((c) => ({ from: c.from, text: sayMaths(c.text.join(' ')) }));
}

const YEAR_KEY = 'sgh-my-year';

/** Remembers the pupil's school year on this device (YearGate checks it on each visit). */
export function rememberMyYear(year: number | null): void {
  try {
    if (year === null) localStorage.removeItem(YEAR_KEY);
    else localStorage.setItem(YEAR_KEY, String(year));
  } catch {
    // Storage blocked: no read-aloud help, nothing else changes.
  }
}

/** True when the pupil on this device is in Years 1-3 (as last checked). */
export function readsHelpAloud(): boolean {
  try {
    const year = Number(localStorage.getItem(YEAR_KEY));
    return Number.isInteger(year) && year >= 1 && year <= HELP_READ_UP_TO;
  } catch {
    return false;
  }
}
