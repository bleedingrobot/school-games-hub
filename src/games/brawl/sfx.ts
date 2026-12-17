// Adapted from neon-fist (https://github.com/developerrutu/neon-fist), MIT licence © 2026 Rutu (developerrutu). See NEON-FIST-LICENSE.txt.
/**
 * Bolt Brawlers' sounds, all made in the browser (Web Audio through the site's shared player, no sound files), in the spirit
 * of neon-fist's synth: thuds for punches and kicks, a zap for the Spark Ball, a rising whoosh for the Super, clanks and a
 * sad-but-silly power-down for a knockout. Every sound gets a small random pitch wobble so repeats never sound the same (this
 * is only sound, so Math.random is fine: the fight itself stays deterministic). One gentle limiter, at most MAX_VOICES notes at
 * once, and rapid repeats of one sound are thinned out. Callers check the sound on/off switch first (FightScreen's `snd`).
 */
import { sharedAudio } from '../../lib/audio';

export type BrawlSfx =
  | 'punch' | 'kick' | 'heavy' | 'block' | 'whoosh' | 'spark' | 'sparkHit' | 'uppercut' | 'spin' | 'superReady' | 'superGo' | 'superHit'
  | 'superMiss' | 'powerDown' | 'ready' | 'fight' | 'roundEnd' | 'win' | 'lose' | 'jump' | 'land' | 'buy' | 'sell' | 'wrong' | 'right' | 'tick';

const MAX_VOICES = 12;
const GAP: Partial<Record<BrawlSfx, number>> = { punch: 0.05, kick: 0.05, heavy: 0.08, block: 0.06, whoosh: 0.06, spark: 0.1, sparkHit: 0.08, jump: 0.15, land: 0.12, spin: 0.1, tick: 0.08 };
const IMPORTANT = new Set<BrawlSfx>(['powerDown', 'superGo', 'superHit', 'win', 'lose', 'fight', 'right', 'wrong']);

interface Bus {
  ctx: AudioContext;
  out: AudioNode;
  noise: AudioBuffer;
}
let bus: Bus | null = null;
let voices = 0;
const lastAt: Partial<Record<BrawlSfx, number>> = {};

function getBus(): Bus | null {
  const ctx = sharedAudio();
  if (!ctx) return null;
  if (bus && bus.ctx === ctx) return bus;
  const master = ctx.createGain();
  master.gain.value = 0.7;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -16;
  limiter.knee.value = 12;
  limiter.ratio.value = 10;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.15;
  master.connect(limiter).connect(ctx.destination);
  const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.2), ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  bus = { ctx, out: master, noise };
  return bus;
}

const wob = (amount: number) => 1 + (Math.random() * 2 - 1) * amount;

interface Opts {
  vol: number;
  pitch: number;
}

/** A note sliding from f0 to f1 over `dur` seconds, starting `at` seconds from now. */
function tone(b: Bus, o: Opts, f0: number, f1: number, dur: number, type: OscillatorType, amp: number, at = 0): void {
  const t = b.ctx.currentTime + at;
  const osc = b.ctx.createOscillator();
  const g = b.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(20, f0 * o.pitch), t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1 * o.pitch), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, amp * o.vol), t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(b.out);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** A burst of filtered noise (thumps, whooshes, crunches). */
function noise(b: Bus, o: Opts, dur: number, f0: number, f1: number, amp: number, type: BiquadFilterType = 'lowpass', at = 0): void {
  const t = b.ctx.currentTime + at;
  const src = b.ctx.createBufferSource();
  src.buffer = b.noise;
  const filter = b.ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(f0 * o.pitch, t);
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, f1 * o.pitch), t + dur);
  filter.Q.value = 1.2;
  const g = b.ctx.createGain();
  g.gain.setValueAtTime(Math.max(0.0002, amp * o.vol), t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(b.out);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.02);
}

