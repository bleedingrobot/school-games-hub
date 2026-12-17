/**
 * Falcon Flight's sounds, all made in the browser (Web Audio, no sound files).
 * Every sound gets a small random pitch and volume wobble so repeats never sound the same (this is only sound, so
 * Math.random is fine: the flight itself stays deterministic). Everything goes through one gentle limiter, at most
 * MAX_VOICES notes sound at once, and rapid repeats of one sound are thinned out, so a busy screen stays quiet-ish and
 * never crackles. Callers check the sound on/off switch first (PlayScreen's `play`).
 */
import { sharedAudio } from '../../lib/audio';

export type FalconSfx =
  | 'gun' | 'spread' | 'homing' | 'rocket' | 'tail' | 'wing'
  | 'popSmall' | 'popBig' | 'blastHuge' | 'bossDown'
  | 'star' | 'crateOpen' | 'crateRight' | 'crateWrong' | 'shieldUp'
  | 'hurt' | 'lowShield' | 'bomb' | 'bossSiren' | 'warn' | 'shieldPing' | 'heal' | 'checkpoint' | 'bossPhase';

const MAX_VOICES = 14;
/** Fewest seconds between two of the same sound, so a flood of shots or pops is thinned out. */
const GAP: Partial<Record<FalconSfx, number>> = {
  gun: 0.07, spread: 0.1, homing: 0.1, rocket: 0.12, tail: 0.1, wing: 0.14, popSmall: 0.045, popBig: 0.09, blastHuge: 0.25, star: 0.04,
  hurt: 0.15, warn: 0.15, shieldPing: 0.12, heal: 0.2, lowShield: 1.2, bossPhase: 0.3, crateOpen: 0.3,
};
/** Sounds that matter more than a shot: they may use a few voices past the cap. */
const IMPORTANT = new Set<FalconSfx>(['bossDown', 'blastHuge', 'bossSiren', 'crateRight', 'crateWrong', 'checkpoint', 'bomb', 'lowShield']);

interface Bus {
  ctx: AudioContext;
  out: AudioNode;
  noise: AudioBuffer;
}
let bus: Bus | null = null;
let voices = 0;
const lastAt: Partial<Record<FalconSfx, number>> = {};
let starRun = 0;
let lastStarAt = -9;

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
  const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.5), ctx.sampleRate);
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

function claim(b: Bus, stop: number): void {
  voices++;
  setTimeout(() => {
    voices = Math.max(0, voices - 1);
  }, (stop + 0.05) * 1000);
  void b;
}

/** One note: slides from `f` to `f * slide`, soft attack so it never clicks. */
function tone(b: Bus, o: Opts, f: number, dur: number, vol: number, type: OscillatorType, slide = 1, delay = 0): void {
  const t = b.ctx.currentTime + delay;
  const osc = b.ctx.createOscillator();
  const g = b.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f * o.pitch, t);
  if (slide !== 1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f * o.pitch * slide), t + dur);
  const v = vol * o.vol;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + Math.min(0.012, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(b.out);
  osc.start(t);
  osc.stop(t + dur + 0.02);
  claim(b, delay + dur);
}

/** A puff of filtered noise (whoosh, boom body). The filter sweeps from `f0` to `f1`. */
function puff(b: Bus, o: Opts, dur: number, vol: number, type: BiquadFilterType, f0: number, f1: number, delay = 0, q = 0.8, attack = 0.01): void {
  const t = b.ctx.currentTime + delay;
  const src = b.ctx.createBufferSource();
  src.buffer = b.noise;
  const filter = b.ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(f0 * o.pitch, t);
  filter.frequency.exponentialRampToValueAtTime(Math.max(30, f1 * o.pitch), t + dur);
  const g = b.ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol * o.vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(b.out);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.02);
  claim(b, delay + dur);
}

/** Notes of a little tune: [frequency, seconds-from-start]. */
function tune(b: Bus, o: Opts, notes: Array<[number, number]>, len: number, vol: number, type: OscillatorType = 'triangle'): void {
  for (const [f, at] of notes) tone(b, o, f, len, vol, type, 1, at);
}

