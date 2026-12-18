/**
 * The lines KleptoKitty reads aloud, each with a recorded clip (public/voice/klepto/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts.
 */
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, RHYME, SAY_VISIT_DONE, SAY_WRONG } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([RHYME, ...GUIDE.map((g) => g.say), GUIDE_DONE, SAY_VISIT_DONE, SAY_WRONG, ...HOW_TO_PLAY])];
}
