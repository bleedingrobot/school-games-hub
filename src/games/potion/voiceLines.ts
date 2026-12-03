/**
 * The lines Potion Shop reads aloud, each with a recorded clip (public/voice/potion/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines: Pip's guided first go and the status lines. Nothing with
 * numbers that change. Built from words.ts so text and clips can't drift.
 */
import { ALL_BUBBLES } from '../../../shared/potion/config';
import { SAY_LUCKY, SAY_RUSH, SAY_SHINY, SAY_STREAK, SAY_CRAZY, SAY_NEW_RARE_UP, sayNewBubble, GUIDE, GUIDE_DONE, SAY_DECORATE, SAY_NEW_KIND, SAY_NEW_SHOP, SAY_RECIPE, SAY_SLOW, SAY_WIZARD } from './words';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/potion/';

export function allVoiceLines(): string[] {
  return [...new Set<string>([...GUIDE.map((g) => g.say), GUIDE_DONE, SAY_SLOW, SAY_NEW_SHOP, SAY_NEW_KIND, SAY_WIZARD, SAY_DECORATE, SAY_RECIPE, SAY_CRAZY, SAY_NEW_RARE_UP, SAY_LUCKY, SAY_RUSH, SAY_STREAK, SAY_SHINY, ...ALL_BUBBLES.map((b) => sayNewBubble(b.name))])];
}
