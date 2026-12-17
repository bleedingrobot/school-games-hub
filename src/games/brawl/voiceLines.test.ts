import { describe, expect, it } from 'vitest';
import { emptyProgress, nextStep } from '../../../shared/brawl/collection';
import { RIVALS } from '../../../shared/brawl/rivals';
import { voiceSlug } from '../../speech';
import { allVoiceLines, voiceLine } from './voiceLines';

// The clips aren't recorded yet (public/voice/brawl/ is made with `python3 -I scripts/voice-clips.py brawl`). When they are, add
//   voiceLinesSuite('brawl', allVoiceLines, { title: 'Bolt Brawlers voice clips' });  (from ../../kit/voiceLinesSuite)
// and run WRITE_VOICE_LINES=1 npx vitest run src/games/brawl/voiceLines.test.ts to write public/voice/brawl/lines.json.

describe('Bolt Brawlers voice lines', () => {
  it('gives every line its own clip name, says the ladder’s next-step lines, and never a maths question or a changing number', () => {
    const slugs = allVoiceLines().map((l) => voiceSlug(l));
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(voiceLine(nextStep(emptyProgress(), '2026-12-20'))).not.toBeNull();
    for (const r of RIVALS) {
      expect(voiceLine(r.name)).not.toBeNull();
      expect(voiceLine(r.line)).not.toBeNull();
    }
    expect(voiceLine('6 × 7 = ?')).toBeNull();
    expect(voiceLine('You collected 214 bolts')).toBeNull();
  });
});
