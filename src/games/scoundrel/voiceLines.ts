/**
 * The lines Dungeon Scoundrel reads aloud, each with a recorded clip (public/voice/scoundrel/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines.
 */
import { DUNGEONS, EVENTS } from '../../../shared/scoundrel/config';
import { GOALS } from './Goals';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, SAY_VISIT_DONE } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([...GUIDE.map((g) => g.say), GUIDE_DONE, SAY_VISIT_DONE, ...DUNGEONS.map((d) => d.boss.says), ...EVENTS.map((e) => e.text), ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`)])];
}
