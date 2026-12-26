/**
 * What a literacy question carries to the question box besides a normal question (docs/plans/ladder-literacy/PLAN.md). Kept
 * apart from the question bank so the bank, with its answers, never reaches the browser.
 */

/** Where the missing letters or words go in a sentence. */
export const GAP = '__';

/** Every literacy record's key: "lit:long-i:igh-end" (the skill, then the question type). */
export const LITERACY_KEY = /^lit:([a-z0-9-]{1,40}):([a-z0-9-]{1,40})$/;
export const isLiteracyKey = (key: string | undefined): boolean => !!key && LITERACY_KEY.test(key);
export const literacySkillOf = (key: string): string | null => LITERACY_KEY.exec(key)?.[1] ?? null;

/** A skill's id in a teacher's focus (focus.ts), so it can never be taken for a maths skill. */
export const focusIdOf = (skill: string): string => `lit-${skill}`;

export interface LiteracyShow {
  /** A short text to read first, a line or paragraph each; the question is then about it. */
  passage?: string[];
  /** A picture to look at first, by what it shows. */
  picture?: string;
  /** The choices are pictures: each choice's label says what its picture shows. */
  pictures?: true;
  /** The question is to listen first: the box shows a big button in place of a sentence, and says it when it opens. */
  listen?: true;
  /** What Hear it says, line by line. */
  say: string[];
  /** Its Help me card: how to work it out, never the answer. */
  help: LiteracyCard;
  /** Other ways to work it out, each a card under the first ("Or try this"). */
  more?: LiteracyCard[];
  /** Help me also shows the letters to pick from, each with its picture. */
  letters?: true;
}

export interface LiteracyCard {
  title: string;
  steps: string[];
}

/** The answer and why it is right. Kept by the server, which sends it when a child asks (Show me) or has answered wrongly. */
export interface LiteracyEnd {
  answer: string;
  why: string;
  /** What the speaker beside it says, line by line. */
  say: string[];
}

/** A word that starts with each letter (or ends with it: fox) and its picture in public/literacy. */
export const LETTER_PICTURES: Readonly<Record<string, readonly [word: string, picture: string]>> = {
  a: ['apple', 'a whole apple'], b: ['bat', 'a bat'], c: ['cat', 'a cat'], d: ['dog', 'a dog'], e: ['egg', 'an egg with a crack'],
  f: ['fish', 'a fish'], g: ['goat', 'a goat'], h: ['hat', 'a hat'], i: ['ice cream', 'ice cream on the ground'], j: ['jug', 'a jug'],
  k: ['kiwi', 'a kiwi'], l: ['lamp', 'a lamp'], m: ['map', 'a map'], n: ['net', 'a net'], o: ['octopus', 'an octopus'],
  p: ['pig', 'a pig'], q: ['quilt', 'a quilt'], r: ['rat', 'a rat'], s: ['sun', 'the sun'], t: ['tent', 'a tent'],
  u: ['umbrella', 'a girl under an umbrella'], v: ['van', 'a van'], w: ['web', 'a web'], x: ['fox', 'a fox'], y: ['yo-yo', 'a yo-yo'], z: ['zip', 'a zip'],
};

/** Where a picture is kept (public/literacy/), from what it shows: "a dog in a box" is a-dog-in-a-box.webp. */
export const pictureFile = (shows: string): string => `literacy/${shows.toLowerCase().replace(/’/g, '').replace(/[^a-z0-9]+/g, '-')}.webp`;

/** The sentence with its gap filled, or null when it has no gap. */
export const fillGap = (sentence: string, label: string): string | null => (sentence.includes(GAP) ? sentence.replace(GAP, label) : null);

/** **Bold** and *italic* words in a sentence, as runs of text. */
export function markedRuns(text: string): { text: string; mark?: 'bold' | 'italic' }[] {
  return text
    .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)
    .filter(Boolean)
    .map((run) => (run.startsWith('**') ? { text: run.slice(2, -2), mark: 'bold' } : run.startsWith('*') ? { text: run.slice(1, -1), mark: 'italic' } : { text: run }));
}
export const unmarked = (text: string): string => markedRuns(text).map((r) => r.text).join('');

/** What the box says after a wrong answer: the finished sentence, or the answer on its own. */
export const literacyFact = (sentence: string, label: string): string => fillGap(sentence, label) ?? `The answer is: ${label}`;
