// js/music.js: the game's own theme, on a loop (School Games Hub version).
// The original also played the player's own songs from a folder ("My songs"); that player is left out here, and the
// theme is our own track (music/theme.mp3, made with ACE-Step for the hub). Play / pause and the volume are kept in the
// save (Save.data.music); the hub's sound switch mutes it with the game's sounds (setHubMute, from hub.js).

import { Save } from './save.js';

const THEME_URL = new URL('../music/theme.mp3', import.meta.url).href;
const THEME_NAME = 'Skybreak Protocol theme';
const listeners = [];
let audio = null;
let hubMuted = false;
let wantStart = false;

function el() {
  if (audio || typeof Audio === 'undefined') return audio;
  audio = new Audio(THEME_URL);
  audio.loop = true;
  audio.preload = 'auto';
  audio.addEventListener('play', changed);
  audio.addEventListener('pause', changed);
  return audio;
}
function changed() { for (const f of listeners) { try { f(); } catch {} } }
function applyVolume() { if (audio) audio.volume = hubMuted ? 0 : Save.data.music.vol; }
function start() {
  const a = el();
  if (!a || hubMuted) return;
  applyVolume();
  a.play().then(() => { wantStart = false; }).catch(() => { wantStart = true; });   // (no tap yet: try again on the first one)
}

export const Music = {
  tracks: [{ name: THEME_NAME, theme: true }],
  list: { current: 0 },
  isTheme: true,
  state: 'ready',
  onSkip: null,
  settings: () => Save.data.music,
  playing: () => !!audio && !audio.paused,
  nowName: () => THEME_NAME,
  onChange(f) { listeners.push(f); },
  init() {
    if (Save.data.music.playing) start();
    const tap = () => { if (wantStart && Save.data.music.playing) start(); };
    addEventListener('pointerdown', tap, true);
    addEventListener('keydown', tap, true);
    changed();
  },
  toggle() {
    Save.data.music.playing = !this.playing();
    Save.write();
    if (Save.data.music.playing) start(); else if (audio) audio.pause();
    changed();
  },
  setVol(v) {
    Save.data.music.vol = Math.max(0, Math.min(1, v));
    Save.commit();
    applyVolume();
  },
  /** The hub's sound switch (hub.js): off mutes the theme too. */
  setHubMute(on) {
    hubMuted = on;
    applyVolume();
    if (!on && Save.data.music.playing && !this.playing()) start();
  },
};
