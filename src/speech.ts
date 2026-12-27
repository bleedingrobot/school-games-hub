/**
 * Read-aloud for students who can't read yet. A game can give a folder of recorded clips (made with
 * Kokoro, see scripts/voice-clips.py), named by voiceSlug(text); a line with no clip, or a clip
 * that won't play, uses the browser's own voice instead. Nothing is sent anywhere. Off until the student turns it on (a game may ask for on by default; the saved choice always wins); the choice is remembered on this device only,
 * the same way the sound setting is. A page may never speak an answer before it has been given.
 */
import { useCallback, useState } from 'react';
import { voiceStarts, voiceStops } from './lib/quietMusic';
import { LITERACY_CLIPS } from './literacy/words';

const STORAGE_KEY = 'sgh-read-aloud';

/** The saved choice wins; with nothing saved (or storage blocked) use `fallback`. */
export function readSaved(fallback = false): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'true') return true;
    if (saved === 'false') return false;
    return fallback;
  } catch {
    return fallback;
  }
}

/** Can this browser talk at all? */
export const canSpeak = (): boolean => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

const canPlayClips = (): boolean => typeof Audio !== 'undefined' && typeof window !== 'undefined';

/** "Yes! 5: 3 and 2." → "yes-5-3-and-2", the clip's file name. */
export function voiceSlug(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Tūī → tui
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Can this device read aloud at all, with clips or its own voice? */
export const canReadAloud = (): boolean => canSpeak() || canPlayClips();

/** A game's lines as they are said now: "literacy" for "maths" while Literacy is picked (src/literacy/SubjectWords.tsx). */
let gameWords: (line: string) => string = (line) => line;
/** Returns the way to put the lines back as they were. */
export function setGameWords(words: (line: string) => string): () => void {
  gameWords = words;
  return () => {
    if (gameWords === words) gameWords = (line) => line;
  };
}
/** Only a game's own recorded lines change, never a question's. */
const said = (line: string, clipFolder?: string): string => (clipFolder && clipFolder !== LITERACY_CLIPS ? gameWords(line) : line);

let clip: HTMLAudioElement | null = null;
/** Goes up each time something new is said or speech is stopped, so a line that was cut off never reports "finished". */
let turn = 0;

/** `onEnd` wrapped so it runs at most once, and only while this is still the line being said. */
function finisher(onEnd: (() => void) | undefined): () => void {
  if (!onEnd) return () => {};
  const mine = turn;
  let done = false;
  return () => {
    if (done || mine !== turn) return;
    done = true;
    onEnd();
  };
}

/** Novelty and robotic voices that come with Macs and iPads (Fred, Albert, Bubbles, the Eloquence voices...): never used. */
const NOVELTY = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|eddy|flo|fred|good news|grandma|grandpa|hysterical|jester|junior|kathy|organ|pipe organ|princess|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)\b/i;
const LANG_SCORE: Record<string, number> = { 'en-nz': 40, 'en-au': 30, 'en-gb': 25, 'en-ie': 20, 'en-us': 20 };

/**
 * How nice a voice sounds, best highest (James, 4 Dec 2026: the default iMac voice was very poor). English only; Kiwi, then
 * Australian, British and American; the downloaded Premium/Enhanced, Siri, Natural (Edge) and Google (Chrome) voices well above
 * the rest; novelty voices never. Below 0 means don't use it.
 */
export function voiceScore(v: { name: string; lang: string; localService?: boolean }): number {
  const lang = v.lang.replace('_', '-').toLowerCase();
  if (!lang.startsWith('en')) return -1;
  if (NOVELTY.test(v.name)) return -1;
  let score = LANG_SCORE[lang.slice(0, 5)] ?? 10;
  if (/premium/i.test(v.name)) score += 60;
  else if (/enhanced/i.test(v.name)) score += 50;
  if (/siri/i.test(v.name)) score += 45;
  if (/natural|neural/i.test(v.name)) score += 45;
  if (/google/i.test(v.name)) score += 35;
  if (/compact/i.test(v.name)) score -= 20;
  // The better built-in voices on Apple devices and Windows.
  if (/\b(samantha|karen|daniel|moira|serena|kate|catherine|lee|matilda|aria|jenny|libby|sonia|natasha|william)\b/i.test(v.name)) score += 15;
  return score;
}

/** The nicest English voice on this device, or null to let the browser choose. */
export function bestVoice<V extends { name: string; lang: string; localService?: boolean }>(voices: readonly V[]): V | null {
  let best: V | null = null;
  let bestScore = -1;
  for (const v of voices) {
    const score = voiceScore(v);
    if (score > bestScore) {
      best = v;
      bestScore = score;
    }
  }
  return best;
}

/** Chosen once the device's voices have loaded (some browsers load them late, then fire voiceschanged). */
let chosen: SpeechSynthesisVoice | null | undefined;
function deviceVoice(): SpeechSynthesisVoice | null {
  if (chosen !== undefined) return chosen;
  const voices = window.speechSynthesis.getVoices?.() ?? [];
  if (!voices.length) {
    window.speechSynthesis.addEventListener?.('voiceschanged', () => (chosen = undefined), { once: true });
    return null;
  }
  chosen = bestVoice(voices);
  return chosen;
}
// Ask early: Chrome only starts loading its voices on the first getVoices().
try {
  if (canSpeak()) deviceVoice();
} catch {
  // No voices to load.
}

