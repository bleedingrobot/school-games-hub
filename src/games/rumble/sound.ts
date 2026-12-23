/** Rumblewild's sounds, made in the browser (docs/RUMBLE-PLAN.md): tones and filtered noise sliding from one pitch to another. */
import { sharedAudio } from '../../lib/audio';

interface Voice { wave?: OscillatorType; noise?: BiquadFilterType; from: number; to: number; at: number; lasts: number; gain: number }
const tune = (notes: number[], step = 0.13, wave: OscillatorType = 'triangle'): Voice[] =>
  notes.map((hz, i) => ({ wave, from: hz, to: hz, at: i * step, lasts: i === notes.length - 1 ? 0.5 : step * 1.2, gain: 0.22 }));

const CUES = {
  pick: [{ wave: 'triangle', from: 620, to: 760, at: 0, lasts: 0.06, gain: 0.18 }],
  no: [{ wave: 'sine', from: 240, to: 180, at: 0, lasts: 0.14, gain: 0.22 }],
  card: [{ noise: 'bandpass', from: 2400, to: 900, at: 0, lasts: 0.14, gain: 0.3 }, { wave: 'triangle', from: 420, to: 640, at: 0.05, lasts: 0.14, gain: 0.2 }],
  land: [{ wave: 'sine', from: 260, to: 90, at: 0, lasts: 0.16, gain: 0.4 }, { noise: 'lowpass', from: 900, to: 200, at: 0, lasts: 0.12, gain: 0.25 }],
  step: [{ wave: 'sine', from: 340, to: 220, at: 0, lasts: 0.07, gain: 0.2 }, { wave: 'sine', from: 380, to: 240, at: 0.12, lasts: 0.07, gain: 0.2 }],
  bonk: [{ wave: 'triangle', from: 320, to: 90, at: 0, lasts: 0.16, gain: 0.45 }, { noise: 'lowpass', from: 2400, to: 300, at: 0, lasts: 0.14, gain: 0.4 }],
  heal: tune([659, 880], 0.08),
  grow: [{ wave: 'triangle', from: 330, to: 720, at: 0, lasts: 0.24, gain: 0.2 }],
  bubble: [{ wave: 'sine', from: 900, to: 300, at: 0, lasts: 0.1, gain: 0.3 }],
  ice: [{ wave: 'sine', from: 1900, to: 1300, at: 0, lasts: 0.2, gain: 0.12 }, { wave: 'sine', from: 2500, to: 1700, at: 0.07, lasts: 0.25, gain: 0.1 }],
  poof: [{ noise: 'bandpass', from: 1200, to: 300, at: 0, lasts: 0.3, gain: 0.4 }, { wave: 'sine', from: 520, to: 180, at: 0, lasts: 0.22, gain: 0.2 }],
  spark: tune([1047, 1568], 0.07),
  turn: tune([523, 784], 0.1),
  rumble: [{ noise: 'lowpass', from: 200, to: 70, at: 0, lasts: 0.8, gain: 0.7 }],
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
