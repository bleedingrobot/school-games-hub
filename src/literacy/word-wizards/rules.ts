import type { SpellingWord } from './words';

export type StepKind = 'hear' | 'build' | 'spell' | 'use';
export interface Step {
  kind: StepKind;
  /** Which word, by its place in the week's list. */
  word: number;
  /** A second go at a word that needed another look. */
  again?: boolean;
}

/** How many words are met before they are spelled from memory. */
const SET = 3;

/**
 * The whole session: hear and build three words, then spell those three from memory, and so on. Last, use every word. `kinds` leaves
 * some of it out (a spelling week's daily activities).
 */
export function sessionSteps(count: number, kinds: StepKind[] = ['hear', 'build', 'spell', 'use']): Step[] {
  const steps: Step[] = [];
  for (let from = 0; from < count; from += SET) {
    const set = Array.from({ length: Math.min(SET, count - from) }, (_, i) => from + i);
    for (const word of set) steps.push({ kind: 'hear', word }, { kind: 'build', word });
    for (const word of set) steps.push({ kind: 'spell', word });
  }
  for (let word = 0; word < count; word++) steps.push({ kind: 'use', word });
  return steps.filter((s) => kinds.includes(s.kind));
}

/** Puts a second go after the spelling words still to come in this set. Each word gets one second go at most. */
export function withSecondGo(steps: Step[], at: number): Step[] {
  const { word } = steps[at];
  if (steps.some((s) => s.again && s.word === word)) return steps;
  let end = at + 1;
  while (steps[end]?.kind === 'spell') end++;
  return [...steps.slice(0, end), { kind: 'spell', word, again: true }, ...steps.slice(end)];
}

/** Which parts of the word the pupil's spelling got right: their letters are all there, together and in the right order. */
export function rightParts(parts: string[], typed: string): boolean[] {
  const word = parts.join('');
  const n = word.length;
  const m = typed.length;
  // Longest run of matching letters in order (the usual table), then read back which letter matched which.
  const best = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      best[i][j] = word[i] === typed[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
    }
  }
  const match = new Array<number>(n).fill(-1);
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (word[i] === typed[j]) match[i++] = j++;
    else if (best[i + 1][j] >= best[i][j + 1]) i++;
    else j++;
  }
  let at = 0;
  return parts.map((part) => {
    const from = at;
    at += part.length;
    return [...part].every((_, k) => match[from + k] >= 0 && match[from + k] === match[from] + k);
  });
}

/** What to say after a wrong spelling, given which parts were right. */
export function spellingTip(parts: string[], right: boolean[], pattern?: string): string {
  const wrong = right.filter((ok) => !ok).length;
  if (wrong === 0) return 'All the right letters are there, and an extra one got in. Try again without it.';
  if (pattern && !right[parts.indexOf(pattern)]) return 'Nearly! Think about how this word spells its long i sound.';
  return wrong === 1 ? 'So close! Only one part needs fixing.' : `Good start. ${wrong} parts need fixing.`;
}

export function shuffled<T>(items: T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The tiles for building a word: its own parts and the extras, mixed up, never already in order. */
export function tilesFor(w: SpellingWord, random: () => number = Math.random): string[] {
  const all = [...w.parts, ...w.extras];
  const mixed = shuffled(all, random);
  return mixed.slice(0, w.parts.length).join('|') === w.parts.join('|') ? [...mixed.slice(1), mixed[0]] : mixed;
}

/** The words to choose from for a sentence: the right one and two others from the week, all real words. */
export function choicesFor(words: SpellingWord[], word: number, random: () => number = Math.random): string[] {
  const others = shuffled(words.filter((_, i) => i !== word), random).slice(0, 2);
  return shuffled([words[word], ...others], random).map((w) => w.word);
}

/** The word is right: capitals only count in a word that needs one. */
export const matches = (word: string, typed: string) => (word === word.toLowerCase() ? typed.trim().toLowerCase() : typed.trim()) === word;
