/** Making a week's words for a class: from the school's lists, or typed in (SetWeek.tsx). */
import { USUAL_PLAN } from '../../../shared/spelling/days';
import { CAN_BE_TYPED, nzSpelling } from '../../../shared/spelling/marks';
import { clipId } from '../../../shared/spelling/voice';
import { COLOURS, SCHOOL_WEEKS, type Colour, type SpellingYear } from '../../../shared/spelling/weeks';
import { WORDS, bankWord, type BankWord } from '../../../shared/spelling/words';
import type { Item, WeekDraft } from '../../spelling/data';

const itemFor = (w: BankWord, colours: Colour[]): Item => ({ word: w.word, parts: w.parts, sentence: w.sentence, clip: clipId(w.word), say: clipId(w.sentence), colours });

/** Puts a word in these lists. A word that is there already joins the other lists instead of being there twice. */
export function withWord(items: Item[], word: BankWord, colours: Colour[]): Item[] {
  if (!items.some((i) => i.word === word.word)) return [...items, itemFor(word, colours)];
  return items.map((i) => (i.word === word.word ? { ...i, colours: COLOURS.filter((c) => i.colours.includes(c) || colours.includes(c)) } : i));
}
export function without(items: Item[], word: string, colour: Colour): Item[] {
  return items.map((i) => (i.word === word ? { ...i, colours: i.colours.filter((c) => c !== colour) } : i)).filter((i) => i.colours.length > 0);
}

/** One of the school's weeks: each colour's own words, and the tricky words for everyone. */
export function schoolWeek(year: SpellingYear, week: number): WeekDraft {
  const w = SCHOOL_WEEKS[year][week - 1];
  let items: Item[] = [];
  for (const colour of COLOURS) for (const word of w[colour]) items = withWord(items, bankWord(word)!, [colour]);
  for (const word of w.tricky) items = withWord(items, bankWord(word)!, COLOURS);
  return { title: w.focus, rule: w.rule, practice: w.practice, year, week, items, firstTry: true, days: USUAL_PLAN, starts: null };
}

const plain = (word: string) => word.toLowerCase().normalize('NFD').replace(/\u0304/g, '').normalize('NFC');
const WITH_MACRONS = new Map(WORDS.filter((w) => plain(w.word) !== w.word.toLowerCase()).map((w) => [plain(w.word), w.word]));

export type Checked =
  | { typed: string; bank: BankWord }
  | { typed: string; bank: null; problem: 'letters' | 'american' | 'macron' | 'waiting'; instead?: string };

/** A typed word: Bella's recorded word, or why it can't go in yet. */
export function check(typed: string): Checked {
  const instead = nzSpelling(typed);
  if (instead) return { typed, bank: null, problem: 'american', instead };
  const bank = bankWord(typed);
  if (bank) return { typed, bank };
  if (!CAN_BE_TYPED.test(typed)) return { typed, bank: null, problem: 'letters' };
  const macron = WITH_MACRONS.get(plain(typed));
  if (macron) return { typed, bank: null, problem: 'macron', instead: macron };
  return { typed, bank: null, problem: 'waiting' };
}
