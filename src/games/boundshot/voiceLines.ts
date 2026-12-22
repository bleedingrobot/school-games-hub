/** The lines Boundshot reads aloud, each with a recorded clip (public/voice/boundshot/<slug>.mp3, scripts/voice-clips.py) in Bella's voice. */
import { GOALS } from './Goals';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY } from './words';

export const allVoiceLines = (): string[] => [...new Set<string>([...GUIDE.map((g) => g.say), GUIDE_DONE, ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
