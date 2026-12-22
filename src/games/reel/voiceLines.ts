/**
 * Every line Bella says in Reel Bay (a clip each: public/voice/reel/<slug>.mp3, recorded by
 * `python3 -I scripts/voice-clips.py reel` once the clips are made). Built from words.ts, the same words the screens show.
 */
import { FISH, FISH_IDS } from '../../../shared/reel/fish';
import { LEGEND_CLUES, MOANA_ASKS, NOTES, WEATHERS } from '../../../shared/reel/extras';
import { CRAB_HELP, GUS, howToPlay, nextStepLines, SHORT, SPOT_BLURB, SPOT_LOCK, STAND } from './words';

export function allVoiceLines(): string[] {
  const lines = [
    ...Object.values(GUS),
    ...Object.values(SHORT),
    ...Object.values(CRAB_HELP),
    ...Object.values(STAND),
    ...Object.values(SPOT_BLURB),
    ...Object.values(SPOT_LOCK).filter(Boolean),
    ...howToPlay().map((h) => h.text),
    ...nextStepLines(),
    // The expansion: every catch's fact (Hear it in the catch book), the clue board, notes in bottles, Aunty Moana, the weather.
    ...FISH_IDS.map((id) => FISH[id].fact),
    ...Object.values(LEGEND_CLUES),
    ...NOTES.flatMap((n) => (n.answer ? [n.text, n.answer] : [n.text])),
    ...MOANA_ASKS.map((a) => a.text),
    ...Object.values(WEATHERS).map((w) => w.what),
  ];
  return [...new Set(lines)];
}

let said: Set<string> | null = null;

/** The line itself if Bella has a clip for it, otherwise null (so changing numbers, fish names and questions are never read). */
export function voiceLine(text: string): string | null {
  said ??= new Set(allVoiceLines());
  return said.has(text) ? text : null;
}
