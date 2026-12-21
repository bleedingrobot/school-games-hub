// Tiny sound engine: every effect is synthesised with the Web Audio API,
// so the game ships with no audio files and no licensing questions.
export class Sfx {
  constructor(muted = false) {
    this.muted = muted;
    this.ctx = null;
    this.master = null;
  }

  // Browsers only allow audio after a user gesture; call this from a click or key handler.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.35;
    this.master.connect(this.ctx.destination);
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.35;
  }

  tone(freq, start, dur, type = 'sine', vol = 0.5, slideTo = null) {
    const { ctx } = this;
    const t0 = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  play(name) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    switch (name) {
      case 'star':
        this.tone(880, 0, 0.12, 'triangle', 0.4);
        this.tone(1318, 0.07, 0.18, 'triangle', 0.35);
        break;
      case 'coin':
        this.tone(988, 0, 0.08, 'square', 0.15);
        this.tone(1319, 0.06, 0.12, 'square', 0.15);
        break;
      case 'gem':
        [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, i * 0.05, 0.16, 'triangle', 0.3));
        break;
      case 'jump':
        this.tone(330, 0, 0.16, 'sine', 0.35, 660);
        break;
      case 'powerup':
        [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, i * 0.06, 0.18, 'triangle', 0.3));
        break;
      case 'checkpoint':
        this.tone(659, 0, 0.15, 'triangle', 0.35);
        this.tone(988, 0.12, 0.25, 'triangle', 0.35);
        break;
      case 'bump':
        this.tone(300, 0, 0.22, 'sine', 0.4, 150);
        break;
      case 'click':
        this.tone(660, 0, 0.06, 'sine', 0.25);
        break;
      case 'complete':
        [523, 659, 784, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.12, 0.28, 'triangle', 0.35));
        break;
      case 'oops':
        this.tone(440, 0, 0.25, 'sine', 0.3, 330);
        this.tone(330, 0.22, 0.35, 'sine', 0.3, 262);
        break;
      default:
        break;
    }
  }
}
