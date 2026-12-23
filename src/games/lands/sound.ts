/** Five Lands' sounds, made in the browser (docs/LANDS-PLAN.md): a tone or some filtered noise sliding from one pitch to another. */
import { sharedAudio } from '../../lib/audio';

interface Voice { wave?: OscillatorType; noise?: BiquadFilterType; from: number; to: number; at: number; lasts: number; gain: number }
const tune = (notes: number[], step = 0.13, wave: OscillatorType = 'triangle'): Voice[] =>
  notes.map((hz, i) => ({ wave, from: hz, to: hz, at: i * step, lasts: i === notes.length - 1 ? 0.5 : step * 1.2, gain: 0.2 }));

const CUES = {
  pick: [{ wave: 'sine', from: 620, to: 760, at: 0, lasts: 0.07, gain: 0.16 }],
  no: [{ wave: 'sine', from: 240, to: 180, at: 0, lasts: 0.14, gain: 0.2 }],
  draw: [{ noise: 'bandpass', from: 2600, to: 1200, at: 0, lasts: 0.12, gain: 0.3 }],
  land: [{ noise: 'lowpass', from: 500, to: 120, at: 0, lasts: 0.3, gain: 0.5 }, { wave: 'triangle', from: 262, to: 392, at: 0.04, lasts: 0.35, gain: 0.2 }],
  play: [{ noise: 'bandpass', from: 900, to: 2600, at: 0, lasts: 0.22, gain: 0.22 }, ...tune([523, 784], 0.09).map((v) => ({ ...v, at: v.at + 0.08 }))],
  spell: [{ wave: 'sine', from: 500, to: 1500, at: 0, lasts: 0.35, gain: 0.14 }, ...tune([988, 1319, 1568], 0.07, 'sine').map((v) => ({ ...v, at: v.at + 0.1, gain: 0.12 }))],
  attack: [{ noise: 'bandpass', from: 500, to: 1800, at: 0, lasts: 0.2, gain: 0.3 }],
  hit: [{ noise: 'lowpass', from: 1800, to: 200, at: 0, lasts: 0.22, gain: 0.55 }, { wave: 'triangle', from: 200, to: 80, at: 0, lasts: 0.18, gain: 0.22 }],
  pop: [{ wave: 'sine', from: 400, to: 1300, at: 0, lasts: 0.09, gain: 0.26 }],
  leave: [{ wave: 'sine', from: 660, to: 220, at: 0, lasts: 0.35, gain: 0.16 }],
  heal: tune([659, 784, 988], 0.08, 'sine'),
  spark: tune([1175, 1568, 2093], 0.06, 'sine'),
  nap: [{ wave: 'sine', from: 440, to: 294, at: 0, lasts: 0.45, gain: 0.14 }],
  turn: tune([392, 587], 0.12),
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
    let source: AudioScheduledSourceNode;
    if (v.noise) {
      const f = audio.createBiquadFilter();
      f.type = v.noise;
      f.frequency.setValueAtTime(v.from, start);
      f.frequency.exponentialRampToValueAtTime(v.to, end);
      const b = audio.createBufferSource();
      b.buffer = hiss;
      b.connect(f).connect(gain);
      source = b;
    } else {
      const o = audio.createOscillator();
      o.type = v.wave ?? 'sine';
      o.frequency.setValueAtTime(v.from, start);
      o.frequency.exponentialRampToValueAtTime(v.to, end);
      o.connect(gain);
      source = o;
    }
    source.start(start);
    source.stop(end);
  }
}

const TRACK = Object.values(import.meta.glob<string>('./music/theme.mp3', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
let track: HTMLAudioElement | null = null;
/** The music: on during a duel while the sound is on and the page is showing, quieter while a question is up. */
export function music(on: boolean, quiet = false) {
  if (!TRACK) return;
  if (!on) {
    track?.pause();
    return;
  }
  track ??= Object.assign(new Audio(TRACK), { loop: true });
  track.volume = quiet ? 0.06 : 0.18;
  if (track.paused) void track.play().catch(() => undefined);
}
