'use strict';
/** Blob Knight: sounds made in the browser, the three music loops and Bella's calls. */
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
  /** 'adventure', 'boss' or 'deep', round and round; null for quiet. */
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
    try { this.voice?.pause(); this.voice = new Audio(`../voice/blob/${slug}.mp3`); this.voice.play().catch(() => {}); } catch { /* quiet */ }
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
    // The same sound many times at once is only noise.
    const now = this.ctx.currentTime; this.last ||= {}; if (now - (this.last[id] || -1) < (id === 'coin' ? 0.05 : 0.045)) return; this.last[id] = now;
    const wob = 0.9 + Math.random() * 0.25;
    switch (id) {
      case 'bop': this.tone(260 * wob, 0.13, 0.5, 'sine', 80); this.hiss(0.07, 0.26, 800); break;
      case 'whack': this.tone(190 * wob, 0.22, 0.7, 'sine', 50); this.hiss(0.14, 0.42, 600); this.tone(620 * wob, 0.12, 0.14, 'triangle', 220); break;
      case 'swish': this.hiss(0.1, 0.13, 1700); break;
      case 'ting': this.tone(1500 * wob, 0.14, 0.12, 'triangle', 1100); break;
      case 'shoot': this.tone(620 * wob, 0.11, 0.17, 'triangle', 260); break;
      case 'toss': this.tone(340 * wob, 0.14, 0.13, 'triangle', 210); break;
      case 'wave': this.tone(300, 0.34, 0.24, 'triangle', 90); this.hiss(0.34, 0.3, 900); break;
      case 'magic': this.notes([520, 780, 1040], 'sine', 0.12, 0.05); break;
      case 'zap': this.tone(1300 * wob, 0.13, 0.12, 'sawtooth', 240); this.hiss(0.1, 0.2, 2600); break;
      case 'beam': this.tone(480, 0.4, 0.14, 'sawtooth', 880); break;
      case 'dash': this.tone(300, 0.16, 0.2, 'triangle', 720); this.hiss(0.14, 0.18, 1500); break;
      case 'rush': this.tone(180, 0.26, 0.24, 'sawtooth', 460); break;
      case 'hook': this.tone(420, 0.09, 0.22, 'square', 860); break;
      case 'fuse': this.hiss(0.5, 0.14, 3200); break;
      case 'splat': this.tone(230, 0.16, 0.36, 'sine', 90); this.hiss(0.14, 0.3, 450); break;
      case 'boom': this.tone(130, 0.42, 0.85, 'sine', 32); this.hiss(0.4, 0.5, 380); break;
      case 'thud': this.tone(105, 0.24, 0.55, 'sine', 40); break;
      case 'wood': this.tone(330 * wob, 0.08, 0.34, 'square', 170); this.hiss(0.1, 0.36, 1500); break;
      case 'blink': this.tone(900, 0.2, 0.14, 'sine', 260); break;
      case 'bell': this.tone(1240, 0.3, 0.14, 'triangle', 1240); break;
      case 'horn': this.tone(260, 0.36, 0.17, 'sawtooth', 330); break;
      case 'roar': this.tone(170, 0.6, 0.4, 'sawtooth', 70); this.hiss(0.5, 0.34, 300); break;
      case 'boss': this.notes([196, 185, 175, 131], 'sawtooth', 0.16, 0.16); break;
      case 'dizzy': this.notes([880, 740, 880, 740], 'sine', 0.1, 0.08); break;
      case 'wind': this.hiss(1.2, 0.36, 700); break;
      case 'ouch': this.tone(480, 0.2, 0.28, 'triangle', 170); break;
      case 'pop': this.tone(320, 0.12, 0.5, 'sine', 1250); this.hiss(0.1, 0.3, 1200); break;
      case 'cheer': this.tone(640 * wob, 0.1, 0.17, 'sine', 980); this.tone(980 * wob, 0.15, 0.15, 'sine', 1320, 0.08); break;
      case 'coin': this.tone(1050, 0.06, 0.1, 'triangle', 1400); break;
      case 'gem': this.notes([784, 1047, 1319, 1568], 'triangle', 0.17, 0.07); break;
      case 'lamp': this.notes([659, 880], 'triangle', 0.17, 0.08); break;
      case 'sip': this.notes([523, 659, 784], 'triangle', 0.14, 0.06); break;
      case 'mega': this.notes([392, 523, 659, 784, 1047], 'square', 0.09, 0.07); break;
      case 'buy': this.notes([784, 988, 1175], 'triangle', 0.17, 0.07); break;
      case 'win': this.notes([523, 523, 659, 784, 659, 784, 1047], 'triangle', 0.22, 0.12); break;
      default: this.tone(560, 0.06, 0.14, 'triangle', 760);
    }
  }
}
