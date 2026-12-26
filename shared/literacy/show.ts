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
  help: { title: string; steps: string[] };
}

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
