import { describe, expect, it } from 'vitest';
import { voiceLinesSuite } from '../../kit/voiceLinesSuite';
import { addFlight, emptyProgress, nextStep } from '../../../shared/falcon/collection';
import { WAVES } from '../../../shared/falcon/waves';
import { voiceSlug } from '../../speech';
import { allVoiceLines, voiceLine } from './voiceLines';

// The list scripts/voice-clips.py records. After changing a line, rewrite it with
//   WRITE_VOICE_LINES=1 npx vitest run src/games/falcon/voiceLines.test.ts
// then make the new clips with scripts/voice-clips.py falcon.
voiceLinesSuite('falcon', allVoiceLines, { title: 'Falcon Flight voice clips' });

describe('Falcon Flight voice lines', () => {
  it('gives every line its own clip name, says each new wave’s next-step line, and never a maths question or a changing number', () => {
    const slugs = allVoiceLines().map((l) => voiceSlug(l));
    expect(new Set(slugs).size).toBe(slugs.length);
    let p = emptyProgress();
    for (const [i, w] of WAVES.entries()) {
      const day = `2026-12-${String(i * 2 + 1).padStart(2, '0')}`;
      expect(voiceLine(nextStep(p, day))).not.toBeNull();
      expect(voiceLine(w.news)).not.toBeNull();
      p = addFlight(p, { wave: w.id, maths: true, gentle: false, outcome: 'cleared', medal: 'bronze', popped: 5, poppable: 10, stars: 0, cratesOpened: 0, bombsUsed: 0, stockBombsUsed: 0, flawless: false }, day).progress;
    }
    expect(voiceLine(nextStep(p, '2027-01-01'))).not.toBeNull();
    expect(voiceLine('6 × 7 = ?')).toBeNull();
    expect(voiceLine('You collected 214 stars')).toBeNull();
  });
});
