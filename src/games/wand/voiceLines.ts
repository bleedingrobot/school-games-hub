/**
 * The lines Wand Duel reads aloud, each with a recorded clip (public/voice/wand/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts (the Duelmaster's call-outs too, played by the game itself).
 */
import { GOALS } from './Goals';
import { CALLS, GUIDE, GUIDE_DONE, HOW_TO_PLAY, OPENING, SAY_VISIT_DONE } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, SAY_VISIT_DONE, ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`), ...Object.values(CALLS)])];
}
