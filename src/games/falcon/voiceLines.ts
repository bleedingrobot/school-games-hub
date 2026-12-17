/**
 * Every line Bella says in Falcon Flight (a clip each: public/voice/falcon/<slug>.mp3, recorded by
 * `python3 -I scripts/voice-clips.py falcon` once the clips are made). Built from words.ts, the same words the screens show.
 */
import { SECTORS, WAVES } from '../../../shared/falcon/waves';
import { BOSSES } from '../../../shared/falcon/config';
import { howToPlay, KEA, KEA_CHEER, KEA_MODE, KEA_HAZARD, KEA_ROBOT, KEA_STORY, MEDAL_LINE, nextStepLines, PRIZE_LINE, RESULT_LINES, SECTOR_LINE, SHORT } from './words';

export function allVoiceLines(): string[] {
  const lines = [
    ...Object.values(KEA),
    ...Object.values(KEA_ROBOT),
    ...Object.values(KEA_HAZARD),
    ...Object.values(KEA_CHEER),
    ...Object.values(KEA_STORY),
    ...Object.values(KEA_MODE),
    ...Object.values(SHORT),
    ...Object.values(PRIZE_LINE),
    ...Object.values(BOSSES).map((b) => b.name),
    ...SECTORS,
    ...Object.values(SECTOR_LINE),
    ...WAVES.map((w) => w.name),
    ...WAVES.map((w) => w.news),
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