/** A device reads the letter A as the word "a": "long A" came out as "long uh" (James, 27 Dec 2026). "ay" says its name. */
export const deviceWords = (text: string): string =>
  text.replace(/\b([Ll]ong “?)A\b/g, '$1ay').replace(/“A”/g, '“ay”').replace(/\bA(?= [B-Z]\b(?!’))|(?<=\b[B-Z] )A\b/g, 'ay');

/** The device's voice now talking (its clips are noticed by src/lib/quietMusic.ts without this). */
let talking: { voice: object; limit: ReturnType<typeof setTimeout> } | null = null;
function hushDevice(): void {
  if (!talking) return;
  clearTimeout(talking.limit);
  voiceStops(talking.voice);
  talking = null;
}
const deviceDone = (voice: object): void => {
  if (talking?.voice === voice) hushDevice();
};

function browserVoice(text: string, finished: () => void): void {
  if (!canSpeak()) {
    finished(); // No voice at all: nothing to wait for.
    return;
  }
  try {
    window.speechSynthesis.cancel();
    hushDevice();
    const u = new SpeechSynthesisUtterance(deviceWords(text));
    const voice = deviceVoice();
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? 'en-NZ';
    u.rate = 0.85; // a little slow, for young listeners
    const over = () => {
      deviceDone(u);
      finished();
    };
    u.onend = over;
    u.onerror = over;
    // The music drops while it talks. Some browsers forget to say a long line has ended: let go after a generous time.
    talking = { voice: u, limit: setTimeout(() => deviceDone(u), 5000 + text.length * 150) };
    voiceStarts(u);
    window.speechSynthesis.speak(u);
  } catch {
    // No voice on this device. That's fine.
    hushDevice();
    finished();
  }
}

/**
 * Says it now, stopping anything still being said. With a clip folder, plays `<folder><slug>.mp3`
 * and only falls back to the browser's voice if that clip can't play. Does nothing where there is no voice.
 * `onEnd` runs once when the line has finished (or failed, or there is no voice to say it), and never if it was
 * stopped or replaced by newer speech, so a game can start an answer clock after the question has been heard.
 */
export function speak(line: string, clipFolder?: string, onEnd?: () => void): void {
  stopSpeaking();
  const text = said(line, clipFolder);
  const finished = finisher(onEnd);
  if (!text) {
    finished();
    return;
  }
  if (!clipFolder || !canPlayClips()) {
    browserVoice(text, finished);
    return;
  }
  try {
    const audio = new Audio(`${clipFolder}${voiceSlug(text)}.mp3`);
    clip = audio;
    let fellBack = false;
    const fallBack = () => {
      if (fellBack || clip !== audio) return; // already handled, or something newer is being said
      fellBack = true;
      clip = null;
      browserVoice(text, finished);
    };
    audio.addEventListener('ended', finished);
    audio.addEventListener('error', fallBack);
    const playing = audio.play();
    if (playing && typeof playing.catch === 'function') {
      playing.catch((err: unknown) => {
        // The browser won't play sound until the page is touched (a story that opens by itself): play it on the first
        // tap or key instead of going quiet. If that tap says something newer, this line is no longer current and stays quiet.
        if ((err as { name?: string } | null)?.name === 'NotAllowedError' && typeof window !== 'undefined') {
          const retry = () => {
            window.removeEventListener('pointerdown', retry, true);
            window.removeEventListener('keydown', retry, true);
            if (clip !== audio) return;
            audio.play()?.catch?.(fallBack);
          };
          window.addEventListener('pointerdown', retry, true);
          window.addEventListener('keydown', retry, true);
          return;
        }
        fallBack();
      });
    }
  } catch {
    browserVoice(text, finished);
  }
}

/** Starts fetching clips that will be said one after another, so there is no wait between them. */
export function loadClips(lines: readonly string[], clipFolder: string): void {
  if (!canPlayClips()) return;
  for (const line of lines) new Audio(`${clipFolder}${voiceSlug(said(line, clipFolder))}.mp3`).preload = 'auto';
}

export function stopSpeaking(): void {
  turn++;
  if (clip) {
    try {
      clip.pause();
    } catch {
      // Already stopped.
    }
    clip = null;
  }
  hushDevice();
  try {
    if (canSpeak()) window.speechSynthesis.cancel();
  } catch {
    // Nothing to stop.
  }
}

/** The "Read to me" setting, shared by every screen that asks for it. */
export function useReadAloud(options?: { defaultOn?: boolean }) {
  const defaultOn = options?.defaultOn ?? false;
  const [on, setOnState] = useState(() => readSaved(defaultOn));
  const setOn = useCallback((value: boolean) => {
    setOnState(value);
    if (!value) stopSpeaking();
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      // Storage blocked: it just won't be remembered.
    }
  }, []);
  return { on, setOn, available: canReadAloud() };
}
