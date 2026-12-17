/**
 * Every line Bella says in Boost Ball (a clip each: public/voice/boostball/<slug>.mp3, recorded by
 * `python3 -I scripts/voice-clips.py boostball`). Built from words.ts, the same words the screens show.
 */
import { CUPS } from '../../../shared/boostball/config';
import { CUP_LINES, GUIDE, howToPlay, SAY } from './words';

/** The next-step lines with no changing number in them (the rest are shown, not read). */
function fixedNextSteps(): string[] {
  return [
    'All done for today. See you tomorrow!',
    'You won all four cups. You are the champion! Play a quick match.',
    ...CUPS.flatMap((c) => [1, 2, 3].map((r) => `Play round ${r} of the ${c.name}.`)),
  ];
}

export function allVoiceLines(): string[] {
  const lines = [
    ...Object.values(SAY),
    ...Object.values(GUIDE),
    ...CUP_LINES,
    ...howToPlay().map((h) => h.text),
    ...fixedNextSteps(),
  ];
  return [...new Set(lines)];
}

let said: Set<string> | null = null;

/** The line itself if Bella has a clip for it, otherwise null (so questions and changing numbers are never read). */
export function voiceLine(text: string): string | null {
  said ??= new Set(allVoiceLines());
  return said.has(text) ? text : null;
}
