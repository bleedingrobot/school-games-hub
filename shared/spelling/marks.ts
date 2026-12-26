/** What went wrong in a spelling, in words a student or teacher can use. The database decides right or wrong; this only explains. */

/** Words that sound the same and are both real words. */
const SAME_SOUND = [
  "their there they're", "your you're", 'to too two', 'by buy bye', 'where wear', 'were we’re', 'our hour are', 'here hear', 'no know', 'new knew', 'one won', 'for four',
  'some sum', 'be bee', 'see sea', 'sew so', 'eight ate', 'blew blue', 'threw through', 'would wood', 'board bored', 'main mane', 'allowed aloud', 'weather whether',
  'great grate', 'break brake', 'steak stake', 'steel steal', 'hole whole', 'cue queue', 'minor miner', 'you ewe', 'serial cereal', 'check cheque', 'guest guessed',
  'principal principle', 'stationary stationery', 'complement compliment', 'coarse course', 'council counsel', 'councillor counsellor', 'ascent assent', 'passed past', 'led lead',
  'desert dessert', 'affect effect', 'fair fare', 'pair pear pare', 'bare bear', 'night knight', 'write right', 'wrap rap', 'scene seen', 'scent sent cent', 'cell sell',
  'weight wait', 'weigh way', 'sleigh slay', 'neigh nay', 'freight fright', 'piece peace', 'road rode', 'raw roar', 'saw sore', 'toe tow', 'dew due', 'flew flu', 'pie pi',
  'die dye', 'tail tale', 'made maid', 'week weak', 'grown groan', 'plain plane', 'red read', 'knit nit', 'gnaw nor', 'knead need', 'bough bow', 'dough doe', 'who’s whose',
  "it's its", 'key quay', 'prey pray', 'hoes hose', 'toes tows', 'lie lye', 'inn in', 'half halve', 'sight site', 'sauce source', 'caught court', 'taught taut', 'idle idol', 'presents presence',
].map((set) => set.replace(/’/g, "'").split(' '));

const straight = (text: string) => text.trim().replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').normalize('NFC');
const noMacrons = (text: string) => text.normalize('NFD').replace(/\u0304/g, '').normalize('NFC');
const noMarks = (text: string) => text.replace(/['\- ]/g, '');

/** Only the macron, the apostrophe, the hyphen or space, or the capital was wrong; or it is a real word that sounds the same. */
export type Slip = 'blank' | 'macron' | 'apostrophe' | 'gap' | 'capital' | 'same-sound' | 'spelling';

export function slipOf(word: string, typed: string): Slip {
  const t = straight(typed);
  if (!t) return 'blank';
  const [w, low] = [word.toLowerCase(), t.toLowerCase()];
  if (w === low) return 'capital';
  if (SAME_SOUND.some((set) => set.includes(w) && set.includes(low))) return 'same-sound';
  if (noMacrons(w) === noMacrons(low)) return 'macron';
  if (noMarks(w) === noMarks(low)) return w.replace(/[- ]/g, '') === low.replace(/[- ]/g, '') ? 'gap' : 'apostrophe';
  return 'spelling';
}

const SAY: Record<Exclude<Slip, 'spelling' | 'same-sound'>, string> = {
  blank: 'Left blank.',
  macron: 'All the letters are right. Check the macrons.',
  apostrophe: 'All the letters are right. Check the apostrophe.',
  gap: 'All the letters are right. Check for a space or a hyphen.',
  capital: 'All the letters are right. This one needs its capital letter.',
};

/** A line for the student under a word that isn't right yet, or '' when the lit-up part says it all. */
export function slipLine(word: string, typed: string): string {
  const slip = slipOf(word, typed);
  if (slip === 'spelling') return '';
  if (slip === 'same-sound') return `“${straight(typed)}” is a real word that sounds the same, but it means something else.`;
  return SAY[slip];
}

// ---- Checks on a list a teacher is making ----

/** American spellings to look twice at, and the New Zealand ones. */
const AMERICAN: [RegExp, string][] = [
  [/^(col|fav|neighb|flav|hon|harb|hum|rum|lab|behavi)or(?=$|s|ed|ing|ful|ite|hood|ly|able)/, '$1our'],
  [/(^|[a-z]{3,})yz(e|ed|es|ing)$/, '$1ys$2'],
  [/([a-z]{3,})iz(e|ed|es|er|ing|ation|ations)$/, '$1is$2'],
  [/^(cent|theat|lit|met|fib|kilomet|centimet|millimet)er(s?)$/, '$1re$2'],
  [/^(travel|cancel|counsel|label|model|signal|jewel)(ed|ing|or|ors|er|ers)$/, '$1l$2'],
  [/^council(or|ors)$/, 'councill$1'],
  [/^(p)edi(atric|atrician)(s?)$/, '$1aedi$2$3'],
  [/^gray(s|er|est|ish)?$/, 'grey$1'],
  [/^math$/, 'maths'],
  [/^mom(s|my)?$/, 'mum$1'],
];
const KEEPS_Z = /^(size|sized|sizes|sizing|resize|prize|prized|prizes|seize|seized|capsize|capsized|citizen|horizon)/;

/** The New Zealand spelling when this looks American, or null. */
export function nzSpelling(word: string): string | null {
  const w = word.toLowerCase();
  if (KEEPS_Z.test(w)) return null;
  for (const [from, to] of AMERICAN) if (from.test(w)) return w.replace(from, to).replace(/undefined/g, '');
  return null;
}

/** Letters, macrons, apostrophes, hyphens and spaces: what the student's keys can type. */
export const CAN_BE_TYPED = /^[A-Za-zĀĒĪŌŪāēīōū' -]{1,40}$/;

/** The words in something typed or pasted: one a line, or with commas between them. Numbers and bullets at the front go. */
export function wordsIn(text: string): string[] {
  const seen = new Set<string>();
  return text
    .split(/[\n,;\t]+/)
    .map((w) => straight(w).replace(/^[\d.)•*–-]+\s*/, '').replace(/[.!?:]+$/, ''))
    .filter((w) => w && !seen.has(w.toLowerCase()) && !!seen.add(w.toLowerCase()));
}
