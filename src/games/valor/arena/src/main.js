import { createApp } from './ui/app.js';
import { createAudio } from './ui/audio/engine.js';
import { createMusicDirector } from './ui/audio/music/director.js';
import { createSequencer } from './ui/audio/music/sequencer.js';
import { MUSIC_TRACKS } from './ui/audio/music/tracks/index.js';

const audio = createAudio();
const music = createMusicDirector({ audio, tracks: MUSIC_TRACKS, createSequencer });
const unlockAudio = () => audio.unlock();
document.addEventListener('click', unlockAudio, { passive: true });
document.addEventListener('touchend', unlockAudio, { passive: true });

const app = createApp(document.getElementById('app'), { audio, music });
app.navigate('menu');
// For trying things out: ?debug puts the game on window.
if (new URLSearchParams(location.search).has('debug')) window.__valor = app;
