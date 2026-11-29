/**
 * Every line Bella says in Neon Jump (a clip each: public/voice/neonjump/<slug>.mp3, recorded by
 * `python3 -I scripts/voice-clips.py neonjump`). Built from words.ts, the same words the screens show.
 */
import { LEVELS } from '../../../shared/neonjump/levels';
import { BOSS_NAMES, howToPlay, MEDAL_LINE, nextStepLines, PIXEL, RESULT_LINES, SHORT } from './words';

export function allVoiceLines(): string[] {
  const lines = [
    ...Object.values(PIXEL),
    ...Object.values(SHORT),
    ...Object.values(BOSS_NAMES),
    ...LEVELS.map((l) => l.name),
    ...LEVELS.map((l) => l.newThing),
    ...Object.values(MEDAL_LINE),
    ...Object.values(RESULT_LINES),
    ...howToPlay().map((h) => h.text),
    ...nextStepLines(),
  ];
  return [...new Set(lines)];
}

let said: Set<string> | null = null;

/** The line itself if Bella has a clip for it, otherwise null (so changing numbers and questions are never read). */
export function voiceLine(text: string): string | null {
  said ??= new Set(allVoiceLines());
  return said.has(text) ? text : null;
}
