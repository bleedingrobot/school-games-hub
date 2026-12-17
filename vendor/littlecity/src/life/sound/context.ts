// @ts-nocheck: vendored Little City code (MIT, see vendor/littlecity/LICENSE); checked by its own project, not the hub.
// The town, the fires and the raids all make sound. School Games Hub: they use the hub's one shared sound player
// (src/lib/audio.ts), which is never closed, instead of making their own.
import { sharedAudio } from '../../../../../src/lib/audio';

export function holdAudio(): AudioContext {
  const ac = sharedAudio();
  if (!ac) throw new Error('no audio');
  return ac;
}

export function releaseAudio(): void {}
