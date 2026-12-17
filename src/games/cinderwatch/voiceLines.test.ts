import { describe, expect, it } from 'vitest';
import { voiceLinesSuite } from '../../kit/voiceLinesSuite';
import { voiceSlug } from '../../speech';
import { allVoiceLines, voiceLine } from './voiceLines';

// The list scripts/voice-clips.py records. After changing a line, rewrite it with
//   WRITE_VOICE_LINES=1 npx vitest run src/games/cinderwatch/voiceLines.test.ts
// then make the new clips with scripts/voice-clips.py cinderwatch.
voiceLinesSuite('cinderwatch', allVoiceLines, { title: 'Cinderwatch voice clips' });

describe('Cinderwatch voice lines', () => {
  it('gives every line its own clip name and never says a maths question or a changing number', () => {
    const slugs = allVoiceLines().map((l) => voiceSlug(l));
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(voiceLine('6 × 7 = ?')).toBeNull();
    expect(voiceLine('You stopped 214 monsters')).toBeNull();
  });
});
