import { describe, expect, it } from 'vitest';
import { voiceLinesSuite } from '../../kit/voiceLinesSuite';
import { addRun, emptyProgress, nextStep } from '../../../shared/neonjump/collection';
import { LEVELS } from '../../../shared/neonjump/levels';
import { allVoiceLines, voiceLine } from './voiceLines';

// The list scripts/voice-clips.py records. After changing a line, rewrite it with
//   WRITE_VOICE_LINES=1 npx vitest run src/games/neonjump/voiceLines.test.ts
// then make the new clips with scripts/voice-clips.py neonjump.
voiceLinesSuite('neonjump', allVoiceLines, { title: 'Neon Jump voice clips' });

describe('Neon Jump voice lines', () => {
  it('says the next-step line for each new level and every level tip, but never a maths question or a time', () => {
    let p = emptyProgress();
    for (const [i, l] of LEVELS.entries()) {
      const day = `2026-12-${String(i * 2 + 1).padStart(2, '0')}`;
      expect(voiceLine(nextStep(p, day))).not.toBeNull();
      expect(voiceLine(l.newThing)).not.toBeNull();
      p = addRun(p, { level: l.id, maths: true, gentle: false, seconds: 999, medal: 'bronze', bumps: 1, stationsRight: 0, doorsRight: 0, bitsGot: 5, stomps: 0, chips: [true, true, true], gear: true }, day).progress;
    }
    expect(voiceLine(nextStep(p, '2027-01-01'))).not.toBeNull();
    expect(voiceLine('6 × 7 = ?')).toBeNull();
    expect(voiceLine('Time 31.4 seconds')).toBeNull();
  });
});
