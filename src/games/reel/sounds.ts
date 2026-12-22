/**
 * Reel Bay's sounds: Tidewater's CC0 recordings (sounds/CREDITS.md), played through the one shared Web Audio player
 * (`sharedAudio()`, never a new AudioContext). Each short file holds several takes; `SLICES` says where each one is
 * ([start, length] in seconds) so a splash never sounds the same twice. Some files loop: the reel winding, the line
 * running out and the line straining follow the fight; the rest are the areas' nature sounds (ambience.ts). The newer
 * files are made by scripts/reel-sounds.py, which prints their `SLICES`. Callers check the
 * game's sound switch first (FishingScreen's `soundOn`); nothing here makes a sound until a file has been fetched and
 * decoded, so the first play of a sound may be a moment late and a missing file is simply quiet.
 */
import { sharedAudio } from '../../lib/audio';

const FILES = import.meta.glob('./sounds/*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const urlOf = (name: string): string | undefined => FILES[`./sounds/${name}.mp3`];

/** [start, length] in seconds of each take inside its file. */
export const SLICES = {
  splash: [[0.08, 1.604], [1.764, 2.2067], [4.0507, 2.2133], [6.344, 1.906]],
  gull: [[0.08, 1.001], [1.161, 1.404], [2.645, 0.904], [3.629, 1.114], [4.823, 1.044], [5.947, 0.5267]],
  'big-splash': [[0.08, 2.1477], [2.3077, 1.7777]],
  'rod-swish': [[0.08, 0.404], [0.564, 0.4453], [1.0893, 0.604], [1.7733, 0.424], [2.2773, 0.604]],
  'bail-click': [[0.08, 0.164], [0.324, 0.174], [0.578, 0.144], [0.802, 0.184]],
  'line-out': [[0.08, 0.644]],
  plop: [[0.08, 0.624], [0.784, 0.264]],
  'line-snap': [[0.08, 0.554], [0.714, 0.504], [1.298, 0.504], [1.882, 0.504]],
  'fish-splash': [[0.08, 0.464], [0.624, 0.324], [1.028, 0.504], [1.612, 1.204], [2.896, 1.304]],
  'fish-flop': [[0.08, 1.354], [1.514, 0.304], [1.898, 0.304], [2.282, 0.324]],
  coins: [[0.08, 1.604]],
  'beach-wave': [[0.08, 3.208], [3.368, 3.958], [7.406, 3.608], [11.094, 4.298]],
  'rock-wave': [[0.08, 3.254], [3.414, 2.504], [5.998, 2.554], [8.632, 2.804]],
  'hull-knock': [[0.08, 0.554], [0.714, 0.754], [1.548, 0.404], [2.032, 0.509], [2.621, 0.406]],
  'forest-bird': [[0.08, 1.47], [1.63, 1.45], [3.16, 1.23], [4.47, 1.59], [6.14, 1.55], [7.77, 1.38]],
  tern: [[0.08, 2.11], [2.27, 1.85], [4.2, 2.41]],
  'whale-blow': [[0.08, 2.006], [2.166, 1.514]],
  'rock-lift': [[0.08, 0.504], [0.664, 0.504], [1.248, 0.504]],
  'buoy-bell': [[0.08, 4.5], [4.66, 4.5], [9.24, 4.5]],
  ruru: [[0.08, 2.2], [2.36, 2.2]],
  'fog-horn': [[0.08, 4]],
  drip: [[0.08, 0.9], [1.06, 0.9], [2.04, 0.9], [3.02, 0.9]],
  'glass-chime': [[0.08, 3.4], [3.56, 3.4], [7.04, 3.4]],
  /** Soft kalimba notes: 0 caught, 1 a new kind, 2 a record, 3 the trip is over. */
  kalimba: [[0.08, 2.6], [2.76, 2.6], [5.44, 2.6], [8.12, 2.6]],
} as const satisfies Record<string, ReadonlyArray<readonly [number, number]>>;

export type SliceName = keyof typeof SLICES;
const FIGHT_LOOPS = ['reel-wind', 'reel-drag', 'line-strain'] as const;
/** Nature loops made by scripts/reel-sounds.py: LOOP_LENGTH seconds, with LOOP_PAD more of the same at each end. */
const LONG_LOOPS = ['surf-far', 'boat-lap', 'stream', 'reef', 'whale-song', 'breeze', 'palms', 'crickets', 'dawn-birds', 'rain'] as const;
const LOOP_LENGTH = 24;
const LOOP_PAD = 0.25;
export type LoopName = (typeof FIGHT_LOOPS)[number] | (typeof LONG_LOOPS)[number] | 'pier-lap';

const buffers = new Map<string, AudioBuffer | 'loading' | 'failed'>();

/** Starts fetching and decoding a file (once). */
function load(name: string): AudioBuffer | null {
  const have = buffers.get(name);
  if (have && have !== 'loading' && have !== 'failed') return have;
  if (have) return null;
  const url = urlOf(name);
  const ctx = sharedAudio();
  if (!url || !ctx || typeof fetch !== 'function') return null;
  buffers.set(name, 'loading');
  fetch(url)
    .then((r) => r.arrayBuffer())
    .then((data) => new Promise<AudioBuffer>((ok, no) => ctx.decodeAudioData(data, ok, no)))
    .then((b) => buffers.set(name, b), () => buffers.set(name, 'failed'));
  return null;
}

const RODSOUNDS: readonly SliceName[] = ['splash', 'big-splash', 'rod-swish', 'bail-click', 'line-out', 'plop', 'line-snap', 'fish-splash', 'fish-flop', 'kalimba'];
/** Fetches the rod's and the fish's sounds now (call when the fishing screen opens, so the first splash isn't late). */
export function preloadSounds(): void {
  for (const n of RODSOUNDS) load(n);
  for (const n of FIGHT_LOOPS) load(n);
}

/** Fetches these sounds now, so the first play of each is heard. */
export const preloadSlices = (names: readonly SliceName[]): void => names.forEach((n) => void load(n));

let take = 0;

/** Plays one take of a sound. `which` picks the take (otherwise they go round in turn); `rate` shifts the pitch a little. */
export function playSlice(name: SliceName, opts: { vol?: number; rate?: number; which?: number } = {}): void {
  const ctx = sharedAudio();
  const buf = load(name);
  if (!ctx || !buf) return;
  const takes = SLICES[name];
  const [start, len] = takes[(opts.which ?? take++) % takes.length];
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = opts.rate ?? 1;
  const g = ctx.createGain();
  const now = ctx.currentTime;
  const vol = opts.vol ?? 0.8;
  const dur = len / (opts.rate ?? 1);
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(vol, now + 0.01);
  g.gain.setValueAtTime(vol, now + Math.max(0.02, dur - 0.05));
  g.gain.linearRampToValueAtTime(0, now + dur);
  src.connect(g).connect(ctx.destination);
  src.start(now, start, len);
}

interface Running {
  src: AudioBufferSourceNode;
  gain: GainNode;
}
const running = new Map<LoopName, Running>();

/**
 * Sets a looping sound's level (0 stops it fading out). The whole file loops. `rate` follows e.g. the crank speed.
 * `glide` is how slowly the level changes, in seconds. Cheap to call every frame.
 */
export function setLoop(name: LoopName, level: number, rate = 1, glide = 0.06): void {
  const ctx = sharedAudio();
  if (!ctx) return;
  let r = running.get(name);
  if (!r) {
    if (level <= 0.001) return;
    const buf = load(name);
    if (!buf) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const long = (LONG_LOOPS as readonly string[]).includes(name);
    if (long) {
      src.loopStart = LOOP_PAD;
      src.loopEnd = LOOP_PAD + LOOP_LENGTH;
    }
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(gain).connect(ctx.destination);
    src.start(0, long ? LOOP_PAD : 0);
    r = { src, gain };
    running.set(name, r);
  }
  r.gain.gain.setTargetAtTime(Math.max(0, Math.min(1, level)), ctx.currentTime, glide);
  r.src.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.1);
}

/** Fades a nature loop out over a second or two, then stops it and lets go of its sound. */
export function dropLoop(name: LoopName): void {
  const ctx = sharedAudio();
  const r = running.get(name);
  if (!ctx || !r) return;
  running.delete(name);
  r.gain.gain.cancelScheduledValues(ctx.currentTime);
  r.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
  r.src.stop(ctx.currentTime + 2.5);
  buffers.delete(name);
}

/** Fades the fight's loops out (the screen is closing, the tab is hidden, sound switched off). */
export function stopLoops(): void {
  for (const n of FIGHT_LOOPS) setLoop(n, 0);
}
