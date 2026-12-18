/**
 * The sky clock (idea from Solis Isle, MIT, AaronSanthosh/solis-isle: its four times of day, src/config.js `phases`).
 * The day's 6 turns walk the sky from morning to twilight: turns 1-2 morning, 3-4 noon, 5 golden hour, and the last
 * turn and resting with none left, twilight, when lanterns glow by each building and fireflies come out.
 *
 * Looks only: it never changes coins, races or maths. Saved-up turns (more than 6 left) are still morning.
 */
import { TURNS_PER_DAY } from '../../../shared/isles/config';

export type SkyTime = 'morning' | 'noon' | 'golden' | 'twilight';

export const SKY_TIME_NAME: Record<SkyTime, string> = {
  morning: 'Morning',
  noon: 'Sunny noon',
  golden: 'Golden hour',
  twilight: 'Twilight',
};

export const SKY_TIME_ICON: Record<SkyTime, string> = { morning: '🌅', noon: '☀️', golden: '🌇', twilight: '🌙' };

/** The time of day from the turns left today. */
export function skyTime(turnsLeft: number): SkyTime {
  const used = TURNS_PER_DAY - Math.min(TURNS_PER_DAY, Math.max(0, turnsLeft));
  if (used <= 1) return 'morning';
  if (used <= 3) return 'noon';
  if (used === 4) return 'golden';
  return 'twilight';
}

/** Fireflies at twilight: where each one starts (in % of the island) and how it wanders. Fixed, so it never jumps. */
export const FIREFLIES = [
  { x: 14, y: 38, dx: 5, dy: -4, s: 7 },
  { x: 27, y: 22, dx: -4, dy: 5, s: 9 },
  { x: 41, y: 46, dx: 6, dy: 3, s: 8 },
  { x: 55, y: 18, dx: -5, dy: -3, s: 10 },
  { x: 66, y: 40, dx: 4, dy: -5, s: 7.5 },
  { x: 79, y: 26, dx: -6, dy: 4, s: 9.5 },
  { x: 88, y: 48, dx: -3, dy: -4, s: 8.5 },
  { x: 34, y: 60, dx: 5, dy: -3, s: 11 },
  { x: 61, y: 62, dx: -4, dy: -5, s: 10.5 },
  { x: 47, y: 30, dx: 3, dy: 5, s: 8 },
] as const;
