/** Carrot Heist's sounds, made in the browser (no files), and its music. Everything follows the hub's sound switch. */
import { EV } from '../../../shared/heist/duo';
import { sharedAudio } from '../../lib/audio';
import type { Heard } from './run';

let noise: AudioBuffer | null = null;
function hiss(ac: AudioContext): AudioBuffer {
  if (noise) return noise;
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noise;
}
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
/** Each carrot in a row sounds a little higher. */
let pulls = { n: 0, at: 0 };

const MADE: Partial<Record<Heard, (a: AudioContext) => void>> = {
  jump: (a) => tone(a, 300, 640, 0.14, 0.1),
  land: (a) => tone(a, 150, 80, 0.08, 0.12, 'sine'),
  spring: (a) => tone(a, 180, 820, 0.32, 0.2),
  mate: (a) => tone(a, 260, 900, 0.24, 0.18),
  zoom: (a) => { rush(a, 500, 3200, 0.45, 0.3); tone(a, 300, 1100, 0.3, 0.1); },
  nothing: (a) => tone(a, 200, 150, 0.16, 0.1, 'square'),
  pull: (a) => {
    pulls = { n: a.currentTime - pulls.at < 1.6 ? Math.min(9, pulls.n + 1) : 0, at: a.currentTime };
    rush(a, 900, 300, 0.07, 0.16);
    tone(a, 420 * 2 ** (pulls.n / 12), 640 * 2 ** (pulls.n / 12), 0.1, 0.15);
  },
};
const SHOWN: Record<number, (a: AudioContext) => void> = {
  [EV.bank]: (a) => notes(a, [659, 784, 988], 0.06, 0.15),
  [EV.full]: (a) => notes(a, [659, 784, 988, 1319], 0.07, 0.18),
  [EV.steal]: (a) => { tone(a, 520, 180, 0.35, 0.16, 'square'); },
  [EV.bonk]: (a) => { tone(a, 200, 70, 0.16, 0.3, 'square'); notes(a, [784, 1047], 0.08, 0.1); },
  [EV.toss]: (a) => rush(a, 400, 1600, 0.28, 0.2),
  [EV.caught]: (a) => notes(a, [784, 1047, 1319], 0.06, 0.15),
  [EV.giant]: (a) => notes(a, [523, 659, 784, 1047], 0.1, 0.16),
  [EV.pull]: (a) => { tone(a, 160, 900, 0.25, 0.25); notes(a, [784, 988, 1175, 1568], 0.08, 0.16); },
  [EV.gold]: (a) => notes(a, [523, 659, 784, 1047, 1319], 0.09, 0.2),
  [EV.sip]: (a) => { for (let i = 0; i < 4; i++) tone(a, 300 + i * 80, 420 + i * 80, 0.09, 0.14, 'sine', i * 0.09); },
  [EV.gift]: (a) => notes(a, [988, 1319, 1568], 0.06, 0.15),
  [EV.splat]: (a) => { rush(a, 1200, 200, 0.25, 0.35); tone(a, 160, 60, 0.2, 0.2, 'sine'); },
  [EV.reached]: (a) => notes(a, [523, 659, 784, 1047, 784, 1047, 1319], 0.1, 0.2),
  [EV.hamper]: (a) => notes(a, [523, 784, 1047, 1319], 0.09, 0.2),
  [EV.away]: (a) => tone(a, 400, 200, 0.3, 0.1),
};

function make(f?: (a: AudioContext) => void) {
  const ac = sharedAudio();
  if (f && ac && ac.state === 'running') f(ac);
}
export const play = (h: Heard) => make(MADE[h]);
export const playShown = (kind: number) => make(SHOWN[kind]);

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
