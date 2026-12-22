/** Bumps, thuds and cheers, made in the browser (after CTBot000's, MIT) on the hub's one sound player. */
import { sharedAudio } from '../../lib/audio';

function note(freq: number, secs: number, type: OscillatorType, volume: number, slide = 0, wait = 0) {
  const a = sharedAudio();
  if (!a) return;
  const t = a.currentTime + wait;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + secs);
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + secs + 0.02);
}

let sand: AudioBuffer | null = null;
function thud(volume: number) {
  const a = sharedAudio();
  if (!a) return;
  if (!sand || sand.sampleRate !== a.sampleRate) {
    sand = a.createBuffer(1, Math.floor(a.sampleRate * 0.16), a.sampleRate);
    const d = sand.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  }
  const src = a.createBufferSource();
  const g = a.createGain();
  const f = a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 700;
  g.gain.value = volume;
  src.buffer = sand;
  src.connect(f).connect(g).connect(a.destination);
  src.start();
}

export const SOUNDS = {
  bump: (speed: number) => note(240 + Math.min(420, speed * 0.36), 0.09, 'triangle', 0.16, 130),
  smash: () => { note(180, 0.32, 'sawtooth', 0.1, 900); thud(0.3); },
  land: () => thud(0.35),
  jump: () => note(260, 0.12, 'sine', 0.07, 240),
  big: () => note(150, 0.4, 'sine', 0.18, 330),
  mine: () => { note(523, 0.12, 'sine', 0.13); note(784, 0.2, 'sine', 0.13, 0, 0.1); },
  theirs: () => { note(330, 0.14, 'sine', 0.1); note(262, 0.22, 'sine', 0.1, 0, 0.12); },
  star: () => [660, 880, 1175].forEach((f, i) => note(f, 0.18, 'sine', 0.1, 0, i * 0.09)),
  won: () => [523, 659, 784, 1046].forEach((f, i) => note(f, 0.28, 'triangle', 0.14, 0, i * 0.13)),
  lost: () => [392, 349, 330].forEach((f, i) => note(f, 0.25, 'sine', 0.1, 0, i * 0.16)),
};
