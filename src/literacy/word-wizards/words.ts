/** The try-out's one week of words: long i spelled igh, about Year 4. Made up for the try-out, not the school's own lists. */
export interface SpellingWord {
  word: string;
  /** Its spelling, one piece for each sound. */
  parts: string[];
  /** Tiles that don't belong, mixed in with the right ones. */
  extras: string[];
  meaning: string;
  /** Read out with the word, so the pupil knows which word it is. */
  heard: string;
  /** The sentence the word goes back into at the end. */
  gap: [before: string, after: string];
}

export const PATTERN = 'igh';
export const RULE = 'The letters i, g and h work as a team. Together they say one sound: the long i.';

export const WORDS: SpellingWord[] = [
  { word: 'bright', parts: ['b', 'r', 'igh', 't'], extras: ['ie', 'd'], meaning: 'full of light', heard: 'The stars are bright tonight.', gap: ['The sun was so', 'that I needed sunglasses.'] },
  { word: 'flight', parts: ['f', 'l', 'igh', 't'], extras: ['ie', 'r'], meaning: 'a trip through the air', heard: 'The flight to Nelson was short.', gap: ['Our', 'landed at Wellington Airport.'] },
  { word: 'fright', parts: ['f', 'r', 'igh', 't'], extras: ['ie', 'l'], meaning: 'a sudden scare', heard: 'The spider gave me a fright.', gap: ['The loud bang gave everyone a', '.'] },
  { word: 'midnight', parts: ['m', 'i', 'd', 'n', 'igh', 't'], extras: ['ie', 'b'], meaning: 'twelve o’clock at night', heard: 'The owl calls at midnight.', gap: ['The new day begins at', '.'] },
  { word: 'lightning', parts: ['l', 'igh', 't', 'n', 'i', 'ng'], extras: ['ie', 'm'], meaning: 'a flash of light in a storm', heard: 'The lightning lit up the sky.', gap: ['We saw', 'and then we heard the thunder.'] },
  { word: 'highest', parts: ['h', 'igh', 'e', 's', 't'], extras: ['ie', 'er'], meaning: 'taller than all the others', heard: 'She climbed to the highest branch.', gap: ['Aoraki is the', 'mountain in New Zealand.'] },
];

export const wordLine = (w: SpellingWord) => `${w.word[0].toUpperCase()}${w.word.slice(1)}.`;

/** Everything the game says, for the recordings (public/voice/word-wizards). */
export const allVoiceLines = () => [RULE, ...WORDS.flatMap((w) => [wordLine(w), w.heard])];
