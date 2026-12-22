/** Tandem Drift's sounds, made in the browser (no files), its engine and its music. Everything follows the hub's sound switch. */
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

const MAKE: Record<Heard, (ac: AudioContext, hard: number) => void> = {
  bump: (a, k) => { tone(a, 170, 50, 0.22, 0.12 + 0.2 * k, 'square'); rush(a, 700, 160, 0.18, 0.1 + 0.25 * k); },
  land: (a) => { tone(a, 140, 60, 0.16, 0.24); rush(a, 420, 140, 0.16, 0.14); },
  boost: (a) => { rush(a, 300, 2600, 0.5, 0.3); tone(a, 160, 620, 0.35, 0.12, 'sawtooth'); },
  drift: (a, k) => notes(a, k > 1 ? [784, 1047, 1319] : [784, 988], 0.06, 0.13),
  splat: (a) => { rush(a, 240, 90, 0.35, 0.4); tone(a, 220, 90, 0.25, 0.12); },
  bounce: (a) => tone(a, 170, 800, 0.4, 0.22, 'triangle'),
  hop: (a) => tone(a, 260, 460, 0.14, 0.1, 'triangle'),
  wheel: (a) => notes(a, [988, 1319, 1568, 1976], 0.06, 0.16),
  swap: (a) => notes(a, [523, 784, 523, 1047], 0.08, 0.18),
  stop: (a) => notes(a, [523, 659], 0.07, 0.1),
  horn: (a) => { for (const f of [392, 494]) { tone(a, f, f, 0.16, 0.12, 'square'); tone(a, f, f, 0.3, 0.12, 'square', 0.2); } },
  turbo: (a) => { rush(a, 200, 3400, 0.9, 0.4); tone(a, 120, 760, 0.7, 0.18, 'sawtooth'); },
  splash: (a) => { rush(a, 1600, 220, 0.6, 0.42); tone(a, 500, 120, 0.5, 0.14, 'triangle'); },
  finish: (a) => notes(a, [523, 659, 784, 1047, 784, 1047, 1319], 0.11, 0.2),
  bell: (a) => [0, 1, 2, 3].forEach((i) => tone(a, i % 2 ? 740 : 880, i % 2 ? 740 : 880, 0.2, 0.1, 'triangle', i * 0.2)),
  baa: (a) => [0, 1, 2, 3, 4].forEach((i) => tone(a, 430 - i * 18, 390 - i * 18, 0.07, 0.09, 'sawtooth', 0.12 + i * 0.07)),
};

export function play(name: Heard, hard = 0.5) {
  const ac = sharedAudio();
  if (ac && ac.state === 'running') MAKE[name](ac, hard);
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

let motor: { o: OscillatorNode; low: OscillatorNode; f: BiquadFilterNode; g: GainNode; ac: AudioContext } | null = null;
/** The engine's hum: higher with speed. Null stops it. */
export function engine(speed: number | null, gas = 0) {
  const ac = sharedAudio();
  if (speed === null || !ac || ac.state !== 'running') {
    motor?.g.gain.setTargetAtTime(0.0001, motor.ac.currentTime, 0.08);
    return;
  }
  if (!motor) {
    const o = ac.createOscillator();
    const low = ac.createOscillator();
    const f = ac.createBiquadFilter();
    const g = ac.createGain();
    o.type = 'sawtooth';
    low.type = 'triangle';
    f.type = 'lowpass';
    g.gain.value = 0.0001;
    o.connect(f);
    low.connect(f);
    f.connect(g).connect(ac.destination);
    o.start();
    low.start();
    motor = { o, low, f, g, ac };
  }
  const t = ac.currentTime;
  const k = Math.min(1.5, Math.abs(speed) / 22);
  motor.o.frequency.setTargetAtTime(52 + k * 95, t, 0.09);
  motor.low.frequency.setTargetAtTime(26 + k * 48, t, 0.09);
  motor.f.frequency.setTargetAtTime(220 + k * 420 + gas * 160, t, 0.1);
  motor.g.gain.setTargetAtTime(0.022 + gas * 0.014, t, 0.1);
}
export function engineOff() {
  if (!motor) return;
  motor.o.stop();
  motor.low.stop();
  motor.g.disconnect();
  motor = null;
}
