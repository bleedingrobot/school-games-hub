import { describe, expect, it } from 'vitest';
import { voiceLinesSuite } from '../../kit/voiceLinesSuite';
import { emptyProgress, nextStep } from '../../../shared/tinytown/progress';
import { voiceSlug } from '../../speech';
import { allVoiceLines, voiceLine } from './voiceLines';

// The list scripts/voice-clips.py records. After changing a line, rewrite it with
//   WRITE_VOICE_LINES=1 npx vitest run src/games/tinytown/voiceLines.test.ts
voiceLinesSuite('tinytown', allVoiceLines, { title: 'Tiny Town voice clips' });

describe('Tiny Town voice lines', () => {
  it('gives every line its own clip, says every next-step line, and never a question or a number that changes', () => {
    const slugs = allVoiceLines().map((l) => voiceSlug(l));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const [used, carts] of [[0, 6], [38, 6], [38, 0], [10, 6]] as const) expect(voiceLine(nextStep(emptyProgress(), used, carts))).not.toBeNull();
    expect(voiceLine('6 × 7 = ?')).toBeNull();
  });
});
