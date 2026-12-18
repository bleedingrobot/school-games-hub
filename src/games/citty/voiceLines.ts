/**
 * The lines Citty reads aloud, each with a recorded clip (public/voice/citty/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts.
 */
import { CH1_DONE, CH2_DONE, CH2_INTRO, HOW_TO_PLAY, LUMIA_INTRO, LUMIA_THANKS, OLLIE_SHARDS, PROLOGUE, SAY_VISIT_DONE, SAY_WRONG } from './words';

export function allVoiceLines(): string[] {
  const cards = [...PROLOGUE, ...OLLIE_SHARDS, ...CH1_DONE, ...CH2_INTRO, ...CH2_DONE].map((c) => c.say);
  return [...new Set<string>([...cards, LUMIA_INTRO, LUMIA_THANKS, SAY_VISIT_DONE, SAY_WRONG, ...HOW_TO_PLAY])];
}
