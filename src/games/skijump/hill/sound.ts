/**
 * Every sound but the theme, made in the browser: the wind (louder and higher as you go faster), the skis on the ramp, the jump,
 * the landing, the crowd and the chimes. The theme (music/theme.mp3) is our own; `music(level)` fades it in and out.
 */
const THEMES = import.meta.glob<string>('./music/theme.mp3', { eager: true, query: '?url', import: 'default' });
const THEME: string | undefined = Object.values(THEMES)[0];

export class Sound {
  musicOn = true;
  asleep = false;
  private muted = false;
  private level = 0.3;
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private noise!: AudioBuffer;
  private wind: { gain: GainNode; band: BiquadFilterNode } | null = null;
  private hiss: { gain: GainNode; band: BiquadFilterNode } | null = null;
  private theme: HTMLAudioElement | null = null;
  private themeGain: GainNode | null = null;

  /** Browsers only let a page make sound after something has been tapped. */
  unlock(): void {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.out = this.ctx.createGain();
      this.out.gain.value = this.muted ? 0 : 0.75;
      this.out.connect(this.ctx.destination);
      const n = Math.floor(this.ctx.sampleRate * 2);
      this.noise = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.wind = this.loop('bandpass', 500, 0.7);
      this.hiss = this.loop('highpass', 3200, 0.4);
      this.music(this.level);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
  }

  private loop(type: BiquadFilterType, hz: number, q: number) {
    const c = this.ctx!, src = c.createBufferSource(), band = c.createBiquadFilter(), gain = c.createGain();
    src.buffer = this.noise;
    src.loop = true;
    band.type = type;
    band.frequency.value = hz;
    band.Q.value = q;
    gain.gain.value = 0;
    src.connect(band).connect(gain).connect(this.out);
    src.start();
    return { gain, band };
  }

  mute(on: boolean): void {
    this.muted = on;
    if (this.ctx) this.out.gain.setTargetAtTime(on ? 0 : 0.75, this.ctx.currentTime, 0.05);
    this.music(this.level);
  }

  music(level: number): void {
    this.level = level;
    if (!this.ctx || !THEME) return;
    if (!this.theme) {
      this.theme = new Audio(THEME);
      this.theme.loop = true;
      this.themeGain = this.ctx.createGain();
      this.themeGain.gain.value = 0;
      this.ctx.createMediaElementSource(this.theme).connect(this.themeGain).connect(this.ctx.destination);
    }
    const on = this.musicOn && !this.muted && !this.asleep;
    if (on) void this.theme.play().catch(() => {});
    else this.theme.pause();
    this.themeGain!.gain.setTargetAtTime(on ? level : 0, this.ctx.currentTime, 0.25);
  }

  /** The rush of air (`fast` 0 to 1) and of skis on snow, every frame. */
  rush(fast: number, onSnow: number): void {
    if (!this.ctx || !this.wind || !this.hiss) return;
    const t = this.ctx.currentTime;
    this.wind.gain.gain.setTargetAtTime(fast * fast * 0.42, t, 0.08);
    this.wind.band.frequency.setTargetAtTime(260 + fast * 900, t, 0.1);
    this.hiss.gain.gain.setTargetAtTime(onSnow * fast * 0.12, t, 0.05);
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
  private puff(hz: number, secs: number, vol: number, q = 0.8): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    src.buffer = this.noise;
    f.type = 'bandpass';
    f.frequency.value = hz;
    f.Q.value = q;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + secs);
    src.connect(f).connect(g).connect(this.out);
    src.start(t, Math.random(), secs + 0.05);
  }

  tick(high = false): void { this.tone(high ? 1320 : 880, high ? 1320 : 880, 0.09, 0.12, 'square'); }
  jump(good: boolean): void { this.tone(180, good ? 620 : 300, 0.28, 0.3, 'triangle'); this.puff(1400, 0.25, 0.35); if (good) this.tone(1046, 1568, 0.25, 0.12, 'sine', 0.06); }
  gust(): void { this.puff(700, 0.7, 0.22, 1.4); }
  land(perfect: boolean): void { this.tone(120, 48, 0.2, 0.5); this.puff(900, 0.45, 0.55); if (perfect) this.chime(true, true); }
  crash(): void { this.tone(95, 34, 0.35, 0.6); this.puff(420, 0.8, 0.7); this.tone(420, 130, 0.5, 0.16, 'sawtooth', 0.05); }
  cheer(big: number): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(), secs = 1 + big * 1.6;
    src.buffer = this.noise;
    src.loop = true;
    f.type = 'bandpass';
    f.Q.value = 0.8;
    f.frequency.setValueAtTime(800, t);
    f.frequency.linearRampToValueAtTime(1350, t + 0.35);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.1 + 0.16 * big, t + 0.2);
    g.gain.exponentialRampToValueAtTime(0.001, t + secs);
    src.connect(f).connect(g).connect(this.out);
    src.start(t);
    src.stop(t + secs + 0.05);
  }
  chime(won: boolean, big = false): void {
    (won ? (big ? [523, 659, 784, 1046] : [587, 880]) : [392, 294]).forEach((f, i) => this.tone(f, f, 0.3, 0.13, 'sine', i * 0.07));
  }
}
