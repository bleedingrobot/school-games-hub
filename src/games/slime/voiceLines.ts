/**
 * The lines Slime Tamer reads aloud, each with a recorded clip (public/voice/slime/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts and the story.
 */
import { GOALS } from './Goals';
import { STORY_LINES } from './tamer/js/story.js';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, OPENING, SAY_VISIT_DONE } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, SAY_VISIT_DONE, ...STORY_LINES, ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