export function sfx(name: FalconSfx, opts: { vol?: number; pitch?: number } = {}): void {
  try {
    const b = getBus();
    if (!b) return;
    const now = b.ctx.currentTime;
    if (now - (lastAt[name] ?? -9) < (GAP[name] ?? 0.05)) return;
    if (voices >= MAX_VOICES + (IMPORTANT.has(name) ? 6 : 0)) return;
    lastAt[name] = now;
    const o: Opts = { vol: wob(0.08) * (opts.vol ?? 1), pitch: wob(0.07) * (opts.pitch ?? 1) };
    switch (name) {
      case 'gun':
        tone(b, o, 880, 0.07, 0.07, 'square', 0.5);
        break;
      case 'spread':
        tone(b, o, 620, 0.12, 0.07, 'triangle', 1.6);
        tone(b, o, 930, 0.1, 0.04, 'sine', 0.7, 0.02);
        break;
      case 'homing':
        tone(b, o, 1400, 0.16, 0.05, 'sine', 1.8);
        tone(b, o, 2100, 0.1, 0.03, 'sine', 0.8, 0.05);
        break;
      case 'rocket':
        puff(b, o, 0.4, 0.14, 'bandpass', 500, 2200, 0, 1.2, 0.06);
        tone(b, o, 160, 0.3, 0.08, 'sawtooth', 0.6);
        break;
      case 'tail':
        tone(b, o, 330, 0.09, 0.07, 'square', 0.55);
        break;
      case 'wing':
        tone(b, o, 1000, 0.05, 0.03, 'triangle', 0.6);
        break;
      case 'popSmall':
        tone(b, o, 520, 0.08, 0.1, 'sine', 0.35);
        puff(b, o, 0.06, 0.05, 'highpass', 1800, 900);
        break;
      case 'popBig':
        tone(b, o, 190, 0.22, 0.2, 'triangle', 0.4);
        puff(b, o, 0.24, 0.16, 'lowpass', 2200, 300);
        break;
      case 'blastHuge':
        tone(b, o, 110, 0.5, 0.26, 'sine', 0.35);
        tone(b, o, 220, 0.3, 0.12, 'triangle', 0.4, 0.03);
        puff(b, o, 0.55, 0.26, 'lowpass', 2400, 150);
        puff(b, o, 0.3, 0.1, 'bandpass', 1500, 500, 0.12);
        break;
      case 'bossDown':
        sfx('blastHuge', { vol: 1.1 });
        puff(b, o, 1.1, 0.24, 'lowpass', 1800, 100, 0.1);
        tone(b, o, 70, 1.0, 0.24, 'sine', 0.4, 0.05);
        [0.3, 0.55, 0.8].forEach((t, i) => tone(b, o, 240 - i * 40, 0.3, 0.12, 'triangle', 0.4, t));
        tune(b, o, [[523, 0.9], [659, 1.05], [784, 1.2], [1047, 1.35]], 0.35, 0.1);
        break;
      case 'bossPhase':
        tone(b, o, 300, 0.25, 0.1, 'sawtooth', 1.8);
        puff(b, o, 0.3, 0.1, 'lowpass', 1200, 200);
        break;
      case 'star': {
        // A little rising chime; the pitch climbs a step for each star in a quick run.
        starRun = now - lastStarAt < 0.9 ? Math.min(starRun + 1, 12) : 0;
        lastStarAt = now;
        const f = 880 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21][starRun] / 12);
        tone(b, o, f, 0.16, 0.07, 'sine');
        tone(b, o, f * 2, 0.1, 0.03, 'sine', 1, 0.045);
        break;
      }
      case 'crateOpen':
        tone(b, o, 300, 0.12, 0.09, 'triangle', 2);
        puff(b, o, 0.14, 0.07, 'bandpass', 900, 3000, 0, 1.5);
        break;
      case 'crateRight':
        tune(b, o, [[659, 0], [784, 0.09], [988, 0.18], [1319, 0.27]], 0.22, 0.09);
        tone(b, o, 2637, 0.3, 0.025, 'sine', 1, 0.3);
        break;
      case 'crateWrong':
        // Soft and kind: two gentle low notes, no buzz.
        tone(b, o, 392, 0.22, 0.07, 'sine');
        tone(b, o, 330, 0.3, 0.07, 'sine', 1, 0.16);
        break;
      case 'shieldUp':
        tone(b, o, 400, 0.4, 0.09, 'sine', 2);
        tone(b, o, 600, 0.35, 0.05, 'triangle', 2, 0.08);
        puff(b, o, 0.4, 0.04, 'bandpass', 800, 3500, 0, 2, 0.1);
        break;
      case 'hurt':
        tone(b, o, 140, 0.18, 0.2, 'sine', 0.5);
        puff(b, o, 0.14, 0.1, 'lowpass', 1200, 250);
        break;
      case 'lowShield':
        [0, 0.22].forEach((t) => tone(b, o, 620, 0.14, 0.06, 'triangle', 1, t));
        break;
      case 'bomb':
        puff(b, o, 0.55, 0.2, 'lowpass', 300, 1800, 0, 1, 0.3);
        tone(b, o, 200, 0.5, 0.12, 'sine', 0.4);
        puff(b, o, 0.8, 0.28, 'lowpass', 1500, 90, 0.5);
        tone(b, o, 90, 0.8, 0.3, 'sine', 0.35, 0.5);
        break;
      case 'bossSiren':
        // Two soft rising-and-falling wails.
        [0, 0.9].forEach((t) => {
          tone(b, o, 330, 0.45, 0.07, 'triangle', 1.7, t);
          tone(b, o, 560, 0.45, 0.07, 'triangle', 0.6, t + 0.45);
        });
        tone(b, o, 80, 1.6, 0.1, 'sine', 0.8, 0.2);
        break;
      case 'warn':
        tone(b, o, 760, 0.07, 0.07, 'sine');
        tone(b, o, 760, 0.07, 0.07, 'sine', 1, 0.12);
        break;
      case 'shieldPing':
        tone(b, o, 1500, 0.2, 0.06, 'sine', 0.9);
        tone(b, o, 2250, 0.12, 0.03, 'sine', 0.9, 0.01);
        break;
      case 'heal':
        tune(b, o, [[1319, 0], [1568, 0.06], [2093, 0.12]], 0.14, 0.04, 'sine');
        break;
      case 'checkpoint':
        tune(b, o, [[784, 0], [988, 0.1], [1175, 0.2]], 0.3, 0.08);
        tone(b, o, 1568, 0.4, 0.04, 'sine', 1, 0.3);
        break;
    }
  } catch {
    // No sound on this device. That's fine.
  }
}

/** The Sun laser's hum: starts, stays, and stops. Quiet, steady, with a slow wobble. */
let hum: { osc: OscillatorNode; lfo: OscillatorNode; gain: GainNode } | null = null;
export function laserHum(on: boolean): void {
  try {
    if (!on) {
      if (hum) {
        const { osc, lfo, gain } = hum;
        hum = null;
        const t = osc.context.currentTime;
        gain.gain.cancelScheduledValues(t);
        gain.gain.setTargetAtTime(0.0001, t, 0.05);
        osc.stop(t + 0.3);
        lfo.stop(t + 0.3);
      }
      return;
    }
    if (hum) return;
    const b = getBus();
    if (!b) return;
    const osc = b.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 110;
    const filter = b.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    const lfo = b.ctx.createOscillator();
    lfo.frequency.value = 7;
    const depth = b.ctx.createGain();
    depth.gain.value = 6;
    lfo.connect(depth).connect(osc.frequency);
    const gain = b.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, b.ctx.currentTime);
    gain.gain.setTargetAtTime(0.045, b.ctx.currentTime, 0.1);
    osc.connect(filter).connect(gain).connect(b.out);
    osc.start();
    lfo.start();
    hum = { osc, lfo, gain };
  } catch {
    hum = null;
  }
}
