/** The lines Cuttle Cove reads aloud, each with a recorded clip in Bella's voice (public/voice/cuttle/, scripts/voice-clips.py). */
import { GOALS } from './Goals';
import { RANKS } from '../../../shared/cuttle/config';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, OPENING, powerSay } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`), ...RANKS.map((_, i) => powerSay(i))])];
}
