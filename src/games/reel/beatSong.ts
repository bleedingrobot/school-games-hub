/**
 * The beat race's music, made in the browser so it is always exactly on the beat: a little ukulele beach band whose tune is
 * the taps themselves (each note of the chart plays its own note). Notes are booked a moment ahead on the shared sound player,
 * so a slow frame never makes it stumble. Follows the music switch and volume (classlive/music.ts); tap sounds follow Sound.
 */
import { halfBeatMs, leadMs, type Note } from '../../../shared/reel/beat';
import { sharedAudio } from '../../lib/audio';
import { underVoice } from '../../lib/quietMusic';
import { musicSettings } from '../classlive/music';

/** Chords as semitones from the key, four bars; a different key and feel for each cup. */
const SONGS: { key: number; chords: number[][] }[] = [
  { key: 60, chords: [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]] },
  { key: 62, chords: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]] },
  { key: 57, chords: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]] },
  { key: 64, chords: [[0, 4, 7], [2, 5, 9], [7, 11, 14], [5, 9, 12]] },
  { key: 62, chords: [[0, 3, 7], [5, 8, 12], [10, 14, 17], [7, 11, 14]] },
];
const hz = (midi: number): number => 440 * Math.pow(2, (midi - 69) / 12);

export class BeatSong {
  private ctx = sharedAudio();
  private out: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  /** The next half beat and chart note to book. */
  private slot = 0;
  private note = 0;

  constructor(private cup: number, private notes: readonly Note[]) {
    const { ctx } = this;
    if (!ctx) return;
    this.noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.2), ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  /** How much later a sound comes out than it is booked for, so the pictures and the ears agree. */
  private late(): number {
    const c = this.ctx as (AudioContext & { outputLatency?: number }) | null;
    return Math.min(0.15, c?.outputLatency || c?.baseLatency || 0);
  }

  private bus(): GainNode {
    const ctx = this.ctx!;
    if (!this.out) {
      this.out = ctx.createGain();
      this.out.connect(underVoice(ctx)).connect(ctx.destination);
    }
    const m = musicSettings();
    this.out.gain.value = m.on ? Math.min(1, m.volume * 1.6) : 0;
    return this.out;
  }

  private pluck(midi: number, at: number, vol: number, len: number, type: OscillatorType = 'triangle') {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = hz(midi);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, at + len);
    o.connect(g).connect(this.bus());
    o.start(at);
    o.stop(at + len + 0.02);
  }

  private hiss(at: number, vol: number, len: number, low: number) {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    s.buffer = this.noise;
    f.type = 'highpass';
    f.frequency.value = low;
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0008, at + len);
    s.connect(f).connect(g).connect(this.bus());
    s.start(at);
    s.stop(at + len);
  }

  private drum(at: number, vol: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(130, at);
    o.frequency.exponentialRampToValueAtTime(48, at + 0.12);
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0008, at + 0.18);
    o.connect(g).connect(this.bus());
    o.start(at);
    o.stop(at + 0.2);
  }

  /** Books everything due in the next quarter second. `ms`: the race clock now. Call it every frame. */
  play(ms: number): void {
    const { ctx } = this;
    if (!ctx || ctx.state !== 'running') return;
    const half = halfBeatMs(this.cup);
    const lead = leadMs(this.cup);
    const song = SONGS[this.cup];
    const when = (t: number): number => ctx.currentTime + (t - ms) / 1000 - this.late();
    const until = ms + 250;
    while (this.slot * half < until) {
      const i = this.slot++;
      const at = when(i * half);
      if (at < ctx.currentTime) continue;
      const n = i - Math.round(lead / half);
      if (n < 0) {
        // The count-in: four clicks, the last one higher.
        if (i % 2 === 0) this.pluck(i === 6 ? 88 : 81, at, 0.3, 0.09, 'square');
        continue;
      }
      const chord = song.chords[Math.floor(n / 8) % 4];
      const step = n % 8;
      if (step % 2 === 0) this.drum(at, step % 4 === 0 ? 0.55 : 0.32);
      if (step % 4 === 0) this.pluck(song.key - 24 + chord[step === 0 ? 0 : 2] - (chord[0] > 7 ? 12 : 0), at, 0.34, half / 450);
      if (step % 2 === 1) chord.forEach((c, k) => this.pluck(song.key - 12 + c, at + k * 0.012, 0.07, 0.16));
      this.hiss(at, step % 2 === 1 ? 0.09 : 0.045, 0.05, 6500);
      if (step === 4) this.hiss(at, 0.16, 0.13, 1800);
    }
    while (this.note < this.notes.length && this.notes[this.note].ms < until) {
      const n = this.notes[this.note];
      const at = when(n.ms);
      const k = this.note++;
      if (at < ctx.currentTime) continue;
      const bar = Math.floor((n.ms - lead) / (half * 8) + 0.01);
      const chord = song.chords[bar % 4];
      // The tune: chord notes, left claw lower and right claw higher, with a gentle wander.
      this.pluck(song.key + 12 + chord[(k + (n.key === 'R' ? 1 : 0) + (bar % 2)) % 3] - (chord[0] > 7 ? 12 : 0), at, n.both ? 0.17 : 0.2, 0.34);
    }
  }

  /** After a pause: what should have played while away is skipped, not played in a rush. */
  stop(): void {
    this.out?.disconnect();
    this.out = null;
  }
}

/** A claw's own click as it is tapped, so a tap always answers at once. */
export function clack(right: boolean, good: boolean): void {
  const ctx = sharedAudio();
  if (!ctx || ctx.state !== 'running') return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const t = ctx.currentTime;
  o.type = good ? 'square' : 'sawtooth';
  o.frequency.value = good ? (right ? 1250 : 900) : 130;
  g.gain.setValueAtTime(good ? 0.1 : 0.07, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + (good ? 0.05 : 0.12));
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + 0.14);
}
