/**
 * The lines Tandem Drift reads aloud, each with a recorded clip (public/voice/tandem/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts.
 */
import { GOALS } from './Goals';
import { CALLS, GUIDE, GUIDE_DONE, HINTS, HOW_TO_PLAY, JOBS, OPENING } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, ...Object.values(CALLS), ...Object.values(HINTS).flat(), ...JOBS.map((j) => j.say), ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
