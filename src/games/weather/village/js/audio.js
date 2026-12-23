/** Rain, wind, chimes and pops are made here; the two music loops and Bella's calls are files. */
let ctx = null, out, on = true, hushed = false, want = null, voice = null, tink = 0;
const tracks = {}, noise = {};

export function wake() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  out = ctx.createGain(); out.gain.value = on ? 0.7 : 0; out.connect(ctx.destination);
  const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  for (const [k, type, f] of [['rain', 'highpass', 1900], ['wind', 'bandpass', 420]]) {
    const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; s.loop = true; q.type = type; q.frequency.value = f; g.gain.value = 0;
    s.connect(q); q.connect(g); g.connect(out); s.start(); noise[k] = { g, q };
  }
  music(want);
}
/** The hiss of rain, the whoosh of wind and the tinkle of snow, while they fall. */
export function weather(power, now, dt) {
  if (!ctx) return;
  const t = ctx.currentTime, p = hushed ? null : power;
  noise.rain.g.gain.setTargetAtTime(p === 'rain' ? 0.045 : 0, t, 0.06);
  noise.wind.g.gain.setTargetAtTime(p === 'wind' ? 0.24 : 0, t, 0.09);
  noise.wind.q.frequency.setTargetAtTime(420 + Math.sin(now * 5) * 140, t, 0.1);
  tink -= dt;
  if (p === 'frost' && tink < 0) { tink = 0.11; tone([1319, 1568, 1760, 2093, 2349][Math.floor(Math.random() * 5)], 0.25, 'sine', 0.03); }
}
function tone(f, len, type = 'sine', vol = 0.12, to = 0, wait = 0) {
  if (!on) return;
  const t = ctx.currentTime + wait, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
}
const chord = (list, len, gap, type = 'triangle', vol = 0.1) => list.forEach((f, i) => tone(f, len, type, vol, 0, i * gap));
const S = {
  wish() { tone(520, 0.1, 'sine', 0.07, 700); },
  happy() { chord([523, 659, 784], 0.22, 0.08); },
  quick() { chord([523, 659, 784, 1047], 0.22, 0.08); },
  gold() { chord([784, 988, 1175, 1568, 1976], 0.3, 0.07); },
  cross() { tone(210, 0.4, 'triangle', 0.13, 95); },
  in() { tone(660, 0.12, 'triangle', 0.09, 990); },
  full() { tone(420, 0.15, 'sine', 0.09, 840); },
  zap() { tone(1500, 0.16, 'square', 0.05, 90); tone(90, 0.5, 'triangle', 0.16, 45, 0.05); },
  grumbo() { chord([147, 139, 131], 0.4, 0.2, 'triangle', 0.14); },
  shoo() { chord([392, 523, 784], 0.2, 0.06, 'sine', 0.12); },
  rush() { chord([784, 784, 1047], 0.12, 0.1); },
  critter() { chord([784, 988, 1319, 1568, 1976], 0.4, 0.08); },
  rainbow() { chord([523, 587, 659, 784, 880, 1047], 0.5, 0.08, 'sine', 0.11); },
  fanfare() { chord([523, 523, 523, 659, 784, 1047], 0.42, 0.12, 'triangle', 0.12); },
  out() { chord([392, 349, 311, 262], 0.42, 0.18); },
  click() { tone(700, 0.06, 'triangle', 0.07); },
  buy() { chord([660, 990, 1320], 0.14, 0.06); },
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
export function hush(v) { hushed = v; if (v) weather(null, 0, 0); music(want); }
export function setOn(v) { on = v; if (out) out.gain.value = v ? 0.7 : 0; if (!v && voice) voice.pause(); music(want); }
export const isOn = () => on;
/** Bella's calls: recorded clips (src/games/weather/words.ts, CALLS). */
export function say(words) {
  if (!on || hushed || !ctx) return;
  const slug = words.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (voice) voice.pause();
  voice = new Audio(`../voice/weather/${slug}.mp3`);
  voice.play().catch(() => {});
}
