/** Bumper Car Battle: sounds made in the browser (many from OnceWorlds' own, MIT), the three music loops and Bella's calls. */
/** The loops came out slower than a bumper car wants, so they play a little faster (and brighter). */
const SPEED = { menu: 1.08, battle: 1.2, boss: 1.15 };
export class Soundtrack {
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
  /** 'menu', 'battle' or 'boss', round and round; null for quiet. */
  music(name) {
    this.want = name;
    for (const [k, p] of Object.entries(this.players)) if (k !== name) p.pause();
    if (!name || !this.on) return;
    const p = (this.players[name] ||= Object.assign(new Audio(`music/${name}.mp3`), { loop: true, volume: 0.34, preservesPitch: false, defaultPlaybackRate: SPEED[name], playbackRate: SPEED[name] }));
    if (p.paused) p.play().catch(() => {});
  }
  say(words) {
    if (!this.on) return;
    const slug = words.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    try { this.voice?.pause(); this.voice = new Audio(`../voice/bumper/${slug}.mp3`); this.voice.play().catch(() => {}); } catch { /* quiet */ }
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
  fx(id, power = 8) {
    if (!this.on || !this.ctx) return;
    const now = this.ctx.currentTime; this.last ||= {}; if (now - (this.last[id] || -1) < 0.05) return; this.last[id] = now;
    const p = Math.min(1, Math.max(0.2, power / 12)), wob = 0.92 + Math.random() * 0.18;
    switch (id) {
      case 'bonk': this.tone(190 * wob, 0.2, 0.6 + 0.6 * p, 'sine', 52); this.hiss(0.1, 0.6 * p, 900); this.tone(340 * wob, 0.12, 0.3 * p, 'triangle', 140); break;
      case 'bigbonk': this.tone(150, 0.34, 1.2, 'sine', 38); this.hiss(0.22, 0.9, 700); this.tone(520, 0.2, 0.3, 'triangle', 160); break;
      case 'boost': this.hiss(0.32, 0.5, 1500); this.tone(170, 0.26, 0.24, 'sawtooth', 430); break;
      case 'splash': this.hiss(0.6, 0.8, 900); this.tone(420, 0.22, 0.36, 'sine', 90); break;
      case 'fall': this.tone(950, 0.5, 0.26, 'sine', 200); break;
      case 'ko': this.notes([523, 659, 784], 'triangle', 0.4); break;
      case 'ping': this.tone(1180 * wob, 0.18, 0.3, 'square', 880); this.tone(1770 * wob, 0.24, 0.2, 'sine', 1700); break;
      case 'boing': this.tone(150, 0.3, 0.6, 'sine', 420); this.tone(420, 0.24, 0.3, 'sine', 160, 0.12); break;
      case 'crumble': this.hiss(0.8, 0.8, 320); this.tone(95, 0.55, 0.3, 'sawtooth', 38); break;
      case 'warn': this.notes([660, 440], 'triangle', 0.36, 0.14); break;
      case 'rock': this.tone(110, 0.4, 1.1, 'sine', 34); this.hiss(0.35, 0.7, 380); break;
      case 'wind': this.hiss(1.4, 0.7, 700); break;
      case 'warp': this.tone(300, 0.3, 0.3, 'sine', 1500); break;
      case 'power': this.notes([523, 784, 1047], 'triangle', 0.34, 0.06); break;
      case 'super': this.notes([392, 523, 659, 784, 1047], 'square', 0.18, 0.07); break;
      case 'star': this.notes([1046, 1568], 'square', 0.16, 0.06); break;
      case 'tick': this.tone(520, 0.14, 0.6); break;
      case 'go': this.tone(880, 0.4, 0.6); this.tone(1320, 0.3, 0.3, 'sine', 1320, 0.04); break;
      case 'growl': this.tone(170, 0.5, 0.6, 'sawtooth', 70); this.hiss(0.4, 0.4, 300); break;
      case 'dizzy': this.notes([880, 740, 880, 740, 880], 'sine', 0.24, 0.08); break;
      case 'buy': this.notes([784, 988, 1175], 'triangle', 0.32, 0.07); break;
      case 'win': this.notes([523, 659, 784, 1047, 784, 1047], 'square', 0.18, 0.11); break;
      case 'lose': this.tone(330, 0.4, 0.4, 'triangle', 220); break;
      case 'ready': this.tone(784, 0.14, 0.3, 'sine', 1175); break;
      default: this.tone(560, 0.06, 0.26, 'triangle', 760);
    }
  }
}
