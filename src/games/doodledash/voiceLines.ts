/**
 * The lines Doodle Dash reads aloud, each with a recorded clip (public/voice/doodledash/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts, the words to draw and the rivals' own.
 */
import { RIVALS } from '../../../shared/doodledash/config';
import { WORDS } from '../../../shared/doodledash/words';
import { GOALS } from './Goals';
import { CALLS, GUIDE, GUIDE_DONE, HOW_TO_PLAY, OPENING, drawIt, itsA } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, ...Object.values(CALLS), ...RIVALS.map((r) => r.says), ...WORDS.flatMap((_, w) => [drawIt(w), itsA(w)]), ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
