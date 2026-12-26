/**
 * Bella's spelling clips. Unlike the hub's other read-aloud, this never falls back to the device's own voice (James, 26 Dec
 * 2026: "Only Bella"): it says some words wrong, and a wrong sound makes a spelling word unfair. If a clip can't play, the
 * screen says so and the student taps Hear it again.
 */
import { stopSpeaking } from '../speech';

const FOLDER = `${import.meta.env.BASE_URL}voice/spelling/`;
/** A breath between the word and its sentence. */
const PAUSE_MS = 450;

// One player for every clip: an iPad lets a player that has been tapped once keep playing without another tap.
let player: HTMLAudioElement | null = null;
let turn = 0;
let pause: number | undefined;

export function hush(): void {
  turn++;
  window.clearTimeout(pause);
  try {
    player?.pause();
  } catch {
    // Already stopped.
  }
  stopSpeaking();
}

/** Plays the clips one after another. `onFail` runs if one can't play (not when something newer took over). */
export function playClips(clips: string[], onFail?: () => void): void {
  hush();
  const mine = turn;
  player ??= new Audio();
  const audio = player;
  const failed = () => {
    if (mine === turn) onFail?.();
  };
  const next = (i: number) => {
    if (mine !== turn || i >= clips.length) return;
    audio.onended = () => {
      if (mine === turn) pause = window.setTimeout(() => next(i + 1), PAUSE_MS);
    };
    audio.onerror = failed;
    audio.src = `${FOLDER}${clips[i]}.mp3`;
    audio.play()?.catch?.((error: unknown) => {
      if ((error as { name?: string } | null)?.name !== 'AbortError') failed();
    });
  };
  next(0);
}

/** The word, its sentence, and the word again: how a spelling test is read out. */
export const sayInTest = (w: { clip: string; say: string }, onFail?: () => void) => playClips([w.clip, w.say, w.clip], onFail);
export const sayInPractice = (w: { clip: string; say: string }, onFail?: () => void) => playClips([w.clip, w.say], onFail);

/** Fetches the next word's clips early, so there is no wait. */
export function loadAhead(w: { clip: string; say: string } | undefined): void {
  if (!w) return;
  for (const c of [w.clip, w.say]) new Audio(`${FOLDER}${c}.mp3`).preload = 'auto';
}
