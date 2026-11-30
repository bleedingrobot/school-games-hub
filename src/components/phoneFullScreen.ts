/**
 * Full screen on phones, for every game (James, 30 Nov 2026, first for Maths Monsters: "can it cover the status bar
 * too?"). A web page can only hide the phone's status bar by going full screen, and only straight after a tap. Android
 * phones and iPads can; iPhones can't, so there the button is not shown. On a phone the first tap in a game goes full
 * screen by itself (GamePage turns that on for every game); each game's button row carries a PhoneFullScreenButton.
 */
import { useEffect, useState } from 'react';

type Doc = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };
type El = HTMLElement & { webkitRequestFullscreen?: () => void };

const doc = () => document as Doc;

export const canFullScreen = () => typeof document !== 'undefined' && !!(doc().fullscreenEnabled || doc().webkitFullscreenEnabled);
export const isFullScreen = () => typeof document !== 'undefined' && !!(doc().fullscreenElement || doc().webkitFullscreenElement);

export function enterFullScreen() {
  const el = document.documentElement as El;
  try {
    if (el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    else el.webkitRequestFullscreen?.();
  } catch {
    // Not allowed here (no tap just now, or the browser says no): the game works the same without it.
  }
}

export function exitFullScreen() {
  if (!isFullScreen()) return;
  try {
    if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
    else doc().webkitExitFullscreen?.();
  } catch {
    // Already out.
  }
}

/** Whether the page is full screen now, kept up to date (the phone's back swipe leaves it too). */
export function useFullScreen(): boolean {
  const [on, setOn] = useState(isFullScreen);
  useEffect(() => {
    const changed = () => setOn(isFullScreen());
    document.addEventListener('fullscreenchange', changed);
    document.addEventListener('webkitfullscreenchange', changed);
    return () => {
      document.removeEventListener('fullscreenchange', changed);
      document.removeEventListener('webkitfullscreenchange', changed);
    };
  }, []);
  return on;
}

/** A phone (a touch screen that is short on its side or narrow upright), not an iPad or a computer. */
export const isPhone = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse) and (max-height: 520px), (pointer: coarse) and (max-width: 520px)').matches;

/**
 * While the game is open on a phone, the first tap goes full screen (once: if the player leaves full screen, the button
 * brings it back). Leaving the game leaves full screen.
 */
export function useAutoFullScreen() {
  useEffect(() => {
    if (!canFullScreen()) return;
    const tap = () => {
      stop();
      if (isPhone() && !isFullScreen()) enterFullScreen();
    };
    // pointerup / keydown: the events browsers count as a tap that may start full screen (pointerdown is not, for touch).
    const stop = () => {
      window.removeEventListener('pointerup', tap, true);
      window.removeEventListener('keydown', tap, true);
    };
    window.addEventListener('pointerup', tap, true);
    window.addEventListener('keydown', tap, true);
    return () => {
      stop();
      exitFullScreen();
    };
  }, []);
}
