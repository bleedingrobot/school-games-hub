/**
 * Everything you hear: lasers, stomps and jingles are made as they are needed; the songs in music/ are ours. Read-aloud lines go to the hub
 * (main.js), which says them in its own voice.
 */
const songs = import.meta.glob('../music/*.mp3', { eager: true, query: '?url', import: 'default' });
let ctx = null, master, music, on = true, wantMusic = true, wanted = '', playing = null;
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
  const url = songs[`../music/stride-${name}.mp3`];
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
const thump = (w, soft = 1) => { tone(82, 0, 0.18 + w * 0.3, { type: 'sine', gain: (0.16 + w * 0.3) * soft, slide: 0.45 }); noise(0.1 + w * 0.2, (0.06 + w * 0.18) * soft, 380 + w * 500); };
const SOUNDS = {
  laser: () => { tone(1500 + Math.random() * 160, 0, 0.13, { type: 'square', gain: 0.032, slide: 0.22 }); tone(760, 0, 0.09, { type: 'sawtooth', gain: 0.022, slide: 0.3 }); },
  hit: () => tone(2300 + Math.random() * 500, 0, 0.045, { type: 'square', gain: 0.02 }),
  bounce: () => tone(1900, 0, 0.16, { type: 'sine', gain: 0.07, slide: 1.7 }),
  rocket: () => { noise(0.4, 0.13, 1700); tone(300, 0, 0.32, { type: 'sawtooth', gain: 0.035, slide: 2.4 }); },
  shot: () => tone(520, 0, 0.16, { type: 'sawtooth', gain: 0.022, slide: 0.35 }),
  aim: () => { tone(1250, 0, 0.09, { type: 'square', gain: 0.045 }); tone(1250, 0.16, 0.09, { type: 'square', gain: 0.045 }); },
  locked: () => { tone(1320, 0, 0.07, { type: 'square', gain: 0.05 }); tone(1760, 0.08, 0.12, { type: 'square', gain: 0.05 }); },
  empty: () => tone(180, 0, 0.1, { type: 'square', gain: 0.06 }),
  hot: () => { noise(1.1, 0.24, 5200); tone(420, 0, 0.5, { type: 'square', gain: 0.05, slide: 0.4 }); },
  ouch: () => { tone(170, 0, 0.22, { type: 'square', gain: 0.1, slide: 0.45 }); noise(0.16, 0.16, 1500); },
  pop: () => { tone(500, 0, 0.3, { type: 'sine', gain: 0.25, slide: 3 }); noise(0.2, 0.15, 5000); },
  warn: () => [0, 0.2, 0.4].forEach((t) => tone(720, t, 0.12, { type: 'square', gain: 0.07 })),
  spot: () => tone(880, 0, 0.12, { type: 'square', gain: 0.035, slide: 1.4 }),
  stomp: () => { tone(66, 0, 0.8, { type: 'sine', gain: 0.6, slide: 0.4 }); noise(0.7, 0.4, 700); },
  boss: () => { tone(110, 0, 0.9, { type: 'sawtooth', gain: 0.1, slide: 0.7 }); tone(165, 0.02, 0.9, { type: 'sawtooth', gain: 0.07, slide: 0.7 }); },
  pickup: () => run([2, 4, 6], 0.06, 0.16, { gain: 0.12 }),
  core: () => run([0, 3, 5, 8], 0.07, 0.24, { gain: 0.13 }),
  gold: () => run([3, 5, 7, 8, 10, 11], 0.07, 0.3, { gain: 0.14 }),
  step: () => run([0, 2, 4, 5], 0.09, 0.26, { gain: 0.13 }),
  power: () => { tone(110, 0, 0.9, { type: 'sawtooth', gain: 0.1, slide: 6 }); noise(0.6, 0.12, 3000); },
  ui: () => tone(660, 0, 0.07, { gain: 0.08 }),
  buy: () => run([3, 5, 7, 9], 0.07, 0.22, { gain: 0.12 }),
  win: () => run([0, 2, 3, 4, 5, 7, 8, 10], 0.11, 0.3, { gain: 0.15 }),
  lose: () => run([5, 4, 2, 0], 0.18, 0.35, { gain: 0.1 }, 0.5),
};
const live = () => ctx && ctx.state === 'running';
export function sfx(name) { if (live()) SOUNDS[name]?.(); }
/** A mech's foot: w 0 (a small one, or far away) to 1 (a boss close by). */
export function foot(w, soft = 1) { if (live()) thump(w, soft); }
/** Something falls to bits. */
export function boom(size, near) { if (live()) { tone(120, 0, 0.3 + size * 0.08, { type: 'sine', gain: Math.min(0.5, 0.16 * size) * near, slide: 0.3 }); noise(0.25 + size * 0.09, Math.min(0.5, 0.15 * size) * near, 900 + size * 260); } }
