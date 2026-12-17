/**
 * Every line Bella says in Bolt Brawlers (a clip each: public/voice/brawl/<slug>.mp3, recorded by
 * `python3 -I scripts/voice-clips.py brawl` once the clips are made). Built from words.ts, the same words the screens show.
 */
import { RIVALS, LEAGUES } from '../../../shared/brawl/rivals';
import { CHAMPION_WORDS, howToPlay, LEAGUE_LINE, MEDAL_LINE, nextStepLines, RESULT_LINES, SHORT, SUE } from './words';

export function allVoiceLines(): string[] {
  const lines = [
    ...Object.values(SUE),
    ...Object.values(SHORT),
    ...RIVALS.map((r) => r.name),
    ...RIVALS.map((r) => r.line),
    ...LEAGUES.map((l) => l.name),
    ...Object.values(LEAGUE_LINE),
    ...Object.values(MEDAL_LINE),
    ...Object.values(RESULT_LINES),
    ...Object.values(CHAMPION_WORDS),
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
