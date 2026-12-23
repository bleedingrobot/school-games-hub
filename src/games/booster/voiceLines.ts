/** The lines Booster Draft reads aloud, each with a recorded clip in Bella's voice (public/voice/booster/, scripts/voice-clips.py). */
import { GOALS } from './Goals';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, OPENING } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
