/** Kuma & Tora’s sounds, made in the browser (no files), and its music. Everything follows the hub's sound switch. */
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
function hush(ac: AudioContext, from: number, to: number, secs: number, loud: number) {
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
  jump: (a) => tone(a, 280, 600, 0.15, 0.12, 'triangle'),
  jump2: (a) => tone(a, 430, 900, 0.15, 0.12, 'triangle'),
  land: (a) => tone(a, 150, 80, 0.09, 0.15),
  stomp: (a) => { tone(a, 130, 45, 0.3, 0.34); hush(a, 500, 120, 0.25, 0.3); },
  dash: (a) => hush(a, 500, 2600, 0.22, 0.24),
  ride: (a) => notes(a, [523, 784], 0.07, 0.13),
  launch: (a) => { tone(a, 180, 820, 0.4, 0.2, 'triangle'); hush(a, 300, 2400, 0.4, 0.22); },
  splash: (a) => hush(a, 1400, 300, 0.4, 0.3),
  push: () => undefined,
  gone: (a) => { tone(a, 620, 130, 0.45, 0.16, 'triangle'); hush(a, 1200, 300, 0.35, 0.18); },
  pad: (a) => { tone(a, 330, 330, 0.07, 0.15, 'square'); tone(a, 494, 494, 0.12, 0.11, 'triangle', 0.06); },
  lever: (a) => notes(a, [1175, 1568, 1175, 1568], 0.09, 0.13),
  open: (a) => { hush(a, 240, 700, 0.4, 0.15); tone(a, 147, 220, 0.35, 0.12); },
  lamp: (a) => notes(a, [784, 988, 1175, 1568], 0.07, 0.15),
  flag: (a) => notes(a, [523, 659, 784], 0.08, 0.15),
  mate: (a) => notes(a, [392, 494], 0.08, 0.08),
  drum: (a) => { tone(a, 210, 95, 0.22, 0.3); tone(a, 420, 300, 0.08, 0.08, 'triangle'); },
  wrong: (a) => tone(a, 220, 150, 0.28, 0.13, 'square'),
  crumble: (a) => hush(a, 700, 200, 0.25, 0.1),
  finish: (a) => notes(a, [523, 659, 784, 1047, 784, 1047, 1319], 0.11, 0.2),
};

export function play(name: Heard) {
  const ac = sharedAudio();
  if (ac && ac.state === 'running') MAKE[name](ac);
}

const TRACK = `${import.meta.env.BASE_URL}kuma/music/theme.mp3`;
let track: HTMLAudioElement | null = null;
/** The music: on while the game is open and the sound is on, quieter while a question or Bella is there. */
export function music(on: boolean, quiet = false) {
  if (!on) {
    track?.pause();
    return;
  }
  track ??= Object.assign(new Audio(TRACK), { loop: true });
  track.volume = quiet ? 0.07 : 0.2;
  if (track.paused) void track.play().catch(() => undefined);
}
