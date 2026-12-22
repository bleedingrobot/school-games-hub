/**
 * Every sound but the theme, made in the browser: from Trevor Banks's audio.js (little tones), with the engine, tyres and wind
 * added. The theme (../music/theme.mp3) is our own; `music(level)` fades it in and out.
 */
const THEME = Object.values(import.meta.glob('../music/theme.mp3', { eager: true, query: '?url', import: 'default' }))[0];

export class Sound {
  constructor() { this.ctx = null; this.muted = false; this.musicOn = true; this.asleep = false; this.level = 0.3; }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.out = this.ctx.createGain();
      this.out.gain.value = this.muted ? 0 : 1;
      this.out.connect(this.ctx.destination);
      // The engine: two soft saws through a low filter. The tyres: filtered noise.
      const g = this.engineGain = this.ctx.createGain(), f = this.ctx.createBiquadFilter();
      g.gain.value = 0;
      f.type = 'lowpass';
      f.frequency.value = 420;
      this.saws = [1, 1.51].map((k) => { const o = this.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 50 * k; o.connect(f); o.start(); return [o, k]; });
      f.connect(g).connect(this.out);
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noise = buf;
      const n = this.ctx.createBufferSource(), nf = this.tyreTone = this.ctx.createBiquadFilter();
      n.buffer = buf;
      n.loop = true;
      nf.type = 'bandpass';
      nf.frequency.value = 1400;
      nf.Q.value = 3;
      this.tyreGain = this.ctx.createGain();
      this.tyreGain.gain.value = 0;
      n.connect(nf).connect(this.tyreGain).connect(this.out);
      n.start();
      this.music(this.level);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  /** The theme: quiet under a go, a little louder on the menus. Starts once something has been tapped. */
  music(level) {
    this.level = level;
    if (!this.ctx || !THEME) return;
    if (!this.theme) {
      this.theme = new Audio(THEME);
      this.theme.loop = true;
      this.themeGain = this.ctx.createGain();
      this.themeGain.gain.value = 0;
      this.ctx.createMediaElementSource(this.theme).connect(this.themeGain);
      this.themeGain.connect(this.ctx.destination);
    }
    const on = this.musicOn && !this.muted && !this.asleep;
    if (on) this.theme.play().catch(() => {}); else this.theme.pause();
    this.themeGain.gain.setTargetAtTime(on ? level : 0, this.ctx.currentTime, 0.25);
  }
  mute(on) { this.muted = on; if (this.ctx) this.out.gain.setTargetAtTime(on ? 0 : 1, this.ctx.currentTime, 0.05); this.music(this.level); }

  /** Every frame of a go: how fast (0 to 1.5), sliding, in the air. Off when nothing is driving. */
  engine(on, fast = 0, slide = false, air = false) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (const [o, k] of this.saws) o.frequency.setTargetAtTime((46 + fast * 95 + (air ? 30 : 0)) * k, t, 0.08);
    this.engineGain.gain.setTargetAtTime(on ? 0.035 + fast * 0.03 : 0, t, 0.1);
    this.tyreGain.gain.setTargetAtTime(on && slide ? 0.06 : 0, t, 0.05);
  }

  tone(freq, start, dur, type = 'square', vol = 0.08, to = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + start, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(this.out);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }
  puff(freq, dur, vol) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noise;
    f.type = 'lowpass';
    f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f).connect(g).connect(this.out);
    s.start(t0, Math.random() * 0.5, dur);
  }

  place() { this.tone(660, 0, 0.08, 'triangle', 0.12); }
  remove() { this.tone(330, 0, 0.1, 'triangle', 0.12); }
  click() { this.tone(880, 0, 0.04, 'sine', 0.06); }
  bump(hard) { this.tone(110, 0, 0.14, 'sawtooth', hard ? 0.09 : 0.05); this.puff(500, 0.15, hard ? 0.3 : 0.15); }
  horn() { this.tone(440, 0, 0.25, 'square', 0.05); this.tone(554, 0, 0.25, 'square', 0.035); }
  beep(low) { this.tone(low ? 290 : 370, 0, 0.16, 'square', 0.025); }
  tick(left) { this.tone(left <= 3 ? 1500 : 1200, 0, 0.05, 'sine', 0.08); }
  coin(n) { this.tone(988 * 2 ** ((n % 5) / 12), 0, 0.07, 'square', 0.035); this.tone(1319 * 2 ** ((n % 5) / 12), 0.06, 0.16, 'square', 0.035); }
  pickup() { [523, 659, 784].forEach((f, i) => this.tone(f, i * 0.09, 0.15, 'triangle', 0.14)); }
  deliver() { [659, 784, 1046].forEach((f, i) => this.tone(f, i * 0.08, 0.18, 'triangle', 0.15)); }
  win() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(f, i * 0.12, 0.22, 'triangle', 0.14)); }
  lose() { [392, 330, 262].forEach((f, i) => this.tone(f, i * 0.2, 0.3, 'triangle', 0.1)); }
  good() { [784, 988, 1175].forEach((f, i) => this.tone(f, i * 0.07, 0.2, 'triangle', 0.12)); }
  boost() { this.puff(2600, 0.6, 0.22); this.tone(180, 0, 0.5, 'sawtooth', 0.06, 720); }
  jump() { this.tone(260, 0, 0.35, 'triangle', 0.1, 780); }
  land() { this.puff(300, 0.2, 0.4); this.tone(90, 0, 0.15, 'sine', 0.2, 50); }
  splash() { this.puff(3500, 0.35, 0.2); }
}
