/** Capy Duel's sounds, made in the browser (no files), and its music. Everything follows the hub's sound switch. */
import { sharedAudio } from '../../lib/audio';
import type { StageSound } from './stage';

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
function rush(ac: AudioContext, from: number, to: number, secs: number, loud: number, wait = 0) {
  const t = ac.currentTime + wait;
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

const MAKE: Record<StageSound | 'win' | 'lose', (ac: AudioContext) => void> = {
  swish: (a) => rush(a, 900, 2600, 0.12, 0.1),
  whack: (a) => { tone(a, 190, 70, 0.14, 0.3); rush(a, 700, 260, 0.1, 0.3); },
  power: (a) => { tone(a, 240, 45, 0.35, 0.45); rush(a, 1400, 180, 0.3, 0.45); tone(a, 660, 990, 0.18, 0.12, 'triangle', 0.05); },
  juice: (a) => { rush(a, 500, 1500, 0.12, 0.3); tone(a, 420, 760, 0.09, 0.16); },
  roll: (a) => tone(a, 260, 520, 0.16, 0.12, 'triangle'),
  splash: (a) => { rush(a, 500, 2400, 0.5, 0.5); rush(a, 2600, 500, 0.7, 0.25, 0.12); tone(a, 160, 60, 0.3, 0.3); },
  orange: (a) => { tone(a, 660, 660, 0.1, 0.16, 'triangle'); tone(a, 990, 990, 0.16, 0.16, 'triangle', 0.09); },
  count: (a) => tone(a, 440, 440, 0.12, 0.2, 'triangle'),
  go: (a) => tone(a, 880, 880, 0.3, 0.24, 'triangle'),
  dizzy: (a) => [0, 1, 2, 3].forEach((i) => tone(a, 700 - i * 90, 500 - i * 80, 0.14, 0.12, 'triangle', i * 0.12)),
  win: (a) => [523, 659, 784, 1047].forEach((f, i) => tone(a, f, f, 0.24, 0.2, 'triangle', i * 0.11)),
  lose: (a) => [392, 349, 330].forEach((f, i) => tone(a, f, f, 0.26, 0.14, 'triangle', i * 0.16)),
};

export function play(name: StageSound | 'win' | 'lose') {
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
