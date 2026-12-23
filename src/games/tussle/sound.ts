/**
 * Tower Tussle's sounds, made in the browser (docs/TUSSLE-PLAN.md). Each cue is a few tones
 * or bits of filtered noise sliding from one pitch to another.
 */
import { sharedAudio } from '../../lib/audio';

interface Voice { wave?: OscillatorType; noise?: BiquadFilterType; from: number; to: number; at: number; lasts: number; gain: number }
const tune = (notes: number[], step = 0.13, wave: OscillatorType = 'triangle'): Voice[] =>
  notes.map((hz, i) => ({ wave, from: hz, to: hz, at: i * step, lasts: i === notes.length - 1 ? 0.5 : step * 1.2, gain: 0.22 }));

const CUES = {
  pick: [{ wave: 'triangle', from: 520, to: 700, at: 0, lasts: 0.08, gain: 0.24 }],
  play: [{ noise: 'bandpass', from: 900, to: 2600, at: 0, lasts: 0.14, gain: 0.25 }, { wave: 'triangle', from: 440, to: 880, at: 0.05, lasts: 0.16, gain: 0.2 }],
  no: [{ wave: 'sine', from: 240, to: 180, at: 0, lasts: 0.14, gain: 0.22 }],
  turn: [{ noise: 'bandpass', from: 1200, to: 3200, at: 0, lasts: 0.12, gain: 0.22 }, { noise: 'bandpass', from: 1200, to: 3200, at: 0.12, lasts: 0.12, gain: 0.22 }],
  build: [0, 1, 2, 3].flatMap((i): Voice[] => [{ noise: 'lowpass', from: 900, to: 300, at: i * 0.13, lasts: 0.09, gain: 0.4 }, { wave: 'triangle', from: 260 + i * 70, to: 250 + i * 70, at: i * 0.13, lasts: 0.12, gain: 0.2 }]),
  launch: [{ wave: 'sine', from: 220, to: 760, at: 0, lasts: 0.5, gain: 0.13 }, { noise: 'bandpass', from: 400, to: 1500, at: 0, lasts: 0.45, gain: 0.14 }],
  bump: [{ noise: 'lowpass', from: 2400, to: 180, at: 0, lasts: 0.4, gain: 0.6 }, { wave: 'sine', from: 170, to: 55, at: 0, lasts: 0.3, gain: 0.35 }, ...[0, 1, 2].map((i): Voice => ({ noise: 'bandpass', from: 700 - i * 120, to: 300, at: 0.16 + i * 0.09, lasts: 0.08, gain: 0.3 }))],
  bubble: [{ wave: 'sine', from: 260, to: 780, at: 0, lasts: 0.3, gain: 0.22 }],
  boing: [{ wave: 'sine', from: 180, to: 520, at: 0, lasts: 0.16, gain: 0.3 }, { wave: 'sine', from: 520, to: 240, at: 0.16, lasts: 0.26, gain: 0.24 }],
  wind: [{ noise: 'bandpass', from: 300, to: 900, at: 0, lasts: 0.9, gain: 0.4 }],
  parcel: tune([784, 988, 1175, 1568], 0.08),
  double: tune([660, 880, 1320, 1760], 0.07),
  win: tune([523, 659, 784, 1047, 784, 1047]),
  lose: tune([392, 370, 330, 294], 0.18),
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
