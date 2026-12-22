// Everything you hear is synthesized here: a light rock band in the spirit of 16-bit racing soundtracks
// (singing lead guitar, crunchy rhythm, boogie bass, soft drums), plus engine and weapons. The announcer's lines go to the hub (main.js), which reads them in its own voice.
export const AU = { ctx: null, on: true, music: true };
const MUSIC = 0.5;
let ctx = null, master, musicBus, sfxBus, gtrIn, leadIn, noiseBuf, engine = null;
let song = null, step = 0, nextT = 0, songId = -1;
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

function setupGraph(c) {
  ctx = AU.ctx = c;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.attack.value = 0.006; comp.release.value = 0.25;
  master = c.createGain(); master.gain.value = AU.on ? 0.9 : 0; master.connect(comp); comp.connect(c.destination);
  musicBus = c.createGain(); musicBus.gain.value = AU.music ? MUSIC : 0; musicBus.connect(master);
  sfxBus = c.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
  // a short slap-back echo gives the lead some space
  const dly = c.createDelay(1); dly.delayTime.value = 0.26; const fb = c.createGain(); fb.gain.value = 0.26; const wet = c.createGain(); wet.gain.value = 0.2;
  const dlp = c.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 2600;
  dly.connect(dlp); dlp.connect(fb); fb.connect(dly); dlp.connect(wet); wet.connect(musicBus);
  gtrIn = ampChain(3.0, 2400, 0.4, null);
  leadIn = ampChain(4.5, 3600, 0.36, dly);
  noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function initAudio() {
  if (ctx) return;
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try { setupGraph(new C()); } catch { return; }
  setInterval(tick, 25);
}
export function setMuted(m) { AU.on = !m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.05); }
export function setMusic(on) { AU.music = on; if (musicBus) musicBus.gain.setTargetAtTime(on ? MUSIC : 0, ctx.currentTime, 0.05); }
/** Everything stops while a question is up or the tab is hidden. */
export function sleep(on) { if (ctx) void (on ? ctx.suspend() : ctx.resume()).catch(() => {}); }

function ampChain(drive, lp, level, send) {
  const inp = ctx.createGain(); inp.gain.value = drive;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 110;
  const sh = ctx.createWaveShaper(); const n = 1024, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(x * 2.2) / Math.tanh(2.2); }
  sh.curve = c; sh.oversample = '2x';
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = 0.6;
  const body = ctx.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 1400; body.gain.value = 2.5; body.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = level;
  inp.connect(hp); hp.connect(sh); sh.connect(f); f.connect(body); body.connect(g); g.connect(musicBus); if (send) g.connect(send);
  return inp;
}

