/**
 * Deepglow's sounds, all made in the browser (Web Audio, no sound files), built like Falcon Flight's (../falcon/sfx.ts).
 * Every sound gets a small random pitch and volume wobble so repeats never sound the same (this is only sound, so Math.random
 * is fine: the run itself stays deterministic). Everything goes through one gentle limiter, at most MAX_VOICES notes sound at
 * once, and rapid repeats of one sound are thinned out. Callers check the sound on/off switch first (PlayScreen's `snd`).
 */
import { sharedAudio } from '../../lib/audio';

export type DeepglowSfx =
  | 'swing' | 'swingHeavy' | 'bolt' | 'hit' | 'hitSword' | 'hitIce' | 'hitThud' | 'hitBig' | 'notReady' | 'skillReady' | 'popSmall' | 'popBig' | 'gem' | 'step'
  | 'chestOpen' | 'chestRight' | 'chestWrong' | 'doorOpen' | 'doorShut'
  | 'hurt' | 'lowHealth' | 'potion' | 'spin' | 'dash' | 'nova' | 'blink' | 'bash' | 'heal'
  | 'bossRoar' | 'bossPhase' | 'bossDown' | 'slam' | 'pebble' | 'stairs' | 'room' | 'faint';

const MAX_VOICES = 14;
/** Fewest seconds between two of the same sound. */
const GAP: Partial<Record<DeepglowSfx, number>> = {
  swing: 0.12, swingHeavy: 0.15, bolt: 0.12, hit: 0.05, hitSword: 0.05, hitIce: 0.05, hitThud: 0.06, hitBig: 0.08, notReady: 0.25, skillReady: 0.2, popSmall: 0.05, popBig: 0.1, gem: 0.035, step: 0.2, hurt: 0.15, lowHealth: 1.5, pebble: 0.2, room: 0.5,
  bossPhase: 0.3, chestOpen: 0.3, slam: 0.3,
};
/** Sounds that matter more: they may use a few voices past the cap. */
const IMPORTANT = new Set<DeepglowSfx>(['bossDown', 'bossRoar', 'chestRight', 'chestWrong', 'doorOpen', 'lowHealth', 'stairs', 'faint', 'potion']);

interface Bus {
  ctx: AudioContext;
  out: AudioNode;
  noise: AudioBuffer;
}
let bus: Bus | null = null;
let voices = 0;
const lastAt: Partial<Record<DeepglowSfx, number>> = {};
let gemRun = 0;
let lastGemAt = -9;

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

