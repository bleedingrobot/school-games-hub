/**
 * The lines Blocky Survivors reads aloud, each with a recorded clip (public/voice/blocky/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts.
 */
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, OPENING, SAY_SAVED, SAY_VISIT_DONE } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, SAY_VISIT_DONE, SAY_SAVED, ...HOW_TO_PLAY])];
}
