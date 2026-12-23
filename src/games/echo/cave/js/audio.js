/** Squeaks, bells and footsteps are made here, with a real cave echo; the two music loops and Bella's calls are files. */
let ctx = null, out, on = true, hushed = false, want = null, voice = null;
const tracks = {};

export function wake() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  out = ctx.createGain(); out.gain.value = on ? 0.7 : 0; out.connect(ctx.destination);
  const delay = ctx.createDelay(1), back = ctx.createGain(), soft = ctx.createBiquadFilter();
  delay.delayTime.value = 0.23; back.gain.value = 0.38; soft.type = 'lowpass'; soft.frequency.value = 2200;
  out.connect(delay); delay.connect(soft); soft.connect(back); back.connect(delay); back.connect(ctx.destination);
  music(want);
}
function tone(f, len, type = 'sine', vol = 0.12, to = 0, wait = 0) {
  const t = ctx.currentTime + wait, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
}
const chord = (list, len, gap, type = 'triangle', vol = 0.11) => list.forEach((f, i) => tone(f, len, type, vol, 0, i * gap));
const S = {
  bell() { tone(988, 1.3, 'sine', 0.11); tone(2480, 0.5, 'sine', 0.03); },
  hum(n) { tone([523, 659, 784, 988][n % 4], 1.7, 'sine', 0.08); },
  worms() { chord([1500, 1900, 2300], 0.4, 0.06, 'sine', 0.02); },
  puff() { tone(240, 0.5, 'triangle', 0.14, 70); },
  stir() { tone(150, 0.35, 'triangle', 0.15, 210); },
  sniff() { tone(190, 0.16, 'triangle', 0.08, 150); tone(200, 0.16, 'triangle', 0.08, 155, 0.24); },
  step(v) { tone(85, 0.12, 'sine', 0.2 * v, 50); },
  snore(v) { tone(75, 0.9, 'triangle', 0.16 * v, 115); tone(420, 0.5, 'sine', 0.02 * v, 300, 1); },
  drip(v) { tone(900, 0.12, 'sine', 0.09 * v, 1500); },
  splash() { tone(700, 0.18, 'sine', 0.1, 220); tone(1200, 0.1, 'triangle', 0.03, 500, 0.05); },
  pup() { chord([1320, 1760, 2093], 0.14, 0.09, 'sine', 0.07); },
  gem() { chord([784, 988, 1319, 1568], 0.35, 0.07); },
  door() { tone(70, 1, 'sawtooth', 0.05, 45); chord([523, 659, 784, 1047], 0.6, 0.12); },
  hug() { tone(260, 0.5, 'triangle', 0.13, 390); },
  won() { chord([523, 659, 784, 1047], 0.32, 0.1); },
  glow() { chord([392, 523, 659, 784, 1047], 0.5, 0.07, 'sine', 0.1); },
  fanfare() { chord([523, 523, 523, 659, 784, 1047], 0.42, 0.12, 'triangle', 0.13); },
  out() { chord([392, 349, 311, 262], 0.42, 0.18); },
  click() { tone(700, 0.06, 'triangle', 0.07); },
  buy() { chord([660, 990, 1320], 0.14, 0.06); },
};
/** `v`: how loud (0 to 1) or which note. */
export const sfx = (n, v = 1) => { if (ctx && on && !hushed && S[n] && v !== null) S[n](v); };
/** Pip's own squeak (things.js, SQUEAKS), lower and longer when it is big. */
export function chirp(q, power) {
  if (!ctx || !on || hushed) return;
  const [a, b, type] = q.voice, k = 1 - power * 0.35, len = 0.11 + power * 0.13, vol = (type === 'square' ? 0.03 : 0.1) + power * (type === 'square' ? 0.02 : 0.07);
  if (q.trill) for (let i = 0; i < 4; i++) tone((i % 2 ? b : a) * k, 0.07, type, vol, 0, i * 0.055);
  else tone(a * k, len, type, vol, b * k);
}
export function music(name) {
  want = name;
  for (const k in tracks) if (k !== name || !on || hushed) tracks[k].pause();
  if (!name || !on || hushed || !ctx) return;
  const p = tracks[name] || (tracks[name] = Object.assign(new Audio(`music/${name}.mp3`), { loop: true, volume: 0.3 }));
  if (p.paused) p.play().catch(() => {});
}
/** Quiet while a question or another page is over the game. */
export function hush(v) { hushed = v; music(want); }
export function setOn(v) { on = v; if (out) out.gain.value = v ? 0.7 : 0; if (!v && voice) voice.pause(); music(want); }
export const isOn = () => on;
/** Bella's calls: recorded clips (src/games/echo/words.ts, CALLS). */
export function say(words) {
  if (!on || hushed || !ctx) return;
  const slug = words.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (voice) voice.pause();
  voice = new Audio(`../voice/echo/${slug}.mp3`);
  voice.play().catch(() => {});
}
