/**
 * Menagerie's sounds, all made in the browser with the hub's shared sound player (src/lib/audio.ts). The original game used
 * recorded ceramic clinks and a bubble pop made with Stable Audio; to be safe they are replaced with these (docs/
 * MENAGERIE-PLAN.md): a clink is a few bell-like partials that die away fast, a ground hit is a low thud with a puff of
 * noise, and the bubble pop is a quick rising blip. Same calls as the original CeramicAudio, so the engine is unchanged.
 */
import { sharedAudio } from '../../../lib/audio';
import { contactGain, type ContactKind } from './audio-dynamics';

/** Inharmonic ratios of a small glazed pot: it rings like ceramic, not like a tuned bell. */
const PARTIALS = [1, 2.76, 5.4, 8.93];

const KIND: Record<ContactKind, { low: number; high: number; ring: number }> = {
  settling: { low: 1300, high: 1900, ring: 0.16 },
  body: { low: 820, high: 1250, ring: 0.26 },
  ground: { low: 180, high: 260, ring: 0.32 },
};

export class Clinks {
  private muted = false;
  private lastAt = -Infinity;
  private noise: AudioBuffer | null = null;

  /** Wakes the shared player (taps do this too). */
  unlock() {
    sharedAudio();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  suspendForBackground() {}
  recoverAfterForeground() {}
  reset() {
    this.lastAt = -Infinity;
  }

  private out(ctx: AudioContext, pan: number, gain: number): AudioNode {
    const g = ctx.createGain();
    g.gain.value = gain;
    if (typeof ctx.createStereoPanner === 'function') {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-0.8, Math.min(0.8, pan * 0.6));
      g.connect(p).connect(ctx.destination);
    } else g.connect(ctx.destination);
    return g;
  }

  private noiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noise && this.noise.sampleRate === ctx.sampleRate) return this.noise;
    const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noise = b;
    return b;
  }

  /** One contact. `strength` 0..1, `pan` -1 (left) .. 1 (right). True if it played. */
  play(kind: ContactKind, strength: number, pan: number): boolean {
    if (this.muted) return false;
    const ctx = sharedAudio();
    if (!ctx || ctx.state !== 'running') return false;
    const t = ctx.currentTime;
    if (t - this.lastAt < 0.035) return false;
    this.lastAt = t;
    const k = KIND[kind];
    const out = this.out(ctx, pan, contactGain(kind, strength) * 0.9);
    const base = k.low + Math.random() * (k.high - k.low);
    PARTIALS.forEach((ratio, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = base * ratio;
      const g = ctx.createGain();
      const level = 0.5 / (i + 1) ** 1.3;
      const ring = k.ring / (1 + i * 0.7);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(level, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + ring + 0.02);
    });
    if (kind === 'ground') {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuffer(ctx);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 700;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.6, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      n.connect(f).connect(g).connect(out);
      n.start(t);
      n.stop(t + 0.2);
    }
    return true;
  }

  /** The soap bubble popping. True if it played. */
  playBubble(): boolean {
    if (this.muted) return false;
    const ctx = sharedAudio();
    if (!ctx || ctx.state !== 'running') return false;
    const t = ctx.currentTime;
    const out = this.out(ctx, 0, 0.28);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(420, t);
    o.frequency.exponentialRampToValueAtTime(1500, t + 0.05);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.1);
    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuffer(ctx);
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 3000;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.35, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    n.connect(f).connect(ng).connect(out);
    n.start(t);
    n.stop(t + 0.05);
    return true;
  }

  /** A short happy chime (two clinks) for glue and a rescue. */
  playChime(): boolean {
    if (this.muted) return false;
    const ctx = sharedAudio();
    if (!ctx || ctx.state !== 'running') return false;
    const t = ctx.currentTime;
    const out = this.out(ctx, 0, 0.18);
    [880, 1320, 1760].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = f;
      const g = ctx.createGain();
      const s = t + i * 0.09;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.8, s + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.35);
      o.connect(g).connect(out);
      o.start(s);
      o.stop(s + 0.4);
    });
    return true;
  }
}
