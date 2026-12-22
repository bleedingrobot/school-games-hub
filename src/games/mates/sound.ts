/** Magnet Mates' sounds, made in the browser (no files), and its music. Everything follows the hub's sound switch. */
import { sharedAudio } from '../../lib/audio';
import type { Heard } from './stage';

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

const MAKE: Record<Heard, (ac: AudioContext) => void> = {
  jump: (a) => tone(a, 280, 620, 0.16, 0.13, 'triangle'),
  jump2: (a) => tone(a, 420, 900, 0.16, 0.13, 'triangle'),
  land: (a) => tone(a, 150, 80, 0.09, 0.16),
  bounce: (a) => tone(a, 180, 760, 0.32, 0.2, 'triangle'),
  hit: (a) => { tone(a, 220, 60, 0.3, 0.3, 'square'); rush(a, 900, 200, 0.2, 0.25); },
  launch: (a) => { rush(a, 300, 2600, 0.5, 0.35); tone(a, 110, 420, 0.4, 0.25); },
  bond: (a) => { tone(a, 200, 520, 0.22, 0.12, 'sawtooth'); tone(a, 800, 1300, 0.2, 0.06); },
  ring: (a) => tone(a, 880, 880, 0.12, 0.14, 'triangle'),
  letgo: (a) => tone(a, 620, 330, 0.14, 0.1, 'triangle'),
  bonded: (a) => notes(a, [660, 990], 0.08, 0.16),
  gone: (a) => tone(a, 640, 120, 0.5, 0.18, 'triangle'),
  plate: (a) => { tone(a, 330, 330, 0.07, 0.18, 'square'); tone(a, 494, 494, 0.12, 0.12, 'triangle', 0.06); },
  open: (a) => { rush(a, 240, 700, 0.4, 0.16); tone(a, 196, 294, 0.35, 0.12); },
  bolt: (a) => notes(a, [988, 1319, 1568], 0.07, 0.16),
  battery: (a) => notes(a, [523, 784], 0.08, 0.16),
  hub: (a) => notes(a, [523, 659, 784], 0.08, 0.16),
  mate: (a) => notes(a, [392, 494], 0.08, 0.09),
  pad: (a) => tone(a, 700, 700, 0.16, 0.18, 'triangle'),
  padbad: (a) => tone(a, 220, 160, 0.25, 0.16, 'square'),
  finish: (a) => notes(a, [523, 659, 784, 1047, 784, 1047, 1319], 0.11, 0.2),
  crumble: (a) => rush(a, 700, 200, 0.3, 0.14),
};

export function play(name: Heard) {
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
