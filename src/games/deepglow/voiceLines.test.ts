import { describe, expect, it } from 'vitest';
import { voiceLinesSuite } from '../../kit/voiceLinesSuite';
import { addRun, emptyProgress, goDownLine, nextStep } from '../../../shared/deepglow/collection';
import { DEEPER, FLOORS } from '../../../shared/deepglow/floors';
import { voiceSlug } from '../../speech';
import { allVoiceLines, voiceLine } from './voiceLines';

// The list scripts/voice-clips.py records. After changing a line, rewrite it with
//   WRITE_VOICE_LINES=1 npx vitest run src/games/deepglow/voiceLines.test.ts
// then make the new clips with scripts/voice-clips.py deepglow.
voiceLinesSuite('deepglow', allVoiceLines, { title: 'Deepglow voice clips' });

/** Lines with names and numbers that change (shown, never read). */
const changing = (line: string) => line.startsWith('Equip your new ') || line.startsWith('Buy ');

describe('Deepglow voice lines', () => {
  it('gives every line its own clip name, says each new floor’s next-step line, and never a maths question or a changing number', () => {
    const slugs = allVoiceLines().map((l) => voiceSlug(l));
    expect(new Set(slugs).size).toBe(slugs.length);
    let p = emptyProgress();
    for (const [i, f] of FLOORS.entries()) {
      const day = `2026-12-${String(i * 2 + 1).padStart(2, '0')}`;
      const line = nextStep(p, day);
      if (!changing(line)) expect(voiceLine(line)).not.toBeNull();
      expect(voiceLine(f.news)).not.toBeNull();
      expect(voiceLine(f.name)).not.toBeNull();
      p = addRun(p, { floor: f.id, hero: 'knight', maths: true, gentle: false, outcome: 'cleared', medal: 'bronze', popped: 5, poppable: 10, gems: 0, chestsOpened: 0, loot: [], potionsLeft: 0, flawless: false }, day).progress;
    }
    // After floor 12 the line points to the first deeper floor. Deeper lines are shown, not read, until their clips are made.
    expect(nextStep(p, '2027-01-01')).toBe(goDownLine(DEEPER[0]));
    expect(voiceLine(goDownLine(DEEPER[0]))).toBeNull();
    expect(voiceLine('6 × 7 = ?')).toBeNull();
    expect(voiceLine('You collected 214 gems')).toBeNull();
  });
});