export function sfx(name: DeepglowSfx, opts: { vol?: number; pitch?: number } = {}): void {
  try {
    const b = getBus();
    if (!b) return;
    const now = b.ctx.currentTime;
    if (now - (lastAt[name] ?? -9) < (GAP[name] ?? 0.05)) return;
    if (voices >= MAX_VOICES + (IMPORTANT.has(name) ? 6 : 0)) return;
    lastAt[name] = now;
    const o: Opts = { vol: wob(0.08) * (opts.vol ?? 1), pitch: wob(0.07) * (opts.pitch ?? 1) };
    switch (name) {
      case 'swing':
        puff(b, o, 0.14, 0.12, 'bandpass', 2400, 700, 0, 2, 0.02);
        break;
      case 'swingHeavy':
        // The guardian's shield shove: a lower, fuller whoosh.
        puff(b, o, 0.2, 0.15, 'bandpass', 1200, 300, 0, 1.6, 0.03);
        break;
      case 'hitSword':
        // A bright clink and a slap.
        tone(b, o, 1250, 0.09, 0.07, 'triangle', 0.7);
        tone(b, o, 2500, 0.06, 0.025, 'sine', 0.9, 0.005);
        puff(b, o, 0.08, 0.1, 'highpass', 2600, 1200);
        tone(b, o, 260, 0.08, 0.09, 'triangle', 0.5);
        break;
      case 'hitIce':
        // Frost cracking: two glassy pings over a crunch.
        tone(b, o, 1760, 0.12, 0.05, 'sine', 0.8);
        tone(b, o, 2640, 0.1, 0.03, 'sine', 0.85, 0.03);
        puff(b, o, 0.12, 0.09, 'highpass', 4000, 1800);
        break;
      case 'hitThud':
        // A heavy shield thump.
        tone(b, o, 150, 0.16, 0.2, 'sine', 0.45);
        puff(b, o, 0.12, 0.12, 'lowpass', 1400, 250);
        break;
      case 'hitBig':
        // A big hit (a skill landing): a deep boom under a crack.
        tone(b, o, 110, 0.3, 0.22, 'sine', 0.4);
        puff(b, o, 0.22, 0.16, 'lowpass', 3000, 200);
        tone(b, o, 900, 0.08, 0.05, 'square', 0.5);
        break;
      case 'notReady':
        // Soft and kind: a little low "bwop" (a skill still cooling down, or nothing close enough).
        tone(b, o, 260, 0.12, 0.06, 'sine', 0.75);
        tone(b, o, 200, 0.12, 0.05, 'sine', 0.8, 0.08);
        break;
      case 'skillReady':
        tone(b, o, 1175, 0.1, 0.035, 'sine');
        tone(b, o, 1568, 0.14, 0.03, 'sine', 1, 0.06);
        break;
      case 'bolt':
        tone(b, o, 1400, 0.16, 0.06, 'sine', 0.6);
        tone(b, o, 2100, 0.12, 0.03, 'triangle', 0.7, 0.02);
        break;
      case 'hit':
        tone(b, o, 300, 0.08, 0.1, 'triangle', 0.5);
        puff(b, o, 0.07, 0.07, 'highpass', 2000, 900);
        break;
      case 'popSmall':
        tone(b, o, 620, 0.1, 0.11, 'sine', 0.3);
        puff(b, o, 0.08, 0.05, 'highpass', 1800, 900);
        break;
      case 'popBig':
        tone(b, o, 220, 0.25, 0.2, 'triangle', 0.4);
        puff(b, o, 0.26, 0.16, 'lowpass', 2200, 300);
        break;
      case 'gem': {
        // A little rising chime; the pitch climbs a step for each gem in a quick run.
        gemRun = now - lastGemAt < 0.9 ? Math.min(gemRun + 1, 12) : 0;
        lastGemAt = now;
        const f = 1046 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21][gemRun] / 12);
        tone(b, o, f, 0.14, 0.06, 'sine');
        tone(b, o, f * 1.5, 0.1, 0.025, 'sine', 1, 0.04);
        break;
      }
      case 'step':
        puff(b, o, 0.05, 0.025, 'lowpass', 600, 200);
        break;
      case 'chestOpen':
        tone(b, o, 200, 0.2, 0.09, 'triangle', 1.8);
        puff(b, o, 0.2, 0.07, 'bandpass', 600, 2400, 0, 1.5);
        break;
      case 'chestRight':
        tune(b, o, [[659, 0], [784, 0.09], [988, 0.18], [1319, 0.27], [1568, 0.36]], 0.22, 0.09);
        tone(b, o, 2637, 0.4, 0.025, 'sine', 1, 0.4);
        break;
      case 'chestWrong':
        // Soft and kind: two gentle low notes, no buzz.
        tone(b, o, 392, 0.22, 0.07, 'sine');
        tone(b, o, 330, 0.3, 0.07, 'sine', 1, 0.16);
        break;
      case 'doorOpen':
        puff(b, o, 0.7, 0.14, 'lowpass', 300, 1200, 0, 1, 0.2);
        tune(b, o, [[523, 0.1], [784, 0.25], [1047, 0.4]], 0.4, 0.06, 'sine');
        break;
      case 'doorShut':
        tone(b, o, 160, 0.2, 0.08, 'sine', 0.8);
        break;
      case 'hurt':
        tone(b, o, 160, 0.18, 0.18, 'sine', 0.5);
        puff(b, o, 0.14, 0.09, 'lowpass', 1200, 250);
        break;
      case 'lowHealth':
        [0, 0.22].forEach((t) => tone(b, o, 620, 0.14, 0.06, 'triangle', 1, t));
        break;
      case 'potion':
        tune(b, o, [[784, 0], [988, 0.07], [1175, 0.14], [1568, 0.21]], 0.18, 0.06, 'sine');
        puff(b, o, 0.4, 0.05, 'bandpass', 800, 3500, 0, 2, 0.1);
        break;
      case 'spin':
        puff(b, o, 0.35, 0.16, 'bandpass', 800, 3200, 0, 3, 0.05);
        break;
      case 'dash':
        puff(b, o, 0.25, 0.14, 'highpass', 600, 3000, 0, 1, 0.02);
        tone(b, o, 300, 0.2, 0.05, 'sawtooth', 2);
        break;
      case 'nova':
        tone(b, o, 1800, 0.5, 0.06, 'sine', 0.5);
        puff(b, o, 0.5, 0.12, 'highpass', 3000, 6000, 0, 1, 0.01);
        break;
      case 'blink':
        tone(b, o, 600, 0.18, 0.07, 'sine', 3);
        tone(b, o, 1800, 0.18, 0.04, 'sine', 0.33, 0.1);
        break;
      case 'bash':
        tone(b, o, 120, 0.3, 0.22, 'sine', 0.5);
        puff(b, o, 0.25, 0.14, 'lowpass', 1500, 200);
        break;
      case 'heal':
        tune(b, o, [[1319, 0], [1568, 0.06], [2093, 0.12]], 0.18, 0.05, 'sine');
        break;
      case 'bossRoar':
        tone(b, o, 90, 1.0, 0.16, 'sawtooth', 0.7);
        tone(b, o, 135, 0.9, 0.08, 'triangle', 0.6, 0.05);
        puff(b, o, 1.0, 0.14, 'lowpass', 900, 150, 0, 1, 0.2);
        break;
      case 'bossPhase':
        tone(b, o, 300, 0.25, 0.1, 'sawtooth', 1.8);
        puff(b, o, 0.3, 0.1, 'lowpass', 1200, 200);
        break;
      case 'slam':
        tone(b, o, 70, 0.5, 0.26, 'sine', 0.5);
        puff(b, o, 0.5, 0.2, 'lowpass', 1800, 120);
        break;
      case 'pebble':
        tone(b, o, 900, 0.08, 0.04, 'triangle', 0.7);
        break;
      case 'bossDown':
        tone(b, o, 110, 0.6, 0.24, 'sine', 0.35);
        puff(b, o, 1.0, 0.22, 'lowpass', 1800, 100, 0.05);
        tune(b, o, [[523, 0.6], [659, 0.75], [784, 0.9], [1047, 1.05]], 0.35, 0.1);
        break;
      case 'stairs':
        tune(b, o, [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.3], [1319, 0.45]], 0.3, 0.09);
        break;
      case 'room':
        tone(b, o, 880, 0.6, 0.03, 'sine', 1.5);
        tone(b, o, 1320, 0.5, 0.02, 'sine', 1.5, 0.1);
        break;
      case 'faint':
        tune(b, o, [[523, 0], [440, 0.2], [392, 0.4], [330, 0.6]], 0.35, 0.07, 'sine');
        break;
    }
  } catch {
    // No sound on this device. That's fine.
  }
}
