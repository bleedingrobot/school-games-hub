import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STAGES, SUBITISING_CONFIG } from '../../shared/subitising/config';
import { progressFrom } from '../../shared/subitising/engine';
import { buildTrial } from '../../shared/subitising/trials';
import { voiceSlug } from '../speech';
import { allVoiceLines, feedbackFor, helpedPrompt, questionPrompt, readyPrompt } from './voiceLines';

// The list scripts/voice-clips.py records. After changing a line, rewrite it with
//   WRITE_VOICE_LINES=1 npx vitest run src/subitising/voiceLines.test.ts
// then make the new clips with scripts/voice-clips.py quick-looks.
const folder = join(process.cwd(), 'public/voice/quick-looks');
const listFile = join(folder, 'lines.json');
const lines = allVoiceLines().map((text) => ({ slug: voiceSlug(text), text }));

describe('Quick looks voice clips', () => {
  if (process.env.WRITE_VOICE_LINES) writeFileSync(listFile, `${JSON.stringify(lines, null, 1)}\n`);

  it('gives every line its own clip name', () => {
    expect(new Set(lines.map((l) => l.slug)).size).toBe(lines.length);
  });

  it('has the list of lines up to date', () => {
    expect(JSON.parse(readFileSync(listFile, 'utf8'))).toEqual(lines);
  });

  it('covers what is said after every kind of picture', () => {
    const all = new Set(allVoiceLines());
    const missing = new Set<string>();
    for (const stage of STAGES) {
      const progress = progressFrom([], stage.id);
      for (let seed = 1; seed <= 150; seed++) {
        const t = buildTrial({ ...progress, stepBack: seed % 3 === 0 }, seed, seed, null, { ...SUBITISING_CONFIG, reviewShare: 0 });
        for (const line of [feedbackFor(t, true), feedbackFor(t, false), readyPrompt(t.ask, t.type), questionPrompt(t.ask, true, false), helpedPrompt(t.ask, t.answer)]) {
          if (!all.has(line)) missing.add(`${t.key}: ${line}`);
        }
      }
    }
    expect([...missing]).toEqual([]);
  });

  it('has a recorded clip for every line', () => {
    expect(lines.filter((l) => !existsSync(join(folder, `${l.slug}.mp3`))).map((l) => l.slug)).toEqual([]);
  });

  it('keeps no clips for lines the game no longer says', () => {
    const wanted = new Set(lines.map((l) => `${l.slug}.mp3`));
    expect(readdirSync(folder).filter((f) => f.endsWith('.mp3') && !wanted.has(f))).toEqual([]);
  });
});
