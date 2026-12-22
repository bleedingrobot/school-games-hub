/** Doodle Dash's sounds, made in the browser (no files). Everything follows the hub's sound switch. */
import { sharedAudio } from '../../lib/audio';

function tone(ac: AudioContext, from: number, to: number, secs: number, loud: number, type: OscillatorType = 'triangle', wait = 0) {
  const t = ac.currentTime + wait;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + secs);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(loud, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + secs + 0.02);
}

const MAKE = {
  word: (a: AudioContext) => { tone(a, 523, 523, 0.12, 0.16); tone(a, 784, 784, 0.18, 0.16, 'triangle', 0.1); },
  go: (a: AudioContext) => tone(a, 880, 880, 0.28, 0.2),
  hmm: (a: AudioContext) => { tone(a, 300, 360, 0.07, 0.05, 'square'); tone(a, 360, 300, 0.07, 0.05, 'square', 0.08); },
  got: (a: AudioContext) => [659, 784, 1047].forEach((f, i) => tone(a, f, f, 0.2, 0.2, 'triangle', i * 0.08)),
  theirs: (a: AudioContext) => { tone(a, 440, 440, 0.12, 0.14); tone(a, 370, 370, 0.2, 0.14, 'triangle', 0.1); },
  tick: (a: AudioContext) => tone(a, 740, 740, 0.07, 0.1),
  splat: (a: AudioContext) => { tone(a, 520, 70, 0.25, 0.3, 'sawtooth'); tone(a, 180, 60, 0.3, 0.3, 'sine', 0.05); },
  trick: (a: AudioContext) => tone(a, 440, 1320, 0.22, 0.16),
  miss: (a: AudioContext) => [392, 330].forEach((f, i) => tone(a, f, f, 0.24, 0.13, 'triangle', i * 0.16)),
  win: (a: AudioContext) => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(a, f, f, 0.26, 0.2, 'triangle', i * 0.1)),
  lose: (a: AudioContext) => [392, 349, 330].forEach((f, i) => tone(a, f, f, 0.26, 0.14, 'triangle', i * 0.16)),
};
export type DashSound = keyof typeof MAKE;

export function play(name: DashSound) {
  const ac = sharedAudio();
  if (ac && ac.state === 'running') MAKE[name](ac);
}
