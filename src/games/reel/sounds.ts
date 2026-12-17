/**
 * Reel Bay's sounds: Tidewater's CC0 recordings (sounds/CREDITS.md), played through the one shared Web Audio player
 * (`sharedAudio()`, never a new AudioContext). Each short file holds several takes; `SLICES` says where each one is
 * ([start, length] in seconds) so a splash never sounds the same twice. Four files loop (the lapping water, the reel
 * winding, the line running out and the line straining), with a level the screen sets as it goes. Callers check the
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
} as const satisfies Record<string, ReadonlyArray<readonly [number, number]>>;

export type SliceName = keyof typeof SLICES;
export type LoopName = 'pier-lap' | 'reel-wind' | 'reel-drag' | 'line-strain';
const LOOPS: readonly LoopName[] = ['pier-lap', 'reel-wind', 'reel-drag', 'line-strain'];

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

/** Fetches every sound now (call when the fishing screen opens, so the first splash isn't late). */
export function preloadSounds(): void {
  for (const n of Object.keys(SLICES)) load(n);
  for (const n of LOOPS) load(n);
}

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
 * Cheap to call every frame.
 */
export function setLoop(name: LoopName, level: number, rate = 1): void {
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
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(gain).connect(ctx.destination);
    src.start();
    r = { src, gain };
    running.set(name, r);
  }
  r.gain.gain.setTargetAtTime(Math.max(0, Math.min(1, level)), ctx.currentTime, 0.06);
  r.src.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.1);
}

/** Fades every loop out (the screen is closing, the tab is hidden, sound switched off). */
export function stopLoops(): void {
  for (const n of LOOPS) setLoop(n, 0);
}
