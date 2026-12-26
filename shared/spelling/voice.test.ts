/**
 * Bella's clips for the spelling words: there is one for every word and sentence, and none left over. After changing words.ts:
 * `WRITE_VOICE_LINES=1 npx vitest run shared/spelling`, then scripts/literacy-voice.py --folder spelling.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { voiceLines } from './voice';

const FOLDER = join(process.cwd(), 'public/voice/spelling');
const LIST = join(FOLDER, 'lines.json');
const lines = voiceLines();
if (process.env.WRITE_VOICE_LINES) writeFileSync(LIST, `${JSON.stringify(lines, null, 1)}\n`);

it('gives every line its own clip name and has the list up to date', () => {
  expect(new Set(lines.map((l) => l.slug)).size).toBe(lines.length);
  expect(JSON.parse(readFileSync(LIST, 'utf8'))).toEqual(lines);
});

it('has a clip for every word and sentence, and no others', () => {
  const clips = readdirSync(FOLDER).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4));
  expect(clips.sort()).toEqual(lines.map((l) => l.slug).sort());
});
