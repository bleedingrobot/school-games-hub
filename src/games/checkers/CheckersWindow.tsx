import type { ReactNode } from 'react';
import { PhoneFullScreenButton, TurnPhoneCard, useTouchScreen } from '../../components/PhoneKit';
import { useSound } from '../../sound';
import '../chess/phone.css';

/**
 * Checkers' window. On computers, Chromebooks and iPads it changes nothing: the game sits on the hub page as before. On a
 * phone (James, 30 Nov 2026) it fills the screen like chess, upright: the board as wide as the phone with the players and
 * buttons under it, and a slim row on top for the way back to the hub, full screen and sound (phone.css). Held sideways, a
 * card asks to turn it; past that card the board is as tall as the screen with everything else beside it.
 */
export function CheckersWindow({ children }: { children: ReactNode }) {
  const { soundOn, setSoundOn } = useSound();
  // Friend games open outside GamePage, so the window marks touch screens itself (keyboard hints hide there).
  useTouchScreen();
  return (
    <div className="ckw">
      <div className="ckw__top">
        <a className="ckw-btn" href="#/">
          <span aria-hidden="true">⌂</span> Hub
        </a>
        <span className="ckw__title" aria-hidden="true">
          🔴 Checkers
        </span>
        <div className="ckw__right">
          <PhoneFullScreenButton className="ckw-btn" />
          <button
            type="button"
            className="ckw-btn"
            aria-pressed={soundOn}
            onClick={() => setSoundOn(!soundOn)}
            title={soundOn ? 'Sound is on: tap to mute' : 'Sound is off: tap to turn on'}
          >
            <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span>
            <span className="cw-sr">Sound</span>
          </button>
        </div>
      </div>
      {children}
      <TurnPhoneCard want="portrait" />
    </div>
  );
}
