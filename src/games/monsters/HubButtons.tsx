import { useSound } from '../../sound';
import { canFullScreen, enterFullScreen, exitFullScreen, useFullScreen } from './fullScreen';

/**
 * Maths Monsters fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to
 * the hub and the sound switch sit on the map's top bar instead.
 */
export function HubButtons() {
  const { soundOn, setSoundOn } = useSound();
  const full = useFullScreen();
  return (
    <span className="mw-hubbtns">
      <a className="mw-gear" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
      <button
        type="button" className="mw-gear" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="sr-only">Sound</span>
      </button>
      {canFullScreen() && (
        <button
          type="button" className="mw-gear mw-fullbtn" aria-pressed={full} onClick={() => (full ? exitFullScreen() : enterFullScreen())}
          title={full ? 'Leave full screen' : 'Full screen'}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            {full
              ? <path d="M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6" />
              : <path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6" />}
          </svg>
          <span className="sr-only">{full ? 'Leave full screen' : 'Full screen'}</span>
        </button>
      )}
    </span>
  );
}
