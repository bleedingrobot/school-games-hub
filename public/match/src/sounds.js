// Games Hub sounds (the original Musical Match Saga has none): short notes made in the browser, no sound files. Inside
// the hub they follow the hub's sound switch (HUB.muted); on its own they are on. One AudioContext, woken by the first tap
// (iPads start it suspended).
import { HUB } from './hub.js';

let ctx = null;

function audio() {
  if (HUB.muted) {return null;}
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {return null;}
    try {
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') {ctx.resume().catch(() => {});}
  return ctx;
}

// Wake the sound on the first tap or key, so the first match is heard on iPads.
const wake = () => { if (!HUB.muted) {audio();} };
window.addEventListener('pointerdown', wake, { once: true, capture: true });
window.addEventListener('keydown', wake, { once: true, capture: true });

// C major pentatonic, so any run of notes sounds happy together.
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];

function note(freq, at, length, { type = 'triangle', volume = 0.18 } = {}) {
  const a = audio();
  if (!a) {return;}
  const t = a.currentTime + at;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

/** A soft tick when two instruments swap. */
export function playSwap() {
  note(392, 0, 0.08, { type: 'sine', volume: 0.08 });
}

/** A swap that made no match and slides back. */
export function playNope() {
  note(220, 0, 0.12, { type: 'sine', volume: 0.08 });
  note(196, 0.09, 0.14, { type: 'sine', volume: 0.08 });
}

/** One wave of matches popping; each chain step goes a note higher. */
export function playPop(chain = 1) {
  const i = Math.min(SCALE.length - 2, Math.max(0, chain - 1) * 2);
  note(SCALE[i], 0, 0.16);
  note(SCALE[i + 1], 0.05, 0.18, { volume: 0.12 });
}

/** A combo: a quick run up the scale, longer for bigger combos. */
export function playCombo(level = 2) {
  const n = Math.min(6, Math.max(3, level + 1));
  for (let k = 0; k < n; k++) {note(SCALE[Math.min(SCALE.length - 1, k + 2)], k * 0.06, 0.2, { volume: 0.14 });}
}

/** A special note going off (line clear or clear all). */
export function playSpecial() {
  note(1046.5, 0, 0.25, { type: 'square', volume: 0.06 });
  note(1567.98, 0.08, 0.3, { type: 'triangle', volume: 0.12 });
}

/** Level complete: a little fanfare. */
export function playWin() {
  [0, 2, 4, 5].forEach((k, j) => note(SCALE[k], j * 0.12, 0.3, { volume: 0.16 }));
  note(SCALE[5], 0.5, 0.6, { volume: 0.18 });
}

/** Out of moves or time. */
export function playLose() {
  note(392, 0, 0.25, { type: 'sine', volume: 0.12 });
  note(330, 0.2, 0.3, { type: 'sine', volume: 0.12 });
  note(262, 0.42, 0.45, { type: 'sine', volume: 0.12 });
}
