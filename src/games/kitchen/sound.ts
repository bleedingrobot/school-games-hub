/** Kitchen Sync's sounds, made in the browser (no files), and its music. Everything follows the hub's sound switch. */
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
  take: (a) => tone(a, 420, 620, 0.09, 0.14, 'triangle'),
  put: (a) => tone(a, 360, 220, 0.09, 0.16, 'triangle'),
  plate: (a) => notes(a, [880, 1175], 0.05, 0.13),
  bin: (a) => { rush(a, 900, 250, 0.2, 0.2); tone(a, 200, 110, 0.16, 0.16); },
  cook: (a) => rush(a, 3800, 2400, 0.5, 0.12),
  chop: (a) => { tone(a, 240, 130, 0.05, 0.22, 'square'); rush(a, 2400, 900, 0.05, 0.2); },
  chopped: (a) => notes(a, [659, 880], 0.06, 0.15),
  wash: (a) => rush(a, 700, 1600, 0.4, 0.14),
  washed: (a) => notes(a, [784, 1047], 0.07, 0.14),
  serve: (a) => notes(a, [784, 988, 1319, 1568], 0.08, 0.2),
  ding: (a) => { tone(a, 1568, 1568, 0.5, 0.18, 'triangle'); tone(a, 2349, 2349, 0.4, 0.07); },
  burn: (a) => { tone(a, 330, 110, 0.4, 0.2, 'sawtooth'); rush(a, 1500, 300, 0.4, 0.2); },
  new: (a) => notes(a, [587, 740], 0.09, 0.11),
  lost: (a) => tone(a, 330, 165, 0.45, 0.2, 'triangle'),
  zest: (a) => { rush(a, 400, 3000, 0.35, 0.22); tone(a, 330, 990, 0.3, 0.16, 'triangle'); },
  tide: (a) => rush(a, 300, 900, 0.9, 0.24),
  no: (a) => tone(a, 200, 150, 0.14, 0.14, 'square'),
  tick: (a) => tone(a, 1000, 1000, 0.05, 0.1, 'square'),
  finish: (a) => notes(a, [523, 659, 784, 1047, 784, 1047, 1319], 0.11, 0.2),
} satisfies Record<string, (ac: AudioContext) => void>;

/** `mate`: something my mate did, so only the ones that matter to us both. */
export function play(name: string, mate = false) {
  if (mate && !['serve', 'ding', 'burn', 'new', 'lost', 'tide', 'zest'].includes(name)) return;
  const make = (MAKE as Record<string, ((ac: AudioContext) => void) | undefined>)[name];
  const ac = sharedAudio();
  if (ac && ac.state === 'running') make?.(ac);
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
