/** Quick looks' three small sounds, made in the browser: a chime for right, a soft low note for "look again", a run up for a bloom. */
import { sharedAudio } from '../lib/audio';

const TUNES = {
  right: [659, 880],
  again: [330],
  bloom: [523, 659, 784, 1047],
} as const;

export function playSound(name: keyof typeof TUNES): void {
  const audio = sharedAudio();
  if (!audio) return;
  TUNES[name].forEach((hz, i) => {
    const at = audio.currentTime + i * 0.1;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.type = 'sine';
    tone.frequency.value = hz;
    volume.gain.setValueAtTime(0, at);
    volume.gain.linearRampToValueAtTime(0.14, at + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.001, at + 0.45);
    tone.connect(volume).connect(audio.destination);
    tone.start(at);
    tone.stop(at + 0.5);
  });
}
