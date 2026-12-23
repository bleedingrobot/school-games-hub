/** Booster Draft's sounds, made in the browser: each cue is a few tones or bits of noise sliding from one pitch to another. */
import { sharedAudio } from '../../lib/audio';

interface Voice { wave?: OscillatorType; noise?: BiquadFilterType; from: number; to: number; at: number; lasts: number; gain: number }
const tune = (notes: number[], step = 0.13, wave: OscillatorType = 'triangle'): Voice[] =>
  notes.map((hz, i) => ({ wave, from: hz, to: hz, at: i * step, lasts: i === notes.length - 1 ? 0.5 : step * 1.2, gain: 0.2 }));
const CUES = {
  pick: [{ wave: 'triangle', from: 520, to: 700, at: 0, lasts: 0.08, gain: 0.22 }],
  open: [{ noise: 'highpass', from: 1500, to: 5000, at: 0, lasts: 0.25, gain: 0.2 }, ...tune([660, 880, 1100], 0.07)],
  keep: [{ noise: 'bandpass', from: 900, to: 2600, at: 0, lasts: 0.14, gain: 0.25 }, { wave: 'triangle', from: 440, to: 880, at: 0.05, lasts: 0.16, gain: 0.2 }],
  level: tune([523, 784, 1047, 1319], 0.08),
  snack: [{ noise: 'bandpass', from: 1400, to: 700, at: 0, lasts: 0.09, gain: 0.35 }, { noise: 'bandpass', from: 1400, to: 700, at: 0.12, lasts: 0.09, gain: 0.35 }, { wave: 'sine', from: 500, to: 900, at: 0.2, lasts: 0.15, gain: 0.2 }],
  meet: tune([392, 523, 659], 0.1, 'square').map((v) => ({ ...v, gain: 0.07 })),
  cheer: tune([659, 784, 988], 0.09),
  bump: [{ noise: 'lowpass', from: 1800, to: 180, at: 0.18, lasts: 0.2, gain: 0.5 }, { wave: 'sine', from: 190, to: 60, at: 0.18, lasts: 0.22, gain: 0.35 }],
  zap: [{ wave: 'sawtooth', from: 1800, to: 240, at: 0, lasts: 0.22, gain: 0.1 }, { noise: 'highpass', from: 3000, to: 1200, at: 0, lasts: 0.15, gain: 0.16 }],
  bubble: [{ wave: 'sine', from: 260, to: 780, at: 0, lasts: 0.3, gain: 0.2 }],
  grow: [{ wave: 'triangle', from: 440, to: 880, at: 0, lasts: 0.25, gain: 0.18 }],
  pop: [{ wave: 'sine', from: 300, to: 1100, at: 0, lasts: 0.12, gain: 0.25 }],
  out: [{ wave: 'sine', from: 620, to: 210, at: 0, lasts: 0.3, gain: 0.16 }],
  win: tune([523, 659, 784, 1047, 784, 1047]),
  lose: tune([440, 392, 349, 392], 0.16),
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
    let source: AudioBufferSourceNode | OscillatorNode;
    if (v.noise) {
      source = audio.createBufferSource();
      source.buffer = hiss;
      const f = audio.createBiquadFilter();
      f.type = v.noise;
      f.frequency.setValueAtTime(v.from, start);
      f.frequency.exponentialRampToValueAtTime(v.to, end);
      source.connect(f).connect(gain);
    } else {
      source = audio.createOscillator();
      source.type = v.wave ?? 'sine';
      source.frequency.setValueAtTime(v.from, start);
      source.frequency.exponentialRampToValueAtTime(v.to, end);
      source.connect(gain);
    }
    source.start(start);
    source.stop(end);
  }
}

const TRACK = Object.values(import.meta.glob<string>('./music/theme.mp3', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
let track: HTMLAudioElement | null = null;
/** The music: on during a game while the sound is on and the page is showing, quieter while a question is up. */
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
