/**
 * Every line Bella says in Deepglow (a clip each: public/voice/deepglow/<slug>.mp3, recorded by
 * `python3 -I scripts/voice-clips.py deepglow` once the clips are made). Built from words.ts, the same words the screens show.
 */
import { CAVES, DEEPER, FLOORS } from '../../../shared/deepglow/floors';
import { BOSSES } from '../../../shared/deepglow/config';
import { CAVE_LINE, DEEPER_WORDS, howToPlay, MEDAL_LINE, nextStepLines, PIP, RESULT_LINES, SHORT } from './words';

export function allVoiceLines(): string[] {
  const lines = [
    ...Object.values(PIP),
    ...Object.values(SHORT),
    ...Object.values(BOSSES).map((b) => b.name),
    ...CAVES.map((c) => c.name),
    ...Object.values(CAVE_LINE),
    ...FLOORS.map((f) => f.name),
    ...FLOORS.map((f) => f.news),
    ...Object.values(MEDAL_LINE),
    ...Object.values(RESULT_LINES),
    ...howToPlay().map((h) => h.text),
    ...nextStepLines(),
    ...DEEPER.map((f) => f.name),
    ...DEEPER.map((f) => f.news),
    DEEPER_WORDS.line, DEEPER_WORDS.howTo, DEEPER_WORDS.unlocked, DEEPER_WORDS.locked,
    ...Object.values(DEEPER_WORDS.cave),
  ];
  return [...new Set(lines)];
}

let said: Set<string> | null = null;

/** The line itself if Bella has a clip for it, otherwise null (so changing numbers and questions are never read). */
export function voiceLine(text: string): string | null {
  said ??= new Set(allVoiceLines());
  return said.has(text) ? text : null;
}
