/** Malina's sounds, made in the browser (no files), and its music. Everything follows the hub's sound switch. */
import { sharedAudio } from '../../lib/audio';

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

const MAKE = {
  swat: (a) => rush(a, 700, 1800, 0.12, 0.12),
  pop: (a) => tone(a, 420, 900, 0.09, 0.11, 'triangle'),
  pea: (a) => tone(a, 520, 300, 0.06, 0.035, 'triangle'),
  melon: (a) => tone(a, 170, 90, 0.16, 0.11),
  splat: (a) => rush(a, 500, 160, 0.16, 0.14),
  fern: (a) => tone(a, 1500, 1100, 0.18, 0.025),
  pepper: (a) => rush(a, 900, 2200, 0.18, 0.07),
  storm: (a) => { rush(a, 3200, 500, 0.16, 0.12); tone(a, 1250, 1200, 0.3, 0.05, 'triangle'); },
  built: (a) => { tone(a, 160, 90, 0.12, 0.25); notes(a, [523, 784], 0.08, 0.13); },
  better: (a) => notes(a, [523, 659, 988], 0.07, 0.15),
  sold: (a) => notes(a, [659, 440], 0.08, 0.12),
  broken: (a) => { rush(a, 600, 120, 0.4, 0.3); tone(a, 200, 70, 0.35, 0.18, 'square'); },
  mended: (a) => notes(a, [440, 587, 784], 0.07, 0.14),
  burst: (a) => { tone(a, 140, 520, 0.3, 0.25, 'triangle'); rush(a, 300, 2400, 0.35, 0.25); },
  team: (a) => { tone(a, 90, 50, 0.8, 0.4); rush(a, 200, 3000, 0.7, 0.3); notes(a, [523, 659, 784, 1047, 1319], 0.08, 0.18); },
  bite: (a) => rush(a, 1500, 700, 0.07, 0.12),
  wave: (a) => notes(a, [392, 392, 523], 0.13, 0.17),
  boss: (a) => { tone(a, 98, 92, 0.7, 0.28, 'sawtooth'); tone(a, 73, 69, 0.9, 0.24, 'sawtooth', 0.35); },
  gold: (a) => notes(a, [988, 1319, 1568, 1976], 0.07, 0.17),
  bumped: (a) => { tone(a, 220, 80, 0.25, 0.25, 'square'); rush(a, 900, 200, 0.18, 0.2); },
  dizzy: (a) => tone(a, 700, 180, 0.7, 0.16, 'triangle'),
  up: (a) => notes(a, [392, 523, 659], 0.08, 0.15),
  ready: (a) => tone(a, 660, 880, 0.14, 0.14, 'triangle'),
  won: (a) => notes(a, [523, 659, 784, 1047, 784, 1047, 1319], 0.11, 0.2),
  lost: (a) => notes(a, [440, 392, 330, 262], 0.18, 0.15),
} satisfies Record<string, (ac: AudioContext) => void>;
export type Heard = keyof typeof MAKE;

const last = new Map<Heard, number>();
/** A sound, but never the same one twice in a blink: a big wave is many pops. */
export function play(name: Heard) {
  const ac = sharedAudio();
  if (!ac || ac.state !== 'running' || ac.currentTime - (last.get(name) ?? -1) < 0.07) return;
  last.set(name, ac.currentTime);
  (MAKE[name] as (ac: AudioContext) => void)(ac);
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
