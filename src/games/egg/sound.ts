/** Egg Attack's sounds, made in the browser (no files), and its music. Everything follows the hub's sound switch. */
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


const MAKE: Partial<Record<Heard, (ac: AudioContext) => void>> = {
  jump: (a) => tone(a, 240, 520, 0.16, 0.12, 'triangle'),
  bite: (a) => { rush(a, 1800, 500, 0.09, 0.2); tone(a, 190, 90, 0.08, 0.16, 'square'); },
  hit: (a) => { tone(a, 260, 120, 0.1, 0.2, 'square'); rush(a, 1200, 300, 0.08, 0.2); },
  clang: (a) => tone(a, 900, 620, 0.09, 0.07, 'triangle'),
  stop: (a) => notes(a, [784, 523], 0.05, 0.13),
  warn: (a) => tone(a, 620, 760, 0.12, 0.09, 'square'),
  swipe: (a) => rush(a, 700, 1500, 0.1, 0.12),
  sweep: (a) => rush(a, 400, 1300, 0.22, 0.24),
  stomp: (a) => { tone(a, 110, 40, 0.3, 0.4); rush(a, 300, 90, 0.25, 0.3); },
  loud: (a) => { tone(a, 170, 70, 0.6, 0.3, 'sawtooth'); rush(a, 500, 160, 0.5, 0.2); },
  mega: (a) => { tone(a, 210, 85, 0.8, 0.34, 'sawtooth'); tone(a, 316, 120, 0.7, 0.16, 'square'); rush(a, 800, 180, 0.7, 0.3); },
  spit: (a) => tone(a, 500, 240, 0.14, 0.12, 'triangle'),
  splash: (a) => rush(a, 900, 260, 0.3, 0.26),
  skid: (a) => rush(a, 1400, 260, 0.4, 0.25),
  shoo: (a) => { tone(a, 520, 1250, 0.2, 0.14, 'triangle'); tone(a, 700, 1500, 0.16, 0.08, 'triangle', 0.12); },
  ouch: (a) => tone(a, 320, 130, 0.2, 0.2, 'square'),
  down: (a) => notes(a, [392, 330, 262, 196], 0.1, 0.16),
  back: (a) => notes(a, [392, 523, 659], 0.08, 0.14),
  pop: (a) => { tone(a, 500, 1500, 0.09, 0.2); rush(a, 2400, 900, 0.07, 0.14); },
  pick: (a) => tone(a, 520, 780, 0.1, 0.14, 'triangle'),
  drop: (a) => tone(a, 420, 210, 0.12, 0.1, 'triangle'),
  meal: (a) => notes(a, [523, 659, 784, 1047], 0.08, 0.18),
  snack: (a) => notes(a, [659, 784], 0.07, 0.15),
  baby: (a) => { tone(a, 900, 620, 0.16, 0.16, 'triangle'); tone(a, 820, 540, 0.2, 0.14, 'triangle', 0.16); },
  raid: (a) => notes(a, [330, 330, 440], 0.12, 0.14),
  boss: (a) => notes(a, [196, 185, 175, 147], 0.2, 0.22),
  bossin: (a) => { tone(a, 130, 60, 0.7, 0.32, 'sawtooth'); rush(a, 300, 120, 0.6, 0.25); },
  rage: (a) => tone(a, 150, 240, 0.4, 0.24, 'sawtooth'),
  call: (a) => tone(a, 440, 330, 0.3, 0.07, 'triangle'),
  rustle: (a) => rush(a, 2600, 1500, 0.12, 0.1),
  wave: (a) => notes(a, [523, 784, 1047], 0.09, 0.16),
  cheer: (a) => notes(a, [523, 659, 784, 1047, 784, 1047, 1319], 0.11, 0.2),
  sorry: (a) => notes(a, [440, 392, 349], 0.18, 0.13),
};

export function play(name: Heard) {
  const ac = sharedAudio();
  if (ac && ac.state === 'running') MAKE[name]?.(ac);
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
