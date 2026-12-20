// Tiny WebAudio blips. The context is created on the first real gesture, which
// is the only time a browser will let it start.

let ctx = null;
let enabled = true;

export function unlock() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try { ctx = new AC(); } catch { ctx = null; }
}

export function setEnabled(v) { enabled = v; }
export function isEnabled() { return enabled; }

function tone({ freq, to = freq, dur = 0.12, type = 'sine', gain = 0.12, delay = 0 }) {
  if (!ctx || !enabled) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const putt = (p) => tone({ freq: 200 + p * 260, to: 90, dur: 0.13, type: 'triangle', gain: 0.10 + p * 0.06 });
export const bounce = (p) => tone({ freq: 130 + p * 90, to: 80, dur: 0.07, type: 'square', gain: Math.min(0.09, 0.02 + p * 0.0002) });
export const splash = () => { tone({ freq: 700, to: 180, dur: 0.28, type: 'sine', gain: 0.09 }); tone({ freq: 380, to: 120, dur: 0.34, type: 'triangle', gain: 0.06, delay: 0.02 }); };
export function sink() {
  tone({ freq: 523, dur: 0.14, type: 'sine', gain: 0.11 });
  tone({ freq: 659, dur: 0.14, type: 'sine', gain: 0.11, delay: 0.09 });
  tone({ freq: 784, dur: 0.28, type: 'sine', gain: 0.12, delay: 0.18 });
}
