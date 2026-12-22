/** Everything you hear: two songs (engine/music, made for this game) and sounds made in code. Voices go to the hub (main.js). */
const songs = import.meta.glob('../music/*.mp3', { eager: true, query: '?url', import: 'default' });
let ctx = null, master, sfxBus, noiseBuf, hum = null, on = true, music = true, asleep = false, tune = null, wanted = '';

export function initAudio() {
  if (ctx) return;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  try { ctx = new C(); } catch { return; }
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3;
  master = ctx.createGain(); master.gain.value = on ? 0.9 : 0; master.connect(comp); comp.connect(ctx.destination);
  sfxBus = ctx.createGain(); sfxBus.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  playTune();
}
function playTune() {
  const play = on && music && !asleep && ctx && wanted;
  if (!play) { tune?.pause(); return; }
  const src = songs[`../music/${wanted}.mp3`];
  if (!src) return;
  if (!tune || tune.dataset.song !== wanted) { tune?.pause(); tune = new Audio(src); tune.loop = true; tune.volume = wanted === 'race' ? 0.3 : 0.26; tune.dataset.song = wanted; }
  void tune.play().catch(() => {});
}
/** 'race' or 'forge' (the menus and the drawing board). */
export function playSong(id) { wanted = id; playTune(); }
export function setMuted(m) { on = !m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.05); playTune(); }
export function setMusic(v) { music = v; playTune(); }
/** Everything stops while a question is up or the tab is hidden. */
export function sleep(v) { asleep = v; if (ctx) void (v ? ctx.suspend() : ctx.resume()).catch(() => {}); playTune(); }

function noise(t, type, freq, q, gain, decay, f1) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf;
  f.type = type; f.frequency.setValueAtTime(freq, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + decay); f.Q.value = q;
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + decay);
  s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t, Math.random()); s.stop(t + decay + 0.03);
}
function tone(t, type, f0, f1, gain, decay) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + decay);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + decay);
  o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + decay + 0.03);
}
const notes = (t, list, gap, type, gain, decay) => list.forEach((f, i) => tone(t + i * gap, type, f, f, gain, decay));
const SOUNDS = {
  ui: (t) => tone(t, 'triangle', 900, 1200, 0.1, 0.06), beep: (t) => tone(t, 'square', 660, 660, 0.12, 0.22), go: (t) => { tone(t, 'square', 1320, 1320, 0.14, 0.6); tone(t, 'square', 990, 990, 0.1, 0.6); },
  boost: (t) => { noise(t, 'highpass', 600, 0.8, 0.35, 0.8, 3000); tone(t, 'sawtooth', 110, 330, 0.1, 0.6); }, pad: (t) => { noise(t, 'bandpass', 900, 0.9, 0.35, 0.5, 3400); tone(t, 'triangle', 440, 1320, 0.16, 0.3); },
  ring: (t) => notes(t, [1175, 1568], 0.05, 'sine', 0.14, 0.2), spark: (t) => notes(t, [1568, 2093], 0.04, 'triangle', 0.12, 0.13), wall: (t) => { noise(t, 'lowpass', 700, 0.8, 0.5, 0.2); tone(t, 'sine', 120, 50, 0.4, 0.16); },
  bump: (t) => { noise(t, 'bandpass', 700, 1, 0.4, 0.12); tone(t, 'sine', 160, 70, 0.35, 0.14); }, land: (t) => { noise(t, 'lowpass', 300, 0.8, 0.5, 0.2); tone(t, 'sine', 90, 45, 0.45, 0.2); }, jump: (t) => noise(t, 'bandpass', 500, 0.7, 0.35, 0.9, 1800),
  out: (t) => { noise(t, 'lowpass', 1500, 0.8, 0.7, 0.9, 140); tone(t, 'sawtooth', 420, 60, 0.16, 0.9); }, trap: (t) => tone(t, 'sine', 700, 180, 0.3, 0.4), lap: (t) => notes(t, [784, 988, 1175], 0.07, 'triangle', 0.16, 0.2),
  buy: (t) => notes(t, [660, 990, 1320], 0.06, 'square', 0.09, 0.12), place: (t) => notes(t, [520, 780], 0.05, 'triangle', 0.14, 0.12), pop: (t) => { noise(t, 'lowpass', 1500, 0.8, 0.25, 0.7, 200); },
  forge: (t) => { for (let k = 0; k < 4; k++) { noise(t + k * 0.28, 'bandpass', 2400, 2, 0.4, 0.18); tone(t + k * 0.28, 'square', 1200 + k * 160, 1200 + k * 160, 0.08, 0.3); } },
};
const last = {};
export function sfx(name) {
  if (!ctx || !on || asleep) return;
  const t = ctx.currentTime;
  if (t - (last[name] ?? -1) < 0.05) return;
  last[name] = t; SOUNDS[name]?.(t);
}

export function engineOn() {
  if (!ctx || hum) return;
  const a = ctx.createOscillator(), b = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), n = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain();
  a.type = 'sawtooth'; b.type = 'triangle'; f.type = 'lowpass'; f.Q.value = 2; g.gain.value = 0; n.buffer = noiseBuf; n.loop = true; nf.type = 'bandpass'; nf.Q.value = 0.7; ng.gain.value = 0;
  a.connect(f); b.connect(f); f.connect(g); g.connect(sfxBus); n.connect(nf); nf.connect(ng); ng.connect(sfxBus); a.start(); b.start(); n.start();
  hum = { a, b, f, g, n, nf, ng };
}
export function engineSet(v, go) {
  if (!hum) return;
  const t = ctx.currentTime, fr = 70 + v * 1.5 + (go ? 60 : 0), set = (p, x) => p.setTargetAtTime(x, t, 0.08);
  set(hum.a.frequency, fr); set(hum.b.frequency, fr * 1.51); set(hum.f.frequency, 220 + v * 7 + (go ? 700 : 0)); set(hum.g.gain, 0.035 + (go ? 0.02 : 0)); set(hum.nf.frequency, 400 + v * 14); set(hum.ng.gain, 0.02 + v * 0.0007);
}
export function engineOff() {
  if (!hum) return;
  const e = hum; hum = null;
  e.g.gain.setTargetAtTime(0, ctx.currentTime, 0.1); e.ng.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
  setTimeout(() => { for (const o of [e.a, e.b, e.n]) try { o.stop(); } catch { /* Already stopped. */ } }, 500);
}
