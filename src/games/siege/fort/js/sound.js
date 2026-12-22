/** Every sound but the theme is made here as it's needed; the theme (../music/theme.mp3) is our own track. */
import { hiss, makeNoise, tone } from './core/synth.js';

const THEME = Object.values(import.meta.glob('../music/theme.mp3', { eager: true, query: '?url', import: 'default' }))[0];
const TUNES = {
  won: [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32], [1319, 0.46]],
  lost: [[392, 0], [330, 0.18], [262, 0.36]],
  in: [[660, 0], [990, 0.06]],
  gold: [[784, 0], [1047, 0.06], [1319, 0.12]],
  tick: [[988, 0]],
  ready: [[659, 0], [784, 0.09], [988, 0.18]],
  power: [[880, 0], [1175, 0.08]],
  pickup: [[660, 0], [880, 0.06], [1175, 0.12]],
  super: [[523, 0], [784, 0.07], [1047, 0.14], [1568, 0.21]],
  tap: [[660, 0]],
};

export class Sound {
  on = true;
  asleep = false;
  quiet = 0.16;
  tapped = false;
  #audio = null; #out = null; #noise = null; #voices = 0; #last = {};

  constructor() {
    if (!THEME) return;
    this.theme = new Audio(THEME);
    this.theme.loop = true;
    this.theme.preload = 'none';
  }
  #ready() {
    if (!this.on) return;
    try {
      if (!this.#audio) {
        const audio = new (globalThis.AudioContext || globalThis.webkitAudioContext)();
        const limiter = audio.createDynamicsCompressor(), master = audio.createGain();
        limiter.threshold.value = -12;
        master.gain.value = 0.75;
        master.connect(limiter).connect(audio.destination);
        this.#audio = audio; this.#out = master; this.#noise = makeNoise(audio);
      }
      if (this.#audio.state === 'suspended') void this.#audio.resume();
    } catch { /* no sound here */ }
  }
  /** One sound, if there's room: `gap` keeps the same one from piling up. */
  #play(name, length, make, gap = 0.05) {
    const audio = this.#audio;
    if (!this.on || this.asleep || !audio || audio.state !== 'running' || this.#voices > 14) return;
    const at = audio.currentTime + 0.005;
    if (at - (this.#last[name] ?? -1) < gap) return;
    this.#last[name] = at;
    this.#voices++;
    setTimeout(() => { this.#voices--; }, length * 1000 + 60);
    make(audio, this.#out, at);
  }
  tune(name) {
    const notes = TUNES[name];
    if (notes) this.#play(name, notes.at(-1)[1] + 0.2, (a, o, at) => { for (const [f, t] of notes) tone(a, o, at + t, { type: 'triangle', from: f, length: 0.17, volume: 0.13 }); });
  }
  throw(charge = 0.5) { this.#play('throw', 0.2, (a, o, at) => hiss(a, o, at, this.#noise, { from: 500 + charge * 500, to: 1900, length: 0.17, volume: 0.1 })); }
  puff(big) { this.#play('puff', 0.3, (a, o, at) => { hiss(a, o, at, this.#noise, { filter: 'lowpass', from: big ? 700 : 1300, to: 240, length: big ? 0.3 : 0.16, volume: big ? 0.4 : 0.16 }); }); }
  wall() { this.#play('wall', 0.2, (a, o, at) => { tone(a, o, at, { type: 'triangle', from: 190 + Math.random() * 40, to: 90, length: 0.12, volume: 0.24 }); hiss(a, o, at, this.#noise, { from: 1500, to: 600, length: 0.13, volume: 0.2 }); }); }
  broke() { this.#play('broke', 0.6, (a, o, at) => { for (let i = 0; i < 4; i++) tone(a, o, at + i * 0.07, { type: 'triangle', from: 210 - i * 30, to: 70, length: 0.16, volume: 0.22 }); hiss(a, o, at, this.#noise, { filter: 'lowpass', from: 1700, to: 200, length: 0.5, volume: 0.36 }); }); }
  splat() { this.#play('splat', 0.3, (a, o, at) => { tone(a, o, at, { from: 520, to: 160, length: 0.17, volume: 0.18 }); hiss(a, o, at, this.#noise, { from: 2100, to: 500, length: 0.2, volume: 0.24 }); }); }
  dizzy() { this.#play('dizzy', 0.5, (a, o, at) => { for (let i = 0; i < 4; i++) tone(a, o, at + i * 0.08, { from: 900 - i * 110, to: 700 - i * 110, length: 0.09, volume: 0.1 }); }); }
  thump() { this.#play('thump', 0.5, (a, o, at) => { tone(a, o, at, { from: 120, to: 40, length: 0.4, volume: 0.5 }); hiss(a, o, at, this.#noise, { filter: 'lowpass', from: 500, to: 90, length: 0.4, volume: 0.4 }); }); }
  grab() { this.#play('grab', 0.4, (a, o, at) => tone(a, o, at, { type: 'triangle', from: 170, to: 420, length: 0.34, volume: 0.2 })); }

  set(on) { this.on = on; if (on && this.tapped) this.#ready(); this.music(); }
  wake() { this.tapped = true; this.#ready(); this.music(); }
  sleep(on) { this.asleep = on; this.music(); }
  /** The theme plays quietly under everything, once something has been tapped. */
  music() {
    if (!this.theme) return;
    this.theme.volume = this.quiet;
    if (this.on && this.tapped && !this.asleep) this.theme.play().catch(() => {});
    else this.theme.pause();
  }
}
