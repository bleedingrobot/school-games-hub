/**
 * The lines Egg Attack reads aloud, each with a recorded clip (public/voice/egg/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts.
 */
import { NESTS } from '../../../shared/egg/config';
import { GOALS } from './Goals';
import { CALLS, GUIDE, GUIDE_DONE, HINTS, HOW_TO_PLAY, OPENING } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, ...Object.values(CALLS), ...Object.values(HINTS), ...NESTS.map((n) => n.says), ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
