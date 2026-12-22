/**
 * The lines Maze Duel reads aloud, each with a recorded clip (public/voice/mazeduel/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts.
 */
import { WORLDS } from '../../../shared/mazeduel/config';
import { GOALS } from './Goals';
import { GUIDE, HOW_TO_PLAY, SAY_GATE, SAY_LOSE, SAY_WIN, worldHello } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([...GUIDE.map((g) => g.say), SAY_WIN, SAY_LOSE, SAY_GATE, ...WORLDS.map((_, i) => worldHello(i)), ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