// ------------------------------------------------------------------ instruments
function rhythm(t, root, dur, kind) {
  const short = kind === 'p' || kind === 'q' || kind === 'k', sixth = kind === 's' || kind === 'q';
  const len = kind === 'k' ? Math.min(dur, 0.09) : short ? Math.min(dur, 0.13) : dur;
  const g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = kind === 'k' ? 2600 : short ? 1100 : 2000;
  g.connect(f); f.connect(gtrIn);
  const pk = kind === 'k' ? 0.045 : 0.05;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(pk, t + 0.005);
  g.gain.exponentialRampToValueAtTime(short ? 0.004 : pk * 0.5, t + len); g.gain.linearRampToValueAtTime(0, t + len + 0.04);
  for (const iv of [0, sixth ? 9 : 7]) for (const det of [-5, 5]) {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(root + iv); o.detune.value = det;
    o.connect(g); o.start(t); o.stop(t + len + 0.06);
  }
}
function bassNote(t, m, dur) {
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 2; f.frequency.setValueAtTime(1100, t); f.frequency.exponentialRampToValueAtTime(420, t + 0.12);
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.42, t + 0.006); g.gain.exponentialRampToValueAtTime(0.16, t + Math.max(0.06, dur * 0.8)); g.gain.linearRampToValueAtTime(0, t + dur + 0.03);
  for (const [type, lvl] of [['triangle', 1], ['square', 0.22]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = mtof(m); og.gain.value = lvl; o.connect(og); og.connect(f); o.start(t); o.stop(t + dur + 0.05); }
  f.connect(g); g.connect(musicBus);
}
function leadNote(t, m, dur) {
  const fr = mtof(m), g = ctx.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06, t + 0.012); g.gain.setValueAtTime(0.052, t + Math.max(0.02, dur - 0.05)); g.gain.linearRampToValueAtTime(0, t + dur + 0.06);
  g.connect(leadIn);
  const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5.6; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(dur > 0.3 ? fr * 0.011 : 0, t + Math.min(dur, 0.35)); vib.connect(vg);
  for (const [type, det, lvl] of [['square', 0, 0.7], ['sawtooth', 7, 0.6]]) {
    const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.detune.value = det; og.gain.value = lvl;
    o.frequency.setValueAtTime(fr * 0.975, t); o.frequency.exponentialRampToValueAtTime(fr, t + 0.035); vg.connect(o.frequency);
    o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.1);
  }
  vib.start(t); vib.stop(t + dur + 0.1);
}
function noise(t, type, freq, q, gain, decay, dest, f1) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + decay); f.Q.value = q;
  const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + decay);
  s.connect(f); f.connect(g); g.connect(dest || musicBus); s.start(t, Math.random() * 1.5); s.stop(t + decay + 0.03);
}
function tone(t, type, f0, f1, gain, decay, dest, attack = 0.002) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + decay);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0008, t + decay);
  o.connect(g); g.connect(dest || sfxBus); o.start(t); o.stop(t + decay + 0.03);
}
const kick = (t, v = 1) => { tone(t, 'sine', 125, 46, 0.7 * v, 0.3, musicBus); noise(t, 'highpass', 2200, 0.7, 0.08 * v, 0.012); };
const snare = (t, v = 1) => { noise(t, 'bandpass', 1750, 0.8, 0.36 * v, 0.14); tone(t, 'triangle', 210, 160, 0.2 * v, 0.07, musicBus); };
const hat = (t, open) => noise(t, 'highpass', 7600, 0.7, open ? 0.08 : 0.055, open ? 0.18 : 0.035);
const crash = (t) => noise(t, 'highpass', 4800, 0.5, 0.15, 1.2);

