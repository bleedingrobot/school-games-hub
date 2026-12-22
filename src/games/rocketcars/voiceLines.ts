/**
 * The lines Rocket Cars reads aloud, each with a recorded clip (public/voice/rocketcars/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts.
 */
import { GOALS } from './Goals';
import { GUIDE, GUIDE_DONE, CALL_LINES, HOW_TO_PLAY, OPENING, SAY_VISIT_DONE } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, SAY_VISIT_DONE, ...CALL_LINES, ...HOW_TO_PLAY.slice(0, -1), // (the credit line at the end is only shown)
    ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
