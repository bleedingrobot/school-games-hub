/** Maze Duel's little sounds, made in the browser from the notes of the original's sound.ts (MIT). */
import { sharedAudio } from '../../lib/audio';

const NOTES = {
  count: [380], go: [640, 840], key: [550, 780], gate: [480, 640, 960], item: [660, 890, 1100], gem: [784, 988, 1319, 1568], zoom: [390, 720, 1040],
  shield: [420, 840], jam: [300, 260], dig: [180, 150, 210], owl: [500, 400, 500], stuck: [480, 240], saved: [420, 840], dizzy: [700, 520, 380, 260],
  door: [310, 470, 615], warp: [300, 600, 1200], no: [200], win: [520, 660, 790, 1050], lose: [440, 370, 294],
} as const;
export type Cue = keyof typeof NOTES;

export function cue(name: Cue, volume = 0.16) {
  const audio = sharedAudio();
  if (!audio || audio.state !== 'running') return;
  NOTES[name].forEach((f, i) => {
    const at = audio.currentTime + i * 0.075;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = 'triangle';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(volume, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.19);
    o.connect(g).connect(audio.destination);
    o.start(at);
    o.stop(at + 0.2);
  });
}
