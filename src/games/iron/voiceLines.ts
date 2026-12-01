/**
 * Every line Iron Thunder reads aloud, so each has a recorded clip (public/voice/iron/<slug>.mp3, made with Kokoro by
 * scripts/voice-clips.py) in Bella's voice: Chief's welcome and his tips in the guided go, and the race calls. A line
 * without a clip falls back to the browser's own voice. Nothing is said with the sound off.
 */
import { GUIDE_STEPS, SAYS, WELCOME, type GuideStep } from './Chief';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/iron/';

/** The race calls. */
export const CALLS = {
  three: 'Three!',
  two: 'Two!',
  one: 'One!',
  go: 'Go!',
  finalLap: 'Final lap!',
  out: 'Knocked out!',
  bestLap: 'New best lap!',
  cupWon: 'Cup won!',
  crown: 'The Iron Crown is yours!',
} as const;

/** The countdown's call for whole seconds left (3, 2, 1). */
export const countCall = (n: number): string | null => (n === 3 ? CALLS.three : n === 2 ? CALLS.two : n === 1 ? CALLS.one : null);

/** A line as Bella reads it: keys said in words, shouted words in plain letters (so they're read, not spelled). */
export function spoken(text: string): string {
  return text.replace('hold ↑', 'hold the up arrow').replace('yellow ? crate', 'yellow question-mark crate').replace(/\b[A-Z]{2,}\b/g, (w) => w.toLowerCase());
}

/** What Chief says at a step of the guided go. */
export const chiefLine = (at: GuideStep, touch: boolean): string => spoken(touch ? SAYS[at].touch : SAYS[at].keys);
export const welcomeLine = (): string => spoken(WELCOME);

export function allVoiceLines(): string[] {
  const lines = [welcomeLine(), ...GUIDE_STEPS.flatMap((at) => [chiefLine(at, false), chiefLine(at, true)]), ...Object.values(CALLS)];
  return [...new Set(lines)];
}
