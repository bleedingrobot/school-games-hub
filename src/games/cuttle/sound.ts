/**
 * Cuttle Cove's sounds, made in the browser (docs/CUTTLE-PLAN.md). Each cue is a few tones
 * or bits of filtered noise sliding from one pitch to another.
 */
import { sharedAudio } from '../../lib/audio';

interface Voice { wave?: OscillatorType; noise?: BiquadFilterType; from: number; to: number; at: number; lasts: number; gain: number }
const tune = (notes: number[], step = 0.13, wave: OscillatorType = 'triangle'): Voice[] =>
  notes.map((hz, i) => ({ wave, from: hz, to: hz, at: i * step, lasts: i === notes.length - 1 ? 0.5 : step * 1.2, gain: 0.22 }));

const CUES = {
  pick: [{ wave: 'triangle', from: 520, to: 700, at: 0, lasts: 0.08, gain: 0.24 }],
  place: [{ noise: 'bandpass', from: 900, to: 2600, at: 0, lasts: 0.12, gain: 0.25 }, { wave: 'triangle', from: 330, to: 440, at: 0.05, lasts: 0.14, gain: 0.22 }],
  draw: [{ noise: 'bandpass', from: 1400, to: 3400, at: 0, lasts: 0.13, gain: 0.24 }],
  no: [{ wave: 'sine', from: 240, to: 180, at: 0, lasts: 0.14, gain: 0.22 }],
  splash: [{ noise: 'lowpass', from: 2600, to: 220, at: 0, lasts: 0.5, gain: 0.5 }, { wave: 'sine', from: 300, to: 90, at: 0, lasts: 0.35, gain: 0.3 }, { wave: 'sine', from: 420, to: 900, at: 0.28, lasts: 0.12, gain: 0.14 }],
  wash: [{ noise: 'bandpass', from: 300, to: 1200, at: 0, lasts: 0.6, gain: 0.45 }, { noise: 'lowpass', from: 1800, to: 250, at: 0.45, lasts: 0.8, gain: 0.45 }],
  trick: tune([523, 784, 1047, 1319], 0.07),
  snip: [{ noise: 'highpass', from: 3000, to: 5200, at: 0, lasts: 0.07, gain: 0.35 }, { noise: 'highpass', from: 3400, to: 5600, at: 0.13, lasts: 0.07, gain: 0.35 }],
  steal: [{ wave: 'square', from: 660, to: 880, at: 0, lasts: 0.09, gain: 0.08 }, { wave: 'square', from: 880, to: 520, at: 0.1, lasts: 0.18, gain: 0.08 }],
  helper: tune([392, 523, 659], 0.09),
  bubble: [{ wave: 'sine', from: 260, to: 780, at: 0, lasts: 0.3, gain: 0.22 }],
  pop: [{ wave: 'sine', from: 780, to: 1500, at: 0, lasts: 0.07, gain: 0.3 }],
  pearl: tune([988, 1319, 1568], 0.08),
  turn: tune([587, 784], 0.1),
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
/** The music: on during a match while the sound is on and the page is showing, quieter while a question is up. */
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
