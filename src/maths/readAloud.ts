/**
 * Ladder questions read aloud (James, 4 Dec 2026: the device's own voice, no recorded clips). Every question box has a
 * "Hear it" button that reads the question, then the choices when they are words or numbers. Never says the answer.
 */
import { spokenFraction, spokenLabel } from '../../shared/maths/banded';
import { PATTERN_SETS } from '../../shared/maths/skillPacks/y1Other';
import type { ShownQuestion } from './QuestionModal';

type Sayable = Pick<ShownQuestion, 'parts' | 'prompt' | 'choiceLabels'> & { spoken?: string };

/** The question in words: its spoken line, and the instruction above it when the spoken line isn't itself a question. */
export function questionLine(q: Sayable): string {
  const said = (q.spoken ?? q.parts.join(' ')).replace(/\s+/g, ' ').trim();
  const prompt = q.prompt?.trim();
  if (!prompt || /\?$/.test(said) || said.includes(prompt)) return endLine(sayAloud(said));
  return endLine(sayAloud(`${said}${/[.?!:]$/.test(said) ? '' : '.'} ${prompt}`));
}

/** A choice worth saying: words, numbers, times. Pictures (🐱 ▲ 🔴) are already named in the question line. */
const sayable = (label: string) => /[A-Za-z0-9]/.test(label);

/**
 * Choices that would answer the question if they were heard (4 Dec 2026): "Tap fifty" then hearing "fifty" among the
 * choices, or a digital clock time read out as "9 o'clock". The question is still read; the choices are not.
 */
const heardAnswers = (q: Sayable, labels: readonly string[]) => {
  if (/^Tap the number/.test(q.prompt ?? '') || labels.every((l) => /^\d{1,2}:\d{2}$/.test(l))) return true;
  // "one half. Which fraction is it?" with 1/2 among the choices: the question is the answer said in words.
  const said = new Set([plainWords((q.spoken ?? '').split(/[.?!]/)[0]), plainWords(q.parts[0] ?? '')]);
  return labels.some((l) => said.has(plainWords(spokenLabel(l))));
};

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** "One half." and "1 half" alike, for comparing what is said. */
const plainWords = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .split(/\s+/)
    .map((w) => (NUMBER_WORDS.includes(w) ? String(NUMBER_WORDS.indexOf(w)) : w))
    .join(' ')
    .trim();

/** The comparison signs as choices, named (Years 4-6 review, 5 Dec 2026: "Which sign makes it true?" read no choices). */
const SIGN_NAMES: Record<string, string> = { '<': 'less than', '>': 'greater than', '≤': 'less than or equal to', '≥': 'greater than or equal to', '=': 'equals', '≠': 'not equal to' };

/** The choices to tap, each in words, or none when they are pictures. */
export function choiceLines(q: Sayable): string[] {
  const labels = q.choiceLabels ?? [];
  if (labels.length && labels.every((l) => SIGN_NAMES[l])) return labels.map((l) => `${SIGN_NAMES[l]}.`);
  if (!labels.length || !labels.every(sayable) || heardAnswers(q, labels)) return [];
  return labels.map((l) => `${sayAloud(spokenLabel(l)).replace(/\.$/, '')}.`);
}

/** Help me read aloud for Years 1-3 pupils (James, 4 Dec 2026): pupils in these school years get 🔊 buttons on the cards. */
export const HELP_READ_UP_TO = 3;

