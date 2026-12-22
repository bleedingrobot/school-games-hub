/** The rotor, splashes and chimes are made here (from Ember Rescue by Fitri Wulandari, MIT); three music loops and Bella's calls are files. */
let ctx = null, out, rotorGain, rotorOsc, lfo, noiseBuf, on = true, hushed = false, want = null, voice = null;
const tracks = {}, last = {};

export function wake() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  out = ctx.createGain(); out.gain.value = on ? 0.55 : 0; out.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  rotorOsc = ctx.createOscillator(); rotorOsc.type = 'sawtooth'; rotorOsc.frequency.value = 52;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300;
  rotorGain = ctx.createGain(); rotorGain.gain.value = 0;
  const chop = ctx.createGain(); chop.gain.value = 0.6;
  lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 11;
  const depth = ctx.createGain(); depth.gain.value = 0.4;
  lfo.connect(depth); depth.connect(chop.gain);
  rotorOsc.connect(f); f.connect(chop); chop.connect(rotorGain); rotorGain.connect(out);
  rotorOsc.start(); lfo.start();
  music(want);
}
/** speed 0 to 1.6; -1 is off. */
export function rotor(speed) {
  if (!ctx) return;
  rotorGain.gain.setTargetAtTime(speed < 0 || hushed ? 0 : 0.085 + speed * 0.03, ctx.currentTime, 0.15);
  rotorOsc.frequency.setTargetAtTime(48 + Math.max(0, speed) * 16, ctx.currentTime, 0.2);
  lfo.frequency.setTargetAtTime(9.5 + Math.max(0, speed) * 3.5, ctx.currentTime, 0.2);
}
function tone(f, len, type = 'sine', vol = 0.12, slide = 0, wait = 0) {
  const t = ctx.currentTime + wait, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.linearRampToValueAtTime(Math.max(30, f + slide), t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
}
function noise(len, vol, freq, type = 'lowpass', slide = 0) {
  const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t); if (slide) f.frequency.linearRampToValueAtTime(Math.max(60, freq + slide), t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + len);
}
const chord = (list, len, gap, type = 'triangle', vol = 0.12) => list.forEach((f, i) => tone(f, len, type, vol, 0, i * gap));
let pitch = 0;
const S = {
  coin() { const now = ctx.currentTime; pitch = now - (last.c || 0) < 0.6 ? Math.min(9, pitch + 1) : 0; last.c = now; tone(880 * 1.0595 ** (pitch * 1.6), 0.13, 'triangle', 0.09); },
  spray() { if (ctx.currentTime - (last.s || 0) > 0.12) { last.s = ctx.currentTime; noise(0.16, 0.07, 2600, 'bandpass'); } },
  scooped() { noise(0.4, 0.16, 900, 'lowpass', 900); tone(330, 0.25, 'sine', 0.13, 330); },
  drop() { tone(620, 0.4, 'sine', 0.08, -420); },
  splash() { noise(0.6, 0.26, 2400, 'lowpass', -1900); },
  thud() { noise(0.18, 0.2, 500); tone(110, 0.18, 'square', 0.06, -50); },
  win() { chord([523, 659, 784, 1047], 0.3, 0.07); },
  winch() { tone(170, 1.1, 'sawtooth', 0.035, 60); },
  saved() { chord([659, 784, 988, 1319], 0.34, 0.08); },
  hoop() { chord([784, 1175], 0.22, 0.06); },
  drum() { chord([392, 523, 659], 0.2, 0.06, 'square', 0.05); },
  bump() { noise(0.4, 0.4, 900, 'lowpass', -700); tone(120, 0.35, 'sawtooth', 0.14, -70); },
  smash() { noise(0.3, 0.3, 1500, 'lowpass', -900); tone(300, 0.2, 'square', 0.05, 200); },
  missed() { tone(300, 0.3, 'triangle', 0.09, -110); },
  gust() { noise(1, 0.16, 500, 'bandpass', 900); },
  near() { tone(1200, 0.12, 'sine', 0.05, 500); },
  dry() { tone(190, 0.16, 'square', 0.05, -40); },
  hero() { chord([392, 523, 659, 784, 1047], 0.5, 0.07, 'sawtooth', 0.06); },
  fanfare() { chord([523, 523, 523, 659, 784, 1047], 0.42, 0.12, 'triangle', 0.13); },
  lost() { chord([392, 349, 311, 262], 0.42, 0.18, 'triangle', 0.11); },
  click() { tone(700, 0.06, 'triangle', 0.08); },
  buy() { chord([660, 990, 1320], 0.14, 0.06, 'triangle', 0.1); },
  low() { tone(740, 0.12, 'square', 0.045); tone(740, 0.12, 'square', 0.045, 0, 0.2); },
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
export function hush(v) { hushed = v; if (v && ctx) rotorGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05); music(want); }
export function setOn(v) { on = v; if (out) out.gain.value = v ? 0.55 : 0; if (!v && voice) voice.pause(); music(want); }
export const isOn = () => on;
/** Bella's calls: recorded clips (src/games/ember/words.ts, CALLS). */
export function say(words) {
  if (!on || hushed) return;
  const slug = words.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (voice) voice.pause();
  voice = new Audio(`../voice/ember/${slug}.mp3`);
  voice.play().catch(() => {});
}
