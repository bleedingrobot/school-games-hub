/**
 * The lines Penalty Shootout reads aloud, each with a recorded clip (public/voice/penalty/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts, the scout's tips and the goals.
 */
import { DIVE_TIPS, KICK_TIPS } from '../../../shared/penalty/config';
import { GOALS } from './Goals';
import { GUIDE, HOW_TO_PLAY, OPENING } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), ...Object.values(KICK_TIPS), ...Object.values(DIVE_TIPS), ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
