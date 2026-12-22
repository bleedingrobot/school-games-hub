/** The two songs (music/), played through the game's own sound (js/game.js SND) so one switch turns everything off. */
let snd = null, gain = null, wanted = 'menu', playing = null, music = true;
const LOUD = 0.32, bank = new Map();

export function start(sound, withMusic) {
  if (gain || !sound.ctx) return;
  snd = sound; music = withMusic;
  gain = snd.ctx.createGain(); gain.gain.value = music ? LOUD : 0; gain.connect(snd.out);
  play(wanted);
}
export function setMusic(v) { music = v; if (gain) { gain.gain.setTargetAtTime(v ? LOUD : 0, snd.ctx.currentTime, 0.05); if (v && !playing) play(wanted); } }
export function setSound() { /* (the game's sound switch covers the songs) */ }

/** 'menu' or 'race', round and round. */
export function play(name) {
  wanted = name;
  if (!gain || !music || playing?.name === name) return;
  const ctx = snd.ctx;
  if (playing) { const old = playing; old.g.gain.setTargetAtTime(0, ctx.currentTime, 0.25); setTimeout(() => old.src.stop(), 1200); playing = null; }
  if (!bank.has(name)) bank.set(name, fetch(`music/${name}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((b) => ctx.decodeAudioData(b)).catch(() => null));
  void bank.get(name).then((buffer) => {
    if (!buffer || wanted !== name || playing?.name === name) return;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buffer; src.loop = true; g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.8);
    src.connect(g); g.connect(gain); src.start();
    playing = { name, src, g };
  });
}
