/** The lines Five Lands reads aloud, each with a recorded clip in Bella's voice (public/voice/lands/, scripts/voice-clips.py). */
import { GOALS } from './Goals';
import { allCardLines, COACH, GUIDE, GUIDE_DONE, HOW_TO_PLAY, OPENING } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, ...Object.values(COACH), ...HOW_TO_PLAY, ...allCardLines(), ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
