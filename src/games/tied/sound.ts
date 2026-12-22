/** Tied Together's sounds, made in the browser (no files), and its music. Everything follows the hub's sound switch. */
import { sharedAudio } from '../../lib/audio';
import type { Happened } from './run';

let noise: AudioBuffer | null = null;
function hiss(ac: AudioContext): AudioBuffer {
  if (noise) return noise;
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noise;
}
function tone(ac: AudioContext, from: number, to: number, secs: number, loud: number, type: OscillatorType = 'sine', wait = 0) {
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
function rush(ac: AudioContext, from: number, to: number, secs: number, loud: number) {
  const t = ac.currentTime;
  const s = ac.createBufferSource();
  s.buffer = hiss(ac);
  const f = ac.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 0.8;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + secs);
  const g = ac.createGain();
  g.gain.setValueAtTime(loud, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
  s.connect(f).connect(g).connect(ac.destination);
  s.start(t, Math.random() * 0.5, secs + 0.02);
}
const notes = (a: AudioContext, list: number[], gap: number, loud: number) => list.forEach((f, i) => tone(a, f, f, 0.22, loud, 'triangle', i * gap));

const MAKE: Record<Happened, (ac: AudioContext) => void> = {
  jump: (a) => tone(a, 200, 430, 0.18, 0.13, 'triangle'),
  jump2: (a) => tone(a, 380, 820, 0.15, 0.12, 'triangle'),
  land: (a) => tone(a, 150, 80, 0.09, 0.14),
  spring: (a) => { tone(a, 160, 900, 0.34, 0.2, 'triangle'); tone(a, 320, 1200, 0.3, 0.07); },
  tight: (a) => { rush(a, 500, 260, 0.12, 0.14); tone(a, 130, 110, 0.12, 0.1, 'triangle'); },
  bead: (a) => notes(a, [988, 1319, 1568, 1976], 0.07, 0.15),
  key: (a) => notes(a, [784, 1175], 0.08, 0.16),
  lock: (a) => { rush(a, 900, 300, 0.18, 0.2); notes(a, [523, 784, 1047], 0.08, 0.14); },
  button: (a) => tone(a, 330, 330, 0.07, 0.18, 'square'),
  door: (a) => { tone(a, 330, 330, 0.07, 0.12, 'square'); rush(a, 240, 700, 0.35, 0.14); tone(a, 196, 294, 0.32, 0.12); },
  shut: (a) => tone(a, 260, 150, 0.2, 0.12, 'triangle'),
  flag: (a) => notes(a, [523, 659, 784], 0.08, 0.16),
  lift: (a) => { rush(a, 300, 1400, 0.7, 0.14); notes(a, [392, 523, 659], 0.12, 0.12); },
  oops: (a) => tone(a, 520, 130, 0.42, 0.17, 'triangle'),
  balloon: (a) => { rush(a, 500, 1500, 0.5, 0.12); tone(a, 330, 660, 0.4, 0.1); },
  won: (a) => notes(a, [659, 880], 0.08, 0.13),
  finish: (a) => notes(a, [523, 659, 784, 1047, 784, 1047, 1319], 0.11, 0.2),
};

export function play(name: Happened) {
  const ac = sharedAudio();
  if (ac && ac.state === 'running') MAKE[name](ac);
}

const TRACK = Object.values(import.meta.glob<string>('./music/theme.mp3', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
let track: HTMLAudioElement | null = null;
/** The music: on while the game is open and the sound is on, quieter while a question or Bella is there. */
export function music(on: boolean, quiet = false) {
  if (!TRACK) return;
  if (!on) {
    track?.pause();
    return;
  }
  track ??= Object.assign(new Audio(TRACK), { loop: true });
  track.volume = quiet ? 0.07 : 0.2;
  if (track.paused) void track.play().catch(() => undefined);
}