/** The pictures in patterns and on help cards, by the word the question uses for them (🐶 is "dog", ▲ is "triangle"). */
const PICTURE_WORDS: Record<string, string> = Object.fromEntries(PATTERN_SETS.flat().map(({ show, say }) => [show, say]));
const PICTURES = new RegExp(Object.keys(PICTURE_WORDS).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gu');
/** A picture with its own word straight after it. */
const NAMED_PICTURE = new RegExp(Object.entries(PICTURE_WORDS).map(([show, say]) => `${show.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?= ${say}\\b)`).join('|'), 'gu');
const PICTURE_RUN = new RegExp(`(?:${PICTURES.source})(?:[ ,]+(?:${PICTURES.source}))*`, 'gu');

/** "Count in 5s" is "count in fives": a voice reads "5s" as "5 S". */
const PLURAL_WORDS: Record<string, string> = {
  1: 'ones', 2: 'twos', 3: 'threes', 4: 'fours', 5: 'fives', 6: 'sixes', 7: 'sevens', 8: 'eights', 9: 'nines', 10: 'tens', 11: 'elevens', 12: 'twelves',
  20: 'twenties', 25: 'twenty-fives', 50: 'fifties', 100: 'hundreds', 1000: 'thousands',
};

/** Units said in full: "25 cm" is "25 centimetres", "1 kg" is "1 kilogram". */
const UNIT_WORDS: Record<string, [string, string]> = {
  mm: ['millimetre', 'millimetres'], cm: ['centimetre', 'centimetres'], m: ['metre', 'metres'], km: ['kilometre', 'kilometres'],
  g: ['gram', 'grams'], kg: ['kilogram', 'kilograms'], mL: ['millilitre', 'millilitres'], L: ['litre', 'litres'],
};
const UNIT = '(mm|cm|km|kg|mL|m|g|L)';

/** Unicode fractions as they are written in labels: "⅓ of 15". */
const VULGAR: Record<string, string> = { '½': '1/2', '⅓': '1/3', '⅔': '2/3', '¼': '1/4', '¾': '3/4', '⅕': '1/5', '⅛': '1/8', '⅜': '3/8', '⅝': '5/8', '⅞': '7/8', '⅙': '1/6', '⅒': '1/10' };

/**
 * Te reo Māori numbers spelt the way an English voice will say them right (4 Dec 2026): "wh" is said "f", the vowels are
 * short and clear. Only the read-aloud changes; the screen keeps the real spelling.
 */
const TE_REO_SAY: Record<string, string> = {
  tahi: 'tah-hee', rua: 'roo-ah', toru: 'toe-roo', whā: 'fah', rima: 'ree-mah', ono: 'oh-noh', whitu: 'fee-too', waru: 'wah-roo', iwa: 'ee-wah',
  tekau: 'teh-koh', mā: 'mah',
};

/**
 * Everything read aloud in plain words, so every device's voice says it the same way and a 5-year-old understands it (James,
 * 4 Dec 2026): maths signs (+ is "plus", − is "take away", = is "equals", < is "is less than"), fractions (1/2 is "1 half"),
 * money ($2.50 is "2 dollars 50", 20c is "20 cents"), units, "5s" as "fives", the blank "?" as "what", and pictures by name.
 */
export const sayAloud = (text: string) =>
  text
    .replace(NAMED_PICTURE, '') // "🟡 yellow" is "yellow", said once
    .replace(PICTURE_RUN, (run) => run.match(PICTURES)!.map((p) => PICTURE_WORDS[p]).join(', ')) // "● ★ ♥" is "circle, star, heart"
    .replace(/\p{Extended_Pictographic}️?/gu, '') // any other picture is not read
    .replace(/[½⅓⅔¼¾⅕⅛⅜⅝⅞⅙⅒]/g, (f) => ` ${VULGAR[f]}`)
    .replace(/\s*\|\s*/g, ', ')
    .replace(/\s*→\s*/g, ' to ')
    // money
    .replace(/\$(\d+) (note|coin)\b/g, '$1 dollar $2') // "a $10 note" is "a 10 dollar note"
    .replace(/\$(\d+)\.(\d\d)\b/g, (_, d: string, c: string) => `${d} dollar${d === '1' ? '' : 's'} ${c === '00' ? '' : Number(c)}`)
    .replace(/\$(\d+)/g, (_, d: string) => `${d} dollar${d === '1' ? '' : 's'}`)
    .replace(/\b(\d+)c\b/g, (_, c: string) => `${c} cent${c === '1' ? '' : 's'}`)
    // a digital time: 3:00 is "3 o'clock", 3:15 is "3 15", 3:05 is "3 oh 5"
    .replace(/\b(\d{1,2}):00 ?(am|pm)\b/g, '$1 $2') // "5:00 pm" is "5 pm", not "5 o'clock pm"
    .replace(/\b(\d{1,2}):00\b/g, "$1 o'clock")
    .replace(/\b(\d{1,2}):0(\d)\b/g, '$1 oh $2')
    .replace(/\b(\d{1,2}):(\d\d)\b/g, '$1 $2')
    .replace(/(^|\s)00(?=[\s.,?:]|$)/g, '$1zero zero')
    // fractions: "3/4" is "3 quarters", "?/4" is "what quarters"
    .replace(/(^|[\s(])(\d+|\?)\/(\d+|\?)(?=[\s.,?:;)]|$)/g, (_, pre: string, top: string, bottom: string) => `${pre}${spokenFraction(`${top}/${bottom}`)}`)
    // comparing: "109 < 92" is "109 is less than 92"; a sign on its own is named
    .replace(/(\S)\s*≤\s*(?=\S)/g, '$1 is less than or equal to ')
    .replace(/(\S)\s*≥\s*(?=\S)/g, '$1 is greater than or equal to ')
    .replace(/(\S)\s*≠\s*(?=\S)/g, '$1 is not equal to ')
    .replace(/([\d?])\s*<\s*(?=[\d?])/g, '$1 is less than ')
    .replace(/([\d?])\s*>\s*(?=[\d?])/g, '$1 is greater than ')
    .replace(/(^|\s)<(?=\s)/g, '$1the less than sign')
    .replace(/(^|\s)>(?=\s)/g, '$1the greater than sign')
    // + − × ÷ =
    .replace(/×/g, ' times ')
    .replace(/÷/g, ' divided by ')
    .replace(/(^|[\s(:])\+(\d)/g, '$1plus $2') // "the jump is +1"
    .replace(/(^|[\s(:])−(?=\d)/g, '$1take away ') // "the jump is −1"
    .replace(/\s*\+\s*/g, ' plus ')
    .replace(/(\S)\s+−\s+(?=\S)/g, '$1 take away ') // "2 tens − 1 ten"
    .replace(/(\d)\s*−\s*(?=\d)/g, '$1 take away ')
    .replace(/(\d) minus (?=\d)/g, '$1 take away ') // a question's own words: "2 minus 1" is "2 take away 1" for young ears
    .replace(/\s*=\s*/g, ' equals ')
    // the blank: "where the ? is" is "where the gap is", "10 + 3 = ?" is "10 plus 3 equals what"
    .replace(/\bthe \?(?=\s|$|[.,])/g, 'the gap')
    .replace(/(^|\s)\?(?=\s|$|[.,:])/g, '$1what')
    // "count in 5s"
    .replace(/\b(\d+)s\b/g, (all, n: string) => PLURAL_WORDS[n] ?? all)
    // units: "25 cm", "1 kg", "(m)", "cm is short" (never "3m": that is algebra)
    .replace(new RegExp(`\\b(\\d+(?:\\.\\d+)?) ${UNIT}(?=[\\s.,?:;)]|$)`, 'g'), (_, n: string, u: string) => `${n} ${UNIT_WORDS[u][n === '1' ? 0 : 1]}`)
    .replace(new RegExp(`(^|\\(|\\. )${UNIT}(?=\\)| is\\b|$)`, 'g'), (_, pre: string, u: string) => `${pre}${UNIT_WORDS[u][1]}`)
    // te reo numbers
    .replace(/(^|[\s,."(])(tahi|rua|toru|whā|rima|ono|whitu|waru|iwa|tekau|mā)(?=[\s,.?!:")]|$)/giu, (_, pre: string, w: string) => `${pre}${TE_REO_SAY[w.toLowerCase()]}`)
    .replace(/\s+([.,?!:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

/** A line ends with a stop, so the voice pauses before the next one: "10 plus 3 equals what" asks "what?". */
function endLine(line: string): string {
  if (!line || /[.?!:]$/.test(line)) return line;
  return /\bwhat$/i.test(line) ? `${line}?` : `${line}.`;
}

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
    const said = endLine(sayAloud(step));
    if (last && last.length + step.length <= CHUNK_CHARS) {
      last.text.push(said);
      last.length += step.length;
    } else out.push({ from: i, text: [said], length: step.length });
  });
  if (out[0]) out[0].text.unshift(endLine(sayAloud(card.title)));
  return out.map((c) => ({ from: c.from, text: c.text.join(' ') }));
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
