/**
 * Every line Bella says in Cinderwatch (a clip each: public/voice/cinderwatch/<slug>.mp3, recorded by
 * `python3 -I scripts/voice-clips.py cinderwatch`). Built from words.ts, the same words the screens show.
 */
import { LANDS } from '../../../shared/cinderwatch/config';
import { addBattle, emptyProgress, nextStep } from '../../../shared/cinderwatch/progress';
import { voiceSlug } from '../../speech';
import { GUIDE, howToPlay, landLine, RESULT_LINES } from './words';

/** Every next-step line a pupil can see (walks a pupil through every land, then flawless). */
export function nextStepLines(): string[] {
  // One land a day: each win is on its own day, and the next step is read that day (opens tomorrow) and the next.
  const day = (i: number) => `2027-01-${String(i + 1).padStart(2, '0')}`;
  let p = emptyProgress();
  const out = [nextStep(p, day(0))];
  LANDS.forEach((l, i) => {
    p = addBattle(p, { land: l.n, won: true, waves: 5, flames: 3, slain: 1, builds: 2 }, day(i)).progress;
    out.push(nextStep(p, day(i)), nextStep(p, day(i + 1)));
  });
  for (const l of LANDS) {
    p = addBattle(p, { land: l.n, won: true, waves: 5, flames: 20, slain: 1, builds: 2 }, day(28)).progress;
    out.push(nextStep(p, day(28)));
  }
  return out;
}

export function allVoiceLines(): string[] {
  const lines = [
    ...Object.values(GUIDE),
    ...Object.values(RESULT_LINES),
    ...LANDS.map((l) => landLine(l.n)),
    ...howToPlay().map((h) => h.text),
    ...nextStepLines(),
  ];
  return [...new Set(lines)];
}

/** The line if Bella has it, else null (so a changing number or a question is never spoken). */
export function voiceLine(text: string): string | null {
  const slug = voiceSlug(text);
  return allVoiceLines().some((l) => voiceSlug(l) === slug) ? text : null;
}
