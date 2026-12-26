import type { StepKind } from './rules';

/** The try-out's one week of words: long i spelled igh, about Year 4. Made up for the try-out, not the school's own lists. */
export interface SpellingWord {
  word: string;
  /** Its spelling, one piece for each sound. */
  parts: string[];
  /** Tiles that don't belong, mixed in with the right ones. */
  extras: string[];
  meaning?: string;
  /** The spelling the week is about, picked out in the word ("igh"). */
  pattern?: string;
  /** Read out with the word, so the pupil knows which word it is. */
  heard: string;
  /** The sentence the word goes back into at the end. */
  gap: [before: string, after: string];
}

/** What a session is played with: its words, how they are said, and where it goes at the end. */
export interface WizardSet {
  words: SpellingWord[];
  say: (w: SpellingWord) => void;
  /** The last step: pick the word that fits the sentence (needs sentences only one of the words fits), or spell it into it. */
  use: 'pick' | 'spell';
  back: { to: string; label: string };
  /** Only some of the steps, for a short daily activity. All four when left out. */
  steps?: StepKind[];
  /** Shown before the first word. */
  intro?: { title: string; text: string };
  /** Shown at the end. */
  after?: string;
  /** A word has been through its last step. */
  onSpelled?: (w: SpellingWord) => void;
  /** Every word has. */
  onDone?: () => void;
  /** The end of a go, with how many words needed another look. Unlike onDone, it changes nothing on the last screen. */
  onFinished?: (missed: number) => void;
}

export const PATTERN = 'igh';
export const RULE = 'The letters i, g and h work as a team. Together they say one sound: the long i.';

const LIST: SpellingWord[] = [
  { word: 'bright', parts: ['b', 'r', 'igh', 't'], extras: ['ie', 'd'], meaning: 'full of light', heard: 'The stars are bright tonight.', gap: ['The sun was so', 'that I needed sunglasses.'] },
  { word: 'flight', parts: ['f', 'l', 'igh', 't'], extras: ['ie', 'r'], meaning: 'a trip through the air', heard: 'The flight to Nelson was short.', gap: ['Our', 'landed at Wellington Airport.'] },
  { word: 'fright', parts: ['f', 'r', 'igh', 't'], extras: ['ie', 'l'], meaning: 'a sudden scare', heard: 'The spider gave me a fright.', gap: ['The loud bang gave everyone a', '.'] },
  { word: 'midnight', parts: ['m', 'i', 'd', 'n', 'igh', 't'], extras: ['ie', 'b'], meaning: 'twelve o’clock at night', heard: 'The owl calls at midnight.', gap: ['The new day begins at', '.'] },
  { word: 'lightning', parts: ['l', 'igh', 't', 'n', 'i', 'ng'], extras: ['ie', 'm'], meaning: 'a flash of light in a storm', heard: 'The lightning lit up the sky.', gap: ['We saw', 'and then we heard the thunder.'] },
  { word: 'highest', parts: ['h', 'igh', 'e', 's', 't'], extras: ['ie', 'er'], meaning: 'taller than all the others', heard: 'She climbed to the highest branch.', gap: ['Aoraki is the', 'mountain in New Zealand.'] },
];
export const WORDS: SpellingWord[] = LIST.map((w) => ({ ...w, pattern: PATTERN }));

export const wordLine = (w: SpellingWord) => `${w.word[0].toUpperCase()}${w.word.slice(1)}.`;

/** Everything the game says, for the recordings (public/voice/word-wizards). */
export const allVoiceLines = () => [RULE, ...WORDS.flatMap((w) => [wordLine(w), w.heard])];
