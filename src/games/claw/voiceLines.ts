/**
 * The lines the Claw Machine reads aloud, each with a recorded clip (public/voice/claw/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts.
 */
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, SAY_CRATE_DONE, SAY_DOUBLE } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([...GUIDE.map((g) => g.say), GUIDE_DONE, SAY_CRATE_DONE, SAY_DOUBLE, ...HOW_TO_PLAY])];
}
