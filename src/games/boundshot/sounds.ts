/** Boundshot's sounds, made in the browser after the original's (Joshua Garrison's Boundshot, MIT). Silent while the hub's sound is off. */
import { sharedAudio } from '../../lib/audio';

let on = false;
export const setBoundSound = (v: boolean) => { on = v; };

function tone(from: number, secs: number, type: OscillatorType, loud: number, to = from, wait = 0) {
  const a = on ? sharedAudio() : null;
  if (!a) return;
  const t = a.currentTime + wait;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + secs);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(loud, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + secs + 0.05);
}
function noise(secs: number, loud: number, from: number, to: number, type: BiquadFilterType = 'lowpass') {
  const a = on ? sharedAudio() : null;
  if (!a) return;
  const n = Math.floor(a.sampleRate * secs);
  const buffer = a.createBuffer(1, n, a.sampleRate);
  const d = buffer.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const src = a.createBufferSource();
  src.buffer = buffer;
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(from, a.currentTime);
  f.frequency.exponentialRampToValueAtTime(to, a.currentTime + secs);
  const g = a.createGain();
  g.gain.value = loud;
  src.connect(f).connect(g).connect(a.destination);
  src.start();
}
const tune = (notes: number[], gap = 0.11, loud = 0.09) => notes.forEach((n, i) => tone(n, 0.2, 'triangle', loud, n, i * gap));

export const sounds = {
  tap: () => tone(520, 0.07, 'triangle', 0.07),
  power: (p: number) => tone(300 + p * 6.4, 0.035, 'square', 0.022),
  ready: () => tune([523, 784], 0.07),
  fire: () => { tone(210, 0.13, 'sawtooth', 0.09, 80); noise(0.16, 0.16, 1800, 400); },
  boom: (r: number) => { noise(0.3 + r / 250, 0.2 + r / 500, 1100, 150); tone(90, 0.35, 'sine', 0.16, 38); },
  hurt: () => tone(240, 0.16, 'square', 0.07, 110),
  skip: () => tone(420, 0.12, 'triangle', 0.1, 760),
  clash: () => tune([1175, 1568, 2093], 0.05),
  bullseye: () => tune([784, 988, 1319], 0.08),
  patch: () => tune([523, 659, 880], 0.08),
  power_up: () => tune([392, 523, 659, 784], 0.08),
  win: () => tune([523, 659, 784, 1046, 784, 1046], 0.13, 0.12),
  lose: () => tune([392, 349, 311, 262], 0.17),
};
