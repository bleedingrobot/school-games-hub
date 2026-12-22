/**
 * Everything you hear: the beam's hum, the jingles and thuds are made as they are needed, after Hover to Abduct (IsaacSuo, MIT); the songs in
 * music/ are ours. Read-aloud lines go to the hub (main.js), which says them in its own voice.
 */
const songs = import.meta.glob('../music/*.mp3', { eager: true, query: '?url', import: 'default' });
let ctx = null, master, music, hum, on = true, wantMusic = true, wanted = '', playing = null;
const bank = new Map();
const LOUD = 0.34;

export function initAudio() {
  if (ctx) return;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  try { ctx = new C(); } catch { return; }
  const limit = ctx.createDynamicsCompressor(); limit.connect(ctx.destination);
  master = ctx.createGain(); master.gain.value = on ? 0.75 : 0; master.connect(limit);
  music = ctx.createGain(); music.gain.value = wantMusic ? LOUD : 0; music.connect(master);
  hum = ctx.createGain(); hum.gain.value = 0;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; f.connect(hum); hum.connect(master);
  for (const [hz, type] of [[82, 'sawtooth'], [82.9, 'sawtooth'], [164.5, 'sine']]) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = hz; o.connect(f); o.start(); }
  const w = ctx.createOscillator(), d = ctx.createGain(); w.frequency.value = 3.2; d.gain.value = 90; w.connect(d); d.connect(f.frequency); w.start();
  if (wanted) playSong(wanted);
}
export function setMuted(m) { on = !m; if (ctx) master.gain.setTargetAtTime(m ? 0 : 0.75, ctx.currentTime, 0.05); }
export function setMusic(v) { wantMusic = v; if (ctx) { music.gain.setTargetAtTime(v ? LOUD : 0, ctx.currentTime, 0.05); if (v && wanted && !playing) playSong(wanted); } }
/** Everything stops while a question is up or the tab is hidden. */
export function sleep(v) { if (ctx) void (v ? ctx.suspend() : ctx.resume()).catch(() => {}); }

/** 'menu', 'day', 'night' or 'boss', round and round. */
export function playSong(name) {
  wanted = name;
  if (!ctx || !wantMusic || playing?.name === name) return;
  if (playing) { const old = playing; old.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.25); setTimeout(() => old.src.stop(), 1200); playing = null; }
  const url = songs[`../music/saucer-${name}.mp3`];
  if (!url) return;
  if (!bank.has(name)) bank.set(name, fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => null));
  void bank.get(name).then((buffer) => {
    if (!buffer || wanted !== name || playing?.name === name) return;
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = buffer; src.loop = true; gain.gain.setValueAtTime(0, ctx.currentTime); gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.8);
    src.connect(gain); gain.connect(music); src.start();
    playing = { name, src, gain };
  });
}

function tone(hz, start, dur, { type = 'triangle', gain = 0.16, slide = 0 } = {}) {
  const t = ctx.currentTime + start, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(hz, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, hz * slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
let hiss = null;
function noise(dur, gain, cutoff) {
  if (!hiss) { hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
  s.buffer = hiss; f.type = 'lowpass'; f.frequency.value = cutoff; g.gain.setValueAtTime(gain, t); g.gain.linearRampToValueAtTime(0, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.3, dur);
}
// Any two notes of this scale sound fine together.
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26], note = (n) => 392 * 2 ** (SCALE[Math.min(n, SCALE.length - 1)] / 12);
const run = (steps, gap, dur, o, k = 1) => steps.forEach((s, i) => tone(note(s) * k, gap * i, dur, o));
const SOUNDS = {
  tick: () => tone(1000, 0, 0.08, { type: 'square', gain: 0.05 }),
  nibble: () => tone(1400 + Math.random() * 500, 0, 0.05, { type: 'sine', gain: 0.018 }),
  bulk: () => run([0, 2, 4, 5, 7], 0.06, 0.2, { type: 'square', gain: 0.06 }),
  drop: () => tone(620, 0, 0.5, { type: 'sawtooth', gain: 0.07, slide: 0.18 }),
  quack: () => { tone(620, 0, 0.1, { type: 'sawtooth', gain: 0.06, slide: 0.55 }); tone(560, 0.13, 0.13, { type: 'sawtooth', gain: 0.06, slide: 0.5 }); },
  count: () => tone(440, 0, 0.18, { type: 'square', gain: 0.06 }),
  go: () => { tone(880, 0, 0.45, { type: 'square', gain: 0.06 }); tone(1320, 0.05, 0.4, { gain: 0.08 }); },
  zap: () => { tone(900, 0, 0.35, { type: 'square', gain: 0.07, slide: 0.15 }); noise(0.3, 0.2, 2400); },
  bump: () => { tone(140, 0, 0.3, { type: 'sine', gain: 0.4, slide: 0.4 }); tone(520, 0, 0.12, { type: 'square', gain: 0.05, slide: 0.6 }); },
  power: () => tone(220, 0, 0.8, { type: 'sawtooth', gain: 0.08, slide: 5 }),
  ui: () => tone(660, 0, 0.07, { gain: 0.08 }),
  buy: () => run([3, 5, 7, 9], 0.07, 0.22, { gain: 0.12 }),
  met: () => run([0, 2, 4, 5, 7, 9], 0.08, 0.25, { gain: 0.13 }),
  win: () => run([0, 2, 3, 4, 5, 7, 8, 10], 0.11, 0.3, { gain: 0.15 }),
  lose: () => run([5, 4, 2, 0], 0.18, 0.35, { gain: 0.1 }, 0.5),
};
export function sfx(name) { if (ctx && ctx.state === 'running') SOUNDS[name]?.(); }
export function setHum(level) { if (ctx) hum.gain.setTargetAtTime(level * 0.075, ctx.currentTime, 0.05); }
/** Every snatch gets a tune; the bigger the thing, the longer it is. */
export function grab(value, mult) {
  if (!ctx || ctx.state !== 'running') return;
  const n = value >= 2000 ? 9 : value >= 800 ? 7 : value >= 400 ? 5 : value >= 150 ? 3 : value >= 80 ? 2 : 1, base = Math.min(mult - 1, 4);
  for (let i = 0; i < n; i++) { const s = base + (i % 2 ? i + 1 : i); tone(note(s), i * 0.075, i === n - 1 ? 0.38 : 0.13, { gain: 0.14 }); if (n >= 5) tone(note(s) / 2, i * 0.075, 0.12, { type: 'square', gain: 0.03 }); }
}
export function thud(w) { if (ctx && ctx.state === 'running') { tone(95, 0, 0.3 + w * 0.3, { type: 'sine', gain: 0.2 + w * 0.2, slide: 0.45 }); noise(0.14 + w * 0.2, 0.12 + w * 0.2, 500 + w * 500); } }
