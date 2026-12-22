/**
 * The lines Delivery Dash reads aloud, each with a recorded clip (public/voice/dash/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts and the rivals' own.
 */
import { RIVALS } from '../../../shared/dash/config';
import { GOALS } from './Goals';
import { CALLS, GUIDE, GUIDE_DONE, HOW_TO_PLAY, OPENING } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, ...Object.values(CALLS), ...RIVALS.map((r) => r.says), ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
