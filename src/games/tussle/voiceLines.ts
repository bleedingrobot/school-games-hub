/** The lines Tower Tussle reads aloud, each with a recorded clip in Bella's voice (public/voice/tussle/, scripts/voice-clips.py). */
import { GOALS } from './Goals';
import { COACH, GUIDE, GUIDE_DONE, HOW_TO_PLAY, OPENING } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, ...Object.values(COACH), ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
