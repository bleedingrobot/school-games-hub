import { describe, expect, it } from 'vitest';
import { voiceLinesSuite } from '../../kit/voiceLinesSuite';
import { emptyProgress, nextStep } from '../../../shared/reel/collection';
import { voiceSlug } from '../../speech';
import { allVoiceLines, voiceLine } from './voiceLines';

// The list scripts/voice-clips.py records. After changing a line, rewrite it with
//   WRITE_VOICE_LINES=1 npx vitest run src/games/reel/voiceLines.test.ts
// then make the new clips with scripts/voice-clips.py reel.
voiceLinesSuite('reel', allVoiceLines, { title: 'Reel Bay voice clips' });

describe('Reel Bay voice lines', () => {
  it('gives every line its own clip name, says the next-step lines a pupil meets, and never a question, a fish name or a changing number', () => {
    const slugs = allVoiceLines().map((l) => voiceSlug(l));
    expect(new Set(slugs).size).toBe(slugs.length);
    const p = emptyProgress();
    expect(voiceLine(nextStep(p))).not.toBeNull();
    const fished = { ...p, trips: 1 };
    expect(voiceLine(nextStep(fished))).not.toBeNull();
    const rich = { ...fished, coins: 300 };
    expect(voiceLine(nextStep(rich))).not.toBeNull();
    expect(voiceLine('6 × 7 = ?')).toBeNull();
    expect(voiceLine('You caught a snapper!')).toBeNull();
  });
});
