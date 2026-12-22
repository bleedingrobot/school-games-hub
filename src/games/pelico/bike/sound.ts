/**
 * Every sound but the music, made in the browser: the engine's purr (higher as you go faster), hops, springs, splashes, fish
 * and the pelican's squawk (from the original), and chimes. The two tunes (music/ride.mp3, music/rush.mp3) are our own.
 */
const TUNES = import.meta.glob<string>('./music/*.mp3', { eager: true, query: '?url', import: 'default' });
export type Tune = 'ride' | 'rush';

export class Sound {
  musicOn = true;
  asleep = false;
  private muted = false;
  private level = 0.3;
  private tune: Tune = 'ride';
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private noise!: AudioBuffer;
  private engine: { osc: OscillatorNode; gain: GainNode } | null = null;
  private wind: GainNode | null = null;
  private players = new Map<Tune, { audio: HTMLAudioElement; gain: GainNode }>();

  /** Browsers only let a page make sound after something has been tapped. */
  unlock(): void {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext());
      this.out = c.createGain();
      this.out.gain.value = this.muted ? 0 : 0.8;
      this.out.connect(c.destination);
      const n = c.sampleRate * 2;
      this.noise = c.createBuffer(1, n, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const osc = c.createOscillator(), low = c.createBiquadFilter(), gain = c.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 52;
      low.type = 'lowpass';
      low.frequency.value = 260;
      gain.gain.value = 0;
      osc.connect(low).connect(gain).connect(this.out);
      osc.start();
      this.engine = { osc, gain };
      const src = c.createBufferSource(), band = c.createBiquadFilter();
      this.wind = c.createGain();
      this.wind.gain.value = 0;
      src.buffer = this.noise;
      src.loop = true;
      band.type = 'bandpass';
      band.frequency.value = 620;
      src.connect(band).connect(this.wind).connect(this.out);
      src.start();
      this.music(this.tune, this.level);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
  }

  mute(on: boolean): void {
    this.muted = on;
    if (this.ctx) this.out.gain.setTargetAtTime(on ? 0 : 0.8, this.ctx.currentTime, 0.05);
    this.music(this.tune, this.level);
  }

  music(tune: Tune, level: number): void {
    this.tune = tune;
    this.level = level;
    const c = this.ctx, url = TUNES[`./music/${tune}.mp3`];
    if (!c) return;
    if (url && !this.players.has(tune)) {
      const audio = new Audio(url), gain = c.createGain();
      audio.loop = true;
      gain.gain.value = 0;
      c.createMediaElementSource(audio).connect(gain).connect(c.destination);
      this.players.set(tune, { audio, gain });
    }
    const on = this.musicOn && !this.muted && !this.asleep;
    for (const [id, p] of this.players) {
      const mine = on && id === tune;
      if (mine) void p.audio.play().catch(() => {});
      else p.audio.pause();
      p.gain.gain.setTargetAtTime(mine ? level : 0, c.currentTime, 0.25);
    }
  }

  /** Every frame: the engine and the air rushing past (`speed` 0 to 1). */
  ride(speed: number, gas: boolean, flap: boolean, on: boolean): void {
    if (!this.ctx || !this.engine || !this.wind) return;
    const t = this.ctx.currentTime;
    this.engine.osc.frequency.setTargetAtTime(45 + speed * 95 + (gas ? 24 : 0), t, 0.04);
    this.engine.gain.gain.setTargetAtTime(on ? (gas ? 0.075 : 0.025) : 0, t, 0.05);
    this.wind.gain.setTargetAtTime(on ? speed * speed * 0.05 + (flap ? 0.07 : 0) : 0, t, 0.08);
  }

  private tone(hz: number, to: number, secs: number, vol: number, type: OscillatorType = 'sine', wait = 0): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + wait, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(hz, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + secs);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t + secs);
    o.connect(g).connect(this.out);
    o.start(t);
    o.stop(t + secs + 0.02);
  }
  private puff(hz: number, secs: number, vol: number): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    src.buffer = this.noise;
    f.type = 'bandpass';
    f.frequency.value = hz;
    f.Q.value = 0.8;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + secs);
    src.connect(f).connect(g).connect(this.out);
    src.start(t, Math.random(), secs + 0.05);
  }

  fish(n: number): void { const f = 520 + Math.min(9, n) * 90; this.tone(f, f * 1.5, 0.2, 0.2, 'triangle'); this.tone(f * 1.5, f * 2, 0.16, 0.08, 'sine', 0.06); }
  hop(): void { this.tone(140, 380, 0.2, 0.22); this.puff(900, 0.12, 0.12); }
  boing(): void { this.tone(160, 620, 0.35, 0.26, 'triangle'); this.tone(320, 900, 0.25, 0.1, 'sine', 0.05); }
  whoosh(): void { this.puff(1500, 0.5, 0.35); this.tone(220, 880, 0.35, 0.14, 'sawtooth'); }
  splash(): void { this.puff(700, 0.5, 0.5); this.tone(220, 65, 0.28, 0.2); }
  land(hard: number): void { if (hard > 3) { this.tone(110, 50, 0.16, Math.min(0.35, hard * 0.03)); this.puff(500, 0.15, Math.min(0.25, hard * 0.02)); } }
  squawk(): void { this.tone(360, 170, 0.3, 0.16, 'sawtooth'); this.puff(420, 0.4, 0.3); }
  flip(): void { [523, 659, 784].forEach((f, i) => this.tone(f, f * 1.02, 0.18, 0.14, 'triangle', i * 0.05)); }
  tick(): void { this.tone(980, 980, 0.07, 0.1, 'square'); }
  chime(won: boolean): void { (won ? [440, 554, 659, 880, 1109] : [392, 330, 262]).forEach((f, i) => this.tone(f, f, 0.34, 0.16, 'triangle', i * 0.09)); }
}
