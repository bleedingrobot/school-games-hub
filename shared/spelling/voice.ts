/**
 * Bella's clips for the spelling words (public/voice/spelling): one for the word and one for its sentence. A clip's name is
 * made from its text but doesn't show it, so the name of a file on the page never gives a test word away.
 */
import { WORDS } from './words';

/** A short name for a line, the same every time. (cyrb53, a public-domain string hash.) */
export function clipId(text: string): string {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (const ch of text.normalize('NFC')) {
    const code = ch.codePointAt(0)!;
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, '0');
}

export interface VoiceLine {
  slug: string;
  text: string;
  /** For a word by itself: its sentence, which shows how it is said ("lives" in "nine lives"). */
  from?: string;
}

export const voiceLines = (): VoiceLine[] =>
  WORDS.flatMap((w) => [
    { slug: clipId(w.word), text: `${w.word}.`, from: w.sentence },
    { slug: clipId(w.sentence), text: w.sentence },
  ]);
