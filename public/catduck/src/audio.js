// Synthesised sounds, all WebAudio, no audio files: every effect is a
// small oscillator or filtered-noise envelope, so the game ships no assets
// and stays silent until the player first interacts with the page.

let ctx = null;
let master = null;
let muted = false;

/** Games Hub: the hub's sound switch mutes every effect. */
export function setMuted(on) {
  muted = !!on;
}

function ensure() {
  if (ctx) return true;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
    return true;
  } catch {
    return false;
  }
}

/** Unlock audio on the first user gesture; call from input handlers. */
export function unlockAudio() {
  if (!ensure()) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}

/** One oscillator note with an exponential decay. */
function tone(freqFrom, freqTo, dur, type, vol) {
  if (!ensure()) return;
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freqFrom, t0);
    if (freqTo !== freqFrom) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.5, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // Audio is decoration; never break the game over it.
  }
}

/** A short burst of filtered noise (whooshes and clicks). */
function noise(dur, freqFrom, freqTo, vol) {
  if (!ensure()) return;
  try {
    const t0 = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freqFrom, t0);
    if (freqTo !== freqFrom) filter.frequency.exponentialRampToValueAtTime(freqTo, t0 + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.3, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  } catch {
    // Audio is decoration; never break the game over it.
  }
}

/** Play one named effect. Unknown names are ignored. */
export function playSound(name) {
  if (muted) return;
  if (!ctx) return;
  switch (name) {
    case 'flip':
      tone(220, 180, 0.05, 'square', 0.25);
      break;
    case 'bumper':
      tone(320, 70, 0.16, 'sine', 0.6);
      noise(0.08, 900, 300, 0.15);
      break;
    case 'sling':
      tone(180, 120, 0.07, 'square', 0.3);
      break;
    case 'target':
      tone(880, 880, 0.09, 'sine', 0.45);
      tone(1320, 1320, 0.12, 'sine', 0.25);
      break;
    case 'rollover':
      tone(660, 990, 0.1, 'sine', 0.4);
      break;
    case 'ramp':
      noise(0.45, 400, 2400, 0.3);
      tone(300, 900, 0.4, 'sine', 0.2);
      break;
    case 'ramp-done':
      tone(523, 523, 0.1, 'sine', 0.4);
      tone(784, 784, 0.16, 'sine', 0.4);
      break;
    case 'launch':
      tone(120, 620, 0.35, 'sawtooth', 0.2);
      noise(0.25, 300, 1800, 0.15);
      break;
    case 'drain':
      tone(400, 90, 0.5, 'sine', 0.5);
      break;
    case 'fanfare':
      [523, 659, 784, 1047].forEach((f, i) => {
        setTimeout(() => tone(f, f, 0.18, 'sine', 0.4), i * 90);
      });
      break;
    case 'gameover':
      [392, 330, 262, 196].forEach((f, i) => {
        setTimeout(() => tone(f, f, 0.25, 'sine', 0.35), i * 140);
      });
      break;
    case 'click':
      tone(700, 700, 0.04, 'square', 0.2);
      break;
    default:
      break;
  }
}
