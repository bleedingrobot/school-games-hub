/** Steps, chimes and whooshes are made here; the two music loops and Bella's calls are files. */
let ctx = null, out, on = true, hushed = false, want = null, voice = null, whir, whirGain;
const tracks = {};

export function wake() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  out = ctx.createGain(); out.gain.value = on ? 0.6 : 0; out.connect(ctx.destination);
  whir = ctx.createOscillator(); whir.type = 'triangle'; whir.frequency.value = 160;
  whirGain = ctx.createGain(); whirGain.gain.value = 0;
  whir.connect(whirGain); whirGain.connect(out); whir.start();
  music(want);
}
/** A soft hum while a lamp slides; it climbs as the shadows grow. */
export function slide(speed, near) {
  if (!ctx) return;
  whirGain.gain.setTargetAtTime(hushed ? 0 : Math.min(0.035, speed * 0.005), ctx.currentTime, 0.06);
  whir.frequency.setTargetAtTime(130 + near * 220, ctx.currentTime, 0.05);
}
function tone(f, len, type = 'sine', vol = 0.12, to = 0, wait = 0) {
  const t = ctx.currentTime + wait, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
}
const chord = (list, len, gap, type = 'triangle', vol = 0.11) => list.forEach((f, i) => tone(f, len, type, vol, 0, i * gap));
const S = {
  jump() { tone(330, 0.14, 'triangle', 0.09, 560); },
  land() { tone(130, 0.08, 'sine', 0.1, 80); },
  step() { tone(900 + Math.random() * 200, 0.03, 'triangle', 0.018); },
  star() { chord([784, 988, 1319, 1568], 0.35, 0.07); },
  key() { chord([1047, 1319, 1047, 1568], 0.16, 0.07); },
  chalk() { chord([523, 659, 784, 1047, 1319, 1568], 0.5, 0.09); },
  won() { chord([523, 659, 784, 1047], 0.32, 0.1); },
  lost() { tone(420, 0.35, 'triangle', 0.1, 140); },
  moon() { chord([392, 523, 659, 784, 1047], 0.5, 0.07, 'sine', 0.12); },
  fanfare() { chord([523, 523, 523, 659, 784, 1047], 0.42, 0.12, 'triangle', 0.13); },
  out() { chord([392, 349, 311, 262], 0.42, 0.18); },
  click() { tone(700, 0.06, 'triangle', 0.07); },
  buy() { chord([660, 990, 1320], 0.14, 0.06); },
  low() { tone(740, 0.1, 'square', 0.03); },
};
export const sfx = (n) => { if (ctx && on && !hushed && S[n]) S[n](); };

export function music(name) {
  want = name;
  for (const k in tracks) if (k !== name || !on || hushed) tracks[k].pause();
  if (!name || !on || hushed || !ctx) return;
  const p = tracks[name] || (tracks[name] = Object.assign(new Audio(`music/${name}.mp3`), { loop: true, volume: 0.3 }));
  if (p.paused) p.play().catch(() => {});
}
/** Quiet while a question or another page is over the game. */
export function hush(v) { hushed = v; if (v && ctx) whirGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05); music(want); }
export function setOn(v) { on = v; if (out) out.gain.value = v ? 0.6 : 0; if (!v && voice) voice.pause(); music(want); }
export const isOn = () => on;
/** Bella's calls: recorded clips (src/games/shadow/words.ts, CALLS). */
export function say(words) {
  if (!on || hushed || !ctx) return;
  const slug = words.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (voice) voice.pause();
  voice = new Audio(`../voice/shadow/${slug}.mp3`);
  voice.play().catch(() => {});
}
