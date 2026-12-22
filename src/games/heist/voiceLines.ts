/**
 * The lines Carrot Heist reads aloud, each with a recorded clip (public/voice/heist/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts.
 */
import { GOALS } from './Goals';
import { CALLS, GUIDE, GUIDE_DONE, TIPS, HOW_TO_PLAY, OPENING } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, ...Object.values(CALLS), ...TIPS, ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
