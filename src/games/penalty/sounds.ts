/** Penalty Shootout's sounds: seven short public domain clips (public/penalty/sounds/), played on the hub's shared player. */
import { sharedAudio } from '../../lib/audio';

const NAMES = ['kick', 'goal-net', 'save', 'crowd-cheer', 'crowd-groan', 'whistle', 'role-whoosh'] as const;
export type Sound = (typeof NAMES)[number];
const LOUD: Record<Sound, number> = { kick: 0.9, 'goal-net': 0.7, save: 0.8, 'crowd-cheer': 0.55, 'crowd-groan': 0.5, whistle: 0.35, 'role-whoosh': 0.4 };
const clips = new Map<Sound, AudioBuffer>();
let asked = false;

/** Fetches the clips once, so the first kick isn't silent. */
export function warmSounds() {
  const audio = sharedAudio();
  if (asked || !audio) return;
  asked = true;
  for (const name of NAMES) {
    fetch(`${import.meta.env.BASE_URL}penalty/sounds/${name}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('no clip'))))
      .then((b) => audio.decodeAudioData(b))
      .then((b) => clips.set(name, b))
      .catch(() => undefined); // A quiet game is still a game.
  }
}

export function sound(name: Sound) {
  const audio = sharedAudio();
  const clip = clips.get(name);
  if (!audio || !clip) return;
  const from = audio.createBufferSource();
  const gain = audio.createGain();
  from.buffer = clip;
  gain.gain.value = LOUD[name];
  from.connect(gain).connect(audio.destination);
  from.start();
}