export function sfx(name: BrawlSfx, opts: Partial<Opts> = {}): void {
  try {
    const b = getBus();
    if (!b) return;
    const now = b.ctx.currentTime;
    if (now - (lastAt[name] ?? -9) < (GAP[name] ?? 0)) return;
    if (voices >= MAX_VOICES + (IMPORTANT.has(name) ? 4 : 0)) return;
    lastAt[name] = now;
    voices++;
    setTimeout(() => (voices = Math.max(0, voices - 1)), 450);
    const o: Opts = { vol: (opts.vol ?? 1) * wob(0.08), pitch: (opts.pitch ?? 1) * wob(0.05) };
    switch (name) {
      case 'punch':
        noise(b, o, 0.09, 1800, 300, 0.5);
        tone(b, o, 180, 70, 0.1, 'square', 0.28);
        break;
      case 'kick':
        noise(b, o, 0.12, 1400, 200, 0.6);
        tone(b, o, 140, 50, 0.14, 'square', 0.34);
        break;
      case 'heavy':
        noise(b, o, 0.2, 1100, 120, 0.8);
        tone(b, o, 110, 40, 0.22, 'sawtooth', 0.42);
        tone(b, o, 900, 300, 0.06, 'square', 0.15);
        break;
      case 'block':
        noise(b, o, 0.07, 3200, 900, 0.35, 'bandpass');
        tone(b, o, 520, 380, 0.08, 'triangle', 0.22);
        break;
      case 'whoosh':
        noise(b, o, 0.14, 600, 2400, 0.16, 'bandpass');
        break;
      case 'spark':
        tone(b, o, 300, 1300, 0.22, 'sawtooth', 0.2);
        noise(b, o, 0.18, 1000, 4000, 0.12, 'highpass');
        break;
      case 'sparkHit':
        tone(b, o, 900, 120, 0.2, 'sawtooth', 0.3);
        noise(b, o, 0.16, 5000, 600, 0.35);
        break;
      case 'uppercut':
        tone(b, o, 160, 900, 0.3, 'sawtooth', 0.26);
        noise(b, o, 0.3, 500, 3000, 0.22, 'bandpass');
        break;
      case 'spin':
        tone(b, o, 220, 480, 0.18, 'triangle', 0.18);
        noise(b, o, 0.22, 900, 2600, 0.18, 'bandpass');
        break;
      case 'superReady':
        for (let i = 0; i < 4; i++) tone(b, o, 520 * Math.pow(1.26, i), 520 * Math.pow(1.26, i) * 1.01, 0.12, 'square', 0.14, i * 0.07);
        break;
      case 'superGo':
        tone(b, o, 120, 1500, 0.5, 'sawtooth', 0.34);
        tone(b, o, 180, 2200, 0.5, 'square', 0.14);
        noise(b, o, 0.5, 400, 5000, 0.4, 'bandpass');
        break;
      case 'superHit':
        noise(b, o, 0.5, 2400, 90, 1);
        tone(b, o, 90, 28, 0.5, 'sawtooth', 0.6);
        tone(b, o, 1400, 200, 0.3, 'square', 0.2);
        break;
      case 'superMiss':
        tone(b, o, 420, 150, 0.35, 'triangle', 0.3);
        break;
      case 'powerDown':
        noise(b, o, 0.35, 3000, 200, 0.7);
        tone(b, o, 520, 60, 0.9, 'sawtooth', 0.34);
        tone(b, o, 340, 40, 1.1, 'square', 0.16, 0.12);
        for (let i = 0; i < 4; i++) tone(b, o, 900 - i * 120, 500 - i * 60, 0.07, 'triangle', 0.18, 0.5 + i * 0.12);
        break;
      case 'ready':
        tone(b, o, 440, 440, 0.18, 'square', 0.22);
        break;
      case 'fight':
        tone(b, o, 660, 660, 0.12, 'square', 0.26);
        tone(b, o, 990, 990, 0.26, 'square', 0.28, 0.1);
        break;
      case 'roundEnd':
        tone(b, o, 330, 220, 0.3, 'triangle', 0.3);
        break;
      case 'win':
        [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(b, o, f, f, 0.18, 'square', 0.2, i * 0.11));
        break;
      case 'lose':
        [392, 330, 262, 196].forEach((f, i) => tone(b, o, f, f * 0.96, 0.28, 'triangle', 0.26, i * 0.16));
        break;
      case 'jump':
        tone(b, o, 220, 520, 0.12, 'triangle', 0.14);
        break;
      case 'land':
        noise(b, o, 0.07, 700, 150, 0.22);
        break;
      case 'buy':
        [660, 880, 1320].forEach((f, i) => tone(b, o, f, f, 0.1, 'square', 0.16, i * 0.07));
        noise(b, o, 0.05, 6000, 3000, 0.1, 'highpass', 0.2);
        break;
      case 'sell':
        tone(b, o, 700, 400, 0.15, 'triangle', 0.2);
        break;
      case 'wrong':
        tone(b, o, 300, 200, 0.3, 'square', 0.18);
        break;
      case 'right':
        tone(b, o, 660, 990, 0.16, 'square', 0.2);
        tone(b, o, 990, 1320, 0.2, 'square', 0.2, 0.12);
        break;
      case 'tick':
        tone(b, o, 900, 700, 0.04, 'square', 0.1);
        break;
    }
  } catch {
    // No sound available on this device. That's fine.
  }
}
