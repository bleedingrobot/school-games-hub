/** Dodgeball Duel's sounds, made in the browser (no files), and its music. Everything follows the hub's sound switch. */
import { sharedAudio } from '../../lib/audio';

let noise: AudioBuffer | null = null;
function rush(ac: AudioContext, from: number, to: number, secs: number, loud: number, wait = 0) {
  if (!noise) {
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ac.currentTime + wait;
  const s = ac.createBufferSource();
  s.buffer = noise;
  const f = ac.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + secs);
  const g = ac.createGain();
  g.gain.setValueAtTime(loud, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
  s.connect(f).connect(g).connect(ac.destination);
  s.start(t, Math.random() * 0.5, secs + 0.02);
}
function tone(ac: AudioContext, from: number, to: number, secs: number, loud: number, type: OscillatorType = 'sine', wait = 0) {
  const t = ac.currentTime + wait;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + secs);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(loud, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + secs + 0.02);
}

const MAKE = {
  throw: (a: AudioContext) => rush(a, 700, 2200, 0.13, 0.22),
  big: (a: AudioContext) => { rush(a, 400, 3000, 0.4, 0.4); tone(a, 220, 880, 0.3, 0.16, 'sawtooth'); },
  out: (a: AudioContext) => { tone(a, 210, 70, 0.18, 0.4); rush(a, 900, 250, 0.12, 0.35); tone(a, 520, 180, 0.3, 0.12, 'triangle', 0.08); },
  catch: (a: AudioContext) => { tone(a, 150, 110, 0.08, 0.3); [659, 880, 1175].forEach((f, i) => tone(a, f, f, 0.15, 0.16, 'triangle', i * 0.07)); },
  back: (a: AudioContext) => { tone(a, 392, 784, 0.2, 0.16, 'triangle'); },
  pop: (a: AudioContext) => { tone(a, 900, 200, 0.16, 0.25, 'triangle'); rush(a, 2600, 900, 0.12, 0.25); },
  wall: (a: AudioContext) => tone(a, 130, 80, 0.09, 0.14),
  drop: (a: AudioContext) => tone(a, 300, 150, 0.15, 0.1, 'triangle'),
  pick: (a: AudioContext) => tone(a, 420, 620, 0.07, 0.12, 'triangle'),
  count: (a: AudioContext) => tone(a, 440, 440, 0.12, 0.2, 'triangle'),
  go: (a: AudioContext) => { tone(a, 2300, 2500, 0.32, 0.09, 'square'); tone(a, 2350, 2200, 0.32, 0.07, 'square'); },
  win: (a: AudioContext) => [523, 659, 784, 1047].forEach((f, i) => tone(a, f, f, 0.24, 0.2, 'triangle', i * 0.11)),
  lose: (a: AudioContext) => [392, 349, 330].forEach((f, i) => tone(a, f, f, 0.26, 0.14, 'triangle', i * 0.16)),
};
export type DodgeSound = keyof typeof MAKE;
export function play(name: DodgeSound) {
  const ac = sharedAudio();
  if (ac && ac.state === 'running') MAKE[name](ac);
}

const TRACK = Object.values(import.meta.glob<string>('./music/theme.mp3', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
let track: HTMLAudioElement | null = null;
/** The music, once there is some: on in a match while the sound is on, quieter behind a question. */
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
