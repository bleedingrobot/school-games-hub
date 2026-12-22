/**
 * The lines Harvest Hollow reads aloud, each with a recorded clip (public/voice/hollow/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines; nothing with numbers that change. Built from words.ts.
 */
import { STORIES } from './stories';
import { GUIDE, GUIDE_DONE, SAY_BUILT, SAY_DRY, SAY_FULL_DAY, SAY_GOLD, SAY_HEART, SAY_LEVEL, SAY_ORDER, SAY_PLACE, SAY_RIBBON, SAY_VALLEY } from './words';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/hollow/';

export function allVoiceLines(): string[] {
  return [...new Set<string>([...GUIDE.map((g) => g.say), GUIDE_DONE, SAY_DRY, SAY_LEVEL, SAY_BUILT, SAY_ORDER, SAY_FULL_DAY, SAY_VALLEY, SAY_PLACE, SAY_HEART, SAY_GOLD, SAY_RIBBON, ...Object.values(STORIES).flat()])];
}
