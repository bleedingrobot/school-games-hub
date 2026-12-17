/**
 * Harvest Hollow's sound effects: Harvest Hollow's own synthesised sounds (made by its tools/make-sfx.mjs, MIT), played
 * through the shared sound player. Each file is fetched and decoded the first time it is needed.
 */
import { sharedAudio } from '../../lib/audio';

const FILES = import.meta.glob('./sfx/*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export type Sfx = 'plant' | 'pluck' | 'coin' | 'register' | 'order' | 'levelup' | 'build' | 'water' | 'cluck' | 'moo' | 'done' | 'click';

const buffers = new Map<Sfx, Promise<AudioBuffer | null>>();

function bufferOf(ctx: AudioContext, name: Sfx): Promise<AudioBuffer | null> {
  let b = buffers.get(name);
  if (!b) {
    const src = FILES[`./sfx/${name}.mp3`];
    b = src
      ? fetch(src).then((r) => r.arrayBuffer()).then((a) => new Promise<AudioBuffer | null>((ok) => ctx.decodeAudioData(a, ok, () => ok(null)))).catch(() => null)
      : Promise.resolve(null);
    buffers.set(name, b);
  }
  return b;
}

/** Plays one sound (quietly does nothing where sound can't play). */
export function sfx(name: Sfx, volume = 0.6): void {
  const ctx = sharedAudio();
  if (!ctx) return;
  void bufferOf(ctx, name).then((buf) => {
    if (!buf) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain).connect(ctx.destination);
    src.start();
  });
}
