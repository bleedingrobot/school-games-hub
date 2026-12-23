/** Dungeon Scoundrel's sounds, made in the browser (docs/SCOUNDREL-PLAN.md): a tone or some filtered noise sliding from one pitch to another. */
import { sharedAudio } from '../../lib/audio';

interface Voice { wave?: OscillatorType; noise?: BiquadFilterType; from: number; to: number; at: number; lasts: number; gain: number }
const tune = (notes: number[], step = 0.13, wave: OscillatorType = 'triangle'): Voice[] =>
  notes.map((hz, i) => ({ wave, from: hz, to: hz, at: i * step, lasts: i === notes.length - 1 ? 0.5 : step * 1.2, gain: 0.2 }));

const CUES = {
  tap: [{ wave: 'sine', from: 620, to: 760, at: 0, lasts: 0.07, gain: 0.16 }],
  no: [{ wave: 'sine', from: 240, to: 180, at: 0, lasts: 0.14, gain: 0.2 }],
  deal: [0, 0.07, 0.14, 0.21].map((at) => ({ noise: 'bandpass', from: 2600, to: 1200, at, lasts: 0.09, gain: 0.26 })),
  bop: [{ noise: 'lowpass', from: 1800, to: 200, at: 0, lasts: 0.2, gain: 0.5 }, { wave: 'triangle', from: 260, to: 90, at: 0, lasts: 0.18, gain: 0.24 }],
  perfect: [{ noise: 'lowpass', from: 2200, to: 300, at: 0, lasts: 0.14, gain: 0.45 }, ...tune([784, 1175], 0.07).map((v) => ({ ...v, at: v.at + 0.05 }))],
  ouch: [{ noise: 'lowpass', from: 900, to: 120, at: 0, lasts: 0.25, gain: 0.5 }, { wave: 'sawtooth', from: 300, to: 130, at: 0.03, lasts: 0.22, gain: 0.07 }],
  weapon: [{ wave: 'triangle', from: 1400, to: 1900, at: 0, lasts: 0.14, gain: 0.16 }, { wave: 'sine', from: 2300, to: 2500, at: 0.04, lasts: 0.35, gain: 0.1 }],
  broke: [{ noise: 'bandpass', from: 3000, to: 500, at: 0, lasts: 0.3, gain: 0.4 }, { wave: 'triangle', from: 500, to: 160, at: 0.02, lasts: 0.25, gain: 0.15 }],
  heal: tune([659, 784, 988], 0.08, 'sine'),
  gold: tune([1319, 1760], 0.06, 'sine').map((v) => ({ ...v, gain: 0.12 })),
  magic: [{ wave: 'sine', from: 500, to: 1500, at: 0, lasts: 0.35, gain: 0.14 }, ...tune([988, 1319, 1568], 0.07, 'sine').map((v) => ({ ...v, at: v.at + 0.1, gain: 0.12 }))],
  run: [0, 0.09, 0.18, 0.27].map((at, i) => ({ wave: 'triangle', from: 300 + i * 60, to: 220 + i * 60, at, lasts: 0.07, gain: 0.2 })),
  thump: [{ noise: 'lowpass', from: 400, to: 60, at: 0, lasts: 0.45, gain: 0.8 }, { wave: 'sine', from: 120, to: 45, at: 0, lasts: 0.4, gain: 0.4 }],
  charm: tune([1175, 1568, 2093], 0.06, 'sine'),
  door: [{ noise: 'lowpass', from: 300, to: 900, at: 0, lasts: 0.35, gain: 0.4 }],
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
