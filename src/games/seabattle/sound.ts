/**
 * Sea Battle's sounds, made in the browser (docs/SEABATTLE-PLAN.md). The cues are after NavalGame's sound.js by Ismael Leon
 * (MIT): a tone or some filtered noise sliding from one pitch to another.
 */
import { sharedAudio } from '../../lib/audio';

interface Voice { wave?: OscillatorType; noise?: BiquadFilterType; from: number; to: number; at: number; lasts: number; gain: number }
const tune = (notes: number[], step = 0.13, wave: OscillatorType = 'triangle'): Voice[] =>
  notes.map((hz, i) => ({ wave, from: hz, to: hz, at: i * step, lasts: i === notes.length - 1 ? 0.5 : step * 1.2, gain: 0.22 }));

const CUES = {
  place: [{ wave: 'triangle', from: 520, to: 260, at: 0, lasts: 0.07, gain: 0.3 }],
  aim: [{ wave: 'sine', from: 660, to: 880, at: 0, lasts: 0.08, gain: 0.2 }],
  no: [{ wave: 'sine', from: 240, to: 180, at: 0, lasts: 0.14, gain: 0.22 }],
  throw: [{ wave: 'sine', from: 300, to: 900, at: 0, lasts: 0.32, gain: 0.12 }, { noise: 'bandpass', from: 500, to: 1600, at: 0, lasts: 0.25, gain: 0.16 }],
  o: [{ noise: 'bandpass', from: 1800, to: 400, at: 0, lasts: 0.35, gain: 0.55 }, { wave: 'sine', from: 320, to: 110, at: 0, lasts: 0.18, gain: 0.18 }],
  x: [{ noise: 'lowpass', from: 2600, to: 300, at: 0, lasts: 0.28, gain: 0.55 }, { wave: 'square', from: 190, to: 70, at: 0, lasts: 0.2, gain: 0.14 }, { wave: 'triangle', from: 740, to: 990, at: 0.05, lasts: 0.2, gain: 0.2 }],
  s: [{ noise: 'lowpass', from: 2600, to: 200, at: 0, lasts: 0.5, gain: 0.5 }, ...[0, 1, 2, 3, 4].map((i): Voice => ({ wave: 'sine', from: 420 - i * 55, to: 560 - i * 60, at: 0.25 + i * 0.17, lasts: 0.14, gain: 0.26 }))],
  b: [{ wave: 'sine', from: 180, to: 520, at: 0, lasts: 0.16, gain: 0.3 }, { wave: 'sine', from: 520, to: 240, at: 0.16, lasts: 0.26, gain: 0.24 }],
  c: tune([784, 988, 1175, 1568], 0.08),
  k: [{ noise: 'lowpass', from: 900, to: 160, at: 0, lasts: 0.5, gain: 0.5 }, { wave: 'sawtooth', from: 220, to: 90, at: 0, lasts: 0.4, gain: 0.1 }],
  dolphin: [{ wave: 'sine', from: 1200, to: 2300, at: 0, lasts: 0.13, gain: 0.13 }, { wave: 'sine', from: 1500, to: 2700, at: 0.17, lasts: 0.16, gain: 0.13 }],
  bubble: [{ wave: 'sine', from: 260, to: 780, at: 0, lasts: 0.3, gain: 0.22 }],
  win: tune([523, 659, 784, 1047, 784, 1047]),
  lose: tune([392, 370, 330, 294], 0.18),
  star: tune([880, 1175, 1568], 0.09),
} satisfies Record<string, Voice[]>;
export type Cue = keyof typeof CUES;

let hiss: AudioBuffer | null = null;
export function playCue(name: Cue) {
  const audio = sharedAudio();
  if (!audio) return;
  if (!hiss) {
    hiss = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  for (const v of CUES[name] as Voice[]) {
    const start = audio.currentTime + v.at;
    const end = start + v.lasts;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(v.gain, start);
    gain.gain.exponentialRampToValueAtTime(0.001, end);
    gain.connect(audio.destination);
    if (v.noise) {
      const source = audio.createBufferSource();
      source.buffer = hiss;
      const f = audio.createBiquadFilter();
      f.type = v.noise;
      f.frequency.setValueAtTime(v.from, start);
      f.frequency.exponentialRampToValueAtTime(v.to, end);
      source.connect(f).connect(gain);
      source.start(start);
      source.stop(end);
    } else {
      const o = audio.createOscillator();
      o.type = v.wave ?? 'sine';
      o.frequency.setValueAtTime(v.from, start);
      o.frequency.exponentialRampToValueAtTime(v.to, end);
      o.connect(gain);
      o.start(start);
      o.stop(end);
    }
  }
}

const TRACK = Object.values(import.meta.glob<string>('./music/theme.mp3', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
let track: HTMLAudioElement | null = null;
/** The music: on during a battle while the sound is on and the page is showing, quieter while a question is up. */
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
