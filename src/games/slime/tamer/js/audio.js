// Sound effects made in the browser with WebAudio (ywchen0711, MIT), and our own music loops (../music/, ACE-Step).
let ctx = null, master = null, muted = false;
export const isMuted = () => muted;
function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
  return ctx;
}
export function unlock() { const c = ensure(); if (c && c.state === 'suspended') c.resume(); unlocked = true; if (playing && playing.paused) tune(); }
export function setMuted(m) {
  muted = m;
  if (master) master.gain.setTargetAtTime(m ? 0 : 0.5, ctx.currentTime, 0.05);
  tune();
}
function tone(f, d, { type = 'square', v = 0.2, at = 0, slide = 0, out = master, attack = 0.005 } = {}) {
  if (!ctx || !out) return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02);
}
function noise(d, { v = 0.2, at = 0, hp = 800 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + at, n = Math.floor(ctx.sampleRate * d), buf = ctx.createBuffer(1, n, ctx.sampleRate), a = buf.getChannelData(0);
  for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'highpass'; f.frequency.value = hp; g.gain.value = v;
  s.buffer = buf; s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
export function sfx(name) {
  if (!ensure() || muted) return;
  switch (name) {
    case 'click': tone(880, 0.05, { type: 'triangle', v: 0.12 }); break;
    case 'step': tone(180, 0.05, { type: 'sine', v: 0.06, slide: 0.6 }); break;
    case 'hit': noise(0.12, { v: 0.25, hp: 1200 }); tone(220, 0.12, { v: 0.15, slide: 0.5 }); break;
    case 'crit': noise(0.2, { v: 0.35, hp: 600 }); tone(330, 0.2, { v: 0.2, slide: 0.4 }); tone(660, 0.1, { at: 0.05, v: 0.12 }); break;
    case 'magic': [0, 4, 7, 12].forEach((k, i) => tone(N(72 + k), 0.18, { type: 'sine', v: 0.12, at: i * 0.04 })); break;
    case 'heal': [0, 4, 7, 12, 16].forEach((k, i) => tone(N(79 + k), 0.2, { type: 'sine', v: 0.1, at: i * 0.05 })); break;
    case 'boing': tone(260, 0.22, { type: 'sine', v: 0.22, slide: 2.2 }); break;
    case 'faint': tone(400, 0.5, { type: 'triangle', v: 0.18, slide: 0.25 }); break;
    case 'miss': tone(600, 0.1, { type: 'sine', v: 0.08, slide: 1.5 }); break;
    case 'buff': [0, 7, 12].forEach((k, i) => tone(N(67 + k), 0.12, { type: 'square', v: 0.07, at: i * 0.06 })); break;
    case 'debuff': [12, 7, 0].forEach((k, i) => tone(N(60 + k), 0.12, { type: 'square', v: 0.07, at: i * 0.06 })); break;
    case 'scout': [0, 2, 4, 7].forEach((k, i) => tone(N(72 + k), 0.12, { type: 'triangle', v: 0.12, at: i * 0.09 })); break;
    case 'join': [0, 4, 7, 12, 7, 12, 16].forEach((k, i) => tone(N(72 + k), 0.16, { type: 'square', v: 0.09, at: i * 0.09 })); break;
    case 'fail': tone(300, 0.25, { type: 'sawtooth', v: 0.08, slide: 0.6 }); tone(220, 0.3, { type: 'sawtooth', v: 0.08, at: 0.15, slide: 0.6 }); break;
    case 'levelup': [0, 4, 7, 12, 16, 19, 24].forEach((k, i) => tone(N(67 + k), 0.12, { type: 'square', v: 0.08, at: i * 0.06 })); break;
    case 'chest': [0, 7, 12, 19].forEach((k, i) => tone(N(76 + k), 0.15, { type: 'triangle', v: 0.12, at: i * 0.07 })); break;
    case 'stairs': [12, 7, 4, 0, -5].forEach((k, i) => tone(N(72 + k), 0.1, { type: 'triangle', v: 0.12, at: i * 0.07 })); break;
    case 'encounter': noise(0.08, { v: 0.15 }); [0, 1, 0, 1].forEach((k, i) => tone(N(64 + k * 6), 0.08, { type: 'square', v: 0.1, at: i * 0.06 })); break;
    case 'fuse': for (let i = 0; i < 14; i++) tone(N(60 + i * 2), 0.2, { type: 'sine', v: 0.08, at: i * 0.05 }); [0, 4, 7, 12].forEach((k) => tone(N(72 + k), 1.0, { type: 'triangle', v: 0.06, at: 0.75 })); break;
    case 'win': [0, 4, 7, 12, 11, 12].forEach((k, i) => tone(N(72 + k), i === 5 ? 0.5 : 0.13, { type: 'square', v: 0.09, at: i * 0.11 })); break;
    case 'lose': [7, 5, 3, 0].forEach((k, i) => tone(N(60 + k), 0.3, { type: 'triangle', v: 0.12, at: i * 0.22 })); break;
  }
}
// ---- music: one loop at a time, quiet under everything ----
const FILES = import.meta.glob('../music/*.mp3', { eager: true, query: '?url', import: 'default' });
const TRACK = { title: 'town', town: 'town', gate0: 'gate', gate1: 'gate', gate2: 'spooky', gate3: 'spooky', battle: 'battle', boss: 'boss' };
const VOLUME = 0.28;
const players = new Map();
let playing = null, unlocked = false, asleep = false;
export function music(name) {
  const url = FILES[`../music/${TRACK[name]}.mp3`];
  let next = null;
  if (url) {
    if (!players.has(url)) { const a = new Audio(); a.src = url; a.loop = true; a.volume = VOLUME; a.preload = 'none'; players.set(url, a); }
    next = players.get(url);
  }
  if (next !== playing) { if (playing) playing.pause(); playing = next; if (next) next.currentTime = 0; }
  tune();
}
function tune() {
  if (!playing) return;
  if (muted || asleep || !unlocked) playing.pause();
  else playing.play().catch(() => {});
}
/** Another tab, or the iPad locked: quiet. */
document.addEventListener('visibilitychange', () => { asleep = document.hidden; tune(); });
