import { describe, expect, it } from 'vitest';
import { voiceLinesSuite } from '../../kit/voiceLinesSuite';
import { emptyProgress, nextStep } from '../../../shared/thrill/progress';
import { voiceSlug } from '../../speech';
import { allVoiceLines, voiceLine } from './voiceLines';

// The list scripts/voice-clips.py records. After changing a line, rewrite it with
//   WRITE_VOICE_LINES=1 npx vitest run src/games/thrill/voiceLines.test.ts
voiceLinesSuite('thrill', allVoiceLines, { title: 'Thrill Park voice clips' });

describe('Thrill Park voice lines', () => {
  it('gives every line its own clip, says every next-step line, and never a question or a number that changes', () => {
    const slugs = allVoiceLines().map((l) => voiceSlug(l));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const [rides, grants] of [[null, 6], [0, 6], [3, 6], [3, 0]] as const) expect(voiceLine(nextStep(emptyProgress(), rides, grants))).not.toBeNull();
    expect(voiceLine('6 × 7 = ?')).toBeNull();
  });
});
