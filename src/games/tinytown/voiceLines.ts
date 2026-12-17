/**
 * Every line Bella says in Tiny Town (a clip each: public/voice/tinytown/<slug>.mp3, made by
 * `python3 -I scripts/voice-clips.py tinytown`). Built from words.ts, the same words the screens show.
 */
import { howToPlay, PIP_LINES } from './words';

export function allVoiceLines(): string[] {
  return [...new Set([...PIP_LINES, ...howToPlay().map((h) => h.text)])];
}

let said: Set<string> | null = null;

/** The line itself if Bella has a clip for it, otherwise null (so questions and changing numbers are never read). */
export function voiceLine(text: string): string | null {
  said ??= new Set(allVoiceLines());
  return said.has(text) ? text : null;
}
