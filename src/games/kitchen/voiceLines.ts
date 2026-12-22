/**
 * The lines Kitchen Sync reads aloud, each with a recorded clip (public/voice/kitchen/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts.
 */
import { GOALS } from './Goals';
import { CALLS, GUIDE, GUIDE_DONE, HINTS, HOW_TO_PLAY, OPENING } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, ...Object.values(CALLS), ...Object.values(HINTS), ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
