/**
 * The lines Domino Topple reads aloud, each with a recorded clip (public/voice/domino/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice. Only fixed lines, from words.ts.
 */
import { GOALS } from './Goals';
import { PARTY_HINT } from './table/game/levels';
import { PLANS } from './table/game/levels/plans';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, OPENING, SAY_VISIT_DONE } from './words';

export function allVoiceLines(): string[] {
  return [...new Set<string>([OPENING, ...GUIDE.map((g) => g.say), GUIDE_DONE, SAY_VISIT_DONE, ...HOW_TO_PLAY, ...GOALS.map((g) => `${g.name}. ${g.how}`), ...PLANS.flatMap((r) => r.plans.map((p) => p.hint)), PARTY_HINT])];
}