// ------------------------------------------------------------------ songs: original tunes, 8 eighth-notes per bar
const BASS = { boogie: [0, 4, 7, 9, 10, 9, 7, 4], drive: [0, 0, 12, 0, 0, 0, 7, 0], walk: [0, '-', 4, '-', 7, '-', 9, '-'] };
const RHY = { boogie: ['p', 'p', 'q', 'q', 'p', 'p', 'q', 'q'], chug: ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'], stab: ['.', 'k', '.', 'k', '.', 'k', '.', 'k'] };
const DRUMS = {
  rock: { k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
  drive: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
  shuffle: { k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
  light: { k: 'x.......x.......', s: '....x.......x...', h: 'x...x...x...x.o.' },
};
const SONGS = [
  { name: 'Dust Devil', bpm: 152, swing: 0.14, bass: 'boogie', rhy: 'boogie', drums: 'rock', chords: 'A A A A D D A A E D A E', parts: [
    ['E5 - - C#5 E5 - F#5 E5', 'C#5 - A4 - B4 C#5 B4 A4', 'E5 - - C#5 E5 - A5 -', 'F#5 E5 C#5 B4 A4 - - .', 'F#5 - - D5 F#5 - A5 F#5', 'E5 - D5 - B4 - A4 B4', 'C#5 - E5 - A4 - C#5 E5', 'C#5 - - - . . E5 F#5', 'G#5 - E5 - B4 - E5 G#5', 'F#5 - - E5 D5 - A4 -', 'C#5 E5 A5 - E5 C#5 A4 -', 'B4 - - - G#4 - B4 -'],
    ['A4 . A4 C#5 . E5 . C#5', 'D5 C#5 B4 A4 . . . .', 'A4 . A4 C#5 . E5 . F#5', 'E5 - - - . . . .', 'D5 . D5 F#5 . A5 . F#5', 'A5 G5 F#5 D5 . . . .', 'C#5 . C#5 E5 . A5 . E5', 'C#5 - - - . . . .', 'B4 . B4 E5 . G#5 . E5', 'A5 - F#5 - D5 - A4 -', 'C#5 - E5 - A5 - E5 C#5', 'B4 - G#4 - E4 - . .'],
    'A', null] },
  { name: 'Neon Nights', bpm: 156, swing: 0, bass: 'drive', rhy: 'chug', drums: 'drive', chords: 'Em Em C D Em Em C B', parts: [
    ['B4 - E5 - G5 - F#5 E5', 'D5 - E5 - B4 - - .', 'C5 - E5 - G5 - A5 G5', 'F#5 - D5 - A4 - - .', 'B4 - E5 - G5 - B5 -', 'A5 G5 F#5 G5 E5 - - .', 'E5 - G5 - E5 - D5 C5', 'D#5 - F#5 - B4 - - .'],
    ['E5 - G5 - B5 - A5 G5', 'F#5 - G5 - E5 - - .', 'E5 - G5 - C6 - B5 A5', 'A5 - F#5 - D5 - - .', 'G5 - F#5 - E5 - B4 -', 'D5 - B4 - G4 - - .', 'C5 - E5 - G5 - E5 -', 'F#5 - D#5 - B4 - - .'],
    'A', null] },
  { name: 'Frostbite', bpm: 164, swing: 0, bass: 'drive', rhy: 'stab', drums: 'rock', chords: 'D A Bm G D A G A', parts: [
    ['F#5 - A5 - D6 - A5 -', 'C#6 - B5 A5 E5 - - .', 'D6 - C#6 B5 F#5 - B5 -', 'A5 G5 F#5 G5 D5 - - .', 'F#5 - A5 - D6 - E6 -', 'C#6 - A5 - E5 - C#5 -', 'D5 E5 G5 B5 A5 - G5 -', 'A5 - - - . . . .'],
    ['D5 - F#5 - A5 - F#5 -', 'E5 - C#5 - A4 - - .', 'F#5 - D5 - B4 - D5 -', 'B4 A4 G4 A4 B4 - - .', 'A4 - D5 - F#5 - A5 -', 'G5 - F#5 - E5 - C#5 -', 'B4 - D5 - G5 - F#5 E5', 'E5 - - - C#5 - A4 -'],
    'A', null] },
  { name: 'Magma Shuffle', bpm: 132, swing: 0.33, bass: 'boogie', rhy: 'boogie', drums: 'shuffle', chords: 'E7 E7 E7 E7 A7 A7 E7 E7 B7 A7 E7 B7', parts: [
    ['E5 - G5 G#5 B5 - G#5 E5', 'D5 - E5 - . . . .', 'E5 - G5 G#5 B5 - D6 B5', 'A5 G#5 E5 - . . . .', 'A5 - C6 C#6 E6 - C#6 A5', 'G5 - A5 - . . . .', 'E5 - G5 G#5 B5 - G#5 E5', 'D5 E5 . . . . B4 D5', 'F#5 - D#5 - B4 - F#5 -', 'E5 - C#5 - A4 - C#5 -', 'B4 G4 G#4 B4 E5 - - .', 'F#5 - - - D#5 - B4 .'],
    null] },
  { name: 'Garage Groove', bpm: 118, swing: 0.18, bass: 'walk', rhy: 'stab', drums: 'light', chords: 'G G C C D C G D', parts: [
    ['D5 - B4 - G4 - B4 D5', 'E5 - D5 - B4 - - .', 'E5 - G5 - E5 - C5 E5', 'D5 - C5 - A4 - - .', 'A4 - D5 - F#5 - A5 -', 'G5 - E5 - C5 - - .', 'B4 - D5 - G5 - D5 B4', 'A4 - - - . . . .'],
    null] },
];
const NAME = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const noteMidi = (s) => { const m = s.match(/^([A-G])([#b]?)(\d)$/); return 12 * (+m[3] + 1) + NAME[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
for (const S of SONGS) {
  const chords = S.chords.split(' ').map((c) => { const m = c.match(/^([A-G][#b]?)(m|7)?$/); let r = noteMidi(m[1] + '2'); if (r > 45) r -= 12; return { root: r, minor: m[2] === 'm' }; });
  S.bars = [];
  const parts = S.parts.map((p) => (p === 'A' ? S.parts[0] : p));
  parts.forEach((p, pi) => chords.forEach((ch, bi) => S.bars.push({ ch, lead: p ? p[bi].split(' ') : null, first: bi === 0, last: bi === chords.length - 1 })));
}

export function playSong(id) {
  if (songId === id && song) return;
  songId = id; song = SONGS[id]; step = 0; nextT = ctx ? ctx.currentTime + 0.12 : 0;
}
export function stopSong() { song = null; songId = -1; }
function tick() {
  if (!song || !ctx || !AU.music) return;
  if (nextT < ctx.currentTime - 0.25) nextT = ctx.currentTime + 0.05;
  const spb = 60 / song.bpm / 4;
  while (nextT < ctx.currentTime + 0.14) { schedule(step, nextT, spb); nextT += spb; step++; }
}
const holdLen = (arr, i) => { let n = 1; while (i + n < arr.length && arr[i + n] === '-') n++; return n; };
function schedule(st, t0, spb) {
  const bar = song.bars[Math.floor(st / 16) % song.bars.length], s = st % 16, e = s >> 1, sw = s % 4 === 2 ? song.swing * 2 * spb : 0, t = t0 + sw;
  if (s === 0 && bar.first) crash(t);
  const dr = DRUMS[song.drums];
  const fill = bar.last && s >= 12;
  if (dr.k[s] === 'x') kick(t);
  if (fill) snare(t, 0.5 + (s - 12) * 0.17);
  else { if (dr.s[s] === 'x') snare(t); if (dr.h[s] !== '.') hat(t, dr.h[s] === 'o'); }
  if (s % 2) return;
  const ch = bar.ch, third = ch.minor ? 3 : 4;
  const bp = BASS[song.bass], bt = bp[e];
  if (bt !== '-') { const iv = bt === 4 ? third : bt; bassNote(t, ch.root + iv, holdLen(bp, e) * 2 * spb * 0.92); }
  const rp = RHY[song.rhy], rt = rp[e];
  if (rt !== '.' && rt !== '-') rhythm(t, ch.root + 12, holdLen(rp, e) * 2 * spb * 0.9, rt);
  if (bar.lead) { const n = bar.lead[e]; if (n !== '-' && n !== '.') leadNote(t, noteMidi(n), holdLen(bar.lead, e) * 2 * spb * 0.94); }
}
// ------------------------------------------------------------------ sound effects
const last = {};
export function sfx(name, vol = 1) {
  if (!ctx || !AU.on || vol < 0.03) return;
  const t = ctx.currentTime;
  const gap = { zap: 0.04, hit: 0.03, wall: 0.08, land: 0.12, boom: 0.05 }[name] || 0;
  if (gap && last[name] && t - last[name] < gap) return; last[name] = t;
  const v = vol;
  switch (name) {
    case 'zap': tone(t, 'square', 1500, 160, 0.16 * v, 0.13); noise(t, 'bandpass', 3200, 1, 0.18 * v, 0.07, sfxBus); break;
    case 'rocket': noise(t, 'bandpass', 1400, 1.2, 0.4 * v, 0.6, sfxBus, 260); tone(t, 'sawtooth', 220, 70, 0.12 * v, 0.5); break;
    case 'boom': noise(t, 'lowpass', 1500, 0.8, 0.9 * v, 1.1, sfxBus, 120); tone(t, 'sine', 80, 32, 0.9 * v, 0.7); noise(t, 'highpass', 2500, 0.6, 0.25 * v, 0.25, sfxBus); break;
    case 'mine': tone(t, 'square', 560, 560, 0.12 * v, 0.06); tone(t + 0.07, 'square', 360, 360, 0.12 * v, 0.08); break;
    case 'hit': noise(t, 'bandpass', 2600, 1.2, 0.42 * v, 0.09, sfxBus); tone(t, 'square', 700, 300, 0.08 * v, 0.06); break;
    case 'wall': noise(t, 'lowpass', 450, 0.8, 0.55 * v, 0.16, sfxBus); break;
    case 'land': noise(t, 'lowpass', 300, 0.8, 0.5 * v, 0.18, sfxBus); tone(t, 'sine', 90, 50, 0.4 * v, 0.15); break;
    case 'pickup': tone(t, 'sine', 880, 880, 0.2 * v, 0.1); tone(t + 0.08, 'sine', 1320, 1320, 0.2 * v, 0.18); break;
    case 'cash': [1320, 1760, 2640].forEach((f, i) => tone(t + i * 0.05, 'triangle', f, f, 0.16 * v, 0.14)); break;
    case 'nitro': noise(t, 'highpass', 700, 0.8, 0.4 * v, 0.9, sfxBus, 3200); tone(t, 'sawtooth', 90, 180, 0.1 * v, 0.7); break;
    case 'beep': tone(t, 'square', 660, 660, 0.14 * v, 0.22); break;
    case 'go': tone(t, 'square', 1320, 1320, 0.16 * v, 0.6); tone(t, 'square', 990, 990, 0.1 * v, 0.6); break;
    case 'ui': tone(t, 'triangle', 900, 1200, 0.1 * v, 0.06); break;
    case 'buy': [660, 990, 1320].forEach((f, i) => tone(t + i * 0.06, 'square', f, f, 0.1 * v, 0.12)); break;
    case 'deny': tone(t, 'square', 200, 140, 0.14 * v, 0.2); break;
    case 'lap': [784, 988, 1175].forEach((f, i) => tone(t + i * 0.07, 'triangle', f, f, 0.16 * v, 0.2)); break;
  }
}

// ------------------------------------------------------------------ player engine
export function engineOn() {
  if (!ctx || engine) return;
  const o1 = ctx.createOscillator(); o1.type = 'sawtooth';
  const o2 = ctx.createOscillator(); o2.type = 'square';
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 23; lg.gain.value = 6; lfo.connect(lg); lg.connect(o1.frequency);
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 3;
  const g = ctx.createGain(); g.gain.value = 0;
  o1.connect(f); o2.connect(f); f.connect(g); g.connect(sfxBus); o1.start(); o2.start(); lfo.start();
  engine = { o1, o2, lfo, f, g };
}
export function engineSet(sp, thr, nitro) {
  if (!engine) return; const t = ctx.currentTime;
  const fr = 36 + sp * 3.1 + (nitro ? 30 : 0);
  engine.o1.frequency.setTargetAtTime(fr, t, 0.06); engine.o2.frequency.setTargetAtTime(fr * 0.5, t, 0.06);
  engine.f.frequency.setTargetAtTime(Math.max(90, 240 + sp * 26 + thr * 380 + (nitro ? 600 : 0)), t, 0.06);
  engine.g.gain.setTargetAtTime(0.05 + Math.abs(thr) * 0.05 + (nitro ? 0.03 : 0), t, 0.08);
}
export function engineOff() {
  if (!engine) return; const e = engine; engine = null;
  e.g.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
  setTimeout(() => { try { e.o1.stop(); e.o2.stop(); e.lfo.stop(); } catch { /* Already stopped. */ } }, 400);
}
