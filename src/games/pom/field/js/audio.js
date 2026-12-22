/**
 * Everything you hear: the barks, the jingles and thuds are made as they are needed, after Pom Patrol (Mangodude1, MIT); the songs in
 * music/ are ours. Read-aloud lines go to the hub (main.js), which says them in its own voice.
 */
const songs = import.meta.glob('../music/*.mp3', { eager: true, query: '?url', import: 'default' });
export const hasSongs = Object.keys(songs).length > 0;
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

/** 'menu', 'day' or 'boss', round and round. */
export function playSong(name) {
  wanted = name;
  if (!ctx || !wantMusic || playing?.name === name) return;
  if (playing) { const old = playing; old.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.25); setTimeout(() => old.src.stop(), 1200); playing = null; }
  const url = songs[`../music/pom-${name}.mp3`];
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
/** A little bark: a quick chirp up and down. `hz`: how big the dog is. */
const bark = (hz, gain = 0.07) => { tone(hz, 0, 0.07, { type: 'sawtooth', gain, slide: 1.5 }); tone(hz * 1.5, 0.05, 0.1, { type: 'triangle', gain, slide: 0.55 }); };
const mew = (hz, gain, slide = 0.7) => { tone(hz, 0, 0.12, { type: 'triangle', gain, slide: 1.25 }); tone(hz * 1.25, 0.1, 0.22, { type: 'triangle', gain, slide }); };
const r = (a, b) => a + Math.random() * (b - a);
const SOUNDS = {
  ui: () => tone(660, 0, 0.07, { gain: 0.08 }),
  no: () => tone(220, 0, 0.16, { type: 'square', gain: 0.05, slide: 0.8 }),
  place: () => { bark(430, 0.09); tone(140, 0, 0.16, { type: 'sine', gain: 0.25, slide: 0.6 }); },
  learn: () => run([2, 4, 5, 7], 0.06, 0.2, { gain: 0.12 }),
  sell: () => run([5, 3, 1], 0.07, 0.15, { gain: 0.1 }),
  ring: () => bark(r(360, 460), 0.035),
  kibble: () => tone(r(900, 1300), 0, 0.04, { type: 'square', gain: 0.012 }),
  frost: () => { tone(r(1500, 1900), 0, 0.2, { type: 'sine', gain: 0.04, slide: 0.5 }); noise(0.12, 0.05, 5000); },
  ball: () => { tone(300, 0, 0.12, { type: 'sine', gain: 0.12, slide: 2 }); },
  bonk: () => tone(r(480, 560), 0, 0.09, { type: 'square', gain: 0.045, slide: 0.5 }),
  thump: () => { tone(90, 0, 0.35, { type: 'sine', gain: 0.4, slide: 0.45 }); noise(0.2, 0.2, 700); },
  home: () => mew(r(620, 820), 0.045),
  boss: () => { mew(300, 0.14, 0.5); run([0, 2, 4, 5, 7, 9], 0.09, 0.3, { gain: 0.14 }); },
  pop: () => tone(900, 0, 0.09, { type: 'sine', gain: 0.12, slide: 2.4 }),
  leak: () => { tone(330, 0, 0.18, { type: 'square', gain: 0.08, slide: 0.7 }); tone(247, 0.16, 0.3, { type: 'square', gain: 0.08, slide: 0.7 }); },
  round: () => { tone(392, 0, 0.14, { type: 'square', gain: 0.06 }); tone(523, 0.14, 0.14, { type: 'square', gain: 0.06 }); tone(659, 0.28, 0.3, { type: 'square', gain: 0.06 }); },
  bossround: () => { [196, 185, 196, 147].forEach((hz, i) => tone(hz, i * 0.2, 0.26, { type: 'sawtooth', gain: 0.1 })); },
  clear: () => run([0, 2, 4, 7], 0.08, 0.25, { gain: 0.12 }),
  freeze: () => { tone(2100, 0, 0.5, { type: 'sine', gain: 0.08, slide: 0.4 }); noise(0.3, 0.08, 6000); },
  bone: () => tone(1050, 0, 0.12, { gain: 0.08 }),
  boned: () => run([5, 7, 9], 0.05, 0.15, { gain: 0.12 }),
  howl: () => { for (const [hz, at] of [[330, 0], [415, 0.12], [494, 0.24]]) { const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(hz * 0.6, t); o.frequency.linearRampToValueAtTime(hz, t + 0.3); o.frequency.setValueAtTime(hz, t + 0.9); o.frequency.linearRampToValueAtTime(hz * 0.7, t + 1.5); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.13, t + 0.2); g.gain.linearRampToValueAtTime(0.0001, t + 1.5); o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.55); } },
  buy: () => run([3, 5, 7, 9], 0.07, 0.22, { gain: 0.12 }),
  win: () => run([0, 2, 3, 4, 5, 7, 8, 10], 0.11, 0.3, { gain: 0.15 }),
  lose: () => run([5, 4, 2, 0], 0.18, 0.35, { gain: 0.1 }, 0.5),
};
/** Lots of the same sound at once is only a noise: each has a rest between goes. */
const last = {}, REST = { ring: 0.09, kibble: 0.1, frost: 0.12, ball: 0.12, bonk: 0.08, thump: 0.15, home: 0.07 };
export function sfx(name) {
  if (!ctx || ctx.state !== 'running') return;
  if (REST[name] && ctx.currentTime - (last[name] ?? -1) < REST[name]) return;
  last[name] = ctx.currentTime;
  SOUNDS[name]?.();
}
