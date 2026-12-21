'use strict';
/** Fists of Fluff: sounds made in the browser (from the original's, made softer and toy-like), the two music loops and Bella's calls. */
class Soundtrack {
  constructor() { this.on = true; this.ctx = null; this.tune = null; this.want = null; this.players = {}; }
  unlock() {
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.master = this.ctx.createGain(); this.master.gain.value = 0.3; this.master.connect(this.ctx.destination);
        this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
        const a = this.noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    } catch { /* no sound on this device */ }
    if (this.want && this.on) this.music(this.want);
  }
  mute(on) { this.on = on; if (on) this.music(this.want); else for (const p of Object.values(this.players)) p.pause(); }
  hush(on) { const p = this.players[this.want]; if (!p) return; if (on) p.pause(); else if (this.on) p.play().catch(() => {}); }
  /** 'adventure' or 'boss', round and round; null for quiet. */
  music(name) {
    this.want = name;
    for (const [k, p] of Object.entries(this.players)) if (k !== name) p.pause();
    if (!name || !this.on) return;
    const p = (this.players[name] ||= Object.assign(new Audio(`music/${name}.mp3`), { loop: true, volume: 0.34 }));
    if (p.paused) p.play().catch(() => {});
  }
  say(words) {
    if (!this.on) return;
    const slug = words.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    try { this.voice?.pause(); this.voice = new Audio(`../voice/fluff/${slug}.mp3`); this.voice.play().catch(() => {}); } catch { /* quiet */ }
  }
  tone(f, d, v, type = 'sine', end = f, delay = 0) {
    if (!this.ctx || !this.on) return;
    const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + d + 0.02);
  }
  hiss(d, v, f) {
    if (!this.ctx || !this.on) return;
    const c = this.ctx, s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    s.buffer = this.noise; q.type = 'bandpass'; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(q); q.connect(g); g.connect(this.master); s.start(t); s.stop(t + d);
  }
  notes(list, type = 'triangle', v = 0.2, gap = 0.09) { list.forEach((f, i) => this.tone(f, 0.24, v, type, f, i * gap)); }
  fx(id) {
    if (!this.on || !this.ctx) return;
    const wob = 0.9 + Math.random() * 0.25;
    if (id === 'hit' || id === 'kick' || id === 'throw') { this.tone((id === 'hit' ? 230 : 170) * wob, 0.15, 0.62, 'sine', 62); this.hiss(0.09, 0.34, 700); if (id !== 'hit') this.tone(420 * wob, 0.2, 0.16, 'triangle', 120); }
    else if (id === 'thud' || id === 'collapse') { this.tone(110, 0.34, 0.8, 'sine', 34); this.hiss(id === 'collapse' ? 0.8 : 0.2, 0.5, 420); }
    else if (id === 'wood') { this.tone(330 * wob, 0.08, 0.4, 'square', 170); this.hiss(0.1, 0.4, 1500); }
    else if (id === 'hurt') { this.tone(520, 0.2, 0.28, 'triangle', 190); this.hiss(0.12, 0.3, 600); }
    else if (id === 'squeak') { this.tone(720 * wob, 0.1, 0.26, 'sine', 1350); this.tone(1200 * wob, 0.16, 0.2, 'sine', 800, 0.1); }
    else if (id === 'grab') this.tone(300, 0.09, 0.3, 'triangle', 480);
    else if (id === 'pickup') { this.tone(990, 0.07, 0.13, 'triangle', 1320); this.tone(1480, 0.1, 0.1, 'sine', 1480, 0.05); }
    else if (id === 'repair') this.notes([523, 659, 784], 'triangle', 0.16, 0.07);
    else if (id === 'full') this.notes([659, 880, 1175], 'triangle', 0.18, 0.06);
    else if (id === 'super') this.notes([523, 659, 784, 1047, 1319], 'square', 0.1, 0.07);
    else if (id === 'spin') { this.tone(260, 0.7, 0.22, 'sawtooth', 900); this.hiss(0.6, 0.35, 1200); }
    else if (id === 'spring') { this.tone(180, 0.3, 0.3, 'triangle', 760); }
    else if (id === 'whistle') { this.tone(1500, 0.16, 0.13, 'sine', 1900); this.tone(1900, 0.22, 0.13, 'sine', 1400, 0.18); }
    else if (id === 'bell') for (const d of [0, 0.22, 0.44, 0.66]) this.tone(1320, 0.2, 0.2, 'triangle', 1320, d);
    else if (id === 'clear') this.notes([392, 523, 659], 'triangle', 0.2, 0.1);
    else if (id === 'win') this.notes([523, 523, 659, 784, 659, 784, 1047], 'triangle', 0.24, 0.12);
    else if (id === 'tap') this.tone(560, 0.06, 0.14, 'triangle', 760);
    else this.hiss(0.12, 0.2, 1450);
  }
}
