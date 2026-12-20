import type { AudioEngineV2 } from "@babylonjs/core/AudioV2/abstractAudio/audioEngineV2";
import { CreateAudioEngineAsync } from "@babylonjs/core/AudioV2/webAudio/webAudioEngine";
import { sharedAudio } from "../../../../lib/audio";
import { listen } from "./life";

/**
 * Starts the sound on the hub's one shared player (src/lib/audio.ts: iPads wake it on the first tap). `volume` is the
 * hub's sound switch (0 or 1); it goes quiet while the page is hidden.
 */
// One engine for every visit: disposing it would close the hub's shared player.
let made: Promise<AudioEngineV2> | null = null;

export async function createAudio(): Promise<{ audio: AudioEngineV2; setVolume(v: number): void }> {
  const context = sharedAudio();
  made ??= CreateAudioEngineAsync({ disableDefaultUI: true, resumeOnInteraction: true, ...(context ? { audioContext: context } : {}) });
  const audio = await made;
  let volume = 1;
  const apply = () => {
    audio.volume = document.hidden ? 0 : volume;
  };
  listen(document, "visibilitychange", apply);
  apply();
  return {
    audio,
    setVolume(v: number) {
      volume = v;
      apply();
    },
  };
}
