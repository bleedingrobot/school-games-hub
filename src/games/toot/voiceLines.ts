/**
 * The lines Toot Together reads aloud, each with a recorded clip (public/voice/toot/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts.
 */
import { GOALS } from './Goals';
import { CALLS, GUIDE, GUIDE_DONE, OPENING, POPS, TIPS, WILD_TIP } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, ...Object.values(CALLS), ...TIPS, WILD_TIP, ...Object.values(POPS).map((p) => p[1]), ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
