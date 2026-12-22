/** Sky Bashers' sounds, made in the browser on the hub's one shared sound player. */
import { sharedAudio } from '../../../lib/audio';
import type { FightEvent } from './sim';

let on = true;
export const setBashSound = (v: boolean) => { on = v; };
let noise: AudioBuffer | null = null;
const last = new Map<string, number>();

function tone(from: number, to: number, secs: number, volume: number, type: OscillatorType = 'sine', wait = 0): void {
  const ac = sharedAudio();
  if (!ac) return;
  const t = ac.currentTime + wait;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + secs);
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + secs);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + secs + 0.02);
}
function hiss(secs: number, volume: number, tune: number, wait = 0): void {
  const ac = sharedAudio();
  if (!ac) return;
  if (!noise || noise.sampleRate !== ac.sampleRate) {
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ac.currentTime + wait;
  const s = ac.createBufferSource();
  const f = ac.createBiquadFilter();
  const g = ac.createGain();
  s.buffer = noise;
  f.type = 'bandpass';
  f.frequency.value = tune;
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + secs);
  s.connect(f).connect(g).connect(ac.destination);
  s.start(t, Math.random() * 0.4, secs + 0.02);
}
const tune = (notes: number[], step: number, volume: number) => notes.forEach((n, i) => tone(n, n * 0.995, step * 1.7, volume, 'triangle', i * step));

/** One of the page's own sounds. */
export function chime(kind: 'win' | 'lose' | 'tick' | 'go' | 'coin' | 'tap'): void {
  if (!on) return;
  if (kind === 'win') tune([523, 659, 784, 1047, 784, 1047], 0.12, 0.13);
  else if (kind === 'lose') tune([392, 349, 294], 0.2, 0.1);
  else if (kind === 'tick') tone(660, 660, 0.12, 0.1, 'square');
  else if (kind === 'go') tone(880, 1320, 0.35, 0.12, 'square');
  else if (kind === 'coin') { tone(988, 988, 0.08, 0.08, 'square'); tone(1319, 1319, 0.22, 0.08, 'square', 0.08); }
  else tone(520, 700, 0.07, 0.07, 'triangle');
}

/** The sounds for what just happened; the same sound never piles up on itself. */
export function hear(events: readonly FightEvent[], me: number): void {
  if (!on) return;
  const now = performance.now();
  for (const e of events) {
    if (now - (last.get(e.type) ?? 0) < 55) continue;
    const mine = !('who' in e) || e.who === me;
    if (!mine && (e.type === 'jump' || e.type === 'land' || e.type === 'swing')) continue;
    last.set(e.type, now);
    switch (e.type) {
      case 'hit': {
        const p = Math.min(1, e.power / 22);
        const v = e.by === me || e.to === me ? 1 : 0.45;
        tone(210 - p * 80, 55, 0.13 + p * 0.16, 0.26 * v, 'triangle');
        hiss(0.07 + p * 0.12, 0.2 * v, 900 - p * 400);
        if (p > 0.6) tone(700, 90, 0.35, 0.09 * v, 'sawtooth');
        break;
      }
      case 'ko': tone(900, 70, 0.55, 0.16, 'sawtooth'); hiss(0.5, 0.24, 420); tone(1300, 1900, 0.18, 0.05, 'sine', 0.35); break;
      case 'jump': tone(300, 560, 0.12, 0.07, 'triangle'); break;
      case 'rescue': tone(300, 1200, 0.32, 0.1, 'triangle'); hiss(0.3, 0.07, 1800); break;
      case 'land': hiss(0.06, 0.07, 300); break;
      case 'swing': hiss(0.08, 0.06, 1500); break;
      case 'charge': tone(180, 520, 0.6, 0.05, 'sawtooth'); break;
      case 'block': tone(1100, 700, 0.1, 0.09, 'square'); break;
      case 'dizzy': tune([900, 760, 640, 540], 0.09, 0.08); break;
      case 'climb': tone(420, 620, 0.1, 0.05, 'triangle'); break;
      case 'spring': tone(180, 900, 0.28, 0.12, 'sine'); break;
      case 'bump': tone(1200, 600, 0.12, 0.1, 'square'); break;
      case 'crack': hiss(0.25, 0.14, 700); break;
      case 'spawn': tone(700, 1000, 0.18, 0.05, 'sine'); break;
      case 'special': tone(380, 1100, 0.22, 0.08, 'sawtooth'); break;
      case 'super': tune([392, 523, 659, 784, 1047], 0.07, 0.13); break;
      case 'shock': tone(110, 35, 0.4, 0.32, 'triangle'); hiss(0.3, 0.2, 260); break;
      case 'bang': tone(160, 40, 0.35, 0.26, 'triangle'); hiss(0.35, 0.24, 500); break;
      case 'geyser': hiss(0.6, 0.15, 900); break;
      case 'bolt': hiss(0.3, 0.26, 2400); tone(90, 40, 0.5, 0.22, 'sawtooth'); break;
      case 'zap': hiss(0.16, 0.16, 3200); tone(1600, 300, 0.16, 0.08, 'square'); break;
      case 'freeze': tune([1568, 1319, 1976], 0.05, 0.07); break;
      case 'item': tune([784, 1047, 1319], 0.06, 0.09); break;
      case 'wind': hiss(1.4, 0.08, 600); break;
    }
  }
}
