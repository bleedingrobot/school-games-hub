/** Every sound but the theme comes from the crew's own sound.js; the theme (../music/theme.mp3) is our own track. */
import { TowerSound } from './crew/sound.js';
import { tone } from './crew/synth.js';

const THEME = Object.values(import.meta.glob('../music/theme.mp3', { eager: true, query: '?url', import: 'default' }))[0];
const TUNES = {
  won: [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32], [1319, 0.46]],
  lost: [[392, 0], [330, 0.18], [262, 0.36]],
  perfect: [[880, 0], [1319, 0.07]],
  in: [[523, 0], [784, 0.06]],
  wrong: [[196, 0], [165, 0.12]],
  tick: [[988, 0]],
  ready: [[659, 0], [784, 0.09], [988, 0.18]],
  shoo: [[1100, 0], [700, 0.07]],
  grab: [[500, 0], [900, 0.06], [600, 0.12]],
  whistle: [[2100, 0], [2300, 0.1], [2100, 0.2], [2300, 0.3], [2100, 0.4]],
  fire: [[240, 0], [420, 0.05]],
  tap: [[660, 0]],
};

export class Sound extends TowerSound {
  constructor() {
    super();
    this.asleep = false;
    this.quiet = 0.16;
    if (THEME) {
      this.theme = new Audio(THEME);
      this.theme.loop = true;
      this.theme.preload = 'none';
    }
  }
  tune(name) {
    const notes = TUNES[name];
    if (notes) this.playAt((audio, out, at) => {
      for (const [f, t] of notes) tone(audio, out, at + t, { type: 'triangle', from: f, length: 0.16, volume: 0.13 });
      return notes.at(-1)[1] + 0.2;
    });
  }
  set(on) { super.set(on); this.music(); }
  wake() { super.wake(); this.tapped = true; this.music(); }
  sleep(on) { this.asleep = on; this.music(); }
  /** The theme plays quietly under everything, once something has been tapped. */
  music() {
    if (!this.theme) return;
    this.theme.volume = this.quiet;
    if (this.on && this.tapped && !this.asleep) this.theme.play().catch(() => {});
    else this.theme.pause();
  }
}
