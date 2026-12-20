/**
 * Rail Builder's sounds, made in the browser (no sound files). The railway frame asks for them by name (`sfx`); they play
 * on the hub's shared audio, which iPads wake on the first tap, and only while the hub's sound switch is on.
 */
import { sharedAudio } from '../../lib/audio';

export const SOUNDS = ['build', 'coin', 'coins', 'goal', 'upgrade', 'no'] as const;
export type SoundName = (typeof SOUNDS)[number];
export const isSound = (v: unknown): v is SoundName => typeof v === 'string' && (SOUNDS as readonly string[]).includes(v);

/** Each sound as notes: [frequency Hz, start s, length s, wave, loudness]. */
const NOTES: Record<SoundName, [number, number, number, OscillatorType, number][]> = {
  build: [[196, 0, 0.12, 'triangle', 0.35], [294, 0.07, 0.14, 'triangle', 0.3]],
  coin: [[1318, 0, 0.08, 'square', 0.08], [1760, 0.06, 0.14, 'square', 0.08]],
  coins: [[784, 0, 0.1, 'triangle', 0.25], [988, 0.08, 0.1, 'triangle', 0.25], [1175, 0.16, 0.1, 'triangle', 0.25], [1568, 0.24, 0.25, 'triangle', 0.25]],
  goal: [[523, 0, 0.14, 'triangle', 0.3], [659, 0.12, 0.14, 'triangle', 0.3], [784, 0.24, 0.14, 'triangle', 0.3], [1047, 0.36, 0.4, 'triangle', 0.3]],
  upgrade: [[392, 0, 0.1, 'sawtooth', 0.12], [523, 0.08, 0.1, 'sawtooth', 0.12], [659, 0.16, 0.22, 'sawtooth', 0.12]],
  no: [[150, 0, 0.18, 'square', 0.12], [120, 0.12, 0.2, 'square', 0.12]],
};

export function playSound(name: SoundName) {
  const ctx = sharedAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  for (const [freq, start, len, wave, loud] of NOTES[name]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now + start);
    gain.gain.exponentialRampToValueAtTime(loud, now + start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + start + len);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + len + 0.05);
  }
}
