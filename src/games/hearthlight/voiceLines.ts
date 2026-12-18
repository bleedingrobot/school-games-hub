/**
 * The lines Hearthlight solo reads aloud, each with a recorded clip (public/voice/hearthlight/<slug>.mp3, made with Kokoro
 * by scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts.
 */
import { HOW_TO_PLAY, SAY_LANTERN_DONE } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([SAY_LANTERN_DONE, ...HOW_TO_PLAY])];
}
